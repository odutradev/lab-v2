import { Box, Grid, Group, SimpleGrid, Skeleton, Stack } from "@mantine/core";

import { containerStyle } from "./styles";

export const FinanceSkeleton = () => {
  return (
    <Box style={containerStyle} aria-busy="true" aria-label="Carregando finanças">
      <Stack gap="lg">
        <Group justify="space-between">
          <Skeleton height={32} width={180} radius="md" />
          <Skeleton height={36} width={260} radius="md" />
        </Group>
        <SimpleGrid cols={{ base: 2, md: 4 }} spacing="md">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} height={84} radius="lg" />
          ))}
        </SimpleGrid>
        <Grid gap="lg">
          <Grid.Col span={{ base: 12, md: 7, lg: 8 }}>
            <Skeleton height={480} radius="lg" />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 5, lg: 4 }}>
            <Stack gap="lg">
              <Skeleton height={180} radius="lg" />
              <Skeleton height={180} radius="lg" />
            </Stack>
          </Grid.Col>
        </Grid>
      </Stack>
    </Box>
  );
};

export default FinanceSkeleton;
