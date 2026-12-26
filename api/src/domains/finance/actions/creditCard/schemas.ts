import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi'
import { z } from 'zod'

import { paginationQuerySchema, createPaginatedSchema } from '@factories/pagination/schemas'
import { MonthKeyRegex, DateKeyRegex } from '@domains/finance/utils/month'
import registry from '@factories/docs/registry'

extendZodWithOpenApi(z)

export const invoiceSummarySchema = registry.register('InvoiceSummary', z.object({
  invoiceMonth: z.string(),
  closingDate: z.string(),
  dueDate: z.string(),
  totalCents: z.number(),
  paidCents: z.number(),
  remainingCents: z.number(),
  status: z.enum(['open', 'closed', 'paid', 'overdue'])
}))

export const creditCardResponseSchema = registry.register('CreditCardResponse', z.object({
  id: z.string(),
  userId: z.string(),
  name: z.string(),
  color: z.string(),
  limitCents: z.number(),
  closingDay: z.number(),
  dueDay: z.number(),
  paymentAccountId: z.string().optional(),
  isArchived: z.boolean(),
  usedCents: z.number(),
  availableCents: z.number(),
  currentInvoice: invoiceSummarySchema
}))

export const listCreditCardsQuerySchema = registry.register('ListCreditCardsQuery', paginationQuerySchema.extend({
  shouldIncludeArchived: z.enum(['true', 'false']).optional()
}))

export const listCreditCardsResponseSchema = registry.register(
  'ListCreditCardsResponse',
  createPaginatedSchema(creditCardResponseSchema, 'PaginatedCreditCards')
)

export const createCreditCardBodySchema = registry.register('CreateCreditCardBody', z.object({
  name: z.string().trim().min(1, 'Nome do cartão é obrigatório').max(60),
  color: z.string().min(1).max(30),
  limitCents: z.number().int().min(0).max(1000000000),
  closingDay: z.number().int().min(1).max(31),
  dueDay: z.number().int().min(1).max(31),
  paymentAccountId: z.string().optional()
}))

export const updateCreditCardBodySchema = registry.register('UpdateCreditCardBody', z.object({
  name: z.string().trim().min(1).max(60).optional(),
  color: z.string().min(1).max(30).optional(),
  limitCents: z.number().int().min(0).max(1000000000).optional(),
  closingDay: z.number().int().min(1).max(31).optional(),
  dueDay: z.number().int().min(1).max(31).optional(),
  paymentAccountId: z.string().nullable().optional(),
  isArchived: z.boolean().optional()
}))

export const creditCardParamsSchema = registry.register('CreditCardParams', z.object({
  id: z.string().min(1, 'ID do cartão é obrigatório')
}))

export const invoiceDetailsQuerySchema = registry.register('InvoiceDetailsQuery', z.object({
  invoiceMonth: z.string().regex(MonthKeyRegex, 'Mês da fatura deve estar no formato YYYY-MM').optional()
}))

export const invoiceDetailsResponseSchema = registry.register('InvoiceDetailsResponse', z.object({
  creditCardId: z.string(),
  invoice: invoiceSummarySchema,
  previousInvoiceMonth: z.string(),
  nextInvoiceMonth: z.string()
}))

export const payInvoiceBodySchema = registry.register('PayInvoiceBody', z.object({
  invoiceMonth: z.string().regex(MonthKeyRegex, 'Mês da fatura deve estar no formato YYYY-MM'),
  accountId: z.string().min(1, 'Conta de pagamento é obrigatória'),
  amountCents: z.number().int().min(1).optional(),
  date: z.string().regex(DateKeyRegex, 'Data deve seguir o formato YYYY-MM-DD').optional()
}))

export const removeCreditCardResponseSchema = registry.register('RemoveCreditCardResponse', z.object({
  id: z.string(),
  isArchived: z.boolean()
}))
