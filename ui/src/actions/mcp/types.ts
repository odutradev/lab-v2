export type McpScope = "read" | "write" | "full";

export type McpModule = "habits" | "challenges" | "workouts" | "nutrition" | "finance" | "calendar" | "profile";

export interface McpKey {
  id: string;
  name: string;
  prefix: string;
  scope: McpScope;
  modules: McpModule[];
  isActive: boolean;
  usageCount: number;
  lastUsedAt?: string;
  expiresAt?: string;
  createdAt: string;
}

export interface CreatedMcpKey extends McpKey {
  rawKey: string;
}

export interface CreateMcpKeyPayload {
  name: string;
  scope: McpScope;
  modules: McpModule[];
  expiresInDays?: number;
}

export interface UpdateMcpKeyPayload {
  name?: string;
  scope?: McpScope;
  modules?: McpModule[];
  isActive?: boolean;
}

export interface McpCall {
  id: string;
  keyId: string;
  keyName: string;
  toolName: string;
  statusCode: number;
  isError: boolean;
  durationMs: number;
  createdAt: string;
}

export interface ListMcpCallsParams {
  page?: number;
  limit?: number;
  keyId?: string;
}

export interface McpTool {
  name: string;
  title: string;
  module: McpModule;
  scope: McpScope;
}

export interface RemoveMcpKeyResponse {
  id: string;
}
