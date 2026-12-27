import type { Document, Types } from 'mongoose'

export type McpScope = 'read' | 'write' | 'full'

export type McpModule = 'habits' | 'challenges' | 'workouts' | 'nutrition' | 'finance' | 'calendar' | 'profile'

export interface McpKey {
  userId: Types.ObjectId
  name: string
  prefix: string
  hash: string
  scope: McpScope
  modules: McpModule[]
  isActive: boolean
  usageCount: number
  lastUsedAt?: Date
  expiresAt?: Date
}

export interface McpKeyDocument extends McpKey, Document {
  createdAt: Date
  updatedAt: Date
}

export type McpKeyLean = McpKey & { _id: Types.ObjectId, createdAt: Date }

export interface McpKeyRecord {
  id: string
  userId: string
  name: string
  prefix: string
  scope: McpScope
  modules: McpModule[]
  isActive: boolean
  usageCount: number
  lastUsedAt?: Date
  expiresAt?: Date
  createdAt: Date
}

export interface CreateMcpKeyPayload {
  userId: string
  name: string
  prefix: string
  hash: string
  scope: McpScope
  modules: McpModule[]
  expiresAt?: Date
}

export interface UpdateMcpKeyPayload {
  name?: string
  scope?: McpScope
  modules?: McpModule[]
  isActive?: boolean
}
