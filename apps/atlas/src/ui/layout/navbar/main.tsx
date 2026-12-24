'use client';

import React from 'react';
import ButtonAppshellNavbar from '@atlas/ui/button/appshell/navbar';
import {
  ActionIcon,
  Box,
  Divider,
  Flex,
  Group,
  ScrollArea,
  Skeleton,
  Stack,
  Title,
  Tooltip,
} from '@mantine/core';
import FooterMain from '../footer/main';
import { useBreakpointFlags } from '@repo/hooks';
import { SHELL_VALUES } from '@atlas/constants/values';
import { ICON_SIZE, ICON_STROKE_WIDTH, ICON_WRAPPER_SIZE } from '@repo/constants';
import IndicatorTheme from '@atlas/ui/indicator/theme';
import IndicatorNetworkStatus from '@atlas/ui/indicator/network-status';
import ButtonFullscreen from '@atlas/ui/button/fullscreen';
import { AvatarSession } from '@repo/ui';
import { IconPlus, IconSearch } from '@tabler/icons-react';
import SectionNavbar from '@atlas/ui/partial/section/navbar';

export default function NavbarMain() {
  const { ready, isDesktop } = useBreakpointFlags();

  if (!ready) {
    return null;
  }

  return (
    <>
      <Flex
        direction={'row'}
        align={'center'}
        justify="space-between"
        px={SHELL_VALUES.PADDING}
        mih={{
          base: SHELL_VALUES.HEADER.HEIGHT.MOBILE - 1,
          md: SHELL_VALUES.HEADER.HEIGHT.DESKTOP - 1,
        }}
      >
        <div>
          <ButtonAppshellNavbar />
        </div>

        <Group justify="end" gap={5}>
          <Group gap={0}>
            <IndicatorNetworkStatus />
            <ButtonFullscreen />
            <IndicatorTheme />
          </Group>

          <Divider orientation="vertical" h={ICON_SIZE} my={'auto'} visibleFrom="xs" />

          <AvatarSession />
        </Group>
      </Flex>

      <Box px={SHELL_VALUES.PADDING}>
        <Divider />
      </Box>

      <Stack p={SHELL_VALUES.PADDING}>
        {isDesktop && (
          <Stack gap={'xs'}>
            <Title order={2} fz={'sm'}>
              Apps
            </Title>

            <Box mih={ICON_WRAPPER_SIZE}>
              {!ready ? <Skeleton h={ICON_WRAPPER_SIZE} /> : <FooterMain />}
            </Box>
          </Stack>
        )}

        <Stack gap={'xs'}>
          <Title order={2} fz={'sm'}>
            Quick Actions
          </Title>

          <Box>
            <Tooltip label={'Global search'}>
              <ActionIcon
                size={isDesktop ? ICON_WRAPPER_SIZE : ICON_WRAPPER_SIZE * 1.25}
                variant={'subtle'}
                color={'gray'}
              >
                <IconSearch
                  size={isDesktop ? ICON_SIZE : ICON_SIZE * 1.25}
                  stroke={ICON_STROKE_WIDTH}
                />
              </ActionIcon>
            </Tooltip>

            <Tooltip label={'Add item'}>
              <ActionIcon
                size={isDesktop ? ICON_WRAPPER_SIZE : ICON_WRAPPER_SIZE * 1.25}
                variant={'subtle'}
                color={'gray'}
              >
                <IconPlus
                  size={isDesktop ? ICON_SIZE : ICON_SIZE * 1.25}
                  stroke={ICON_STROKE_WIDTH}
                />
              </ActionIcon>
            </Tooltip>
          </Box>
        </Stack>
      </Stack>

      <Box px={SHELL_VALUES.PADDING}>
        <Divider />
      </Box>

      <ScrollArea scrollbars={'y'}>
        <Box
          // mih={'150vh'}
          p={SHELL_VALUES.PADDING}
          pt={0}
        >
          <SectionNavbar />
        </Box>
      </ScrollArea>
    </>
  );
}
