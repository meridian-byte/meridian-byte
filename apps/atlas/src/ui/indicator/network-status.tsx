'use client';

import { ICON_SIZE, ICON_STROKE_WIDTH, ICON_WRAPPER_SIZE } from '@repo/constants';
import { ThemeIcon, Tooltip } from '@mantine/core';
import { IconWifi, IconWifiOff } from '@tabler/icons-react';
import { SHELL_VALUES } from '@atlas/constants/values';
import { useBreakpointFlags } from '@repo/hooks';
import { useStoreNetwork } from '@repo/store';

export default function NetworkStatus() {
  const { ready, isDesktop } = useBreakpointFlags();
  const network = useStoreNetwork((state) => state.network);

  if (!ready) {
    // Must not render wrong layout before client knows viewport
    return null;
  }

  if (network === undefined) {
    return null;
  }

  const isOnline = network.online;

  return (
    <Tooltip label={!isOnline ? 'Back online' : 'Working Offline'}>
      <ThemeIcon
        size={!isDesktop ? ICON_WRAPPER_SIZE * 1.25 : sharedHeight}
        variant="light"
        color={!isOnline ? 'yellow' : 'green'}
        display={!isOnline ? undefined : 'none'}
      >
        {!isOnline ? (
          <IconWifiOff
            size={!isDesktop ? ICON_SIZE * 1.25 : sharedHeight - 8}
            stroke={ICON_STROKE_WIDTH}
          />
        ) : (
          <IconWifi
            size={!isDesktop ? ICON_SIZE * 1.25 : sharedHeight - 8}
            stroke={ICON_STROKE_WIDTH}
          />
        )}
      </ThemeIcon>
    </Tooltip>
  );
}

const sharedHeight = SHELL_VALUES.FOOTER.HEIGHT.DESKTOP - 10;
