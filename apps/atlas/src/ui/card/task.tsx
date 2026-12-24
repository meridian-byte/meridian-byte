'use client';

import React from 'react';
import { TaskGet } from '@atlas/types/models/task';
import { Card, Checkbox, Group, Text, ThemeIcon, Tooltip } from '@mantine/core';
import {
  IconArticle,
  IconBell,
  IconCategory,
  IconCheck,
  IconPlus,
  IconRepeat,
} from '@tabler/icons-react';
import classes from './task.module.css';
import { useCrudTasks } from '@atlas/hooks/crud/tasks';
import { useAppshellActions, useBreakpointFlags } from '@repo/hooks';
import { DEFAULT_NAME } from '@atlas/constants/app';
import {
  extractUuidFromParam,
  getCalendarDayLabel,
  getPriorityDetails,
  isOverdue,
  isToday,
} from '@repo/utils';
import { Priority } from '@repo/types';
import MenuContextTask from '../menu/context/task';
import { ICON_SIZE } from '@repo/constants';
import { useCrudTaskLists } from '@atlas/hooks/crud/task-lists';

export default function Task({ item }: { item?: Partial<TaskGet> }) {
  const { ready, isDesktop } = useBreakpointFlags();
  const { loading, error, editTask, isEditingTask, deleteTask, isDeletingTask } = useCrudTasks();
  const { data: dataTaskLists } = useCrudTaskLists();
  const { aside, asideOpen } = useAppshellActions();
  const taskId = extractUuidFromParam(aside || '');

  if (!ready) {
    return null;
  }

  const handleChange = async (v: boolean) => {
    if (loading && error) return;
    if (!item) return;
    await editTask({ id: item.id as string, updates: { complete: v } });
  };

  const handleOpenTask = () => {
    if (loading || error) return;

    if (!item) {
      asideOpen(DEFAULT_NAME.ASIDE.NEW.TASK);
    } else {
      asideOpen(`task-${item.id}`);
    }
  };

  const taskProps = {
    dateColor: !item?.dueDate
      ? undefined
      : isToday(item.dueDate)
        ? 'blue.6'
        : isOverdue(item.dueDate)
          ? 'red.6'
          : undefined,
  };

  return (
    <MenuContextTask
      item={item}
      actions={{
        edit: handleOpenTask,
        delete: async () => {
          if (item?.id) deleteTask(item.id);
        },
        deleting: isDeletingTask,
      }}
    >
      <Card
        className={classes.card}
        px={{ base: 'sm' }}
        py={0}
        bg={{
          base: !item?.id
            ? 'light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-9))'
            : item.id == taskId
              ? 'light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-9))'
              : 'transparent',
        }}
      >
        <Group wrap="nowrap" gap={'sm'}>
          <div style={{ flexShrink: 0 }}>
            {!item ? (
              <Group>
                <ThemeIcon
                  size={20}
                  style={{ cursor: 'pointer' }}
                  onClick={() => {
                    if (loading || error) return;
                    asideOpen(DEFAULT_NAME.ASIDE.NEW.TASK);
                  }}
                >
                  <IconPlus size={20 - 6} stroke={3} />
                </ThemeIcon>
              </Group>
            ) : (
              <Tooltip label={`Mark ${item.complete ? 'in' : ''}complete`}>
                <Checkbox
                  size={!isDesktop ? 'sm' : 'xs'}
                  aria-label="Complete"
                  radius={'sm'}
                  icon={IconCheck}
                  disabled={isEditingTask || isDeletingTask}
                  styles={{
                    icon: {
                      strokeWidth: 4,
                      color: 'light-dark(var(--mantine-color-pri-4), var(--mantine-color-pri-6))',
                    },
                    input: {
                      backgroundColor: 'transparent',
                      borderColor: !item.priority
                        ? 'light-dark(var(--mantine-color-gray-5), var(--mantine-color-dark-4))'
                        : getPriorityDetails(item.priority as Priority).colorStyle,
                      borderWidth: 2,
                    },
                  }}
                  checked={item.complete}
                  onChange={(event) => {
                    handleChange(event.currentTarget.checked);
                  }}
                />
              </Tooltip>
            )}
          </div>

          <Group
            justify="space-between"
            wrap="nowrap"
            flex={1}
            miw={0}
            py={{ base: 'xs', md: 5 }}
            style={{ cursor: 'pointer' }}
            onClick={handleOpenTask}
          >
            <Group>
              <Text mt={2} lineClamp={1}>
                {!item ? 'Add task' : item.title}
              </Text>
            </Group>

            <Group
              justify="end"
              fz={'sm'}
              c={'dimmed'}
              wrap="nowrap"
              miw={'fit-content'}
              gap={'xs'}
            >
              {item?.taskListId && (
                <>
                  <Tooltip
                    label={
                      dataTaskLists.find((li) => li.id == item.taskListId)?.title || 'Task List'
                    }
                  >
                    <IconCategory size={ICON_SIZE / 1.2} stroke={2} />
                  </Tooltip>
                </>
              )}

              {!!item?.description?.trim().length && (
                <>
                  <IconArticle size={ICON_SIZE / 1.2} stroke={2} />
                </>
              )}

              {/* <Box>
                <IconBell size={ICON_SIZE / 1.2} stroke={2} />
              </Box> */}

              {/* <Box>
                <IconRepeat size={ICON_SIZE / 1.2} stroke={2} />
              </Box> */}

              {item?.dueDate && (
                <Text component="span" inherit c={taskProps.dateColor}>
                  {getCalendarDayLabel(item.dueDate)}
                </Text>
              )}
            </Group>
          </Group>
        </Group>
      </Card>
    </MenuContextTask>
  );
}
