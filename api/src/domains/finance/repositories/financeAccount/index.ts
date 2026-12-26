import { FinanceAccountModel } from '@domains/finance/repositories/financeAccount/model'
import { toObjectId } from '@database/utils'

import type { FinanceAccountLean, FinanceAccountRecord, CreateFinanceAccountPayload, UpdateFinanceAccountPayload } from '@domains/finance/repositories/financeAccount/types'

const toAccount = (document: FinanceAccountLean): FinanceAccountRecord => ({
  id: document._id.toString(),
  userId: document.userId.toString(),
  name: document.name,
  type: document.type,
  color: document.color,
  initialBalanceCents: document.initialBalanceCents,
  isIncludedInTotal: document.isIncludedInTotal,
  isArchived: document.isArchived,
  createdAt: document.createdAt,
  updatedAt: document.updatedAt
})

const financeAccountRepository = {
  create: async (payload: CreateFinanceAccountPayload): Promise<FinanceAccountRecord> => {
    const created = await FinanceAccountModel.create({
      ...payload,
      userId: toObjectId(payload.userId),
      name: payload.name.trim(),
      isArchived: false
    })
    return toAccount(created.toObject<FinanceAccountLean>())
  },

  findByIdAndUser: async (id: string, userId: string): Promise<FinanceAccountRecord | null> => {
    const account = await FinanceAccountModel.findOne({ _id: toObjectId(id), userId: toObjectId(userId) }).lean<FinanceAccountLean>()
    return account ? toAccount(account) : null
  },

  findAllByUser: async (userId: string, shouldIncludeArchived = false): Promise<FinanceAccountRecord[]> => {
    const query = shouldIncludeArchived ? { userId: toObjectId(userId) } : { userId: toObjectId(userId), isArchived: false }
    const accounts = await FinanceAccountModel.find(query).sort({ createdAt: 1 }).lean<FinanceAccountLean[]>()
    return accounts.map(toAccount)
  },

  update: async (id: string, userId: string, payload: UpdateFinanceAccountPayload): Promise<FinanceAccountRecord | null> => {
    const updateData = { ...payload, ...(payload.name !== undefined && { name: payload.name.trim() }) }
    const updated = await FinanceAccountModel.findOneAndUpdate(
      { _id: toObjectId(id), userId: toObjectId(userId) },
      updateData,
      { new: true }
    ).lean<FinanceAccountLean>()
    return updated ? toAccount(updated) : null
  },

  delete: async (id: string, userId: string): Promise<boolean> => {
    const result = await FinanceAccountModel.deleteOne({ _id: toObjectId(id), userId: toObjectId(userId) })
    return result.deletedCount > 0
  }
}

export default financeAccountRepository
