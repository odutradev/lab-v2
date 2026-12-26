import type { listCreditCardsQuerySchema, createCreditCardBodySchema, updateCreditCardBodySchema, creditCardParamsSchema, invoiceDetailsQuerySchema, payInvoiceBodySchema } from './schemas'
import type { z } from 'zod'

export type ListCreditCardsQuery = z.infer<typeof listCreditCardsQuerySchema>
export type CreateCreditCardBody = z.infer<typeof createCreditCardBodySchema>
export type UpdateCreditCardBody = z.infer<typeof updateCreditCardBodySchema>
export type CreditCardParams = z.infer<typeof creditCardParamsSchema>
export type InvoiceDetailsQuery = z.infer<typeof invoiceDetailsQuerySchema>
export type PayInvoiceBody = z.infer<typeof payInvoiceBodySchema>
