'use client';

import React from 'react';
import { IconChevronRight, IconDots, IconMenu2 } from '@tabler/icons-react';
import { ActionIcon, Box, Skeleton, Tooltip } from '@mantine/core';
import { ICON_SIZE, ICON_STROKE_WIDTH, ICON_WRAPPER_SIZE } from '@repo/constants';
import { useAppshellActions, useBreakpointFlags } from '@repo/hooks';
import { usePathname } from 'next/navigation';

export default function Aside({ options }: { options?: { hideWhenOpen?: boolean } }) {
  const pathname = usePathname();

  const { ready, isDesktop } = useBreakpointFlags();

  const { aside, asideOpen, asideClose } = useAppshellActions();

  if (!ready) {
    // Must not render wrong layout before client knows viewport
    return null;
  }

  if (aside === undefined) {
    return (
      <Skeleton
        w={isDesktop ? ICON_WRAPPER_SIZE : ICON_WRAPPER_SIZE * 1.25}
        h={isDesktop ? ICON_WRAPPER_SIZE : ICON_WRAPPER_SIZE * 1.25}
      />
    );
  }

  const handleAsideToogle = () => {
    if (aside) {
      asideClose();
    } else {
      // asideOpen('1');
      // add logic to set aside value
    }
  };

  const states = {
    iconRight: !isDesktop ? IconDots : !aside ? IconMenu2 : IconChevronRight,
  };

  const label = `${aside ? 'Collapse' : 'Expand'} sidebar`;

  const routesToShow = ['/jot'];

  return (
    <Box
      display={
        !routesToShow.some((ri) => pathname.includes(ri)) && !aside
          ? 'none'
          : !options?.hideWhenOpen
            ? undefined
            : aside
              ? 'none'
              : undefined
      }
    >
      <Tooltip label={label}>
        <ActionIcon
          color="gray"
          variant={'subtle'}
          aria-label={label}
          size={isDesktop ? ICON_WRAPPER_SIZE : ICON_WRAPPER_SIZE * 1.25}
          onClick={handleAsideToogle}
        >
          <states.iconRight
            size={isDesktop ? ICON_SIZE : ICON_SIZE * 1.25}
            stroke={ICON_STROKE_WIDTH}
          />
        </ActionIcon>
      </Tooltip>
    </Box>
  );
}
