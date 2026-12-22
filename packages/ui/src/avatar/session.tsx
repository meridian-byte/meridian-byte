'use client';

import {
  ActionIcon,
  ActionIconProps,
  Avatar,
  AvatarProps,
  Group,
  Skeleton,
  Tooltip,
} from '@mantine/core';
import { ICON_SIZE, ICON_STROKE_WIDTH, ICON_WRAPPER_SIZE } from '@repo/constants';
import { useStoreAuth } from '@repo/store';
import { WrapperAuth } from '../wrapper/auth';
import { AuthAction } from '@repo/types';
import { MenuSession } from '../menu/session';
import { IconUser, IconUserFilled } from '@tabler/icons-react';
import { useBreakpointFlags } from '@repo/hooks';

export function AvatarSession({
  wrapperAuthProps,
  buttonProps,
  avatarProps,
}: {
  avatarProps?: AvatarProps;
  buttonProps?: ActionIconProps;
  wrapperAuthProps?: { childern?: React.ReactNode };
}) {
  const { ready, isDesktop } = useBreakpointFlags();

  const user = useStoreAuth((s) => s.user);
  // const session = useStoreAuth((s) => s.session);
  const isLoading = useStoreAuth((s) => s.isLoading);

  if (!ready) {
    return null;
  }

  if (isLoading) {
    return (
      <>
        <Skeleton
          h={avatarProps?.size || (isDesktop ? ICON_WRAPPER_SIZE : ICON_WRAPPER_SIZE * 1.25)}
          w={avatarProps?.size || (isDesktop ? ICON_WRAPPER_SIZE : ICON_WRAPPER_SIZE * 1.25)}
          radius={99}
        />
      </>
    );
  }

  if (!user) {
    const signInComponent = (
      <Tooltip label="Sign In">
        <ActionIcon
          size={isDesktop ? ICON_WRAPPER_SIZE : ICON_WRAPPER_SIZE * 1.25}
          color="gray"
          variant="light"
          {...buttonProps}
        >
          <IconUserFilled
            size={isDesktop ? ICON_SIZE : ICON_SIZE * 1.25}
            stroke={ICON_STROKE_WIDTH}
          />
        </ActionIcon>
      </Tooltip>
    );

    return (
      <WrapperAuth options={{ action: AuthAction.SIGN_IN }}>
        <Group>{wrapperAuthProps?.childern || signInComponent}</Group>
      </WrapperAuth>
    );
  }

  const title = user.user_metadata.name || user.user_metadata.user_name;

  return (
    <>
      <MenuSession>
        <Avatar
          src={user.user_metadata.avatar_url}
          alt={title}
          name={title}
          color="initials"
          size={avatarProps?.size || (isDesktop ? ICON_WRAPPER_SIZE : ICON_WRAPPER_SIZE * 1.25)}
          {...avatarProps}
        />
      </MenuSession>
    </>
  );
}
