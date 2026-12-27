import type { listMcpCallsQuerySchema } from './schemas'
import type { z } from 'zod'

export type ListMcpCallsQuery = z.infer<typeof listMcpCallsQuerySchema>
