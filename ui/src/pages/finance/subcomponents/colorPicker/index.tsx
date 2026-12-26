import { Group, Stack, Text, UnstyledButton } from "@mantine/core";

import { financeColorOptions } from "@utils/functions/finance";

import { swatchStyle } from "./styles";
import type { ColorPickerProps } from "./types";

export const ColorPicker = ({ label, value, onChange }: ColorPickerProps) => {
  return (
    <Stack gap={6}>
      <Text size="sm" fw={500}>
        {label}
      </Text>
      <Group gap="xs" role="radiogroup" aria-label={label}>
        {financeColorOptions.map((color) => (
          <UnstyledButton
            key={color}
            role="radio"
            aria-checked={value === color}
            aria-label={`Cor ${color}`}
            style={swatchStyle(color, value === color)}
            onClick={() => onChange(color)}
          />
        ))}
      </Group>
    </Stack>
  );
};

export default ColorPicker;
