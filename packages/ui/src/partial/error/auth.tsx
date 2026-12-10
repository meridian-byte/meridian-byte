'use client';

import React from 'react';
import { Text } from '@mantine/core';
import { useSearchParams } from 'next/navigation';

export function PartialErrorAuth() {
  const searchParams = useSearchParams();
  const message = searchParams.get('message');

  return (
    <div>
      <Text fz={'sm'}>{(message || 'An unexpected error has occured') as string}</Text>
    </div>
  );
}
