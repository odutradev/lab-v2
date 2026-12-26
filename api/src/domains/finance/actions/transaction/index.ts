import { listFinanceTransactionsQuerySchema, listFinanceTransactionsResponseSchema, createFinanceTransactionBodySchema, createFinanceTransactionResponseSchema, updateFinanceTransactionBodySchema, financeTransactionResponseSchema, financeTransactionParamsSchema, removeFinanceTransactionQuerySchema, removeFinanceTransactionResponseSchema } from './schemas'
import { computeInvoiceMonth, getMonthRange, toMonthKey } from '@domains/finance/utils/month'
import financeTransactionRepository from '@domains/finance/repositories/financeTransaction'
import financeRecurrenceRepository from '@domains/finance/repositories/financeRecurrence'
import { buildPaginatedResponse, getPaginationOptions } from '@factories/pagination'
import { buildInstallmentPayloads } from '@domains/finance/utils/installments'
import authMiddlewareWithDocs from '@domains/users/middlewares/auth'
import resolveReferences from '@domains/finance/utils/references'
import createAuditLog from '@domains/system/utils/createAuditLog'
import defineAction from '@factories/defineAction'
import { isValidObjectId } from '@database/utils'

import type { ListFinanceTransactionsQuery, CreateFinanceTransactionBody, UpdateFinanceTransactionBody, FinanceTransactionParams, RemoveFinanceTransactionQuery } from './types'
import type { FinanceTransactionRecord, UpdateFinanceTransactionPayload } from '@domains/finance/repositories/financeTransaction/types'

const hasValidFinalShape = (transaction: FinanceTransactionRecord, payload: UpdateFinanceTransactionBody): boolean => {
  const accountId = payload.accountId === undefined ? transaction.accountId : payload.accountId
  const creditCardId = payload.creditCardId === undefined ? transaction.creditCardId : payload.creditCardId
  const destinationAccountId = payload.destinationAccountId === undefined ? transaction.destinationAccountId : payload.destinationAccountId

  if (transaction.type === 'income') return Boolean(accountId) && !creditCardId
  if (transaction.type === 'expense') return Boolean(accountId) !== Boolean(creditCardId)
  return Boolean(accountId) && Boolean(destinationAccountId) && accountId !== destinationAccountId
}

export const createFinanceTransactionAction = defineAction(
  {
    method: 'post',
    path: '/finance/transactions/create',
    summary: 'Cria uma receita, despesa ou transferência, com parcelamento opcional',
    tags: ['Finance'],
    authenticate: true,
    schema: { body: createFinanceTransactionBodySchema },
    responses: {
      200: { description: 'Transações criadas (uma por parcela)', schema: createFinanceTransactionResponseSchema },
      404: { description: 'Conta, cartão ou categoria não encontrados' }
    },
    middlewares: [authMiddlewareWithDocs]
  },
  async ({ ids, data, manageError }) => {
    if (!ids.userId) return manageError({ code: 'unauthorized' })

    const payload = data as CreateFinanceTransactionBody
    const references = await resolveReferences(ids.userId, payload)
    if (!references) return manageError({ code: 'not_found' })

    const isCardExpense = payload.type === 'expense' && Boolean(references.creditCard)
    const installmentTotal = payload.type === 'transfer' ? 1 : payload.installmentTotal

    const recurrence = payload.isRecurring && payload.type !== 'transfer'
      ? await financeRecurrenceRepository.create({
        userId: ids.userId,
        type: payload.type,
        amountCents: payload.amountCents,
        description: payload.description,
        categoryId: payload.categoryId,
        accountId: isCardExpense ? undefined : payload.accountId,
        creditCardId: isCardExpense ? payload.creditCardId : undefined,
        dayOfMonth: Number(payload.date.slice(8, 10)),
        startMonth: toMonthKey(payload.date)
      })
      : null
    const recurrenceFields = recurrence ? { recurrenceId: recurrence.id, recurrenceMonth: recurrence.startMonth } : {}

    const created = await financeTransactionRepository.createMany(buildInstallmentPayloads({
      basePayload: {
        userId: ids.userId,
        type: payload.type,
        description: payload.description,
        categoryId: payload.type === 'transfer' ? undefined : payload.categoryId,
        accountId: payload.accountId,
        destinationAccountId: payload.type === 'transfer' ? payload.destinationAccountId : undefined,
        creditCardId: isCardExpense ? payload.creditCardId : undefined,
        isPaid: payload.isPaid,
        notes: payload.notes,
        ...recurrenceFields
      },
      totalAmountCents: payload.amountCents,
      date: payload.date,
      installmentTotal,
      creditCard: isCardExpense ? references.creditCard : null
    }))

    await createAuditLog({
      actorId: ids.userId,
      action: 'create_finance_transaction',
      entity: 'FinanceTransaction',
      entityId: created[0].id,
      summary: 'Transação financeira criada pelo usuário.',
      details: { type: payload.type, amountCents: payload.amountCents, installmentTotal, recurrenceId: recurrence?.id, transactionIds: created.map((item) => item.id) }
    })

    return { data: created }
  }
)

