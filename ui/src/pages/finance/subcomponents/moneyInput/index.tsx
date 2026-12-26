import { NumberInput } from "@mantine/core";

import { toOptionalNumber } from "@utils/functions/number";

import type { MoneyInputProps } from "./types";

// Campo de valor em reais no formato brasileiro (R$ 1.234,56).
export const MoneyInput = ({ value, onChange, ...props }: MoneyInputProps) => {
  return (
    <NumberInput
      prefix="R$ "
      decimalSeparator=","
      thousandSeparator="."
      decimalScale={2}
      fixedDecimalScale
      hideControls
      inputMode="decimal"
      value={value ?? ""}
      onChange={(nextValue) => onChange(toOptionalNumber(nextValue))}
      {...props}
    />
  );
};

export default MoneyInput;
