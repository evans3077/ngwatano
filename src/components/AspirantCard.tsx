import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, User } from 'lucide-react';
import {
  getAspirantImages,
  resolveOptimizedMediaSrc,
} from '../data/communityMedia';
import type { Aspirant } from '../types/ngwatano';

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
  const text = `Meet ${aspirant.fullName} — ${aspirant.seat} (${locationLabel}) on The Kilifi Kamba Community (Ngwatano): "${aspirant.tagline}". Read profile: ${profileUrl}`;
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
  layout = 'vertical',
}: AspirantCardProps) {
  const [imageError, setImageError] = useState(false);

  const areaLabel = aspirant.ward
    ? `${aspirant.ward}, ${aspirant.constituency}`
    : aspirant.constituency;

  const isHorizontal = layout === 'horizontal';
  const primaryImageUrl = getAspirantImages(aspirant)[0] ?? '';
  const mediaAsset = primaryImageUrl
    ? resolveOptimizedMediaSrc(primaryImageUrl)
    : null;

  const isLandscape = Boolean(mediaAsset && mediaAsset.width > mediaAsset.height);
  const isTallPortrait = Boolean(
    mediaAsset && mediaAsset.height / mediaAsset.width >= 1.3
  );

  const photoContainerClass = isHorizontal
    ? isLandscape
      ? 'w-28 aspect-[4/3] rounded-md sm:w-full sm:aspect-[4/3]'
      : 'w-24 aspect-[3/4] rounded-md sm:w-full sm:aspect-[3/4]'
    : isLandscape
    ? 'w-28 aspect-[4/3] rounded-md sm:w-full sm:aspect-[3/2]'
    : isTallPortrait
    ? 'w-24 aspect-[3/4] rounded-md sm:w-full sm:aspect-[3/4]'
    : 'w-24 aspect-[3/4] rounded-md sm:w-full sm:aspect-[4/5]';

  const mobileColsClass = isLandscape
    ? 'grid-cols-[112px_minmax(0,1fr)]'
    : 'grid-cols-[96px_minmax(0,1fr)]';

  return (
    <article
      className={`group border-t border-[#CBD5E1] hover:border-[#8E6300] pt-4 sm:pt-5 transition-colors duration-200 ease-out flex flex-col justify-between`}
    >
      <Link
        to={`/aspirants/${aspirant.slug}`}
        viewTransition
        className={
          isHorizontal
            ? `grid ${mobileColsClass} sm:grid-cols-[148px_minmax(0,1fr)] gap-4 sm:gap-5 items-start flex-1`
            : `grid ${mobileColsClass} gap-4 items-start sm:flex sm:flex-col sm:gap-3.5 flex-1`
        }
      >
        {/* 1. Photo */}
        <div
          style={{ viewTransitionName: `aspirant-portrait-${aspirant.id}` }}
          className={`relative bg-[#EEF2F6] overflow-hidden shrink-0 ${photoContainerClass}`}
        >
          {!imageError && mediaAsset ? (
            <picture className="block w-full h-full">
              {mediaAsset.webpSrc && (
                <source
                  srcSet={mediaAsset.webpSrcSet ?? mediaAsset.webpSrc}
                  sizes={
                    isHorizontal
                      ? '(max-width: 639px) 112px, 148px'
                      : '(max-width: 639px) 112px, (max-width: 1023px) 45vw, 360px'
                  }
                  type="image/webp"
                />
              )}
              <img
                src={mediaAsset.fallbackSrc}
                alt={`${aspirant.fullName} — ${aspirant.seat}`}
                width={mediaAsset.width}
                height={mediaAsset.height}
                referrerPolicy="no-referrer"
                loading="lazy"
                decoding="async"
                onError={() => setImageError(true)}
                style={{ objectPosition: mediaAsset.objectPosition ?? '50% 16%' }}
                className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
              />
            </picture>
          ) : (
            <div className="w-full h-full bg-[#152033] flex flex-col items-center justify-center text-[#E2E8F0] p-3 sm:p-5 text-center">
              <User className="w-7 h-7 sm:w-9 sm:h-9 text-[#F7D154] mb-1.5 sm:mb-2" />
              <span className="text-xs font-medium text-white line-clamp-2">
                {aspirant.fullName}
              </span>
            </div>
          )}
        </div>

        {/* 2. Seat & Area + 3. Name + 4. One Short Line */}
        <div className="min-w-0 flex flex-col justify-between gap-2">
          <div className="space-y-1 sm:space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[#1F2735]">
              <span className="font-semibold text-[#5B3D00]">{aspirant.seat}</span>
              <span aria-hidden="true" className="text-[#5E697B]">
                ·
              </span>
              <span className="inline-flex items-center gap-1 min-w-0">
                <MapPin className="hidden sm:inline w-3.5 h-3.5 text-[#0D3456] shrink-0" />
                <span className="truncate">{areaLabel}</span>
              </span>
            </div>

            <h3 className="font-display font-bold text-[#0B111C] group-hover:text-[#0D3456] leading-snug text-base sm:text-xl transition-colors">
              {aspirant.fullName}
            </h3>

            <p className="text-xs sm:text-sm text-[#1F2735] leading-snug sm:leading-relaxed line-clamp-2">
              {aspirant.tagline}
            </p>
          </div>

          <span className="inline-flex items-center gap-1.5 pt-1 text-xs font-semibold text-[#0D3456] group-hover:text-[#0B111C]">
            <span>View Profile</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
          </span>
        </div>
      </Link>
    </article>
  );
}
