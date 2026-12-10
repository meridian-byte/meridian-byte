import React from 'react';
import Shell from '@atlas/ui/layout/appshell';
import ProviderModal from '@atlas/ui/provider/modal';
import ProviderInitialize from '@atlas/ui/provider/initialize';
import { ProviderReactQuery } from '@repo/ui';

export default async function LayoutApp({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ProviderInitialize>
        <ProviderReactQuery>
          <Shell>
            <>{children}</>
          </Shell>
        </ProviderReactQuery>
      </ProviderInitialize>

      <ProviderModal />
    </>
  );
}
