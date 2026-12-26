import { computeInvoiceMonth, getMonthRange, shiftMonthKey } from '@domains/finance/utils/month'
import { buildInvoiceSummary, sumAmounts } from '@domains/finance/utils/balance'

import type { CategoryExpense, CategoryBudget, UpcomingBill } from '@domains/finance/actions/dashboard/types'
import type { FinanceTransactionRecord } from '@domains/finance/repositories/financeTransaction/types'
import type { FinanceCategoryRecord } from '@domains/finance/repositories/financeCategory/types'
import type { CreditCardRecord } from '@domains/finance/repositories/creditCard/types'
import type { InvoiceSummary } from '@domains/finance/utils/types'

export const MaxUpcomingBills = 10

const UncategorizedCategory = { name: 'Sem categoria', color: 'gray', icon: 'other' }

export const filterByMonth = (transactions: FinanceTransactionRecord[], month: string): FinanceTransactionRecord[] => {
  const { startDate, endDate } = getMonthRange(month)
  return transactions.filter((transaction) => transaction.date >= startDate && transaction.date <= endDate)
}

export const groupExpensesByCategory = (expenses: FinanceTransactionRecord[], categories: FinanceCategoryRecord[]): CategoryExpense[] => {
  const totalCents = sumAmounts(expenses)
  const amountsByCategory = expenses.reduce<Record<string, number>>((result, expense) => {
    const key = expense.categoryId ?? 'uncategorized'
    return { ...result, [key]: (result[key] ?? 0) + expense.amountCents }
  }, {})

  return Object.entries(amountsByCategory)
    .map(([key, amountCents]) => {
      const category = categories.find((item) => item.id === key)
      return {
        categoryId: category?.id,
        name: category?.name ?? UncategorizedCategory.name,
        color: category?.color ?? UncategorizedCategory.color,
        icon: category?.icon ?? UncategorizedCategory.icon,
        amountCents,
        percentage: totalCents > 0 ? Math.round((amountCents / totalCents) * 1000) / 10 : 0
      }
    })
    .sort((first, second) => second.amountCents - first.amountCents)
}

export const listCardInvoices = (card: CreditCardRecord, invoiceMonths: string[], transactions: FinanceTransactionRecord[], todayKey: string): InvoiceSummary[] => {
  return invoiceMonths.map((invoiceMonth) => buildInvoiceSummary(card, invoiceMonth, transactions, todayKey))
}

export const findInvoicesDueInMonth = (card: CreditCardRecord, month: string, transactions: FinanceTransactionRecord[], todayKey: string): InvoiceSummary[] => {
  const { startDate, endDate } = getMonthRange(month)
  return listCardInvoices(card, [shiftMonthKey(month, -1), month], transactions, todayKey)
    .filter((invoice) => invoice.dueDate >= startDate && invoice.dueDate <= endDate && invoice.remainingCents > 0)
}

export const buildUpcomingBills = (transactions: FinanceTransactionRecord[], cards: CreditCardRecord[], todayKey: string, limitDateKey: string): UpcomingBill[] => {
  const pendingTransactions = transactions
    .filter((transaction) => transaction.type === 'expense' && !transaction.creditCardId && !transaction.isPaid && transaction.date <= limitDateKey)
    .map((transaction) => ({
      kind: 'transaction' as const,
      id: transaction.id,
      description: transaction.installmentTotal ? `${transaction.description} (${transaction.installmentNumber}/${transaction.installmentTotal})` : transaction.description,
      amountCents: transaction.amountCents,
      dueDate: transaction.date,
      isOverdue: transaction.date < todayKey
    }))

  const pendingInvoices = cards.flatMap((card) => {
    const currentInvoiceMonth = computeInvoiceMonth(todayKey, card.closingDay)
    const invoiceMonths = [-2, -1, 0, 1].map((offset) => shiftMonthKey(currentInvoiceMonth, offset))
    return listCardInvoices(card, invoiceMonths, transactions, todayKey)
      .filter((invoice) => invoice.remainingCents > 0 && invoice.dueDate <= limitDateKey)
      .map((invoice) => ({
        kind: 'invoice' as const,
        id: `${card.id}-${invoice.invoiceMonth}`,
        description: `Fatura ${card.name}`,
        amountCents: invoice.remainingCents,
        dueDate: invoice.dueDate,
        isOverdue: invoice.status === 'overdue',
        creditCardId: card.id,
        invoiceMonth: invoice.invoiceMonth
      }))
  })

  return [...pendingTransactions, ...pendingInvoices]
    .sort((first, second) => first.dueDate.localeCompare(second.dueDate))
    .slice(0, MaxUpcomingBills)
}

export const buildCategoryBudgets = (expenses: FinanceTransactionRecord[], categories: FinanceCategoryRecord[]): CategoryBudget[] => {
  return categories
    .filter((category) => category.type === 'expense' && !category.isArchived && (category.monthlyBudgetCents ?? 0) > 0)
    .map((category) => {
      const budgetCents = category.monthlyBudgetCents ?? 0
      const spentCents = sumAmounts(expenses.filter((expense) => expense.categoryId === category.id))
      return {
        categoryId: category.id,
        name: category.name,
        color: category.color,
        icon: category.icon,
        budgetCents,
        spentCents,
        remainingCents: budgetCents - spentCents,
        percentage: Math.round((spentCents / budgetCents) * 1000) / 10
      }
    })
    .sort((first, second) => second.percentage - first.percentage)
}
