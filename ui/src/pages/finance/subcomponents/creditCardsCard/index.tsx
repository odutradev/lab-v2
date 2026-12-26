import { Badge, Group, Progress, Stack, Text, UnstyledButton } from "@mantine/core";
import { TbCreditCard, TbPlus } from "react-icons/tb";

import Card from "@components/card";
import ActionIcon from "@components/actionIcon";
import Button from "@components/button";
import SectionHeader from "@components/sectionHeader";
import { tokens } from "@styles/theme";
import { formatDueDate, formatShortMonthLabel, invoiceStatusLabels } from "@utils/functions/finance";

import useFinancePage from "../../hook";
import { moneyStyle } from "../../styles";
import { creditCardItemStyle } from "./styles";
import type { InvoiceStatus } from "@actions/finance/types";

const statusColors: Record<InvoiceStatus, string> = {
  open: "blue",
  closed: "yellow",
  paid: "teal",
  overdue: "red"
};

export const CreditCardsCard = () => {
  const { creditCards, money, openCardForm, openPayInvoice } = useFinancePage();

  return (
    <Card>
      <Stack gap="sm">
        <SectionHeader
          title="Cartões de crédito"
          actions={
            <ActionIcon variant="subtle" aria-label="Novo cartão" onClick={() => openCardForm("new")}>
              <TbPlus size={16} />
            </ActionIcon>
          }
        />

        {creditCards.length === 0 && (
          <Stack gap="xs" align="flex-start">
            <Text size="sm" c={tokens.textSecondary}>
              Cadastre seu cartão para acompanhar fatura, limite e parcelas.
            </Text>
            <Button
              size="sm"
              variant="outline"
              leftIcon={<TbCreditCard size={16} />}
              onClick={() => openCardForm("new")}
            >
              Adicionar cartão
            </Button>
          </Stack>
        )}

        {creditCards.map((card) => {
          const invoice = card.currentInvoice;
          const usedPercent = card.limitCents > 0 ? Math.min(100, (card.usedCents / card.limitCents) * 100) : 0;
          const canPay = invoice.remainingCents > 0;

          return (
            <Stack key={card.id} gap="xs" p="sm" style={creditCardItemStyle(card.color)}>
              <Group justify="space-between" wrap="nowrap">
                <UnstyledButton aria-label={`Editar cartão ${card.name}`} onClick={() => openCardForm(card)}>
                  <Group gap={8} wrap="nowrap">
                    <TbCreditCard size={18} color={`var(--mantine-color-${card.color}-5)`} aria-hidden="true" />
                    <Text size="sm" fw={600} c={tokens.textPrimary} truncate>
                      {card.name}
                    </Text>
                  </Group>
                </UnstyledButton>
                <Badge size="sm" color={statusColors[invoice.status]}>
                  {invoiceStatusLabels[invoice.status]} · {formatShortMonthLabel(invoice.invoiceMonth)}
                </Badge>
              </Group>

              <Group justify="space-between" align="flex-end" wrap="nowrap">
                <Stack gap={0}>
                  <Text size="xs" c={tokens.textMuted}>
                    Fatura atual
                  </Text>
                  <Text fw={700} size="lg" c={tokens.textPrimary} style={moneyStyle}>
                    {money(invoice.totalCents)}
                  </Text>
                  <Text size="xs" c={tokens.textMuted}>
                    {formatDueDate(invoice.dueDate)}
                  </Text>
                </Stack>
                {canPay && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      openPayInvoice({
                        card,
                        invoiceMonth: invoice.invoiceMonth,
                        remainingCents: invoice.remainingCents
                      })
                    }
                  >
                    Pagar
                  </Button>
                )}
              </Group>

              <Stack gap={4}>
                <Progress
                  value={usedPercent}
                  size="sm"
                  color={usedPercent > 85 ? "red" : card.color}
                  aria-label={`Limite usado: ${Math.round(usedPercent)}%`}
                />
                <Group justify="space-between">
                  <Text size="xs" c={tokens.textMuted}>
                    Disponível {money(card.availableCents)}
                  </Text>
                  <Text size="xs" c={tokens.textMuted}>
                    Limite {money(card.limitCents)}
                  </Text>
                </Group>
              </Stack>
            </Stack>
          );
        })}
      </Stack>
    </Card>
  );
};

export default CreditCardsCard;
