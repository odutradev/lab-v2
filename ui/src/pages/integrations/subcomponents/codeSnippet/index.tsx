import { Box, CopyButton, Group, Text } from "@mantine/core";
import { TbCheck, TbCopy } from "react-icons/tb";

import ActionIcon from "@components/actionIcon";
import { tokens } from "@styles/theme";

import { codeStyle, snippetHeaderStyle, snippetStyle } from "./styles";

import type { CodeSnippetProps } from "./types";

export const CodeSnippet = ({ title, code }: CodeSnippetProps) => {
  return (
    <Box style={snippetStyle}>
      <Group justify="space-between" px="sm" py={6} style={snippetHeaderStyle}>
        <Text size="xs" fw={500} c={tokens.textSecondary}>
          {title}
        </Text>
        <CopyButton value={code} timeout={2000}>
          {({ copied, copy }) => (
            <ActionIcon variant="subtle" size="sm" aria-label={copied ? "Copiado" : `Copiar ${title}`} onClick={copy}>
              {copied ? <TbCheck size={14} /> : <TbCopy size={14} />}
            </ActionIcon>
          )}
        </CopyButton>
      </Group>
      <Box component="pre" p="sm" style={codeStyle}>
        {code}
      </Box>
    </Box>
  );
};

export default CodeSnippet;
