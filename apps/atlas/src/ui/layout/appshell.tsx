'use client';

import React from 'react';
import {
  AppShell,
  AppShellAside,
  AppShellFooter,
  AppShellHeader,
  AppShellMain,
  AppShellNavbar,
  Box,
  Center,
  ScrollArea,
  useAppShellResize,
} from '@mantine/core';
import HeaderMain from './header/main';
import NavbarMain from './navbar/main';
import AsideMain from './aside/main';
import DrawerMobile from '../drawer/mobile';
import FooterMain from './footer/main';
import { SHELL_VALUES } from '@atlas/constants/values';
import { useStoreAppshell } from '@repo/store';
import { useBreakpointFlags } from '@repo/hooks';
import { SpinnerApp } from '@repo/ui';

export default function Shell({ children }: { children: React.ReactNode }) {
  const navbarActive = useStoreAppshell((s) => s.appshell?.navbar);
  const asideActive = !!useStoreAppshell((s) => s.appshell?.aside); // !! to turn to boolean

  const { ready, isDesktop, isDesktopLg, isDesktopXl } = useBreakpointFlags();

  const resize = useAppShellResize({
    navbar: { min: 260, max: 320 },
    aside: { min: 260, max: isDesktopXl ? 720 : isDesktopLg ? 560 : 320 },
  });

  if (!ready) {
    return (
      <Center mih="100vh">
        <SpinnerApp />
      </Center>
    );
  }

  const scrollAreaHeight = isDesktop
    ? `calc(100vh - ${SHELL_VALUES.HEADER.HEIGHT.DESKTOP + SHELL_VALUES.FOOTER.HEIGHT.DESKTOP}px)`
    : `calc(100vh - ${SHELL_VALUES.HEADER.HEIGHT.MOBILE + SHELL_VALUES.FOOTER.HEIGHT.MOBILE}px)`;

  return (
    <>
      <AppShell
        header={{
          height: {
            base: SHELL_VALUES.HEADER.HEIGHT.MOBILE,
            md: SHELL_VALUES.HEADER.HEIGHT.DESKTOP,
          },
        }}
        footer={
          isDesktop
            ? undefined
            : {
                height: {
                  base: SHELL_VALUES.FOOTER.HEIGHT.MOBILE,
                  md: SHELL_VALUES.FOOTER.HEIGHT.DESKTOP,
                },
              }
        }
        navbar={{
          width: {
            md: SHELL_VALUES.NAVBAR.WIDTH.DESKTOP,
            lg: SHELL_VALUES.NAVBAR.WIDTH.DESKTOP_LG,
          },
          breakpoint: 'md',
          collapsed: { mobile: !navbarActive, desktop: !navbarActive },
        }}
        aside={{
          width: {
            md: SHELL_VALUES.ASIDE.WIDTH.DESKTOP,
            lg: SHELL_VALUES.ASIDE.WIDTH.DESKTOP_LG,
          },
          breakpoint: 'md',
          collapsed: { mobile: !asideActive, desktop: !asideActive },
        }}
        layout="alt"
        padding={0}
        resize={resize}
        transitionDuration={100}
        withBorder={false}
      >
        <AppShellHeader px={SHELL_VALUES.PADDING}>
          <HeaderMain />
        </AppShellHeader>

        <AppShellNavbar
          // bg={{ md: 'light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-9))' }}
          style={{ borderRight: '1px solid var(--mantine-color-default-border)' }}
        >
          <NavbarMain />
        </AppShellNavbar>

        <AppShellMain>
          <ScrollArea scrollbars="y" h={scrollAreaHeight}>
            <Box p={SHELL_VALUES.PADDING}>{children}</Box>
          </ScrollArea>
        </AppShellMain>

        {isDesktop && (
          <AppShellAside
            // bg={'light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-9))'}
            style={{ borderLeft: '1px solid var(--mantine-color-default-border)' }}
          >
            <AsideMain />
          </AppShellAside>
        )}

        {!isDesktop && (
          <AppShellFooter
            px={SHELL_VALUES.PADDING}
            // bg={'light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-9))'}
          >
            <FooterMain />
          </AppShellFooter>
        )}
      </AppShell>

      <DrawerMobile />
    </>
  );
}
