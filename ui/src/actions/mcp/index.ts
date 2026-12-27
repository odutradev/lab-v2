import api from "@utils/api";

import type {
  McpKey,
  CreatedMcpKey,
  CreateMcpKeyPayload,
  UpdateMcpKeyPayload,
  McpCall,
  ListMcpCallsParams,
  McpTool,
  RemoveMcpKeyResponse
} from "@actions/mcp/types";
import type { PaginatedResponse } from "@utils/types/api";

export const listMcpKeysAction = async (): Promise<McpKey[]> => {
  const response = await api.get<PaginatedResponse<McpKey>>("/mcp/keys/list");
  return response.data.data;
};

export const createMcpKeyAction = async (payload: CreateMcpKeyPayload): Promise<CreatedMcpKey> => {
  const response = await api.post<CreatedMcpKey>("/mcp/keys/create", payload);
  return response.data;
};

export const updateMcpKeyAction = async (id: string, payload: UpdateMcpKeyPayload): Promise<McpKey> => {
  const response = await api.patch<McpKey>(`/mcp/keys/${id}/update`, payload);
  return response.data;
};

export const removeMcpKeyAction = async (id: string): Promise<RemoveMcpKeyResponse> => {
  const response = await api.delete<RemoveMcpKeyResponse>(`/mcp/keys/${id}/remove`);
  return response.data;
};

export const listMcpCallsAction = async (params: ListMcpCallsParams): Promise<PaginatedResponse<McpCall>> => {
  const response = await api.get<PaginatedResponse<McpCall>>("/mcp/calls/list", { params });
  return response.data;
};

export const listMcpToolsAction = async (): Promise<McpTool[]> => {
  const response = await api.get<PaginatedResponse<McpTool>>("/mcp/tools/list");
  return response.data.data;
};
