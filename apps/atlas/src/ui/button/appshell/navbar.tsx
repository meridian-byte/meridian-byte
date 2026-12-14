'use client';

import React from 'react';
import { IconChevronLeft, IconMenu2 } from '@tabler/icons-react';
import { ActionIcon, Skeleton, Tooltip } from '@mantine/core';
import { ICON_SIZE, ICON_STROKE_WIDTH, ICON_WRAPPER_SIZE } from '@repo/constants';
import { useAppshellActions, useBreakpointFlags } from '@repo/hooks';

export default function Navbar({ options }: { options?: { hideWhenOpen?: boolean } }) {
  const { ready, isDesktop } = useBreakpointFlags();

  const { navbar, navbarToggle } = useAppshellActions();

  if (!ready) {
    // Must not render wrong layout before client knows viewport
    return null;
  }

  if (navbar === undefined) {
    return (
      <Skeleton
        w={isDesktop ? ICON_WRAPPER_SIZE : ICON_WRAPPER_SIZE * 1.25}
        h={isDesktop ? ICON_WRAPPER_SIZE : ICON_WRAPPER_SIZE * 1.25}
      />
    );
  }

  const states = {
    iconLeft: !navbar ? IconMenu2 : IconChevronLeft,
  };

  const label = `${navbar ? 'Collapse' : 'Expand'} bavbar`;

  return (
    <Tooltip
      label={label}
      display={!options?.hideWhenOpen ? undefined : navbar ? 'none' : undefined}
    >
      <ActionIcon
        color="gray"
        variant={'subtle'}
        aria-label={label}
        size={isDesktop ? ICON_WRAPPER_SIZE : ICON_WRAPPER_SIZE * 1.25}
        onClick={navbarToggle}
        display={!options?.hideWhenOpen ? undefined : navbar ? 'none' : undefined}
      >
        <states.iconLeft
          size={isDesktop ? ICON_SIZE : ICON_SIZE * 1.25}
          stroke={ICON_STROKE_WIDTH}
        />
      </ActionIcon>
    </Tooltip>
  );
}
