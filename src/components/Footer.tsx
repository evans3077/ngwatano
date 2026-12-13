import { Link } from 'react-router-dom';
import { NgwatanoLogo } from './NgwatanoLogo';
import { KILIFI_CONSTITUENCIES } from '../data/kilifiGeography';

export function Footer() {
  return (
    <footer className="bg-[#0B1220] text-slate-300 border-t border-white/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 md:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 lg:gap-10 pb-4 md:pb-10 border-b border-white/10">
          {/* Brand Summary */}
          <div className="md:col-span-5 space-y-2 md:space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 md:gap-3">
                <NgwatanoLogo
                  variant="mark"
                  className="h-7 md:h-9 w-auto text-[#E3B84F] shrink-0"
                />
                <div className="leading-tight">
                  <span className="font-display text-base md:text-xl font-bold text-white tracking-tight block">
                    NGWATANO
                  </span>
                  <span className="text-[11px] md:text-xs font-medium text-slate-300 block">
                    The Kilifi Kamba Community
                  </span>
                </div>
              </div>

              <Link
                to="/join"
                className="md:hidden inline-flex items-center justify-center px-3 py-1.5 min-h-[38px] rounded-md bg-[#C69722] text-[#0B1220] text-xs font-bold hover:bg-[#AD8218] transition-colors whitespace-nowrap shrink-0"
              >
                Join Chapter
              </Link>
            </div>

            <p className="text-xs sm:text-sm leading-relaxed text-slate-400 max-w-md">
              Connecting Akamba families, traders, elders, and youth across all seven
              Kilifi constituencies through welfare and accountable leadership.
            </p>
            <p className="hidden md:block text-xs text-[#E3B84F] font-medium">
              Unity · Leadership · Community Welfare
            </p>
          </div>

          {/* Mobile: Compact 2-Column Directory + Chapters | Desktop: Side-by-side 3 + 4 Cols */}
          <div className="md:col-span-7 grid grid-cols-2 md:grid-cols-7 gap-4 md:gap-6">
            <div className="md:col-span-3 space-y-1.5">
              <h3 className="font-display text-xs sm:text-sm font-semibold text-white">
                Directory
              </h3>
              <ul className="space-y-0.5 text-xs sm:text-sm">
                <li>
                  <Link
                    to="/aspirants"
                    className="inline-flex items-center py-0.5 min-h-[32px] md:min-h-0 text-slate-400 hover:text-white transition-colors"
                  >
                    Aspirants
                  </Link>
                </li>
                <li>
                  <Link
                    to="/events"
                    className="inline-flex items-center py-0.5 min-h-[32px] md:min-h-0 text-slate-400 hover:text-white transition-colors"
                  >
                    Baraza Calendar
                  </Link>
                </li>
                <li>
                  <Link
                    to="/about"
                    className="inline-flex items-center py-0.5 min-h-[32px] md:min-h-0 text-slate-400 hover:text-white transition-colors"
                  >
                    Charter &amp; Leads
                  </Link>
                </li>
                <li>
                  <Link
                    to="/join"
                    className="inline-flex items-center py-0.5 min-h-[32px] md:min-h-0 text-slate-400 hover:text-white transition-colors"
                  >
                    Ward Registration
                  </Link>
                </li>
                <li>
                  <Link
                    to="/admin"
                    className="inline-flex items-center py-0.5 min-h-[32px] md:min-h-0 text-slate-400 hover:text-white transition-colors"
                  >
                    Admin
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-1.5">
              <h3 className="font-display text-xs sm:text-sm font-semibold text-white">
                Kilifi Chapters
              </h3>
              <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-x-2.5 gap-y-0 sm:gap-y-1.5 text-xs sm:text-sm">
                {KILIFI_CONSTITUENCIES.map((c, i) => (
                  <span key={c.name} className="inline-flex items-center gap-2.5">
                    <Link
                      to={`/aspirants?constituency=${encodeURIComponent(c.name)}`}
                      className="inline-flex items-center py-0.5 min-h-[30px] md:min-h-0 text-slate-400 hover:text-[#E3B84F] transition-colors"
                    >
                      {c.name}
                    </Link>
                    {i < KILIFI_CONSTITUENCIES.length - 1 && (
                      <span aria-hidden="true" className="hidden sm:inline text-slate-700">
                        ·
                      </span>
                    )}
                  </span>
                ))}
              </div>
              <div className="hidden md:block pt-3">
                <Link
                  to="/join"
                  className="inline-flex items-center justify-center px-4 py-2.5 min-h-[44px] rounded-md bg-[#C69722] text-[#0B1220] text-sm font-bold hover:bg-[#AD8218] transition-colors whitespace-nowrap"
                >
                  Register as a Member
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-3 md:pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1.5 sm:gap-4 text-[11px] sm:text-xs text-slate-500">
          <p>
            &copy; {new Date().getFullYear()} The Kilifi Kamba Community (&ldquo;Ngwatano&rdquo;).
          </p>
          <p className="text-[#E3B84F]/85 sm:text-slate-500">
            Unity · Leadership · Community Welfare
          </p>
        </div>
      </div>
    </footer>
  );
}
