import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi'
import { z } from 'zod'

import { paginationQuerySchema, createPaginatedSchema } from '@factories/pagination/schemas'
import { McpModuleKeys, McpScopes } from '@domains/mcp/actions/key/schemas'
import registry from '@factories/docs/registry'

extendZodWithOpenApi(z)

export const mcpToolResponseSchema = registry.register('McpToolResponse', z.object({
  name: z.string(),
  title: z.string(),
  module: z.enum(McpModuleKeys),
  scope: z.enum(McpScopes)
}))

export const listMcpToolsQuerySchema = registry.register('ListMcpToolsQuery', paginationQuerySchema)

export const listMcpToolsResponseSchema = registry.register(
  'ListMcpToolsResponse',
  createPaginatedSchema(mcpToolResponseSchema, 'PaginatedMcpTools')
)
