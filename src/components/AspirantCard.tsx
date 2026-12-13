import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle, PlayCircle, User } from 'lucide-react';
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
  const text = `Meet ${aspirant.fullName} — ${aspirant.seat} (${locationLabel}) on The Kilifi Kamba Community (Ngwatano): ${aspirant.tagline}. Read manifesto & watch campaign updates: ${profileUrl}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function AspirantCard({ aspirant }: AspirantCardProps) {
  const [imageError, setImageError] = useState(false);

  const locationLabel = aspirant.ward
    ? `${aspirant.ward} Ward, ${aspirant.constituency}`
    : aspirant.constituency;

  return (
    <article className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between transition-colors duration-150 hover:border-slate-300">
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

        <div className="p-5 space-y-2.5">
          {/* Unboxed metadata with typographic separators */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-600">
            <span className="text-[#070B14] font-semibold">{aspirant.seat}</span>
            <span aria-hidden="true">·</span>
            <span>{locationLabel}</span>
            {aspirant.endorsedStatus === 'Endorsed' && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-amber-700 font-semibold">Ngwatano Endorsed</span>
              </>
            )}
          </div>

          <h3 className="font-display text-lg font-bold text-slate-950 leading-snug">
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

          {aspirant.videos.length > 0 && (
            <div className="flex items-center gap-1.5 text-xs text-slate-500 pt-1">
              <PlayCircle className="w-4 h-4 text-slate-700 shrink-0" />
              <span>
                {aspirant.videos.length} campaign {aspirant.videos.length === 1 ? 'video' : 'videos'}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="px-5 pb-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
        <Link
          to={`/aspirants/${aspirant.slug}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#070B14] hover:text-amber-700 min-h-[40px] whitespace-nowrap transition-colors"
        >
          <span>View Profile</span>
          <ArrowRight className="w-4 h-4" />
        </Link>

        <a
          href={buildWhatsAppShareUrl(aspirant)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Share ${aspirant.fullName} on WhatsApp`}
          className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
        >
          <MessageCircle className="w-4 h-4 text-emerald-700" />
          <span>WhatsApp</span>
        </a>
      </div>
    </article>
  );
}
