import { Box, Grid, Group, Skeleton, Stack } from "@mantine/core";

import { containerStyle } from "./styles";

export const IntegrationsSkeleton = () => {
  return (
    <Box style={containerStyle} aria-busy="true" aria-label="Carregando a integração com IA">
      <Stack gap="lg">
        <Group justify="space-between">
          <Skeleton height={32} width={220} radius="md" />
          <Skeleton height={36} width={140} radius="md" />
        </Group>
        <Skeleton height={140} radius="lg" />
        <Grid gap="lg">
          <Grid.Col span={{ base: 12, md: 7 }}>
            <Stack gap="lg">
              <Skeleton height={260} radius="lg" />
              <Skeleton height={320} radius="lg" />
            </Stack>
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 5 }}>
            <Skeleton height={480} radius="lg" />
          </Grid.Col>
        </Grid>
      </Stack>
    </Box>
  );
};

export default IntegrationsSkeleton;
