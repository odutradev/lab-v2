import type { CSSProperties } from "react";

import { tokens } from "@styles/theme";

// Fica acima da barra de navegação inferior do mobile.
export const floatingButtonStyle: CSSProperties = {
  position: "fixed",
  right: "var(--mantine-spacing-md)",
  bottom: 84,
  zIndex: 150,
  boxShadow: tokens.shadow
};
