import type { CSSProperties } from "react";

import { tokens } from "@styles/theme";

export const accountRowStyle: CSSProperties = {
  width: "100%",
  borderRadius: "var(--mantine-radius-md)",
  padding: "var(--mantine-spacing-xs)",
  border: `1px solid transparent`
};

export const totalRowStyle: CSSProperties = {
  borderTop: `1px solid ${tokens.border}`,
  paddingTop: "var(--mantine-spacing-sm)"
};
