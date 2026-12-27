import { Badge, Group, Stack, Switch, Text } from "@mantine/core";
import { TbKey, TbPencil, TbPlus, TbTrash } from "react-icons/tb";

import Card from "@components/card";
import Button from "@components/button";
import ActionIcon from "@components/actionIcon";
import EmptyState from "@components/emptyState";
import SectionHeader from "@components/sectionHeader";
import { tokens } from "@styles/theme";
import {
  formatLongDate,
  formatRelativeTime,
  isKeyExpired,
  mcpModuleLabels,
  mcpModules,
  mcpScopeLabels
} from "@utils/functions/mcp";

import useIntegrationsPage from "../../hook";
import { monoStyle } from "../../styles";
import { inactiveKeyRowStyle, keyRowStyle } from "./styles";

import type { McpKey } from "@actions/mcp/types";

const scopeColors = { read: "gray", write: "indigo", full: "orange" } as const;

const describeModules = (key: McpKey): string =>
  key.modules.length === mcpModules.length
    ? "Todos os módulos"
    : key.modules.map((module) => mcpModuleLabels[module]).join(", ");

const describeUsage = (key: McpKey): string =>
  [
    `Criada em ${formatLongDate(key.createdAt)}`,
    key.lastUsedAt ? `usada ${formatRelativeTime(key.lastUsedAt)}` : "nunca usada",
    `${key.usageCount} chamada${key.usageCount === 1 ? "" : "s"}`,
    key.expiresAt ? `${isKeyExpired(key.expiresAt) ? "expirou" : "expira"} em ${formatLongDate(key.expiresAt)}` : ""
  ]
    .filter(Boolean)
    .join(" · ");

export const KeysCard = () => {
  const { keys, countToolsFor, openCreateKey, openEditKey, openRevokeKey, handleToggleKey } = useIntegrationsPage();

  return (
    <Card>
      <Stack gap="md">
        <SectionHeader
          title="Chaves de acesso"
          description="Cada chave conecta um cliente de IA. Ela age em seu nome, só com a permissão e os módulos escolhidos."
          actions={
            <Button size="sm" leftIcon={<TbPlus size={14} />} onClick={openCreateKey}>
              Nova chave
            </Button>
          }
        />

        {keys.length === 0 && (
          <EmptyState
            icon={<TbKey size={20} />}
            title="Nenhuma chave ainda"
            description="Gere uma chave e cole a configuração no Claude para conversar com o Lab: lançar gastos, marcar hábitos, registrar refeições."
          />
        )}

        {keys.map((key) => {
          const isExpired = isKeyExpired(key.expiresAt);
          const isUsable = key.isActive && !isExpired;
          return (
            <Stack key={key.id} gap={6} style={isUsable ? keyRowStyle : inactiveKeyRowStyle}>
              <Group justify="space-between" wrap="nowrap" gap="sm">
                <Group gap="xs" wrap="wrap" miw={0}>
                  <Text size="sm" fw={600} c={tokens.textPrimary} truncate>
                    {key.name}
                  </Text>
                  <Badge variant="light" color={scopeColors[key.scope]}>
                    {mcpScopeLabels[key.scope]}
                  </Badge>
                  {isExpired && (
                    <Badge variant="light" color="red">
                      Expirada
                    </Badge>
                  )}
                  {!key.isActive && (
                    <Badge variant="light" color="gray">
                      Pausada
                    </Badge>
                  )}
                </Group>
                <Group gap={4} wrap="nowrap">
                  <Switch
                    size="sm"
                    checked={key.isActive}
                    aria-label={key.isActive ? `Pausar a chave ${key.name}` : `Reativar a chave ${key.name}`}
                    onChange={() => void handleToggleKey(key)}
                  />
                  <ActionIcon
                    variant="subtle"
                    aria-label={`Editar a chave ${key.name}`}
                    onClick={() => openEditKey(key)}
                  >
                    <TbPencil size={16} />
                  </ActionIcon>
                  <ActionIcon
                    variant="danger"
                    aria-label={`Revogar a chave ${key.name}`}
                    onClick={() => openRevokeKey(key)}
                  >
                    <TbTrash size={16} />
                  </ActionIcon>
                </Group>
              </Group>
              <Text size="xs" c={tokens.textSecondary} style={monoStyle}>
                {key.prefix}
              </Text>
              <Text size="xs" c={tokens.textSecondary}>
                {describeModules(key)} · {countToolsFor(key)} tools
              </Text>
              <Text size="xs" c={tokens.textMuted}>
                {describeUsage(key)}
              </Text>
            </Stack>
          );
        })}
      </Stack>
    </Card>
  );
};

export default KeysCard;
