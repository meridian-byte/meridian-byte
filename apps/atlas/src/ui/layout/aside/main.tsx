'use client';

import React from 'react';
import ButtonAppshellAside from '@atlas/ui/button/appshell/aside';
import { Box, Divider, Flex, Group, Stack } from '@mantine/core';
import { SHELL_VALUES } from '@atlas/constants/values';
import PartialAside from '@atlas/ui/partial/aside';

export default function AsideMain() {
  return (
    <>
      <Flex
        direction={'row-reverse'}
        align={'center'}
        justify="space-between"
        px={SHELL_VALUES.PADDING}
        mih={{
          base: SHELL_VALUES.HEADER.HEIGHT.MOBILE - 1,
          md: SHELL_VALUES.HEADER.HEIGHT.DESKTOP - 1,
        }}
      >
        <div>
          <ButtonAppshellAside />
        </div>

        <Group justify="end" gap={5}></Group>
      </Flex>

      <Box px={SHELL_VALUES.PADDING}>
        <Divider />
      </Box>

      <Stack p={SHELL_VALUES.PADDING}>
        <PartialAside />
      </Stack>
    </>
  );
}
