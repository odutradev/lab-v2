import { Group, Stack, Text, UnstyledButton } from "@mantine/core";
import { TbPlus, TbWallet } from "react-icons/tb";

import Card from "@components/card";
import ActionIcon from "@components/actionIcon";
import Button from "@components/button";
import SectionHeader from "@components/sectionHeader";
import { tokens } from "@styles/theme";
import { accountTypeLabels } from "@utils/functions/finance";

import useFinancePage from "../../hook";
import CategoryIcon from "../categoryIcon";
import { moneyStyle } from "../../styles";
import { accountRowStyle, totalRowStyle } from "./styles";

export const AccountsCard = () => {
  const { accounts, dashboard, money, openAccountForm } = useFinancePage();

  return (
    <Card>
      <Stack gap="sm">
        <SectionHeader
          title="Contas"
          actions={
            <ActionIcon variant="subtle" aria-label="Nova conta" onClick={() => openAccountForm("new")}>
              <TbPlus size={16} />
            </ActionIcon>
          }
        />

        {accounts.length === 0 && (
          <Stack gap="xs" align="flex-start">
            <Text size="sm" c={tokens.textSecondary}>
              Cadastre sua conta do banco ou a carteira para começar a lançar.
            </Text>
            <Button size="sm" leftIcon={<TbWallet size={16} />} onClick={() => openAccountForm("new")}>
              Adicionar conta
            </Button>
          </Stack>
        )}

        {accounts.map((account) => (
          <UnstyledButton
            key={account.id}
            style={accountRowStyle}
            aria-label={`Editar conta ${account.name}`}
            onClick={() => openAccountForm(account)}
          >
            <Group justify="space-between" wrap="nowrap" gap="sm">
              <Group gap="sm" wrap="nowrap" miw={0}>
                <CategoryIcon icon="account" color={account.color} />
                <Stack gap={0} miw={0}>
                  <Text size="sm" fw={500} c={tokens.textPrimary} truncate>
                    {account.name}
                  </Text>
                  <Text size="xs" c={tokens.textMuted}>
                    {accountTypeLabels[account.type]}
                    {!account.isIncludedInTotal && " · fora do total"}
                  </Text>
                </Stack>
              </Group>
              <Text
                size="sm"
                fw={600}
                c={account.balanceCents < 0 ? tokens.danger : tokens.textPrimary}
                style={moneyStyle}
              >
                {money(account.balanceCents)}
              </Text>
            </Group>
          </UnstyledButton>
        ))}

        {accounts.length > 1 && dashboard && (
          <Group justify="space-between" style={totalRowStyle}>
            <Text size="sm" c={tokens.textSecondary}>
              Total
            </Text>
            <Text size="sm" fw={700} c={tokens.textPrimary} style={moneyStyle}>
              {money(dashboard.totalBalanceCents)}
            </Text>
          </Group>
        )}
      </Stack>
    </Card>
  );
};

export default AccountsCard;
