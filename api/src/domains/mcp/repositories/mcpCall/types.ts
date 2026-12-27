import type { Document, Types } from 'mongoose'

export interface McpCall {
  userId: Types.ObjectId
  keyId: Types.ObjectId
  keyName: string
  toolName: string
  statusCode: number
  isError: boolean
  durationMs: number
}

export interface McpCallDocument extends McpCall, Document {
  createdAt: Date
  updatedAt: Date
}

export type McpCallLean = McpCall & { _id: Types.ObjectId, createdAt: Date }

export interface McpCallRecord {
  id: string
  keyId: string
  keyName: string
  toolName: string
  statusCode: number
  isError: boolean
  durationMs: number
  createdAt: Date
}

export interface CreateMcpCallPayload {
  userId: string
  keyId: string
  keyName: string
  toolName: string
  statusCode: number
  isError: boolean
  durationMs: number
}

export interface ListMcpCallsFilters {
  keyId?: string
  offset: number
  limit: number
}
