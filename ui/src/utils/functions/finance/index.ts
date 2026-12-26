import { addDaysToDateString, getTodayDateString } from "@utils/functions/challenges";
import { parseDateKey } from "@utils/functions/workouts";
import { capitalize } from "@utils/functions/string";

import type { FinanceAccountType, FinanceTransaction, InvoiceStatus } from "@actions/finance/types";

const currencyFormatter = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export const hiddenValueLabel = "R$ •••••";

export const formatCurrency = (cents: number, isHidden = false): string =>
  isHidden ? hiddenValueLabel : currencyFormatter.format(cents / 100);

export const centsToReais = (cents: number): number => cents / 100;

// Valores vão para a API em centavos inteiros para evitar erro de arredondamento.
export const reaisToCents = (reais: number): number => Math.round(reais * 100);

export const getCurrentMonth = (): string => getTodayDateString().slice(0, 7);

export const shiftMonth = (month: string, offset: number): string => {
  const [year, monthNumber] = month.split("-").map(Number);
  const totalMonths = year * 12 + (monthNumber - 1) + offset;
  return `${Math.floor(totalMonths / 12)}-${String((totalMonths % 12) + 1).padStart(2, "0")}`;
};

export const formatMonthLabel = (month: string): string => {
  const date = parseDateKey(`${month}-01`);
  const label = date.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  return capitalize(label);
};

export const formatShortMonthLabel = (month: string): string => {
  const date = parseDateKey(`${month}-01`);
  return date.toLocaleDateString("pt-BR", { month: "short", year: "2-digit" }).replace(".", "");
};

export const formatDayHeader = (dateKey: string): string => {
  const todayKey = getTodayDateString();
  if (dateKey === todayKey) return "Hoje";
  if (dateKey === addDaysToDateString(todayKey, -1)) return "Ontem";
  if (dateKey === addDaysToDateString(todayKey, 1)) return "Amanhã";
  const label = parseDateKey(dateKey).toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "short" });
  return capitalize(label.replace(/\./g, ""));
};

export const formatDueDate = (dateKey: string): string => {
  const todayKey = getTodayDateString();
  if (dateKey === todayKey) return "vence hoje";
  if (dateKey === addDaysToDateString(todayKey, 1)) return "vence amanhã";
  const label = parseDateKey(dateKey).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }).replace(".", "");
  return dateKey < todayKey ? `venceu ${label}` : `vence ${label}`;
};

// Dentro do mês atual a data padrão é hoje; em outros meses, o primeiro dia.
export const getDefaultDateForMonth = (month: string): string => {
  const todayKey = getTodayDateString();
  return todayKey.startsWith(month) ? todayKey : `${month}-01`;
};

export interface TransactionDayGroup {
  date: string;
  transactions: FinanceTransaction[];
  balanceCents: number;
}

export const getSignedAmount = (transaction: FinanceTransaction): number => {
  if (transaction.type === "income") return transaction.amountCents;
  if (transaction.type === "expense") return -transaction.amountCents;
  return 0;
};

export const groupTransactionsByDate = (transactions: FinanceTransaction[]): TransactionDayGroup[] => {
  const groups = transactions.reduce<Record<string, FinanceTransaction[]>>((result, transaction) => {
    return { ...result, [transaction.date]: [...(result[transaction.date] || []), transaction] };
  }, {});

  return Object.entries(groups)
    .sort(([firstDate], [secondDate]) => secondDate.localeCompare(firstDate))
    .map(([date, items]) => ({
      date,
      transactions: items,
      balanceCents: items.reduce((total, item) => total + getSignedAmount(item), 0)
    }));
};

export const getTransactionTitle = (transaction: FinanceTransaction): string =>
  transaction.installmentTotal
    ? `${transaction.description} (${transaction.installmentNumber}/${transaction.installmentTotal})`
    : transaction.description;

export const accountTypeLabels: Record<FinanceAccountType, string> = {
  checking: "Conta corrente",
  wallet: "Carteira",
  savings: "Poupança",
  investment: "Investimento"
};

export const invoiceStatusLabels: Record<InvoiceStatus, string> = {
  open: "Aberta",
  closed: "Fechada",
  paid: "Paga",
  overdue: "Atrasada"
};

// Cores do tema Mantine oferecidas para contas, cartões e categorias.
export const financeColorOptions = [
  "indigo",
  "violet",
  "grape",
  "pink",
  "red",
  "orange",
  "yellow",
  "lime",
  "green",
  "teal",
  "cyan",
  "blue",
  "gray"
];

export const getThemeColor = (color: string, shade = 5): string => `var(--mantine-color-${color}-${shade})`;
