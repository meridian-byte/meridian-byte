import React from 'react';
import { Center, Loader, Stack, Text } from '@mantine/core';
import { SECTION_SPACING } from '@repo/constants';

export default function Loading() {
  return (
    <Center py={SECTION_SPACING}>
      <Stack align="center">
        <Loader />

        <Text fz={'sm'} c={'dimmed'}>
          Fetching items.
        </Text>
      </Stack>
    </Center>
  );
}
