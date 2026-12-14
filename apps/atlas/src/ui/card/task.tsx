'use client';

import React from 'react';
import { TaskGet } from '@atlas/types/models/task';
import { Box, Card, Checkbox, Group, Text, ThemeIcon, Tooltip } from '@mantine/core';
import { IconCheck, IconPlus } from '@tabler/icons-react';
import classes from './task.module.css';
import { useCrudTasks } from '@atlas/hooks/crud/tasks';
import { useAppshellActions, useBreakpointFlags } from '@repo/hooks';
import { DEFAULT_NAME } from '@atlas/constants/app';
import { extractUuidFromParam, getPriorityDetails } from '@repo/utils';
import { Priority } from '@repo/types';
import MenuContextTask from '../menu/context/task';

export default function Task({ item }: { item?: Partial<TaskGet> }) {
  const { ready, isDesktop } = useBreakpointFlags();
  const { loading, error, editTask, deleteTask } = useCrudTasks();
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

  return (
    <MenuContextTask
      item={item}
      actions={{
        edit: handleOpenTask,
        delete: async () => {
          if (item?.id) deleteTask(item.id);
        },
      }}
    >
      <Card
        className={classes.card}
        px={{ base: 'sm' }}
        py={0}
        bg={
          item
            ? taskId == item.id
              ? 'light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-9))'
              : undefined
            : 'light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-9))'
        }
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

          <Box flex={1} miw={0} py={5} style={{ cursor: 'pointer' }} onClick={handleOpenTask}>
            <Text fw={'500'} mt={2} truncate>
              {!item ? 'Add task' : item.title}
            </Text>
          </Box>
        </Group>
      </Card>
    </MenuContextTask>
  );
}
