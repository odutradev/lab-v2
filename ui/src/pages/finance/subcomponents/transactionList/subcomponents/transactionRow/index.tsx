import { Checkbox, Group, Stack, Text, Tooltip, UnstyledButton } from "@mantine/core";

import Badge from "@components/badge";
import { tokens } from "@styles/theme";
import { getTransactionTitle } from "@utils/functions/finance";

import useFinancePage from "../../../../hook";
import CategoryIcon from "../../../categoryIcon";
import { moneyStyle } from "../../../../styles";
import { rowButtonStyle, rowStyle } from "./styles";
import type { TransactionRowProps } from "./types";

export const TransactionRow = ({ transaction }: TransactionRowProps) => {
  const { money, findCategory, findAccount, findCard, openTransactionForm, handleTogglePaid } = useFinancePage();

  const category = findCategory(transaction.categoryId);
  const card = findCard(transaction.creditCardId);
  const account = findAccount(transaction.accountId);
  const destination = findAccount(transaction.destinationAccountId);
  const isTransfer = transaction.type === "transfer";
  const isIncome = transaction.type === "income";
  const canTogglePaid = !transaction.creditCardId && !isTransfer;

  const sourceLabel = isTransfer
    ? `${account?.name || "Conta"} → ${destination?.name || "Conta"}`
    : card
      ? `${card.name}`
      : account?.name || "";
  const subtitle = [isTransfer ? "Transferência" : category?.name, sourceLabel].filter(Boolean).join(" · ");
  const amountColor = isIncome ? tokens.success : isTransfer ? tokens.textSecondary : tokens.textPrimary;
  const amountPrefix = isIncome ? "+ " : isTransfer ? "" : "− ";

  return (
    <Group wrap="nowrap" gap="sm" style={rowStyle}>
      <UnstyledButton
        style={rowButtonStyle}
        aria-label={`Editar ${getTransactionTitle(transaction)}`}
        onClick={() =>
          openTransactionForm(
            transaction.type === "income" ? "income" : isTransfer ? "transfer" : "expense",
            transaction
          )
        }
      >
        <Group wrap="nowrap" gap="sm">
          <CategoryIcon
            icon={isTransfer ? "transfer" : category?.icon || "other"}
            color={isTransfer ? "gray" : category?.color || "gray"}
          />
          <Stack gap={0} miw={0}>
            <Group gap={6} wrap="nowrap">
              <Text size="sm" fw={500} c={tokens.textPrimary} truncate>
                {getTransactionTitle(transaction)}
              </Text>
              {!transaction.isPaid && (
                <Badge size="xs" variant="warning">
                  {isIncome ? "a receber" : "a pagar"}
                </Badge>
              )}
            </Group>
            <Text size="xs" c={tokens.textMuted} truncate>
              {subtitle}
            </Text>
          </Stack>
        </Group>
      </UnstyledButton>
      <Text size="sm" fw={600} c={amountColor} style={moneyStyle}>
        {amountPrefix}
        {money(transaction.amountCents)}
      </Text>
      {canTogglePaid ? (
        <Tooltip
          label={transaction.isPaid ? "Marcar como pendente" : isIncome ? "Marcar como recebida" : "Marcar como paga"}
        >
          <Checkbox
            checked={transaction.isPaid}
            color="teal"
            radius="xl"
            aria-label={transaction.isPaid ? "Pago" : "Pendente"}
            onChange={() => void handleTogglePaid(transaction)}
          />
        </Tooltip>
      ) : (
        <Checkbox checked readOnly disabled radius="xl" aria-label="Pago pela fatura ou transferência" />
      )}
    </Group>
  );
};

export default TransactionRow;
