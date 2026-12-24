'use client';

import React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { APP_SUBNAMES } from '@atlas/constants/app';
import { ActionIcon, Box, Divider, Group, Stack, Title, Tooltip } from '@mantine/core';
import { IconCircleFilled, IconPlus } from '@tabler/icons-react';
import { ICON_SIZE, ICON_STROKE_WIDTH, ICON_WRAPPER_SIZE } from '@repo/constants';
import { URL_PARAM_NAME } from '@atlas/constants/app';
import { useBreakpointFlags, useUrlParams } from '@repo/hooks';
import { useCrudTaskLists } from '@atlas/hooks/crud/task-lists';
import NavlinkMain from '@atlas/ui/navlink/main';
import ContextTaskList from '@atlas/ui/menu/context/task-list';
import PartialLoading from './loading';
import PartialError from './error';
import PartialEmpty from './empty';
import { strideLinks } from '@atlas/constants/links';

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

function PartialNavbarStride() {
  const router = useRouter();
  const { searchParams } = useUrlParams();
  const { ready, isDesktop } = useBreakpointFlags();
  const {
    loading,
    error,
    data,
    addTaskList,
    isAddingTaskList,
    deleteTaskList,
    isDeletingTaskList,
  } = useCrudTaskLists();

  if (!ready) {
    return null;
  }

  const currentListId = searchParams.get(URL_PARAM_NAME.APP.TASK_LIST);

  return (
    <div>
      <Stack
        gap={'xs'}
        bg={{
          base: 'var(--mantine-color-body)',
          // md: 'light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-9))',
        }}
        style={{ position: 'sticky', top: 0, zIndex: 1 }}
        pt={'xs'}
      >
        <div>
          {strideLinks.map((li, i) => (
            <NavlinkMain
              key={li.link}
              props={li}
              active={i == 0 ? !currentListId : !!currentListId && li.link.includes(currentListId)}
            />
          ))}
        </div>

        <Divider />
      </Stack>

      <Stack mt={'xs'}>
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
                loading={isAddingTaskList}
              >
                <IconPlus
                  size={isDesktop ? ICON_SIZE : ICON_SIZE * 1.25}
                  stroke={ICON_STROKE_WIDTH}
                />
              </ActionIcon>
            </Tooltip>
          </Group>
        </Group>

        {loading ? (
          <PartialLoading />
        ) : error ? (
          <PartialError />
        ) : !data.length ? (
          <PartialEmpty />
        ) : (
          <div>
            {data.map((di) => (
              <div key={di.id}>
                <ContextTaskList
                  item={di}
                  actions={{
                    delete: async () => await deleteTaskList(di.id),
                    deleting: isDeletingTaskList,
                  }}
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
    </div>
  );
}
