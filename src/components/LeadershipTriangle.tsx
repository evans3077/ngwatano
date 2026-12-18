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
  sizeClass = 'w-[100px] sm:w-full',
  sizes = '(max-width: 639px) 100px, (max-width: 1023px) 45vw, 340px',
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
      className={`${sizeClass} aspect-[4/5] rounded-lg overflow-hidden shrink-0 ring-1 ${
        darkSurface ? 'bg-[#152033] ring-white/15' : 'bg-[#EEF2F6] ring-[#0B111C]/10'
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
            height={800}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            style={{ objectPosition: '50% 6%' }}
            className="w-full h-full object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.015]"
          />
        </picture>
      ) : (
        <div
          aria-hidden="true"
          className="w-full h-full bg-[#0D1524] p-3 flex items-center justify-center"
        >
          <div className="w-full h-full border border-[#F7D154]/40 rounded-sm flex flex-col items-center justify-center gap-1.5 p-2 text-center">
            <span className="font-display text-2xl sm:text-4xl font-bold text-[#F7D154] tracking-wider leading-none">
              {leader.initials}
            </span>
            <span className="font-mono text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.14em] text-[#E2E8F0]">
              {leader.role}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

function LeaderCard({ leader }: { leader: OfficeHolder }) {
  return (
    <article
      data-leader-role={leader.role.toLowerCase()}
      className="group border-t-2 border-[#0D1524] hover:border-[#8E6300] pt-5 transition-colors duration-200 flex flex-col justify-between"
    >
      <div className="grid grid-cols-[100px_minmax(0,1fr)] gap-4 items-start md:flex md:flex-col md:gap-4 flex-1">
        <div className="w-[100px] md:w-full shrink-0">
          <LeaderPortrait
            leader={leader}
            sizeClass="w-[100px] md:w-full"
            sizes="(max-width: 767px) 100px, 360px"
          />
        </div>

        <div className="min-w-0 flex-1 flex flex-col justify-between gap-3 w-full">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-2 font-semibold tracking-[0.06em] uppercase text-[#5B3D00]">
                <span aria-hidden="true" className="h-[2px] w-3.5 bg-[#8E6300] shrink-0" />
                <span>{leader.role}</span>
              </span>
              <span className="font-mono text-[11px] font-medium text-[#454E5E] shrink-0">
                Foreword
              </span>
            </div>

            <h3 className="font-display text-base sm:text-[1.15rem] font-bold text-[#0B111C] leading-snug md:min-h-[3rem]">
              {leader.name}
            </h3>

            <blockquote className="border-t border-[#E2E8F0] pt-2.5 text-xs sm:text-sm text-[#1F2735] leading-[1.65]">
              &ldquo;{leader.foreword}&rdquo;
            </blockquote>
          </div>

          {leader.videoUrl && (
            <div className="pt-1">
              <a
                href={leader.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D3456] hover:text-[#0B111C] transition-colors"
              >
                <YouTubeIcon className="w-3.5 h-3.5 shrink-0" />
                <span>Watch {leader.videoLabel ?? 'Remarks'}</span>
                <ExternalLink className="w-3 h-3 shrink-0" />
              </a>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export function LeadershipTriangle() {
  const patron = COMMUNITY_LEADERSHIP.find((l) => l.role === 'Patron');
  const spokesperson = COMMUNITY_LEADERSHIP.find(
    (l) => l.role === 'Spokesperson'
  );
  const chairman = COMMUNITY_LEADERSHIP.find((l) => l.role === 'Chairman');

  if (!chairman || !spokesperson || !patron) {
    return null;
  }

  const orderedLeaders = [patron, spokesperson, chairman];

  return (
    <section
      id="community-leadership"
      aria-labelledby="home-leadership-heading"
      className="bg-white border-b border-[#CBD5E1] scroll-mt-20"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-9 sm:py-16 space-y-7 sm:space-y-9">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4">
          <div className="max-w-2xl space-y-1.5">
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-[#5B3D00]">
              <span aria-hidden="true" className="h-[2px] w-4 bg-[#8E6300] shrink-0" />
              <span>Community Stewardship</span>
            </p>
            <h2
              id="home-leadership-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-[#0B111C] [text-wrap:balance]"
            >
              Community Leadership
            </h2>
            <p className="text-xs sm:text-sm text-[#1F2735] leading-relaxed">
              The Patron, Spokesperson, and Chairman guiding Ngwatano across
              Kilifi County&apos;s seven constituencies.
            </p>
          </div>

          <Link
            to="/about#leadership"
            className="inline-flex items-center gap-1.5 min-h-[36px] sm:min-h-0 text-xs sm:text-sm font-semibold text-[#0D3456] hover:text-[#0B111C] whitespace-nowrap shrink-0"
          >
            <span>Leadership &amp; Accountability</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </Link>
        </div>

        <div
          data-testid="leadership-stewards-grid"
          className="grid grid-cols-1 md:grid-cols-3 gap-7 sm:gap-9 items-stretch"
        >
          {orderedLeaders.map((leader) => (
            <LeaderCard key={leader.id} leader={leader} />
          ))}
        </div>
      </div>
    </section>
  );
}
