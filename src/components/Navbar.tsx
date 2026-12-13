import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ArrowRight, Megaphone, Menu, X } from 'lucide-react';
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
  const [mobileOpen, setMobileOpen] = useState(false);
  const [announcement, setAnnouncement] = useState<CommunityAnnouncement>(
    () => loadDatabase().announcement
  );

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
      {/* Subtle Top Community Announcement Bar */}
      {announcement.enabled && announcement.text.trim() && (
        <div className="bg-black text-slate-100 border-b border-[#FACC15]/30">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2 flex items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-2.5 min-w-0">
              <Megaphone className="w-3.5 h-3.5 text-[#FACC15] shrink-0" />
              <p className="truncate font-medium text-slate-100">
                {announcement.text}
              </p>
            </div>
            {announcement.linkLabel && announcement.linkTo && (
              <Link
                to={announcement.linkTo}
                className="inline-flex items-center gap-1 text-[#FACC15] font-semibold hover:underline whitespace-nowrap shrink-0"
              >
                <span>{announcement.linkLabel}</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Sticky Main Header */}
      <header className="sticky top-0 z-40 bg-[#070B14] border-b border-white/10 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Framing */}
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-3 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FACC15] rounded"
          >
            <div className="h-10 px-1.5 py-1 rounded-md bg-black border border-[#FACC15]/40 flex items-center justify-center shrink-0">
              <img
                src="/images/logo.jpeg"
                alt="The Kilifi Kamba Community — Ngwatano"
                referrerPolicy="no-referrer"
                className="h-full w-auto object-contain"
              />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-display text-base sm:text-lg font-bold tracking-tight text-white">
                NGWATANO
              </span>
              <span className="hidden sm:block text-[11px] font-medium text-[#FACC15]">
                The Kilifi Kamba Community
              </span>
            </div>
          </Link>

          {/* Zone 2: Primary Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FACC15] ${
                    isActive
                      ? 'text-[#FACC15] border-[#FACC15]'
                      : 'text-slate-300 border-transparent hover:text-white hover:border-white/30'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Single Primary CTA + Mobile Toggle */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/join"
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 min-h-[40px] rounded-lg bg-[#FACC15] text-[#070B14] text-sm font-semibold hover:bg-[#EAB308] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FACC15]"
            >
              Join Ngwatano
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-white/15 text-slate-200 hover:bg-white/10 transition-colors focus-visible:outline-2 focus-visible:outline-[#FACC15]"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden bg-[#0A0F1C] border-t border-white/10 px-4 py-4 space-y-1"
          >
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-3 rounded-lg text-base font-medium min-h-[44px] transition-colors ${
                    isActive
                      ? 'bg-white/10 text-[#FACC15]'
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
                className="flex items-center justify-center w-full px-4 py-3 min-h-[44px] rounded-lg bg-[#FACC15] text-[#070B14] text-base font-semibold hover:bg-[#EAB308] transition-colors"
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
