'use client';

import React from 'react';
import { useProviderNetwork } from '@repo/hooks';

export default function ProviderNetwork({ children }: { children: React.ReactNode }) {
  useProviderNetwork();

  return <div>{children}</div>;
}
