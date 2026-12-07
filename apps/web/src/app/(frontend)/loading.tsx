import React from 'react';
import { mantineTheme } from '@web/theme';
import { getAppResolver } from '@web/resolver';
import { PartialLoadingPage, ProviderMantine } from '@repo/ui';
import { DEFAULT_COLOR_SCHEME } from '@web/constants/theme';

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
