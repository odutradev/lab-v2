import type { Document, Types } from 'mongoose'

export type FinanceRecurrenceType = 'income' | 'expense'

export interface FinanceRecurrence {
  userId: Types.ObjectId
  type: FinanceRecurrenceType
  amountCents: number
  description: string
  categoryId?: Types.ObjectId
  accountId?: Types.ObjectId
  creditCardId?: Types.ObjectId
  dayOfMonth: number
  startMonth: string
  endMonth?: string
  skippedMonths: string[]
  isActive: boolean
}

export interface FinanceRecurrenceDocument extends FinanceRecurrence, Document {
  createdAt: Date
  updatedAt: Date
}

export type FinanceRecurrenceLean = FinanceRecurrence & { _id: Types.ObjectId }

export interface FinanceRecurrenceRecord {
  id: string
  userId: string
  type: FinanceRecurrenceType
  amountCents: number
  description: string
  categoryId?: string
  accountId?: string
  creditCardId?: string
  dayOfMonth: number
  startMonth: string
  endMonth?: string
  skippedMonths: string[]
  isActive: boolean
}

export interface CreateFinanceRecurrencePayload {
  userId: string
  type: FinanceRecurrenceType
  amountCents: number
  description: string
  categoryId?: string
  accountId?: string
  creditCardId?: string
  dayOfMonth: number
  startMonth: string
}

export interface UpdateFinanceRecurrencePayload {
  amountCents?: number
  description?: string
  categoryId?: string
  accountId?: string | null
  creditCardId?: string | null
  dayOfMonth?: number
  endMonth?: string | null
  isActive?: boolean
}
