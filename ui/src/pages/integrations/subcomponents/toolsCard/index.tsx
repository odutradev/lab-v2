import { Accordion, Badge, Group, Stack, Text } from "@mantine/core";

import Card from "@components/card";
import SectionHeader from "@components/sectionHeader";
import { tokens } from "@styles/theme";
import { mcpModuleLabels, mcpScopeLabels } from "@utils/functions/mcp";

import useIntegrationsPage from "../../hook";
import { monoStyle } from "../../styles";

const scopeColors = { read: "gray", write: "indigo", full: "orange" } as const;

export const ToolsCard = () => {
  const { toolGroups } = useIntegrationsPage();

  return (
    <Card>
      <Stack gap="md">
        <SectionHeader
          title="O que a IA pode fazer"
          description="Cada tool espelha uma ação do painel. A permissão da chave decide quais aparecem para a IA; a tool docs (guia) está sempre liberada."
        />
        <Accordion variant="separated" multiple>
          {toolGroups.map((group) => (
            <Accordion.Item key={group.module} value={group.module}>
              <Accordion.Control>
                <Group justify="space-between" pr="sm">
                  <Text size="sm" fw={500} c={tokens.textPrimary}>
                    {mcpModuleLabels[group.module]}
                  </Text>
                  <Text size="xs" c={tokens.textMuted}>
                    {group.tools.length} tools
                  </Text>
                </Group>
              </Accordion.Control>
              <Accordion.Panel>
                <Stack gap="xs">
                  {group.tools.map((tool) => (
                    <Stack key={tool.name} gap={2}>
                      <Group gap="xs" wrap="nowrap" justify="space-between">
                        <Text size="xs" c={tokens.textPrimary} style={monoStyle} truncate>
                          {tool.name}
                        </Text>
                        <Badge size="xs" variant="light" color={scopeColors[tool.scope]}>
                          {mcpScopeLabels[tool.scope]}
                        </Badge>
                      </Group>
                      <Text size="xs" c={tokens.textSecondary}>
                        {tool.title}
                      </Text>
                    </Stack>
                  ))}
                </Stack>
              </Accordion.Panel>
            </Accordion.Item>
          ))}
        </Accordion>
      </Stack>
    </Card>
  );
};

export default ToolsCard;
