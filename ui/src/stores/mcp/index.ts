import { create } from "zustand";

import type { McpState } from "@stores/mcp/types";

export const useMcpStore = create<McpState>()((set) => ({
  keys: [],
  tools: [],
  calls: [],
  callsTotal: 0,
  callsPage: 1,
  callsKeyFilter: "all",
  isLoading: true,
  isCallsLoading: false,
  keyFormTarget: null,
  createdKey: null,
  keyToRevoke: null,

  setKeys: (keys) => set({ keys }),
  setTools: (tools) => set({ tools }),
  setCalls: (calls, callsTotal, callsPage) => set({ calls, callsTotal, callsPage }),
  setCallsKeyFilter: (callsKeyFilter) => set({ callsKeyFilter }),
  setIsLoading: (isLoading) => set({ isLoading }),
  setIsCallsLoading: (isCallsLoading) => set({ isCallsLoading }),
  setKeyFormTarget: (keyFormTarget) => set({ keyFormTarget }),
  setCreatedKey: (createdKey) => set({ createdKey }),
  setKeyToRevoke: (keyToRevoke) => set({ keyToRevoke })
}));

export default useMcpStore;
