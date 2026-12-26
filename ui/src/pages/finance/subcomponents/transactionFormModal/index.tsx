import { useEffect, useMemo, useState } from "react";
import { Group, Menu, NumberInput, Select, SimpleGrid, Stack, Switch, Text, TextInput, Textarea } from "@mantine/core";

import Modal from "@components/modal";
import Button from "@components/button";
import SegmentedControl from "@components/segmentedControl";
import { tokens } from "@styles/theme";
import { addDaysToDateString, getTodayDateString } from "@utils/functions/challenges";
import { centsToReais, formatCurrency, reaisToCents } from "@utils/functions/finance";
import { getFormErrors } from "@utils/validations";
import { transactionFormSchema } from "@utils/validations/finance";

import useFinancePage from "../../hook";
import MoneyInput from "../moneyInput";
import { amountInputStyles, installmentHintStyle } from "./styles";
import type { CreatableTransactionType, FinanceTransaction, RemoveTransactionScope } from "@actions/finance/types";
import type { TransactionFormValues } from "@utils/validations/finance";
import type { TransactionPreset } from "@stores/finance/types";

const typeLabels: Record<CreatableTransactionType, string> = {
  expense: "Despesa",
  income: "Receita",
  transfer: "Transferência"
};

const buildSourceValue = (transaction: FinanceTransaction): string | undefined => {
  if (transaction.creditCardId) return `card:${transaction.creditCardId}`;
  return transaction.accountId ? `account:${transaction.accountId}` : undefined;
};

const createEmptyValues = (type: CreatableTransactionType, preset?: TransactionPreset): TransactionFormValues => ({
  type,
  amount: 0,
  description: "",
  date: preset?.date || getTodayDateString(),
  categoryId: undefined,
  paymentSource: preset?.paymentSource,
  destinationAccountId: type === "transfer" ? preset?.destinationAccountId : undefined,
  isPaid: true,
  installmentTotal: 1,
  notes: ""
});

const parseSource = (source?: string): { accountId?: string; creditCardId?: string } => {
  if (!source) return {};
  const [kind, id] = source.split(":");
  return kind === "card" ? { creditCardId: id } : { accountId: id };
};

