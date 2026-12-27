import type { CSSProperties } from "react";

import { tokens } from "@styles/theme";

export const callRowStyle: CSSProperties = {
  borderBottom: `1px solid ${tokens.border}`,
  paddingBottom: "var(--mantine-spacing-xs)"
};

export const statusDotStyle = (isError: boolean): CSSProperties => ({
  width: 8,
  height: 8,
  flexShrink: 0,
  borderRadius: "50%",
  backgroundColor: isError ? tokens.danger : tokens.success
});
