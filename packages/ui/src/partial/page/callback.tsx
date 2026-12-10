'use client';

import React from 'react';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabaseClient } from '@repo/cloudbase';
import { getUrlParams } from '@repo/utils';
import { AUTH_ROUTE, ICON_WRAPPER_SIZE, icons, URL_PARAM_NAME } from '@repo/constants';
import { Center, Stack, Text } from '@mantine/core';
import { ImageDefault, SpinnerApp } from '@repo/ui';

export function PageCallback() {
  const router = useRouter();

  useEffect(() => {
    supabaseClient.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        const redirectUtl = getUrlParams(URL_PARAM_NAME.REDIRECT) as string | null;
        router.replace(redirectUtl ? decodeURIComponent(redirectUtl) : AUTH_ROUTE.REDIRECT);
      } else {
        router.replace(AUTH_ROUTE.SIGN_IN);
      }
    });
  }, [router]);

  return (
    <Center className="h-screen">
      <Stack gap={'xl'} align="center">
        <div>
          <ImageDefault
            src={icons.google}
            alt={'Completing Google sign in...'}
            height={ICON_WRAPPER_SIZE * 2}
            width={ICON_WRAPPER_SIZE * 2}
            fit="contain"
          />
        </div>

        <SpinnerApp />

        <Text c={'dimmed'}>Completing Google sign in...</Text>
      </Stack>
    </Center>
  );
}
