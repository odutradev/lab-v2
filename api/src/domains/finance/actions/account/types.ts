import type { listFinanceAccountsQuerySchema, createFinanceAccountBodySchema, updateFinanceAccountBodySchema, financeAccountParamsSchema } from './schemas'
import type { z } from 'zod'

export type ListFinanceAccountsQuery = z.infer<typeof listFinanceAccountsQuerySchema>
export type CreateFinanceAccountBody = z.infer<typeof createFinanceAccountBodySchema>
export type UpdateFinanceAccountBody = z.infer<typeof updateFinanceAccountBodySchema>
export type FinanceAccountParams = z.infer<typeof financeAccountParamsSchema>
