import { Group, Progress, Stack, Text } from "@mantine/core";

import Card from "@components/card";
import Button from "@components/button";
import SectionHeader from "@components/sectionHeader";
import { tokens } from "@styles/theme";

import useFinancePage from "../../hook";
import CategoryIcon from "../categoryIcon";
import { moneyStyle } from "../../styles";

const maxVisibleCategories = 6;

export const CategoryBreakdown = () => {
  const { dashboard, money, openCategoriesModal } = useFinancePage();
  const items = dashboard?.expensesByCategory || [];
  const visibleItems = items.slice(0, maxVisibleCategories);
  const hiddenCount = items.length - visibleItems.length;

  return (
    <Card>
      <Stack gap="sm">
        <SectionHeader
          title="Gastos por categoria"
          description="Inclui compras no cartão pela data da compra"
          actions={
            <Button size="sm" variant="ghost" onClick={openCategoriesModal}>
              Categorias
            </Button>
          }
        />

        {items.length === 0 && (
          <Text size="sm" c={tokens.textSecondary}>
            Nenhuma despesa neste mês.
          </Text>
        )}

        {visibleItems.map((item) => (
          <Stack key={item.categoryId || item.name} gap={4}>
            <Group justify="space-between" wrap="nowrap" gap="sm">
              <Group gap="xs" wrap="nowrap" miw={0}>
                <CategoryIcon icon={item.icon} color={item.color} size={24} />
                <Text size="sm" c={tokens.textPrimary} truncate>
                  {item.name}
                </Text>
              </Group>
              <Group gap="xs" wrap="nowrap">
                <Text size="xs" c={tokens.textMuted}>
                  {item.percentage}%
                </Text>
                <Text size="sm" fw={600} c={tokens.textPrimary} style={moneyStyle}>
                  {money(item.amountCents)}
                </Text>
              </Group>
            </Group>
            <Progress
              value={item.percentage}
              size="xs"
              color={item.color}
              aria-label={`${item.name}: ${item.percentage}%`}
            />
          </Stack>
        ))}

        {hiddenCount > 0 && (
          <Text size="xs" c={tokens.textMuted}>
            + {hiddenCount} {hiddenCount === 1 ? "categoria" : "categorias"} com valores menores
          </Text>
        )}
      </Stack>
    </Card>
  );
};

export default CategoryBreakdown;
