import { McpCallModel } from '@domains/mcp/repositories/mcpCall/model'
import { toObjectId } from '@database/utils'

import type { McpCallLean, McpCallRecord, CreateMcpCallPayload, ListMcpCallsFilters } from '@domains/mcp/repositories/mcpCall/types'

const toCall = (document: McpCallLean): McpCallRecord => ({
  id: document._id.toString(),
  keyId: document.keyId.toString(),
  keyName: document.keyName,
  toolName: document.toolName,
  statusCode: document.statusCode,
  isError: document.isError,
  durationMs: document.durationMs,
  createdAt: document.createdAt
})

const buildUserQuery = (userId: string, keyId?: string) => (
  keyId ? { userId: toObjectId(userId), keyId: toObjectId(keyId) } : { userId: toObjectId(userId) }
)

const mcpCallRepository = {
  create: async (payload: CreateMcpCallPayload): Promise<void> => {
    await McpCallModel.create({ ...payload, userId: toObjectId(payload.userId), keyId: toObjectId(payload.keyId) })
  },

  findByUser: async (userId: string, filters: ListMcpCallsFilters): Promise<{ rows: McpCallRecord[], count: number }> => {
    const query = buildUserQuery(userId, filters.keyId)
    const [calls, count] = await Promise.all([
      McpCallModel.find(query).sort({ createdAt: -1 }).skip(filters.offset).limit(filters.limit).lean<McpCallLean[]>(),
      McpCallModel.countDocuments(query)
    ])
    return { rows: calls.map(toCall), count }
  }
}

export default mcpCallRepository
