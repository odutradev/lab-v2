import type { CSSProperties } from "react";

import { tokens } from "@styles/theme";

export const swatchStyle = (color: string, isSelected: boolean): CSSProperties => ({
  width: 28,
  height: 28,
  borderRadius: "50%",
  backgroundColor: `var(--mantine-color-${color}-5)`,
  outline: isSelected ? `2px solid ${tokens.textPrimary}` : "none",
  outlineOffset: 2
});
