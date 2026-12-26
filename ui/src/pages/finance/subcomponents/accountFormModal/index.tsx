import { useEffect, useState } from "react";
import { Group, Select, Stack, Switch, TextInput } from "@mantine/core";

import Modal from "@components/modal";
import Button from "@components/button";
import { accountTypeLabels, centsToReais, reaisToCents } from "@utils/functions/finance";
import { getFormErrors } from "@utils/validations";
import { accountFormSchema } from "@utils/validations/finance";

import useFinancePage from "../../hook";
import MoneyInput from "../moneyInput";
import ColorPicker from "../colorPicker";
import type { FinanceAccountType } from "@actions/finance/types";
import type { AccountFormValues } from "@utils/validations/finance";

const emptyValues: AccountFormValues = {
  name: "",
  type: "checking",
  color: "indigo",
  initialBalance: 0,
  isIncludedInTotal: true
};

const typeOptions = (Object.keys(accountTypeLabels) as FinanceAccountType[]).map((type) => ({
  value: type,
  label: accountTypeLabels[type]
}));

export const AccountFormModal = () => {
  const { accountFormTarget, closeAccountForm, handleSaveAccount, handleRemoveAccount } = useFinancePage();
  const [values, setValues] = useState<AccountFormValues>(emptyValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  const editingAccount = accountFormTarget && accountFormTarget !== "new" ? accountFormTarget : null;

  useEffect(() => {
    if (!accountFormTarget) return;
    setErrors({});
    setValues(
      editingAccount
        ? {
            name: editingAccount.name,
            type: editingAccount.type,
            color: editingAccount.color,
            initialBalance: centsToReais(editingAccount.initialBalanceCents),
            isIncludedInTotal: editingAccount.isIncludedInTotal
          }
        : emptyValues
    );
  }, [accountFormTarget, editingAccount]);

  const updateValue = <K extends keyof AccountFormValues>(key: K, value: AccountFormValues[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async () => {
    const formErrors = getFormErrors(accountFormSchema, values) as Record<string, string>;
    setErrors(formErrors);
    if (Object.keys(formErrors).length > 0) return;

    setIsSaving(true);
    await handleSaveAccount({
      name: values.name.trim(),
      type: values.type,
      color: values.color,
      initialBalanceCents: reaisToCents(values.initialBalance),
      isIncludedInTotal: values.isIncludedInTotal
    });
    setIsSaving(false);
  };

  const handleRemove = async () => {
    if (!editingAccount) return;
    setIsSaving(true);
    await handleRemoveAccount(editingAccount);
    setIsSaving(false);
  };

  return (
    <Modal
      opened={accountFormTarget !== null}
      onClose={() => !isSaving && closeAccountForm()}
      title={editingAccount ? "Editar conta" : "Nova conta"}
      description="O saldo atual é o saldo inicial mais tudo que já foi pago ou recebido nela."
    >
      <Stack gap="md">
        <TextInput
          label="Nome"
          placeholder="Ex.: Nubank, Carteira, Poupança"
          data-autofocus
          value={values.name}
          error={errors.name}
          maxLength={60}
          onChange={(event) => updateValue("name", event.currentTarget.value)}
        />
        <Select
          label="Tipo"
          data={typeOptions}
          value={values.type}
          allowDeselect={false}
          onChange={(value) => value && updateValue("type", value as FinanceAccountType)}
        />
        <MoneyInput
          label="Saldo inicial"
          description="Quanto tinha na conta quando começou a usar o app"
          allowNegative
          value={values.initialBalance}
          error={errors.initialBalance}
          onChange={(value) => updateValue("initialBalance", value ?? 0)}
        />
        <ColorPicker label="Cor" value={values.color} onChange={(color) => updateValue("color", color)} />
        <Switch
          label="Somar no saldo total"
          description="Desligue para contas de investimento que não quer ver no saldo do dia a dia"
          checked={values.isIncludedInTotal}
          onChange={(event) => updateValue("isIncludedInTotal", event.currentTarget.checked)}
        />

        <Group justify="space-between" gap="sm">
          {editingAccount ? (
            <Button variant="danger" size="sm" disabled={isSaving} onClick={() => void handleRemove()}>
              Remover
            </Button>
          ) : (
            <span />
          )}
          <Group gap="sm">
            <Button variant="ghost" onClick={closeAccountForm} disabled={isSaving}>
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

export default AccountFormModal;
