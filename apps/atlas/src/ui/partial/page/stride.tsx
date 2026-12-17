'use client';

import React from 'react';
import { DEFAULT_NAME, URL_PARAM_NAME } from '@atlas/constants/app';
import { useBreakpointFlags, useUrlParams } from '@repo/hooks';
import { Box, Divider, Group, Stack, ThemeIcon, Title } from '@mantine/core';
import { LayoutSection } from '@repo/ui';
import { useCrudTasks } from '@atlas/hooks/crud/tasks';
import CardTask from '@atlas/ui/card/task';
import { ICON_SIZE, ICON_STROKE_WIDTH, ICON_WRAPPER_SIZE, SECTION_SPACING } from '@repo/constants';
import PartialLoading from '../section/loading';
import PartialError from '../section/error';
import PartialEmpty from '../section/empty';
import { TaskGet } from '@atlas/types/models/task';
import { IconChevronDown, IconCircleCheckFilled } from '@tabler/icons-react';
import { groupArray, isOverdue, isToday, isWithinNext7Days, sortArray } from '@repo/utils';
import { useViewStride } from '@atlas/hooks/view';

export default function Sride() {
  const { searchParams } = useUrlParams();

  const taskList = searchParams.get(URL_PARAM_NAME.APP.TASK_LIST);

  const { data } = useCrudTasks();

  let resolvedTasks: TaskGet[] = [];

  switch (taskList) {
    case defaultLists[0]:
      const tasksInbox = data.filter((ti) => !ti.taskListId);
      resolvedTasks = tasksInbox;
      break;
    case defaultLists[1]:
      const tasksDueToday = data.filter((ti) => ti.dueDate && isToday(ti.dueDate));
      resolvedTasks = tasksDueToday;
      break;
    case defaultLists[2]:
      const tasksUpcoming = data.filter(
        (ti) => ti.dueDate && !isToday(ti.dueDate) && isWithinNext7Days(ti.dueDate),
      );
      resolvedTasks = tasksUpcoming;
      break;
    case defaultLists[3]:
      const tasksOverdue = data.filter((ti) => ti.dueDate && isOverdue(ti.dueDate));
      resolvedTasks = tasksOverdue;
      break;

    default:
      const tasksList = data.filter((ti) => ti.taskListId && ti.taskListId == taskList);
      resolvedTasks = tasksList;
      break;
  }

  return (
    <>
      <Box display={!taskList ? undefined : 'none'}>
        <PartialHome />
      </Box>

      <Box display={taskList ? undefined : 'none'}>
        <PartialTaskList tasks={resolvedTasks} />
      </Box>
    </>
  );
}

const defaultLists = [
  DEFAULT_NAME.TASK_LIST.INBOX,
  DEFAULT_NAME.TASK_LIST.TODAY,
  DEFAULT_NAME.TASK_LIST.UPCOMING,
  DEFAULT_NAME.TASK_LIST.OVERDUE,
];

function PartialHome() {
  return (
    <LayoutSection containerized={'sm'} padded>
      <div>stride home</div>
    </LayoutSection>
  );
}

