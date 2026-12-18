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
    let active = true;

    const handleRedirect = () => {
      if (!active) return;
      const redirectUrl = getUrlParams(URL_PARAM_NAME.REDIRECT) as string | null;
      router.replace(redirectUrl ? decodeURIComponent(redirectUrl) : AUTH_ROUTE.REDIRECT);
    };

    const {
      data: { subscription },
    } = supabaseClient.auth.onAuthStateChange((event, session) => {
      if (session) {
        handleRedirect();
      } else if (event === 'SIGNED_OUT') {
        router.replace(AUTH_ROUTE.SIGN_IN);
      }
    });

    supabaseClient.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        handleRedirect();
      }
    });

    // Fallback if no session appears after code/token exchange settles
    const timeout = window.setTimeout(async () => {
      if (!active) return;
      const {
        data: { session },
      } = await supabaseClient.auth.getSession();
      if (session) {
        handleRedirect();
      } else {
        router.replace(AUTH_ROUTE.SIGN_IN);
      }
    }, 3000);

    return () => {
      active = false;
      window.clearTimeout(timeout);
      subscription.unsubscribe();
    };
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
