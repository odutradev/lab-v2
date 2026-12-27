import { Box, Group, Select, Stack, Text } from "@mantine/core";
import { TbActivity, TbRefresh } from "react-icons/tb";

import Card from "@components/card";
import Button from "@components/button";
import ActionIcon from "@components/actionIcon";
import EmptyState from "@components/emptyState";
import SectionHeader from "@components/sectionHeader";
import { tokens } from "@styles/theme";
import { formatShortDateTime } from "@utils/functions/mcp";

import useIntegrationsPage from "../../hook";
import { monoStyle } from "../../styles";
import { callRowStyle, statusDotStyle } from "./styles";

export const ActivityCard = () => {
  const {
    keys,
    calls,
    callsTotal,
    callsTodayCount,
    callsKeyFilter,
    hasMoreCalls,
    isCallsLoading,
    handleChangeCallsFilter,
    handleLoadMoreCalls,
    handleRefreshCalls
  } = useIntegrationsPage();

  const filterOptions = [
    { value: "all", label: "Todas as chaves" },
    ...keys.map((key) => ({ value: key.id, label: key.name }))
  ];

  return (
    <Card>
      <Stack gap="md">
        <SectionHeader
          title="Atividade da IA"
          description={`${callsTotal} chamada${callsTotal === 1 ? "" : "s"} nos últimos 30 dias${callsTodayCount > 0 ? ` · ${callsTodayCount} hoje` : ""}`}
          actions={
            <ActionIcon
              variant="subtle"
              aria-label="Atualizar atividade"
              isLoading={isCallsLoading}
              onClick={() => void handleRefreshCalls()}
            >
              <TbRefresh size={16} />
            </ActionIcon>
          }
        />
        {keys.length > 1 && (
          <Select
            aria-label="Filtrar por chave"
            data={filterOptions}
            value={callsKeyFilter}
            allowDeselect={false}
            onChange={(value) => void handleChangeCallsFilter(value ?? "all")}
          />
        )}

        {calls.length === 0 && (
          <EmptyState
            icon={<TbActivity size={20} />}
            title="Nenhuma chamada ainda"
            description="Quando a IA usar uma tool, ela aparece aqui com o resultado e o tempo de resposta."
          />
        )}

        <Stack gap="xs">
          {calls.map((call) => (
            <Group key={call.id} justify="space-between" wrap="nowrap" gap="sm" style={callRowStyle}>
              <Group gap="sm" wrap="nowrap" miw={0}>
                <Box style={statusDotStyle(call.isError)} aria-label={call.isError ? "Falhou" : "Sucesso"} />
                <Stack gap={0} miw={0}>
                  <Text size="sm" c={tokens.textPrimary} style={monoStyle} truncate>
                    {call.toolName}
                  </Text>
                  <Text size="xs" c={tokens.textMuted} truncate>
                    {call.keyName}
                    {call.isError ? ` · erro ${call.statusCode}` : ""}
                  </Text>
                </Stack>
              </Group>
              <Stack gap={0} align="flex-end">
                <Text size="xs" c={tokens.textSecondary}>
                  {formatShortDateTime(call.createdAt)}
                </Text>
                <Text size="xs" c={tokens.textMuted} style={monoStyle}>
                  {call.durationMs} ms
                </Text>
              </Stack>
            </Group>
          ))}
        </Stack>

        {hasMoreCalls && (
          <Button variant="ghost" size="sm" isLoading={isCallsLoading} onClick={() => void handleLoadMoreCalls()}>
            Carregar mais
          </Button>
        )}
      </Stack>
    </Card>
  );
};

export default ActivityCard;
