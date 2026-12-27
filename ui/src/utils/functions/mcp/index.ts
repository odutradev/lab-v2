import { apiBaseUrl } from "@assets/config";

import type { McpModule, McpScope } from "@actions/mcp/types";

export const mcpServerUrl = `${apiBaseUrl}/mcp`;

export const mcpServerName = "lab";

export const mcpModuleLabels: Record<McpModule, string> = {
  habits: "Hábitos e agenda",
  challenges: "Desafios",
  workouts: "Treinos",
  nutrition: "Dieta",
  finance: "Finanças",
  calendar: "Google Calendar",
  profile: "Perfil e saúde"
};

export const mcpModules = Object.keys(mcpModuleLabels) as McpModule[];

export const mcpScopeLabels: Record<McpScope, string> = {
  read: "Leitura",
  write: "Escrita",
  full: "Total"
};

export const mcpScopeDescriptions: Record<McpScope, string> = {
  read: "A IA só consulta seus dados.",
  write: "A IA consulta, cria e edita. Não remove nada.",
  full: "A IA também remove registros. Use só em quem você confia."
};

export const mcpExpirationOptions = [
  { value: "never", label: "Nunca expira" },
  { value: "7", label: "7 dias" },
  { value: "30", label: "30 dias" },
  { value: "90", label: "90 dias" },
  { value: "365", label: "1 ano" }
];

export const buildClaudeCodeMcpConfig = (rawKey: string): string =>
  JSON.stringify(
    {
      mcpServers: {
        [mcpServerName]: { type: "http", url: mcpServerUrl, headers: { Authorization: `Bearer ${rawKey}` } }
      }
    },
    null,
    2
  );

export const buildClaudeCodeMcpCommand = (rawKey: string): string =>
  `claude mcp add --transport http --scope user ${mcpServerName} ${mcpServerUrl} --header "Authorization: Bearer ${rawKey}"`;

export const buildClaudeDesktopMcpConfig = (rawKey: string): string =>
  JSON.stringify(
    {
      mcpServers: {
        [mcpServerName]: {
          command: "npx",
          args: ["-y", "mcp-remote", mcpServerUrl, "--header", `Authorization: Bearer ${rawKey}`]
        }
      }
    },
    null,
    2
  );

export const isKeyExpired = (expiresAt?: string): boolean =>
  Boolean(expiresAt && new Date(expiresAt).getTime() <= Date.now());

const relativeTimeFormatter = new Intl.RelativeTimeFormat("pt-BR", { numeric: "auto" });

const relativeSteps: Array<{ unit: Intl.RelativeTimeFormatUnit; seconds: number }> = [
  { unit: "year", seconds: 31536000 },
  { unit: "month", seconds: 2592000 },
  { unit: "day", seconds: 86400 },
  { unit: "hour", seconds: 3600 },
  { unit: "minute", seconds: 60 }
];

export const formatRelativeTime = (date: string): string => {
  const diffSeconds = Math.round((new Date(date).getTime() - Date.now()) / 1000);
  const step = relativeSteps.find((item) => Math.abs(diffSeconds) >= item.seconds);
  if (!step) return "agora";
  return relativeTimeFormatter.format(Math.round(diffSeconds / step.seconds), step.unit);
};

export const formatShortDateTime = (date: string): string =>
  new Date(date).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

export const formatLongDate = (date: string): string =>
  new Date(date).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
