import { getOSTheme, linkify } from '@repo/utils';
import { DEFAULT_COLOR_SCHEME } from '@atlas/constants/theme';
import { APP_DESC, APP_NAME } from '@atlas/constants/app';
import { AUTH_ROUTE } from '@repo/constants';

export const dynamic = 'force-dynamic';

export async function GET() {
  const resolvedColorScheme = getOSTheme(DEFAULT_COLOR_SCHEME, DEFAULT_COLOR_SCHEME, {
    inServer: true,
  });

  const manifest = {
    id: linkify(APP_NAME),
    name: APP_NAME,
    short_name: APP_NAME,
    description: APP_DESC,
    lang: 'en',
    dir: 'ltr',
    scope: '/',
    start_url: AUTH_ROUTE.REDIRECT,
    display: 'standalone',
    display_override: ['window-controls-overlay', 'standalone'],
    theme_color: resolvedColorScheme,
    // theme_color: '#b08e67',
    background_color: resolvedColorScheme,
    // background_color: '#b08e67',
    orientation: 'portrait-primary',
    categories: ['productivity'],
    prefer_related_applications: false,
    launch_handler: {
      client_mode: ['navigate-existing', 'auto'],
    },
    screenshots: [
      {
        src: '/images/screenshots/manifest/desktop/pave-month.png',
        sizes: '1920x1080',
        type: 'image/png',
        form_factor: 'wide',
        label: 'Pave (Month View)',
      },
      {
        src: '/images/screenshots/manifest/mobile/pave-month.png',
        sizes: '391x860',
        type: 'image/png',
        form_factor: 'narrow',
        label: 'Pave (Month View)',
      },
    ],
    icons: [
      {
        src: '/images/brand/icon/web-app-manifest-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/images/brand/icon/web-app-manifest-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
    ],
  };

  return new Response(JSON.stringify(manifest), {
    headers: {
      'Content-Type': 'application/manifest+json',
    },
  });
}
