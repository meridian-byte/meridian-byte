'use client';

import React from 'react';
import { Box, Center } from '@mantine/core';
import { useAppshellActions } from '@repo/hooks';
import FormTask from '@atlas/ui/form/task';
import { SECTION_SPACING } from '@repo/constants';
import { SpinnerApp } from '@repo/ui';
import { extractUuidFromParam } from '@repo/utils';
import { useCrudTasks } from '@atlas/hooks/crud/tasks';
import PartialLoading from './section/loading';
import PartialError from './section/error';

export default function Aside() {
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
