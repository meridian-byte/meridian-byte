import { URL_PARAM_NAME } from '@repo/constants';
import { capitalizeWords } from './string';

/**
 * Appends a redirect query parameter to a target URL
 */
export const setRedirectUrl = (params: {
  targetUrl: string;
  redirectUrl?: string;
  redirectParamName?: string;
}) => {
  const target = params.targetUrl;
  const redirect = params.redirectUrl || '';
  const paramName = params.redirectParamName || URL_PARAM_NAME.REDIRECT;

  return `${target}?${paramName}=${encodeURIComponent(redirect)}`;
};

type ParamKeyInput = string | string[];

/**
 * Normalizes string or string[] input into a flat array of keys.
 */
const normalizeKeys = (input?: ParamKeyInput): string[] => {
  if (!input) return [];
  return Array.isArray(input) ? input : [input];
};

/**
 * Updates browser location state silently without page reloads and dispatches
 * a popstate event to notify state subscribers (e.g., React listeners).
 */
const updateUrlAndNotify = (url: URL): void => {
  window.history.pushState({}, '', url.toString());
  window.dispatchEvent(new PopStateEvent('popstate'));
};

/**
 * Retrieves query parameter(s) from the current browser URL.
 * - `getUrlParams()` -> returns all params as key-value pairs
 * - `getUrlParams('a')` -> returns string or null
 * - `getUrlParams(['a', 'b'])` -> returns object with specified keys
 */
// export function getUrlParams(): Record<string, string>;
// export function getUrlParams(paramName: string): string | null;
// export function getUrlParams(paramNames: string[]): Record<string, string | null>;
export function getUrlParams(
  paramNames?: ParamKeyInput,
): string | Record<string, string | null> | null {
  if (typeof window === 'undefined') return null;

  const urlParams = new URLSearchParams(window.location.search);

  // Return all params
  if (paramNames === undefined) {
    const allParams: Record<string, string> = {};
    urlParams.forEach((value, key) => {
      allParams[key] = value;
    });
    return allParams;
  }

  // Single param query
  if (typeof paramNames === 'string') {
    return urlParams.get(paramNames);
  }

  // Multiple params query
  return paramNames.reduce<Record<string, string | null>>((acc, key) => {
    acc[key] = urlParams.get(key);
    return acc;
  }, {});
}

/**
 * Adds, updates, or removes query parameters in the current browser URL.
 * Accepts:
 * - A single key and value: `setUrlParams('page', '2')`
 * - An object of key-value pairs: `setUrlParams({ page: '2', filter: 'active', oldParam: null })`
 *
 * Parameters set to `null`, `undefined`, or `""` will be removed.
 */
export function setUrlParams(
  params: Record<string, string | number | boolean | null | undefined>,
): void;
export function setUrlParams(
  key: string,
  value: string | number | boolean | null | undefined,
): void;
export function setUrlParams(
  keyOrParams: string | Record<string, string | number | boolean | null | undefined>,
  value?: string | number | boolean | null | undefined,
): void {
  if (typeof window === 'undefined') return;

  const url = new URL(window.location.href);

  const updates = typeof keyOrParams === 'string' ? { [keyOrParams]: value } : keyOrParams;

  Object.entries(updates).forEach(([key, val]) => {
    if (val == null || val === '') {
      url.searchParams.delete(key);
    } else {
      url.searchParams.set(key, String(val));
    }
  });

  updateUrlAndNotify(url);
}

/**
 * Removes query parameters from the current browser URL.
 * - `removeUrlParams()` -> clears all parameters
 * - `removeUrlParams('page')` -> removes single parameter
 * - `removeUrlParams(['page', 'sort'])` -> removes multiple parameters
 */
export const removeUrlParams = (paramNames?: ParamKeyInput): void => {
  if (typeof window === 'undefined') return;

  const url = new URL(window.location.href);

  if (!paramNames) {
    url.search = '';
  } else {
    normalizeKeys(paramNames).forEach((key) => url.searchParams.delete(key));
  }

  updateUrlAndNotify(url);
};

/**
 * Ensures a URL is absolute. If `link` is relative, it combines it with `host`.
 * Handles extra slashes gracefully.
 */
export const processUrl = (link: string, host: string): string => {
  // Remove trailing slash from host
  const cleanHost = host.replace(/\/+$/, '');

  try {
    // If link is already absolute, return normalized URL
    return new URL(link).toString();
  } catch {
    // Link is relative; remove leading slashes to prevent double slashes
    const cleanLink = link.replace(/^\/+/, '');
    return `${cleanHost}/${cleanLink}`;
  }
};

/**
 * Safely resolves a redirect URL from a request's query parameters
 * Ensures same-origin or relative redirects, otherwise falls back
 */
export function getSafeRedirectUrl(request: any, paramName: string, fallbackPath: string): string {
  const { searchParams } = new URL(request.url);
  const paramValue = searchParams.get(paramName);
  const fallbackUrl = new URL(fallbackPath, request.url);

  try {
    if (!paramValue) return fallbackUrl.toString();

    const nextUrl = new URL(paramValue, request.url);
    const currentOrigin = new URL(request.url).origin;

    // Allow same-origin or relative URLs only
    if (paramValue.startsWith('/') || nextUrl.origin === currentOrigin) {
      return nextUrl.toString();
    }

    return fallbackUrl.toString();
  } catch {
    return fallbackUrl.toString();
  }
}

/**
 * Convert a URL path into breadcrumb segments
 */
export const crumbify = (url: string) => {
  const crumbs = [{ link: '/', label: 'Home' }];
  let currentLink = '';

  url
    .split('/')
    .filter(Boolean)
    .forEach((segment) => {
      currentLink += `/${segment}`;
      if (segment.length < 24) {
        crumbs.push({
          link: currentLink,
          label: capitalizeWords(segment.replaceAll('-', ' ')),
        });
      }
    });

  return crumbs;
};

/**
 * Convert string into a clean URL slug
 */
export const linkify = (str: string): string =>
  str
    .trim()
    .toLowerCase()
    .normalize('NFKD') // handle accents (e.g. é → e)
    .replace(/[^\p{L}\p{N}\s-]/gu, '') // Unicode-safe remove non-alphanumerics
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

/**
 * Extract a UUID from the end of a string, if present
 */
export function extractUuidFromParam(param: string): string | null {
  const uuidPattern = /[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
  const match = param.match(uuidPattern);
  return match ? match[0] : null;
}

/**
 * Extract the slug/title part from a param, removing the trailing UUID
 */
export function extractSlugFromParam(param: string): string | null {
  const uuidPattern = /-[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
  const title = param.replace(uuidPattern, '');
  return title || null;
}

/**
 * Convert a URL-safe Base64 string to a Uint8Array
 */
export const urlBase64ToUint8Array = (base64String: string): Uint8Array => {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  return Uint8Array.from([...rawData].map((c) => c.charCodeAt(0)));
};

/**
 * Convert an ArrayBuffer to a Base64-encoded string
 */
export const arrayBufferToBase64 = (buffer: ArrayBuffer): string => {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i] ?? 0);
  }
  return btoa(binary);
};
