import { groupExpensesByCategory, buildUpcomingBills, findInvoicesDueInMonth, filterByMonth, buildCategoryBudgets } from '@domains/finance/utils/dashboard'
import { calculateAccountBalance, buildCardWithUsage, sumAmounts } from '@domains/finance/utils/balance'
import financeTransactionRepository from '@domains/finance/repositories/financeTransaction'
import { financeDashboardQuerySchema, financeDashboardResponseSchema } from './schemas'
import ensureDefaultCategories from '@domains/finance/utils/ensureDefaultCategories'
import financeAccountRepository from '@domains/finance/repositories/financeAccount'
import ensureRecurringTransactions from '@domains/finance/utils/recurrences'
import creditCardRepository from '@domains/finance/repositories/creditCard'
import authMiddlewareWithDocs from '@domains/users/middlewares/auth'
import { formatDateKey, addDays } from '@utils/date'
import defineAction from '@factories/defineAction'

import type { FinanceDashboardQuery } from './types'

const UpcomingBillsWindowDays = 30

export const getFinanceDashboardAction = defineAction(
  {
    method: 'get',
    path: '/finance/dashboard/details',
    summary: 'Painel financeiro do mês: saldos, receitas, despesas, cartões e contas a pagar',
    tags: ['Finance'],
    authenticate: true,
    schema: { query: financeDashboardQuerySchema },
    responses: {
      200: { description: 'Painel financeiro', schema: financeDashboardResponseSchema }
    },
    middlewares: [authMiddlewareWithDocs]
  },
  async ({ ids, query, manageError }) => {
    if (!ids.userId) return manageError({ code: 'unauthorized' })

    const today = new Date()
    const todayKey = formatDateKey(today)
    const { month: requestedMonth } = (query || {}) as FinanceDashboardQuery
    const month = requestedMonth || todayKey.slice(0, 7)

    const [accounts, cards, categories] = await Promise.all([
      financeAccountRepository.findAllByUser(ids.userId),
      creditCardRepository.findAllByUser(ids.userId),
      ensureDefaultCategories(ids.userId)
    ])

    await ensureRecurringTransactions(ids.userId, [todayKey.slice(0, 7), month], cards)
    const transactions = await financeTransactionRepository.findAll({ userId: ids.userId })

    const accountsWithBalance = accounts.map((account) => ({ ...account, balanceCents: calculateAccountBalance(account, transactions) }))
    const totalBalanceCents = accountsWithBalance
      .filter((account) => account.isIncludedInTotal)
      .reduce((total, account) => total + account.balanceCents, 0)

    const monthTransactions = filterByMonth(transactions, month)
    const incomes = monthTransactions.filter((transaction) => transaction.type === 'income')
    const expenses = monthTransactions.filter((transaction) => transaction.type === 'expense')
    const pendingIncomeCents = sumAmounts(incomes.filter((transaction) => !transaction.isPaid))
    const pendingExpenseCents = sumAmounts(expenses.filter((transaction) => !transaction.isPaid && !transaction.creditCardId))
    const invoicesDueCents = cards
      .flatMap((card) => findInvoicesDueInMonth(card, month, transactions, todayKey))
      .reduce((total, invoice) => total + invoice.remainingCents, 0)

    const budgets = buildCategoryBudgets(expenses, categories)
    const incomeCents = sumAmounts(incomes)
    const expenseCents = sumAmounts(expenses)

    return {
      month,
      totalBalanceCents,
      projectedBalanceCents: totalBalanceCents + pendingIncomeCents - pendingExpenseCents - invoicesDueCents,
      incomeCents,
      expenseCents,
      pendingIncomeCents,
      pendingExpenseCents,
      invoicesDueCents,
      resultCents: incomeCents - expenseCents,
      accounts: accountsWithBalance,
      creditCards: cards.map((card) => buildCardWithUsage(card, transactions, todayKey)),
      expensesByCategory: groupExpensesByCategory(expenses, categories),
      budgets,
      budgetTotalCents: budgets.reduce((total, budget) => total + budget.budgetCents, 0),
      budgetSpentCents: budgets.reduce((total, budget) => total + budget.spentCents, 0),
      upcomingBills: buildUpcomingBills(transactions, cards, todayKey, formatDateKey(addDays(today, UpcomingBillsWindowDays)))
    }
  }
)
