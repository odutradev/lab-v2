import { createElement } from "react";
import { ThemeIcon } from "@mantine/core";

import { getCategoryIcon } from "./icons";
import type { CategoryIconProps } from "./types";

export const CategoryIcon = ({ icon, color, size = 32 }: CategoryIconProps) => {
  return (
    <ThemeIcon size={size} radius="xl" color={color} aria-hidden="true">
      {createElement(getCategoryIcon(icon), { size: Math.round(size * 0.55) })}
    </ThemeIcon>
  );
};

export default CategoryIcon;
