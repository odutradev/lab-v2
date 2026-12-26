import { Schema, model } from 'mongoose'

import { AccountTypes } from '@domains/finance/utils/catalog'

import type { FinanceAccountDocument } from '@domains/finance/repositories/financeAccount/types'

const financeAccountSchema = new Schema<FinanceAccountDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: AccountTypes, required: true },
    color: { type: String, required: true },
    initialBalanceCents: { type: Number, default: 0 },
    isIncludedInTotal: { type: Boolean, default: true },
    isArchived: { type: Boolean, default: false }
  },
  {
    timestamps: true,
    versionKey: false,
    collection: 'financeAccounts'
  }
)

export const FinanceAccountModel = model<FinanceAccountDocument>('FinanceAccount', financeAccountSchema)
