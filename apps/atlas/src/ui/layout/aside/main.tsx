'use client';

import React from 'react';
import ButtonAppshellAside from '@atlas/ui/button/appshell/aside';
import { Box, Divider, Flex, Group, ScrollArea, Stack } from '@mantine/core';
import { SHELL_VALUES } from '@atlas/constants/values';
import PartialAside from '@atlas/ui/partial/aside';

export default function AsideMain() {
  return (
    <Stack h="100%" mih={0} gap={0}>
      <Flex
        direction="row-reverse"
        align="center"
        justify="space-between"
        px={SHELL_VALUES.PADDING}
        mih={{
          base: SHELL_VALUES.HEADER.HEIGHT.MOBILE - 1,
          md: SHELL_VALUES.HEADER.HEIGHT.DESKTOP - 1,
        }}
      >
        <ButtonAppshellAside />
        <Group justify="end" gap={5} />
      </Flex>

      <Box px={SHELL_VALUES.PADDING}>
        <Divider />
      </Box>

      <ScrollArea
        style={{ flex: 1, minHeight: 0 }}
        styles={{
          viewport: { height: '100%' },
          content: {
            minHeight: '100%',
            display: 'flex',
            flexDirection: 'column',
          },
        }}
        scrollbars="y"
      >
        <Stack px={SHELL_VALUES.PADDING} style={{ flex: 1 }}>
          <PartialAside />
        </Stack>
      </ScrollArea>
    </Stack>
  );
}
