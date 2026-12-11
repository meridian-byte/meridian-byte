'use client';

import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Checkbox,
  Divider,
  Group,
  Select,
  Stack,
  Textarea,
  TextInput,
} from '@mantine/core';
import { hasLength, useForm } from '@mantine/form';
import { TaskGet } from '@atlas/types/models/task';
import { useCrudTaskLists } from '@atlas/hooks/crud/task-lists';
import {
  IconCalendarFilled,
  IconCategoryFilled,
  IconLabelImportantFilled,
  IconTextSize,
} from '@tabler/icons-react';
import { ICON_SIZE, ICON_STROKE_WIDTH } from '@repo/constants';
import { useAppshellActions, useBreakpointFlags, useUrlParams } from '@repo/hooks';
import { APP_SUBNAMES, DEFAULT_NAME, URL_PARAM_NAME } from '@atlas/constants/app';
import { useRouter } from 'next/navigation';
import { useCrudTasks } from '@atlas/hooks/crud/tasks';
import { Priority } from '@repo/types';
import { capitalizeWords } from '@repo/utils';
import { DateInput } from '@mantine/dates';
import dayjs from 'dayjs';

export default function Task({ initialValues }: { initialValues?: Partial<TaskGet> }) {
  const router = useRouter();

  const { searchParams } = useUrlParams();
  const taskList = searchParams.get(URL_PARAM_NAME.APP.TASK_LIST);

  const { ready, isDesktop } = useBreakpointFlags();
  const { aside, asideClose } = useAppshellActions();
  const [closeOnFinish, setCloseOnFinish] = useState(!isDesktop ? true : true);

  const { loading, error, addTask, editTask } = useCrudTasks();

  const { data } = useCrudTaskLists();

  const defaultValues = {
    id: initialValues?.id || '',
    title: initialValues?.title || '',
    description: initialValues?.description || '',
    dueDate: initialValues?.dueDate || '',
    complete: initialValues?.complete || false,
    priority: initialValues?.priority || 'NOT_URGENT_UNIMPORTANT',
    taskListId: initialValues?.taskListId || '',
  } as Partial<TaskGet>;

  const form = useForm({
    initialValues: defaultValues,

    validate: {
      title: hasLength({ min: 2, max: 128 }, true),
      description: hasLength({ max: 2048 }, true),
    },
  });

  const handleSubmit = async (v: typeof form.values) => {
    if (!ready) return;
    if (loading) return;
    if (error) return;

    if (!v.id) {
      await addTask(v);
    } else {
      await editTask({ id: v.id as string, updates: v });
    }

    form.reset();

    // handle routing to the appropriate task list
    if (!taskList || taskList != v.taskListId) {
      const resolvedTaskList = !v.taskListId ? DEFAULT_NAME.TASK_LIST.INBOX : v.taskListId;
      router.push(`${APP_SUBNAMES.STRIDE}?${URL_PARAM_NAME.APP.TASK_LIST}=${resolvedTaskList}`);
    }

    if (closeOnFinish) {
      asideClose();
    }
  };

  useEffect(() => {
    if (aside === undefined) return;
    if (loading) return;
    if (error) return;

    const needsAction = JSON.stringify(form.values) != JSON.stringify(defaultValues);
    if (needsAction) {
      form.setValues(defaultValues);
    }
  }, [initialValues]);

  useEffect(() => {
    if (aside === undefined) return;
    if (loading) return;
    if (error) return;
    if (!!aside) return;
    if (!ready) return;
    if (isDesktop) return;

    const needsAction = form.isTouched();

    if (needsAction) {
      if (form.values.id) {
        handleSubmit(form.values);
      }
    }
  }, [ready, aside]);

  if (!ready) {
    return null;
  }

  return (
    <form onSubmit={form.onSubmit(async (values) => await handleSubmit(values))} noValidate>
      <Stack gap={!isDesktop ? 0 : 'xs'} data-autofocus>
        <TextInput
          required
          aria-label="Title"
          placeholder="Title"
          leftSection={
            !isDesktop ? undefined : <IconTextSize size={ICON_SIZE} stroke={ICON_STROKE_WIDTH} />
          }
          variant={!isDesktop ? 'unstyled' : undefined}
          styles={
            isDesktop
              ? undefined
              : {
                  input: {
                    backgroundColor: 'transparent',
                    fontWeight: 500,
                    fontSize: 'var(--mantine-font-size-lg)',
                  },
                }
          }
          key={form.key('title')}
          {...form.getInputProps('title')}
        />

        <Textarea
          aria-label="Description"
          placeholder="Description"
          variant={!isDesktop ? 'unstyled' : undefined}
          styles={
            isDesktop
              ? undefined
              : {
                  input: {
                    backgroundColor: 'transparent',
                    fontWeight: 500,
                    fontSize: 'var(--mantine-font-size-md)',
                    color: 'var(--mantine-color-dark-2)',
                  },
                }
          }
          minRows={!isDesktop ? 1 : 3}
          maxRows={5}
          autosize
          key={form.key('description')}
          {...form.getInputProps('description')}
        />

        <Stack gap={'xs'} mt={{ base: 'xs', md: 0 }}>
          <Divider />

          <Select
            aria-label="Task List"
            placeholder="Task List"
            leftSection={<IconCategoryFilled size={ICON_SIZE} stroke={ICON_STROKE_WIDTH} />}
            limit={10}
            comboboxProps={{ withinPortal: false }}
            searchable
            nothingFoundMessage={
              <Box py={'xl'}>
                <span>No task list found.</span>
              </Box>
            }
            clearable
            clearSectionMode="clear"
            data={data.map((di) => {
              return { label: di.title, value: di.id };
            })}
            key={form.key('taskListId')}
            {...form.getInputProps('taskListId')}
          />

          <Select
            aria-label="Priority"
            placeholder="Priority"
            leftSection={<IconLabelImportantFilled size={ICON_SIZE} stroke={ICON_STROKE_WIDTH} />}
            limit={10}
            comboboxProps={{ withinPortal: false }}
            data={[
              {
                label: formatPriority(Priority.URGENT_IMPORTANT),
                value: Priority.URGENT_IMPORTANT,
              },
              {
                label: formatPriority(Priority.URGENT_UNIMPORTANT),
                value: Priority.URGENT_UNIMPORTANT,
              },
              {
                label: formatPriority(Priority.NOT_URGENT_IMPORTANT),
                value: Priority.NOT_URGENT_IMPORTANT,
              },
              {
                label: formatPriority(Priority.NOT_URGENT_UNIMPORTANT),
                value: Priority.NOT_URGENT_UNIMPORTANT,
              },
            ]}
            key={form.key('priority')}
            {...form.getInputProps('priority')}
          />

          <DateInput
            required
            aria-label="Due Date"
            placeholder="Due Date"
            leftSection={<IconCalendarFilled size={ICON_SIZE} stroke={ICON_STROKE_WIDTH} />}
            valueFormat="DD MMM YYYY"
            presets={
              !isDesktop
                ? undefined
                : [
                    { value: dayjs().format('YYYY-MM-DD'), label: 'Today' },
                    { value: dayjs().add(1, 'day').format('YYYY-MM-DD'), label: 'Tomorrow' },
                    { value: dayjs().add(1, 'week').format('YYYY-MM-DD'), label: 'Next week' },
                    { value: dayjs().add(1, 'month').format('YYYY-MM-DD'), label: 'Next month' },
                  ]
            }
            key={form.key('dueDate')}
            {...form.getInputProps('dueDate')}
          />

          {isDesktop && (
            <Checkbox
              mt={'md'}
              label="Close when done"
              checked={closeOnFinish}
              onChange={(event) => setCloseOnFinish(event.currentTarget.checked)}
            />
          )}

          {(!initialValues || isDesktop) && (
            <Group justify="flex-end">
              <Button type="submit" size="xs">
                {!initialValues ? 'Add' : 'Update'}
              </Button>
            </Group>
          )}
        </Stack>
      </Stack>
    </form>
  );
}

function formatPriority(v: Priority) {
  return capitalizeWords(v.replaceAll('_', ' '));
}
