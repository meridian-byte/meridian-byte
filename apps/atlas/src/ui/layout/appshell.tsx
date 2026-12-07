'use client';

import React, { useMemo, useRef } from 'react';
import {
  AppShell,
  AppShellFooter,
  AppShellHeader,
  AppShellMain,
  AppShellNavbar,
  Center,
  ScrollArea,
} from '@mantine/core';
// import LayoutNavbarMain from './navbar/main';
// import LayoutHeaderMain from './header/main';
// import LayoutAsideMain from './aside/main';
// import LayoutFooterMain from './footer/main';
// import LayoutFooterMobile from './footer/mobile';
import { SHELL_VALUES } from '@atlas/constants/values';
import { useStoreAppshell } from '@repo/store';
import { useBreakpointFlags } from '@repo/hooks';
import { SpinnerApp } from '@repo/ui';

export default function Shell({ children }: { children: React.ReactNode }) {
  const { ready, isMobile, isDesktop } = useBreakpointFlags();
  const navbarActive = useStoreAppshell((s) => s.appshell?.child?.navbar);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const contextValue = useMemo(() => viewportRef, []);

  const headerConfig = useMemo(
    () =>
      isDesktop
        ? undefined
        : {
            height: SHELL_VALUES.HEADER.HEIGHT.MOBILE,
            collapsed: false,
          },
    [isDesktop],
  );

  const navbarConfig = useMemo(
    () => ({
      width: SHELL_VALUES.NAVBAR.WIDTH,
      breakpoint: 'md',
      collapsed: { mobile: !navbarActive, desktop: !navbarActive },
    }),
    [navbarActive],
  );

  const footerConfig = useMemo(
    () => ({
      height: isDesktop ? SHELL_VALUES.FOOTER.HEIGHT.DESKTOP : SHELL_VALUES.FOOTER.HEIGHT.MOBILE,
    }),
    [isDesktop],
  );

  const scrollAreaHeight = isDesktop
    ? `calc(100vh - ${SHELL_VALUES.FOOTER.HEIGHT.DESKTOP}px)`
    : `calc(100vh - ${SHELL_VALUES.HEADER.HEIGHT.MOBILE + SHELL_VALUES.FOOTER.HEIGHT.MOBILE}px)`;

  if (!ready) {
    return (
      <Center mih="100vh">
        <SpinnerApp />
      </Center>
    );
  }

  return (
    <AppShell
      padding={0}
      header={headerConfig}
      navbar={navbarConfig}
      footer={footerConfig}
      // Optional: uncomment to eliminate desktop main-content resize reflow during toggle
      transitionDuration={0}
    >
      {isMobile && (
        <AppShellHeader>
          {/* <MemoLayoutHeaderMain /> */}
          header
        </AppShellHeader>
      )}

      <AppShellNavbar>
        {/* <MemoLayoutNavbarMain /> */}
        navbar
      </AppShellNavbar>

      <AppShellMain>
        <ScrollArea scrollbars="y" h={scrollAreaHeight} viewportRef={contextValue}>
          {children}
        </ScrollArea>
      </AppShellMain>

      {isDesktop && (
        <AppShellFooter h={SHELL_VALUES.FOOTER.HEIGHT.DESKTOP}>
          {/* <MemoLayoutFooterMain /> */}
          footer
        </AppShellFooter>
      )}

      {isMobile && (
        <AppShellFooter h={SHELL_VALUES.FOOTER.HEIGHT.MOBILE}>
          {/* <MemoLayoutFooterMobile /> */}
          footermobile
        </AppShellFooter>
      )}
    </AppShell>
  );
}
