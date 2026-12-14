import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { scheduleScrollToSection } from '../utils/scroll';

export function Layout({ children }) {
  const location = useLocation();

  useEffect(() => {
    const targetId = location.state?.scrollTo;
    if (targetId) {
      // Wait for route content to mount and paint before smooth scrolling
      return scheduleScrollToSection(targetId, { delayMs: 60 });
    }

    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname, location.state]);

  return (
    <div className="flex min-h-screen flex-col bg-emmf-offwhite text-emmf-plum">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-emmf-coral focus:px-4 focus:py-2 focus:font-bold focus:text-white focus:shadow-lg"
      >
        Skip to main content
      </a>

      <Navbar />

      <main id="main-content" className="flex-1">
        {children}
      </main>

      <Footer />
    </div>
  );
}
