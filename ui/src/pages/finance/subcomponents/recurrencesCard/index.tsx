import { Badge, Group, Stack, Text, UnstyledButton } from "@mantine/core";
import { TbPlus } from "react-icons/tb";

import Card from "@components/card";
import ActionIcon from "@components/actionIcon";
import SectionHeader from "@components/sectionHeader";
import { tokens } from "@styles/theme";

import useFinancePage from "../../hook";
import CategoryIcon from "../categoryIcon";
import { moneyStyle } from "../../styles";
import { rowStyle, totalRowStyle } from "./styles";

export const RecurrencesCard = () => {
  const { recurrences, categories, money, openRecurrenceForm, openTransactionForm } = useFinancePage();
  const activeRecurrences = recurrences.filter((recurrence) => recurrence.isActive);
  const pausedCount = recurrences.length - activeRecurrences.length;
  const monthlyExpenseCents = activeRecurrences
    .filter((recurrence) => recurrence.type === "expense")
    .reduce((total, recurrence) => total + recurrence.amountCents, 0);

  return (
    <Card>
      <Stack gap="sm">
        <SectionHeader
          title="Contas fixas"
          description="Lançadas sozinhas todo mês"
          actions={
            <ActionIcon variant="subtle" aria-label="Nova conta fixa" onClick={() => openTransactionForm("expense")}>
              <TbPlus size={16} />
            </ActionIcon>
          }
        />

        {recurrences.length === 0 && (
          <Text size="sm" c={tokens.textSecondary}>
            Aluguel, assinaturas e salário: ao lançar, ligue "Repetir todo mês" e eles aparecem aqui.
          </Text>
        )}

        {recurrences.map((recurrence) => {
          const category = categories.find((item) => item.id === recurrence.categoryId);
          const isIncome = recurrence.type === "income";
          return (
            <UnstyledButton
              key={recurrence.id}
              style={rowStyle}
              aria-label={`Editar conta fixa ${recurrence.description}`}
              onClick={() => openRecurrenceForm(recurrence)}
            >
              <Group justify="space-between" wrap="nowrap" gap="sm">
                <Group gap="sm" wrap="nowrap" miw={0}>
                  <CategoryIcon icon={category?.icon || "subscription"} color={category?.color || "gray"} />
                  <Stack gap={0} miw={0}>
                    <Text size="sm" fw={500} c={tokens.textPrimary} truncate>
                      {recurrence.description}
                    </Text>
                    <Text size="xs" c={tokens.textMuted}>
                      Todo dia {recurrence.dayOfMonth}
                    </Text>
                  </Stack>
                </Group>
                {recurrence.isActive ? (
                  <Text size="sm" fw={600} c={isIncome ? tokens.success : tokens.textPrimary} style={moneyStyle}>
                    {isIncome ? "+" : ""}
                    {money(recurrence.amountCents)}
                  </Text>
                ) : (
                  <Badge variant="light" color="gray">
                    Pausada
                  </Badge>
                )}
              </Group>
            </UnstyledButton>
          );
        })}

        {monthlyExpenseCents > 0 && (
          <Group justify="space-between" style={totalRowStyle}>
            <Text size="sm" c={tokens.textSecondary}>
              Despesas fixas por mês{pausedCount > 0 ? ` (${pausedCount} pausada${pausedCount > 1 ? "s" : ""})` : ""}
            </Text>
            <Text size="sm" fw={700} c={tokens.textPrimary} style={moneyStyle}>
              {money(monthlyExpenseCents)}
            </Text>
          </Group>
        )}
      </Stack>
    </Card>
  );
};

export default RecurrencesCard;
