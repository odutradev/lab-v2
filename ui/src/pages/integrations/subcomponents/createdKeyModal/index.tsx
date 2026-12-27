import { useState } from "react";
import { Alert, Group, Stack, Text } from "@mantine/core";
import { TbAlertTriangle } from "react-icons/tb";

import Modal from "@components/modal";
import Button from "@components/button";
import SegmentedControl from "@components/segmentedControl";
import { tokens } from "@styles/theme";
import { buildClaudeCodeMcpCommand, buildClaudeCodeMcpConfig, buildClaudeDesktopMcpConfig } from "@utils/functions/mcp";

import useIntegrationsPage from "../../hook";
import CodeSnippet from "../codeSnippet";

type McpClient = "claudeCode" | "claudeDesktop";

const clientOptions = [
  { value: "claudeCode", label: "Claude Code" },
  { value: "claudeDesktop", label: "Claude Desktop" }
];

export const CreatedKeyModal = () => {
  const { createdKey, closeCreatedKey } = useIntegrationsPage();
  const [client, setClient] = useState<McpClient>("claudeCode");

  if (!createdKey) return null;

  return (
    <Modal
      opened
      onClose={closeCreatedKey}
      size="lg"
      title="Chave gerada"
      description={createdKey.name}
      closeOnClickOutside={false}
    >
      <Stack gap="md">
        <Alert variant="light" color="yellow" icon={<TbAlertTriangle size={16} />}>
          Copie agora: a chave completa não aparece de novo. Quem tiver a chave age no Lab com a permissão dela.
        </Alert>
        <CodeSnippet title="Chave" code={createdKey.rawKey} />
        <SegmentedControl
          fullWidth
          data={clientOptions}
          value={client}
          onChange={(value) => setClient(value as McpClient)}
        />
        {client === "claudeCode" ? (
          <>
            <Text size="xs" c={tokens.textSecondary}>
              Rode no terminal para adicionar o servidor a todos os seus projetos:
            </Text>
            <CodeSnippet title="Terminal" code={buildClaudeCodeMcpCommand(createdKey.rawKey)} />
            <Text size="xs" c={tokens.textSecondary}>
              Ou salve como .mcp.json na raiz de um projeto, juntando ao mcpServers que já existir:
            </Text>
            <CodeSnippet title=".mcp.json" code={buildClaudeCodeMcpConfig(createdKey.rawKey)} />
          </>
        ) : (
          <>
            <Text size="xs" c={tokens.textSecondary}>
              Em Configurações, Desenvolvedor, Editar configuração, junte ao claude_desktop_config.json e reinicie o
              app. Precisa do Node.js instalado: o mcp-remote faz a ponte com o servidor.
            </Text>
            <CodeSnippet title="claude_desktop_config.json" code={buildClaudeDesktopMcpConfig(createdKey.rawKey)} />
          </>
        )}
        <Group justify="flex-end">
          <Button onClick={closeCreatedKey}>Já copiei</Button>
        </Group>
      </Stack>
    </Modal>
  );
};

export default CreatedKeyModal;
