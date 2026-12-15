import { ExternalLink, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { OFFICIAL_TAGLINE } from '../data/communityLeadership';
import { NGWATANO_YOUTUBE_CHANNEL } from '../data/communityMedia';
import { KILIFI_CONSTITUENCIES } from '../data/kilifiGeography';
import { useReadingComfort } from '../utils/displayPreferences';
import { YouTubeIcon } from './BrandIcons';
import { NgwatanoLogo } from './NgwatanoLogo';

export function Footer() {
  const [comfortMode, , setComfortMode] = useReadingComfort();

  return (
    <footer className="bg-[#0D1524] text-[#F4EFE4] border-t border-white/25">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 md:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 lg:gap-10 pb-5 md:pb-10 border-b border-white/20">
          {/* Brand Summary */}
          <div className="md:col-span-5 space-y-2.5 md:space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 md:gap-3">
                <NgwatanoLogo
                  variant="mark"
                  className="h-7 md:h-9 w-auto text-[#F7D154] shrink-0"
                />
                <div className="leading-tight">
                  <span className="font-display text-base md:text-xl font-bold text-white tracking-tight block">
                    NGWATANO
                  </span>
                  <span className="text-xs font-medium text-[#F4EFE4] block">
                    The Kilifi Kamba Community
                  </span>
                </div>
              </div>

              <Link
                to="/join"
                className="md:hidden inline-flex items-center justify-center px-3 py-1.5 min-h-[42px] rounded-md bg-[#E2AD24] text-[#0B111C] text-xs font-bold hover:bg-[#F0C042] transition-colors whitespace-nowrap shrink-0"
              >
                Join Chapter
              </Link>
            </div>

            <p className="text-xs sm:text-sm leading-relaxed text-[#F4EFE4] max-w-md">
              Bringing together Kamba families, traders, elders, and youths
              across Kilifi County.
            </p>

            <p className="text-xs text-[#F7D154] font-semibold tracking-[0.06em]">
              {OFFICIAL_TAGLINE}
            </p>

            <div className="pt-0.5">
              <a
                href={NGWATANO_YOUTUBE_CHANNEL.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3 py-2 min-h-[42px] rounded-md border border-white/40 bg-[#152033] text-xs font-semibold text-white hover:border-[#F7D154] hover:text-[#F7D154] transition-colors"
              >
                <YouTubeIcon className="w-4 h-4 shrink-0" />
                <span>YouTube: {NGWATANO_YOUTUBE_CHANNEL.name}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            </div>
          </div>

          {/* Mobile: Compact 2-Column Directory + Chapters | Desktop: Side-by-side 3 + 4 Cols */}
          <div className="md:col-span-7 grid grid-cols-2 md:grid-cols-7 gap-4 md:gap-6">
            <div className="md:col-span-3 space-y-1.5">
              <h2 className="font-display text-xs sm:text-sm font-semibold text-white">
                Directory
              </h2>
              <ul className="space-y-0.5 text-xs sm:text-sm">
                <li>
                  <Link
                    to="/aspirants"
                    className="inline-flex items-center py-0.5 min-h-[34px] md:min-h-0 text-[#F4EFE4] hover:text-[#F7D154] hover:underline transition-colors"
                  >
                    Aspirants
                  </Link>
                </li>
                <li>
                  <Link
                    to="/gallery"
                    className="inline-flex items-center py-0.5 min-h-[34px] md:min-h-0 text-[#F4EFE4] hover:text-[#F7D154] hover:underline transition-colors"
                  >
                    Gallery &amp; Videos
                  </Link>
                </li>
                <li>
                  <Link
                    to="/events"
                    className="inline-flex items-center py-0.5 min-h-[34px] md:min-h-0 text-[#F4EFE4] hover:text-[#F7D154] hover:underline transition-colors"
                  >
                    Baraza Calendar
                  </Link>
                </li>
                <li>
                  <Link
                    to="/about#leadership"
                    className="inline-flex items-center py-0.5 min-h-[34px] md:min-h-0 text-[#F4EFE4] hover:text-[#F7D154] hover:underline transition-colors"
                  >
                    Leadership &amp; Charter
                  </Link>
                </li>
                <li>
                  <Link
                    to="/join"
                    className="inline-flex items-center py-0.5 min-h-[34px] md:min-h-0 text-[#F4EFE4] hover:text-[#F7D154] hover:underline transition-colors"
                  >
                    Ward Registration
                  </Link>
                </li>
                <li>
                  <Link
                    to="/admin"
                    className="inline-flex items-center py-0.5 min-h-[34px] md:min-h-0 text-[#F4EFE4] hover:text-[#F7D154] hover:underline transition-colors"
                  >
                    Admin
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-1.5">
              <h2 className="font-display text-xs sm:text-sm font-semibold text-white">
                Kilifi Chapters
              </h2>
              <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-x-2.5 gap-y-0 sm:gap-y-1.5 text-xs sm:text-sm">
                {KILIFI_CONSTITUENCIES.map((c, i) => (
                  <span key={c.name} className="inline-flex items-center gap-2.5">
                    <Link
                      to={`/aspirants?constituency=${encodeURIComponent(c.name)}`}
                      className="inline-flex items-center py-0.5 min-h-[32px] md:min-h-0 text-[#F4EFE4] hover:text-[#F7D154] hover:underline transition-colors"
                    >
                      {c.name}
                    </Link>
                    {i < KILIFI_CONSTITUENCIES.length - 1 && (
                      <span aria-hidden="true" className="hidden sm:inline text-white/45">
                        ·
                      </span>
                    )}
                  </span>
                ))}
              </div>
              <div className="hidden md:block pt-3">
                <Link
                  to="/join"
                  className="inline-flex items-center justify-center px-4 py-2.5 min-h-[44px] rounded-md bg-[#E2AD24] text-[#0B111C] text-sm font-bold hover:bg-[#F0C042] transition-colors whitespace-nowrap"
                >
                  Register as a Member
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Display Comfort Controls (Accessible for Elders & Low-Vision Readers) */}
        <div className="py-4 border-b border-white/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-[#F4EFE4]">
            <Eye className="w-4 h-4 text-[#F7D154] shrink-0" />
            <span>
              <strong className="text-white">Text Size:</strong> Need bigger words to read easily?
            </span>
          </div>

          <div
            role="group"
            aria-label="Display contrast and text size"
            className="grid grid-cols-2 sm:inline-flex items-center gap-1.5 p-1 bg-[#152033] border border-white/30 rounded-md w-full sm:w-auto"
          >
            <button
              type="button"
              onClick={() => setComfortMode('standard')}
              aria-pressed={comfortMode === 'standard'}
              className={`px-3 py-2 min-h-[44px] sm:min-h-[38px] rounded text-xs font-bold transition-colors whitespace-nowrap ${
                comfortMode === 'standard'
                  ? 'bg-[#E2AD24] text-[#0B111C]'
                  : 'text-[#F4EFE4] hover:bg-white/10 hover:text-white'
              }`}
            >
              Standard Text
            </button>
            <button
              type="button"
              onClick={() => setComfortMode('enhanced')}
              aria-pressed={comfortMode === 'enhanced'}
              className={`px-3 py-2 min-h-[44px] sm:min-h-[38px] rounded text-xs font-bold transition-colors whitespace-nowrap ${
                comfortMode === 'enhanced'
                  ? 'bg-[#FFE066] text-[#0B111C]'
                  : 'text-[#F4EFE4] hover:bg-white/10 hover:text-white'
              }`}
            >
              Larger Text + Bold
            </button>
          </div>
        </div>

        <div className="pt-3 md:pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1.5 sm:gap-4 text-xs text-[#F4EFE4]">
          <p>
            &copy; {new Date().getFullYear()} The Kilifi Kamba Community (&ldquo;Ngwatano&rdquo;).
          </p>
          <p className="text-[#F7D154] font-semibold tracking-[0.05em]">
            {OFFICIAL_TAGLINE}
          </p>
        </div>
      </div>
    </footer>
  );
}
