import { useEffect, useState } from "react";
import { Group, Select, Stack, Text, TextInput } from "@mantine/core";

import Modal from "@components/modal";
import Button from "@components/button";
import { tokens } from "@styles/theme";
import { getTodayDateString } from "@utils/functions/challenges";
import { centsToReais, formatMonthLabel, reaisToCents } from "@utils/functions/finance";
import { getFormErrors } from "@utils/validations";
import { payInvoiceFormSchema } from "@utils/validations/finance";

import useFinancePage from "../../hook";
import MoneyInput from "../moneyInput";
import type { PayInvoiceFormValues } from "@utils/validations/finance";

export const PayInvoiceModal = () => {
  const { accounts, payInvoiceTarget, money, closePayInvoice, handlePayInvoice } = useFinancePage();
  const [values, setValues] = useState<PayInvoiceFormValues>({ accountId: "", amount: 0, date: getTodayDateString() });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!payInvoiceTarget) return;
    setErrors({});
    setValues({
      accountId: payInvoiceTarget.defaultAccountId || "",
      amount: centsToReais(payInvoiceTarget.remainingCents),
      date: getTodayDateString()
    });
  }, [payInvoiceTarget]);

  const updateValue = <K extends keyof PayInvoiceFormValues>(key: K, value: PayInvoiceFormValues[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async () => {
    const formErrors = getFormErrors(payInvoiceFormSchema, values) as Record<string, string>;
    const remainingCents = payInvoiceTarget?.remainingCents ?? 0;
    const allErrors =
      reaisToCents(values.amount) > remainingCents
        ? { ...formErrors, amount: `O máximo é ${money(remainingCents)}` }
        : formErrors;
    setErrors(allErrors);
    if (Object.keys(allErrors).length > 0 || !payInvoiceTarget) return;

    setIsSaving(true);
    await handlePayInvoice({
      invoiceMonth: payInvoiceTarget.invoiceMonth,
      accountId: values.accountId,
      amountCents: reaisToCents(values.amount),
      date: values.date
    });
    setIsSaving(false);
  };

  return (
    <Modal
      opened={payInvoiceTarget !== null}
      onClose={() => !isSaving && closePayInvoice()}
      title={payInvoiceTarget ? `Pagar fatura ${payInvoiceTarget.card.name}` : "Pagar fatura"}
      description={
        payInvoiceTarget ? `Fatura de ${formatMonthLabel(payInvoiceTarget.invoiceMonth).toLowerCase()}` : undefined
      }
    >
      <Stack gap="md">
        <Text size="sm" c={tokens.textSecondary}>
          Em aberto: {money(payInvoiceTarget?.remainingCents ?? 0)}. Pode pagar só uma parte.
        </Text>
        <MoneyInput
          label="Valor pago"
          data-autofocus
          value={values.amount}
          error={errors.amount}
          onChange={(value) => updateValue("amount", value ?? 0)}
        />
        <Select
          label="Pago com a conta"
          data={accounts.map((account) => ({ value: account.id, label: account.name }))}
          value={values.accountId || null}
          error={errors.accountId}
          allowDeselect={false}
          onChange={(value) => updateValue("accountId", value ?? "")}
        />
        <TextInput
          label="Data do pagamento"
          type="date"
          value={values.date}
          error={errors.date}
          onChange={(event) => updateValue("date", event.currentTarget.value)}
        />
        <Group justify="flex-end" gap="sm">
          <Button variant="ghost" onClick={closePayInvoice} disabled={isSaving}>
            Cancelar
          </Button>
          <Button onClick={() => void handleSubmit()} isLoading={isSaving}>
            Confirmar pagamento
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
};

export default PayInvoiceModal;