export const TransactionFormModal = () => {
  const {
    accounts,
    creditCards,
    transactionDraft,
    money,
    getCategoriesByType,
    closeTransactionForm,
    handleCreateTransaction,
    handleUpdateTransaction,
    handleRemoveTransaction,
    openTransactionForm,
    recurrences,
    openRecurrenceForm
  } = useFinancePage();
  const [values, setValues] = useState<TransactionFormValues>({
    type: "expense",
    amount: 0,
    description: "",
    date: getTodayDateString(),
    isPaid: true,
    installmentTotal: 1
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  const editingTransaction = transactionDraft?.transaction;
  const isEditing = Boolean(editingTransaction);
  const isTransfer = values.type === "transfer";
  const isCardSource = values.paymentSource?.startsWith("card:") ?? false;
  const todayKey = getTodayDateString();
  const isRecurring = !isTransfer && Boolean(values.isRecurring);
  const editingRecurrence = recurrences.find((recurrence) => recurrence.id === editingTransaction?.recurrenceId);

  useEffect(() => {
    if (!transactionDraft) return;
    setErrors({});
    const transaction = transactionDraft.transaction;
    if (!transaction) {
      setValues(createEmptyValues(transactionDraft.type, transactionDraft.preset));
      return;
    }
    setValues({
      type: transactionDraft.type,
      amount: centsToReais(transaction.amountCents),
      description: transaction.description,
      date: transaction.date,
      categoryId: transaction.categoryId,
      paymentSource: buildSourceValue(transaction),
      destinationAccountId: transaction.destinationAccountId,
      isPaid: transaction.isPaid,
      installmentTotal: 1,
      notes: transaction.notes || ""
    });
  }, [transactionDraft]);

  const updateValue = <K extends keyof TransactionFormValues>(key: K, value: TransactionFormValues[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  const handleTypeChange = (type: CreatableTransactionType) => {
    setErrors({});
    setValues((current) => ({
      ...createEmptyValues(type, {
        paymentSource: accounts[0] ? `account:${accounts[0].id}` : undefined,
        destinationAccountId: accounts[1]?.id,
        date: current.date
      }),
      amount: current.amount,
      description: current.description,
      date: current.date
    }));
  };

  const categoryOptions = useMemo(
    () =>
      isTransfer
        ? []
        : getCategoriesByType(values.type === "income" ? "income" : "expense").map((category) => ({
            value: category.id,
            label: category.name
          })),
    [getCategoriesByType, isTransfer, values.type]
  );

  const accountOptions = accounts.map((account) => ({ value: `account:${account.id}`, label: account.name }));
  const sourceOptions =
    values.type === "expense" && creditCards.length > 0
      ? [
          { group: "Contas", items: accountOptions },
          {
            group: "Cartões de crédito",
            items: creditCards.map((card) => ({ value: `card:${card.id}`, label: card.name }))
          }
        ]
      : accountOptions;
  const destinationOptions = accounts
    .filter((account) => `account:${account.id}` !== values.paymentSource)
    .map((account) => ({ value: account.id, label: account.name }));

  const installmentAmount = values.installmentTotal > 1 ? reaisToCents(values.amount) / values.installmentTotal : 0;

  const submit = async (shouldKeepOpen: boolean) => {
    const formErrors = getFormErrors(transactionFormSchema, values) as Record<string, string>;
    setErrors(formErrors);
    if (Object.keys(formErrors).length > 0) return;

    const source = parseSource(values.paymentSource);
    setIsSaving(true);

    if (editingTransaction) {
      await handleUpdateTransaction(editingTransaction.id, {
        amountCents: reaisToCents(values.amount),
        description: values.description.trim(),
        date: values.date,
        categoryId: isTransfer ? undefined : values.categoryId,
        accountId: source.accountId ?? null,
        creditCardId: isTransfer ? undefined : (source.creditCardId ?? null),
        destinationAccountId: isTransfer ? values.destinationAccountId : undefined,
        isPaid: source.creditCardId || isTransfer ? undefined : values.isPaid,
        notes: values.notes?.trim() || null
      });
      setIsSaving(false);
      return;
    }

    const isCreated = await handleCreateTransaction({
      type: values.type,
      amountCents: reaisToCents(values.amount),
      description: values.description.trim(),
      date: values.date,
      categoryId: isTransfer ? undefined : values.categoryId,
      accountId: source.accountId,
      creditCardId: source.creditCardId,
      destinationAccountId: isTransfer ? values.destinationAccountId : undefined,
      isPaid: source.creditCardId || isTransfer ? true : values.isPaid,
      installmentTotal: isTransfer || isRecurring ? 1 : values.installmentTotal,
      isRecurring,
      notes: values.notes?.trim() || undefined
    });
    setIsSaving(false);

    // "Salvar e lançar outra" reabre o formulário mantendo tipo, conta e data.
    if (isCreated && shouldKeepOpen) {
      openTransactionForm(values.type, undefined, { paymentSource: values.paymentSource, date: values.date });
    }
  };

  const handleRemove = async (scope: RemoveTransactionScope) => {
    if (!editingTransaction) return;
    setIsSaving(true);
    await handleRemoveTransaction(editingTransaction, scope);
    setIsSaving(false);
  };

  const hasInstallments = Boolean(editingTransaction?.installmentGroupId);

  return (
    <Modal
      opened={transactionDraft !== null}
      onClose={() => !isSaving && closeTransactionForm()}
      title={
        isEditing ? `Editar ${typeLabels[values.type].toLowerCase()}` : `Nova ${typeLabels[values.type].toLowerCase()}`
      }
      description={
        editingTransaction?.installmentTotal
          ? `Parcela ${editingTransaction.installmentNumber} de ${editingTransaction.installmentTotal}. As outras parcelas não mudam.`
          : undefined
      }
    >
      <Stack gap="md">
        {!isEditing && (
          <SegmentedControl
            fullWidth
            value={values.type}
            onChange={(value) => handleTypeChange(value as CreatableTransactionType)}
            data={[
              { value: "expense", label: "Despesa" },
              { value: "income", label: "Receita" },
              { value: "transfer", label: "Transferência" }
            ]}
          />
        )}

        <MoneyInput
          label="Valor"
          data-autofocus
          styles={amountInputStyles}
          value={values.amount || undefined}
          error={errors.amount}
          onChange={(value) => updateValue("amount", value ?? 0)}
        />

        <TextInput
          label="Descrição"
          placeholder={
            values.type === "income" ? "Ex.: Salário" : isTransfer ? "Ex.: Guardar na poupança" : "Ex.: Mercado"
          }
          value={values.description}
          error={errors.description}
          maxLength={120}
          onChange={(event) => updateValue("description", event.currentTarget.value)}
        />

        {!isTransfer && (
          <Select
            label="Categoria"
            placeholder="Escolha"
            searchable
            data={categoryOptions}
            value={values.categoryId ?? null}
            error={errors.categoryId}
            nothingFoundMessage="Nenhuma categoria"
            onChange={(value) => updateValue("categoryId", value ?? undefined)}
          />
        )}

        <SimpleGrid cols={{ base: 1, sm: isTransfer ? 2 : 1 }} spacing="md">
          <Select
            label={isTransfer ? "De" : values.type === "income" ? "Recebido em" : "Pago com"}
            placeholder={accounts.length === 0 ? "Cadastre uma conta primeiro" : "Escolha"}
            data={sourceOptions}
            value={values.paymentSource ?? null}
            error={errors.paymentSource}
            allowDeselect={false}
            onChange={(value) => updateValue("paymentSource", value ?? undefined)}
          />
          {isTransfer && (
            <Select
              label="Para"
              placeholder="Escolha"
              data={destinationOptions}
              value={values.destinationAccountId ?? null}
              error={errors.destinationAccountId}
              allowDeselect={false}
              onChange={(value) => updateValue("destinationAccountId", value ?? undefined)}
            />
          )}
        </SimpleGrid>

        <Stack gap={6}>
          <TextInput
            label="Data"
            type="date"
            value={values.date}
            error={errors.date}
            onChange={(event) => updateValue("date", event.currentTarget.value)}
          />
          <Group gap="xs">
            <Button
              size="sm"
              variant={values.date === todayKey ? "secondary" : "ghost"}
              onClick={() => updateValue("date", todayKey)}
            >
              Hoje
            </Button>
            <Button
              size="sm"
              variant={values.date === addDaysToDateString(todayKey, -1) ? "secondary" : "ghost"}
              onClick={() => updateValue("date", addDaysToDateString(todayKey, -1))}
            >
              Ontem
            </Button>
          </Group>
        </Stack>

        {!isEditing && !isTransfer && (
          <Switch
            label="Repetir todo mês"
            description={
              isRecurring
                ? `Conta fixa: lança sozinha todo dia ${Number(values.date.slice(8, 10)) || "-"}`
                : "Para aluguel, assinaturas, salário"
            }
            checked={isRecurring}
            onChange={(event) => updateValue("isRecurring", event.currentTarget.checked)}
          />
        )}

        {editingRecurrence && (
          <Group justify="space-between" gap="sm" wrap="nowrap">
            <Text size="xs" c={tokens.textMuted}>
              Conta fixa. Mudanças aqui valem só para este mês.
            </Text>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                closeTransactionForm();
                openRecurrenceForm(editingRecurrence);
              }}
            >
              Editar conta fixa
            </Button>
          </Group>
        )}

        {!isEditing && values.type === "expense" && !isRecurring && (
          <Stack gap={4}>
            <NumberInput
              label="Parcelas"
              min={1}
              max={72}
              allowDecimal={false}
              value={values.installmentTotal}
              error={errors.installmentTotal}
              onChange={(value) => updateValue("installmentTotal", typeof value === "number" ? value : 1)}
            />
            {installmentAmount > 0 && (
              <Text size="xs" c={tokens.textMuted} style={installmentHintStyle}>
                {values.installmentTotal}x de {formatCurrency(Math.floor(installmentAmount))}
                {isCardSource ? ", uma em cada fatura" : ", uma por mês; a primeira segue o status abaixo"}
              </Text>
            )}
          </Stack>
        )}

        {!isCardSource && !isTransfer && (
          <Switch
            label={values.type === "income" ? "Já recebi" : "Já paguei"}
            description={values.isPaid ? undefined : "Fica em contas a pagar até você marcar"}
            checked={values.isPaid}
            onChange={(event) => updateValue("isPaid", event.currentTarget.checked)}
          />
        )}

        <Textarea
          label="Observações"
          autosize
          minRows={1}
          maxLength={500}
          value={values.notes}
          onChange={(event) => updateValue("notes", event.currentTarget.value)}
        />

        {editingTransaction && (
          <Text size="xs" c={tokens.textMuted}>
            Valor original: {money(editingTransaction.amountCents)}
          </Text>
        )}

        <Group justify="space-between" gap="sm">
          {editingTransaction ? (
            hasInstallments ? (
              <Menu position="top-start">
                <Menu.Target>
                  <Button variant="danger" size="sm" disabled={isSaving}>
                    Remover
                  </Button>
                </Menu.Target>
                <Menu.Dropdown>
                  <Menu.Item onClick={() => void handleRemove("this")}>Só esta parcela</Menu.Item>
                  <Menu.Item color="red" onClick={() => void handleRemove("following")}>
                    Esta e as próximas
                  </Menu.Item>
                </Menu.Dropdown>
              </Menu>
            ) : (
              <Button variant="danger" size="sm" disabled={isSaving} onClick={() => void handleRemove("this")}>
                Remover
              </Button>
            )
          ) : (
            <Button variant="ghost" size="sm" disabled={isSaving} onClick={() => void submit(true)}>
              Salvar e lançar outra
            </Button>
          )}
          <Group gap="sm">
            <Button variant="ghost" onClick={closeTransactionForm} disabled={isSaving}>
              Cancelar
            </Button>
            <Button onClick={() => void submit(false)} isLoading={isSaving}>
              Salvar
            </Button>
          </Group>
        </Group>
      </Stack>
    </Modal>
  );
};

export default TransactionFormModal;