export const listFinanceTransactionsAction = defineAction(
  {
    method: 'get',
    path: '/finance/transactions/list',
    summary: 'Lista as transações com filtros por mês, conta, cartão, categoria e busca',
    tags: ['Finance'],
    authenticate: true,
    schema: { query: listFinanceTransactionsQuerySchema },
    responses: {
      200: { description: 'Lista de transações', schema: listFinanceTransactionsResponseSchema }
    },
    middlewares: [authMiddlewareWithDocs]
  },
  async ({ ids, query, manageError }) => {
    if (!ids.userId) return manageError({ code: 'unauthorized' })

    const filters = (query || {}) as ListFinanceTransactionsQuery
    const referenceIds = [filters.accountId, filters.creditCardId, filters.categoryId].filter((value): value is string => Boolean(value))
    if (referenceIds.some((value) => !isValidObjectId(value))) return manageError({ code: 'bad_request' })

    const monthRange = filters.month ? getMonthRange(filters.month) : undefined
    const { limit, offset, page } = getPaginationOptions(filters)

    const result = await financeTransactionRepository.list({
      userId: ids.userId,
      startDate: monthRange?.startDate ?? filters.startDate,
      endDate: monthRange?.endDate ?? filters.endDate,
      type: filters.type,
      accountId: filters.accountId,
      creditCardId: filters.creditCardId,
      categoryId: filters.categoryId,
      invoiceMonth: filters.invoiceMonth,
      isPaid: filters.isPaid === undefined ? undefined : filters.isPaid === 'true',
      search: filters.search
    }, offset, limit)

    return buildPaginatedResponse(result, page, limit)
  }
)

export const updateFinanceTransactionAction = defineAction(
  {
    method: 'patch',
    path: '/finance/transactions/:id/update',
    summary: 'Atualiza uma transação (uma parcela por vez)',
    tags: ['Finance'],
    authenticate: true,
    schema: { params: financeTransactionParamsSchema, body: updateFinanceTransactionBodySchema },
    responses: {
      200: { description: 'Transação atualizada', schema: financeTransactionResponseSchema },
      400: { description: 'Combinação de conta e cartão inválida' },
      404: { description: 'Transação não encontrada' }
    },
    middlewares: [authMiddlewareWithDocs]
  },
  async ({ ids, params, data, manageError }) => {
    if (!ids.userId) return manageError({ code: 'unauthorized' })

    const { id } = params as FinanceTransactionParams
    if (!isValidObjectId(id)) return manageError({ code: 'bad_request' })

    const payload = data as UpdateFinanceTransactionBody
    const [transaction, references] = await Promise.all([
      financeTransactionRepository.findByIdAndUser(id, ids.userId),
      resolveReferences(ids.userId, payload)
    ])
    if (!transaction || !references) return manageError({ code: 'not_found' })
    if (transaction.type === 'invoicePayment') return manageError({ code: 'bad_request' })
    if (!hasValidFinalShape(transaction, payload)) return manageError({ code: 'bad_request' })

    const finalDate = payload.date ?? transaction.date
    const hasCardChanged = payload.creditCardId !== undefined && payload.creditCardId !== transaction.creditCardId
    const hasDateChanged = payload.date !== undefined && payload.date !== transaction.date
    const invoiceMonthUpdate = references.creditCard && (hasCardChanged || hasDateChanged)
      ? { invoiceMonth: computeInvoiceMonth(finalDate, references.creditCard.closingDay), isPaid: true }
      : {}
    const clearInvoiceUpdate = payload.creditCardId === null ? { invoiceMonth: null } : {}

    const updatePayload: UpdateFinanceTransactionPayload = { ...payload, ...clearInvoiceUpdate, ...invoiceMonthUpdate }
    const updated = await financeTransactionRepository.update(id, ids.userId, updatePayload)
    if (!updated) return manageError({ code: 'not_found' })

    await createAuditLog({
      actorId: ids.userId,
      action: 'update_finance_transaction',
      entity: 'FinanceTransaction',
      entityId: id,
      summary: 'Transação financeira atualizada pelo usuário.',
      details: payload
    })

    return updated
  }
)

