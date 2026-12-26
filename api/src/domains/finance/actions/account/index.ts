import { listFinanceAccountsQuerySchema, listFinanceAccountsResponseSchema, createFinanceAccountBodySchema, updateFinanceAccountBodySchema, financeAccountResponseSchema, financeAccountParamsSchema, removeFinanceAccountResponseSchema } from './schemas'
import financeTransactionRepository from '@domains/finance/repositories/financeTransaction'
import financeAccountRepository from '@domains/finance/repositories/financeAccount'
import { calculateAccountBalance } from '@domains/finance/utils/balance'
import authMiddlewareWithDocs from '@domains/users/middlewares/auth'
import createAuditLog from '@domains/system/utils/createAuditLog'
import { paginateList } from '@factories/pagination'
import defineAction from '@factories/defineAction'
import { isValidObjectId } from '@database/utils'

import type { ListFinanceAccountsQuery, CreateFinanceAccountBody, UpdateFinanceAccountBody, FinanceAccountParams } from './types'
import type { FinanceAccountRecord } from '@domains/finance/repositories/financeAccount/types'
import type { AccountWithBalance } from '@domains/finance/utils/types'

const withBalance = async (account: FinanceAccountRecord): Promise<AccountWithBalance> => {
  const transactions = await financeTransactionRepository.findAll({ userId: account.userId, accountId: account.id })
  return { ...account, balanceCents: calculateAccountBalance(account, transactions) }
}

export const createFinanceAccountAction = defineAction(
  {
    method: 'post',
    path: '/finance/accounts/create',
    summary: 'Cria uma conta financeira (corrente, carteira, poupança ou investimento)',
    tags: ['Finance'],
    authenticate: true,
    schema: { body: createFinanceAccountBodySchema },
    responses: {
      200: { description: 'Conta criada', schema: financeAccountResponseSchema }
    },
    middlewares: [authMiddlewareWithDocs]
  },
  async ({ ids, data, manageError }) => {
    if (!ids.userId) return manageError({ code: 'unauthorized' })

    const payload = data as CreateFinanceAccountBody
    const created = await financeAccountRepository.create({ userId: ids.userId, ...payload })

    await createAuditLog({
      actorId: ids.userId,
      action: 'create_finance_account',
      entity: 'FinanceAccount',
      entityId: created.id,
      summary: 'Conta financeira criada pelo usuário.',
      details: { name: payload.name, type: payload.type }
    })

    return { ...created, balanceCents: created.initialBalanceCents }
  }
)

export const listFinanceAccountsAction = defineAction(
  {
    method: 'get',
    path: '/finance/accounts/list',
    summary: 'Lista as contas do usuário com o saldo atual',
    tags: ['Finance'],
    authenticate: true,
    schema: { query: listFinanceAccountsQuerySchema },
    responses: {
      200: { description: 'Lista de contas', schema: listFinanceAccountsResponseSchema }
    },
    middlewares: [authMiddlewareWithDocs]
  },
  async ({ ids, query, manageError }) => {
    if (!ids.userId) return manageError({ code: 'unauthorized' })

    const { page, limit, shouldIncludeArchived } = (query || {}) as ListFinanceAccountsQuery
    const [accounts, transactions] = await Promise.all([
      financeAccountRepository.findAllByUser(ids.userId, shouldIncludeArchived === 'true'),
      financeTransactionRepository.findAll({ userId: ids.userId })
    ])

    const accountsWithBalance = accounts.map((account) => ({ ...account, balanceCents: calculateAccountBalance(account, transactions) }))

    return paginateList(accountsWithBalance, { page, limit })
  }
)

export const updateFinanceAccountAction = defineAction(
  {
    method: 'patch',
    path: '/finance/accounts/:id/update',
    summary: 'Atualiza uma conta financeira',
    tags: ['Finance'],
    authenticate: true,
    schema: { params: financeAccountParamsSchema, body: updateFinanceAccountBodySchema },
    responses: {
      200: { description: 'Conta atualizada', schema: financeAccountResponseSchema },
      404: { description: 'Conta não encontrada' }
    },
    middlewares: [authMiddlewareWithDocs]
  },
  async ({ ids, params, data, manageError }) => {
    if (!ids.userId) return manageError({ code: 'unauthorized' })

    const { id } = params as FinanceAccountParams
    if (!isValidObjectId(id)) return manageError({ code: 'bad_request' })

    const payload = data as UpdateFinanceAccountBody
    const updated = await financeAccountRepository.update(id, ids.userId, payload)
    if (!updated) return manageError({ code: 'not_found' })

    const [accountWithBalance] = await Promise.all([
      withBalance(updated),
      createAuditLog({
        actorId: ids.userId,
        action: 'update_finance_account',
        entity: 'FinanceAccount',
        entityId: id,
        summary: 'Conta financeira atualizada pelo usuário.',
        details: payload
      })
    ])

    return accountWithBalance
  }
)

export const removeFinanceAccountAction = defineAction(
  {
    method: 'delete',
    path: '/finance/accounts/:id/remove',
    summary: 'Remove a conta, ou arquiva quando ela já tem lançamentos',
    tags: ['Finance'],
    authenticate: true,
    schema: { params: financeAccountParamsSchema },
    responses: {
      200: { description: 'Conta removida ou arquivada', schema: removeFinanceAccountResponseSchema },
      404: { description: 'Conta não encontrada' }
    },
    middlewares: [authMiddlewareWithDocs]
  },
  async ({ ids, params, manageError }) => {
    if (!ids.userId) return manageError({ code: 'unauthorized' })

    const { id } = params as FinanceAccountParams
    if (!isValidObjectId(id)) return manageError({ code: 'bad_request' })

    const account = await financeAccountRepository.findByIdAndUser(id, ids.userId)
    if (!account) return manageError({ code: 'not_found' })

    const [hasSourceTransactions, hasDestinationTransactions] = await Promise.all([
      financeTransactionRepository.existsWithReference(ids.userId, 'accountId', id),
      financeTransactionRepository.existsWithReference(ids.userId, 'destinationAccountId', id)
    ])
    const shouldArchive = hasSourceTransactions || hasDestinationTransactions

    await Promise.all([
      shouldArchive ? financeAccountRepository.update(id, ids.userId, { isArchived: true }) : financeAccountRepository.delete(id, ids.userId),
      createAuditLog({
        actorId: ids.userId,
        action: shouldArchive ? 'archive_finance_account' : 'remove_finance_account',
        entity: 'FinanceAccount',
        entityId: id,
        summary: shouldArchive ? 'Conta financeira arquivada pelo usuário.' : 'Conta financeira removida pelo usuário.'
      })
    ])

    return { id, isArchived: shouldArchive }
  }
)
