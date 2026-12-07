'use client';

import React from 'react';
import { useAppshellInitialize } from '@repo/hooks';

export default function Initialize({ children }: { children: React.ReactNode }) {
  // initialize stores

  // useWorkspaceInitialize();
  useAppshellInitialize();

  return <div>{children}</div>;
}
