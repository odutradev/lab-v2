import type { CSSProperties } from "react";

import { tokens } from "@styles/theme";

export const snippetStyle: CSSProperties = {
  borderRadius: "var(--mantine-radius-md)",
  border: `1px solid ${tokens.border}`,
  backgroundColor: tokens.surfaceSubtle,
  overflow: "hidden"
};

export const snippetHeaderStyle: CSSProperties = {
  borderBottom: `1px solid ${tokens.border}`
};

export const codeStyle: CSSProperties = {
  margin: 0,
  fontFamily: "var(--mantine-font-family-monospace)",
  fontSize: "var(--mantine-font-size-xs)",
  color: tokens.textPrimary,
  whiteSpace: "pre-wrap",
  wordBreak: "break-all"
};
