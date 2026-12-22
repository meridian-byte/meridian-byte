'use client';

import React, { startTransition } from 'react';
import {
  ActionIcon,
  MantineColorScheme,
  Stack,
  Tooltip,
  useMantineColorScheme,
} from '@mantine/core';
import { ColorScheme } from '@repo/types';
import { ICON_SIZE, ICON_STROKE_WIDTH, ICON_WRAPPER_SIZE } from '@repo/constants';
import {
  IconDeviceDesktop,
  IconDeviceDesktopFilled,
  IconMoon,
  IconMoonFilled,
  IconSun,
  IconSunFilled,
} from '@tabler/icons-react';
import { capitalizeWords } from '@repo/utils';
import { useBreakpointFlags } from '@repo/hooks';

export default function Theme() {
  const { ready, isDesktop } = useBreakpointFlags();

  const { colorScheme, setColorScheme } = useMantineColorScheme({
    keepTransitions: false,
  });

  const buttonProps = {
    icon:
      colorScheme == ColorScheme.LIGHT
        ? IconSunFilled
        : colorScheme == ColorScheme.DARK
          ? IconMoonFilled
          : IconDeviceDesktopFilled,
    label:
      colorScheme == ColorScheme.LIGHT
        ? ColorScheme.DARK
        : colorScheme == ColorScheme.DARK
          ? ColorScheme.AUTO
          : ColorScheme.LIGHT,
  };

  if (!ready) {
    // Must not render wrong layout before client knows viewport
    return null;
  }

  return (
    <Tooltip
      label={
        <Stack gap={0} component="span" ta={'center'}>
          <span>Current: {capitalizeWords(colorScheme)}</span>
          <span>Switch to {capitalizeWords(buttonProps.label)}</span>
        </Stack>
      }
    >
      <ActionIcon
        variant={'subtle'}
        size={isDesktop ? ICON_WRAPPER_SIZE : ICON_WRAPPER_SIZE * 1.25}
        color="gray"
        onClick={() => {
          startTransition(() => {
            setColorScheme(buttonProps.label as MantineColorScheme);
          });
        }}
      >
        <buttonProps.icon
          size={isDesktop ? ICON_SIZE : ICON_SIZE * 1.25}
          stroke={ICON_STROKE_WIDTH}
        />
      </ActionIcon>
    </Tooltip>
  );
}
