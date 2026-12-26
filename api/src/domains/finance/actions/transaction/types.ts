import type { listFinanceTransactionsQuerySchema, createFinanceTransactionBodySchema, updateFinanceTransactionBodySchema, financeTransactionParamsSchema, removeFinanceTransactionQuerySchema } from './schemas'
import type { z } from 'zod'

export type ListFinanceTransactionsQuery = z.infer<typeof listFinanceTransactionsQuerySchema>
export type CreateFinanceTransactionBody = z.infer<typeof createFinanceTransactionBodySchema>
export type UpdateFinanceTransactionBody = z.infer<typeof updateFinanceTransactionBodySchema>
export type FinanceTransactionParams = z.infer<typeof financeTransactionParamsSchema>
export type RemoveFinanceTransactionQuery = z.infer<typeof removeFinanceTransactionQuerySchema>

export interface TransactionReferences {
  categoryId?: string | null
  accountId?: string | null
  destinationAccountId?: string | null
  creditCardId?: string | null
}
