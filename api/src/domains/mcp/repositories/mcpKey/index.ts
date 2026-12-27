import { McpKeyModel } from '@domains/mcp/repositories/mcpKey/model'
import { toObjectId } from '@database/utils'

import type { McpKeyLean, McpKeyRecord, CreateMcpKeyPayload, UpdateMcpKeyPayload } from '@domains/mcp/repositories/mcpKey/types'

const toKey = (document: McpKeyLean): McpKeyRecord => ({
  id: document._id.toString(),
  userId: document.userId.toString(),
  name: document.name,
  prefix: document.prefix,
  scope: document.scope,
  modules: document.modules || [],
  isActive: document.isActive,
  usageCount: document.usageCount || 0,
  lastUsedAt: document.lastUsedAt,
  expiresAt: document.expiresAt,
  createdAt: document.createdAt
})

const mcpKeyRepository = {
  create: async (payload: CreateMcpKeyPayload): Promise<McpKeyRecord> => {
    const created = await McpKeyModel.create({
      ...payload,
      userId: toObjectId(payload.userId),
      name: payload.name.trim(),
      isActive: true,
      usageCount: 0
    })
    return toKey(created.toObject<McpKeyLean>())
  },

  countByUser: async (userId: string): Promise<number> => {
    return McpKeyModel.countDocuments({ userId: toObjectId(userId) })
  },

  findAllByUser: async (userId: string): Promise<McpKeyRecord[]> => {
    const keys = await McpKeyModel.find({ userId: toObjectId(userId) }).sort({ createdAt: -1 }).lean<McpKeyLean[]>()
    return keys.map(toKey)
  },

  findByHash: async (hash: string): Promise<McpKeyRecord | null> => {
    const key = await McpKeyModel.findOne({ hash }).lean<McpKeyLean>()
    return key ? toKey(key) : null
  },

  update: async (id: string, userId: string, payload: UpdateMcpKeyPayload): Promise<McpKeyRecord | null> => {
    const setData = {
      ...payload,
      ...(payload.name !== undefined && { name: payload.name.trim() })
    }
    const updated = await McpKeyModel.findOneAndUpdate(
      { _id: toObjectId(id), userId: toObjectId(userId) },
      { $set: setData },
      { new: true }
    ).lean<McpKeyLean>()
    return updated ? toKey(updated) : null
  },

  registerUsage: async (id: string): Promise<void> => {
    await McpKeyModel.updateOne({ _id: toObjectId(id) }, { $set: { lastUsedAt: new Date() }, $inc: { usageCount: 1 } })
  },

  delete: async (id: string, userId: string): Promise<boolean> => {
    const result = await McpKeyModel.deleteOne({ _id: toObjectId(id), userId: toObjectId(userId) })
    return result.deletedCount > 0
  }
}

export default mcpKeyRepository
