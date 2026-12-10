'use client';

import React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { APP_SUBNAMES, DEFAULT_NAME } from '@atlas/constants/app';
import {
  ActionIcon,
  Box,
  Center,
  Group,
  Loader,
  Stack,
  Text,
  ThemeIcon,
  Title,
  Tooltip,
} from '@mantine/core';
import {
  IconCalendarEventFilled,
  IconCalendarFilled,
  IconCircleFilled,
  IconInboxFilled,
  IconMoodEmpty,
  IconPlusFilled,
  IconX,
} from '@tabler/icons-react';
import { ICON_SIZE, ICON_STROKE_WIDTH, ICON_WRAPPER_SIZE, SECTION_SPACING } from '@repo/constants';
import { URL_PARAM_NAME } from '@atlas/constants/app';
import { useBreakpointFlags, useUrlParams } from '@repo/hooks';
import { useCrudTaskLists } from '@atlas/hooks/crud/task-lists';
import NavlinkMain from '@atlas/ui/navlink/main';
import ContextTaskList from '@atlas/ui/menu/context/task-list';
import { capitalizeWords } from '@repo/utils';

export default function Navbar() {
  const pathname = usePathname();

  return (
    <>
      <Box display={pathname.includes(APP_SUBNAMES.STRIDE) ? undefined : 'none'}>
        <PartialNavbarStride />
      </Box>
    </>
  );
}

const strideLinks = [
  {
    link: `/${APP_SUBNAMES.STRIDE}?${URL_PARAM_NAME.APP.TASK_LIST}=${DEFAULT_NAME.TASK_LIST.INBOX}`,
    label: capitalizeWords(DEFAULT_NAME.TASK_LIST.INBOX),
    icon: IconInboxFilled,
  },
  {
    link: `/${APP_SUBNAMES.STRIDE}?${URL_PARAM_NAME.APP.TASK_LIST}=${DEFAULT_NAME.TASK_LIST.TODAY}`,
    label: capitalizeWords(DEFAULT_NAME.TASK_LIST.TODAY),
    icon: IconCalendarFilled,
  },
  {
    link: `/${APP_SUBNAMES.STRIDE}?${URL_PARAM_NAME.APP.TASK_LIST}=${DEFAULT_NAME.TASK_LIST.UPCOMING}`,
    label: capitalizeWords(DEFAULT_NAME.TASK_LIST.UPCOMING),
    icon: IconCalendarEventFilled,
  },
];

function PartialNavbarStride() {
  const router = useRouter();
  const { searchParams } = useUrlParams();
  const pathname = usePathname();
  const { ready, isDesktop } = useBreakpointFlags();
  const { loading, error, data, addTaskList, deleteTaskList } = useCrudTaskLists();

  if (!ready) {
    return null;
  }

  const currentListId = searchParams.get(URL_PARAM_NAME.APP.TASK_LIST);

  return (
    <Stack>
      <div>
        {strideLinks.map((li) => (
          <NavlinkMain
            key={li.link}
            props={li}
            active={pathname != '/' && !!currentListId && li.link.includes(currentListId)}
          />
        ))}
      </div>

      <Group justify="space-between">
        <Group>
          <Title order={2} fz={'sm'}>
            Task Lists
          </Title>
        </Group>

        <Group justify="end" gap={'xs'}>
          <Tooltip label={'Add task list'}>
            <ActionIcon
              size={isDesktop ? ICON_WRAPPER_SIZE : ICON_WRAPPER_SIZE * 1.25}
              color="gray"
              variant="subtle"
              onClick={async () => await addTaskList()}
            >
              <IconPlusFilled
                size={isDesktop ? ICON_SIZE : ICON_SIZE * 1.25}
                stroke={ICON_STROKE_WIDTH}
              />
            </ActionIcon>
          </Tooltip>
        </Group>
      </Group>

      {loading ? (
        <Center py={SECTION_SPACING}>
          <Loader />
        </Center>
      ) : error ? (
        <Center py={SECTION_SPACING}>
          <Stack align="center">
            <ThemeIcon size={ICON_WRAPPER_SIZE} color="red" radius={999}>
              <IconX size={ICON_SIZE} stroke={ICON_STROKE_WIDTH} />
            </ThemeIcon>

            <Text fz={'sm'} c={'dimmed'}>
              An error has occurred
            </Text>
          </Stack>
        </Center>
      ) : !data.length ? (
        <Center py={SECTION_SPACING}>
          <Stack align="center">
            <ThemeIcon size={ICON_WRAPPER_SIZE} color="dark" radius={999}>
              <IconMoodEmpty size={ICON_SIZE} stroke={ICON_STROKE_WIDTH} />
            </ThemeIcon>

            <Text fz={'sm'} c={'dimmed'}>
              You don't have any task lists.
            </Text>
          </Stack>
        </Center>
      ) : (
        <div>
          {data.map((di) => (
            <div key={di.id}>
              <ContextTaskList
                item={di}
                actions={{ delete: async () => await deleteTaskList(di.id) }}
              >
                <Tooltip
                  label={di.title}
                  multiline
                  maw={220}
                  position="top-start"
                  arrowOffset={16}
                  offset={{ crossAxis: 40 }}
                >
                  <NavlinkMain
                    props={{
                      icon: IconCircleFilled,
                      label: di.title,
                      onClick: () => {
                        router.push(
                          `/${APP_SUBNAMES.STRIDE}?${URL_PARAM_NAME.APP.TASK_LIST}=${di.id}`,
                        );
                      },
                    }}
                    active={currentListId == di.id}
                  />
                </Tooltip>
              </ContextTaskList>
            </div>
          ))}
        </div>
      )}
    </Stack>
  );
}
