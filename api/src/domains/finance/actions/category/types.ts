import type { listFinanceCategoriesQuerySchema, createFinanceCategoryBodySchema, updateFinanceCategoryBodySchema, financeCategoryParamsSchema } from './schemas'
import type { z } from 'zod'

export type ListFinanceCategoriesQuery = z.infer<typeof listFinanceCategoriesQuerySchema>
export type CreateFinanceCategoryBody = z.infer<typeof createFinanceCategoryBodySchema>
export type UpdateFinanceCategoryBody = z.infer<typeof updateFinanceCategoryBodySchema>
export type FinanceCategoryParams = z.infer<typeof financeCategoryParamsSchema>
