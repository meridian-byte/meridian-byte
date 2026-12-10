'use client';

import { URL_PARAM_NAME } from '@atlas/constants/app';
import { removeUrlParams, setUrlParams } from '@repo/utils';
import { useSearchParams } from 'next/navigation';

export const useListingParams = () => {
  const searchParams = useSearchParams();

  // Read current values reactively
  const layout = searchParams.get(URL_PARAM_NAME.DISPLAY.LAYOUT);
  const sortBy = searchParams.get(URL_PARAM_NAME.DISPLAY.SORT_BY);
  const groupBy = searchParams.get(URL_PARAM_NAME.DISPLAY.GROUP_BY);

  // Convenience mutators tied specifically to the menu schema
  const setLayout = (value: string | null | undefined) =>
    setUrlParams(URL_PARAM_NAME.DISPLAY.LAYOUT, value);

  const setSortBy = (value: string | null | undefined) =>
    setUrlParams(URL_PARAM_NAME.DISPLAY.SORT_BY, value);

  const setGroupBy = (value: string | null | undefined) =>
    setUrlParams(URL_PARAM_NAME.DISPLAY.GROUP_BY, value);

  const clearListingParams = () =>
    removeUrlParams([
      URL_PARAM_NAME.DISPLAY.LAYOUT,
      URL_PARAM_NAME.DISPLAY.SORT_BY,
      URL_PARAM_NAME.DISPLAY.GROUP_BY,
    ]);

  return {
    layout,
    sortBy,
    groupBy,
    setLayout,
    setSortBy,
    setGroupBy,
    clearListingParams,
  };
};
