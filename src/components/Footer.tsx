import { Link } from 'react-router-dom';
import { NgwatanoLogo } from './NgwatanoLogo';
import { KILIFI_CONSTITUENCIES } from '../data/kilifiGeography';

export function Footer() {
  return (
    <footer className="bg-[#0B1220] text-slate-300 border-t border-white/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/10">
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="h-12 px-2.5 py-2 rounded-md bg-white text-[#0B1220] flex items-center justify-center shrink-0">
                <NgwatanoLogo
                  variant="mark"
                  className="h-8 w-auto text-[#0B1220]"
                />
              </div>
              <div className="leading-tight">
                <span className="font-display text-xl font-bold text-white tracking-tight block">
                  NGWATANO
                </span>
                <span className="text-xs font-medium text-slate-300 block">
                  The Kilifi Kamba Community
                </span>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-slate-400 max-w-md">
              Connecting Akamba families, traders, elders, and youth across all seven
              Kilifi constituencies through community welfare and accountable civic
              leadership.
            </p>
            <p className="text-xs text-[#E3B84F] font-medium">
              Unity · Leadership · Community Welfare
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="font-display text-sm font-semibold text-white">
              Civic Directory
            </h3>
            <ul className="space-y-1 text-sm">
              <li>
                <Link to="/aspirants" className="inline-flex items-center min-h-[40px] sm:min-h-0 py-1 text-slate-400 hover:text-white transition-colors">
                  Aspirants Directory
                </Link>
              </li>
              <li>
                <Link to="/events" className="inline-flex items-center min-h-[40px] sm:min-h-0 py-1 text-slate-400 hover:text-white transition-colors">
                  Kilifi Baraza Calendar
                </Link>
              </li>
              <li>
                <Link to="/about" className="inline-flex items-center min-h-[40px] sm:min-h-0 py-1 text-slate-400 hover:text-white transition-colors">
                  Charter &amp; Committee
                </Link>
              </li>
              <li>
                <Link to="/join" className="inline-flex items-center min-h-[40px] sm:min-h-0 py-1 text-slate-400 hover:text-white transition-colors">
                  Ward Registration
                </Link>
              </li>
              <li>
                <Link to="/admin" className="inline-flex items-center min-h-[40px] sm:min-h-0 py-1 text-slate-400 hover:text-white transition-colors">
                  Community Admin
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="font-display text-sm font-semibold text-white">
              Kilifi County Chapters
            </h3>
            <div className="flex flex-wrap gap-x-3 gap-y-2 text-sm">
              {KILIFI_CONSTITUENCIES.map((c, i) => (
                <span key={c.name} className="inline-flex items-center gap-3">
                  <Link
                    to={`/aspirants?constituency=${encodeURIComponent(c.name)}`}
                    className="py-1 text-slate-400 hover:text-[#E3B84F] transition-colors"
                  >
                    {c.name}
                  </Link>
                  {i < KILIFI_CONSTITUENCIES.length - 1 && (
                    <span aria-hidden="true" className="text-slate-700">
                      ·
                    </span>
                  )}
                </span>
              ))}
            </div>
            <div className="pt-3">
              <Link
                to="/join"
                className="inline-flex items-center justify-center px-4 py-2.5 min-h-[44px] rounded-md bg-[#C69722] text-[#0B1220] text-sm font-bold hover:bg-[#AD8218] transition-colors whitespace-nowrap"
              >
                Register as a Member
              </Link>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            &copy; {new Date().getFullYear()} The Kilifi Kamba Community (&ldquo;Ngwatano&rdquo;).
            All rights reserved.
          </p>
          <p>One Community · One Voice · One Future</p>
        </div>
      </div>
    </footer>
  );
}
