import type {
  CreatableTransactionType,
  CreateCreditCardPayload,
  CreateFinanceAccountPayload,
  CreateFinanceTransactionPayload,
  CreditCard,
  FinanceAccount,
  FinanceCategory,
  FinanceCategoryType,
  FinanceDashboard,
  FinanceTransaction,
  PayInvoicePayload,
  RemoveTransactionScope,
  UpcomingBill,
  UpdateFinanceTransactionPayload,
  FinanceRecurrence,
  UpdateFinanceRecurrencePayload,
  CreateFinanceCategoryPayload,
  UpdateFinanceCategoryPayload
} from "@actions/finance/types";
import type {
  PayInvoiceTarget,
  TransactionDraft,
  TransactionPreset,
  TransactionTypeFilter
} from "@stores/finance/types";
import type { TransactionDayGroup } from "@utils/functions/finance";

export interface UseFinancePageReturn {
  month: string;
  dashboard: FinanceDashboard | null;
  accounts: FinanceAccount[];
  creditCards: CreditCard[];
  categories: FinanceCategory[];
  transactionGroups: TransactionDayGroup[];
  transactionsCount: number;
  typeFilter: TransactionTypeFilter;
  search: string;
  isLoading: boolean;
  isTransactionsLoading: boolean;
  isValueHidden: boolean;
  hasAnyAccount: boolean;
  transactionDraft: TransactionDraft | null;
  accountFormTarget: FinanceAccount | "new" | null;
  cardFormTarget: CreditCard | "new" | null;
  payInvoiceTarget: PayInvoiceTarget | null;
  money: (cents: number) => string;
  findCategory: (categoryId?: string) => FinanceCategory | undefined;
  findAccount: (accountId?: string) => FinanceAccount | undefined;
  findCard: (creditCardId?: string) => CreditCard | undefined;
  getCategoriesByType: (type: FinanceCategoryType) => FinanceCategory[];
  loadPage: () => Promise<void>;
  handleChangeMonth: (offset: number) => Promise<void>;
  handleGoToCurrentMonth: () => Promise<void>;
  setTypeFilter: (typeFilter: TransactionTypeFilter) => void;
  setSearch: (search: string) => void;
  toggleValueHidden: () => void;
  openTransactionForm: (
    type: CreatableTransactionType,
    transaction?: FinanceTransaction,
    preset?: TransactionPreset
  ) => void;
  closeTransactionForm: () => void;
  handleCreateTransaction: (payload: CreateFinanceTransactionPayload) => Promise<boolean>;
  handleUpdateTransaction: (id: string, payload: UpdateFinanceTransactionPayload) => Promise<boolean>;
  handleRemoveTransaction: (transaction: FinanceTransaction, scope: RemoveTransactionScope) => Promise<boolean>;
  handleTogglePaid: (transaction: FinanceTransaction) => Promise<void>;
  handlePayBill: (bill: UpcomingBill) => Promise<void>;
  openAccountForm: (target: FinanceAccount | "new") => void;
  closeAccountForm: () => void;
  handleSaveAccount: (payload: CreateFinanceAccountPayload) => Promise<boolean>;
  handleRemoveAccount: (account: FinanceAccount) => Promise<boolean>;
  openCardForm: (target: CreditCard | "new") => void;
  closeCardForm: () => void;
  handleSaveCard: (payload: CreateCreditCardPayload) => Promise<boolean>;
  handleRemoveCard: (card: CreditCard) => Promise<boolean>;
  openPayInvoice: (target: PayInvoiceTarget) => void;
  closePayInvoice: () => void;
  handlePayInvoice: (payload: PayInvoicePayload) => Promise<boolean>;
  recurrences: FinanceRecurrence[];
  recurrenceFormTarget: FinanceRecurrence | null;
  isCategoriesModalOpen: boolean;
  openRecurrenceForm: (recurrence: FinanceRecurrence) => void;
  closeRecurrenceForm: () => void;
  handleUpdateRecurrence: (id: string, payload: UpdateFinanceRecurrencePayload) => Promise<boolean>;
  handleRemoveRecurrence: (recurrence: FinanceRecurrence) => Promise<boolean>;
  openCategoriesModal: () => void;
  closeCategoriesModal: () => void;
  handleSaveCategory: (
    categoryId: string | null,
    payload: CreateFinanceCategoryPayload | UpdateFinanceCategoryPayload
  ) => Promise<boolean>;
}
