import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi'
import { z } from 'zod'

import { paginationQuerySchema, createPaginatedSchema } from '@factories/pagination/schemas'
import { AccountTypes } from '@domains/finance/utils/catalog'
import registry from '@factories/docs/registry'

extendZodWithOpenApi(z)

export const financeAccountResponseSchema = registry.register('FinanceAccountResponse', z.object({
  id: z.string(),
  userId: z.string(),
  name: z.string(),
  type: z.enum(AccountTypes),
  color: z.string(),
  initialBalanceCents: z.number(),
  balanceCents: z.number(),
  isIncludedInTotal: z.boolean(),
  isArchived: z.boolean()
}))

export const listFinanceAccountsQuerySchema = registry.register('ListFinanceAccountsQuery', paginationQuerySchema.extend({
  shouldIncludeArchived: z.enum(['true', 'false']).optional()
}))

export const listFinanceAccountsResponseSchema = registry.register(
  'ListFinanceAccountsResponse',
  createPaginatedSchema(financeAccountResponseSchema, 'PaginatedFinanceAccounts')
)

export const createFinanceAccountBodySchema = registry.register('CreateFinanceAccountBody', z.object({
  name: z.string().trim().min(1, 'Nome da conta é obrigatório').max(60),
  type: z.enum(AccountTypes),
  color: z.string().min(1).max(30),
  initialBalanceCents: z.number().int().min(-1000000000).max(1000000000).default(0),
  isIncludedInTotal: z.boolean().default(true)
}))

export const updateFinanceAccountBodySchema = registry.register('UpdateFinanceAccountBody', z.object({
  name: z.string().trim().min(1).max(60).optional(),
  type: z.enum(AccountTypes).optional(),
  color: z.string().min(1).max(30).optional(),
  initialBalanceCents: z.number().int().min(-1000000000).max(1000000000).optional(),
  isIncludedInTotal: z.boolean().optional(),
  isArchived: z.boolean().optional()
}))

export const financeAccountParamsSchema = registry.register('FinanceAccountParams', z.object({
  id: z.string().min(1, 'ID da conta é obrigatório')
}))

export const removeFinanceAccountResponseSchema = registry.register('RemoveFinanceAccountResponse', z.object({
  id: z.string(),
  isArchived: z.boolean()
}))
