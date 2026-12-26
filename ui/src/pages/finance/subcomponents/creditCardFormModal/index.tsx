import { useEffect, useState } from "react";
import { Group, NumberInput, Select, SimpleGrid, Stack, Text, TextInput } from "@mantine/core";

import Modal from "@components/modal";
import Button from "@components/button";
import { tokens } from "@styles/theme";
import { centsToReais, reaisToCents } from "@utils/functions/finance";
import { getFormErrors } from "@utils/validations";
import { creditCardFormSchema } from "@utils/validations/finance";

import useFinancePage from "../../hook";
import MoneyInput from "../moneyInput";
import ColorPicker from "../colorPicker";
import type { CreditCardFormValues } from "@utils/validations/finance";

const emptyValues: CreditCardFormValues = {
  name: "",
  color: "violet",
  limit: 0,
  closingDay: 1,
  dueDay: 10,
  paymentAccountId: undefined
};

const toDay = (value: string | number): number => (typeof value === "number" ? value : 0);

export const CreditCardFormModal = () => {
  const { accounts, cardFormTarget, closeCardForm, handleSaveCard, handleRemoveCard } = useFinancePage();
  const [values, setValues] = useState<CreditCardFormValues>(emptyValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  const editingCard = cardFormTarget && cardFormTarget !== "new" ? cardFormTarget : null;

  useEffect(() => {
    if (!cardFormTarget) return;
    setErrors({});
    setValues(
      editingCard
        ? {
            name: editingCard.name,
            color: editingCard.color,
            limit: centsToReais(editingCard.limitCents),
            closingDay: editingCard.closingDay,
            dueDay: editingCard.dueDay,
            paymentAccountId: editingCard.paymentAccountId
          }
        : emptyValues
    );
  }, [cardFormTarget, editingCard]);

  const updateValue = <K extends keyof CreditCardFormValues>(key: K, value: CreditCardFormValues[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async () => {
    const formErrors = getFormErrors(creditCardFormSchema, values) as Record<string, string>;
    setErrors(formErrors);
    if (Object.keys(formErrors).length > 0) return;

    setIsSaving(true);
    await handleSaveCard({
      name: values.name.trim(),
      color: values.color,
      limitCents: reaisToCents(values.limit),
      closingDay: values.closingDay,
      dueDay: values.dueDay,
      paymentAccountId: values.paymentAccountId
    });
    setIsSaving(false);
  };

  const handleRemove = async () => {
    if (!editingCard) return;
    setIsSaving(true);
    await handleRemoveCard(editingCard);
    setIsSaving(false);
  };

  return (
    <Modal
      opened={cardFormTarget !== null}
      onClose={() => !isSaving && closeCardForm()}
      title={editingCard ? "Editar cartão" : "Novo cartão"}
      description="Compras a partir do dia de fechamento caem na fatura do mês seguinte."
    >
      <Stack gap="md">
        <TextInput
          label="Nome"
          placeholder="Ex.: Nubank, Inter"
          data-autofocus
          value={values.name}
          error={errors.name}
          maxLength={60}
          onChange={(event) => updateValue("name", event.currentTarget.value)}
        />
        <MoneyInput
          label="Limite"
          value={values.limit}
          error={errors.limit}
          onChange={(value) => updateValue("limit", value ?? 0)}
        />
        <SimpleGrid cols={2} spacing="md">
          <NumberInput
            label="Dia de fechamento"
            min={1}
            max={31}
            allowDecimal={false}
            value={values.closingDay}
            error={errors.closingDay}
            onChange={(value) => updateValue("closingDay", toDay(value))}
          />
          <NumberInput
            label="Dia de vencimento"
            min={1}
            max={31}
            allowDecimal={false}
            value={values.dueDay}
            error={errors.dueDay}
            onChange={(value) => updateValue("dueDay", toDay(value))}
          />
        </SimpleGrid>
        <Text size="xs" c={tokens.textMuted}>
          Melhor dia de compra: dia {values.closingDay || "-"}.
        </Text>
        <Select
          label="Conta que paga a fatura"
          placeholder="Opcional"
          clearable
          data={accounts.map((account) => ({ value: account.id, label: account.name }))}
          value={values.paymentAccountId ?? null}
          onChange={(value) => updateValue("paymentAccountId", value ?? undefined)}
        />
        <ColorPicker label="Cor" value={values.color} onChange={(color) => updateValue("color", color)} />

        <Group justify="space-between" gap="sm">
          {editingCard ? (
            <Button variant="danger" size="sm" disabled={isSaving} onClick={() => void handleRemove()}>
              Remover
            </Button>
          ) : (
            <span />
          )}
          <Group gap="sm">
            <Button variant="ghost" onClick={closeCardForm} disabled={isSaving}>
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

export default CreditCardFormModal;
