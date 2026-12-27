import { Group, SimpleGrid, Stack, Text, ThemeIcon } from "@mantine/core";
import { TbKey, TbPlugConnected, TbShieldCheck } from "react-icons/tb";

import Card from "@components/card";
import SectionHeader from "@components/sectionHeader";
import { tokens } from "@styles/theme";
import { mcpServerUrl } from "@utils/functions/mcp";

import useIntegrationsPage from "../../hook";
import CodeSnippet from "../codeSnippet";

const steps = [
  { icon: TbKey, title: "Gere uma chave", text: "Escolha o que a IA pode ver e fazer: permissão e módulos." },
  {
    icon: TbPlugConnected,
    title: "Conecte o cliente",
    text: "Cole a configuração no Claude Code, no Claude Desktop ou outro cliente MCP."
  },
  {
    icon: TbShieldCheck,
    title: "Acompanhe",
    text: "Veja cada chamada abaixo e pause ou revogue a chave quando quiser."
  }
];

export const ConnectionCard = () => {
  const { activeKeysCount, tools } = useIntegrationsPage();

  return (
    <Card>
      <Stack gap="md">
        <SectionHeader
          title="Servidor MCP do Lab"
          description={`${tools.length + 1} tools disponíveis · ${activeKeysCount} chave${activeKeysCount === 1 ? "" : "s"} ativa${activeKeysCount === 1 ? "" : "s"}`}
        />
        <CodeSnippet title="Endereço do servidor" code={mcpServerUrl} />
        <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
          {steps.map((step) => (
            <Group key={step.title} gap="sm" wrap="nowrap" align="flex-start">
              <ThemeIcon variant="light" color="indigo" size={32}>
                <step.icon size={16} />
              </ThemeIcon>
              <Stack gap={2}>
                <Text size="sm" fw={600} c={tokens.textPrimary}>
                  {step.title}
                </Text>
                <Text size="xs" c={tokens.textSecondary}>
                  {step.text}
                </Text>
              </Stack>
            </Group>
          ))}
        </SimpleGrid>
      </Stack>
    </Card>
  );
};

export default ConnectionCard;
