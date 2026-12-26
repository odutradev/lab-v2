import type { financeDashboardQuerySchema, categoryExpenseSchema, upcomingBillSchema } from './schemas'
import type { z } from 'zod'

export type FinanceDashboardQuery = z.infer<typeof financeDashboardQuerySchema>
export type CategoryExpense = z.infer<typeof categoryExpenseSchema>
export type UpcomingBill = z.infer<typeof upcomingBillSchema>
