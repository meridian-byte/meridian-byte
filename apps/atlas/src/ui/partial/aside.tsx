'use client';

import React from 'react';
import { Box, Center, Stack, Title } from '@mantine/core';
import { useAppshellActions } from '@repo/hooks';
import FormTask from '@atlas/ui/form/task';
import { SECTION_SPACING } from '@repo/constants';
import { SpinnerApp } from '@repo/ui';
import { extractUuidFromParam } from '@repo/utils';
import { useCrudTasks } from '@atlas/hooks/crud/tasks';
import PartialLoading from './section/loading';
import PartialError from './section/error';

export default function Aside() {
  // const { searchParams } = useUrlParams();
  // const taskList = searchParams.get(URL_PARAM_NAME.APP.TASK_LIST);
  const { aside } = useAppshellActions();

  const itemId = extractUuidFromParam(aside || '');
  const { loading, error, data } = useCrudTasks();
  const task = data.find((ti) => ti.id == itemId);

  if (aside === undefined) {
    return (
      <Center py={SECTION_SPACING}>
        <SpinnerApp />
      </Center>
    );
  }

  return (
    <>
      <Box display={aside.includes('task') ? undefined : 'none'}>
        <Stack>
          <Title order={2} fz={'md'} visibleFrom="md">
            {!task ? 'New Task' : 'Edit Task'}
          </Title>

          {loading ? (
            <PartialLoading />
          ) : error ? (
            <PartialError />
          ) : (
            <div>{!task ? <FormTask /> : <FormTask initialValues={task} />}</div>
          )}
        </Stack>
      </Box>
    </>
  );
}
