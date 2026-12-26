import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi'
import { z } from 'zod'

import { paginationQuerySchema, createPaginatedSchema } from '@factories/pagination/schemas'
import { TransactionTypes, MaxInstallments } from '@domains/finance/utils/catalog'
import { MonthKeyRegex, DateKeyRegex } from '@domains/finance/utils/month'
import registry from '@factories/docs/registry'

extendZodWithOpenApi(z)

export const CreatableTransactionTypes = ['income', 'expense', 'transfer'] as const

export const financeTransactionResponseSchema = registry.register('FinanceTransactionResponse', z.object({
  id: z.string(),
  userId: z.string(),
  type: z.enum(TransactionTypes),
  amountCents: z.number(),
  description: z.string(),
  date: z.string(),
  categoryId: z.string().optional(),
  accountId: z.string().optional(),
  destinationAccountId: z.string().optional(),
  creditCardId: z.string().optional(),
  invoiceMonth: z.string().optional(),
  isPaid: z.boolean(),
  installmentGroupId: z.string().optional(),
  installmentNumber: z.number().optional(),
  installmentTotal: z.number().optional(),
  recurrenceId: z.string().optional(),
  recurrenceMonth: z.string().optional(),
  notes: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional()
}))

export const listFinanceTransactionsQuerySchema = registry.register('ListFinanceTransactionsQuery', paginationQuerySchema.extend({
  month: z.string().regex(MonthKeyRegex, 'Mês deve estar no formato YYYY-MM').optional(),
  startDate: z.string().regex(DateKeyRegex).optional(),
  endDate: z.string().regex(DateKeyRegex).optional(),
  type: z.enum(TransactionTypes).optional(),
  accountId: z.string().optional(),
  creditCardId: z.string().optional(),
  categoryId: z.string().optional(),
  invoiceMonth: z.string().regex(MonthKeyRegex).optional(),
  isPaid: z.enum(['true', 'false']).optional(),
  search: z.string().max(80).optional()
}))

export const listFinanceTransactionsResponseSchema = registry.register(
  'ListFinanceTransactionsResponse',
  createPaginatedSchema(financeTransactionResponseSchema, 'PaginatedFinanceTransactions')
)

export const createFinanceTransactionBodySchema = registry.register('CreateFinanceTransactionBody', z.object({
  type: z.enum(CreatableTransactionTypes),
  amountCents: z.number().int().min(1, 'Valor deve ser maior que zero').max(1000000000),
  description: z.string().trim().min(1, 'Descrição é obrigatória').max(120),
  date: z.string().regex(DateKeyRegex, 'Data deve seguir o formato YYYY-MM-DD'),
  categoryId: z.string().optional(),
  accountId: z.string().optional(),
  destinationAccountId: z.string().optional(),
  creditCardId: z.string().optional(),
  isPaid: z.boolean().default(true),
  installmentTotal: z.number().int().min(1).max(MaxInstallments).default(1),
  isRecurring: z.boolean().default(false),
  notes: z.string().max(500).optional()
}).superRefine((body, context) => {
  if (body.isRecurring && (body.type === 'transfer' || body.installmentTotal > 1)) context.addIssue({ code: 'custom', path: ['isRecurring'], message: 'Conta fixa não pode ser parcelada nem transferência' })
  if (body.type === 'income' && !body.accountId) context.addIssue({ code: 'custom', path: ['accountId'], message: 'Escolha a conta que recebe' })
  if (body.type === 'expense' && Boolean(body.accountId) === Boolean(body.creditCardId)) context.addIssue({ code: 'custom', path: ['accountId'], message: 'Escolha uma conta ou um cartão' })
  if (body.type !== 'transfer') return
  if (!body.accountId || !body.destinationAccountId) context.addIssue({ code: 'custom', path: ['destinationAccountId'], message: 'Escolha a conta de origem e a de destino' })
  if (body.accountId && body.accountId === body.destinationAccountId) context.addIssue({ code: 'custom', path: ['destinationAccountId'], message: 'Origem e destino devem ser diferentes' })
}))

export const updateFinanceTransactionBodySchema = registry.register('UpdateFinanceTransactionBody', z.object({
  amountCents: z.number().int().min(1).max(1000000000).optional(),
  description: z.string().trim().min(1).max(120).optional(),
  date: z.string().regex(DateKeyRegex).optional(),
  categoryId: z.string().nullable().optional(),
  accountId: z.string().nullable().optional(),
  destinationAccountId: z.string().nullable().optional(),
  creditCardId: z.string().nullable().optional(),
  isPaid: z.boolean().optional(),
  notes: z.string().max(500).nullable().optional()
}))

export const financeTransactionParamsSchema = registry.register('FinanceTransactionParams', z.object({
  id: z.string().min(1, 'ID da transação é obrigatório')
}))

export const removeFinanceTransactionQuerySchema = registry.register('RemoveFinanceTransactionQuery', z.object({
  scope: z.enum(['this', 'following']).default('this')
}))

export const createFinanceTransactionResponseSchema = registry.register('CreateFinanceTransactionResponse', z.object({
  data: z.array(financeTransactionResponseSchema)
}))

export const removeFinanceTransactionResponseSchema = registry.register('RemoveFinanceTransactionResponse', z.object({
  id: z.string(),
  removedCount: z.number()
}))
