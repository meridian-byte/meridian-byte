'use client';

import React, { useEffect } from 'react';
import {
  ActionIcon,
  Box,
  Button,
  Checkbox,
  Divider,
  Group,
  Menu,
  MenuDropdown,
  MenuItem,
  MenuTarget,
  Select,
  Stack,
  Textarea,
  TextInput,
  Tooltip,
} from '@mantine/core';
import { hasLength, useForm } from '@mantine/form';
import { TaskGet } from '@atlas/types/models/task';
import { useCrudTaskLists } from '@atlas/hooks/crud/task-lists';
import {
  IconCalendarFilled,
  IconCategoryFilled,
  IconDots,
  IconFlagFilled,
  IconLabelImportantFilled,
  IconTextColor,
} from '@tabler/icons-react';
import { ICON_SIZE, ICON_STROKE_WIDTH, ICON_WRAPPER_SIZE } from '@repo/constants';
import { useAppshellActions, useBreakpointFlags, useUrlParams } from '@repo/hooks';
import { APP_SUBNAMES, DEFAULT_NAME, URL_PARAM_NAME } from '@atlas/constants/app';
import { useRouter } from 'next/navigation';
import { useCrudTasks } from '@atlas/hooks/crud/tasks';
import { Priority } from '@repo/types';
import { capitalizeWords, getPriorityDetails, isOverdue, isToday } from '@repo/utils';
import { DateInput } from '@mantine/dates';
import dayjs from 'dayjs';
import { useDebouncedCallback } from '@mantine/hooks';
import { SHELL_VALUES } from '@atlas/constants/values';

const getDefaultTaskList = (v: string | null) => {
  switch (v) {
    case DEFAULT_NAME.TASK_LIST.INBOX:
      return null;
    case DEFAULT_NAME.TASK_LIST.TODAY:
      return null;
    case DEFAULT_NAME.TASK_LIST.UPCOMING:
      return null;
    case DEFAULT_NAME.TASK_LIST.OVERDUE:
      return null;

    default:
      return v;
  }
};

const getDefaultDueDate = (v: string | null) => {
  switch (v) {
    case DEFAULT_NAME.TASK_LIST.TODAY:
      return dayjs().format('YYYY-MM-DD');
    case DEFAULT_NAME.TASK_LIST.UPCOMING:
      return dayjs().add(1, 'day').format('YYYY-MM-DD');
    case DEFAULT_NAME.TASK_LIST.OVERDUE:
      return dayjs().subtract(1, 'day').format('YYYY-MM-DD');

    default:
      return '';
  }
};

