import { SimpleGrid } from "@mantine/core";
import { TbWallet, TbArrowUp, TbArrowDown, TbCalendarStats } from "react-icons/tb";

import StatCard from "@components/statCard";

import useFinancePage from "../../hook";

export const SummaryCards = () => {
  const { dashboard, money } = useFinancePage();
  if (!dashboard) return null;

  return (
    <SimpleGrid cols={{ base: 2, md: 4 }} spacing="md">
      <StatCard
        label="Saldo atual"
        value={money(dashboard.totalBalanceCents)}
        hint="soma das contas"
        icon={<TbWallet size={14} />}
        color="indigo"
      />
      <StatCard
        label="Receitas do mês"
        value={money(dashboard.incomeCents)}
        hint={dashboard.pendingIncomeCents > 0 ? `${money(dashboard.pendingIncomeCents)} a receber` : "tudo recebido"}
        icon={<TbArrowUp size={14} />}
        color="teal"
      />
      <StatCard
        label="Despesas do mês"
        value={money(dashboard.expenseCents)}
        hint={dashboard.pendingExpenseCents > 0 ? `${money(dashboard.pendingExpenseCents)} a pagar` : "nada pendente"}
        icon={<TbArrowDown size={14} />}
        color="red"
      />
      <StatCard
        label="Previsto no fim do mês"
        value={money(dashboard.projectedBalanceCents)}
        hint={
          dashboard.invoicesDueCents > 0
            ? `inclui ${money(dashboard.invoicesDueCents)} de faturas`
            : "saldo após pendências"
        }
        icon={<TbCalendarStats size={14} />}
        color={dashboard.projectedBalanceCents < 0 ? "red" : "cyan"}
      />
    </SimpleGrid>
  );
};

export default SummaryCards;
