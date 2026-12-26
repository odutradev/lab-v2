import type { FinanceAccountRecord } from '@domains/finance/repositories/financeAccount/types'
import type { CreditCardRecord } from '@domains/finance/repositories/creditCard/types'

export type InvoiceStatus = 'open' | 'closed' | 'paid' | 'overdue'

export interface InvoiceSummary {
  invoiceMonth: string
  closingDate: string
  dueDate: string
  totalCents: number
  paidCents: number
  remainingCents: number
  status: InvoiceStatus
}

export type AccountWithBalance = FinanceAccountRecord & { balanceCents: number }

export type CreditCardWithUsage = CreditCardRecord & {
  usedCents: number
  availableCents: number
  currentInvoice: InvoiceSummary
}
