import type { McpKeyRecord } from '@domains/mcp/repositories/mcpKey/types'

export type McpLocals = {
  userId: string
  mcpKey: McpKeyRecord
}
