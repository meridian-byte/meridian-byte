import React from 'react';
import { mantineTheme } from '@atlas/theme';
import { getAppResolver } from '@atlas/resolver';
import { PartialLoadingPage, ProviderMantine } from '@repo/ui';
import { DEFAULT_COLOR_SCHEME } from '@atlas/constants/theme';

export default function Loading() {
  return (
    <ProviderMantine
      theme={mantineTheme}
      defaultColorScheme={DEFAULT_COLOR_SCHEME}
      cssVariablesResolver={getAppResolver}
    >
      <PartialLoadingPage />
    </ProviderMantine>
  );
}
