'use client';

import React from 'react';
import ButtonAppshellNavbar from '@atlas/ui/button/appshell/navbar';
import ButtonAppshellAside from '@atlas/ui/button/appshell/aside';
import { Group, SimpleGrid, Title } from '@mantine/core';
import { usePathname } from 'next/navigation';
import { capitalizeWords } from '@repo/utils';

export default function HeaderMain() {
  const pathname = usePathname();
  const firstSegment = getFirstSegment(pathname);
  const resolvedTitle = pathname == '/' ? 'Atlas' : capitalizeWords(firstSegment || '');

  return (
    <SimpleGrid cols={3} mih={31.2}>
      <Group>
        <ButtonAppshellNavbar options={{ hideWhenOpen: true }} />
      </Group>

      <Group justify="center">
        {resolvedTitle && (
          <Title order={1} fz={'md'} ta={'center'}>
            {resolvedTitle}
          </Title>
        )}
      </Group>

      <Group justify="end">
        <ButtonAppshellAside options={{ hideWhenOpen: true }} />
      </Group>
    </SimpleGrid>
  );
}

function getFirstSegment(pathname: string | null | undefined): string | null {
  if (!pathname) return null;

  const [firstSegment] = pathname.split('/').filter(Boolean);
  return firstSegment ?? null;
}
