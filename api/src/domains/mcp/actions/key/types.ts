import type { listMcpKeysQuerySchema, createMcpKeyBodySchema, updateMcpKeyBodySchema, mcpKeyParamsSchema } from './schemas'
import type { z } from 'zod'

export type ListMcpKeysQuery = z.infer<typeof listMcpKeysQuerySchema>
export type CreateMcpKeyBody = z.infer<typeof createMcpKeyBodySchema>
export type UpdateMcpKeyBody = z.infer<typeof updateMcpKeyBodySchema>
export type McpKeyParams = z.infer<typeof mcpKeyParamsSchema>
