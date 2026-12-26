import { FinanceCategoryModel } from '@domains/finance/repositories/financeCategory/model'
import { toObjectId } from '@database/utils'

import type { FinanceCategoryLean, FinanceCategoryRecord, CreateFinanceCategoryPayload, UpdateFinanceCategoryPayload } from '@domains/finance/repositories/financeCategory/types'

const toCategory = (document: FinanceCategoryLean): FinanceCategoryRecord => ({
  id: document._id.toString(),
  userId: document.userId.toString(),
  name: document.name,
  type: document.type,
  color: document.color,
  icon: document.icon,
  monthlyBudgetCents: document.monthlyBudgetCents,
  isArchived: document.isArchived
})

const financeCategoryRepository = {
  createMany: async (payloads: CreateFinanceCategoryPayload[]): Promise<FinanceCategoryRecord[]> => {
    const created = await FinanceCategoryModel.insertMany(payloads.map((payload) => ({
      ...payload,
      userId: toObjectId(payload.userId),
      name: payload.name.trim(),
      isArchived: false
    })))
    return created.map((document) => toCategory(document.toObject<FinanceCategoryLean>()))
  },

  countByUser: async (userId: string): Promise<number> => {
    return FinanceCategoryModel.countDocuments({ userId: toObjectId(userId) })
  },

  findByIdAndUser: async (id: string, userId: string): Promise<FinanceCategoryRecord | null> => {
    const category = await FinanceCategoryModel.findOne({ _id: toObjectId(id), userId: toObjectId(userId) }).lean<FinanceCategoryLean>()
    return category ? toCategory(category) : null
  },

  findAllByUser: async (userId: string): Promise<FinanceCategoryRecord[]> => {
    const categories = await FinanceCategoryModel.find({ userId: toObjectId(userId) }).sort({ type: 1, createdAt: 1 }).lean<FinanceCategoryLean[]>()
    return categories.map(toCategory)
  },

  update: async (id: string, userId: string, payload: UpdateFinanceCategoryPayload): Promise<FinanceCategoryRecord | null> => {
    const { monthlyBudgetCents, ...rest } = payload
    const setData = {
      ...rest,
      ...(rest.name !== undefined && { name: rest.name.trim() }),
      ...(typeof monthlyBudgetCents === 'number' && { monthlyBudgetCents })
    }
    const updateQuery = monthlyBudgetCents === null ? { $set: setData, $unset: { monthlyBudgetCents: 1 } } : { $set: setData }
    const updated = await FinanceCategoryModel.findOneAndUpdate(
      { _id: toObjectId(id), userId: toObjectId(userId) },
      updateQuery,
      { new: true }
    ).lean<FinanceCategoryLean>()
    return updated ? toCategory(updated) : null
  }
}

export default financeCategoryRepository
