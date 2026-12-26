import { computeInvoiceMonth, getInvoiceDates } from '@domains/finance/utils/month'

import type { FinanceTransactionRecord } from '@domains/finance/repositories/financeTransaction/types'
import type { InvoiceSummary, InvoiceStatus, CreditCardWithUsage } from '@domains/finance/utils/types'
import type { FinanceAccountRecord } from '@domains/finance/repositories/financeAccount/types'
import type { CreditCardRecord } from '@domains/finance/repositories/creditCard/types'

export const sumAmounts = (transactions: FinanceTransactionRecord[]): number => {
  return transactions.reduce((total, transaction) => total + transaction.amountCents, 0)
}

const getAccountImpact = (transaction: FinanceTransactionRecord, accountId: string): number => {
  if (!transaction.isPaid) return 0
  if (transaction.type === 'income' && transaction.accountId === accountId) return transaction.amountCents
  if (transaction.type === 'expense' && !transaction.creditCardId && transaction.accountId === accountId) return -transaction.amountCents
  if (transaction.type === 'invoicePayment' && transaction.accountId === accountId) return -transaction.amountCents
  if (transaction.type !== 'transfer') return 0
  if (transaction.accountId === accountId) return -transaction.amountCents
  if (transaction.destinationAccountId === accountId) return transaction.amountCents
  return 0
}

export const calculateAccountBalance = (account: FinanceAccountRecord, transactions: FinanceTransactionRecord[]): number => {
  return transactions.reduce((balance, transaction) => balance + getAccountImpact(transaction, account.id), account.initialBalanceCents)
}

export const calculateCardUsedCents = (card: CreditCardRecord, transactions: FinanceTransactionRecord[]): number => {
  const cardTransactions = transactions.filter((transaction) => transaction.creditCardId === card.id)
  const purchasesCents = sumAmounts(cardTransactions.filter((transaction) => transaction.type === 'expense'))
  const paymentsCents = sumAmounts(cardTransactions.filter((transaction) => transaction.type === 'invoicePayment'))
  return Math.max(0, purchasesCents - paymentsCents)
}

const resolveInvoiceStatus = (summary: Omit<InvoiceSummary, 'status'>, todayKey: string): InvoiceStatus => {
  if (summary.totalCents > 0 && summary.remainingCents === 0) return 'paid'
  if (summary.remainingCents > 0 && todayKey > summary.dueDate) return 'overdue'
  if (todayKey >= summary.closingDate) return 'closed'
  return 'open'
}

export const buildInvoiceSummary = (card: CreditCardRecord, invoiceMonth: string, transactions: FinanceTransactionRecord[], todayKey: string): InvoiceSummary => {
  const invoiceTransactions = transactions.filter((transaction) => transaction.creditCardId === card.id && transaction.invoiceMonth === invoiceMonth)
  const totalCents = sumAmounts(invoiceTransactions.filter((transaction) => transaction.type === 'expense'))
  const paidCents = sumAmounts(invoiceTransactions.filter((transaction) => transaction.type === 'invoicePayment'))
  const summary = {
    invoiceMonth,
    ...getInvoiceDates(invoiceMonth, card.closingDay, card.dueDay),
    totalCents,
    paidCents,
    remainingCents: Math.max(0, totalCents - paidCents)
  }
  return { ...summary, status: resolveInvoiceStatus(summary, todayKey) }
}

export const buildCardWithUsage = (card: CreditCardRecord, transactions: FinanceTransactionRecord[], todayKey: string): CreditCardWithUsage => {
  const usedCents = calculateCardUsedCents(card, transactions)
  return {
    ...card,
    usedCents,
    availableCents: card.limitCents - usedCents,
    currentInvoice: buildInvoiceSummary(card, computeInvoiceMonth(todayKey, card.closingDay), transactions, todayKey)
  }
}
