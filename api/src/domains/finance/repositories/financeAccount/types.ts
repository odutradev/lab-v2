import type { AccountTypes } from '@domains/finance/utils/catalog'
import type { Document, Types } from 'mongoose'

export type FinanceAccountType = typeof AccountTypes[number]

export interface FinanceAccount {
  userId: Types.ObjectId
  name: string
  type: FinanceAccountType
  color: string
  initialBalanceCents: number
  isIncludedInTotal: boolean
  isArchived: boolean
}

export interface FinanceAccountDocument extends FinanceAccount, Document {
  createdAt: Date
  updatedAt: Date
}

export type FinanceAccountLean = FinanceAccount & { _id: Types.ObjectId, createdAt?: Date, updatedAt?: Date }

export interface FinanceAccountRecord {
  id: string
  userId: string
  name: string
  type: FinanceAccountType
  color: string
  initialBalanceCents: number
  isIncludedInTotal: boolean
  isArchived: boolean
  createdAt?: Date
  updatedAt?: Date
}

export interface CreateFinanceAccountPayload {
  userId: string
  name: string
  type: FinanceAccountType
  color: string
  initialBalanceCents: number
  isIncludedInTotal: boolean
}

export interface UpdateFinanceAccountPayload {
  name?: string
  type?: FinanceAccountType
  color?: string
  initialBalanceCents?: number
  isIncludedInTotal?: boolean
  isArchived?: boolean
}
