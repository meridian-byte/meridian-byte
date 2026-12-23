'use client';

import React, { useEffect } from 'react';
import {
  Menu,
  MenuTarget,
  ActionIcon,
  MenuDropdown,
  MenuLabel,
  MenuItem,
  Tooltip,
  MenuDivider,
  Text,
} from '@mantine/core';
import { ICON_SIZE, ICON_STROKE_WIDTH, ICON_WRAPPER_SIZE } from '@repo/constants';
import { useBreakpointFlags } from '@repo/hooks';
import { IconArrowDown, IconArrowUp, IconSortDescending } from '@tabler/icons-react';
import { TaskGet } from '@atlas/types/models/task';
import { getFromLocalStorage, saveToLocalStorage } from '@repo/utils';
import { STORAGE_NAME } from '@atlas/constants/names';
import { Order } from '@repo/types';
import { useViewStride } from '@atlas/hooks/view';
import { ViewSortValue } from '@atlas/store/state/view';

export default function Sort() {
  const { ready, isDesktop } = useBreakpointFlags();

  const { viewValue, sortValue, setSort } = useViewStride();

  const handleSortClick = (pName?: string) => {
    const resolvedValue: ViewSortValue = !pName
      ? { value: null, order: null }
      : {
          value: pName,
          order:
            !sortValue?.order || sortValue.value != pName
              ? Order.DESCENDING
              : sortValue.order == Order.DESCENDING
                ? Order.ASCENDING
                : Order.DESCENDING,
        };

    setSort(resolvedValue);

    if (viewValue) {
      saveToLocalStorage(STORAGE_NAME.VIEW.STRIDE, { ...viewValue, sortBy: resolvedValue });
    }
  };

  useEffect(() => {
    const localSortValue = getFromLocalStorage(STORAGE_NAME.VIEW.STRIDE);
    if (localSortValue) setSort(localSortValue.sortBy);
  }, []);

  if (!ready) {
    // Must not render wrong layout before client knows viewport
    return null;
  }

  const itemProps = {
    icon: sortValue?.order == Order.DESCENDING ? IconArrowDown : IconArrowUp,
  };

  const isUnsorted = !sortValue?.order || !sortValue?.value;

  return (
    <div>
      <Menu shadow="xs" width={180} withinPortal={ready && isDesktop ? true : false}>
        <MenuTarget>
          <Tooltip label={'Sort items'}>
            <ActionIcon
              color={'gray'}
              c={isUnsorted ? undefined : 'pri'}
              variant={'subtle'}
              size={isDesktop ? ICON_WRAPPER_SIZE : ICON_WRAPPER_SIZE * 1.25}
            >
              <IconSortDescending
                size={isDesktop ? ICON_SIZE : ICON_SIZE * 1.25}
                stroke={ICON_STROKE_WIDTH}
              />
            </ActionIcon>
          </Tooltip>
        </MenuTarget>

        <MenuDropdown>
          <MenuLabel>Sort By</MenuLabel>

          <MenuDivider />

          {sortOptions.map((oi) => (
            <MenuItem
              key={oi.title}
              onClick={() => handleSortClick(oi.propertyName)}
              rightSection={
                sortValue?.value == oi.propertyName &&
                sortValue?.order && <itemProps.icon size={ICON_SIZE} stroke={ICON_STROKE_WIDTH} />
              }
            >
              <Text component="span" inherit pr={'xs'}>
                {oi.title}
              </Text>
            </MenuItem>
          ))}

          <MenuDivider display={isUnsorted ? 'none' : undefined} />

          <MenuItem
            color="red"
            onClick={() => handleSortClick()}
            display={isUnsorted ? 'none' : undefined}
          >
            Clear
          </MenuItem>
        </MenuDropdown>
      </Menu>
    </div>
  );
}

const taskField = <K extends keyof TaskGet>(field: K): K => field;

const sortOptions = [
  { title: 'Date', propertyName: taskField('dueDate') },
  { title: 'Created Time', propertyName: taskField('createdAt') },
  { title: 'Modified Time', propertyName: taskField('updatedAt') },
  { title: 'Title', propertyName: taskField('title') },
  { title: 'Priority', propertyName: taskField('priority') },
];
