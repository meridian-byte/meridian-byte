'use client';

import React from 'react';
import { DEFAULT_NAME, URL_PARAM_NAME } from '@atlas/constants/app';
import { useAppshellActions, useUrlParams } from '@repo/hooks';
import { Box, Stack, Title } from '@mantine/core';
import { capitalizeWords } from '@repo/utils';
import { LayoutSection } from '@repo/ui';
import { useCrudTasks } from '@atlas/hooks/crud/tasks';
import CardTask from '@atlas/ui/card/task';
import { SECTION_SPACING } from '@repo/constants';
import PartialLoading from '../section/loading';
import PartialError from '../section/error';
import PartialEmpty from '../section/empty';
import { TaskGet } from '@atlas/types/models/task';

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

    default:
      break;
  }

  return (
    <>
      <Box display={!taskList ? undefined : 'none'}>
        <PartialHome />
      </Box>

      <Box display={!taskList || defaultLists.includes(taskList) ? 'none' : undefined}>
        <PartialTaskList title={taskList || ''} tasks={[]} />
      </Box>

      <Box display={taskList == defaultLists[0] ? undefined : 'none'}>
        <PartialTaskList title={capitalizeWords(defaultLists[0])} tasks={resolvedTasks} />
      </Box>

      <Box display={taskList == defaultLists[1] ? undefined : 'none'}>
        <PartialTaskList title={capitalizeWords(defaultLists[1])} tasks={[]} />
      </Box>

      <Box display={taskList == defaultLists[2] ? undefined : 'none'}>
        <PartialTaskList title={capitalizeWords(defaultLists[2])} tasks={[]} />
      </Box>

      <Box display={taskList == defaultLists[3] ? undefined : 'none'}>
        <PartialTaskList title={capitalizeWords(defaultLists[3])} tasks={[]} />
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

function PartialTaskList({ title, tasks }: { title: string; tasks: Partial<TaskGet>[] }) {
  const { loading, error } = useCrudTasks();

  const tasksComplete = tasks.filter((ti) => ti.complete);
  const tasksIncomplete = tasks.filter((ti) => !ti.complete);

  return (
    <LayoutSection containerized={'sm'} padded>
      <Stack gap={SECTION_SPACING}>
        <Stack>
          <Title fz={'xl'}>{title}</Title>

          <div>
            {loading ? (
              <PartialLoading />
            ) : error ? (
              <PartialError />
            ) : !tasksIncomplete.length ? (
              <PartialEmpty />
            ) : (
              tasksIncomplete.map((ti) => (
                <div key={ti.id}>
                  <CardTask item={ti} />
                </div>
              ))
            )}
          </div>

          <PartialTaskAdd />
        </Stack>

        <Stack display={!tasksComplete.length ? 'none' : undefined}>
          <Title fz={'xl'}>{'Complete'}</Title>

          <div>
            {loading ? (
              <PartialLoading />
            ) : error ? (
              <PartialError />
            ) : (
              tasksComplete.map((ti) => (
                <div key={ti.id}>
                  <CardTask item={ti} />
                </div>
              ))
            )}
          </div>
        </Stack>
      </Stack>
    </LayoutSection>
  );
}

function PartialTaskAdd() {
  const { aside } = useAppshellActions();

  return (
    <Box opacity={aside == DEFAULT_NAME.ASIDE.NEW.TASK ? 0 : 1}>
      <CardTask />
    </Box>
  );
}
