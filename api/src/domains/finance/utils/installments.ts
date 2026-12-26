import { randomUUID } from 'crypto'

import { addMonthsToDateKey, computeInvoiceMonth, shiftMonthKey } from '@domains/finance/utils/month'

import type { CreateFinanceTransactionPayload } from '@domains/finance/repositories/financeTransaction/types'
import type { CreditCardRecord } from '@domains/finance/repositories/creditCard/types'

export interface InstallmentInput {
  basePayload: Omit<CreateFinanceTransactionPayload, 'amountCents' | 'date' | 'invoiceMonth' | 'installmentGroupId' | 'installmentNumber' | 'installmentTotal'>
  totalAmountCents: number
  date: string
  installmentTotal: number
  creditCard: CreditCardRecord | null
}

export const splitAmount = (totalAmountCents: number, installmentTotal: number): number[] => {
  const baseAmount = Math.floor(totalAmountCents / installmentTotal)
  const remainder = totalAmountCents - baseAmount * installmentTotal
  return Array.from({ length: installmentTotal }, (_, index) => index === 0 ? baseAmount + remainder : baseAmount)
}

export const buildInstallmentPayloads = ({ basePayload, totalAmountCents, date, installmentTotal, creditCard }: InstallmentInput): CreateFinanceTransactionPayload[] => {
  const firstInvoiceMonth = creditCard ? computeInvoiceMonth(date, creditCard.closingDay) : undefined
  const installmentGroupId = installmentTotal > 1 ? randomUUID() : undefined

  return splitAmount(totalAmountCents, installmentTotal).map((amountCents, index) => ({
    ...basePayload,
    amountCents,
    date: addMonthsToDateKey(date, index),
    invoiceMonth: firstInvoiceMonth ? shiftMonthKey(firstInvoiceMonth, index) : undefined,
    isPaid: creditCard ? true : index === 0 && basePayload.isPaid,
    ...(installmentGroupId && { installmentGroupId, installmentNumber: index + 1, installmentTotal })
  }))
}
