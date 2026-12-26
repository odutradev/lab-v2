import type {
  CreatableTransactionType,
  CreditCard,
  FinanceAccount,
  FinanceCategory,
  FinanceDashboard,
  FinanceRecurrence,
  FinanceTransaction
} from "@actions/finance/types";

export type TransactionTypeFilter = "all" | "income" | "expense" | "transfer";

export interface TransactionPreset {
  paymentSource?: string;
  destinationAccountId?: string;
  date?: string;
}

export interface TransactionDraft {
  type: CreatableTransactionType;
  transaction?: FinanceTransaction;
  preset?: TransactionPreset;
}

export interface PayInvoiceTarget {
  card: CreditCard;
  invoiceMonth: string;
  remainingCents: number;
  defaultAccountId?: string;
}

export interface FinanceState {
  month: string;
  dashboard: FinanceDashboard | null;
  categories: FinanceCategory[];
  transactions: FinanceTransaction[];
  transactionsTotal: number;
  typeFilter: TransactionTypeFilter;
  search: string;
  isLoading: boolean;
  isTransactionsLoading: boolean;
  isValueHidden: boolean;
  transactionDraft: TransactionDraft | null;
  accountFormTarget: FinanceAccount | "new" | null;
  cardFormTarget: CreditCard | "new" | null;
  payInvoiceTarget: PayInvoiceTarget | null;
  recurrences: FinanceRecurrence[];
  recurrenceFormTarget: FinanceRecurrence | null;
  isCategoriesModalOpen: boolean;
  setMonth: (month: string) => void;
  setDashboard: (dashboard: FinanceDashboard) => void;
  setCategories: (categories: FinanceCategory[]) => void;
  setTransactions: (transactions: FinanceTransaction[], total: number) => void;
  setTypeFilter: (typeFilter: TransactionTypeFilter) => void;
  setSearch: (search: string) => void;
  setIsLoading: (isLoading: boolean) => void;
  setIsTransactionsLoading: (isTransactionsLoading: boolean) => void;
  toggleValueHidden: () => void;
  setTransactionDraft: (draft: TransactionDraft | null) => void;
  setAccountFormTarget: (target: FinanceAccount | "new" | null) => void;
  setCardFormTarget: (target: CreditCard | "new" | null) => void;
  setPayInvoiceTarget: (target: PayInvoiceTarget | null) => void;
  setRecurrences: (recurrences: FinanceRecurrence[]) => void;
  setRecurrenceFormTarget: (target: FinanceRecurrence | null) => void;
  setIsCategoriesModalOpen: (isOpen: boolean) => void;
}
