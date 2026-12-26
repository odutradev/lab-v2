import type { CSSProperties } from "react";

import { tokens } from "@styles/theme";

export const creditCardItemStyle = (color: string): CSSProperties => ({
  borderRadius: "var(--mantine-radius-md)",
  backgroundColor: tokens.surfaceSubtle,
  border: `1px solid ${tokens.border}`,
  borderLeft: `3px solid var(--mantine-color-${color}-5)`
});
