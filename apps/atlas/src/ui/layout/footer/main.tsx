'use client';

import React from 'react';
import { ActionIcon, Divider, Group, Tooltip } from '@mantine/core';
import { ICON_SIZE, ICON_STROKE_WIDTH, ICON_WRAPPER_SIZE } from '@repo/constants';
import {
  IconCalendarFilled,
  IconCircleCheckFilled,
  IconDots,
  IconFileFilled,
  IconHomeFilled,
} from '@tabler/icons-react';
import { usePathname, useRouter } from 'next/navigation';
import { useBreakpointFlags } from '@repo/hooks';

export default function FooterMain() {
  const { ready, isDesktop } = useBreakpointFlags();

  const pathname = usePathname();
  const router = useRouter();

  if (!ready) {
    return null;
  }

  return (
    <Group justify={isDesktop ? 'start' : 'center'} gap={isDesktop ? 5 : 'md'}>
      <Tooltip label={'Home'}>
        <ActionIcon
          size={isDesktop ? ICON_WRAPPER_SIZE : ICON_WRAPPER_SIZE * 1.5}
          variant={'light'}
          color={'gray'}
          onClick={() => {
            if (pathname != '/') {
              router.push('/');
            }
          }}
        >
          <IconHomeFilled
            size={isDesktop ? ICON_SIZE : ICON_SIZE * 1.5}
            stroke={ICON_STROKE_WIDTH}
          />
        </ActionIcon>
      </Tooltip>

      <Divider orientation="vertical" h={ICON_SIZE} my={'auto'} visibleFrom="xs" />

      {appLinks.map((li) => {
        const active = pathname.includes(li.link);

        return (
          <Tooltip key={li.link} label={li.label}>
            <ActionIcon
              size={isDesktop ? ICON_WRAPPER_SIZE : ICON_WRAPPER_SIZE * 1.5}
              variant={active ? 'filled' : 'light'}
              color={active ? 'pri' : 'gray'}
              onClick={() => {
                if (pathname != li.link) {
                  router.push(li.link);
                }
              }}
            >
              <li.icon size={isDesktop ? ICON_SIZE : ICON_SIZE * 1.5} stroke={ICON_STROKE_WIDTH} />
            </ActionIcon>
          </Tooltip>
        );
      })}

      <Tooltip label={'More'}>
        <ActionIcon
          size={isDesktop ? ICON_WRAPPER_SIZE : ICON_WRAPPER_SIZE * 1.5}
          variant={'light'}
          color={'gray'}
        >
          <IconDots size={isDesktop ? ICON_SIZE : ICON_SIZE * 1.5} stroke={ICON_STROKE_WIDTH} />
        </ActionIcon>
      </Tooltip>
    </Group>
  );
}

const appLinks = [
  {
    link: '/stride',
    label: 'Stride',
    icon: IconCircleCheckFilled,
  },
  {
    link: '/jot',
    label: 'Jot',
    icon: IconFileFilled,
  },
  {
    link: '/pave',
    label: 'Pave',
    icon: IconCalendarFilled,
  },
];