function PartialTaskList({ tasks }: { tasks: Partial<TaskGet>[] }) {
  const { ready, isDesktop } = useBreakpointFlags();
  const { loading, error } = useCrudTasks();
  const { sortValue, groupValue } = useViewStride();

  if (!ready) {
    // Must not render wrong layout before client knows viewport
    return null;
  }

  const tasksComplete = tasks.filter((ti) => ti.complete);
  const tasksIncomplete = tasks.filter((ti) => !ti.complete);

  const sortGroupItems = (items: TaskGet[]): TaskGet[] => {
    if (!sortValue?.value || !sortValue?.order) {
      return items;
    }

    return sortArray(items, (i) => i[sortValue.value as keyof TaskGet], sortValue.order);
  };

  const groupedTasksComplete = (
    !groupValue
      ? [{ title: '', items: tasksComplete }]
      : groupArray(tasksComplete, (i) => i[groupValue as keyof TaskGet], {
          ungroupedTitle: 'Ungrouped',
        })
  ).map((group) => ({
    ...group,
    items: sortGroupItems(group.items as TaskGet[]),
  }));

  const groupedTasksIncomplete = (
    !groupValue
      ? [{ title: '', items: tasksIncomplete }]
      : groupArray(tasksIncomplete, (i) => i[groupValue as keyof TaskGet], {
          ungroupedTitle: 'Ungrouped',
        })
  ).map((group) => ({
    ...group,
    items: sortGroupItems(group.items as TaskGet[]),
  }));

  return (
    <LayoutSection containerized={false}>
      <Stack gap={SECTION_SPACING}>
        <Stack>
          <PartialTaskAdd />

          <div>
            {loading ? (
              <PartialLoading />
            ) : error ? (
              <PartialError />
            ) : !tasksIncomplete.length ? (
              <PartialEmpty />
            ) : (
              groupedTasksIncomplete.map((gi, i) => (
                <Stack key={gi.title || 'no-group'} gap={'xs'} mt={i > 0 ? 'md' : undefined}>
                  <Group gap={'xs'} display={gi.title ? undefined : 'none'}>
                    <ThemeIcon
                      color="gray"
                      variant={'transparent'}
                      size={isDesktop ? ICON_WRAPPER_SIZE : ICON_WRAPPER_SIZE * 1.25}
                    >
                      <IconChevronDown
                        size={isDesktop ? ICON_SIZE : ICON_SIZE * 1.25}
                        stroke={ICON_STROKE_WIDTH}
                      />
                    </ThemeIcon>

                    <Title order={3} fz={'sm'}>
                      {gi.title}
                    </Title>
                  </Group>

                  <Box pl={!groupValue ? 0 : 'xs'}>
                    {gi.items.map((ti, i) => (
                      <div key={ti.id}>
                        {i > 0 && (
                          <Box px={'xs'}>
                            <Divider />
                          </Box>
                        )}
                        <CardTask item={ti} />
                      </div>
                    ))}
                  </Box>
                </Stack>
              ))
            )}
          </div>
        </Stack>

        <Stack display={!tasksComplete.length ? 'none' : undefined}>
          <Group gap={'xs'} wrap="nowrap">
            <ThemeIcon
              color="gray"
              variant={'subtle'}
              size={isDesktop ? ICON_WRAPPER_SIZE : ICON_WRAPPER_SIZE * 1.25}
            >
              <IconCircleCheckFilled
                size={isDesktop ? ICON_SIZE : ICON_SIZE * 1.25}
                stroke={ICON_STROKE_WIDTH}
              />
            </ThemeIcon>

            <Title order={2} fz={'lg'}>
              {'Complete'}
            </Title>
          </Group>

          <div>
            {loading ? (
              <PartialLoading />
            ) : error ? (
              <PartialError />
            ) : (
              groupedTasksComplete.map((gi, i) => (
                <Stack key={gi.title || 'no-group'} mt={i > 0 ? 'md' : undefined}>
                  <Group gap={'xs'} display={gi.title ? undefined : 'none'}>
                    <ThemeIcon
                      color="gray"
                      variant={'transparent'}
                      size={isDesktop ? ICON_WRAPPER_SIZE : ICON_WRAPPER_SIZE * 1.25}
                    >
                      <IconChevronDown
                        size={isDesktop ? ICON_SIZE : ICON_SIZE * 1.25}
                        stroke={ICON_STROKE_WIDTH}
                      />
                    </ThemeIcon>

                    <Title order={3} fz={'sm'}>
                      {gi.title}
                    </Title>
                  </Group>

                  <Box pl={!groupValue ? 0 : 'xs'}>
                    {gi.items.map((ti, i) => (
                      <div key={ti.id}>
                        {i > 0 && (
                          <Box px={'xs'}>
                            <Divider />
                          </Box>
                        )}
                        <CardTask item={ti} />
                      </div>
                    ))}
                  </Box>
                </Stack>
              ))
            )}
          </div>
        </Stack>
      </Stack>
    </LayoutSection>
  );
}

function PartialTaskAdd() {
  // const { aside } = useAppshellActions();

  return (
    <Box
    // opacity={aside == DEFAULT_NAME.ASIDE.NEW.TASK ? 0 : 1}
    >
      <CardTask />
    </Box>
  );
}