export default function Task({ initialValues }: { initialValues?: Partial<TaskGet> }) {
  const router = useRouter();

  const { searchParams } = useUrlParams();
  const taskList = searchParams.get(URL_PARAM_NAME.APP.TASK_LIST);

  const { ready, isDesktop } = useBreakpointFlags();
  const { aside, asideClose } = useAppshellActions();

  const { loading, error, addTask, isAddingTask, editTask, isEditingTask } = useCrudTasks();

  const { data } = useCrudTaskLists();

  const defaultValues = {
    id: initialValues?.id || '',
    title: initialValues?.title || '',
    description: initialValues?.description || '',
    dueDate: initialValues?.dueDate || getDefaultDueDate(taskList) || '',
    complete: initialValues?.complete || false,
    priority: initialValues?.priority || 'NONE',
    taskListId:
      initialValues?.taskListId || getDefaultTaskList(taskList) || DEFAULT_NAME.TASK_LIST.INBOX,
  } as Partial<TaskGet>;

  const form = useForm({
    initialValues: defaultValues,

    validate: {
      title: hasLength({ min: 2, max: 128 }, true),
      description: hasLength({ max: 2048 }, true),
    },
  });

  const handleSubmit = async (v: typeof form.values) => {
    if (isAddingTask || isEditingTask) return;
    if (!ready) return;
    if (loading) return;
    if (error) return;

    const resolvedValues = {
      ...v,
      // make sure not to pass actual default name to id property
      taskListId: v.taskListId == DEFAULT_NAME.TASK_LIST.INBOX ? '' : v.taskListId,
    };

    if (!v.id) {
      await addTask(resolvedValues);
    } else {
      await editTask({
        id: v.id as string,
        updates: resolvedValues,
      });
    }

    if (!initialValues?.id) {
      // reset after creating
      form.setValues({ ...defaultValues, taskListId: v.taskListId });
    }

    // handle routing to the appropriate task list if creating
    if (!initialValues?.id && (!taskList || taskList != v.taskListId)) {
      if (
        taskList == DEFAULT_NAME.TASK_LIST.TODAY ||
        taskList == DEFAULT_NAME.TASK_LIST.UPCOMING ||
        taskList == DEFAULT_NAME.TASK_LIST.OVERDUE
      )
        return;

      const resolvedTaskList = !v.taskListId ? DEFAULT_NAME.TASK_LIST.INBOX : v.taskListId;
      router.push(`${APP_SUBNAMES.STRIDE}?${URL_PARAM_NAME.APP.TASK_LIST}=${resolvedTaskList}`);
    }

    // close if adding new task on mobile
    if (!initialValues?.id && !isDesktop) {
      asideClose();
    }
  };

  const handleSubmitDebounced = useDebouncedCallback(async (vd: typeof form.values) => {
    if (!form.isValid()) {
      form.validate();
      return;
    }

    handleSubmit(vd);
  }, 500);

  useEffect(() => {
    if (aside === undefined) return;
    if (loading) return;
    if (error) return;

    const needsAction = JSON.stringify(form.values) != JSON.stringify(defaultValues);

    if (needsAction) {
      form.setValues(defaultValues);
      if (form.isTouched()) form.resetTouched();
      if (form.isDirty()) form.resetDirty();
    }
  }, [initialValues?.id, taskList]);

  useEffect(() => {
    if (loading) return;
    if (error) return;
    if (!ready) return;
    if (!form.values?.id) return;
    if (!form.isTouched()) return;

    handleSubmitDebounced(form.values);
  }, [ready, form.values]);

  if (!ready) {
    return null;
  }

  function MenuPriority() {
    const resolvedProps = {
      icon: IconLabelImportantFilled,
    };

    return (
      <Menu shadow="md" width={200} withinPortal={false}>
        <MenuTarget>
          <span>
            <ActionIcon
              size={isDesktop ? ICON_WRAPPER_SIZE : ICON_WRAPPER_SIZE * 1.25}
              color="gray"
              variant="subtle"
              c={
                !form.values.priority
                  ? undefined
                  : `${getPriorityDetails(form.values.priority as Priority).color}.6`
              }
            >
              <IconFlagFilled
                size={isDesktop ? ICON_SIZE : ICON_SIZE * 1.25}
                stroke={ICON_STROKE_WIDTH}
              />
            </ActionIcon>
          </span>
        </MenuTarget>

        <MenuDropdown>
          {taskPriorites.map((pi) => (
            <MenuItem
              key={pi.value}
              onClick={() => {
                form.setFieldValue('priority', pi.value);
              }}
              leftSection={
                <Box component="span" c={`${getPriorityDetails(pi.value).color}.6`}>
                  <resolvedProps.icon size={ICON_SIZE} />
                </Box>
              }
            >
              {formatPriority(pi.value)}
            </MenuItem>
          ))}
        </MenuDropdown>
      </Menu>
    );
  }

  const taskProps = {
    dateColor: !form.values?.dueDate
      ? undefined
      : isToday(form.values.dueDate)
        ? 'blue'
        : isOverdue(form.values.dueDate)
          ? 'red'
          : undefined,
  };

  return (
    <form
      onSubmit={form.onSubmit(async (values) => await handleSubmit(values))}
      noValidate
      data-autofocus
    >
      <Stack gap={'xs'} pb={SHELL_VALUES.PADDING}>
        <Box
          pt={SHELL_VALUES.PADDING}
          style={{
            position: 'sticky',
            top: 0,
            zIndex: 1,
            // backgroundColor: 'light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-9))',
          }}
        >
          <Group justify="space-between" wrap="nowrap">
            <Group gap={0} wrap="nowrap">
              <Tooltip label={`Mark ${form.values.complete ? 'in' : ''}complete`}>
                <Checkbox
                  size={!isDesktop ? 'sm' : 'xs'}
                  aria-label="Complete"
                  radius={'sm'}
                  styles={{
                    icon: {
                      strokeWidth: 4,
                      color: 'light-dark(var(--mantine-color-pri-4), var(--mantine-color-pri-6))',
                    },
                    input: {
                      backgroundColor: 'transparent',
                      borderColor: getPriorityDetails(form.values.priority as Priority).colorStyle,
                      borderWidth: 2,
                    },
                  }}
                  key={form.key('complete')}
                  {...form.getInputProps('complete')}
                />
              </Tooltip>

              <Divider orientation="vertical" h={ICON_SIZE} my={'auto'} ml={'xs'} mr={5} />

              <DateInput
                // size="xs"
                aria-label="Due Date"
                placeholder="Due Date"
                leftSection={
                  <Box c={!taskProps.dateColor ? undefined : `${taskProps.dateColor}.6`}>
                    <IconCalendarFilled
                      size={isDesktop ? ICON_SIZE : ICON_SIZE * 1.25}
                      stroke={ICON_STROKE_WIDTH}
                    />
                  </Box>
                }
                // variant="unstyled"
                styles={{
                  input: {
                    backgroundColor: 'transparent',
                    fontSize: isDesktop
                      ? 'var(--mantine-font-size-sm)'
                      : 'var(--mantine-font-size-md)',
                    color: !taskProps.dateColor
                      ? undefined
                      : `var(--mantine-color-${taskProps.dateColor}-6)`,
                  },
                }}
                valueFormat="DD MMM YYYY"
                presets={
                  !isDesktop
                    ? undefined
                    : [
                        { value: dayjs().format('YYYY-MM-DD'), label: 'Today' },
                        { value: dayjs().add(1, 'day').format('YYYY-MM-DD'), label: 'Tomorrow' },
                        { value: dayjs().add(1, 'week').format('YYYY-MM-DD'), label: 'Next week' },
                        {
                          value: dayjs().add(1, 'month').format('YYYY-MM-DD'),
                          label: 'Next month',
                        },
                        {
                          value: '',
                          label: 'Clear',
                        },
                      ]
                }
                key={form.key('dueDate')}
                {...form.getInputProps('dueDate')}
              />
            </Group>

            <MenuPriority />
          </Group>

          <div>
            <TextInput
              required
              aria-label="Title"
              placeholder="What would you like to do?"
              variant={'unstyled'}
              styles={{
                input: {
                  borderWidth: 0,
                  backgroundColor: 'transparent',
                  fontWeight: 'bold',
                  fontSize: 'var(--mantine-font-size-lg)',
                },
              }}
              key={form.key('title')}
              {...form.getInputProps('title')}
            />
          </div>

          <Group justify="space-between" mt={5} wrap="nowrap">
            <Group>
              <Select
                size="xs"
                aria-label="Task List"
                placeholder="Task List"
                leftSection={
                  <Box c={'var(--mantine-color-text)'}>
                    <IconCategoryFilled
                      size={isDesktop ? ICON_SIZE : ICON_SIZE * 1.25}
                      stroke={ICON_STROKE_WIDTH}
                    />
                  </Box>
                }
                rightSection={null}
                variant="unstyled"
                styles={{
                  section: {
                    width: (isDesktop ? ICON_SIZE : ICON_SIZE * 1.25) + 10,
                  },
                  input: {
                    // backgroundColor: 'transparent',
                    paddingLeft: (isDesktop ? ICON_SIZE : ICON_SIZE * 1.25) + 10,
                    paddingTop: isDesktop ? 0 : 18,
                    paddingBottom: isDesktop ? 0 : 18,
                    fontSize: isDesktop
                      ? 'var(--mantine-font-size-sm)'
                      : 'var(--mantine-font-size-md)',
                  },
                }}
                w={220}
                limit={20}
                // comboboxProps={{ withinPortal: false }}
                searchable
                nothingFoundMessage={
                  <Box py={'xl'}>
                    <span>No task list found.</span>
                  </Box>
                }
                // clearable
                // clearSectionMode="clear"
                data={[
                  {
                    label: capitalizeWords(DEFAULT_NAME.TASK_LIST.INBOX),
                    value: DEFAULT_NAME.TASK_LIST.INBOX,
                  },
                  ...data.map((di) => {
                    return { label: di.title, value: di.id };
                  }),
                ]}
                key={form.key('taskListId')}
                {...form.getInputProps('taskListId')}
              />
            </Group>

            <Group justify="end" gap={0} wrap="nowrap">
              <Tooltip label={'Text toolbar'}>
                <ActionIcon
                  size={isDesktop ? ICON_WRAPPER_SIZE : ICON_WRAPPER_SIZE * 1.25}
                  color="gray"
                  variant="subtle"
                >
                  <IconTextColor size={isDesktop ? ICON_SIZE : ICON_SIZE * 1.25} stroke={2} />
                </ActionIcon>
              </Tooltip>

              <Tooltip label={'More'}>
                <ActionIcon
                  size={isDesktop ? ICON_WRAPPER_SIZE : ICON_WRAPPER_SIZE * 1.25}
                  color="gray"
                  variant="subtle"
                >
                  <IconDots size={isDesktop ? ICON_SIZE : ICON_SIZE * 1.25} stroke={2} />
                </ActionIcon>
              </Tooltip>
            </Group>
          </Group>

          <Divider mt={'xs'} />
        </Box>

        <div>
          <Textarea
            aria-label="Description"
            placeholder="Write something about this task"
            variant={'unstyled'}
            styles={{
              input: {
                borderWidth: 0,
                backgroundColor: 'transparent',
                fontSize: 'var(--mantine-font-size-sm)',
                color: 'var(--mantine-color-dark-2)',
              },
            }}
            minRows={isDesktop ? 15 : 8}
            autosize
            key={form.key('description')}
            {...form.getInputProps('description')}
          />
        </div>

        {!form.values?.id && (
          <>
            <Divider />

            <Group justify="flex-end">
              <Button type="submit" size="xs">
                {!initialValues ? 'Add' : 'Update'}
              </Button>
            </Group>
          </>
        )}
      </Stack>
    </form>
  );
}

const taskPriorites = [
  {
    label: formatPriority(Priority.HIGH),
    value: Priority.HIGH,
  },
  {
    label: formatPriority(Priority.MEDIUM),
    value: Priority.MEDIUM,
  },
  {
    label: formatPriority(Priority.LOW),
    value: Priority.LOW,
  },
  {
    label: formatPriority(Priority.NONE),
    value: Priority.NONE,
  },
];

function formatPriority(v: Priority) {
  const label = getPriorityDetails(v).label;
  return label;
}
