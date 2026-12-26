import { Group, Text, UnstyledButton } from "@mantine/core";
import {
  TbChevronLeft,
  TbChevronRight,
  TbEye,
  TbEyeOff,
  TbArrowDown,
  TbArrowUp,
  TbArrowsExchange
} from "react-icons/tb";

import Button from "@components/button";
import ActionIcon from "@components/actionIcon";
import PageHeader from "@components/pageHeader";
import { tokens } from "@styles/theme";
import { formatMonthLabel, getCurrentMonth } from "@utils/functions/finance";

import useFinancePage from "../../hook";
import { monthLabelStyle, monthNavigatorStyle } from "./styles";

export const FinanceHeader = () => {
  const { month, isValueHidden, toggleValueHidden, handleChangeMonth, handleGoToCurrentMonth, openTransactionForm } =
    useFinancePage();
  const isCurrentMonth = month === getCurrentMonth();

  return (
    <PageHeader
      title="Finanças"
      description="Saldo, cartões e contas do mês em um só lugar."
      actions={
        <Group gap="sm" wrap="wrap">
          <Group gap={2} p={2} wrap="nowrap" style={monthNavigatorStyle}>
            <ActionIcon variant="subtle" aria-label="Mês anterior" onClick={() => void handleChangeMonth(-1)}>
              <TbChevronLeft size={16} />
            </ActionIcon>
            <UnstyledButton
              px="xs"
              aria-label={isCurrentMonth ? "Mês atual" : "Voltar para o mês atual"}
              onClick={() => !isCurrentMonth && void handleGoToCurrentMonth()}
              style={monthLabelStyle}
            >
              <Text size="sm" fw={600} c={tokens.textPrimary}>
                {formatMonthLabel(month)}
              </Text>
            </UnstyledButton>
            <ActionIcon variant="subtle" aria-label="Próximo mês" onClick={() => void handleChangeMonth(1)}>
              <TbChevronRight size={16} />
            </ActionIcon>
          </Group>
          <ActionIcon
            variant="outline"
            aria-label={isValueHidden ? "Mostrar valores" : "Esconder valores"}
            onClick={toggleValueHidden}
          >
            {isValueHidden ? <TbEyeOff size={16} /> : <TbEye size={16} />}
          </ActionIcon>
          <Group gap="xs" visibleFrom="sm" wrap="nowrap">
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<TbArrowsExchange size={16} />}
              onClick={() => openTransactionForm("transfer")}
            >
              Transferir
            </Button>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<TbArrowUp size={16} />}
              onClick={() => openTransactionForm("income")}
            >
              Receita
            </Button>
            <Button size="sm" leftIcon={<TbArrowDown size={16} />} onClick={() => openTransactionForm("expense")}>
              Despesa
            </Button>
          </Group>
        </Group>
      }
    />
  );
};

export default FinanceHeader;
