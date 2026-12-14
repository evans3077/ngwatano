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
      return 'text-[#825B08] font-semibold';
    case 'Endorsed':
      return 'text-[#214866] font-semibold';
    case 'Community Candidate':
      return 'text-[#4A505C] font-medium';
    default:
      return 'text-[#525866] font-medium';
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
      className={`group bg-white border border-[#E2D9C7] hover:border-[#D4A12A] rounded-lg overflow-hidden transition-colors duration-200 ease-out grid grid-cols-[96px_minmax(0,1fr)] items-stretch ${
        isHorizontal
          ? 'sm:grid-cols-[164px_minmax(0,1fr)]'
          : 'sm:flex sm:flex-col sm:justify-between'
      }`}
    >
      <Link
        to={`/aspirants/${aspirant.slug}`}
        viewTransition
        style={{ viewTransitionName: `aspirant-portrait-${aspirant.id}` }}
        className={`block relative bg-[#F1EAD9] overflow-hidden focus-visible:outline-2 focus-visible:outline-[#D4A12A] h-full min-h-[112px] ${
          isHorizontal ? 'sm:h-full sm:min-h-[192px]' : 'sm:h-52 sm:min-h-0'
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
            className="w-full h-full object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.02]"
          />
        ) : (
          <div className="w-full h-full bg-[#1C2638] flex flex-col items-center justify-center text-[#DFD8C8] p-3 sm:p-5 text-center">
            <User className="w-7 h-7 sm:w-9 sm:h-9 text-[#D4A12A] mb-1.5 sm:mb-2" />
            <span className="text-[11px] sm:text-xs font-medium text-white line-clamp-2">
              {aspirant.fullName}
            </span>
          </div>
        )}
      </Link>

      <div className="flex flex-col justify-between min-w-0">
        <div
          className={
            isHorizontal
              ? 'p-2.5 sm:p-5 space-y-1 sm:space-y-2'
              : 'p-2.5 sm:p-5 space-y-1 sm:space-y-2.5'
          }
        >
          <div className="flex flex-wrap items-center gap-x-1.5 sm:gap-x-2 gap-y-0.5 text-[11px] sm:text-xs text-[#4A505C]">
            <span className="font-semibold text-[#141C2B]">{aspirant.seat}</span>
            <span aria-hidden="true" className="text-[#C7BCA7]">
              ·
            </span>
            <span className="inline-flex items-center gap-1 min-w-0">
              <MapPin className="hidden sm:inline w-3.5 h-3.5 text-[#214866] shrink-0" />
              <span className="truncate">{locationLabel}</span>
            </span>
            {showDecisionStatus && (
              <>
                <span aria-hidden="true" className="text-[#C7BCA7]">
                  ·
                </span>
                <span className={getEndorsementTextClass(aspirant.endorsedStatus)}>
                  {aspirant.endorsedStatus}
                </span>
              </>
            )}
          </div>

          <h3
            className={`font-display font-bold text-[#141C2B] leading-snug text-base ${
              isHorizontal ? 'sm:text-xl' : 'sm:text-xl'
            }`}
          >
            <Link
              to={`/aspirants/${aspirant.slug}`}
              viewTransition
              className="hover:text-[#214866] transition-colors"
            >
              {aspirant.fullName}
            </Link>
          </h3>

          <p className="text-xs sm:text-sm text-[#4A505C] leading-snug sm:leading-relaxed line-clamp-2">
            {aspirant.tagline}
          </p>

          {(videos.length > 0 || aspirant.partyOrCoalition || endorsementCount > 0) && (
            <div className="hidden sm:flex flex-wrap items-center gap-2 pt-0.5 text-xs text-[#525866]">
              {aspirant.partyOrCoalition && (
                <span className="truncate max-w-[180px]">
                  {aspirant.partyOrCoalition}
                </span>
              )}
              {videos.length > 0 && (
                <>
                  {aspirant.partyOrCoalition && (
                    <span aria-hidden="true" className="text-[#C7BCA7]">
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
                      return <PlayCircle className="w-3.5 h-3.5 text-[#214866] shrink-0" />;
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
                    <span aria-hidden="true" className="text-[#C7BCA7]">
                      ·
                    </span>
                  )}
                  <span className="font-mono tabular-nums text-[#825B08] font-medium">
                    {endorsementCount}{' '}
                    {endorsementCount === 1 ? 'endorsement' : 'endorsements'}
                  </span>
                </>
              )}
            </div>
          )}
        </div>

        <div
          className={`border-t border-[#F1EAD9] flex items-center justify-between gap-2 ${
            isHorizontal
              ? 'px-2.5 sm:px-5 py-1.5 sm:py-3'
              : 'px-2.5 sm:px-5 py-1.5 sm:pb-4 sm:pt-3'
          }`}
        >
          <Link
            to={`/aspirants/${aspirant.slug}`}
            viewTransition
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 min-h-[38px] sm:min-h-[44px] lg:min-h-[38px] rounded-md bg-[#141C2B] text-white text-xs font-semibold hover:bg-[#1C2638] whitespace-nowrap transition-[background-color,transform] duration-150 active:scale-[0.98]"
          >
            <span>Read Profile</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#F0C75E]" />
          </Link>

          <a
            href={buildWhatsAppShareUrl(aspirant)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Share ${aspirant.fullName} on WhatsApp`}
            className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 min-h-[38px] sm:min-h-[44px] lg:min-h-[38px] rounded-md border border-[#E2D9C7] text-xs font-semibold text-[#141C2B] hover:bg-[#F1EAD9] transition-colors whitespace-nowrap shrink-0"
          >
            <WhatsAppIcon className="w-4 h-4" />
            <span className="hidden sm:inline">WhatsApp</span>
          </a>
        </div>
      </div>
    </article>
  );
}
