import api from "@utils/api";

import type {
  FinanceDashboard,
  FinanceAccount,
  FinanceCategory,
  CreditCard,
  FinanceTransaction,
  InvoiceDetails,
  InvoiceSummary,
  CreateFinanceAccountPayload,
  UpdateFinanceAccountPayload,
  CreateCreditCardPayload,
  UpdateCreditCardPayload,
  CreateFinanceTransactionPayload,
  UpdateFinanceTransactionPayload,
  ListFinanceTransactionsParams,
  PayInvoicePayload,
  RemoveResponse,
  RemoveTransactionResponse,
  RemoveTransactionScope,
  FinanceRecurrence,
  UpdateFinanceRecurrencePayload,
  CreateFinanceCategoryPayload,
  UpdateFinanceCategoryPayload
} from "@actions/finance/types";
import type { PaginatedResponse } from "@utils/types/api";

export const getFinanceDashboardAction = async (month: string): Promise<FinanceDashboard> => {
  const response = await api.get<FinanceDashboard>("/finance/dashboard/details", { params: { month } });
  return response.data;
};

export const listFinanceAccountsAction = async (): Promise<FinanceAccount[]> => {
  const response = await api.get<PaginatedResponse<FinanceAccount>>("/finance/accounts/list");
  return response.data.data;
};

export const createFinanceAccountAction = async (payload: CreateFinanceAccountPayload): Promise<FinanceAccount> => {
  const response = await api.post<FinanceAccount>("/finance/accounts/create", payload);
  return response.data;
};

export const updateFinanceAccountAction = async (
  id: string,
  payload: UpdateFinanceAccountPayload
): Promise<FinanceAccount> => {
  const response = await api.patch<FinanceAccount>(`/finance/accounts/${id}/update`, payload);
  return response.data;
};

export const removeFinanceAccountAction = async (id: string): Promise<RemoveResponse> => {
  const response = await api.delete<RemoveResponse>(`/finance/accounts/${id}/remove`);
  return response.data;
};

export const listFinanceCategoriesAction = async (): Promise<FinanceCategory[]> => {
  const response = await api.get<PaginatedResponse<FinanceCategory>>("/finance/categories/list");
  return response.data.data;
};

export const createFinanceCategoryAction = async (payload: CreateFinanceCategoryPayload): Promise<FinanceCategory> => {
  const response = await api.post<FinanceCategory>("/finance/categories/create", payload);
  return response.data;
};

export const updateFinanceCategoryAction = async (
  id: string,
  payload: UpdateFinanceCategoryPayload
): Promise<FinanceCategory> => {
  const response = await api.patch<FinanceCategory>(`/finance/categories/${id}/update`, payload);
  return response.data;
};

export const listFinanceRecurrencesAction = async (): Promise<FinanceRecurrence[]> => {
  const response = await api.get<PaginatedResponse<FinanceRecurrence>>("/finance/recurrences/list");
  return response.data.data;
};

export const updateFinanceRecurrenceAction = async (
  id: string,
  payload: UpdateFinanceRecurrencePayload
): Promise<FinanceRecurrence> => {
  const response = await api.patch<FinanceRecurrence>(`/finance/recurrences/${id}/update`, payload);
  return response.data;
};

export const removeFinanceRecurrenceAction = async (
  id: string
): Promise<{ id: string; removedOccurrences: number }> => {
  const response = await api.delete<{ id: string; removedOccurrences: number }>(`/finance/recurrences/${id}/remove`);
  return response.data;
};

export const listCreditCardsAction = async (): Promise<CreditCard[]> => {
  const response = await api.get<PaginatedResponse<CreditCard>>("/finance/credit-cards/list");
  return response.data.data;
};

export const createCreditCardAction = async (payload: CreateCreditCardPayload): Promise<CreditCard> => {
  const response = await api.post<CreditCard>("/finance/credit-cards/create", payload);
  return response.data;
};

export const updateCreditCardAction = async (id: string, payload: UpdateCreditCardPayload): Promise<CreditCard> => {
  const response = await api.patch<CreditCard>(`/finance/credit-cards/${id}/update`, payload);
  return response.data;
};

export const removeCreditCardAction = async (id: string): Promise<RemoveResponse> => {
  const response = await api.delete<RemoveResponse>(`/finance/credit-cards/${id}/remove`);
  return response.data;
};

export const getInvoiceDetailsAction = async (id: string, invoiceMonth?: string): Promise<InvoiceDetails> => {
  const response = await api.get<InvoiceDetails>(`/finance/credit-cards/${id}/invoice-details`, {
    params: { invoiceMonth }
  });
  return response.data;
};

export const payInvoiceAction = async (id: string, payload: PayInvoicePayload): Promise<InvoiceSummary> => {
  const response = await api.post<InvoiceSummary>(`/finance/credit-cards/${id}/pay-invoice`, payload);
  return response.data;
};

export const listFinanceTransactionsAction = async (
  params: ListFinanceTransactionsParams
): Promise<PaginatedResponse<FinanceTransaction>> => {
  const response = await api.get<PaginatedResponse<FinanceTransaction>>("/finance/transactions/list", { params });
  return response.data;
};

export const createFinanceTransactionAction = async (
  payload: CreateFinanceTransactionPayload
): Promise<FinanceTransaction[]> => {
  const response = await api.post<{ data: FinanceTransaction[] }>("/finance/transactions/create", payload);
  return response.data.data;
};

export const updateFinanceTransactionAction = async (
  id: string,
  payload: UpdateFinanceTransactionPayload
): Promise<FinanceTransaction> => {
  const response = await api.patch<FinanceTransaction>(`/finance/transactions/${id}/update`, payload);
  return response.data;
};

export const toggleFinanceTransactionPaidAction = async (id: string): Promise<FinanceTransaction> => {
  const response = await api.patch<FinanceTransaction>(`/finance/transactions/${id}/toggle-paid`);
  return response.data;
};

export const removeFinanceTransactionAction = async (
  id: string,
  scope: RemoveTransactionScope = "this"
): Promise<RemoveTransactionResponse> => {
  const response = await api.delete<RemoveTransactionResponse>(`/finance/transactions/${id}/remove`, {
    params: { scope }
  });
  return response.data;
};
