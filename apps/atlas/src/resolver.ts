'use client';

import { ConvertCSSVariablesInput, CSSVariablesResolver } from '@mantine/core';

export const getAppResolver = (params?: { cssVars?: ConvertCSSVariablesInput }) => {
  const appResolver: CSSVariablesResolver = (theme) => {
    const baseCssVars = {
      variables: {},

      light: {
        '--mantine-color-body': `${theme.white}`,
        '--mantine-color-text': `var(--mantine-color-dark-6)`,
        '--mantine-color-default-border': `var(--mantine-color-gray-3)`,
      },

      dark: {
        '--mantine-color-body': `${theme.black}`,
        '--mantine-color-text': `var(--mantine-color-dark-0)`,
        '--mantine-color-default-border': `var(--mantine-color-dark-6)`,
      },
    };

    return { ...baseCssVars, ...(params?.cssVars || {}) };
  };

  return appResolver;
};
