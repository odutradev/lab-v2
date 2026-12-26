import type { TransactionTypes } from '@domains/finance/utils/catalog'
import type { Document, Types } from 'mongoose'

export type FinanceTransactionType = typeof TransactionTypes[number]

export interface FinanceTransaction {
  userId: Types.ObjectId
  type: FinanceTransactionType
  amountCents: number
  description: string
  date: string
  categoryId?: Types.ObjectId
  accountId?: Types.ObjectId
  destinationAccountId?: Types.ObjectId
  creditCardId?: Types.ObjectId
  invoiceMonth?: string
  isPaid: boolean
  installmentGroupId?: string
  installmentNumber?: number
  installmentTotal?: number
  recurrenceId?: Types.ObjectId
  recurrenceMonth?: string
  notes?: string
}

export interface FinanceTransactionDocument extends FinanceTransaction, Document {
  createdAt: Date
  updatedAt: Date
}

export type FinanceTransactionLean = FinanceTransaction & { _id: Types.ObjectId, createdAt?: Date, updatedAt?: Date }

export interface FinanceTransactionRecord {
  id: string
  userId: string
  type: FinanceTransactionType
  amountCents: number
  description: string
  date: string
  categoryId?: string
  accountId?: string
  destinationAccountId?: string
  creditCardId?: string
  invoiceMonth?: string
  isPaid: boolean
  installmentGroupId?: string
  installmentNumber?: number
  installmentTotal?: number
  recurrenceId?: string
  recurrenceMonth?: string
  notes?: string
  createdAt?: Date
  updatedAt?: Date
}

export interface CreateFinanceTransactionPayload {
  userId: string
  type: FinanceTransactionType
  amountCents: number
  description: string
  date: string
  categoryId?: string
  accountId?: string
  destinationAccountId?: string
  creditCardId?: string
  invoiceMonth?: string
  isPaid: boolean
  installmentGroupId?: string
  installmentNumber?: number
  installmentTotal?: number
  recurrenceId?: string
  recurrenceMonth?: string
  notes?: string
}

export interface UpdateFinanceTransactionPayload {
  amountCents?: number
  description?: string
  date?: string
  categoryId?: string | null
  accountId?: string | null
  destinationAccountId?: string | null
  creditCardId?: string | null
  invoiceMonth?: string | null
  isPaid?: boolean
  notes?: string | null
}

export interface ListFinanceTransactionsFilters {
  userId: string
  startDate?: string
  endDate?: string
  type?: FinanceTransactionType
  accountId?: string
  creditCardId?: string
  categoryId?: string
  invoiceMonth?: string
  search?: string
  isPaid?: boolean
}

export interface ListFinanceTransactionsResult {
  rows: FinanceTransactionRecord[]
  count: number
}
