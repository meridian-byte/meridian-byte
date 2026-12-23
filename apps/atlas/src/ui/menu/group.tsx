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
import { getFromLocalStorage, saveToLocalStorage } from '@repo/utils';
import { STORAGE_NAME } from '@atlas/constants/names';
import { useViewStride } from '@atlas/hooks/view';
import { ViewGroupValue } from '@atlas/store/state/view';
import { IconCheck, IconSection, IconSectionFilled } from '@tabler/icons-react';

export default function Group() {
  const { ready, isDesktop } = useBreakpointFlags();

  const { viewValue, groupValue, setGroup } = useViewStride();

  const handleGroupClick = (pName?: string) => {
    const resolvedValue: ViewGroupValue = !pName ? null : pName;

    setGroup(resolvedValue);

    if (viewValue) {
      saveToLocalStorage(STORAGE_NAME.VIEW.STRIDE, { ...viewValue, groupBy: resolvedValue });
    }
  };

  useEffect(() => {
    const localGroupValue = getFromLocalStorage(STORAGE_NAME.VIEW.STRIDE);
    if (localGroupValue) setGroup(localGroupValue.groupBy);
  }, []);

  if (!ready) {
    // Must not render wrong layout before client knows viewport
    return null;
  }

  return (
    <div>
      <Menu shadow="xs" width={180} withinPortal={ready && isDesktop ? true : false}>
        <MenuTarget>
          <Tooltip label={'Group items'}>
            <ActionIcon
              color="gray"
              c={!groupValue ? undefined : 'pri'}
              variant={'subtle'}
              size={isDesktop ? ICON_WRAPPER_SIZE : ICON_WRAPPER_SIZE * 1.25}
            >
              <IconSection
                size={isDesktop ? ICON_SIZE : ICON_SIZE * 1.25}
                stroke={ICON_STROKE_WIDTH}
              />
            </ActionIcon>
          </Tooltip>
        </MenuTarget>

        <MenuDropdown>
          <MenuLabel>Group By</MenuLabel>

          <MenuDivider />

          {groupOptions.map((oi) => (
            <MenuItem
              key={oi.title}
              onClick={() => handleGroupClick(oi.propertyName)}
              rightSection={
                groupValue == oi.propertyName && (
                  <IconCheck size={ICON_SIZE} stroke={ICON_STROKE_WIDTH} />
                )
              }
            >
              <Text component="span" inherit pr={'xs'}>
                {oi.title}
              </Text>
            </MenuItem>
          ))}

          <MenuDivider display={!groupValue ? 'none' : undefined} />

          <MenuItem
            color="red"
            onClick={() => handleGroupClick()}
            display={!groupValue ? 'none' : undefined}
          >
            Clear
          </MenuItem>
        </MenuDropdown>
      </Menu>
    </div>
  );
}

const groupOptions = [
  { title: 'Date', propertyName: 'dueDate' },
  { title: 'Priority', propertyName: 'priority' },
];
