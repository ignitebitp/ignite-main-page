'use client';

import React, { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Navbar from './Navbar';
import Footer from './Footer';
import AnimatedBackground from './AnimatedBackground';
import GrainOverlay from './GrainOverlay';
import MouseSpotlight from './MouseSpotlight';
import CommandMenu from './CommandMenu';
import { ThemeProvider } from '@/context/ThemeContext';
import { Analytics } from '@vercel/analytics/react';

// Scroll to top on route change
const ScrollToTop = () => {
  const pathname = usePathname();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const hideNav = pathname === '/exam';

  return (
    <ThemeProvider>
      <div
        className="min-h-screen relative transition-colors duration-200"
        style={{
          backgroundColor: 'var(--bg-primary)',
          color: 'var(--text-primary)',
        }}
      >
        <a href="#main-content" className="hs-skip-link">
          Skip to main content
        </a>
        <GrainOverlay />
        <MouseSpotlight />
        <AnimatedBackground />
        <ScrollToTop />
        <CommandMenu />
        {!hideNav && <Navbar />}
        <main id="main-content" className="relative z-10">
          {children}
        </main>
        {!hideNav && <Footer />}
        <Analytics />
      </div>
    </ThemeProvider>
  );
}
