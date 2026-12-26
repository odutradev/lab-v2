import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi'
import { z } from 'zod'

import { financeAccountResponseSchema } from '@domains/finance/actions/account/schemas'
import { creditCardResponseSchema } from '@domains/finance/actions/creditCard/schemas'
import { MonthKeyRegex } from '@domains/finance/utils/month'
import registry from '@factories/docs/registry'

extendZodWithOpenApi(z)

export const financeDashboardQuerySchema = registry.register('FinanceDashboardQuery', z.object({
  month: z.string().regex(MonthKeyRegex, 'Mês deve estar no formato YYYY-MM').optional()
}))

export const categoryExpenseSchema = registry.register('CategoryExpense', z.object({
  categoryId: z.string().optional(),
  name: z.string(),
  color: z.string(),
  icon: z.string(),
  amountCents: z.number(),
  percentage: z.number()
}))

export const categoryBudgetSchema = registry.register('CategoryBudget', z.object({
  categoryId: z.string(),
  name: z.string(),
  color: z.string(),
  icon: z.string(),
  budgetCents: z.number(),
  spentCents: z.number(),
  remainingCents: z.number(),
  percentage: z.number()
}))

export const upcomingBillSchema = registry.register('UpcomingBill', z.object({
  kind: z.enum(['transaction', 'invoice']),
  id: z.string(),
  description: z.string(),
  amountCents: z.number(),
  dueDate: z.string(),
  isOverdue: z.boolean(),
  creditCardId: z.string().optional(),
  invoiceMonth: z.string().optional()
}))

export const financeDashboardResponseSchema = registry.register('FinanceDashboardResponse', z.object({
  month: z.string(),
  totalBalanceCents: z.number(),
  projectedBalanceCents: z.number(),
  incomeCents: z.number(),
  expenseCents: z.number(),
  pendingIncomeCents: z.number(),
  pendingExpenseCents: z.number(),
  invoicesDueCents: z.number(),
  resultCents: z.number(),
  accounts: z.array(financeAccountResponseSchema),
  creditCards: z.array(creditCardResponseSchema),
  expensesByCategory: z.array(categoryExpenseSchema),
  budgets: z.array(categoryBudgetSchema),
  budgetTotalCents: z.number(),
  budgetSpentCents: z.number(),
  upcomingBills: z.array(upcomingBillSchema)
}))
