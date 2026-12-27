import type { listMcpToolsQuerySchema } from './schemas'
import type { z } from 'zod'

export type ListMcpToolsQuery = z.infer<typeof listMcpToolsQuerySchema>
