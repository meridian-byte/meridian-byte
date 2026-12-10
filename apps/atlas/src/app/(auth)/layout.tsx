import React from 'react';
import { Center } from '@mantine/core';
import { APP_NAME } from '@atlas/constants/app';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: { default: 'Auth', template: `%s - Auth - ${APP_NAME}` },
};

export default function LayoutAuth({ children }: { children: React.ReactNode }) {
  return <Center className="h-screen">{children}</Center>;
}
