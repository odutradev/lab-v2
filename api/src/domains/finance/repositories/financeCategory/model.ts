import { Schema, model } from 'mongoose'

import { CategoryTypes } from '@domains/finance/utils/catalog'

import type { FinanceCategoryDocument } from '@domains/finance/repositories/financeCategory/types'

const financeCategorySchema = new Schema<FinanceCategoryDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: CategoryTypes, required: true },
    color: { type: String, required: true },
    icon: { type: String, required: true },
    monthlyBudgetCents: { type: Number, required: false, min: 0 },
    isArchived: { type: Boolean, default: false }
  },
  {
    timestamps: true,
    versionKey: false,
    collection: 'financeCategories'
  }
)

export const FinanceCategoryModel = model<FinanceCategoryDocument>('FinanceCategory', financeCategorySchema)
