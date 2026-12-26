import type { NumberInputProps } from "@mantine/core";

export interface MoneyInputProps extends Omit<NumberInputProps, "value" | "onChange"> {
  value?: number;
  onChange: (value: number | undefined) => void;
}
