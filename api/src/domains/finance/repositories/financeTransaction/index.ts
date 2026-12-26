import { FinanceTransactionModel } from '@domains/finance/repositories/financeTransaction/model'
import { toObjectId } from '@database/utils'

import type { FinanceTransactionLean, FinanceTransactionRecord, CreateFinanceTransactionPayload, UpdateFinanceTransactionPayload, ListFinanceTransactionsFilters, ListFinanceTransactionsResult } from '@domains/finance/repositories/financeTransaction/types'
import type { Types } from 'mongoose'

const ReferenceFields = ['categoryId', 'accountId', 'destinationAccountId', 'creditCardId'] as const

const ClearableFields = ['invoiceMonth', 'notes'] as const

const DuplicateKeyErrorCode = 11000

const toOptionalId = (value?: Types.ObjectId): string | undefined => value?.toString()

const toTransaction = (document: FinanceTransactionLean): FinanceTransactionRecord => ({
  id: document._id.toString(),
  userId: document.userId.toString(),
  type: document.type,
  amountCents: document.amountCents,
  description: document.description,
  date: document.date,
  categoryId: toOptionalId(document.categoryId),
  accountId: toOptionalId(document.accountId),
  destinationAccountId: toOptionalId(document.destinationAccountId),
  creditCardId: toOptionalId(document.creditCardId),
  invoiceMonth: document.invoiceMonth,
  isPaid: document.isPaid,
  installmentGroupId: document.installmentGroupId,
  installmentNumber: document.installmentNumber,
  installmentTotal: document.installmentTotal,
  recurrenceId: toOptionalId(document.recurrenceId),
  recurrenceMonth: document.recurrenceMonth,
  notes: document.notes,
  createdAt: document.createdAt,
  updatedAt: document.updatedAt
})

const toOptionalObjectId = (value?: string): Types.ObjectId | undefined => value ? toObjectId(value) : undefined

const buildCreateData = (payload: CreateFinanceTransactionPayload) => ({
  ...payload,
  userId: toObjectId(payload.userId),
  description: payload.description.trim(),
  notes: payload.notes?.trim() || undefined,
  categoryId: toOptionalObjectId(payload.categoryId),
  accountId: toOptionalObjectId(payload.accountId),
  destinationAccountId: toOptionalObjectId(payload.destinationAccountId),
  creditCardId: toOptionalObjectId(payload.creditCardId),
  recurrenceId: toOptionalObjectId(payload.recurrenceId)
})

const buildUpdateQuery = (payload: UpdateFinanceTransactionPayload) => {
  const referenceSet = ReferenceFields
    .filter((field) => typeof payload[field] === 'string')
    .reduce((result, field) => ({ ...result, [field]: toObjectId(String(payload[field])) }), {})

  const clearableSet = ClearableFields
    .filter((field) => typeof payload[field] === 'string')
    .reduce((result, field) => ({ ...result, [field]: String(payload[field]).trim() }), {})

  const unsetFields = [...ReferenceFields, ...ClearableFields]
    .filter((field) => payload[field] === null)
    .reduce((result, field) => ({ ...result, [field]: 1 }), {})

  const setData = {
    ...(payload.amountCents !== undefined && { amountCents: payload.amountCents }),
    ...(payload.description !== undefined && { description: payload.description.trim() }),
    ...(payload.date !== undefined && { date: payload.date }),
    ...(payload.isPaid !== undefined && { isPaid: payload.isPaid }),
    ...referenceSet,
    ...clearableSet
  }

  return Object.keys(unsetFields).length > 0 ? { $set: setData, $unset: unsetFields } : { $set: setData }
}

const escapeRegex = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const buildListQuery = (filters: ListFinanceTransactionsFilters) => ({
  userId: toObjectId(filters.userId),
  ...((filters.startDate || filters.endDate) && {
    date: {
      ...(filters.startDate && { $gte: filters.startDate }),
      ...(filters.endDate && { $lte: filters.endDate })
    }
  }),
  ...(filters.type && { type: filters.type }),
  ...(filters.accountId && { $or: [{ accountId: toObjectId(filters.accountId) }, { destinationAccountId: toObjectId(filters.accountId) }] }),
  ...(filters.creditCardId && { creditCardId: toObjectId(filters.creditCardId) }),
  ...(filters.categoryId && { categoryId: toObjectId(filters.categoryId) }),
  ...(filters.invoiceMonth && { invoiceMonth: filters.invoiceMonth }),
  ...(filters.isPaid !== undefined && { isPaid: filters.isPaid }),
  ...(filters.search && { description: { $regex: escapeRegex(filters.search.trim()), $options: 'i' } })
})

