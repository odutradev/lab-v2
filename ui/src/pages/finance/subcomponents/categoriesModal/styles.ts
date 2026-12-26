import type { CSSProperties } from "react";

import { tokens } from "@styles/theme";

export const rowStyle: CSSProperties = {
  width: "100%",
  borderRadius: "var(--mantine-radius-md)",
  padding: "var(--mantine-spacing-xs)"
};

export const iconButtonStyle: CSSProperties = {
  display: "flex",
  justifyContent: "center",
  padding: 4,
  borderRadius: "var(--mantine-radius-md)",
  border: "1px solid transparent"
};

export const selectedIconButtonStyle: CSSProperties = {
  ...iconButtonStyle,
  border: `1px solid ${tokens.border}`,
  background: tokens.surfaceSubtle
};
