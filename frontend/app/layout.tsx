import React from 'react';
import type { Metadata, Viewport } from 'next';
import AppShell from '@/components/AppShell';
import '@/index.css';

export const metadata: Metadata = {
  title: 'IGNITE - Technical Innovation Club',
  description:
    'Official website of IGNITE - The Technical Innovation Club. Empowering students through technology, innovation, and collaboration.',
  metadataBase: new URL('https://www.igniteclub.tech'),
  icons: {
    icon: '/image.png',
  },
  openGraph: {
    type: 'website',
    url: 'https://www.igniteclub.tech/',
    title: 'IGNITE - Technical Innovation Club',
    description: 'Empowering students through technology, innovation, and collaboration.',
    images: ['/igu.webp'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'IGNITE - Technical Innovation Club',
    description: 'Empowering students through technology, innovation, and collaboration.',
    images: ['/igu.webp'],
  },
};

export const viewport: Viewport = {
  themeColor: '#0b0f14',
  width: 'device-width',
  initialScale: 1,
};

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('ignite-theme');
    var theme = (stored === 'light' || stored === 'dark') ? stored : 'dark';
    var root = document.documentElement;
    root.setAttribute('data-theme', theme);
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'dark');
    document.documentElement.classList.add('dark');
  }
})();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme="dark" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&family=Newsreader:ital,opsz,wght@1,6..72,400;1,6..72,500;1,6..72,600&family=Space+Grotesk:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased overflow-x-hidden" suppressHydrationWarning>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
