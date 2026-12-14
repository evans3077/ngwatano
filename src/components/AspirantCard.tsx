import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, PlayCircle, User } from 'lucide-react';
import { resolveAspirantVideos } from '../data/communityMedia';
import type { Aspirant } from '../types/ngwatano';
import { getVideoPlatform } from '../utils/videoUtils';
import {
  FacebookIcon,
  InstagramIcon,
  TikTokIcon,
  WhatsAppIcon,
  YouTubeIcon,
} from './BrandIcons';

interface AspirantCardProps {
  aspirant: Aspirant;
  endorsementCount?: number;
  layout?: 'vertical' | 'horizontal';
}

export function buildWhatsAppShareUrl(aspirant: Aspirant): string {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const profileUrl = `${origin}/aspirants/${aspirant.slug}`;
  const locationLabel = aspirant.ward
    ? `${aspirant.ward} Ward, ${aspirant.constituency}`
    : aspirant.constituency;
  const text = `Meet ${aspirant.fullName} — ${aspirant.seat} (${locationLabel}) on The Kilifi Kamba Community (Ngwatano): "${aspirant.tagline}". Read profile & remarks: ${profileUrl}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function getEndorsementTextClass(status: Aspirant['endorsedStatus']): string {
  switch (status) {
    case 'Official Flagbearer':
      return 'text-[#5B3D00] font-semibold';
    case 'Endorsed':
      return 'text-[#0D3456] font-semibold';
    case 'Community Candidate':
      return 'text-[#1F2735] font-medium';
    default:
      return 'text-[#363F4F] font-medium';
  }
}

export function AspirantCard({
  aspirant,
  endorsementCount = 0,
  layout = 'vertical',
}: AspirantCardProps) {
  const [imageError, setImageError] = useState(false);

  const locationLabel = aspirant.ward
    ? `${aspirant.ward} Ward, ${aspirant.constituency}`
    : aspirant.homeRoots
    ? `${aspirant.constituency} · ${aspirant.homeRoots}`
    : aspirant.constituency;

  const showDecisionStatus =
    aspirant.endorsedStatus === 'Official Flagbearer' ||
    aspirant.endorsedStatus === 'Endorsed';

  const videos = resolveAspirantVideos(
    aspirant.slug,
    aspirant.seat,
    aspirant.videos
  );

  const isHorizontal = layout === 'horizontal';

  return (
    <article
      className={`group bg-white border border-[#B5AA94] hover:border-[#8E6300] rounded-lg overflow-hidden transition-colors duration-200 ease-out flex flex-col justify-between ${
        isHorizontal ? 'sm:grid sm:grid-cols-[192px_minmax(0,1fr)] sm:items-stretch' : ''
      }`}
    >
      <div
        className={
          isHorizontal
            ? 'grid grid-cols-[112px_minmax(0,1fr)] sm:contents'
            : 'grid grid-cols-[112px_minmax(0,1fr)] sm:block'
        }
      >
        <Link
          to={`/aspirants/${aspirant.slug}`}
          viewTransition
          style={{ viewTransitionName: `aspirant-portrait-${aspirant.id}` }}
          className={`block relative bg-[#F1EAD9] overflow-hidden shrink-0 ${
            isHorizontal
              ? 'w-[112px] h-[126px] m-2.5 mr-0 rounded-md sm:w-auto sm:h-full sm:min-h-[210px] sm:m-0 sm:rounded-none'
              : 'w-[112px] h-[126px] m-2.5 mr-0 rounded-md sm:w-full sm:h-auto sm:aspect-[10/9] sm:m-0 sm:rounded-none'
          }`}
        >
          {!imageError && aspirant.portraitUrl ? (
            <img
              src={aspirant.portraitUrl}
              alt={`${aspirant.fullName} — ${aspirant.seat}`}
              referrerPolicy="no-referrer"
              loading="lazy"
              decoding="async"
              onError={() => setImageError(true)}
              className="w-full h-full object-cover object-[50%_14%] transition-transform duration-300 ease-out group-hover:scale-[1.02]"
            />
          ) : (
            <div className="w-full h-full bg-[#152033] flex flex-col items-center justify-center text-[#F4EFE4] p-3 sm:p-5 text-center">
              <User className="w-7 h-7 sm:w-9 sm:h-9 text-[#F7D154] mb-1.5 sm:mb-2" />
              <span className="text-xs font-medium text-white line-clamp-2">
                {aspirant.fullName}
              </span>
            </div>
          )}
        </Link>

        <div className={isHorizontal ? 'min-w-0 flex flex-col justify-between' : 'min-w-0'}>
          <div
            className={
              isHorizontal
                ? 'p-2.5 sm:p-5 space-y-1 sm:space-y-2'
                : 'p-2.5 sm:p-5 space-y-1 sm:space-y-2.5'
            }
          >
            <div className="flex flex-wrap items-center gap-x-1.5 sm:gap-x-2 gap-y-0.5 text-xs text-[#1F2735]">
              <span className="font-semibold text-[#0B111C]">{aspirant.seat}</span>
              <span aria-hidden="true" className="text-[#6B6252]">
                ·
              </span>
              <span className="inline-flex items-center gap-1 min-w-0">
                <MapPin className="hidden sm:inline w-3.5 h-3.5 text-[#0D3456] shrink-0" />
                <span className="truncate">{locationLabel}</span>
              </span>
              {showDecisionStatus && (
                <>
                  <span aria-hidden="true" className="text-[#6B6252]">
                    ·
                  </span>
                  <span className={getEndorsementTextClass(aspirant.endorsedStatus)}>
                    {aspirant.endorsedStatus}
                  </span>
                </>
              )}
            </div>

            <h3 className="font-display font-bold text-[#0B111C] leading-snug text-base sm:text-xl">
              <Link
                to={`/aspirants/${aspirant.slug}`}
                viewTransition
                className="hover:text-[#0D3456] hover:underline transition-colors"
              >
                {aspirant.fullName}
              </Link>
            </h3>

            <p className="text-xs sm:text-sm text-[#1F2735] leading-snug sm:leading-relaxed line-clamp-2">
              {aspirant.tagline}
            </p>

            {(videos.length > 0 || aspirant.partyOrCoalition || endorsementCount > 0) && (
              <div className="hidden sm:flex flex-wrap items-center gap-2 pt-0.5 text-xs text-[#363F4F]">
                {aspirant.partyOrCoalition && (
                  <span className="truncate max-w-[180px] font-medium">
                    {aspirant.partyOrCoalition}
                  </span>
                )}
                {videos.length > 0 && (
                  <>
                    {aspirant.partyOrCoalition && (
                      <span aria-hidden="true" className="text-[#6B6252]">
                        ·
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                      {(() => {
                        const platform = getVideoPlatform(videos[0]?.url ?? '');
                        if (platform === 'youtube') return <YouTubeIcon className="w-3.5 h-3.5" />;
                        if (platform === 'tiktok') return <TikTokIcon className="w-3.5 h-3.5" />;
                        if (platform === 'instagram') return <InstagramIcon className="w-3.5 h-3.5" />;
                        if (platform === 'facebook') return <FacebookIcon className="w-3.5 h-3.5" />;
                        return <PlayCircle className="w-3.5 h-3.5 text-[#0D3456] shrink-0" />;
                      })()}
                      <span>
                        {videos.length}{' '}
                        {videos.length === 1 ? 'video' : 'videos'}
                      </span>
                    </span>
                  </>
                )}
                {endorsementCount > 0 && (
                  <>
                    {(aspirant.partyOrCoalition || videos.length > 0) && (
                      <span aria-hidden="true" className="text-[#6B6252]">
                        ·
                      </span>
                    )}
                    <span className="font-mono tabular-nums text-[#5B3D00] font-semibold">
                      {endorsementCount}{' '}
                      {endorsementCount === 1 ? 'endorsement' : 'endorsements'}
                    </span>
                  </>
                )}
              </div>
            )}
          </div>

          {isHorizontal && (
            <div className="hidden sm:flex border-t border-[#C7BCA7] items-center justify-between gap-2 px-5 py-3">
              <Link
                to={`/aspirants/${aspirant.slug}`}
                viewTransition
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-md bg-[#0D1524] text-white text-xs font-semibold hover:bg-[#152033] whitespace-nowrap transition-[background-color,transform] duration-150 active:scale-[0.98]"
              >
                <span>Read Profile</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#F7D154]" />
              </Link>

              <a
                href={buildWhatsAppShareUrl(aspirant)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Share ${aspirant.fullName} on WhatsApp`}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[40px] rounded-md border border-[#6B6252] text-xs font-semibold text-[#0B111C] hover:bg-[#F1EAD9] transition-colors whitespace-nowrap shrink-0"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>WhatsApp</span>
              </a>
            </div>
          )}
        </div>
      </div>

      <div
        className={`border-t border-[#C7BCA7] flex items-center justify-between gap-2 px-2.5 sm:px-5 py-1.5 sm:pb-4 sm:pt-3 ${
          isHorizontal ? 'sm:hidden' : ''
        }`}
      >
        <Link
          to={`/aspirants/${aspirant.slug}`}
          viewTransition
          className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 min-h-[40px] sm:min-h-[44px] lg:min-h-[38px] rounded-md bg-[#0D1524] text-white text-xs font-semibold hover:bg-[#152033] whitespace-nowrap transition-[background-color,transform] duration-150 active:scale-[0.98]"
        >
          <span>Read Profile</span>
          <ArrowRight className="w-3.5 h-3.5 text-[#F7D154]" />
        </Link>

        <a
          href={buildWhatsAppShareUrl(aspirant)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Share ${aspirant.fullName} on WhatsApp`}
          className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 min-h-[40px] sm:min-h-[44px] lg:min-h-[38px] rounded-md border border-[#6B6252] text-xs font-semibold text-[#0B111C] hover:bg-[#F1EAD9] transition-colors whitespace-nowrap shrink-0"
        >
          <WhatsAppIcon className="w-4 h-4" />
          <span className="hidden sm:inline">WhatsApp</span>
        </a>
      </div>
    </article>
  );
}
