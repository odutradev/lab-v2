import { FinanceRecurrenceModel } from '@domains/finance/repositories/financeRecurrence/model'
import { toObjectId } from '@database/utils'

import type { FinanceRecurrenceLean, FinanceRecurrenceRecord, CreateFinanceRecurrencePayload, UpdateFinanceRecurrencePayload } from '@domains/finance/repositories/financeRecurrence/types'

const ReferenceFields = ['accountId', 'creditCardId'] as const

const toRecurrence = (document: FinanceRecurrenceLean): FinanceRecurrenceRecord => ({
  id: document._id.toString(),
  userId: document.userId.toString(),
  type: document.type,
  amountCents: document.amountCents,
  description: document.description,
  categoryId: document.categoryId?.toString(),
  accountId: document.accountId?.toString(),
  creditCardId: document.creditCardId?.toString(),
  dayOfMonth: document.dayOfMonth,
  startMonth: document.startMonth,
  endMonth: document.endMonth,
  skippedMonths: document.skippedMonths || [],
  isActive: document.isActive
})

const buildUpdateQuery = (payload: UpdateFinanceRecurrencePayload) => {
  const { accountId, creditCardId, categoryId, endMonth, description, ...rest } = payload
  const references = { accountId, creditCardId }
  const setData = {
    ...rest,
    ...(description !== undefined && { description: description.trim() }),
    ...(categoryId && { categoryId: toObjectId(categoryId) }),
    ...(typeof endMonth === 'string' && { endMonth }),
    ...ReferenceFields
      .filter((field) => typeof references[field] === 'string')
      .reduce((result, field) => ({ ...result, [field]: toObjectId(String(references[field])) }), {})
  }
  const unsetData = {
    ...(endMonth === null && { endMonth: 1 }),
    ...ReferenceFields
      .filter((field) => references[field] === null)
      .reduce((result, field) => ({ ...result, [field]: 1 }), {})
  }
  return Object.keys(unsetData).length > 0 ? { $set: setData, $unset: unsetData } : { $set: setData }
}

const financeRecurrenceRepository = {
  create: async (payload: CreateFinanceRecurrencePayload): Promise<FinanceRecurrenceRecord> => {
    const created = await FinanceRecurrenceModel.create({
      ...payload,
      userId: toObjectId(payload.userId),
      description: payload.description.trim(),
      categoryId: payload.categoryId ? toObjectId(payload.categoryId) : undefined,
      accountId: payload.accountId ? toObjectId(payload.accountId) : undefined,
      creditCardId: payload.creditCardId ? toObjectId(payload.creditCardId) : undefined,
      skippedMonths: [],
      isActive: true
    })
    return toRecurrence(created.toObject<FinanceRecurrenceLean>())
  },

  findByIdAndUser: async (id: string, userId: string): Promise<FinanceRecurrenceRecord | null> => {
    const recurrence = await FinanceRecurrenceModel.findOne({ _id: toObjectId(id), userId: toObjectId(userId) }).lean<FinanceRecurrenceLean>()
    return recurrence ? toRecurrence(recurrence) : null
  },

  findAllByUser: async (userId: string, isActive?: boolean): Promise<FinanceRecurrenceRecord[]> => {
    const query = isActive === undefined ? { userId: toObjectId(userId) } : { userId: toObjectId(userId), isActive }
    const recurrences = await FinanceRecurrenceModel.find(query).sort({ dayOfMonth: 1, createdAt: 1 }).lean<FinanceRecurrenceLean[]>()
    return recurrences.map(toRecurrence)
  },

  update: async (id: string, userId: string, payload: UpdateFinanceRecurrencePayload): Promise<FinanceRecurrenceRecord | null> => {
    const updated = await FinanceRecurrenceModel.findOneAndUpdate(
      { _id: toObjectId(id), userId: toObjectId(userId) },
      buildUpdateQuery(payload),
      { new: true }
    ).lean<FinanceRecurrenceLean>()
    return updated ? toRecurrence(updated) : null
  },

  addSkippedMonth: async (id: string, userId: string, month: string): Promise<void> => {
    await FinanceRecurrenceModel.updateOne({ _id: toObjectId(id), userId: toObjectId(userId) }, { $addToSet: { skippedMonths: month } })
  },

  delete: async (id: string, userId: string): Promise<boolean> => {
    const result = await FinanceRecurrenceModel.deleteOne({ _id: toObjectId(id), userId: toObjectId(userId) })
    return result.deletedCount > 0
  }
}

export default financeRecurrenceRepository
