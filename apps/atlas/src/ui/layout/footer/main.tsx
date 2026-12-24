'use client';

import React from 'react';
import { ActionIcon, Divider, Group, Tooltip } from '@mantine/core';
import { ICON_SIZE, ICON_STROKE_WIDTH, ICON_WRAPPER_SIZE } from '@repo/constants';
import {
  IconCalendarFilled,
  IconCircleCheckFilled,
  IconCoinFilled,
  IconHomeFilled,
  IconNotesFilled,
} from '@tabler/icons-react';
import { usePathname, useRouter } from 'next/navigation';
import { useBreakpointFlags } from '@repo/hooks';
import { APP_SUBNAMES } from '@atlas/constants/app';
import { capitalizeWords } from '@repo/utils';
import { SHELL_VALUES } from '@atlas/constants/values';

export default function FooterMain() {
  const { ready, isDesktop } = useBreakpointFlags();

  const pathname = usePathname();
  const router = useRouter();

  if (!ready) {
    return null;
  }

  return (
    <Group
      mih={{
        base: SHELL_VALUES.FOOTER.HEIGHT.MOBILE - 1,
        md: SHELL_VALUES.FOOTER.HEIGHT.DESKTOP - 1,
      }}
      justify={isDesktop ? 'start' : 'space-between'}
      gap={isDesktop ? 0 : undefined}
      px={{ base: 'xs', md: 0 }}
      wrap="nowrap"
    >
      <Tooltip label={'Home'}>
        <ActionIcon
          size={isDesktop ? ICON_WRAPPER_SIZE : ICON_WRAPPER_SIZE * 1.5}
          variant={isDesktop ? 'subtle' : 'transparent'}
          color={'gray'}
          c={pathname == '/' ? 'pri' : undefined}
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

      <Divider orientation="vertical" h={ICON_SIZE} my={'auto'} visibleFrom="md" mx={5} />

      {appLinks.map((li) => {
        const active = pathname.includes(li.link);

        return (
          <Tooltip key={li.link} label={li.label}>
            <ActionIcon
              size={isDesktop ? ICON_WRAPPER_SIZE : ICON_WRAPPER_SIZE * 1.5}
              variant={isDesktop ? 'subtle' : 'transparent'}
              color={'gray'}
              c={active ? 'pri' : undefined}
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

      {/* <Tooltip label={'More'}>
        <ActionIcon
          size={isDesktop ? ICON_WRAPPER_SIZE : ICON_WRAPPER_SIZE * 1.5}
          variant={isDesktop ? 'subtle' : 'transparent'}
          color={'gray'}
        >
          <IconDots size={isDesktop ? ICON_SIZE : ICON_SIZE * 1.5} stroke={ICON_STROKE_WIDTH} />
        </ActionIcon>
      </Tooltip> */}
    </Group>
  );
}

const appLinks = [
  {
    link: `/${APP_SUBNAMES.STRIDE}`,
    label: capitalizeWords(APP_SUBNAMES.STRIDE),
    icon: IconCircleCheckFilled,
  },
  {
    link: `/${APP_SUBNAMES.JOT}`,
    label: capitalizeWords(APP_SUBNAMES.JOT),
    icon: IconNotesFilled,
  },
  {
    link: `/${APP_SUBNAMES.PAVE}`,
    label: capitalizeWords(APP_SUBNAMES.PAVE),
    icon: IconCalendarFilled,
  },
  {
    link: `/${APP_SUBNAMES.TALLY}`,
    label: capitalizeWords(APP_SUBNAMES.TALLY),
    icon: IconCoinFilled,
  },
];
