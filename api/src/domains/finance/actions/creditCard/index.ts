import { listCreditCardsQuerySchema, listCreditCardsResponseSchema, createCreditCardBodySchema, updateCreditCardBodySchema, creditCardResponseSchema, creditCardParamsSchema, invoiceDetailsQuerySchema, invoiceDetailsResponseSchema, payInvoiceBodySchema, removeCreditCardResponseSchema, invoiceSummarySchema } from './schemas'
import financeTransactionRepository from '@domains/finance/repositories/financeTransaction'
import { buildCardWithUsage, buildInvoiceSummary } from '@domains/finance/utils/balance'
import financeAccountRepository from '@domains/finance/repositories/financeAccount'
import { computeInvoiceMonth, shiftMonthKey } from '@domains/finance/utils/month'
import creditCardRepository from '@domains/finance/repositories/creditCard'
import authMiddlewareWithDocs from '@domains/users/middlewares/auth'
import createAuditLog from '@domains/system/utils/createAuditLog'
import { paginateList } from '@factories/pagination'
import defineAction from '@factories/defineAction'
import { isValidObjectId } from '@database/utils'
import { formatDateKey } from '@utils/date'

import type { ListCreditCardsQuery, CreateCreditCardBody, UpdateCreditCardBody, CreditCardParams, InvoiceDetailsQuery, PayInvoiceBody } from './types'

const hasValidPaymentAccount = async (userId: string, paymentAccountId?: string | null): Promise<boolean> => {
  if (!paymentAccountId) return true
  if (!isValidObjectId(paymentAccountId)) return false
  const account = await financeAccountRepository.findByIdAndUser(paymentAccountId, userId)
  return Boolean(account)
}

export const createCreditCardAction = defineAction(
  {
    method: 'post',
    path: '/finance/credit-cards/create',
    summary: 'Cria um cartão de crédito com limite, fechamento e vencimento',
    tags: ['Finance'],
    authenticate: true,
    schema: { body: createCreditCardBodySchema },
    responses: {
      200: { description: 'Cartão criado', schema: creditCardResponseSchema },
      400: { description: 'Conta de pagamento inválida' }
    },
    middlewares: [authMiddlewareWithDocs]
  },
  async ({ ids, data, manageError }) => {
    if (!ids.userId) return manageError({ code: 'unauthorized' })

    const payload = data as CreateCreditCardBody
    const isPaymentAccountValid = await hasValidPaymentAccount(ids.userId, payload.paymentAccountId)
    if (!isPaymentAccountValid) return manageError({ code: 'bad_request' })

    const created = await creditCardRepository.create({ userId: ids.userId, ...payload })

    await createAuditLog({
      actorId: ids.userId,
      action: 'create_credit_card',
      entity: 'CreditCard',
      entityId: created.id,
      summary: 'Cartão de crédito criado pelo usuário.',
      details: { name: payload.name, closingDay: payload.closingDay, dueDay: payload.dueDay }
    })

    return buildCardWithUsage(created, [], formatDateKey(new Date()))
  }
)

export const listCreditCardsAction = defineAction(
  {
    method: 'get',
    path: '/finance/credit-cards/list',
    summary: 'Lista os cartões com limite usado e a fatura atual',
    tags: ['Finance'],
    authenticate: true,
    schema: { query: listCreditCardsQuerySchema },
    responses: {
      200: { description: 'Lista de cartões', schema: listCreditCardsResponseSchema }
    },
    middlewares: [authMiddlewareWithDocs]
  },
  async ({ ids, query, manageError }) => {
    if (!ids.userId) return manageError({ code: 'unauthorized' })

    const { page, limit, shouldIncludeArchived } = (query || {}) as ListCreditCardsQuery
    const [cards, transactions] = await Promise.all([
      creditCardRepository.findAllByUser(ids.userId, shouldIncludeArchived === 'true'),
      financeTransactionRepository.findAll({ userId: ids.userId })
    ])

    const todayKey = formatDateKey(new Date())

    return paginateList(cards.map((card) => buildCardWithUsage(card, transactions, todayKey)), { page, limit })
  }
)

export const updateCreditCardAction = defineAction(
  {
    method: 'patch',
    path: '/finance/credit-cards/:id/update',
    summary: 'Atualiza um cartão de crédito',
    tags: ['Finance'],
    authenticate: true,
    schema: { params: creditCardParamsSchema, body: updateCreditCardBodySchema },
    responses: {
      200: { description: 'Cartão atualizado', schema: creditCardResponseSchema },
      404: { description: 'Cartão não encontrado' }
    },
    middlewares: [authMiddlewareWithDocs]
  },
  async ({ ids, params, data, manageError }) => {
    if (!ids.userId) return manageError({ code: 'unauthorized' })

    const { id } = params as CreditCardParams
    if (!isValidObjectId(id)) return manageError({ code: 'bad_request' })

    const payload = data as UpdateCreditCardBody
    const isPaymentAccountValid = await hasValidPaymentAccount(ids.userId, payload.paymentAccountId)
    if (!isPaymentAccountValid) return manageError({ code: 'bad_request' })

    const updated = await creditCardRepository.update(id, ids.userId, payload)
    if (!updated) return manageError({ code: 'not_found' })

    const [transactions] = await Promise.all([
      financeTransactionRepository.findAll({ userId: ids.userId, creditCardId: id }),
      createAuditLog({
        actorId: ids.userId,
        action: 'update_credit_card',
        entity: 'CreditCard',
        entityId: id,
        summary: 'Cartão de crédito atualizado pelo usuário.',
        details: payload
      })
    ])

    return buildCardWithUsage(updated, transactions, formatDateKey(new Date()))
  }
)

