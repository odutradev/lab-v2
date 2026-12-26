import { Group, Stack, Text } from "@mantine/core";
import { TbCheck, TbCreditCard, TbReceipt } from "react-icons/tb";

import Card from "@components/card";
import ActionIcon from "@components/actionIcon";
import SectionHeader from "@components/sectionHeader";
import { tokens } from "@styles/theme";
import { formatDueDate } from "@utils/functions/finance";

import useFinancePage from "../../hook";
import { moneyStyle } from "../../styles";

export const UpcomingBills = () => {
  const { dashboard, money, handlePayBill } = useFinancePage();
  const bills = dashboard?.upcomingBills || [];

  return (
    <Card>
      <Stack gap="sm">
        <SectionHeader title="Contas a pagar" description="Vencidas e dos próximos 30 dias" />

        {bills.length === 0 && (
          <Text size="sm" c={tokens.textSecondary}>
            Nada pendente. Tudo em dia!
          </Text>
        )}

        {bills.map((bill) => (
          <Group key={bill.id} justify="space-between" wrap="nowrap" gap="sm">
            <Group gap="sm" wrap="nowrap" miw={0}>
              {bill.kind === "invoice" ? (
                <TbCreditCard size={18} color={tokens.textSecondary} aria-hidden="true" />
              ) : (
                <TbReceipt size={18} color={tokens.textSecondary} aria-hidden="true" />
              )}
              <Stack gap={0} miw={0}>
                <Text size="sm" c={tokens.textPrimary} truncate>
                  {bill.description}
                </Text>
                <Text size="xs" c={bill.isOverdue ? tokens.danger : tokens.textMuted}>
                  {formatDueDate(bill.dueDate)}
                </Text>
              </Stack>
            </Group>
            <Group gap="xs" wrap="nowrap">
              <Text size="sm" fw={600} c={tokens.textPrimary} style={moneyStyle}>
                {money(bill.amountCents)}
              </Text>
              <ActionIcon
                variant="outline"
                size="sm"
                aria-label={
                  bill.kind === "invoice" ? `Pagar ${bill.description}` : `Marcar ${bill.description} como paga`
                }
                onClick={() => void handlePayBill(bill)}
              >
                <TbCheck size={14} />
              </ActionIcon>
            </Group>
          </Group>
        ))}
      </Stack>
    </Card>
  );
};

export default UpcomingBills;
