import { RootProvider } from 'fumadocs-ui/provider/next';
import './global.css';
import { IBM_Plex_Sans, JetBrains_Mono, Poppins } from 'next/font/google';
import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import { appName, siteUrl } from '@/lib/shared';
import { FloatingBuddyButton } from '@/components/header/header-actions';

const plex = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-plex',
});
const poppins = Poppins({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-poppins',
});
const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-jetbrains',
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: appName, template: `%s · ${appName}` },
  description:
    'Build on MST Blockchain — network settings, quickstarts, protocol concepts, JSON-RPC reference, SDKs and production guides for the EVM-compatible MST Layer 1.',
  icons: { icon: '/brand/mst-mark.svg' },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0e0c0b' },
  ],
};

const plausibleDomain = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      className={`${plex.variable} ${poppins.variable} ${jetbrains.variable} font-sans`}
      suppressHydrationWarning
    >
      <body className="flex flex-col min-h-screen antialiased">
        {plausibleDomain && (
          <Script
            defer
            data-domain={plausibleDomain}
            src="https://plausible.io/js/script.tagged-events.js"
            strategy="afterInteractive"
          />
        )}
        <RootProvider theme={{ defaultTheme: 'light', enableSystem: false }}>
          {children}
          <FloatingBuddyButton />
        </RootProvider>
      </body>
    </html>
  );
}
