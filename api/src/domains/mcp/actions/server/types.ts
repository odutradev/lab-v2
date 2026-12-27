import type { mcpRequestBodySchema } from './schemas'
import type { z } from 'zod'

export type McpRequestBody = z.infer<typeof mcpRequestBodySchema>
