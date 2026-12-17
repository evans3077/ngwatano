import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink } from 'lucide-react';
import {
  COMMUNITY_LEADERSHIP,
  type OfficeHolder,
} from '../data/communityLeadership';
import { YouTubeIcon } from './BrandIcons';

export function LeaderPortrait({
  leader,
  sizeClass = 'w-28 sm:w-36',
  sizes = '(max-width: 639px) 112px, 144px',
  darkSurface = false,
}: {
  leader: OfficeHolder;
  sizeClass?: string;
  sizes?: string;
  darkSurface?: boolean;
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className={`${sizeClass} aspect-[3/4] rounded-md overflow-hidden shrink-0 ${
        darkSurface ? 'bg-[#152033]' : 'bg-[#EEF2F6]'
      }`}
    >
      {leader.photoUrl && !imgError ? (
        <picture className="block w-full h-full">
          {leader.photoWebpSrcSet && (
            <source
              srcSet={leader.photoWebpSrcSet}
              sizes={sizes}
              type="image/webp"
            />
          )}
          <img
            src={leader.photoUrl}
            alt={`${leader.name} — ${leader.role}, Ngwatano Kilifi`}
            width={640}
            height={853}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            style={{ objectPosition: '50% 12%' }}
            className="w-full h-full object-cover"
          />
        </picture>
      ) : (
        <div
          aria-hidden="true"
          className="w-full h-full bg-[#0D1524] p-2.5 flex items-center justify-center"
        >
          <div className="w-full h-full border border-[#F7D154]/40 rounded-sm flex flex-col items-center justify-center gap-1 p-2 text-center">
            <span className="font-display text-2xl sm:text-3xl font-bold text-[#F7D154] tracking-wider leading-none">
              {leader.initials}
            </span>
            <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#E2E8F0]">
              {leader.role}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

function LeaderCard({
  leader,
  variant = 'light',
}: {
  leader: OfficeHolder;
  variant?: 'light' | 'apex';
}) {
  const isApex = variant === 'apex';

  return (
    <article
      data-leader-role={leader.role.toLowerCase()}
      className={`flex items-start gap-4 sm:gap-5 ${
        isApex
          ? 'bg-[#0D1524] text-white rounded-md p-5 sm:p-6'
          : 'border-t border-[#CBD5E1] pt-5 sm:pt-6 text-[#0B111C]'
      }`}
    >
      <div className="shrink-0">
        <LeaderPortrait
          leader={leader}
          sizeClass="w-28 sm:w-36"
          sizes="(max-width: 639px) 112px, 144px"
          darkSurface={isApex}
        />
      </div>

      <div className="min-w-0 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5 sm:space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-2 text-xs font-semibold tracking-[0.06em] uppercase ${
                isApex ? 'text-[#F7D154]' : 'text-[#5B3D00]'
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-[2px] w-4 shrink-0 ${
                  isApex ? 'bg-[#F7D154]' : 'bg-[#8E6300]'
                }`}
              />
              <span>{leader.role}</span>
            </span>

            <span
              className={`font-mono text-[11px] font-medium shrink-0 ${
                isApex ? 'text-[#CBD5E1]' : 'text-[#454E5E]'
              }`}
            >
              Foreword
            </span>
          </div>

          <h3
            className={`font-display text-base sm:text-lg font-bold leading-snug ${
              isApex ? 'text-white' : 'text-[#0B111C]'
            }`}
          >
            {leader.name}
          </h3>

          <blockquote
            className={`text-xs sm:text-sm leading-relaxed ${
              isApex ? 'text-[#E2E8F0]' : 'text-[#1F2735]'
            }`}
          >
            &ldquo;{leader.foreword}&rdquo;
          </blockquote>
        </div>

        {leader.videoUrl && (
          <div className="pt-1">
            <a
              href={leader.videoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors ${
                isApex
                  ? 'text-[#F7D154] hover:text-white'
                  : 'text-[#0D3456] hover:text-[#0B111C]'
              }`}
            >
              <YouTubeIcon className="w-3.5 h-3.5 shrink-0" />
              <span>Watch {leader.videoLabel ?? 'Remarks'}</span>
              <ExternalLink className="w-3 h-3 shrink-0" />
            </a>
          </div>
        )}
      </div>
    </article>
  );
}

export function LeadershipTriangle() {
  const chairman = COMMUNITY_LEADERSHIP.find((l) => l.role === 'Chairman');
  const spokesperson = COMMUNITY_LEADERSHIP.find(
    (l) => l.role === 'Spokesperson'
  );
  const patron = COMMUNITY_LEADERSHIP.find((l) => l.role === 'Patron');

  if (!chairman || !spokesperson || !patron) {
    return null;
  }

  return (
    <section
      id="community-leadership"
      aria-labelledby="home-leadership-heading"
      className="bg-white border-b border-[#CBD5E1] scroll-mt-20"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-7 sm:py-12 space-y-5 sm:space-y-7">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4">
          <div className="max-w-2xl space-y-1">
            <p className="text-xs font-semibold text-[#5B3D00]">
              Image of Ngwatano
            </p>
            <h2
              id="home-leadership-heading"
              className="font-display text-xl sm:text-3xl font-bold text-[#0B111C] [text-wrap:balance]"
            >
              Community Leadership
            </h2>
            <p className="text-xs sm:text-sm text-[#1F2735] leading-relaxed">
              Meet the Patron, Spokesperson, and Chairman guiding Ngwatano
              across Kilifi County.
            </p>
          </div>

          <Link
            to="/about#leadership"
            className="inline-flex items-center gap-1.5 min-h-[36px] sm:min-h-0 text-xs sm:text-sm font-semibold text-[#0D3456] hover:text-[#0B111C] whitespace-nowrap shrink-0"
          >
            <span>Leadership &amp; Charter</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </Link>
        </div>

        {/* Inverted Triangle: Patron & Spokesperson across top row, Chairman centered below */}
        <div
          data-testid="leadership-inverted-triangle"
          className="space-y-4 sm:space-y-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 items-stretch">
            <LeaderCard leader={patron} variant="light" />
            <LeaderCard leader={spokesperson} variant="light" />
          </div>

          <div className="max-w-xl mx-auto w-full">
            <LeaderCard leader={chairman} variant="apex" />
          </div>
        </div>
      </div>
    </section>
  );
}
