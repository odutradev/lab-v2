import { Schema, model } from 'mongoose'

import type { CreditCardDocument } from '@domains/finance/repositories/creditCard/types'

const creditCardSchema = new Schema<CreditCardDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    color: { type: String, required: true },
    limitCents: { type: Number, required: true, min: 0 },
    closingDay: { type: Number, required: true, min: 1, max: 31 },
    dueDay: { type: Number, required: true, min: 1, max: 31 },
    paymentAccountId: { type: Schema.Types.ObjectId, ref: 'FinanceAccount', required: false },
    isArchived: { type: Boolean, default: false }
  },
  {
    timestamps: true,
    versionKey: false,
    collection: 'creditCards'
  }
)

export const CreditCardModel = model<CreditCardDocument>('CreditCard', creditCardSchema)
