'use client';

import { useEffect } from 'react';
import { getFromSessionStorage, saveToSessionStorage } from '@repo/utils';
import { STORAGE_NAME } from '@repo/constants';
import { AppShellValue, useStoreAppshell } from '@repo/store';
import { useBreakpointFlags } from '../../viewport';

export const useAppshellInitialize = (params?: { value?: AppShellValue }) => {
  const { ready, isDesktop } = useBreakpointFlags();

  const appshell = useStoreAppshell((s) => s.appshell);
  const setAppShell = useStoreAppshell((s) => s.setAppShell);

  const value: AppShellValue = getFromSessionStorage(STORAGE_NAME.APPSHELL);

  useEffect(() => {
    if (!ready) return;

    // Apply Mobile Constraints to defaults
    const resolvedDefaults = {
      navbar: isDesktop,
      aside: '',
    };

    // Establish complete object
    const resolvedShell = params?.value ??
      value ?? {
        ...resolvedDefaults,
        child: resolvedDefaults,
      };

    saveToSessionStorage(STORAGE_NAME.APPSHELL, resolvedShell);

    setAppShell(resolvedShell);
  }, [ready, isDesktop]);

  // Sync appshell changes back to storage
  useEffect(() => {
    if (!ready) return;
    if (appshell === undefined) return;

    saveToSessionStorage(STORAGE_NAME.APPSHELL, appshell);
  }, [ready, appshell]);
};
