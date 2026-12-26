import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi'
import { z } from 'zod'

import { paginationQuerySchema, createPaginatedSchema } from '@factories/pagination/schemas'
import { CategoryTypes } from '@domains/finance/utils/catalog'
import registry from '@factories/docs/registry'

extendZodWithOpenApi(z)

export const financeCategoryResponseSchema = registry.register('FinanceCategoryResponse', z.object({
  id: z.string(),
  userId: z.string(),
  name: z.string(),
  type: z.enum(CategoryTypes),
  color: z.string(),
  icon: z.string(),
  monthlyBudgetCents: z.number().optional(),
  isArchived: z.boolean()
}))

export const listFinanceCategoriesQuerySchema = registry.register('ListFinanceCategoriesQuery', paginationQuerySchema)

export const listFinanceCategoriesResponseSchema = registry.register(
  'ListFinanceCategoriesResponse',
  createPaginatedSchema(financeCategoryResponseSchema, 'PaginatedFinanceCategories')
)

export const createFinanceCategoryBodySchema = registry.register('CreateFinanceCategoryBody', z.object({
  name: z.string().trim().min(1, 'Nome da categoria é obrigatório').max(40),
  type: z.enum(CategoryTypes),
  color: z.string().min(1).max(30),
  icon: z.string().min(1).max(30),
  monthlyBudgetCents: z.number().int().min(1).max(1000000000).optional()
}))

export const updateFinanceCategoryBodySchema = registry.register('UpdateFinanceCategoryBody', z.object({
  name: z.string().trim().min(1).max(40).optional(),
  color: z.string().min(1).max(30).optional(),
  icon: z.string().min(1).max(30).optional(),
  monthlyBudgetCents: z.number().int().min(1).max(1000000000).nullable().optional(),
  isArchived: z.boolean().optional()
}))

export const financeCategoryParamsSchema = registry.register('FinanceCategoryParams', z.object({
  id: z.string().min(1, 'ID da categoria é obrigatório')
}))
