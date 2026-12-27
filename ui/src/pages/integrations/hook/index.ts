import { useCallback, useMemo } from "react";

import {
  listMcpKeysAction,
  listMcpToolsAction,
  listMcpCallsAction,
  createMcpKeyAction,
  updateMcpKeyAction,
  removeMcpKeyAction
} from "@actions/mcp";
import useMcpStore from "@stores/mcp";
import useAction from "@hooks/useAction";
import { isKeyExpired, mcpModules } from "@utils/functions/mcp";

import type { CreateMcpKeyPayload, McpCall, McpKey, McpScope, UpdateMcpKeyPayload } from "@actions/mcp/types";
import type { PaginatedResponse } from "@utils/types/api";
import type { ToolGroup, UseIntegrationsPageReturn } from "./types";

const callsPageSize = 20;
const errorTitle = "Integração com IA";
const scopeLevels: Record<McpScope, number> = { read: 1, write: 2, full: 3 };

const fetchCalls = (keyFilter: string, page: number): Promise<PaginatedResponse<McpCall>> =>
  listMcpCallsAction({ page, limit: callsPageSize, keyId: keyFilter === "all" ? undefined : keyFilter });

const isToday = (date: string): boolean => new Date(date).toDateString() === new Date().toDateString();

export const useIntegrationsPage = (): UseIntegrationsPageReturn => {
  const store = useMcpStore();
  const runAction = useAction();

  const toolGroups = useMemo<ToolGroup[]>(
    () =>
      mcpModules
        .map((module) => ({ module, tools: store.tools.filter((tool) => tool.module === module) }))
        .filter((group) => group.tools.length > 0),
    [store.tools]
  );

  const countToolsFor = useCallback(
    (key: Pick<McpKey, "scope" | "modules">) =>
      store.tools.filter(
        (tool) => key.modules.includes(tool.module) && scopeLevels[key.scope] >= scopeLevels[tool.scope]
      ).length + 1,
    [store.tools]
  );

  const activeKeysCount = useMemo(
    () => store.keys.filter((key) => key.isActive && !isKeyExpired(key.expiresAt)).length,
    [store.keys]
  );

  const callsTodayCount = useMemo(() => store.calls.filter((call) => isToday(call.createdAt)).length, [store.calls]);

  const refreshKeys = useCallback(async () => {
    const keys = await listMcpKeysAction();
    useMcpStore.getState().setKeys(keys);
  }, []);

  const refreshCalls = useCallback(async (keyFilter: string) => {
    const result = await fetchCalls(keyFilter, 1);
    const state = useMcpStore.getState();
    if (state.callsKeyFilter !== keyFilter) return;
    state.setCalls(result.data, result.meta.total, 1);
  }, []);

  const loadPage = useCallback(async () => {
    const { setIsLoading, setTools, callsKeyFilter } = useMcpStore.getState();
    setIsLoading(true);
    await runAction({
      action: () => Promise.all([listMcpToolsAction(), refreshKeys(), refreshCalls(callsKeyFilter)]),
      toastMessages: { error: "Não foi possível carregar a integração com IA.", errorTitle },
      callback: ([tools]) => setTools(tools)
    });
    setIsLoading(false);
  }, [runAction, refreshKeys, refreshCalls]);

  const openCreateKey = useCallback(() => useMcpStore.getState().setKeyFormTarget({ mode: "create" }), []);
  const openEditKey = useCallback((key: McpKey) => useMcpStore.getState().setKeyFormTarget({ mode: "edit", key }), []);
  const closeKeyForm = useCallback(() => useMcpStore.getState().setKeyFormTarget(null), []);
  const closeCreatedKey = useCallback(() => useMcpStore.getState().setCreatedKey(null), []);
  const openRevokeKey = useCallback((key: McpKey) => useMcpStore.getState().setKeyToRevoke(key), []);
  const closeRevokeKey = useCallback(() => useMcpStore.getState().setKeyToRevoke(null), []);

  const handleCreateKey = useCallback(
    async (payload: CreateMcpKeyPayload) => {
      const created = await runAction({
        action: () => createMcpKeyAction(payload),
        toastMessages: { error: "Não foi possível gerar a chave.", errorTitle, preferApiErrorMessage: true }
      });
      if (!created) return false;
      const state = useMcpStore.getState();
      state.setKeyFormTarget(null);
      state.setCreatedKey(created);
      await refreshKeys();
      return true;
    },
    [runAction, refreshKeys]
  );

  const handleUpdateKey = useCallback(
    async (id: string, payload: UpdateMcpKeyPayload) => {
      const updated = await runAction({
        action: () => updateMcpKeyAction(id, payload),
        toastMessages: { success: "Chave atualizada", error: "Não foi possível salvar a chave.", errorTitle }
      });
      if (!updated) return false;
      useMcpStore.getState().setKeyFormTarget(null);
      await refreshKeys();
      return true;
    },
    [runAction, refreshKeys]
  );

  const handleToggleKey = useCallback(
    async (key: McpKey) => {
      await runAction({
        action: () => updateMcpKeyAction(key.id, { isActive: !key.isActive }),
        toastMessages: {
          success: key.isActive ? "Chave pausada: a IA perdeu o acesso" : "Chave reativada",
          error: "Não foi possível mudar a chave.",
          errorTitle
        },
        callback: () => void refreshKeys()
      });
    },
    [runAction, refreshKeys]
  );

  const handleRevokeKey = useCallback(async () => {
    const key = useMcpStore.getState().keyToRevoke;
    if (!key) return;
    await runAction({
      action: () => removeMcpKeyAction(key.id),
      toastMessages: { success: "Chave revogada", error: "Não foi possível revogar a chave.", errorTitle },
      callback: () => {
        const state = useMcpStore.getState();
        state.setKeyToRevoke(null);
        if (state.callsKeyFilter === key.id) state.setCallsKeyFilter("all");
        void refreshKeys();
      }
    });
  }, [runAction, refreshKeys]);

  const handleChangeCallsFilter = useCallback(
    async (keyId: string) => {
      const { setCallsKeyFilter, setIsCallsLoading } = useMcpStore.getState();
      setCallsKeyFilter(keyId);
      setIsCallsLoading(true);
      await runAction({
        action: () => refreshCalls(keyId),
        toastMessages: { error: "Não foi possível carregar as chamadas.", errorTitle }
      });
      setIsCallsLoading(false);
    },
    [runAction, refreshCalls]
  );

  const handleRefreshCalls = useCallback(
    () => handleChangeCallsFilter(useMcpStore.getState().callsKeyFilter),
    [handleChangeCallsFilter]
  );

  const handleLoadMoreCalls = useCallback(async () => {
    const { callsKeyFilter, callsPage, calls, setCalls, setIsCallsLoading } = useMcpStore.getState();
    setIsCallsLoading(true);
    await runAction({
      action: () => fetchCalls(callsKeyFilter, callsPage + 1),
      toastMessages: { error: "Não foi possível carregar mais chamadas.", errorTitle },
      callback: (result) => setCalls([...calls, ...result.data], result.meta.total, callsPage + 1)
    });
    setIsCallsLoading(false);
  }, [runAction]);

  return {
    keys: store.keys,
    tools: store.tools,
    toolGroups,
    calls: store.calls,
    callsTotal: store.callsTotal,
    callsPage: store.callsPage,
    hasMoreCalls: store.calls.length < store.callsTotal,
    callsKeyFilter: store.callsKeyFilter,
    isLoading: store.isLoading,
    isCallsLoading: store.isCallsLoading,
    keyFormTarget: store.keyFormTarget,
    createdKey: store.createdKey,
    keyToRevoke: store.keyToRevoke,
    activeKeysCount,
    callsTodayCount,
    loadPage,
    countToolsFor,
    openCreateKey,
    openEditKey,
    closeKeyForm,
    closeCreatedKey,
    openRevokeKey,
    closeRevokeKey,
    handleCreateKey,
    handleUpdateKey,
    handleToggleKey,
    handleRevokeKey,
    handleChangeCallsFilter,
    handleLoadMoreCalls,
    handleRefreshCalls
  };
};

export default useIntegrationsPage;
