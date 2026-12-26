import { Group, Loader, Stack, Text, TextInput } from "@mantine/core";
import { TbReceipt, TbSearch } from "react-icons/tb";

import Card from "@components/card";
import Button from "@components/button";
import EmptyState from "@components/emptyState";
import SectionHeader from "@components/sectionHeader";
import SegmentedControl from "@components/segmentedControl";
import { tokens } from "@styles/theme";
import { formatDayHeader } from "@utils/functions/finance";

import useFinancePage from "../../hook";
import TransactionRow from "./subcomponents/transactionRow";
import { moneyStyle } from "../../styles";
import { dayHeaderStyle } from "./styles";
import type { TransactionTypeFilter } from "@stores/finance/types";

const filterOptions = [
  { value: "all", label: "Todos" },
  { value: "expense", label: "Despesas" },
  { value: "income", label: "Receitas" },
  { value: "transfer", label: "Transf." }
];

export const TransactionList = () => {
  const {
    transactionGroups,
    transactionsCount,
    typeFilter,
    search,
    isTransactionsLoading,
    hasAnyAccount,
    money,
    setTypeFilter,
    setSearch,
    openTransactionForm,
    openAccountForm
  } = useFinancePage();

  return (
    <Card>
      <Stack gap="md">
        <SectionHeader
          title="Lançamentos"
          description={`${transactionsCount} ${transactionsCount === 1 ? "lançamento" : "lançamentos"} no mês`}
          actions={isTransactionsLoading ? <Loader size="xs" /> : undefined}
        />

        <Group gap="sm" wrap="wrap">
          <SegmentedControl
            size="xs"
            value={typeFilter}
            onChange={(value) => setTypeFilter(value as TransactionTypeFilter)}
            data={filterOptions}
          />
          <TextInput
            size="xs"
            flex={1}
            miw={160}
            placeholder="Buscar pela descrição"
            aria-label="Buscar lançamentos"
            leftSection={<TbSearch size={14} />}
            value={search}
            onChange={(event) => setSearch(event.currentTarget.value)}
          />
        </Group>

        {transactionGroups.length === 0 && (
          <EmptyState
            icon={<TbReceipt size={20} />}
            title={search || typeFilter !== "all" ? "Nada encontrado" : "Nenhum lançamento neste mês"}
            description={
              hasAnyAccount
                ? "Lance despesas e receitas em segundos. Dá para parcelar compras no cartão."
                : "Comece cadastrando uma conta. Depois é só lançar."
            }
            action={
              hasAnyAccount ? (
                <Button size="sm" onClick={() => openTransactionForm("expense")}>
                  Lançar despesa
                </Button>
              ) : (
                <Button size="sm" onClick={() => openAccountForm("new")}>
                  Adicionar conta
                </Button>
              )
            }
          />
        )}

        {transactionGroups.map((group) => (
          <Stack key={group.date} gap={2}>
            <Group justify="space-between" style={dayHeaderStyle}>
              <Text size="xs" fw={600} c={tokens.textSecondary} tt="uppercase">
                {formatDayHeader(group.date)}
              </Text>
              {group.balanceCents !== 0 && (
                <Text size="xs" c={group.balanceCents > 0 ? tokens.success : tokens.textMuted} style={moneyStyle}>
                  {group.balanceCents > 0 ? "+ " : "− "}
                  {money(Math.abs(group.balanceCents))}
                </Text>
              )}
            </Group>
            {group.transactions.map((transaction) => (
              <TransactionRow key={transaction.id} transaction={transaction} />
            ))}
          </Stack>
        ))}
      </Stack>
    </Card>
  );
};

export default TransactionList;
