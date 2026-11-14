import type { QueryClient } from '@tanstack/react-query';
import { createRootRouteWithContext, HeadContent, Scripts } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { SiteNotFound } from '@/components/route-states';
import { THEME_COLOR, themeScript } from '@/lib/theme';
import { m } from '@/paraglide/messages';
import { getLocale } from '@/paraglide/runtime';
import appCss from '@/styles/app.css?url';

export interface RouterContext {
  queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<RouterContext>()({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
      { name: 'theme-color', content: THEME_COLOR.light },
      { title: m.site_title() },
      { name: 'description', content: m.site_description() },
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      { rel: 'icon', href: '/favicon.ico', sizes: '48x48' },
      { rel: 'icon', type: 'image/png', href: '/icon.png', sizes: '192x192' },
      { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
    ],
    scripts: [{ children: themeScript }],
  }),
  // The shell wraps every outcome of the root, so an error or a 404 still gets a full document.
  shellComponent: RootDocument,
  notFoundComponent: SiteNotFound,
});

function RootDocument({ children }: Readonly<{ children: ReactNode }>) {
  return (
    // The theme script sets the class before hydration, so the attribute differs on purpose.
    <html lang={getLocale()} suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}
