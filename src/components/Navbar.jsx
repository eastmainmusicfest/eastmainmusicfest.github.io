import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { festivalConfig } from '../data/festivalConfig';
import { scheduleScrollToSection } from '../utils/scroll';
import { CloseIcon, MenuIcon, MusicNoteIcon } from './Icons';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pendingScrollCleanupRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Cancel any pending scheduled scroll on unmount
  useEffect(() => {
    return () => {
      if (pendingScrollCleanupRef.current) {
        pendingScrollCleanupRef.current();
      }
    };
  }, []);

  // Close mobile drawer on Escape or route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.state]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  /**
   * HashRouter-safe section navigation:
   * Avoids raw `<a href="#attendees">` which would overwrite the HashRouter path,
   * and defers scrolling until after the mobile drawer unmounts so iOS WebKit
   * never aborts or miscalculates the scroll target.
   */
  const handleSectionLink = (sectionId, event) => {
    if (event?.currentTarget && typeof event.currentTarget.blur === 'function') {
      event.currentTarget.blur();
    }
    const wasMobileOpen = mobileOpen;
    setMobileOpen(false);

    if (pendingScrollCleanupRef.current) {
      pendingScrollCleanupRef.current();
      pendingScrollCleanupRef.current = null;
    }

    if (location.pathname === '/') {
      pendingScrollCleanupRef.current = scheduleScrollToSection(sectionId, {
        delayMs: wasMobileOpen ? 30 : 0,
      });
    } else {
      navigate('/', { state: { scrollTo: sectionId, scrollNonce: Date.now() } });
    }
  };

  const handleHomeClick = (event) => {
    if (event?.currentTarget && typeof event.currentTarget.blur === 'function') {
      event.currentTarget.blur();
    }
    setMobileOpen(false);
    if (location.pathname === '/') {
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  };

  const navLinkBase =
    'rounded-lg px-3 py-2 text-sm font-semibold text-white/90 transition hover:bg-white/10 hover:text-white';

  return (
    <>
      {/* Tap-outside backdrop kept outside <header> so backdrop-blur never traps position:fixed */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-emmf-plum/60 backdrop-blur-[2px] lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <header className="sticky top-0 z-40 border-b border-white/10 bg-emmf-plum/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link
          to="/"
          onClick={handleHomeClick}
          className="group flex items-center gap-2.5 rounded-lg focus-visible:outline-none"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emmf-hero text-white shadow-glow transition-transform group-hover:scale-105">
            <MusicNoteIcon className="h-5 w-5" />
          </span>
          <span className="leading-none">
            <span className="block font-display text-sm font-black uppercase tracking-wider text-white sm:text-base">
              {festivalConfig.event.name}
            </span>
            <span className="mt-0.5 block text-[11px] font-semibold tracking-wide text-emmf-coral">
              OCT 9, 2027 • MASON, OH
            </span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
          <Link
            to="/"
            onClick={handleHomeClick}
            className={`${navLinkBase} ${location.pathname === '/' ? 'text-white' : ''}`}
          >
            Home
          </Link>
          <button
            type="button"
            onClick={(e) => handleSectionLink('attendees', e)}
            className={navLinkBase}
          >
            Attendees
          </button>
          <button
            type="button"
            onClick={(e) => handleSectionLink('musicians', e)}
            className={navLinkBase}
          >
            Musicians
          </button>
          <button
            type="button"
            onClick={(e) => handleSectionLink('involved', e)}
            className={navLinkBase}
          >
            Get Involved
          </button>
          <Link
            to="/support"
            className={`${navLinkBase} ${
              location.pathname === '/support' ? 'bg-white/15 text-white' : ''
            }`}
          >
            Support &amp; Donate
          </Link>
          <button
            type="button"
            onClick={(e) => handleSectionLink('faq', e)}
            className={navLinkBase}
          >
            FAQ
          </button>
        </nav>

        {/* Desktop Primary CTA */}
        <div className="hidden items-center gap-3 lg:flex">
          <Link
            to="/apply"
            className={`inline-flex items-center justify-center rounded-full px-5 py-2.5 font-display text-xs font-extrabold uppercase tracking-wider text-white shadow-glow transition hover:scale-[1.02] hover:brightness-110 ${
              location.pathname === '/apply'
                ? 'bg-emmf-coral ring-2 ring-white/60'
                : 'bg-emmf-cta'
            }`}
          >
            Apply to Perform
          </Link>
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 lg:hidden">
          <Link
            to="/apply"
            className="inline-flex items-center rounded-full bg-emmf-cta px-3.5 py-2 font-display text-[11px] font-extrabold uppercase tracking-wider text-white shadow-glow"
          >
            Apply
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-menu"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white transition hover:bg-white/15"
          >
            {mobileOpen ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Overlay Drawer (out of flow so opening/closing never shifts page height) */}
      {mobileOpen && (
        <nav
          id="mobile-nav-menu"
          aria-label="Mobile navigation"
          className="absolute inset-x-0 top-full z-40 max-h-[calc(100dvh-4.25rem)] overflow-y-auto border-b border-white/15 bg-emmf-plum px-4 pb-5 pt-3 shadow-2xl lg:hidden"
        >
          <div className="flex flex-col space-y-1">
            <Link
              to="/"
              onClick={handleHomeClick}
              className="rounded-xl px-4 py-3 text-base font-semibold text-white hover:bg-white/10"
            >
              Home
            </Link>
            <button
              type="button"
              onClick={(e) => handleSectionLink('attendees', e)}
              className="rounded-xl px-4 py-3 text-left text-base font-semibold text-white hover:bg-white/10"
            >
              Attendees
            </button>
            <button
              type="button"
              onClick={(e) => handleSectionLink('musicians', e)}
              className="rounded-xl px-4 py-3 text-left text-base font-semibold text-white hover:bg-white/10"
            >
              Musicians
            </button>
            <button
              type="button"
              onClick={(e) => handleSectionLink('involved', e)}
              className="rounded-xl px-4 py-3 text-left text-base font-semibold text-white hover:bg-white/10"
            >
              Get Involved
            </button>
            <Link
              to="/support"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-4 py-3 text-base font-semibold text-white hover:bg-white/10"
            >
              Support &amp; Donate
            </Link>
            <button
              type="button"
              onClick={(e) => handleSectionLink('faq', e)}
              className="rounded-xl px-4 py-3 text-left text-base font-semibold text-white hover:bg-white/10"
            >
              FAQ
            </button>
            <div className="pt-2">
              <Link
                to="/apply"
                onClick={() => setMobileOpen(false)}
                className="flex w-full items-center justify-center rounded-full bg-emmf-cta px-5 py-3 font-display text-xs font-extrabold uppercase tracking-wider text-white shadow-glow"
              >
                Apply to Perform (2027)
              </Link>
            </div>
          </div>
        </nav>
      )}
    </header>
    </>
  );
}
