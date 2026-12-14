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
import { TaskGet } from '@atlas/types/models/task';
import { IconEditFilled, IconQuestionMark, IconTrashFilled } from '@tabler/icons-react';
import { ICON_SIZE, ICON_STROKE_WIDTH } from '@repo/constants';
import { useAppshellActions } from '@repo/hooks';

export default function Task({
  item,
  actions,
  children,
}: {
  item?: Partial<TaskGet>;
  actions?: { edit?: () => void; delete?: () => Promise<any> };
  children: React.ReactNode;
}) {
  const { asideOpen } = useAppshellActions();

  const [opened, setOpened] = useState(false);
  const [deleteClicked, setDeleteClicked] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  if (!item) return children;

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
      if (actions?.delete) await actions.delete();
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
            {item?.title}
          </Text>
        </MenuLabel>

        <MenuItem
          onClick={() => {
            if (actions?.edit) actions.edit();
          }}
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
