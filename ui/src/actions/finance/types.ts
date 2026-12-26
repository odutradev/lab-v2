export type FinanceAccountType = "checking" | "wallet" | "savings" | "investment";
export type FinanceCategoryType = "income" | "expense";
export type FinanceTransactionType = "income" | "expense" | "transfer" | "invoicePayment";
export type CreatableTransactionType = "income" | "expense" | "transfer";
export type InvoiceStatus = "open" | "closed" | "paid" | "overdue";
export type RemoveTransactionScope = "this" | "following";

export interface FinanceAccount {
  id: string;
  userId: string;
  name: string;
  type: FinanceAccountType;
  color: string;
  initialBalanceCents: number;
  balanceCents: number;
  isIncludedInTotal: boolean;
  isArchived: boolean;
}

export interface FinanceCategory {
  id: string;
  userId: string;
  name: string;
  type: FinanceCategoryType;
  color: string;
  icon: string;
  monthlyBudgetCents?: number;
  isArchived: boolean;
}

export interface InvoiceSummary {
  invoiceMonth: string;
  closingDate: string;
  dueDate: string;
  totalCents: number;
  paidCents: number;
  remainingCents: number;
  status: InvoiceStatus;
}

export interface CreditCard {
  id: string;
  userId: string;
  name: string;
  color: string;
  limitCents: number;
  closingDay: number;
  dueDay: number;
  paymentAccountId?: string;
  isArchived: boolean;
  usedCents: number;
  availableCents: number;
  currentInvoice: InvoiceSummary;
}

export interface FinanceTransaction {
  id: string;
  userId: string;
  type: FinanceTransactionType;
  amountCents: number;
  description: string;
  date: string;
  categoryId?: string;
  accountId?: string;
  destinationAccountId?: string;
  creditCardId?: string;
  invoiceMonth?: string;
  isPaid: boolean;
  installmentGroupId?: string;
  installmentNumber?: number;
  installmentTotal?: number;
  recurrenceId?: string;
  recurrenceMonth?: string;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CategoryExpense {
  categoryId?: string;
  name: string;
  color: string;
  icon: string;
  amountCents: number;
  percentage: number;
}

export interface CategoryBudget {
  categoryId: string;
  name: string;
  color: string;
  icon: string;
  budgetCents: number;
  spentCents: number;
  remainingCents: number;
  percentage: number;
}

export interface FinanceRecurrence {
  id: string;
  userId: string;
  type: "income" | "expense";
  amountCents: number;
  description: string;
  categoryId?: string;
  accountId?: string;
  creditCardId?: string;
  dayOfMonth: number;
  startMonth: string;
  endMonth?: string;
  skippedMonths: string[];
  isActive: boolean;
}

export interface UpdateFinanceRecurrencePayload {
  amountCents?: number;
  description?: string;
  categoryId?: string;
  accountId?: string | null;
  creditCardId?: string | null;
  dayOfMonth?: number;
  endMonth?: string | null;
  isActive?: boolean;
}

export interface CreateFinanceCategoryPayload {
  name: string;
  type: FinanceCategoryType;
  color: string;
  icon: string;
  monthlyBudgetCents?: number;
}

export interface UpdateFinanceCategoryPayload {
  name?: string;
  color?: string;
  icon?: string;
  monthlyBudgetCents?: number | null;
  isArchived?: boolean;
}

export interface UpcomingBill {
  kind: "transaction" | "invoice";
  id: string;
  description: string;
  amountCents: number;
  dueDate: string;
  isOverdue: boolean;
  creditCardId?: string;
  invoiceMonth?: string;
}

export interface FinanceDashboard {
  month: string;
  totalBalanceCents: number;
  projectedBalanceCents: number;
  incomeCents: number;
  expenseCents: number;
  pendingIncomeCents: number;
  pendingExpenseCents: number;
  invoicesDueCents: number;
  resultCents: number;
  accounts: FinanceAccount[];
  creditCards: CreditCard[];
  expensesByCategory: CategoryExpense[];
  budgets: CategoryBudget[];
  budgetTotalCents: number;
  budgetSpentCents: number;
  upcomingBills: UpcomingBill[];
}

export interface InvoiceDetails {
  creditCardId: string;
  invoice: InvoiceSummary;
  previousInvoiceMonth: string;
  nextInvoiceMonth: string;
}

export interface CreateFinanceAccountPayload {
  name: string;
  type: FinanceAccountType;
  color: string;
  initialBalanceCents: number;
  isIncludedInTotal: boolean;
}

export type UpdateFinanceAccountPayload = Partial<CreateFinanceAccountPayload> & { isArchived?: boolean };

export interface CreateCreditCardPayload {
  name: string;
  color: string;
  limitCents: number;
  closingDay: number;
  dueDay: number;
  paymentAccountId?: string;
}

export type UpdateCreditCardPayload = Partial<Omit<CreateCreditCardPayload, "paymentAccountId">> & {
  paymentAccountId?: string | null;
  isArchived?: boolean;
};

export interface CreateFinanceTransactionPayload {
  type: CreatableTransactionType;
  amountCents: number;
  description: string;
  date: string;
  categoryId?: string;
  accountId?: string;
  destinationAccountId?: string;
  creditCardId?: string;
  isPaid: boolean;
  installmentTotal: number;
  isRecurring: boolean;
  notes?: string;
}

export interface UpdateFinanceTransactionPayload {
  amountCents?: number;
  description?: string;
  date?: string;
  categoryId?: string | null;
  accountId?: string | null;
  destinationAccountId?: string | null;
  creditCardId?: string | null;
  isPaid?: boolean;
  notes?: string | null;
}

export interface ListFinanceTransactionsParams {
  month?: string;
  type?: FinanceTransactionType;
  accountId?: string;
  creditCardId?: string;
  categoryId?: string;
  invoiceMonth?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface PayInvoicePayload {
  invoiceMonth: string;
  accountId: string;
  amountCents?: number;
  date?: string;
}

export interface RemoveResponse {
  id: string;
  isArchived: boolean;
}

export interface RemoveTransactionResponse {
  id: string;
  removedCount: number;
}
