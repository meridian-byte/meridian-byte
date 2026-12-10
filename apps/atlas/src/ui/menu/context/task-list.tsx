'use client';

import React, { useState } from 'react';
import {
  Menu,
  MenuContextMenu,
  MenuDivider,
  MenuDropdown,
  MenuItem,
  MenuLabel,
  Text,
} from '@mantine/core';
import { TaskListGet } from '@atlas/types/models/task-list';
import { IconEditFilled, IconQuestionMark, IconTrashFilled } from '@tabler/icons-react';
import { ICON_SIZE, ICON_STROKE_WIDTH } from '@repo/constants';
import { useStoreModal } from '@repo/store';

export default function TaskList({
  item,
  actions,
  children,
}: {
  item: Partial<TaskListGet>;
  actions: { delete?: () => Promise<any> };
  children: React.ReactNode;
}) {
  const openModalTaskList = useStoreModal((s) => s.openModalTaskList);

  const [opened, setOpened] = useState(false);
  const [deleteClicked, setDeleteClicked] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleOpenChange = (nextOpened: boolean) => {
    setOpened(nextOpened);
    if (!nextOpened) {
      setDeleteClicked(false);
    }
  };

  const handleDeleteClick = async () => {
    if (!deleteClicked) {
      setDeleteClicked(true);
      return;
    }

    try {
      setIsDeleting(true);
      await actions.delete?.();
      setDeleteClicked(false);
      setOpened(false);
    } finally {
      setIsDeleting(false);
    }
  };

  const stateProps = {
    icon: deleteClicked ? IconQuestionMark : IconTrashFilled,
  };

  return (
    <Menu
      shadow="xs"
      width={200}
      position="bottom-start"
      opened={opened}
      onChange={handleOpenChange}
      keepMounted
    >
      <MenuContextMenu>
        <div>{children}</div>
      </MenuContextMenu>

      <MenuDropdown>
        <MenuLabel>
          <Text component="span" lineClamp={1}>
            {item.title}
          </Text>
        </MenuLabel>

        <MenuItem
          onClick={() => openModalTaskList(item.id as string)}
          leftSection={<IconEditFilled size={ICON_SIZE} stroke={ICON_STROKE_WIDTH} />}
        >
          Edit
        </MenuItem>

        <MenuDivider />

        <MenuItem
          leftSection={<stateProps.icon size={ICON_SIZE} stroke={ICON_STROKE_WIDTH} />}
          color="red"
          closeMenuOnClick={false}
          disabled={isDeleting}
          onClick={handleDeleteClick}
        >
          {deleteClicked ? 'Confirm ' : ''}Delete
        </MenuItem>
      </MenuDropdown>
    </Menu>
  );
}
