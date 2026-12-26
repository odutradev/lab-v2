import { useCallback, useMemo } from "react";

import {
  getFinanceDashboardAction,
  listFinanceCategoriesAction,
  listFinanceTransactionsAction,
  createFinanceTransactionAction,
  updateFinanceTransactionAction,
  removeFinanceTransactionAction,
  toggleFinanceTransactionPaidAction,
  createFinanceAccountAction,
  updateFinanceAccountAction,
  removeFinanceAccountAction,
  createCreditCardAction,
  updateCreditCardAction,
  removeCreditCardAction,
  payInvoiceAction
} from "@actions/finance";
import useFinanceStore from "@stores/finance";
import useAction from "@hooks/useAction";
import {
  formatCurrency,
  getCurrentMonth,
  getDefaultDateForMonth,
  groupTransactionsByDate,
  shiftMonth
} from "@utils/functions/finance";

import type {
  CreatableTransactionType,
  CreateCreditCardPayload,
  CreateFinanceAccountPayload,
  CreateFinanceTransactionPayload,
  CreditCard,
  FinanceAccount,
  FinanceCategoryType,
  FinanceTransaction,
  PayInvoicePayload,
  RemoveTransactionScope,
  UpcomingBill,
  UpdateFinanceTransactionPayload
} from "@actions/finance/types";
import type { PayInvoiceTarget, TransactionPreset } from "@stores/finance/types";
import type { UseFinancePageReturn } from "./types";

const transactionsPageSize = 100;

// Busca todas as páginas do mês: o filtro e a busca rodam no navegador, sem esperar a API.
const fetchMonthTransactions = async (month: string): Promise<FinanceTransaction[]> => {
  const firstPage = await listFinanceTransactionsAction({ month, page: 1, limit: transactionsPageSize });
  const remainingPages = Array.from({ length: Math.max(0, firstPage.meta.totalPages - 1) }, (_, index) => index + 2);
  const otherPages = await Promise.all(
    remainingPages.map((page) => listFinanceTransactionsAction({ month, page, limit: transactionsPageSize }))
  );
  return [...firstPage.data, ...otherPages.flatMap((result) => result.data)];
};

const errorTitle = "Finanças";

