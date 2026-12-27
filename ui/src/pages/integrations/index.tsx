import { useEffect } from "react";
import { Box, Grid, Stack } from "@mantine/core";

import PageHeader from "@components/pageHeader";

import ConnectionCard from "./subcomponents/connectionCard";
import KeysCard from "./subcomponents/keysCard";
import ActivityCard from "./subcomponents/activityCard";
import ToolsCard from "./subcomponents/toolsCard";
import KeyFormModal from "./subcomponents/keyFormModal";
import CreatedKeyModal from "./subcomponents/createdKeyModal";
import RevokeKeyModal from "./subcomponents/revokeKeyModal";
import IntegrationsSkeleton from "./skeleton";
import { containerStyle } from "./styles";
import useIntegrationsPage from "./hook";

export const IntegrationsPage = () => {
  const { isLoading, loadPage, keyFormTarget } = useIntegrationsPage();
  // Remonta o formulário a cada chave aberta, para começar com os valores dela.
  const keyFormId = keyFormTarget?.mode === "edit" ? keyFormTarget.key.id : (keyFormTarget?.mode ?? "closed");

  useEffect(() => {
    void loadPage();
  }, [loadPage]);

  if (isLoading) return <IntegrationsSkeleton />;

  return (
    <Box style={containerStyle}>
      <Stack gap="lg">
        <PageHeader
          title="Integração com IA"
          description="Conecte o Claude ao Lab por MCP e controle o que ele pode ver e fazer."
        />
        <ConnectionCard />
        <Grid gap="lg">
          <Grid.Col span={{ base: 12, md: 7 }}>
            <Stack gap="lg">
              <KeysCard />
              <ToolsCard />
            </Stack>
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 5 }}>
            <ActivityCard />
          </Grid.Col>
        </Grid>
      </Stack>
      <KeyFormModal key={keyFormId} />
      <CreatedKeyModal />
      <RevokeKeyModal />
    </Box>
  );
};

export default IntegrationsPage;
