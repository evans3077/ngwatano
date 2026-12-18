import { ExternalLink, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { COMMUNITY_HOME_STATEMENT, OFFICIAL_TAGLINE } from '../data/communityLeadership';
import { NGWATANO_YOUTUBE_CHANNEL } from '../data/communityMedia';
import { KILIFI_CONSTITUENCIES } from '../data/kilifiGeography';
import { useReadingComfort } from '../utils/displayPreferences';
import { YouTubeIcon } from './BrandIcons';
import { NgwatanoLogo } from './NgwatanoLogo';

export function Footer() {
  const [comfortMode, , setComfortMode] = useReadingComfort();

  return (
    <footer className="bg-[#0D1524] text-[#E2E8F0] border-t border-white/15">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-16 md:py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-7 md:gap-8 lg:gap-10 pb-7 md:pb-9 border-b border-white/15">
          {/* Brand Summary */}
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <NgwatanoLogo
                  variant="mark"
                  className="h-7 md:h-8 w-auto text-[#F7D154] shrink-0"
                />
                <div className="leading-tight">
                  <span className="font-display text-base md:text-lg font-bold text-white tracking-tight block">
                    NGWATANO
                  </span>
                  <span className="text-xs font-medium text-[#CBD5E1] block">
                    The Kilifi Kamba Community
                  </span>
                </div>
              </div>

              <Link
                to="/join"
                className="md:hidden inline-flex items-center justify-center px-3 py-1.5 min-h-[38px] rounded-md bg-[#E2AD24] text-[#0B111C] text-xs font-bold hover:bg-[#F0C042] transition-colors whitespace-nowrap shrink-0"
              >
                Join Chapter
              </Link>
            </div>

            <p className="text-xs sm:text-sm leading-relaxed text-[#CBD5E1] max-w-sm">
              {COMMUNITY_HOME_STATEMENT}
            </p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-0.5">
              <a
                href={NGWATANO_YOUTUBE_CHANNEL.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 py-1 text-xs font-semibold text-white hover:text-[#F7D154] transition-colors"
              >
                <YouTubeIcon className="w-4 h-4 shrink-0" />
                <span>{NGWATANO_YOUTUBE_CHANNEL.name}</span>
                <ExternalLink className="w-3 h-3 text-white/60 shrink-0" />
              </a>
              <span aria-hidden="true" className="hidden sm:inline text-white/25">
                ·
              </span>
              <Link
                to="/join"
                className="hidden md:inline-flex items-center text-xs font-semibold text-[#F7D154] hover:text-white transition-colors"
              >
                Register as a Member &rarr;
              </Link>
            </div>
          </div>

          {/* Grouped Navigation: Directory + Kilifi Chapters */}
          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-12 gap-6 sm:gap-8">
            <div className="sm:col-span-5 space-y-2.5">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#F7D154]">
                Directory
              </h2>
              <ul className="space-y-1 text-xs sm:text-sm">
                <li>
                  <Link
                    to="/aspirants"
                    className="inline-flex items-center py-1 md:py-0.5 text-[#E2E8F0] hover:text-[#F7D154] hover:underline transition-colors"
                  >
                    Aspirants Directory
                  </Link>
                </li>
                <li>
                  <Link
                    to="/gallery"
                    className="inline-flex items-center py-1 md:py-0.5 text-[#E2E8F0] hover:text-[#F7D154] hover:underline transition-colors"
                  >
                    Gallery &amp; Videos
                  </Link>
                </li>
                <li>
                  <Link
                    to="/events"
                    className="inline-flex items-center py-1 md:py-0.5 text-[#E2E8F0] hover:text-[#F7D154] hover:underline transition-colors"
                  >
                    Baraza Calendar
                  </Link>
                </li>
                <li>
                  <Link
                    to="/about#vmvo"
                    className="inline-flex items-center py-1 md:py-0.5 text-[#E2E8F0] hover:text-[#F7D154] hover:underline transition-colors"
                  >
                    Charter &amp; Objectives
                  </Link>
                </li>
                <li>
                  <Link
                    to="/about#leadership"
                    className="inline-flex items-center py-1 md:py-0.5 text-[#E2E8F0] hover:text-[#F7D154] hover:underline transition-colors"
                  >
                    Community Leadership
                  </Link>
                </li>
                <li>
                  <Link
                    to="/join"
                    className="inline-flex items-center py-1 md:py-0.5 text-[#E2E8F0] hover:text-[#F7D154] hover:underline transition-colors"
                  >
                    Ward Registration
                  </Link>
                </li>
                <li>
                  <Link
                    to="/admin"
                    className="inline-flex items-center py-1 md:py-0.5 text-[#CBD5E1] hover:text-[#F7D154] hover:underline transition-colors"
                  >
                    Admin Portal
                  </Link>
                </li>
              </ul>
            </div>

            <div className="sm:col-span-7 space-y-2.5">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#F7D154]">
                Kilifi Chapters
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-xs sm:text-sm">
                {KILIFI_CONSTITUENCIES.map((c) => (
                  <li key={c.name}>
                    <Link
                      to={`/aspirants?constituency=${encodeURIComponent(c.name)}`}
                      className="inline-flex items-center py-1 md:py-0.5 text-[#E2E8F0] hover:text-[#F7D154] hover:underline transition-colors"
                    >
                      {c.name}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    to="/aspirants?constituency=Countywide"
                    className="inline-flex items-center py-1 md:py-0.5 text-[#F7D154] hover:text-white hover:underline transition-colors font-medium"
                  >
                    Countywide Seats
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Utility Row: Copyright + Tagline + Compact Secondary Text-Size Control */}
        <div className="pt-5 flex flex-col-reverse md:flex-row md:items-center justify-between gap-4 text-xs text-[#CBD5E1]">
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 pr-12 md:pr-0">
            <p>
              &copy; {new Date().getFullYear()} The Kilifi Kamba Community (&ldquo;Ngwatano&rdquo;).
            </p>
            <span aria-hidden="true" className="hidden sm:inline text-white/25">
              ·
            </span>
            <p className="text-[#F7D154] font-semibold tracking-[0.05em]">
              {OFFICIAL_TAGLINE}
            </p>
          </div>

          <div className="flex items-center justify-between sm:justify-start gap-2.5 pb-3.5 md:pb-0 border-b border-white/10 md:border-b-0">
            <span className="inline-flex items-center gap-1.5 text-xs text-[#CBD5E1] shrink-0">
              <Eye className="w-3.5 h-3.5 text-[#F7D154] shrink-0" />
              <span>Text size:</span>
            </span>

            <div
              role="group"
              aria-label="Display contrast and text size"
              className="inline-flex items-center gap-0.5 p-0.5 bg-white/[0.05] border border-white/20 rounded-md"
            >
              <button
                type="button"
                onClick={() => setComfortMode('standard')}
                aria-pressed={comfortMode === 'standard'}
                className={`px-2.5 py-1 min-h-[34px] rounded text-xs font-semibold transition-colors whitespace-nowrap ${
                  comfortMode === 'standard'
                    ? 'bg-white/15 text-[#F7D154]'
                    : 'text-[#CBD5E1] hover:text-white'
                }`}
              >
                Standard Text
              </button>
              <button
                type="button"
                onClick={() => setComfortMode('enhanced')}
                aria-pressed={comfortMode === 'enhanced'}
                className={`px-2.5 py-1 min-h-[34px] rounded text-xs font-semibold transition-colors whitespace-nowrap ${
                  comfortMode === 'enhanced'
                    ? 'bg-[#FFE066] text-[#0B111C]'
                    : 'text-[#CBD5E1] hover:text-white'
                }`}
              >
                Larger Text + Bold
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
