'use client';

import React from 'react';
import { useFullscreenDocument } from '@mantine/hooks';
import { ActionIcon, Tooltip } from '@mantine/core';
import { IconArrowsMaximize, IconArrowsMinimize } from '@tabler/icons-react';
import { ICON_SIZE, ICON_STROKE_WIDTH, ICON_WRAPPER_SIZE } from '@repo/constants';
import { useBreakpointFlags } from '@repo/hooks';

export default function Fullscreen() {
  const { ready, isDesktop } = useBreakpointFlags();

  const { toggle, fullscreen } = useFullscreenDocument();

  const buttonProps = {
    icon: fullscreen ? IconArrowsMinimize : IconArrowsMaximize,
    label: `${fullscreen ? 'Exit' : 'Enter'} fullscreen mode`,
  };

  if (!ready) {
    // Must not render wrong layout before client knows viewport
    return null;
  }

  return (
    <Tooltip label={buttonProps.label}>
      <ActionIcon
        size={isDesktop ? ICON_WRAPPER_SIZE : ICON_WRAPPER_SIZE * 1.25}
        onClick={toggle}
        variant="subtle"
        color="gray"
      >
        <buttonProps.icon
          size={isDesktop ? ICON_SIZE : ICON_SIZE * 1.25}
          stroke={ICON_STROKE_WIDTH}
        />
      </ActionIcon>
    </Tooltip>
  );
}
