'use client';

import { useCallback } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

type NavigateOptions = {
  replace?: boolean;
  scroll?: boolean;
};

export function useUrlParams() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const commit = useCallback(
    (next: URLSearchParams, { replace = false, scroll = false }: NavigateOptions = {}) => {
      const query = next.toString();
      const url = query ? `${pathname}?${query}` : pathname;
      if (replace) {
        router.replace(url, { scroll });
      } else {
        router.push(url, { scroll });
      }
    },
    [pathname, router],
  );

  const setUrlParam = useCallback(
    (key: string, value: string | null | undefined, options?: NavigateOptions) => {
      const next = new URLSearchParams(searchParams.toString());
      if (value === null || value === undefined || value === '') {
        next.delete(key);
      } else {
        next.set(key, value);
      }
      commit(next, options);
    },
    [searchParams, commit],
  );

  const removeUrlParam = useCallback(
    (key: string, options?: NavigateOptions) => {
      const next = new URLSearchParams(searchParams.toString());
      next.delete(key);
      commit(next, options);
    },
    [searchParams, commit],
  );

  const clearUrlParams = useCallback(
    (options?: NavigateOptions) => {
      commit(new URLSearchParams(), options);
    },
    [commit],
  );

  return {
    searchParams,
    setUrlParam,
    removeUrlParam,
    clearUrlParams,
  };
}
