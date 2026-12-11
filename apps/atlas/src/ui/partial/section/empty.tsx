import React from 'react';
import { Center, Stack, Text, ThemeIcon } from '@mantine/core';
import { ICON_SIZE, ICON_STROKE_WIDTH, ICON_WRAPPER_SIZE, SECTION_SPACING } from '@repo/constants';
import { IconMoodEmpty } from '@tabler/icons-react';

export default function Empty() {
  return (
    <Center py={SECTION_SPACING}>
      <Stack align="center">
        <ThemeIcon size={ICON_WRAPPER_SIZE} color="dark" radius={999}>
          <IconMoodEmpty size={ICON_SIZE} stroke={ICON_STROKE_WIDTH} />
        </ThemeIcon>

        <Text fz={'sm'} c={'dimmed'}>
          You don't have any items.
        </Text>
      </Stack>
    </Center>
  );
}
