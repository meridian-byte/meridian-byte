'use client';

import React from 'react';
import { PartialError500, ProviderMantine } from '@repo/ui';
import { mantineTheme } from '@atlas/theme';
import { getAppResolver } from '@atlas/resolver';
import { DEFAULT_COLOR_SCHEME } from '@atlas/constants/theme';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: '500 - Page Error',
};

export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html>
      <body>
        <ProviderMantine
          theme={mantineTheme}
          defaultColorScheme={DEFAULT_COLOR_SCHEME}
          cssVariablesResolver={getAppResolver}
        >
          <PartialError500 reset={reset} />
        </ProviderMantine>
      </body>
    </html>
  );
}
