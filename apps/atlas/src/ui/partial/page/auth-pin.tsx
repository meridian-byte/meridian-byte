'use client';

import React, { useEffect, useState } from 'react';
import { Button, Group, PinInput, Stack } from '@mantine/core';
import { getFromLocalStorage, hashText, saveToLocalStorage } from '@repo/utils';
import { STORAGE_NAME } from '@repo/constants';
import { useNotification } from '@repo/hooks';
import { Hashing, Variant } from '@repo/types';

const AUTH_PIN_HASH = process.env.NEXT_PUBLIC_AUTH_PIN_HASH || '';

export default function AuthPin({
  expectedHash = AUTH_PIN_HASH,
  children,
}: {
  expectedHash?: string;
  children: React.ReactNode;
}) {
  const [hydrated, setHydrated] = useState(false);
  const [pin, setPin] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);

  const { showNotification } = useNotification();

  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      const savedDigest = getFromLocalStorage(STORAGE_NAME.AUTH.LOCAL_PIN);
      if (active && savedDigest && savedDigest === expectedHash) {
        setIsUnlocked(true);
      }
      if (active) {
        setHydrated(true);
      }
    };

    restoreSession();

    return () => {
      active = false;
    };
  }, [expectedHash]);

  const handleVerify = async () => {
    const enteredDigest = await hashText(pin, Hashing.SHA256);

    if (enteredDigest === expectedHash) {
      saveToLocalStorage(STORAGE_NAME.AUTH.LOCAL_PIN, enteredDigest);
      setIsUnlocked(true);
    } else {
      showNotification({
        variant: Variant.FAILED,
        title: 'Authentication Failure',
        desc: 'You have entered an incorrect pin.',
      });
    }

    setPin('');
  };

  if (!hydrated) return null;

  if (!isUnlocked) {
    return (
      <Stack mih={'100vh'} justify="center">
        <Group justify="center">
          <PinInput mask type="number" value={pin} onChange={setPin} />
        </Group>

        <Group justify="center">
          <Button onClick={handleVerify} disabled={pin.length !== 4}>
            Verify
          </Button>
        </Group>
      </Stack>
    );
  }

  return children;
}
