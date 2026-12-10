'use client';

import React from 'react';
import { Drawer, Center } from '@mantine/core';
import { SpinnerApp } from '@repo/ui';
import { SECTION_SPACING } from '@repo/constants';
import { useAppshellActions, useBreakpointFlags } from '@repo/hooks';

export default function Mobile({ children }: { children?: React.ReactNode }) {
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
      >
        {children || `Drawer content: ${aside}`}
      </Drawer>
    </>
  );
}
