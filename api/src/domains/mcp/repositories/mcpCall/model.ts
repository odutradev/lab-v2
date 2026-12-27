import { Schema, model } from 'mongoose'

import type { McpCallDocument } from '@domains/mcp/repositories/mcpCall/types'

export const CallRetentionSeconds = 30 * 24 * 60 * 60

const mcpCallSchema = new Schema<McpCallDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    keyId: { type: Schema.Types.ObjectId, ref: 'McpKey', required: true },
    keyName: { type: String, required: true },
    toolName: { type: String, required: true },
    statusCode: { type: Number, required: true },
    isError: { type: Boolean, required: true },
    durationMs: { type: Number, required: true }
  },
  {
    timestamps: true,
    versionKey: false,
    collection: 'mcpCalls'
  }
)

mcpCallSchema.index({ userId: 1, createdAt: -1 })
mcpCallSchema.index({ userId: 1, keyId: 1, createdAt: -1 })
mcpCallSchema.index({ createdAt: 1 }, { expireAfterSeconds: CallRetentionSeconds })

export const McpCallModel = model<McpCallDocument>('McpCall', mcpCallSchema)
