import type {
  CreateMcpKeyPayload,
  CreatedMcpKey,
  McpCall,
  McpKey,
  McpModule,
  McpTool,
  UpdateMcpKeyPayload
} from "@actions/mcp/types";
import type { KeyFormTarget } from "@stores/mcp/types";

export interface ToolGroup {
  module: McpModule;
  tools: McpTool[];
}

export interface UseIntegrationsPageReturn {
  keys: McpKey[];
  tools: McpTool[];
  toolGroups: ToolGroup[];
  calls: McpCall[];
  callsTotal: number;
  callsPage: number;
  hasMoreCalls: boolean;
  callsKeyFilter: string;
  isLoading: boolean;
  isCallsLoading: boolean;
  keyFormTarget: KeyFormTarget | null;
  createdKey: CreatedMcpKey | null;
  keyToRevoke: McpKey | null;
  activeKeysCount: number;
  callsTodayCount: number;
  loadPage: () => Promise<void>;
  countToolsFor: (key: Pick<McpKey, "scope" | "modules">) => number;
  openCreateKey: () => void;
  openEditKey: (key: McpKey) => void;
  closeKeyForm: () => void;
  closeCreatedKey: () => void;
  openRevokeKey: (key: McpKey) => void;
  closeRevokeKey: () => void;
  handleCreateKey: (payload: CreateMcpKeyPayload) => Promise<boolean>;
  handleUpdateKey: (id: string, payload: UpdateMcpKeyPayload) => Promise<boolean>;
  handleToggleKey: (key: McpKey) => Promise<void>;
  handleRevokeKey: () => Promise<void>;
  handleChangeCallsFilter: (keyId: string) => Promise<void>;
  handleLoadMoreCalls: () => Promise<void>;
  handleRefreshCalls: () => Promise<void>;
}
