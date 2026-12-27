import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi'
import { z } from 'zod'

import registry from '@factories/docs/registry'

extendZodWithOpenApi(z)

const rpcMessageSchema = z.object({
  jsonrpc: z.literal('2.0'),
  id: z.union([z.string(), z.number()]).optional(),
  method: z.string(),
  params: z.record(z.string(), z.unknown()).optional()
})

export const mcpRequestBodySchema = registry.register('McpRequestBody', z.union([rpcMessageSchema, z.array(rpcMessageSchema)]))

export const mcpResponseSchema = registry.register('McpResponse', z.unknown())
