import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="bg-[#070B14] text-slate-300 border-t border-white/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/10">
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="h-12 px-2 py-1.5 rounded-lg bg-black border border-[#FACC15]/35 flex items-center justify-center shrink-0">
                <img
                  src="/images/logo.jpeg"
                  alt="The Kilifi Kamba Community — Ngwatano"
                  referrerPolicy="no-referrer"
                  className="h-full w-auto object-contain"
                />
              </div>
              <div className="leading-tight">
                <span className="font-display text-lg font-bold text-white tracking-tight block">
                  NGWATANO
                </span>
                <span className="text-xs font-medium text-[#FACC15] block">
                  The Kilifi Kamba Community
                </span>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-slate-400 max-w-md">
              Uniting Akamba families, traders, elders, and youth across all seven
              constituencies of Kilifi County behind accountable leadership and
              community empowerment.
            </p>
            <p className="text-xs text-[#FACC15] font-medium">
              Unity · Leadership · Community Empowerment
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-white">Platform</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/aspirants" className="text-slate-400 hover:text-white transition-colors">
                  Endorsed Aspirants
                </Link>
              </li>
              <li>
                <Link to="/events" className="text-slate-400 hover:text-white transition-colors">
                  Kilifi Events &amp; Barazas
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-slate-400 hover:text-white transition-colors">
                  About &amp; Committee
                </Link>
              </li>
              <li>
                <Link to="/join" className="text-slate-400 hover:text-white transition-colors">
                  Member Registration
                </Link>
              </li>
              <li>
                <Link to="/admin" className="text-slate-400 hover:text-white transition-colors">
                  Handover Admin CMS
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="text-sm font-semibold text-white">Kilifi County Chapters</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Kilifi North · Kilifi South · Malindi · Magarini · Ganze · Kaloleni · Rabai
            </p>
            <div className="pt-2">
              <Link
                to="/join"
                className="inline-flex items-center justify-center px-4 py-2 min-h-[40px] rounded-lg bg-[#FACC15] text-[#070B14] text-sm font-semibold hover:bg-[#EAB308] transition-colors whitespace-nowrap"
              >
                Register as a Member
              </Link>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            &copy; {new Date().getFullYear()} The Kilifi Kamba Community (&ldquo;Ngwatano&rdquo;).
            All rights reserved.
          </p>
          <p>One Community · One Voice · One Future</p>
        </div>
      </div>
    </footer>
  );
}
