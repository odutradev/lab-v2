import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi'
import { z } from 'zod'

import { paginationQuerySchema, createPaginatedSchema } from '@factories/pagination/schemas'
import { MonthKeyRegex } from '@domains/finance/utils/month'
import registry from '@factories/docs/registry'

extendZodWithOpenApi(z)

export const financeRecurrenceResponseSchema = registry.register('FinanceRecurrenceResponse', z.object({
  id: z.string(),
  userId: z.string(),
  type: z.enum(['income', 'expense']),
  amountCents: z.number(),
  description: z.string(),
  categoryId: z.string().optional(),
  accountId: z.string().optional(),
  creditCardId: z.string().optional(),
  dayOfMonth: z.number(),
  startMonth: z.string(),
  endMonth: z.string().optional(),
  skippedMonths: z.array(z.string()),
  isActive: z.boolean()
}))

export const listFinanceRecurrencesQuerySchema = registry.register('ListFinanceRecurrencesQuery', paginationQuerySchema)

export const listFinanceRecurrencesResponseSchema = registry.register(
  'ListFinanceRecurrencesResponse',
  createPaginatedSchema(financeRecurrenceResponseSchema, 'PaginatedFinanceRecurrences')
)

export const updateFinanceRecurrenceBodySchema = registry.register('UpdateFinanceRecurrenceBody', z.object({
  amountCents: z.number().int().min(1).max(1000000000).optional(),
  description: z.string().trim().min(1).max(120).optional(),
  categoryId: z.string().optional(),
  accountId: z.string().nullable().optional(),
  creditCardId: z.string().nullable().optional(),
  dayOfMonth: z.number().int().min(1).max(31).optional(),
  endMonth: z.string().regex(MonthKeyRegex).nullable().optional(),
  isActive: z.boolean().optional()
}))

export const financeRecurrenceParamsSchema = registry.register('FinanceRecurrenceParams', z.object({
  id: z.string().min(1, 'ID da conta fixa é obrigatório')
}))

export const removeFinanceRecurrenceResponseSchema = registry.register('RemoveFinanceRecurrenceResponse', z.object({
  id: z.string(),
  removedOccurrences: z.number()
}))
