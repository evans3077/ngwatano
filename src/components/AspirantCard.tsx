import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, MessageCircle, PlayCircle, User } from 'lucide-react';
import type { Aspirant } from '../types/ngwatano';

interface AspirantCardProps {
  aspirant: Aspirant;
}

export function buildWhatsAppShareUrl(aspirant: Aspirant): string {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const profileUrl = `${origin}/aspirants/${aspirant.slug}`;
  const locationLabel = aspirant.ward
    ? `${aspirant.ward} Ward, ${aspirant.constituency}`
    : aspirant.constituency;
  const text = `Meet ${aspirant.fullName} — ${aspirant.seat} (${locationLabel}) [${aspirant.endorsedStatus}] on The Kilifi Kamba Community (Ngwatano): "${aspirant.tagline}". View manifesto & videos: ${profileUrl}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function getEndorsementStyle(status: Aspirant['endorsedStatus']): string {
  switch (status) {
    case 'Official Flagbearer':
      return 'bg-[#070B14] text-[#FACC15] border border-[#070B14]';
    case 'Endorsed':
      return 'bg-amber-50 text-amber-900 border border-amber-300';
    case 'Community Candidate':
      return 'bg-slate-100 text-slate-700 border border-slate-200';
    default:
      return 'bg-slate-100 text-slate-600 border border-slate-200';
  }
}

export function AspirantCard({ aspirant }: AspirantCardProps) {
  const [imageError, setImageError] = useState(false);

  const locationLabel = aspirant.ward
    ? `${aspirant.ward} Ward, ${aspirant.constituency}`
    : aspirant.constituency;

  return (
    <article className="bg-white border border-slate-200 hover:border-amber-400/80 rounded-xl overflow-hidden flex flex-col justify-between transition-colors duration-150">
      <div>
        <Link
          to={`/aspirants/${aspirant.slug}`}
          className="block relative aspect-[4/3] bg-slate-100 overflow-hidden focus-visible:outline-2 focus-visible:outline-[#FACC15]"
        >
          {!imageError && aspirant.portraitUrl ? (
            <img
              src={aspirant.portraitUrl}
              alt={`${aspirant.fullName} — ${aspirant.seat}`}
              referrerPolicy="no-referrer"
              loading="lazy"
              onError={() => setImageError(true)}
              className="w-full h-full object-cover object-top transition-transform duration-300 hover:scale-[1.02]"
            />
          ) : (
            <div className="w-full h-full bg-[#0A0F1C] flex flex-col items-center justify-center text-slate-300 p-6 text-center">
              <User className="w-10 h-10 text-[#FACC15] mb-2" />
              <span className="text-sm font-medium text-white">{aspirant.fullName}</span>
            </div>
          )}
        </Link>

        <div className="p-5 space-y-3">
          {/* Status + Seat & Geography Metadata */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-semibold tracking-tight ${getEndorsementStyle(
                aspirant.endorsedStatus
              )}`}
            >
              {aspirant.endorsedStatus}
            </span>
            {aspirant.partyOrCoalition && (
              <span className="text-[11px] font-medium text-slate-500 truncate max-w-[160px]">
                {aspirant.partyOrCoalition}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
            <span className="font-semibold text-[#070B14]">{aspirant.seat}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 truncate">
              <MapPin className="w-3.5 h-3.5 text-amber-700 shrink-0" />
              <span className="truncate">{locationLabel}</span>
            </span>
          </div>

          <h3 className="font-display text-lg font-bold text-[#070B14] leading-snug">
            <Link
              to={`/aspirants/${aspirant.slug}`}
              className="hover:text-amber-700 transition-colors"
            >
              {aspirant.fullName}
            </Link>
          </h3>

          <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">
            {aspirant.tagline}
          </p>

          <div className="flex items-center gap-3 pt-1 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <PlayCircle className="w-3.5 h-3.5 text-slate-700 shrink-0" />
              <span className="font-mono tabular-nums">
                {aspirant.videos.length}{' '}
                {aspirant.videos.length === 1 ? 'video' : 'videos'}
              </span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {aspirant.manifestoPillars.length}{' '}
              {aspirant.manifestoPillars.length === 1 ? 'pillar' : 'pillars'}
            </span>
          </div>
        </div>
      </div>

      <div className="px-5 pb-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
        <Link
          to={`/aspirants/${aspirant.slug}`}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg bg-[#070B14] text-[#FACC15] text-xs font-semibold hover:bg-slate-800 whitespace-nowrap transition-colors"
        >
          <span>View Profile</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>

        <a
          href={buildWhatsAppShareUrl(aspirant)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Share ${aspirant.fullName} on WhatsApp`}
          className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-[#070B14] transition-colors whitespace-nowrap shrink-0"
        >
          <MessageCircle className="w-4 h-4 text-emerald-700" />
          <span>WhatsApp</span>
        </a>
      </div>
    </article>
  );
}
