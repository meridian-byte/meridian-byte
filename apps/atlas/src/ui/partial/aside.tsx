'use client';

import React, { useEffect } from 'react';
import { Box, Center } from '@mantine/core';
import { useAppshellActions, useUrlParams } from '@repo/hooks';
import FormTask from '@atlas/ui/form/task';
import { SECTION_SPACING } from '@repo/constants';
import { SpinnerApp } from '@repo/ui';
import { extractUuidFromParam } from '@repo/utils';
import { useCrudTasks } from '@atlas/hooks/crud/tasks';
import PartialLoading from './section/loading';
import PartialError from './section/error';
import { URL_PARAM_NAME } from '@atlas/constants/app';

export default function Aside() {
  const { aside, asideClose } = useAppshellActions();

  const itemId = extractUuidFromParam(aside || '');
  const { loading, error, data } = useCrudTasks();
  const task = data.find((ti) => ti.id == itemId);

  const { searchParams } = useUrlParams();
  const taskList = searchParams.get(URL_PARAM_NAME.APP.TASK_LIST);

  useEffect(() => {
    if (!!aside) asideClose();
  }, [taskList]);

  if (aside === undefined) {
    return (
      <Center py={SECTION_SPACING}>
        <SpinnerApp />
      </Center>
    );
  }

  return (
    <>
      {aside.includes('task') && (
        <Box h={'100%'}>
          {loading ? (
            <PartialLoading />
          ) : error ? (
            <PartialError />
          ) : (
            <div>{!task ? <FormTask /> : <FormTask initialValues={task} />}</div>
          )}
        </Box>
      )}
    </>
  );
}
