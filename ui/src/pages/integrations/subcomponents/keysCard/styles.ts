import type { CSSProperties } from "react";

import { tokens } from "@styles/theme";

export const keyRowStyle: CSSProperties = {
  borderRadius: "var(--mantine-radius-md)",
  border: `1px solid ${tokens.border}`,
  backgroundColor: tokens.surfaceSubtle,
  padding: "var(--mantine-spacing-sm)"
};

export const inactiveKeyRowStyle: CSSProperties = {
  ...keyRowStyle,
  opacity: 0.65
};
