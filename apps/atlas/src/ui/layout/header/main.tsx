'use client';

import React from 'react';
import ButtonAppshellNavbar from '@atlas/ui/button/appshell/navbar';
import ButtonAppshellAside from '@atlas/ui/button/appshell/aside';
import { Divider, Group, ThemeIcon, Title } from '@mantine/core';
import { usePathname, useSearchParams } from 'next/navigation';
import { capitalizeWords, extractUuidFromParam } from '@repo/utils';
import { APP_SUBNAMES, URL_PARAM_NAME } from '@atlas/constants/app';
import { useBreakpointFlags } from '@repo/hooks';
import { ICON_SIZE, ICON_STROKE_WIDTH, ICON_WRAPPER_SIZE } from '@repo/constants';
import { IconCheckbox, IconCircleFilled } from '@tabler/icons-react';
import { useStoreAppshell } from '@repo/store';
import { strideLinks } from '@atlas/constants/links';
import { useCrudTaskLists } from '@atlas/hooks/crud/task-lists';
import { SHELL_VALUES } from '@atlas/constants/values';
import MenuSort from '@atlas/ui/menu/sort';
import MenuGroup from '@atlas/ui/menu/group';

export default function HeaderMain() {
  const { ready, isDesktop } = useBreakpointFlags();
  const navbar = useStoreAppshell((s) => s.appshell?.navbar);
  const { data } = useCrudTaskLists();

  const searchParams = useSearchParams();
  const pathname = usePathname();
  const firstSegment = getFirstSegment(pathname);

  if (!ready) {
    // Must not render wrong layout before client knows viewport
    return null;
  }

  let resolvedValues = {
    title: pathname == '/' ? 'Atlas' : capitalizeWords(firstSegment || ''),
    icon: IconCheckbox,
  };

  if (pathname == `/${APP_SUBNAMES.STRIDE}`) {
    const taskList = searchParams.get(URL_PARAM_NAME.APP.TASK_LIST);

    if (taskList) {
      // handle title
      const taskListId = extractUuidFromParam(taskList);
      if (!taskListId) {
        resolvedValues.title = capitalizeWords(taskList);
      } else {
        const taskListItem = data.find((li) => li.id == taskListId);
        if (taskListItem) resolvedValues.title = capitalizeWords(taskListItem.title);
      }

      // handle icon
      const taskListIcon = strideLinks.find((li) => li.link.includes(taskList))?.icon;
      if (!taskListIcon) {
        resolvedValues.icon = IconCircleFilled;
      } else {
        resolvedValues.icon = taskListIcon;
      }
    }
  }

  return (
    <>
      <Group
        wrap="nowrap"
        justify="space-between"
        mih={{
          base: SHELL_VALUES.HEADER.HEIGHT.MOBILE - 1,
          md: SHELL_VALUES.HEADER.HEIGHT.DESKTOP - 1,
        }}
      >
        <Group gap={'xs'} wrap="nowrap">
          <ButtonAppshellNavbar options={{ hideWhenOpen: true }} />

          <Group gap={'xs'} display={resolvedValues.title ? undefined : 'none'} wrap="nowrap">
            {isDesktop && (
              <ThemeIcon
                color="gray"
                variant={'subtle'}
                size={isDesktop ? ICON_WRAPPER_SIZE : ICON_WRAPPER_SIZE * 1.25}
                display={!navbar ? 'none' : undefined}
              >
                <resolvedValues.icon
                  size={isDesktop ? ICON_SIZE : ICON_SIZE * 1.25}
                  stroke={ICON_STROKE_WIDTH}
                />
              </ThemeIcon>
            )}

            <Title order={1} fz={{ base: 'md', md: 'lg' }} mt={2} lineClamp={1}>
              {resolvedValues.title}
            </Title>
          </Group>
        </Group>

        <Group justify="end" gap={5} wrap="nowrap">
          <ButtonAppshellAside options={{ hideWhenOpen: true }} />

          <PartialHeader />
        </Group>
      </Group>

      <Divider />
    </>
  );
}

function getFirstSegment(pathname: string | null | undefined): string | null {
  if (!pathname) return null;

  const [firstSegment] = pathname.split('/').filter(Boolean);
  return firstSegment ?? null;
}

function PartialHeader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const taskList = searchParams.get(URL_PARAM_NAME.APP.TASK_LIST);

  switch (pathname) {
    case `/${APP_SUBNAMES.STRIDE}`:
      if (!!taskList) {
        return (
          <>
            <MenuSort />
            <MenuGroup />
          </>
        );
      } else {
        return null;
      }

    default:
      break;
  }
}
