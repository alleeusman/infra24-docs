import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { Provider } from '@/components/provider';
import { site } from '@/lib/site';
import { isPreviewBuild } from '@/lib/status';
import './global.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains-mono' });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.docsName, template: `%s | ${site.docsName}` },
  description: site.description,
  applicationName: site.docsName,
  openGraph: { type: 'website', siteName: site.docsName, url: site.url },
  twitter: { card: 'summary_large_image' },
  // Preview builds may contain unreleased content: keep them out of search engines.
  robots: isPreviewBuild ? { index: false, follow: false } : undefined,
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#0b0c0e' },
    { media: '(prefers-color-scheme: light)', color: '#f6f7f8' },
  ],
};

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`} suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        <Provider>{children}</Provider>
      </body>
    </html>
  );
}
