import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calendar, MapPin, Users } from 'lucide-react';
import { usePageSeo } from '../utils/seo';

export function NotFound() {
  const { pathname } = useLocation();

  usePageSeo({
    title: 'Page Not Found (404) — NGWATANO',
    description:
      'The page you requested could not be found on NGWATANO — The Kilifi Kamba Community.',
    path: pathname || '/404',
    robots: 'noindex, nofollow',
  });

  return (
    <div className="bg-[#FBF8F1] py-12 sm:py-20 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto bg-white border border-[#B5AA94] rounded-lg p-6 sm:p-10 space-y-6">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-mono tabular-nums font-semibold text-[#5B3D00]">
              404
            </span>
            <span aria-hidden="true" className="text-[#6B6252]">
              ·
            </span>
            <span className="font-semibold text-[#5B3D00]">Page Not Found</span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0B111C] leading-tight [text-wrap:balance]">
            We could not find that page
          </h1>

          <p className="text-sm sm:text-base text-[#1F2735] leading-relaxed max-w-prose">
            The address{' '}
            <span className="font-mono text-xs sm:text-sm text-[#0D3456] break-all">
              {pathname}
            </span>{' '}
            does not match an active page on NGWATANO — The Kilifi Kamba Community.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-md bg-[#E2AD24] border border-[#8E6300] text-[#0B111C] text-sm font-bold hover:bg-[#F0C042] transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>Back to Home</span>
          </Link>

          <Link
            to="/aspirants"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-md border border-[#0D1524] bg-[#FBF8F1] text-[#0B111C] text-sm font-semibold hover:bg-[#F1EAD9] transition-colors whitespace-nowrap"
          >
            <span>Browse Candidates</span>
            <ArrowRight className="w-4 h-4 text-[#0D3456] shrink-0" />
          </Link>
        </div>

        <div className="border-t border-[#B5AA94] pt-5 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
          <Link
            to="/events"
            className="group rounded-md border border-[#B5AA94] bg-[#FBF8F1] hover:border-[#8E6300] hover:bg-white p-3.5 transition-colors space-y-1"
          >
            <div className="flex items-center gap-2 font-display font-bold text-[#0B111C] group-hover:text-[#0D3456]">
              <Calendar className="w-4 h-4 text-[#5B3D00] shrink-0" />
              <span>Meetings &amp; Barazas</span>
            </div>
            <p className="text-xs text-[#1F2735]">
              See upcoming dates across Kilifi County.
            </p>
          </Link>

          <Link
            to="/gallery"
            className="group rounded-md border border-[#B5AA94] bg-[#FBF8F1] hover:border-[#8E6300] hover:bg-white p-3.5 transition-colors space-y-1"
          >
            <div className="flex items-center gap-2 font-display font-bold text-[#0B111C] group-hover:text-[#0D3456]">
              <Users className="w-4 h-4 text-[#5B3D00] shrink-0" />
              <span>Gallery &amp; Videos</span>
            </div>
            <p className="text-xs text-[#1F2735]">
              Watch Kilifi Kamba Unity talks and photos.
            </p>
          </Link>

          <Link
            to="/join"
            className="group rounded-md border border-[#B5AA94] bg-[#FBF8F1] hover:border-[#8E6300] hover:bg-white p-3.5 transition-colors space-y-1"
          >
            <div className="flex items-center gap-2 font-display font-bold text-[#0B111C] group-hover:text-[#0D3456]">
              <MapPin className="w-4 h-4 text-[#5B3D00] shrink-0" />
              <span>Join Ward Chapter</span>
            </div>
            <p className="text-xs text-[#1F2735]">
              Register yourself or link a Kilifi chama.
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
}
