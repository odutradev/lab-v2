import { Schema, model } from 'mongoose'

import type { McpKeyDocument } from '@domains/mcp/repositories/mcpKey/types'

const mcpKeySchema = new Schema<McpKeyDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    prefix: { type: String, required: true },
    hash: { type: String, required: true, unique: true },
    scope: { type: String, enum: ['read', 'write', 'full'], required: true },
    modules: { type: [String], default: [] },
    isActive: { type: Boolean, default: true },
    usageCount: { type: Number, default: 0 },
    lastUsedAt: { type: Date, required: false },
    expiresAt: { type: Date, required: false }
  },
  {
    timestamps: true,
    versionKey: false,
    collection: 'mcpKeys'
  }
)

export const McpKeyModel = model<McpKeyDocument>('McpKey', mcpKeySchema)
