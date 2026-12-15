import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowRight, Eye, Megaphone, Menu, X } from 'lucide-react';
import { NgwatanoLogo } from './NgwatanoLogo';
import { useRootReadingProgress } from '../hooks/useScrollEditorial';
import { loadDatabase } from '../services/storageService';
import type { CommunityAnnouncement } from '../types/ngwatano';
import { useReadingComfort } from '../utils/displayPreferences';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/aspirants', label: 'Aspirants', end: false },
  { to: '/gallery', label: 'Gallery', end: false },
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
  const [comfortMode, toggleComfortMode] = useReadingComfort();
  const isEnhanced = comfortMode === 'enhanced';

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
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2.5 focus:rounded-md focus:bg-[#FFE066] focus:text-[#0B111C] focus:text-sm focus:font-bold focus:shadow-lg"
      >
        Skip to main content
      </a>

      {/* Top Official Community Notice & Reading Comfort Strip (non-sticky so mobile chrome stays minimal) */}
      <div className="bg-[#F1EAD9] text-[#0B111C] border-b border-[#B5AA94]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-1.5 sm:py-2 flex items-center justify-between gap-2 sm:gap-4 text-xs">
          {announcement.enabled && announcement.text.trim() ? (
            <div className="flex items-center gap-2 min-w-0">
              <Megaphone className="w-3.5 h-3.5 text-[#5B3D00] shrink-0" />
              <p className="truncate font-medium text-[#0B111C]">
                {announcement.text}
              </p>
              {announcement.linkLabel && announcement.linkTo && (
                <Link
                  to={announcement.linkTo}
                  className="hidden sm:inline-flex items-center gap-1 py-0.5 px-1.5 text-[#0D3456] font-bold underline decoration-[#0D3456]/60 underline-offset-2 hover:text-[#0B111C] whitespace-nowrap shrink-0"
                >
                  <span>{announcement.linkLabel}</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              )}
            </div>
          ) : (
            <p className="truncate font-medium text-[#0B111C]">
              The Kilifi Kamba Community
            </p>
          )}

          <div className="flex items-center gap-2 shrink-0">
            {announcement.enabled &&
              announcement.text.trim() &&
              announcement.linkLabel &&
              announcement.linkTo && (
                <Link
                  to={announcement.linkTo}
                  className="sm:hidden inline-flex items-center gap-1 py-1 px-1.5 text-[#0D3456] font-bold underline decoration-[#0D3456]/60 underline-offset-2 whitespace-nowrap shrink-0"
                >
                  <span>Dates</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              )}

            <button
              type="button"
              onClick={toggleComfortMode}
              aria-pressed={isEnhanced}
              title="Switch between normal text and larger high-contrast text"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] sm:min-h-[32px] rounded border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isEnhanced
                  ? 'bg-[#0D1524] text-[#FFE066] border-[#0D1524]'
                  : 'bg-white text-[#0B111C] border-[#6B6252] hover:border-[#0B111C] hover:bg-[#FBF8F1]'
              }`}
            >
              <Eye className="w-3.5 h-3.5 shrink-0" />
              <span className="sm:hidden">
                {isEnhanced ? 'Aa+ On' : 'Aa+ Larger Text'}
              </span>
              <span className="hidden sm:inline">
                {isEnhanced ? 'Aa+ Extra Contrast: On' : 'Aa+ Larger Text'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Sticky Main Header — 3-Zone Architectural Contract */}
      <header className="sticky top-0 z-40 bg-[#0D1524] border-b border-white/25 text-white">
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 bottom-0 h-[3px] transition-opacity duration-200 ${
            showProgressBar ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div
            ref={progressBarRef}
            className="h-full w-full bg-[#F7D154] origin-left will-change-transform"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-12 md:h-16 flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Monochrome Crest + Single-Line Wordmark */}
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2 sm:gap-3 whitespace-nowrap shrink-0 rounded"
          >
            <NgwatanoLogo
              variant="mark"
              className="h-6 sm:h-7 w-auto text-[#F7D154] shrink-0"
            />
            <span className="font-display text-lg font-bold tracking-tight text-white">
              NGWATANO
            </span>
          </Link>

          {/* Zone 2: Primary Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center md:gap-3.5 lg:gap-6 text-sm font-medium"
          >
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `inline-flex items-center whitespace-nowrap shrink-0 py-2 min-h-[42px] lg:min-h-0 border-b-2 transition-colors duration-150 ${
                    isActive
                      ? 'text-[#F7D154] border-[#F7D154] font-semibold'
                      : 'text-[#F4EFE4] border-transparent hover:text-white hover:border-white/60'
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
              className="hidden sm:inline-flex items-center justify-center md:px-3.5 lg:px-4 px-4 py-2 min-h-[44px] lg:min-h-[40px] rounded-md bg-[#E2AD24] text-[#0B111C] text-sm font-bold hover:bg-[#F0C042] transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              Join Ngwatano
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-md border border-white/45 text-white hover:bg-white/15 transition-colors"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden bg-[#152033] border-t border-white/25 px-4 py-4 space-y-1.5 max-h-[calc(100dvh-4rem)] overflow-y-auto"
          >
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block px-3.5 py-3 rounded-md text-base font-semibold min-h-[44px] transition-colors ${
                    isActive
                      ? 'bg-[#0D1524] text-[#F7D154] border border-[#F7D154]/60'
                      : 'text-[#F4EFE4] hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}

            <button
              type="button"
              onClick={toggleComfortMode}
              aria-pressed={isEnhanced}
              className={`w-full flex items-center justify-between gap-2 px-3.5 py-3 rounded-md border text-sm font-semibold min-h-[44px] transition-colors ${
                isEnhanced
                  ? 'bg-[#FFE066] text-[#0B111C] border-[#FFE066]'
                  : 'bg-[#0D1524] text-[#F4EFE4] border-white/40 hover:border-[#F7D154]'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <Eye className="w-4 h-4 shrink-0" />
                <span>Larger Text &amp; Max Contrast</span>
              </span>
              <span className="font-mono text-xs font-bold">
                {isEnhanced ? 'ON' : 'OFF'}
              </span>
            </button>

            <div className="pt-2">
              <Link
                to="/join"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center w-full px-4 py-3 min-h-[44px] rounded-md bg-[#E2AD24] text-[#0B111C] text-base font-bold hover:bg-[#F0C042] transition-colors"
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
