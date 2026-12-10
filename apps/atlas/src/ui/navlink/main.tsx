'use client';

import { Center, NavLink, NavLinkProps } from '@mantine/core';
import { useAppshellActions, useBreakpointFlags } from '@repo/hooks';
import { Icon } from '@tabler/icons-react';
import classes from './main.module.css';
import { ICON_SIZE, ICON_STROKE_WIDTH } from '@repo/constants';
import { AnchorNextLink } from '@repo/ui';

export type NavLinkType = { link?: string; onClick?: () => void; label: string; icon: Icon };

export default function Main({ props, ...restProps }: { props: NavLinkType } & NavLinkProps) {
  const { navbar, navbarToggle } = useAppshellActions();
  const { ready, isDesktop } = useBreakpointFlags();

  if (!ready) {
    return null;
  }

  return (
    <NavLink
      label={props.label}
      classNames={classes}
      variant="filled"
      leftSection={
        <Center
          h={isDesktop ? ICON_SIZE : ICON_SIZE * 1.25}
          w={isDesktop ? ICON_SIZE : ICON_SIZE * 1.25}
          c={'var(--mantine-color-white)'}
        >
          <props.icon
            size={!props.link ? 6 : isDesktop ? ICON_SIZE : ICON_SIZE * 1.25}
            stroke={ICON_STROKE_WIDTH}
          />
        </Center>
      }
      {...restProps}
      component={props.link ? AnchorNextLink : undefined}
      href={props.link ? props.link : ''}
      underline="never"
      onClick={(e) => {
        if (!props.link) {
          e.preventDefault();
        }

        if (!isDesktop && navbar) {
          navbarToggle();
        }

        if (props.onClick) props.onClick();
      }}
    />
  );
}
