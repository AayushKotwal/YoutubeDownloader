import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Youtube Downloader',
  description: 'Download YouTube videos and audio. No sign-up. No limits. Just paste.',
  openGraph: {
    title: 'Youtube Downloader',
    description: 'Download YouTube videos and audio. No sign-up. No limits. Just paste.',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'Youtube Downloader',
    description: 'Download YouTube videos and audio. No sign-up. No limits. Just paste.',
  },
};

export const viewport: Viewport = {
  themeColor: '#0F0F0F',
  colorScheme: 'dark',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className="bg-yt-black text-text-primary min-h-screen antialiased"
        style={{ backgroundColor: '#0F0F0F', fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif' }}
      >
        <main className="min-h-screen relative">{children}</main>
      </body>
    </html>
  );
}