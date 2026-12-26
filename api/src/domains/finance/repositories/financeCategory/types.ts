import type { CategoryTypes } from '@domains/finance/utils/catalog'
import type { Document, Types } from 'mongoose'

export type FinanceCategoryType = typeof CategoryTypes[number]

export interface FinanceCategory {
  userId: Types.ObjectId
  name: string
  type: FinanceCategoryType
  color: string
  icon: string
  monthlyBudgetCents?: number
  isArchived: boolean
}

export interface FinanceCategoryDocument extends FinanceCategory, Document {
  createdAt: Date
  updatedAt: Date
}

export type FinanceCategoryLean = FinanceCategory & { _id: Types.ObjectId }

export interface FinanceCategoryRecord {
  id: string
  userId: string
  name: string
  type: FinanceCategoryType
  color: string
  icon: string
  monthlyBudgetCents?: number
  isArchived: boolean
}

export interface CreateFinanceCategoryPayload {
  userId: string
  name: string
  type: FinanceCategoryType
  color: string
  icon: string
  monthlyBudgetCents?: number
}

export interface UpdateFinanceCategoryPayload {
  name?: string
  color?: string
  icon?: string
  monthlyBudgetCents?: number | null
  isArchived?: boolean
}