export const removeCreditCardAction = defineAction(
  {
    method: 'delete',
    path: '/finance/credit-cards/:id/remove',
    summary: 'Remove o cartão, ou arquiva quando ele já tem lançamentos',
    tags: ['Finance'],
    authenticate: true,
    schema: { params: creditCardParamsSchema },
    responses: {
      200: { description: 'Cartão removido ou arquivado', schema: removeCreditCardResponseSchema },
      404: { description: 'Cartão não encontrado' }
    },
    middlewares: [authMiddlewareWithDocs]
  },
  async ({ ids, params, manageError }) => {
    if (!ids.userId) return manageError({ code: 'unauthorized' })

    const { id } = params as CreditCardParams
    if (!isValidObjectId(id)) return manageError({ code: 'bad_request' })

    const [card, hasTransactions] = await Promise.all([
      creditCardRepository.findByIdAndUser(id, ids.userId),
      financeTransactionRepository.existsWithReference(ids.userId, 'creditCardId', id)
    ])
    if (!card) return manageError({ code: 'not_found' })

    await Promise.all([
      hasTransactions ? creditCardRepository.update(id, ids.userId, { isArchived: true }) : creditCardRepository.delete(id, ids.userId),
      createAuditLog({
        actorId: ids.userId,
        action: hasTransactions ? 'archive_credit_card' : 'remove_credit_card',
        entity: 'CreditCard',
        entityId: id,
        summary: hasTransactions ? 'Cartão de crédito arquivado pelo usuário.' : 'Cartão de crédito removido pelo usuário.'
      })
    ])

    return { id, isArchived: hasTransactions }
  }
)

export const getInvoiceDetailsAction = defineAction(
  {
    method: 'get',
    path: '/finance/credit-cards/:id/invoice-details',
    summary: 'Resumo de uma fatura do cartão (atual por padrão)',
    tags: ['Finance'],
    authenticate: true,
    schema: { params: creditCardParamsSchema, query: invoiceDetailsQuerySchema },
    responses: {
      200: { description: 'Resumo da fatura', schema: invoiceDetailsResponseSchema },
      404: { description: 'Cartão não encontrado' }
    },
    middlewares: [authMiddlewareWithDocs]
  },
  async ({ ids, params, query, manageError }) => {
    if (!ids.userId) return manageError({ code: 'unauthorized' })

    const { id } = params as CreditCardParams
    if (!isValidObjectId(id)) return manageError({ code: 'bad_request' })

    const card = await creditCardRepository.findByIdAndUser(id, ids.userId)
    if (!card) return manageError({ code: 'not_found' })

    const todayKey = formatDateKey(new Date())
    const { invoiceMonth } = (query || {}) as InvoiceDetailsQuery
    const selectedMonth = invoiceMonth || computeInvoiceMonth(todayKey, card.closingDay)
    const transactions = await financeTransactionRepository.findAll({ userId: ids.userId, creditCardId: id, invoiceMonth: selectedMonth })

    return {
      creditCardId: id,
      invoice: buildInvoiceSummary(card, selectedMonth, transactions, todayKey),
      previousInvoiceMonth: shiftMonthKey(selectedMonth, -1),
      nextInvoiceMonth: shiftMonthKey(selectedMonth, 1)
    }
  }
)

export const payInvoiceAction = defineAction(
  {
    method: 'post',
    path: '/finance/credit-cards/:id/pay-invoice',
    summary: 'Registra o pagamento (total ou parcial) de uma fatura',
    tags: ['Finance'],
    authenticate: true,
    schema: { params: creditCardParamsSchema, body: payInvoiceBodySchema },
    responses: {
      200: { description: 'Fatura atualizada', schema: invoiceSummarySchema },
      404: { description: 'Cartão ou conta não encontrados' },
      409: { description: 'Fatura sem valor a pagar' }
    },
    middlewares: [authMiddlewareWithDocs]
  },
  async ({ ids, params, data, manageError }) => {
    if (!ids.userId) return manageError({ code: 'unauthorized' })

    const { id } = params as CreditCardParams
    const payload = data as PayInvoiceBody
    if (!isValidObjectId(id) || !isValidObjectId(payload.accountId)) return manageError({ code: 'bad_request' })

    const [card, account, invoiceTransactions] = await Promise.all([
      creditCardRepository.findByIdAndUser(id, ids.userId),
      financeAccountRepository.findByIdAndUser(payload.accountId, ids.userId),
      financeTransactionRepository.findAll({ userId: ids.userId, creditCardId: id, invoiceMonth: payload.invoiceMonth })
    ])
    if (!card || !account) return manageError({ code: 'not_found' })

    const todayKey = formatDateKey(new Date())
    const invoice = buildInvoiceSummary(card, payload.invoiceMonth, invoiceTransactions, todayKey)
    if (invoice.remainingCents === 0) return manageError({ code: 'conflict' })

    const amountCents = Math.min(payload.amountCents ?? invoice.remainingCents, invoice.remainingCents)
    const [payment] = await financeTransactionRepository.createMany([{
      userId: ids.userId,
      type: 'invoicePayment',
      amountCents,
      description: `Pagamento da fatura ${card.name}`,
      date: payload.date || todayKey,
      accountId: account.id,
      creditCardId: card.id,
      invoiceMonth: payload.invoiceMonth,
      isPaid: true
    }])

    await createAuditLog({
      actorId: ids.userId,
      action: 'pay_credit_card_invoice',
      entity: 'FinanceTransaction',
      entityId: payment.id,
      summary: 'Pagamento de fatura registrado pelo usuário.',
      details: { creditCardId: card.id, invoiceMonth: payload.invoiceMonth, amountCents }
    })

    return buildInvoiceSummary(card, payload.invoiceMonth, [...invoiceTransactions, payment], todayKey)
  }
)
