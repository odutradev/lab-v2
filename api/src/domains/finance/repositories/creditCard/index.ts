import { CreditCardModel } from '@domains/finance/repositories/creditCard/model'
import { toObjectId } from '@database/utils'

import type { CreditCardLean, CreditCardRecord, CreateCreditCardPayload, UpdateCreditCardPayload } from '@domains/finance/repositories/creditCard/types'

const toCreditCard = (document: CreditCardLean): CreditCardRecord => ({
  id: document._id.toString(),
  userId: document.userId.toString(),
  name: document.name,
  color: document.color,
  limitCents: document.limitCents,
  closingDay: document.closingDay,
  dueDay: document.dueDay,
  paymentAccountId: document.paymentAccountId?.toString(),
  isArchived: document.isArchived
})

const buildUpdateQuery = (payload: UpdateCreditCardPayload) => {
  const { paymentAccountId, ...rest } = payload
  const setData = {
    ...rest,
    ...(rest.name !== undefined && { name: rest.name.trim() }),
    ...(paymentAccountId && { paymentAccountId: toObjectId(paymentAccountId) })
  }
  return paymentAccountId === null ? { $set: setData, $unset: { paymentAccountId: 1 } } : { $set: setData }
}

const creditCardRepository = {
  create: async (payload: CreateCreditCardPayload): Promise<CreditCardRecord> => {
    const created = await CreditCardModel.create({
      ...payload,
      userId: toObjectId(payload.userId),
      name: payload.name.trim(),
      paymentAccountId: payload.paymentAccountId ? toObjectId(payload.paymentAccountId) : undefined,
      isArchived: false
    })
    return toCreditCard(created.toObject<CreditCardLean>())
  },

  findByIdAndUser: async (id: string, userId: string): Promise<CreditCardRecord | null> => {
    const card = await CreditCardModel.findOne({ _id: toObjectId(id), userId: toObjectId(userId) }).lean<CreditCardLean>()
    return card ? toCreditCard(card) : null
  },

  findAllByUser: async (userId: string, shouldIncludeArchived = false): Promise<CreditCardRecord[]> => {
    const query = shouldIncludeArchived ? { userId: toObjectId(userId) } : { userId: toObjectId(userId), isArchived: false }
    const cards = await CreditCardModel.find(query).sort({ createdAt: 1 }).lean<CreditCardLean[]>()
    return cards.map(toCreditCard)
  },

  update: async (id: string, userId: string, payload: UpdateCreditCardPayload): Promise<CreditCardRecord | null> => {
    const updated = await CreditCardModel.findOneAndUpdate(
      { _id: toObjectId(id), userId: toObjectId(userId) },
      buildUpdateQuery(payload),
      { new: true }
    ).lean<CreditCardLean>()
    return updated ? toCreditCard(updated) : null
  },

  delete: async (id: string, userId: string): Promise<boolean> => {
    const result = await CreditCardModel.deleteOne({ _id: toObjectId(id), userId: toObjectId(userId) })
    return result.deletedCount > 0
  }
}

export default creditCardRepository
