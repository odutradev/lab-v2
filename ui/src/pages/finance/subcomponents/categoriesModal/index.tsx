import { useState } from "react";
import { Group, SimpleGrid, Stack, Text, TextInput, UnstyledButton } from "@mantine/core";
import { TbArchive, TbPlus } from "react-icons/tb";

import Modal from "@components/modal";
import Button from "@components/button";
import ActionIcon from "@components/actionIcon";
import SegmentedControl from "@components/segmentedControl";
import { tokens } from "@styles/theme";
import { centsToReais, reaisToCents } from "@utils/functions/finance";

import useFinancePage from "../../hook";
import MoneyInput from "../moneyInput";
import ColorPicker from "../colorPicker";
import CategoryIcon from "../categoryIcon";
import { categoryIconKeys } from "../categoryIcon/icons";
import { iconButtonStyle, rowStyle, selectedIconButtonStyle } from "./styles";
import type { FinanceCategory, FinanceCategoryType } from "@actions/finance/types";

interface CategoryFormValues {
  name: string;
  color: string;
  icon: string;
  budget: number;
}

const emptyValues: CategoryFormValues = { name: "", color: "blue", icon: "other", budget: 0 };

export const CategoriesModal = () => {
  const { isCategoriesModalOpen, closeCategoriesModal, getCategoriesByType, handleSaveCategory, money } =
    useFinancePage();
  const [type, setType] = useState<FinanceCategoryType>("expense");
  const [editing, setEditing] = useState<FinanceCategory | "new" | null>(null);
  const [values, setValues] = useState<CategoryFormValues>(emptyValues);
  const [error, setError] = useState<string>();
  const [isSaving, setIsSaving] = useState(false);

  const categories = getCategoriesByType(type);
  const isExpense = type === "expense";

  const startEditing = (target: FinanceCategory | "new") => {
    setError(undefined);
    setEditing(target);
    setValues(
      target === "new"
        ? emptyValues
        : {
            name: target.name,
            color: target.color,
            icon: target.icon,
            budget: centsToReais(target.monthlyBudgetCents ?? 0)
          }
    );
  };

  const handleClose = () => {
    if (isSaving) return;
    setEditing(null);
    closeCategoriesModal();
  };

  const updateValue = <K extends keyof CategoryFormValues>(key: K, value: CategoryFormValues[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async () => {
    if (!values.name.trim()) {
      setError("Dê um nome");
      return;
    }
    const budgetCents = reaisToCents(values.budget);
    setIsSaving(true);
    const isSaved =
      editing === "new"
        ? await handleSaveCategory(null, {
            name: values.name.trim(),
            type,
            color: values.color,
            icon: values.icon,
            monthlyBudgetCents: isExpense && budgetCents > 0 ? budgetCents : undefined
          })
        : await handleSaveCategory(editing?.id ?? null, {
            name: values.name.trim(),
            color: values.color,
            icon: values.icon,
            monthlyBudgetCents: isExpense ? (budgetCents > 0 ? budgetCents : null) : undefined
          });
    setIsSaving(false);
    if (isSaved) setEditing(null);
  };

  const handleArchive = async () => {
    if (!editing || editing === "new") return;
    setIsSaving(true);
    const isSaved = await handleSaveCategory(editing.id, { isArchived: true, monthlyBudgetCents: null });
    setIsSaving(false);
    if (isSaved) setEditing(null);
  };

  return (
    <Modal
      opened={isCategoriesModalOpen}
      onClose={handleClose}
      title={editing ? (editing === "new" ? "Nova categoria" : "Editar categoria") : "Categorias e orçamento"}
      description={editing ? undefined : "Toque numa categoria para mudar nome, ícone e o limite de gasto por mês."}
    >
      {editing ? (
        <Stack gap="md">
          <TextInput
            label="Nome"
            data-autofocus
            value={values.name}
            error={error}
            maxLength={40}
            onChange={(event) => updateValue("name", event.currentTarget.value)}
          />
          {isExpense && (
            <MoneyInput
              label="Orçamento mensal"
              description="Deixe zero para não ter limite"
              value={values.budget || undefined}
              onChange={(value) => updateValue("budget", value ?? 0)}
            />
          )}
          <Stack gap={6}>
            <Text size="sm" fw={500} c={tokens.textPrimary}>
              Ícone
            </Text>
            <SimpleGrid cols={8} spacing={6} role="radiogroup" aria-label="Ícone">
              {categoryIconKeys.map((key) => (
                <UnstyledButton
                  key={key}
                  role="radio"
                  aria-checked={values.icon === key}
                  aria-label={key}
                  style={values.icon === key ? selectedIconButtonStyle : iconButtonStyle}
                  onClick={() => updateValue("icon", key)}
                >
                  <CategoryIcon icon={key} color={values.icon === key ? values.color : "gray"} size={30} />
                </UnstyledButton>
              ))}
            </SimpleGrid>
          </Stack>
          <ColorPicker label="Cor" value={values.color} onChange={(color) => updateValue("color", color)} />

          <Group justify="space-between" gap="sm">
            {editing !== "new" ? (
              <Button
                variant="danger"
                size="sm"
                leftIcon={<TbArchive size={16} />}
                disabled={isSaving}
                onClick={() => void handleArchive()}
              >
                Arquivar
              </Button>
            ) : (
              <span />
            )}
            <Group gap="sm">
              <Button variant="ghost" onClick={() => setEditing(null)} disabled={isSaving}>
                Voltar
              </Button>
              <Button onClick={() => void handleSubmit()} isLoading={isSaving}>
                Salvar
              </Button>
            </Group>
          </Group>
        </Stack>
      ) : (
        <Stack gap="sm">
          <Group justify="space-between" wrap="nowrap" gap="sm">
            <SegmentedControl
              value={type}
              onChange={(value) => setType(value as FinanceCategoryType)}
              data={[
                { value: "expense", label: "Despesas" },
                { value: "income", label: "Receitas" }
              ]}
            />
            <ActionIcon variant="subtle" aria-label="Nova categoria" onClick={() => startEditing("new")}>
              <TbPlus size={16} />
            </ActionIcon>
          </Group>

          <Stack gap={2}>
            {categories.map((category) => (
              <UnstyledButton
                key={category.id}
                style={rowStyle}
                aria-label={`Editar categoria ${category.name}`}
                onClick={() => startEditing(category)}
              >
                <Group justify="space-between" wrap="nowrap" gap="sm">
                  <Group gap="sm" wrap="nowrap" miw={0}>
                    <CategoryIcon icon={category.icon} color={category.color} size={28} />
                    <Text size="sm" c={tokens.textPrimary} truncate>
                      {category.name}
                    </Text>
                  </Group>
                  {isExpense && (
                    <Text size="xs" c={category.monthlyBudgetCents ? tokens.textSecondary : tokens.textMuted}>
                      {category.monthlyBudgetCents ? `${money(category.monthlyBudgetCents)}/mês` : "Sem limite"}
                    </Text>
                  )}
                </Group>
              </UnstyledButton>
            ))}
          </Stack>
        </Stack>
      )}
    </Modal>
  );
};

export default CategoriesModal;
