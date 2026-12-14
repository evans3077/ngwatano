import { ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { OFFICIAL_TAGLINE } from '../data/communityLeadership';
import { NGWATANO_YOUTUBE_CHANNEL } from '../data/communityMedia';
import { KILIFI_CONSTITUENCIES } from '../data/kilifiGeography';
import { YouTubeIcon } from './BrandIcons';
import { NgwatanoLogo } from './NgwatanoLogo';

export function Footer() {
  return (
    <footer className="bg-[#141C2B] text-[#EDE6D8] border-t border-white/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 md:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 lg:gap-10 pb-4 md:pb-10 border-b border-white/10">
          {/* Brand Summary */}
          <div className="md:col-span-5 space-y-2.5 md:space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 md:gap-3">
                <NgwatanoLogo
                  variant="mark"
                  className="h-7 md:h-9 w-auto text-[#F0C75E] shrink-0"
                />
                <div className="leading-tight">
                  <span className="font-display text-base md:text-xl font-bold text-white tracking-tight block">
                    NGWATANO
                  </span>
                  <span className="text-[11px] md:text-xs font-medium text-[#DFD8C8] block">
                    The Kilifi Kamba Community
                  </span>
                </div>
              </div>

              <Link
                to="/join"
                className="md:hidden inline-flex items-center justify-center px-3 py-1.5 min-h-[38px] rounded-md bg-[#D4A12A] text-[#141C2B] text-xs font-bold hover:bg-[#B8881B] transition-colors whitespace-nowrap shrink-0"
              >
                Join Chapter
              </Link>
            </div>

            <p className="text-xs sm:text-sm leading-relaxed text-[#CFC7B7] max-w-md">
              Connecting Akamba families, traders, elders, and youth across all seven
              Kilifi constituencies through welfare and accountable leadership.
            </p>

            <p className="text-[11px] sm:text-xs text-[#F0C75E] font-semibold tracking-[0.06em]">
              {OFFICIAL_TAGLINE}
            </p>

            <div className="pt-0.5">
              <a
                href={NGWATANO_YOUTUBE_CHANNEL.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3 py-1.5 min-h-[38px] rounded-md border border-white/15 bg-[#1C2638] text-xs font-semibold text-[#FAF6EE] hover:border-[#D4A12A] hover:text-[#F0C75E] transition-colors"
              >
                <YouTubeIcon className="w-4 h-4 shrink-0" />
                <span>YouTube: {NGWATANO_YOUTUBE_CHANNEL.name}</span>
                <ExternalLink className="w-3 h-3 opacity-80 shrink-0" />
              </a>
            </div>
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
                    className="inline-flex items-center py-0.5 min-h-[32px] md:min-h-0 text-[#CFC7B7] hover:text-white transition-colors"
                  >
                    Aspirants
                  </Link>
                </li>
                <li>
                  <Link
                    to="/events"
                    className="inline-flex items-center py-0.5 min-h-[32px] md:min-h-0 text-[#CFC7B7] hover:text-white transition-colors"
                  >
                    Baraza Calendar
                  </Link>
                </li>
                <li>
                  <Link
                    to="/about#leadership"
                    className="inline-flex items-center py-0.5 min-h-[32px] md:min-h-0 text-[#CFC7B7] hover:text-white transition-colors"
                  >
                    Leadership &amp; Charter
                  </Link>
                </li>
                <li>
                  <Link
                    to="/join"
                    className="inline-flex items-center py-0.5 min-h-[32px] md:min-h-0 text-[#CFC7B7] hover:text-white transition-colors"
                  >
                    Ward Registration
                  </Link>
                </li>
                <li>
                  <Link
                    to="/admin"
                    className="inline-flex items-center py-0.5 min-h-[32px] md:min-h-0 text-[#CFC7B7] hover:text-white transition-colors"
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
                      className="inline-flex items-center py-0.5 min-h-[30px] md:min-h-0 text-[#CFC7B7] hover:text-[#F0C75E] transition-colors"
                    >
                      {c.name}
                    </Link>
                    {i < KILIFI_CONSTITUENCIES.length - 1 && (
                      <span aria-hidden="true" className="hidden sm:inline text-white/25">
                        ·
                      </span>
                    )}
                  </span>
                ))}
              </div>
              <div className="hidden md:block pt-3">
                <Link
                  to="/join"
                  className="inline-flex items-center justify-center px-4 py-2.5 min-h-[44px] rounded-md bg-[#D4A12A] text-[#141C2B] text-sm font-bold hover:bg-[#B8881B] transition-colors whitespace-nowrap"
                >
                  Register as a Member
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-3 md:pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1.5 sm:gap-4 text-[11px] sm:text-xs text-[#BFB6A4]">
          <p>
            &copy; {new Date().getFullYear()} The Kilifi Kamba Community (&ldquo;Ngwatano&rdquo;).
          </p>
          <p className="text-[#F0C75E] font-medium tracking-[0.05em]">
            {OFFICIAL_TAGLINE}
          </p>
        </div>
      </div>
    </footer>
  );
}
