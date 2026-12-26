import { Schema, model } from 'mongoose'

import { TransactionTypes } from '@domains/finance/utils/catalog'

import type { FinanceTransactionDocument } from '@domains/finance/repositories/financeTransaction/types'

const financeTransactionSchema = new Schema<FinanceTransactionDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: TransactionTypes, required: true },
    amountCents: { type: Number, required: true, min: 1 },
    description: { type: String, required: true, trim: true },
    date: { type: String, required: true },
    categoryId: { type: Schema.Types.ObjectId, ref: 'FinanceCategory', required: false },
    accountId: { type: Schema.Types.ObjectId, ref: 'FinanceAccount', required: false },
    destinationAccountId: { type: Schema.Types.ObjectId, ref: 'FinanceAccount', required: false },
    creditCardId: { type: Schema.Types.ObjectId, ref: 'CreditCard', required: false },
    invoiceMonth: { type: String, required: false },
    isPaid: { type: Boolean, default: true },
    installmentGroupId: { type: String, required: false, index: true },
    installmentNumber: { type: Number, required: false },
    installmentTotal: { type: Number, required: false },
    recurrenceId: { type: Schema.Types.ObjectId, ref: 'FinanceRecurrence', required: false },
    recurrenceMonth: { type: String, required: false },
    notes: { type: String, required: false }
  },
  {
    timestamps: true,
    versionKey: false,
    collection: 'financeTransactions'
  }
)

financeTransactionSchema.index({ userId: 1, date: -1 })
financeTransactionSchema.index({ userId: 1, creditCardId: 1, invoiceMonth: 1 })
financeTransactionSchema.index({ recurrenceId: 1, recurrenceMonth: 1 }, { unique: true, partialFilterExpression: { recurrenceId: { $exists: true } } })

export const FinanceTransactionModel = model<FinanceTransactionDocument>('FinanceTransaction', financeTransactionSchema)
