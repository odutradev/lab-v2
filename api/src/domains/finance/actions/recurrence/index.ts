import { listFinanceRecurrencesQuerySchema, listFinanceRecurrencesResponseSchema, updateFinanceRecurrenceBodySchema, financeRecurrenceResponseSchema, financeRecurrenceParamsSchema, removeFinanceRecurrenceResponseSchema } from './schemas'
import financeTransactionRepository from '@domains/finance/repositories/financeTransaction'
import financeRecurrenceRepository from '@domains/finance/repositories/financeRecurrence'
import authMiddlewareWithDocs from '@domains/users/middlewares/auth'
import createAuditLog from '@domains/system/utils/createAuditLog'
import resolveReferences from '@domains/finance/utils/references'
import { shiftMonthKey } from '@domains/finance/utils/month'
import { paginateList } from '@factories/pagination'
import defineAction from '@factories/defineAction'
import { isValidObjectId } from '@database/utils'
import { formatDateKey } from '@utils/date'

import type { ListFinanceRecurrencesQuery, UpdateFinanceRecurrenceBody, FinanceRecurrenceParams } from './types'
import type { FinanceRecurrenceRecord } from '@domains/finance/repositories/financeRecurrence/types'

const getCurrentMonth = (): string => formatDateKey(new Date()).slice(0, 7)

const hasValidSource = (recurrence: FinanceRecurrenceRecord, payload: UpdateFinanceRecurrenceBody): boolean => {
  const accountId = payload.accountId === undefined ? recurrence.accountId : payload.accountId
  const creditCardId = payload.creditCardId === undefined ? recurrence.creditCardId : payload.creditCardId
  if (recurrence.type === 'income') return Boolean(accountId) && !creditCardId
  return Boolean(accountId) !== Boolean(creditCardId)
}

export const listFinanceRecurrencesAction = defineAction(
  {
    method: 'get',
    path: '/finance/recurrences/list',
    summary: 'Lista as contas fixas (receitas e despesas que se repetem todo mês)',
    tags: ['Finance'],
    authenticate: true,
    schema: { query: listFinanceRecurrencesQuerySchema },
    responses: {
      200: { description: 'Lista de contas fixas', schema: listFinanceRecurrencesResponseSchema }
    },
    middlewares: [authMiddlewareWithDocs]
  },
  async ({ ids, query, manageError }) => {
    if (!ids.userId) return manageError({ code: 'unauthorized' })

    const { page, limit } = (query || {}) as ListFinanceRecurrencesQuery
    const recurrences = await financeRecurrenceRepository.findAllByUser(ids.userId)

    return paginateList(recurrences, { page, limit })
  }
)

export const updateFinanceRecurrenceAction = defineAction(
  {
    method: 'patch',
    path: '/finance/recurrences/:id/update',
    summary: 'Atualiza uma conta fixa; os lançamentos pendentes do mês atual em diante são refeitos',
    tags: ['Finance'],
    authenticate: true,
    schema: { params: financeRecurrenceParamsSchema, body: updateFinanceRecurrenceBodySchema },
    responses: {
      200: { description: 'Conta fixa atualizada', schema: financeRecurrenceResponseSchema },
      400: { description: 'Combinação de conta e cartão inválida' },
      404: { description: 'Conta fixa não encontrada' }
    },
    middlewares: [authMiddlewareWithDocs]
  },
  async ({ ids, params, data, manageError }) => {
    if (!ids.userId) return manageError({ code: 'unauthorized' })

    const { id } = params as FinanceRecurrenceParams
    if (!isValidObjectId(id)) return manageError({ code: 'bad_request' })

    const payload = data as UpdateFinanceRecurrenceBody
    const [recurrence, references] = await Promise.all([
      financeRecurrenceRepository.findByIdAndUser(id, ids.userId),
      resolveReferences(ids.userId, payload)
    ])
    if (!recurrence || !references) return manageError({ code: 'not_found' })
    if (!hasValidSource(recurrence, payload)) return manageError({ code: 'bad_request' })

    const updated = await financeRecurrenceRepository.update(id, ids.userId, payload)
    if (!updated) return manageError({ code: 'not_found' })

    await Promise.all([
      financeTransactionRepository.deletePendingRecurrenceOccurrences(ids.userId, id, getCurrentMonth()),
      createAuditLog({
        actorId: ids.userId,
        action: 'update_finance_recurrence',
        entity: 'FinanceRecurrence',
        entityId: id,
        summary: 'Conta fixa atualizada pelo usuário.',
        details: payload
      })
    ])

    return updated
  }
)

export const removeFinanceRecurrenceAction = defineAction(
  {
    method: 'delete',
    path: '/finance/recurrences/:id/remove',
    summary: 'Para de repetir a conta fixa; mantém os lançamentos até o mês atual',
    tags: ['Finance'],
    authenticate: true,
    schema: { params: financeRecurrenceParamsSchema },
    responses: {
      200: { description: 'Conta fixa removida', schema: removeFinanceRecurrenceResponseSchema },
      404: { description: 'Conta fixa não encontrada' }
    },
    middlewares: [authMiddlewareWithDocs]
  },
  async ({ ids, params, manageError }) => {
    if (!ids.userId) return manageError({ code: 'unauthorized' })

    const { id } = params as FinanceRecurrenceParams
    if (!isValidObjectId(id)) return manageError({ code: 'bad_request' })

    const removed = await financeRecurrenceRepository.delete(id, ids.userId)
    if (!removed) return manageError({ code: 'not_found' })

    const [removedOccurrences] = await Promise.all([
      financeTransactionRepository.deletePendingRecurrenceOccurrences(ids.userId, id, shiftMonthKey(getCurrentMonth(), 1)),
      createAuditLog({
        actorId: ids.userId,
        action: 'remove_finance_recurrence',
        entity: 'FinanceRecurrence',
        entityId: id,
        summary: 'Conta fixa removida pelo usuário.'
      })
    ])

    return { id, removedOccurrences }
  }
)
