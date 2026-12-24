'use client';

import React from 'react';
import { Drawer, Center } from '@mantine/core';
import { SpinnerApp } from '@repo/ui';
import { SECTION_SPACING } from '@repo/constants';
import { useAppshellActions, useBreakpointFlags } from '@repo/hooks';
import PartialAside from '../partial/aside';

export default function Mobile() {
  const { aside, asideClose } = useAppshellActions();

  const { ready, isDesktop } = useBreakpointFlags();

  if (isDesktop) {
    return null;
  }

  if (aside === undefined) {
    return (
      <Center py={SECTION_SPACING}>
        <SpinnerApp />
      </Center>
    );
  }

  if (!ready) {
    return (
      <Center py={SECTION_SPACING}>
        <SpinnerApp />
      </Center>
    );
  }

  return (
    <>
      <Drawer
        opened={!!aside}
        onClose={asideClose}
        position="bottom"
        transitionProps={{
          duration: 100,
          transition: 'slide-up',
        }}
        styles={{
          content: { borderRadius: 'var(--mantine-radius-lg)' },
          body: { paddingTop: 0 },
          // content: {
          //   backgroundColor: 'light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-9))',
          // },
        }}
      >
        <PartialAside />
      </Drawer>
    </>
  );
}
