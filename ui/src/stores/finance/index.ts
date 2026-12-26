import { create } from "zustand";
import { persist } from "zustand/middleware";

import { getCurrentMonth } from "@utils/functions/finance";

import type { FinanceState } from "@stores/finance/types";

export const useFinanceStore = create<FinanceState>()(
  persist(
    (set) => ({
      month: getCurrentMonth(),
      dashboard: null,
      categories: [],
      transactions: [],
      transactionsTotal: 0,
      typeFilter: "all",
      search: "",
      isLoading: true,
      isTransactionsLoading: false,
      isValueHidden: false,
      transactionDraft: null,
      accountFormTarget: null,
      cardFormTarget: null,
      payInvoiceTarget: null,
      recurrences: [],
      recurrenceFormTarget: null,
      isCategoriesModalOpen: false,

      setMonth: (month) => set({ month }),
      setDashboard: (dashboard) => set({ dashboard }),
      setCategories: (categories) => set({ categories }),
      setTransactions: (transactions, transactionsTotal) => set({ transactions, transactionsTotal }),
      setTypeFilter: (typeFilter) => set({ typeFilter }),
      setSearch: (search) => set({ search }),
      setIsLoading: (isLoading) => set({ isLoading }),
      setIsTransactionsLoading: (isTransactionsLoading) => set({ isTransactionsLoading }),
      toggleValueHidden: () => set((state) => ({ isValueHidden: !state.isValueHidden })),
      setTransactionDraft: (transactionDraft) => set({ transactionDraft }),
      setAccountFormTarget: (accountFormTarget) => set({ accountFormTarget }),
      setCardFormTarget: (cardFormTarget) => set({ cardFormTarget }),
      setPayInvoiceTarget: (payInvoiceTarget) => set({ payInvoiceTarget }),
      setRecurrences: (recurrences) => set({ recurrences }),
      setRecurrenceFormTarget: (recurrenceFormTarget) => set({ recurrenceFormTarget }),
      setIsCategoriesModalOpen: (isCategoriesModalOpen) => set({ isCategoriesModalOpen })
    }),
    {
      name: "finance-preferences",
      // Só a preferência de esconder valores sobrevive ao recarregar a página.
      partialize: (state) => ({ isValueHidden: state.isValueHidden })
    }
  )
);

export default useFinanceStore;
