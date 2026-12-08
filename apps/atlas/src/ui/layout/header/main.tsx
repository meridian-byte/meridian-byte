'use client';

import React from 'react';
import ButtonAppshellNavbar from '@atlas/ui/button/appshell/navbar';
import { useStoreAppshell } from '@repo/store';
import { Box, Group, SimpleGrid, Title } from '@mantine/core';
import { usePathname } from 'next/navigation';
import { capitalizeWords } from '@repo/utils';

export default function HeaderMain() {
  const navbarActive = useStoreAppshell((s) => s.appshell?.navbar);

  const pathname = usePathname();
  const firstSegment = getFirstSegment(pathname);
  const resolvedTitle = pathname == '/' ? 'Atlas' : capitalizeWords(firstSegment || '');

  return (
    <SimpleGrid cols={3}>
      <Group>
        <Box opacity={navbarActive ? 0 : 1}>
          <ButtonAppshellNavbar />
        </Box>
      </Group>

      <Group justify="center">
        {resolvedTitle && (
          <Title order={1} fz={'md'} ta={'center'}>
            {resolvedTitle}
          </Title>
        )}
      </Group>

      <Group justify="end"></Group>
    </SimpleGrid>
  );
}

function getFirstSegment(pathname: string | null | undefined): string | null {
  if (!pathname) return null;

  const [firstSegment] = pathname.split('/').filter(Boolean);
  return firstSegment ?? null;
}
