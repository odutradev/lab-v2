import { Group, Progress, Stack, Text } from "@mantine/core";
import { TbTarget } from "react-icons/tb";

import Card from "@components/card";
import Button from "@components/button";
import SectionHeader from "@components/sectionHeader";
import { tokens } from "@styles/theme";

import useFinancePage from "../../hook";
import CategoryIcon from "../categoryIcon";
import { moneyStyle } from "../../styles";

const warningPercentage = 80;

const getProgressColor = (percentage: number): string => {
  if (percentage >= 100) return "red";
  if (percentage >= warningPercentage) return "yellow";
  return "teal";
};

export const BudgetCard = () => {
  const { dashboard, money, openCategoriesModal } = useFinancePage();
  const budgets = dashboard?.budgets || [];
  const totalCents = dashboard?.budgetTotalCents || 0;
  const spentCents = dashboard?.budgetSpentCents || 0;
  const totalPercentage = totalCents > 0 ? Math.round((spentCents / totalCents) * 100) : 0;

  return (
    <Card>
      <Stack gap="sm">
        <SectionHeader
          title="Orçamento do mês"
          description={budgets.length > 0 ? `${money(spentCents)} de ${money(totalCents)}` : undefined}
          actions={
            budgets.length > 0 ? (
              <Button size="sm" variant="ghost" onClick={openCategoriesModal}>
                Ajustar
              </Button>
            ) : undefined
          }
        />

        {budgets.length === 0 ? (
          <Stack gap="xs" align="flex-start">
            <Text size="sm" c={tokens.textSecondary}>
              Defina um limite por categoria (mercado, lazer, delivery) e acompanhe o quanto ainda pode gastar.
            </Text>
            <Button size="sm" leftIcon={<TbTarget size={16} />} onClick={openCategoriesModal}>
              Definir orçamento
            </Button>
          </Stack>
        ) : (
          <>
            <Progress
              value={Math.min(totalPercentage, 100)}
              color={getProgressColor(totalPercentage)}
              size="md"
              aria-label={`Orçamento total usado: ${totalPercentage}%`}
            />
            {budgets.map((budget) => {
              const isOver = budget.remainingCents < 0;
              return (
                <Stack key={budget.categoryId} gap={4}>
                  <Group justify="space-between" wrap="nowrap" gap="sm">
                    <Group gap="xs" wrap="nowrap" miw={0}>
                      <CategoryIcon icon={budget.icon} color={budget.color} size={24} />
                      <Text size="sm" c={tokens.textPrimary} truncate>
                        {budget.name}
                      </Text>
                    </Group>
                    <Text size="xs" c={isOver ? tokens.danger : tokens.textMuted} style={moneyStyle}>
                      {isOver
                        ? `${money(Math.abs(budget.remainingCents))} acima`
                        : `Resta ${money(budget.remainingCents)}`}
                    </Text>
                  </Group>
                  <Progress
                    value={Math.min(budget.percentage, 100)}
                    size="xs"
                    color={getProgressColor(budget.percentage)}
                    aria-label={`${budget.name}: ${budget.percentage}% do orçamento`}
                  />
                </Stack>
              );
            })}
          </>
        )}
      </Stack>
    </Card>
  );
};

export default BudgetCard;
