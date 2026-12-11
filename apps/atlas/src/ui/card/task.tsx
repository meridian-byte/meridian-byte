'use client';

import React from 'react';
import { TaskGet } from '@atlas/types/models/task';
import { Box, Card, Checkbox, Grid, GridCol, Group, Text, ThemeIcon } from '@mantine/core';
import { ICON_SIZE, ICON_WRAPPER_SIZE } from '@repo/constants';
import { IconCheck, IconPlus } from '@tabler/icons-react';
import classes from './task.module.css';
import { useCrudTasks } from '@atlas/hooks/crud/tasks';
import { useAppshellActions } from '@repo/hooks';
import { DEFAULT_NAME } from '@atlas/constants/app';

export default function Task({ item }: { item?: Partial<TaskGet> }) {
  const { asideOpen } = useAppshellActions();
  const { loading, error, editTask } = useCrudTasks();

  const handleChange = async (v: boolean) => {
    if (loading && error) return;
    if (!item) return;
    await editTask({ id: item.id as string, updates: { complete: v } });
  };

  return (
    <Card className={classes.card} px={{ base: 'sm' }} py={0}>
      <Grid gap={0} align="center">
        <GridCol span={{ base: 1.5, xs: 1, sm: 0.7 }}>
          {!item ? (
            <Group>
              <ThemeIcon
                size={ICON_WRAPPER_SIZE / 1.3}
                style={{ cursor: 'pointer' }}
                onClick={() => {
                  if (loading || error) return;
                  asideOpen(DEFAULT_NAME.ASIDE.NEW.TASK);
                }}
              >
                <IconPlus size={ICON_SIZE / 1.3} stroke={3} />
              </ThemeIcon>
            </Group>
          ) : (
            <Checkbox
              aria-label="Complete"
              icon={IconCheck}
              styles={{
                icon: {
                  strokeWidth: 4,
                  marginTop: -1,
                  color: 'light-dark(var(--mantine-color-pri-4), var(--mantine-color-pri-6))',
                },
                input: {
                  backgroundColor: 'transparent',
                  borderColor: 'var(--mantine-color-default-border)',
                  borderWidth: 2,
                  width: ICON_WRAPPER_SIZE / 1.3,
                  height: ICON_WRAPPER_SIZE / 1.3,
                },
              }}
              checked={item.complete}
              onChange={(event) => {
                handleChange(event.currentTarget.checked);
              }}
            />
          )}
        </GridCol>

        <GridCol span={{ base: 10.5, xs: 11, sm: 11.3 }}>
          <Box
            py={{ base: 'xs' }}
            style={{ cursor: 'pointer' }}
            onClick={() => {
              if (loading || error) return;

              if (!item) {
                asideOpen(DEFAULT_NAME.ASIDE.NEW.TASK);
              } else {
                asideOpen(`task-${item.id}`);
              }
            }}
          >
            <Text fw={'500'} mt={1}>
              {!item ? 'Add task' : item.title}
            </Text>
          </Box>
        </GridCol>
      </Grid>
    </Card>
  );
}