export const useFinancePage = (): UseFinancePageReturn => {
  const store = useFinanceStore();
  const runAction = useAction();

  const accounts = useMemo(() => store.dashboard?.accounts || [], [store.dashboard]);
  const creditCards = useMemo(() => store.dashboard?.creditCards || [], [store.dashboard]);

  const filteredTransactions = useMemo(() => {
    const normalizedSearch = store.search.trim().toLowerCase();
    return store.transactions
      .filter((transaction) => transaction.type !== "invoicePayment")
      .filter((transaction) => store.typeFilter === "all" || transaction.type === store.typeFilter)
      .filter((transaction) => !normalizedSearch || transaction.description.toLowerCase().includes(normalizedSearch));
  }, [store.transactions, store.typeFilter, store.search]);

  const transactionGroups = useMemo(() => groupTransactionsByDate(filteredTransactions), [filteredTransactions]);

  const money = useCallback((cents: number) => formatCurrency(cents, store.isValueHidden), [store.isValueHidden]);

  const findCategory = useCallback(
    (categoryId?: string) => store.categories.find((category) => category.id === categoryId),
    [store.categories]
  );
  const findAccount = useCallback(
    (accountId?: string) => accounts.find((account) => account.id === accountId),
    [accounts]
  );
  const findCard = useCallback(
    (creditCardId?: string) => creditCards.find((card) => card.id === creditCardId),
    [creditCards]
  );
  const getCategoriesByType = useCallback(
    (type: FinanceCategoryType) =>
      store.categories.filter((category) => category.type === type && !category.isArchived),
    [store.categories]
  );

  const refreshMonth = useCallback(async (month: string) => {
    const [dashboard, transactions] = await Promise.all([
      getFinanceDashboardAction(month),
      fetchMonthTransactions(month)
    ]);
    const state = useFinanceStore.getState();
    // Ignora respostas de um mês que o usuário já deixou para trás.
    if (state.month !== month) return;
    state.setDashboard(dashboard);
    state.setTransactions(transactions, transactions.length);
  }, []);

  const refreshCurrent = useCallback(() => refreshMonth(useFinanceStore.getState().month), [refreshMonth]);

  const loadPage = useCallback(async () => {
    const { month, setIsLoading, setCategories } = useFinanceStore.getState();
    setIsLoading(true);
    await runAction({
      action: () => Promise.all([listFinanceCategoriesAction(), refreshMonth(month)]),
      toastMessages: { error: "Não foi possível carregar suas finanças.", errorTitle },
      callback: ([categories]) => setCategories(categories)
    });
    setIsLoading(false);
  }, [runAction, refreshMonth]);

  const changeMonth = useCallback(
    async (nextMonth: string) => {
      const { setMonth, setIsTransactionsLoading } = useFinanceStore.getState();
      setMonth(nextMonth);
      setIsTransactionsLoading(true);
      await runAction({
        action: () => refreshMonth(nextMonth),
        toastMessages: { error: "Não foi possível carregar o mês.", errorTitle }
      });
      setIsTransactionsLoading(false);
    },
    [runAction, refreshMonth]
  );

  const handleChangeMonth = useCallback(
    (offset: number) => changeMonth(shiftMonth(useFinanceStore.getState().month, offset)),
    [changeMonth]
  );

  const handleGoToCurrentMonth = useCallback(() => changeMonth(getCurrentMonth()), [changeMonth]);

  const openTransactionForm = useCallback(
    (type: CreatableTransactionType, transaction?: FinanceTransaction, preset?: TransactionPreset) => {
      // Os valores padrão saem daqui para o formulário não depender de contas e mês ao abrir.
      const defaultPreset: TransactionPreset = {
        paymentSource: accounts[0] ? `account:${accounts[0].id}` : undefined,
        destinationAccountId: type === "transfer" ? accounts[1]?.id : undefined,
        date: getDefaultDateForMonth(store.month)
      };
      store.setTransactionDraft({ type, transaction, preset: { ...defaultPreset, ...preset } });
    },
    [store, accounts]
  );
  const closeTransactionForm = useCallback(() => store.setTransactionDraft(null), [store]);

  const handleCreateTransaction = useCallback(
    async (payload: CreateFinanceTransactionPayload) => {
      const created = await runAction({
        action: () => createFinanceTransactionAction(payload),
        toastMessages: {
          success:
            payload.installmentTotal > 1 ? `Lançado em ${payload.installmentTotal} parcelas.` : "Lançamento salvo.",
          error: "Não foi possível salvar o lançamento.",
          errorTitle,
          preferApiErrorMessage: true
        },
        callback: () => {
          store.setTransactionDraft(null);
          void refreshCurrent();
        }
      });
      return Boolean(created);
    },
    [runAction, store, refreshCurrent]
  );

  const handleUpdateTransaction = useCallback(
    async (id: string, payload: UpdateFinanceTransactionPayload) => {
      const updated = await runAction({
        action: () => updateFinanceTransactionAction(id, payload),
        toastMessages: {
          success: "Lançamento atualizado.",
          error: "Não foi possível atualizar o lançamento.",
          errorTitle,
          preferApiErrorMessage: true
        },
        callback: () => {
          store.setTransactionDraft(null);
          void refreshCurrent();
        }
      });
      return Boolean(updated);
    },
    [runAction, store, refreshCurrent]
  );

  const handleRemoveTransaction = useCallback(
    async (transaction: FinanceTransaction, scope: RemoveTransactionScope) => {
      const removed = await runAction({
        action: () => removeFinanceTransactionAction(transaction.id, scope),
        toastMessages: {
          success: scope === "following" ? "Parcelas removidas." : "Lançamento removido.",
          successType: "info",
          error: "Não foi possível remover o lançamento.",
          errorTitle
        },
        callback: () => {
          store.setTransactionDraft(null);
          void refreshCurrent();
        }
      });
      return Boolean(removed);
    },
    [runAction, store, refreshCurrent]
  );

  const handleTogglePaid = useCallback(
    async (transaction: FinanceTransaction) => {
      await runAction({
        action: () => toggleFinanceTransactionPaidAction(transaction.id),
        toastMessages: {
          success: transaction.isPaid
            ? "Marcado como pendente."
            : transaction.type === "income"
              ? "Recebido!"
              : "Pago!",
          successType: transaction.isPaid ? "info" : "success",
          error: "Não foi possível atualizar o lançamento.",
          errorTitle
        },
        callback: () => void refreshCurrent()
      });
    },
    [runAction, refreshCurrent]
  );

  const openPayInvoice = useCallback(
    (target: PayInvoiceTarget) =>
      store.setPayInvoiceTarget({ ...target, defaultAccountId: target.card.paymentAccountId || accounts[0]?.id }),
    [store, accounts]
  );
  const closePayInvoice = useCallback(() => store.setPayInvoiceTarget(null), [store]);

  const handlePayBill = useCallback(
    async (bill: UpcomingBill) => {
      const card = creditCards.find((item) => item.id === bill.creditCardId);
      if (bill.kind === "invoice" && card && bill.invoiceMonth) {
        openPayInvoice({ card, invoiceMonth: bill.invoiceMonth, remainingCents: bill.amountCents });
        return;
      }
      await runAction({
        action: () => toggleFinanceTransactionPaidAction(bill.id),
        toastMessages: { success: "Conta paga!", error: "Não foi possível marcar como paga.", errorTitle },
        callback: () => void refreshCurrent()
      });
    },
    [creditCards, openPayInvoice, runAction, refreshCurrent]
  );

  const handlePayInvoice = useCallback(
    async (payload: PayInvoicePayload) => {
      const target = store.payInvoiceTarget;
      if (!target) return false;
      const paid = await runAction({
        action: () => payInvoiceAction(target.card.id, payload),
        toastMessages: {
          success: "Pagamento da fatura registrado.",
          error: "Não foi possível pagar a fatura.",
          errorTitle,
          preferApiErrorMessage: true
        },
        callback: () => {
          store.setPayInvoiceTarget(null);
          void refreshCurrent();
        }
      });
      return Boolean(paid);
    },
    [runAction, store, refreshCurrent]
  );

  const openAccountForm = useCallback((target: FinanceAccount | "new") => store.setAccountFormTarget(target), [store]);
  const closeAccountForm = useCallback(() => store.setAccountFormTarget(null), [store]);

  const handleSaveAccount = useCallback(
    async (payload: CreateFinanceAccountPayload) => {
      const target = store.accountFormTarget;
      const isEditing = Boolean(target && target !== "new");
      const saved = await runAction({
        action: () =>
          target && target !== "new"
            ? updateFinanceAccountAction(target.id, payload)
            : createFinanceAccountAction(payload),
        toastMessages: {
          success: isEditing ? "Conta atualizada." : "Conta criada.",
          error: "Não foi possível salvar a conta.",
          errorTitle,
          preferApiErrorMessage: true
        },
        callback: () => {
          store.setAccountFormTarget(null);
          void refreshCurrent();
        }
      });
      return Boolean(saved);
    },
    [runAction, store, refreshCurrent]
  );

  const handleRemoveAccount = useCallback(
    async (account: FinanceAccount) => {
      const removed = await runAction({
        action: () => removeFinanceAccountAction(account.id),
        toastMessages: {
          success: "Conta removida.",
          successType: "info",
          error: "Não foi possível remover a conta.",
          errorTitle
        },
        callback: () => {
          store.setAccountFormTarget(null);
          void refreshCurrent();
        }
      });
      return Boolean(removed);
    },
    [runAction, store, refreshCurrent]
  );

  const openCardForm = useCallback((target: CreditCard | "new") => store.setCardFormTarget(target), [store]);
  const closeCardForm = useCallback(() => store.setCardFormTarget(null), [store]);

  const handleSaveCard = useCallback(
    async (payload: CreateCreditCardPayload) => {
      const target = store.cardFormTarget;
      const isEditing = Boolean(target && target !== "new");
      const saved = await runAction({
        action: () =>
          target && target !== "new"
            ? updateCreditCardAction(target.id, { ...payload, paymentAccountId: payload.paymentAccountId || null })
            : createCreditCardAction(payload),
        toastMessages: {
          success: isEditing ? "Cartão atualizado." : "Cartão criado.",
          error: "Não foi possível salvar o cartão.",
          errorTitle,
          preferApiErrorMessage: true
        },
        callback: () => {
          store.setCardFormTarget(null);
          void refreshCurrent();
        }
      });
      return Boolean(saved);
    },
    [runAction, store, refreshCurrent]
  );

  const handleRemoveCard = useCallback(
    async (card: CreditCard) => {
      const removed = await runAction({
        action: () => removeCreditCardAction(card.id),
        toastMessages: {
          success: "Cartão removido.",
          successType: "info",
          error: "Não foi possível remover o cartão.",
          errorTitle
        },
        callback: () => {
          store.setCardFormTarget(null);
          void refreshCurrent();
        }
      });
      return Boolean(removed);
    },
    [runAction, store, refreshCurrent]
  );

  return {
    month: store.month,
    dashboard: store.dashboard,
    accounts,
    creditCards,
    categories: store.categories,
    transactionGroups,
    transactionsCount: filteredTransactions.length,
    typeFilter: store.typeFilter,
    search: store.search,
    isLoading: store.isLoading,
    isTransactionsLoading: store.isTransactionsLoading,
    isValueHidden: store.isValueHidden,
    hasAnyAccount: accounts.length > 0,
    transactionDraft: store.transactionDraft,
    accountFormTarget: store.accountFormTarget,
    cardFormTarget: store.cardFormTarget,
    payInvoiceTarget: store.payInvoiceTarget,
    money,
    findCategory,
    findAccount,
    findCard,
    getCategoriesByType,
    loadPage,
    handleChangeMonth,
    handleGoToCurrentMonth,
    setTypeFilter: store.setTypeFilter,
    setSearch: store.setSearch,
    toggleValueHidden: store.toggleValueHidden,
    openTransactionForm,
    closeTransactionForm,
    handleCreateTransaction,
    handleUpdateTransaction,
    handleRemoveTransaction,
    handleTogglePaid,
    handlePayBill,
    openAccountForm,
    closeAccountForm,
    handleSaveAccount,
    handleRemoveAccount,
    openCardForm,
    closeCardForm,
    handleSaveCard,
    handleRemoveCard,
    openPayInvoice,
    closePayInvoice,
    handlePayInvoice
  };
};

export default useFinancePage;