const financeTransactionRepository = {
  createMany: async (payloads: CreateFinanceTransactionPayload[]): Promise<FinanceTransactionRecord[]> => {
    const created = await FinanceTransactionModel.insertMany(payloads.map(buildCreateData))
    return created.map((document) => toTransaction(document.toObject<FinanceTransactionLean>()))
  },

  findByIdAndUser: async (id: string, userId: string): Promise<FinanceTransactionRecord | null> => {
    const transaction = await FinanceTransactionModel.findOne({ _id: toObjectId(id), userId: toObjectId(userId) }).lean<FinanceTransactionLean>()
    return transaction ? toTransaction(transaction) : null
  },

  list: async (filters: ListFinanceTransactionsFilters, offset: number, limit: number): Promise<ListFinanceTransactionsResult> => {
    const query = buildListQuery(filters)
    const [rows, count] = await Promise.all([
      FinanceTransactionModel.find(query).sort({ date: -1, createdAt: -1 }).skip(offset).limit(limit).lean<FinanceTransactionLean[]>(),
      FinanceTransactionModel.countDocuments(query)
    ])
    return { rows: rows.map(toTransaction), count }
  },

  findAll: async (filters: ListFinanceTransactionsFilters): Promise<FinanceTransactionRecord[]> => {
    const transactions = await FinanceTransactionModel.find(buildListQuery(filters)).sort({ date: 1, createdAt: 1 }).lean<FinanceTransactionLean[]>()
    return transactions.map(toTransaction)
  },

  existsWithReference: async (userId: string, field: typeof ReferenceFields[number], id: string): Promise<boolean> => {
    const found = await FinanceTransactionModel.exists({ userId: toObjectId(userId), [field]: toObjectId(id) })
    return Boolean(found)
  },

  update: async (id: string, userId: string, payload: UpdateFinanceTransactionPayload): Promise<FinanceTransactionRecord | null> => {
    const updated = await FinanceTransactionModel.findOneAndUpdate(
      { _id: toObjectId(id), userId: toObjectId(userId) },
      buildUpdateQuery(payload),
      { new: true }
    ).lean<FinanceTransactionLean>()
    return updated ? toTransaction(updated) : null
  },

  delete: async (id: string, userId: string): Promise<boolean> => {
    const result = await FinanceTransactionModel.deleteOne({ _id: toObjectId(id), userId: toObjectId(userId) })
    return result.deletedCount > 0
  },

  insertRecurrenceOccurrences: async (payloads: CreateFinanceTransactionPayload[]): Promise<number> => {
    if (payloads.length === 0) return 0
    return FinanceTransactionModel.insertMany(payloads.map(buildCreateData), { ordered: false })
      .then((created) => created.length)
      .catch((error: { code?: number, insertedDocs?: unknown[] }) => {
        if (error.code !== DuplicateKeyErrorCode) throw error
        return error.insertedDocs?.length ?? 0
      })
  },

  findRecurrenceMonths: async (userId: string, recurrenceIds: string[]): Promise<Array<{ recurrenceId: string, recurrenceMonth: string }>> => {
    if (recurrenceIds.length === 0) return []
    const occurrences = await FinanceTransactionModel.find(
      { userId: toObjectId(userId), recurrenceId: { $in: recurrenceIds.map(toObjectId) } },
      { recurrenceId: 1, recurrenceMonth: 1 }
    ).lean<Array<{ recurrenceId: Types.ObjectId, recurrenceMonth: string }>>()
    return occurrences.map((occurrence) => ({ recurrenceId: occurrence.recurrenceId.toString(), recurrenceMonth: occurrence.recurrenceMonth }))
  },

  deletePendingRecurrenceOccurrences: async (userId: string, recurrenceId: string, fromMonth: string): Promise<number> => {
    const result = await FinanceTransactionModel.deleteMany({
      userId: toObjectId(userId),
      recurrenceId: toObjectId(recurrenceId),
      recurrenceMonth: { $gte: fromMonth },
      $or: [{ isPaid: false }, { creditCardId: { $exists: true } }]
    })
    return result.deletedCount
  },

  deleteInstallments: async (userId: string, installmentGroupId: string, fromInstallmentNumber: number): Promise<number> => {
    const result = await FinanceTransactionModel.deleteMany({
      userId: toObjectId(userId),
      installmentGroupId,
      installmentNumber: { $gte: fromInstallmentNumber }
    })
    return result.deletedCount
  }
}

export default financeTransactionRepository
