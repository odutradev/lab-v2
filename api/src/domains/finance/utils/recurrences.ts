import financeTransactionRepository from '@domains/finance/repositories/financeTransaction'
import financeRecurrenceRepository from '@domains/finance/repositories/financeRecurrence'
import { buildDateInMonth, computeInvoiceMonth } from '@domains/finance/utils/month'

import type { CreateFinanceTransactionPayload } from '@domains/finance/repositories/financeTransaction/types'
import type { FinanceRecurrenceRecord } from '@domains/finance/repositories/financeRecurrence/types'
import type { CreditCardRecord } from '@domains/finance/repositories/creditCard/types'

const isMonthCovered = (recurrence: FinanceRecurrenceRecord, month: string): boolean => {
  if (month < recurrence.startMonth) return false
  if (recurrence.endMonth && month > recurrence.endMonth) return false
  return !recurrence.skippedMonths.includes(month)
}

export const buildRecurrenceOccurrence = (recurrence: FinanceRecurrenceRecord, month: string, creditCard?: CreditCardRecord): CreateFinanceTransactionPayload => {
  const date = buildDateInMonth(month, recurrence.dayOfMonth)
  return {
    userId: recurrence.userId,
    type: recurrence.type,
    amountCents: recurrence.amountCents,
    description: recurrence.description,
    date,
    categoryId: recurrence.categoryId,
    accountId: creditCard ? undefined : recurrence.accountId,
    creditCardId: creditCard?.id,
    invoiceMonth: creditCard ? computeInvoiceMonth(date, creditCard.closingDay) : undefined,
    isPaid: Boolean(creditCard),
    recurrenceId: recurrence.id,
    recurrenceMonth: month
  }
}

// Cria, só uma vez por mês, os lançamentos das contas fixas ativas nos meses pedidos.
const ensureRecurringTransactions = async (userId: string, months: string[], creditCards: CreditCardRecord[]): Promise<number> => {
  const recurrences = await financeRecurrenceRepository.findAllByUser(userId, true)
  if (recurrences.length === 0) return 0

  const existing = await financeTransactionRepository.findRecurrenceMonths(userId, recurrences.map((recurrence) => recurrence.id))
  const existingKeys = new Set(existing.map((occurrence) => `${occurrence.recurrenceId}:${occurrence.recurrenceMonth}`))

  const payloads = recurrences.flatMap((recurrence) => {
    const creditCard = creditCards.find((card) => card.id === recurrence.creditCardId)
    if (recurrence.creditCardId && !creditCard) return []
    return [...new Set(months)]
      .filter((month) => isMonthCovered(recurrence, month) && !existingKeys.has(`${recurrence.id}:${month}`))
      .map((month) => buildRecurrenceOccurrence(recurrence, month, creditCard))
  })

  return financeTransactionRepository.insertRecurrenceOccurrences(payloads)
}

export default ensureRecurringTransactions
