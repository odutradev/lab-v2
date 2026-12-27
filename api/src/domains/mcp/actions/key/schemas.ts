import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi'
import { z } from 'zod'

import { paginationQuerySchema, createPaginatedSchema } from '@factories/pagination/schemas'
import registry from '@factories/docs/registry'

extendZodWithOpenApi(z)

export const McpScopes = ['read', 'write', 'full'] as const

export const McpModuleKeys = ['habits', 'challenges', 'workouts', 'nutrition', 'finance', 'calendar', 'profile'] as const

export const mcpKeyResponseSchema = registry.register('McpKeyResponse', z.object({
  id: z.string(),
  name: z.string(),
  prefix: z.string(),
  scope: z.enum(McpScopes),
  modules: z.array(z.enum(McpModuleKeys)),
  isActive: z.boolean(),
  usageCount: z.number(),
  lastUsedAt: z.date().optional(),
  expiresAt: z.date().optional(),
  createdAt: z.date()
}))

export const createMcpKeyResponseSchema = registry.register('CreateMcpKeyResponse', mcpKeyResponseSchema.extend({
  rawKey: z.string().openapi({ description: 'Chave completa, mostrada só nesta resposta' })
}))

export const listMcpKeysQuerySchema = registry.register('ListMcpKeysQuery', paginationQuerySchema)

export const listMcpKeysResponseSchema = registry.register(
  'ListMcpKeysResponse',
  createPaginatedSchema(mcpKeyResponseSchema, 'PaginatedMcpKeys')
)

export const createMcpKeyBodySchema = registry.register('CreateMcpKeyBody', z.object({
  name: z.string().trim().min(1, 'Nome é obrigatório').max(60),
  scope: z.enum(McpScopes),
  modules: z.array(z.enum(McpModuleKeys)).min(1, 'Escolha ao menos um módulo'),
  expiresInDays: z.number().int().min(1).max(365).optional()
}))

export const updateMcpKeyBodySchema = registry.register('UpdateMcpKeyBody', z.object({
  name: z.string().trim().min(1).max(60).optional(),
  scope: z.enum(McpScopes).optional(),
  modules: z.array(z.enum(McpModuleKeys)).min(1).optional(),
  isActive: z.boolean().optional()
}))

export const mcpKeyParamsSchema = registry.register('McpKeyParams', z.object({
  id: z.string().min(1, 'ID da chave é obrigatório')
}))

export const removeMcpKeyResponseSchema = registry.register('RemoveMcpKeyResponse', z.object({
  id: z.string()
}))
