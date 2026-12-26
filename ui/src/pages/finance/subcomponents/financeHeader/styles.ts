import type { CSSProperties } from "react";

import { tokens } from "@styles/theme";

export const monthNavigatorStyle: CSSProperties = {
  borderRadius: "var(--mantine-radius-md)",
  backgroundColor: tokens.surfaceSubtle,
  border: `1px solid ${tokens.border}`
};

export const monthLabelStyle: CSSProperties = {
  minWidth: 150,
  textAlign: "center"
};
