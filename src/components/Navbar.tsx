import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowRight, Megaphone, Menu, X } from 'lucide-react';
import { NgwatanoLogo } from './NgwatanoLogo';
import { useRootReadingProgress } from '../hooks/useScrollEditorial';
import { loadDatabase } from '../services/storageService';
import type { CommunityAnnouncement } from '../types/ngwatano';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/aspirants', label: 'Aspirants', end: false },
  { to: '/events', label: 'Events', end: false },
  { to: '/about', label: 'About', end: false },
  { to: '/admin', label: 'Admin', end: false },
];

export function Navbar() {
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showProgressBar, setShowProgressBar] = useState(false);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const [announcement, setAnnouncement] = useState<CommunityAnnouncement>(
    () => loadDatabase().announcement
  );

  useRootReadingProgress(progressBarRef, setShowProgressBar);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  useEffect(() => {
    const syncAnnouncement = () => {
      setAnnouncement(loadDatabase().announcement);
    };
    window.addEventListener('ngwatano-db-updated', syncAnnouncement);
    window.addEventListener('storage', syncAnnouncement);
    return () => {
      window.removeEventListener('ngwatano-db-updated', syncAnnouncement);
      window.removeEventListener('storage', syncAnnouncement);
    };
  }, []);

  return (
    <>
      {/* Top Official Community Notice Strip (non-sticky so mobile chrome stays minimal) */}
      {announcement.enabled && announcement.text.trim() && (
        <div className="bg-[#10192D] text-slate-100 border-b border-white/10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-1 sm:py-2 flex items-center justify-between gap-2.5 sm:gap-4 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <Megaphone className="w-3.5 h-3.5 text-[#C69722] shrink-0" />
              <p className="truncate font-medium text-slate-200">
                {announcement.text}
              </p>
            </div>
            {announcement.linkLabel && announcement.linkTo && (
              <Link
                to={announcement.linkTo}
                className="inline-flex items-center gap-1 py-0.5 px-1.5 sm:px-2 text-[#E3B84F] font-semibold hover:underline whitespace-nowrap shrink-0"
              >
                <span className="sm:hidden">Dates</span>
                <span className="hidden sm:inline">{announcement.linkLabel}</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Sticky Main Header — 3-Zone Architectural Contract */}
      <header className="sticky top-0 z-40 bg-[#0B1220]/98 backdrop-blur-sm border-b border-white/10 text-white">
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 bottom-0 h-[2px] transition-opacity duration-200 ${
            showProgressBar ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div
            ref={progressBarRef}
            className="h-full w-full bg-[#C69722] origin-left will-change-transform"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-12 md:h-16 flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Monochrome Crest + Single-Line Wordmark */}
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2 sm:gap-3 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C69722] rounded"
          >
            <NgwatanoLogo
              variant="mark"
              className="h-6 sm:h-7 w-auto text-[#E3B84F] shrink-0"
            />
            <span className="font-display text-lg font-bold tracking-tight text-white">
              NGWATANO
            </span>
          </Link>

          {/* Zone 2: Primary Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center md:gap-4 lg:gap-7 text-sm font-medium"
          >
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `inline-flex items-center whitespace-nowrap shrink-0 py-2 min-h-[42px] lg:min-h-0 border-b-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C69722] ${
                    isActive
                      ? 'text-[#E3B84F] border-[#C69722]'
                      : 'text-slate-300 border-transparent hover:text-white hover:border-white/30'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Single Primary CTA + Mobile Toggle */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <Link
              to="/join"
              className="hidden sm:inline-flex items-center justify-center md:px-3.5 lg:px-4 px-4 py-2 min-h-[44px] lg:min-h-[40px] rounded-md bg-[#C69722] text-[#0B1220] text-sm font-bold hover:bg-[#AD8218] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C69722]"
            >
              Join Ngwatano
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-md border border-white/15 text-slate-200 hover:bg-white/10 transition-colors focus-visible:outline-2 focus-visible:outline-[#C69722]"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden bg-[#10192D] border-t border-white/10 px-4 py-4 space-y-1 max-h-[calc(100dvh-4rem)] overflow-y-auto"
          >
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-3 rounded-md text-base font-medium min-h-[44px] transition-colors ${
                    isActive
                      ? 'bg-white/10 text-[#E3B84F]'
                      : 'text-slate-200 hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-2">
              <Link
                to="/join"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center w-full px-4 py-3 min-h-[44px] rounded-md bg-[#C69722] text-[#0B1220] text-base font-bold hover:bg-[#AD8218] transition-colors"
              >
                Join Ngwatano
              </Link>
            </div>
          </nav>
        )}
      </header>
    </>
  );
}
