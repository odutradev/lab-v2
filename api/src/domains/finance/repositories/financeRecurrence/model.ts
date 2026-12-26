import { Schema, model } from 'mongoose'

import type { FinanceRecurrenceDocument } from '@domains/finance/repositories/financeRecurrence/types'

const financeRecurrenceSchema = new Schema<FinanceRecurrenceDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: ['income', 'expense'], required: true },
    amountCents: { type: Number, required: true, min: 1 },
    description: { type: String, required: true, trim: true },
    categoryId: { type: Schema.Types.ObjectId, ref: 'FinanceCategory', required: false },
    accountId: { type: Schema.Types.ObjectId, ref: 'FinanceAccount', required: false },
    creditCardId: { type: Schema.Types.ObjectId, ref: 'CreditCard', required: false },
    dayOfMonth: { type: Number, required: true, min: 1, max: 31 },
    startMonth: { type: String, required: true },
    endMonth: { type: String, required: false },
    skippedMonths: { type: [String], default: [] },
    isActive: { type: Boolean, default: true }
  },
  {
    timestamps: true,
    versionKey: false,
    collection: 'financeRecurrences'
  }
)

export const FinanceRecurrenceModel = model<FinanceRecurrenceDocument>('FinanceRecurrence', financeRecurrenceSchema)