export const toggleFinanceTransactionPaidAction = defineAction(
  {
    method: 'patch',
    path: '/finance/transactions/:id/toggle-paid',
    summary: 'Marca a transação como paga ou pendente',
    tags: ['Finance'],
    authenticate: true,
    schema: { params: financeTransactionParamsSchema },
    responses: {
      200: { description: 'Transação atualizada', schema: financeTransactionResponseSchema },
      400: { description: 'Compras no cartão são pagas pela fatura' },
      404: { description: 'Transação não encontrada' }
    },
    middlewares: [authMiddlewareWithDocs]
  },
  async ({ ids, params, manageError }) => {
    if (!ids.userId) return manageError({ code: 'unauthorized' })

    const { id } = params as FinanceTransactionParams
    if (!isValidObjectId(id)) return manageError({ code: 'bad_request' })

    const transaction = await financeTransactionRepository.findByIdAndUser(id, ids.userId)
    if (!transaction) return manageError({ code: 'not_found' })
    if (transaction.creditCardId) return manageError({ code: 'bad_request' })

    const updated = await financeTransactionRepository.update(id, ids.userId, { isPaid: !transaction.isPaid })
    if (!updated) return manageError({ code: 'not_found' })

    await createAuditLog({
      actorId: ids.userId,
      action: 'toggle_finance_transaction_paid',
      entity: 'FinanceTransaction',
      entityId: id,
      summary: updated.isPaid ? 'Transação marcada como paga.' : 'Transação marcada como pendente.'
    })

    return updated
  }
)

export const removeFinanceTransactionAction = defineAction(
  {
    method: 'delete',
    path: '/finance/transactions/:id/remove',
    summary: 'Remove a transação ou ela e as próximas parcelas',
    tags: ['Finance'],
    authenticate: true,
    schema: { params: financeTransactionParamsSchema, query: removeFinanceTransactionQuerySchema },
    responses: {
      200: { description: 'Transação removida', schema: removeFinanceTransactionResponseSchema },
      404: { description: 'Transação não encontrada' }
    },
    middlewares: [authMiddlewareWithDocs]
  },
  async ({ ids, params, query, manageError }) => {
    if (!ids.userId) return manageError({ code: 'unauthorized' })

    const { id } = params as FinanceTransactionParams
    if (!isValidObjectId(id)) return manageError({ code: 'bad_request' })

    const { scope } = (query || {}) as RemoveFinanceTransactionQuery
    const transaction = await financeTransactionRepository.findByIdAndUser(id, ids.userId)
    if (!transaction) return manageError({ code: 'not_found' })

    if (transaction.recurrenceId && transaction.recurrenceMonth) await financeRecurrenceRepository.addSkippedMonth(transaction.recurrenceId, ids.userId, transaction.recurrenceMonth)

    const shouldRemoveFollowing = scope === 'following' && Boolean(transaction.installmentGroupId)
    const removedCount = shouldRemoveFollowing && transaction.installmentGroupId
      ? await financeTransactionRepository.deleteInstallments(ids.userId, transaction.installmentGroupId, transaction.installmentNumber ?? 1)
      : Number(await financeTransactionRepository.delete(id, ids.userId))

    await createAuditLog({
      actorId: ids.userId,
      action: 'remove_finance_transaction',
      entity: 'FinanceTransaction',
      entityId: id,
      summary: 'Transação financeira removida pelo usuário.',
      details: { scope, removedCount }
    })

    return { id, removedCount }
  }
)
