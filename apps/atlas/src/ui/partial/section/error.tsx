import React from 'react';
import { Center, Stack, Text, ThemeIcon } from '@mantine/core';
import { ICON_SIZE, ICON_STROKE_WIDTH, ICON_WRAPPER_SIZE, SECTION_SPACING } from '@repo/constants';
import { IconX } from '@tabler/icons-react';

export default function Error() {
  return (
    <Center py={SECTION_SPACING}>
      <Stack align="center">
        <ThemeIcon size={ICON_WRAPPER_SIZE} color="red" radius={999}>
          <IconX size={ICON_SIZE} stroke={ICON_STROKE_WIDTH} />
        </ThemeIcon>

        <Text fz={'sm'} c={'dimmed'}>
          An error has occurred.
        </Text>
      </Stack>
    </Center>
  );
}
