import type { Metadata } from 'next';
import { Geist, JetBrains_Mono, Geist_Mono } from 'next/font/google';
import { ProviderMantine } from '@repo/ui';
import { ColorSchemeScript, mantineHtmlProps } from '@mantine/core';
import { APP_DESC, APP_NAME } from '@atlas/constants/app';
import { mantineTheme } from '@atlas/theme';
import { getAppResolver } from '@atlas/resolver';
import { DEFAULT_COLOR_SCHEME } from '@atlas/constants/theme';
import { ProviderAuth } from '@repo/ui';
import { ProviderRouteProtection } from '@repo/ui';
import { protectedRoutes } from '@atlas/constants/routes';
import { getOSTheme } from '@repo/utils';

import './globals.css';

// Import styles of packages that you've installed.
// All packages except `@mantine/hooks` require styles imports
import '@mantine/core/styles.css';
import '@mantine/dates/styles.css';
// ‼️ import schedule styles after core and dates package styles
import '@mantine/schedule/styles.css';
import '@mantine/notifications/styles.css';

const fontDefault = Geist({
  variable: '--font-default',
  subsets: ['latin'],
});

const fontDefaultHeading = JetBrains_Mono({
  variable: '--font-default-heading',
  subsets: ['latin'],
});

const fontDefaultMono = Geist_Mono({
  variable: '--font-default-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: { default: APP_NAME, template: `%s - ${APP_NAME}` },
  description: APP_DESC,
  robots: {
    index: false,
    follow: false,
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const resolvedColorScheme = getOSTheme(DEFAULT_COLOR_SCHEME, DEFAULT_COLOR_SCHEME, {
    inServer: true,
  });

  return (
    <html
      lang="en"
      {...mantineHtmlProps}
      data-mantine-color-scheme={DEFAULT_COLOR_SCHEME}
      className={`${fontDefault.variable} ${fontDefaultHeading.variable} ${fontDefaultMono.variable} h-full antialiased`}
    >
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />

        {/* General Web App Metadata */}
        <meta name="application-name" content={APP_NAME} />

        <meta name="theme-color" content={resolvedColorScheme} />
        {/* <meta name="theme-color" content={'#b08e67'} /> */}

        <meta name="background-color" content={resolvedColorScheme} />
        {/* <meta name="background-color" content={'#b08e67'} /> */}

        {/* Apple Web App Tags */}
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content={APP_NAME} />

        {/* Misc. Mobile Enhancements */}
        <meta name="format-detection" content="telephone=no" />
        <meta name="mobile-web-app-capable" content="yes" />

        {/* Icons */}
        <link
          rel="icon"
          type="image/png"
          sizes="32x32"
          href="/images/brand/icon/web-app-manifest-192x192.png"
        />

        <link rel="manifest" href="/manifest.webmanifest" crossOrigin="use-credentials" />

        <ColorSchemeScript defaultColorScheme={DEFAULT_COLOR_SCHEME} />
      </head>

      <body className="min-h-full flex flex-col">
        <RootWrapper>{children}</RootWrapper>
      </body>
    </html>
  );
}

function RootWrapper({ children }: { children: React.ReactNode }) {
  return (
    <ProviderMantine
      options={{ withNotifications: true }}
      colorScheme={DEFAULT_COLOR_SCHEME}
      defaultColorScheme={DEFAULT_COLOR_SCHEME}
      theme={mantineTheme}
      cssVariablesResolver={getAppResolver}
    >
      <ProviderAuth>
        <ProviderRouteProtection protectedAppRoutes={protectedRoutes}>
          <>{children}</>
        </ProviderRouteProtection>
      </ProviderAuth>
    </ProviderMantine>
  );
}
