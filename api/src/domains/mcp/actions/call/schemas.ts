import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi'
import { z } from 'zod'

import { paginationQuerySchema, createPaginatedSchema } from '@factories/pagination/schemas'
import registry from '@factories/docs/registry'

extendZodWithOpenApi(z)

export const mcpCallResponseSchema = registry.register('McpCallResponse', z.object({
  id: z.string(),
  keyId: z.string(),
  keyName: z.string(),
  toolName: z.string(),
  statusCode: z.number(),
  isError: z.boolean(),
  durationMs: z.number(),
  createdAt: z.date()
}))

export const listMcpCallsQuerySchema = registry.register('ListMcpCallsQuery', paginationQuerySchema.extend({
  keyId: z.string().optional().openapi({ param: { description: 'Filtra pelas chamadas de uma chave' } })
}))

export const listMcpCallsResponseSchema = registry.register(
  'ListMcpCallsResponse',
  createPaginatedSchema(mcpCallResponseSchema, 'PaginatedMcpCalls')
)
