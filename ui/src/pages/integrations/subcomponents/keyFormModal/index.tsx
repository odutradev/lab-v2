import { useState } from "react";
import { Checkbox, Group, Select, SimpleGrid, Stack, Text, TextInput } from "@mantine/core";

import Modal from "@components/modal";
import Button from "@components/button";
import SegmentedControl from "@components/segmentedControl";
import { tokens } from "@styles/theme";
import {
  mcpExpirationOptions,
  mcpModuleLabels,
  mcpModules,
  mcpScopeDescriptions,
  mcpScopeLabels
} from "@utils/functions/mcp";

import useIntegrationsPage from "../../hook";

import type { McpModule, McpScope } from "@actions/mcp/types";
import type { KeyFormTarget } from "@stores/mcp/types";

interface KeyFormValues {
  name: string;
  scope: McpScope;
  modules: McpModule[];
  expiration: string;
}

const emptyValues: KeyFormValues = { name: "", scope: "write", modules: mcpModules, expiration: "never" };

const buildInitialValues = (target: KeyFormTarget | null): KeyFormValues =>
  target?.mode === "edit"
    ? { name: target.key.name, scope: target.key.scope, modules: target.key.modules, expiration: "never" }
    : emptyValues;

const scopeOptions = (Object.keys(mcpScopeLabels) as McpScope[]).map((scope) => ({
  value: scope,
  label: mcpScopeLabels[scope]
}));

export const KeyFormModal = () => {
  const { keyFormTarget, closeKeyForm, handleCreateKey, handleUpdateKey, countToolsFor } = useIntegrationsPage();
  const [values, setValues] = useState<KeyFormValues>(() => buildInitialValues(keyFormTarget));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  const isEditing = keyFormTarget?.mode === "edit";

  const updateValue = <K extends keyof KeyFormValues>(key: K, value: KeyFormValues[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async () => {
    if (!keyFormTarget) return;
    const formErrors: Record<string, string> = {
      ...(!values.name.trim() && { name: "Dê um nome, como o cliente onde ela vai ser usada" }),
      ...(values.modules.length === 0 && { modules: "Escolha ao menos um módulo" })
    };
    setErrors(formErrors);
    if (Object.keys(formErrors).length > 0) return;

    const payload = { name: values.name.trim(), scope: values.scope, modules: values.modules };
    setIsSaving(true);
    if (keyFormTarget.mode === "edit") {
      await handleUpdateKey(keyFormTarget.key.id, payload);
    } else {
      await handleCreateKey({
        ...payload,
        expiresInDays: values.expiration === "never" ? undefined : Number(values.expiration)
      });
    }
    setIsSaving(false);
  };

  return (
    <Modal
      opened={keyFormTarget !== null}
      onClose={() => !isSaving && closeKeyForm()}
      title={isEditing ? "Editar chave" : "Nova chave de acesso"}
      description={
        isEditing
          ? "As mudanças valem na próxima chamada da IA."
          : "A chave completa aparece uma única vez, logo depois de gerar."
      }
    >
      <Stack gap="md">
        <TextInput
          label="Nome"
          placeholder="Claude Code no notebook"
          data-autofocus
          maxLength={60}
          value={values.name}
          error={errors.name}
          onChange={(event) => updateValue("name", event.currentTarget.value)}
        />
        <Stack gap={6}>
          <Text size="sm" fw={500} c={tokens.textPrimary}>
            Permissão
          </Text>
          <SegmentedControl
            fullWidth
            data={scopeOptions}
            value={values.scope}
            onChange={(value) => updateValue("scope", value as McpScope)}
          />
          <Text size="xs" c={tokens.textSecondary}>
            {mcpScopeDescriptions[values.scope]}
          </Text>
        </Stack>
        <Checkbox.Group
          label="Módulos"
          description={`${countToolsFor(values)} tools liberadas com esta combinação`}
          value={values.modules}
          error={errors.modules}
          onChange={(modules) => updateValue("modules", modules as McpModule[])}
        >
          <SimpleGrid cols={{ base: 1, xs: 2 }} spacing="xs" mt="xs">
            {mcpModules.map((module) => (
              <Checkbox key={module} value={module} label={mcpModuleLabels[module]} />
            ))}
          </SimpleGrid>
        </Checkbox.Group>
        {!isEditing && (
          <Select
            label="Validade"
            data={mcpExpirationOptions}
            value={values.expiration}
            allowDeselect={false}
            onChange={(value) => updateValue("expiration", value ?? "never")}
          />
        )}

        <Group justify="flex-end" gap="sm">
          <Button variant="ghost" onClick={closeKeyForm} disabled={isSaving}>
            Cancelar
          </Button>
          <Button onClick={() => void handleSubmit()} isLoading={isSaving}>
            {isEditing ? "Salvar" : "Gerar chave"}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
};

export default KeyFormModal;
