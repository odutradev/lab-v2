import { useEffect, useMemo, useState } from "react";
import { Group, NumberInput, Select, Stack, Switch, Text, TextInput } from "@mantine/core";

import Modal from "@components/modal";
import Button from "@components/button";
import { tokens } from "@styles/theme";
import { centsToReais, reaisToCents } from "@utils/functions/finance";

import useFinancePage from "../../hook";
import MoneyInput from "../moneyInput";

interface RecurrenceFormValues {
  amount: number;
  description: string;
  categoryId?: string;
  paymentSource?: string;
  dayOfMonth: number;
  isActive: boolean;
}

const emptyValues: RecurrenceFormValues = { amount: 0, description: "", dayOfMonth: 1, isActive: true };

export const RecurrenceFormModal = () => {
  const {
    accounts,
    creditCards,
    recurrenceFormTarget,
    getCategoriesByType,
    closeRecurrenceForm,
    handleUpdateRecurrence,
    handleRemoveRecurrence
  } = useFinancePage();
  const [values, setValues] = useState<RecurrenceFormValues>(emptyValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  const isIncome = recurrenceFormTarget?.type === "income";

  useEffect(() => {
    if (!recurrenceFormTarget) return;
    setErrors({});
    setValues({
      amount: centsToReais(recurrenceFormTarget.amountCents),
      description: recurrenceFormTarget.description,
      categoryId: recurrenceFormTarget.categoryId,
      paymentSource: recurrenceFormTarget.creditCardId
        ? `card:${recurrenceFormTarget.creditCardId}`
        : recurrenceFormTarget.accountId
          ? `account:${recurrenceFormTarget.accountId}`
          : undefined,
      dayOfMonth: recurrenceFormTarget.dayOfMonth,
      isActive: recurrenceFormTarget.isActive
    });
  }, [recurrenceFormTarget]);

  const categoryOptions = useMemo(
    () =>
      getCategoriesByType(isIncome ? "income" : "expense").map((category) => ({
        value: category.id,
        label: category.name
      })),
    [getCategoriesByType, isIncome]
  );

  const sourceOptions = useMemo(() => {
    const accountGroup = {
      group: "Contas",
      items: accounts.map((account) => ({ value: `account:${account.id}`, label: account.name }))
    };
    if (isIncome) return [accountGroup];
    return [
      accountGroup,
      {
        group: "Cartões de crédito",
        items: creditCards.map((card) => ({ value: `card:${card.id}`, label: card.name }))
      }
    ];
  }, [accounts, creditCards, isIncome]);

  const updateValue = <K extends keyof RecurrenceFormValues>(key: K, value: RecurrenceFormValues[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async () => {
    if (!recurrenceFormTarget) return;
    const formErrors: Record<string, string> = {
      ...(values.amount <= 0 && { amount: "O valor deve ser maior que zero" }),
      ...(!values.description.trim() && { description: "Dê uma descrição" }),
      ...(!values.paymentSource && { paymentSource: "Escolha a conta ou o cartão" }),
      ...((values.dayOfMonth < 1 || values.dayOfMonth > 31) && { dayOfMonth: "Use um dia de 1 a 31" })
    };
    setErrors(formErrors);
    if (Object.keys(formErrors).length > 0) return;

    const [kind, sourceId] = (values.paymentSource || "").split(":");
    setIsSaving(true);
    await handleUpdateRecurrence(recurrenceFormTarget.id, {
      amountCents: reaisToCents(values.amount),
      description: values.description.trim(),
      categoryId: values.categoryId,
      accountId: kind === "account" ? sourceId : null,
      creditCardId: kind === "card" ? sourceId : null,
      dayOfMonth: values.dayOfMonth,
      isActive: values.isActive
    });
    setIsSaving(false);
  };

  const handleRemove = async () => {
    if (!recurrenceFormTarget) return;
    setIsSaving(true);
    await handleRemoveRecurrence(recurrenceFormTarget);
    setIsSaving(false);
  };

  return (
    <Modal
      opened={recurrenceFormTarget !== null}
      onClose={() => !isSaving && closeRecurrenceForm()}
      title={isIncome ? "Receita fixa" : "Despesa fixa"}
      description="As mudanças valem do mês atual em diante. Lançamentos já pagos não mudam."
    >
      <Stack gap="md">
        <MoneyInput
          label="Valor"
          data-autofocus
          value={values.amount || undefined}
          error={errors.amount}
          onChange={(value) => updateValue("amount", value ?? 0)}
        />
        <TextInput
          label="Descrição"
          value={values.description}
          error={errors.description}
          maxLength={120}
          onChange={(event) => updateValue("description", event.currentTarget.value)}
        />
        <Select
          label="Categoria"
          searchable
          data={categoryOptions}
          value={values.categoryId ?? null}
          onChange={(value) => updateValue("categoryId", value ?? undefined)}
        />
        <Select
          label={isIncome ? "Recebido em" : "Pago com"}
          data={sourceOptions}
          value={values.paymentSource ?? null}
          error={errors.paymentSource}
          allowDeselect={false}
          onChange={(value) => updateValue("paymentSource", value ?? undefined)}
        />
        <NumberInput
          label="Dia do mês"
          description="Em meses mais curtos, cai no último dia"
          min={1}
          max={31}
          allowDecimal={false}
          value={values.dayOfMonth}
          error={errors.dayOfMonth}
          onChange={(value) => updateValue("dayOfMonth", typeof value === "number" ? value : 1)}
        />
        <Switch
          label="Ativa"
          description={values.isActive ? undefined : "Pausada: não lança nos próximos meses até reativar"}
          checked={values.isActive}
          onChange={(event) => updateValue("isActive", event.currentTarget.checked)}
        />
        <Text size="xs" c={tokens.textMuted}>
          Para pular só um mês, remova o lançamento daquele mês na lista.
        </Text>

        <Group justify="space-between" gap="sm">
          <Button variant="danger" size="sm" disabled={isSaving} onClick={() => void handleRemove()}>
            Parar de repetir
          </Button>
          <Group gap="sm">
            <Button variant="ghost" onClick={closeRecurrenceForm} disabled={isSaving}>
              Cancelar
            </Button>
            <Button onClick={() => void handleSubmit()} isLoading={isSaving}>
              Salvar
            </Button>
          </Group>
        </Group>
      </Stack>
    </Modal>
  );
};

export default RecurrenceFormModal;
