import React from 'react';
import Shell from '@atlas/ui/layout/appshell';
import ProviderModal from '@atlas/ui/provider/modal';
import ProviderInitialize from '@atlas/ui/provider/initialize';

export default async function LayoutApp({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ProviderInitialize>
        <Shell>
          <>{children}</>
        </Shell>
      </ProviderInitialize>

      <ProviderModal />
    </>
  );
}
