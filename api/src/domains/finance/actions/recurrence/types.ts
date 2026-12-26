import type { listFinanceRecurrencesQuerySchema, updateFinanceRecurrenceBodySchema, financeRecurrenceParamsSchema } from './schemas'
import type { z } from 'zod'

export type ListFinanceRecurrencesQuery = z.infer<typeof listFinanceRecurrencesQuerySchema>
export type UpdateFinanceRecurrenceBody = z.infer<typeof updateFinanceRecurrenceBodySchema>
export type FinanceRecurrenceParams = z.infer<typeof financeRecurrenceParamsSchema>
