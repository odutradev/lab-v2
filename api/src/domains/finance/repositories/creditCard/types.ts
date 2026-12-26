import type { Document, Types } from 'mongoose'

export interface CreditCard {
  userId: Types.ObjectId
  name: string
  color: string
  limitCents: number
  closingDay: number
  dueDay: number
  paymentAccountId?: Types.ObjectId
  isArchived: boolean
}

export interface CreditCardDocument extends CreditCard, Document {
  createdAt: Date
  updatedAt: Date
}

export type CreditCardLean = CreditCard & { _id: Types.ObjectId }

export interface CreditCardRecord {
  id: string
  userId: string
  name: string
  color: string
  limitCents: number
  closingDay: number
  dueDay: number
  paymentAccountId?: string
  isArchived: boolean
}

export interface CreateCreditCardPayload {
  userId: string
  name: string
  color: string
  limitCents: number
  closingDay: number
  dueDay: number
  paymentAccountId?: string
}

export interface UpdateCreditCardPayload {
  name?: string
  color?: string
  limitCents?: number
  closingDay?: number
  dueDay?: number
  paymentAccountId?: string | null
  isArchived?: boolean
}
