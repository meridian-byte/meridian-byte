import React from 'react';
import { PartialError404, ProviderMantine } from '@repo/ui';
import { mantineTheme } from '@atlas/theme';
import { getAppResolver } from '@atlas/resolver';
import { DEFAULT_COLOR_SCHEME } from '@atlas/constants/theme';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: '404 - Page Not Found',
};

export default function NotFound() {
  return (
    <ProviderMantine
      theme={mantineTheme}
      defaultColorScheme={DEFAULT_COLOR_SCHEME}
      cssVariablesResolver={getAppResolver}
    >
      <PartialError404 />
    </ProviderMantine>
  );
}
