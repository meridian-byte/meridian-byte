'use client';

import { Card, MantineThemeOverride, NumberFormatter, Select, Text } from '@mantine/core';
import classes from './theme.module.css';

export const mantineTheme: MantineThemeOverride = {
  colors: {
    pri: [
      '#fef4e8',
      '#f2e7dc',
      '#decebc',
      '#cbb399',
      '#ba9c7b',
      '#b08e67',
      '#ac865c', // src (6)
      '#97734b',
      '#876640',
      '#775732',
    ],
  },

  primaryColor: 'pri',
  defaultRadius: 'md',
  primaryShade: { light: 4, dark: 6 },
  luminanceThreshold: 0.3,
  cursorType: 'pointer',
  activeClassName: classes.active,

  headings: { fontFamily: 'var(--font-default-heading)' },
  fontFamily: 'var(--font-default)',
  fontFamilyMonospace: 'var(--font-default-mono)',

  components: {
    Text: Text.extend({
      defaultProps: {
        inherit: true,
      },
    }),

    NumberFormatter: NumberFormatter.extend({
      defaultProps: {
        prefix: '$ ',
      },
    }),

    Select: Select.extend({
      defaultProps: {
        checkIconPosition: 'right',
      },
    }),

    Card: Card.extend({
      defaultProps: {
        h: '100%',
      },
    }),
  },
};
