import type { CreatedMcpKey, McpCall, McpKey, McpTool } from "@actions/mcp/types";

export type KeyFormTarget = { mode: "create" } | { mode: "edit"; key: McpKey };

export interface McpState {
  keys: McpKey[];
  tools: McpTool[];
  calls: McpCall[];
  callsTotal: number;
  callsPage: number;
  callsKeyFilter: string;
  isLoading: boolean;
  isCallsLoading: boolean;
  keyFormTarget: KeyFormTarget | null;
  createdKey: CreatedMcpKey | null;
  keyToRevoke: McpKey | null;

  setKeys: (keys: McpKey[]) => void;
  setTools: (tools: McpTool[]) => void;
  setCalls: (calls: McpCall[], callsTotal: number, callsPage: number) => void;
  setCallsKeyFilter: (callsKeyFilter: string) => void;
  setIsLoading: (isLoading: boolean) => void;
  setIsCallsLoading: (isCallsLoading: boolean) => void;
  setKeyFormTarget: (keyFormTarget: KeyFormTarget | null) => void;
  setCreatedKey: (createdKey: CreatedMcpKey | null) => void;
  setKeyToRevoke: (keyToRevoke: McpKey | null) => void;
}
