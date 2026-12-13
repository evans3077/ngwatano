import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Users, X } from 'lucide-react';
import { loadDatabase } from '../services/storageService';
import type { CommunityEvent } from '../types/ngwatano';

type EventCategoryFilter = 'All' | CommunityEvent['category'];

const CATEGORIES: EventCategoryFilter[] = [
  'All',
  'Ceremony',
  'Town Hall',
  'Mobilization',
  'Announcement',
];

export function Events() {
  const [events, setEvents] = useState<CommunityEvent[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<EventCategoryFilter>('All');
  const [posterPreview, setPosterPreview] = useState<CommunityEvent | null>(null);

  useEffect(() => {
    setEvents(loadDatabase().events);
  }, []);

  const filteredEvents = useMemo(() => {
    if (categoryFilter === 'All') return events;
    return events.filter((e) => e.category === categoryFilter);
  }, [events, categoryFilter]);

  return (
    <div className="bg-[#F8F6F1]">
      {/* Header */}
      <section className="bg-[#0B1220] text-white border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-3">
          <p className="text-xs font-semibold tracking-wide text-[#E3B84F]">
            Kilifi Community Schedule
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
            Community Events, Ceremonies &amp; Notices
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
            Stay informed on Ngwatano installations, sub-county town halls, and ward
            meetings across Kilifi County.
          </p>
        </div>
      </section>

      {/* Filter Tabs */}
      <section className="bg-white border-b border-[#E2DDD2]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F2EFE9] rounded-lg">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3.5 py-2 min-h-[40px] rounded-md text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  categoryFilter === cat
                    ? 'bg-[#0B1220] text-[#E3B84F]'
                    : 'text-slate-700 hover:text-[#0B1220] hover:bg-white/70'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <Link
            to="/join"
            className="text-sm font-semibold text-[#1E3A5F] hover:text-[#0B1220] whitespace-nowrap min-h-[40px] inline-flex items-center"
          >
            Join a Kilifi Chapter &rarr;
          </Link>
        </div>
      </section>

      {/* Events List */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-6">
        {filteredEvents.length === 0 ? (
          <div className="bg-white border border-[#E2DDD2] rounded-xl p-10 text-center space-y-3">
            <p className="font-display text-lg font-bold text-[#0B1220]">
              No Events in This Category
            </p>
            <p className="text-sm text-slate-600">
              Select &ldquo;All&rdquo; to view every scheduled Kilifi County meeting and
              notice.
            </p>
          </div>
        ) : (
          filteredEvents.map((evt) => (
            <article
              key={evt.id}
              className="bg-white border border-[#E2DDD2] rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12"
            >
              {evt.posterUrl && (
                <div className="lg:col-span-4 bg-[#0B1220]">
                  <button
                    type="button"
                    onClick={() => setPosterPreview(evt)}
                    className="w-full h-full block text-left group relative overflow-hidden focus-visible:outline-2 focus-visible:outline-[#C69722]"
                    aria-label={`View full poster for ${evt.title}`}
                  >
                    <img
                      src={evt.posterUrl}
                      alt={evt.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-72 lg:h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </button>
                </div>
              )}

              <div
                className={`${
                  evt.posterUrl ? 'lg:col-span-8' : 'lg:col-span-12'
                } p-6 sm:p-8 flex flex-col justify-between space-y-5`}
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600">
                    <span className="text-[#1E3A5F] font-semibold">{evt.category}</span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span>
                      {evt.ward ? `${evt.ward} Ward, ${evt.constituency}` : evt.constituency}
                    </span>
                    {evt.featured && (
                      <>
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                        <span className="text-[#8C660D] font-semibold">Featured</span>
                      </>
                    )}
                  </div>

                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B1220]">
                    {evt.title}
                  </h2>

                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
                    {evt.summary}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#F2EFE9] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-700">
                    <span className="inline-flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-[#1E3A5F] shrink-0" />
                      <span className="font-mono tabular-nums text-xs sm:text-sm">
                        {evt.date} · {evt.timeLabel}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[#1E3A5F] shrink-0" />
                      <span>{evt.venue}</span>
                    </span>
                    {evt.chairpersonOrHost && (
                      <span className="inline-flex items-center gap-2">
                        <Users className="w-4 h-4 text-[#1E3A5F] shrink-0" />
                        <span>{evt.chairpersonOrHost}</span>
                      </span>
                    )}
                  </div>

                  {evt.posterUrl && (
                    <button
                      type="button"
                      onClick={() => setPosterPreview(evt)}
                      className="inline-flex items-center justify-center px-4 py-2 min-h-[40px] rounded-lg border border-[#D5CFC2] text-xs font-semibold text-[#0B1220] hover:bg-[#F2EFE9] whitespace-nowrap shrink-0"
                    >
                      View Full Poster
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))
        )}
      </section>

      {/* Poster Lightbox */}
      {posterPreview && posterPreview.posterUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={posterPreview.title}
          className="fixed inset-0 z-50 bg-[#0B1220]/85 flex items-center justify-center p-4"
          onClick={() => setPosterPreview(null)}
        >
          <div
            className="relative max-w-2xl w-full bg-[#0B1220] rounded-xl overflow-hidden border border-white/15"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-4 py-3 border-b border-white/10 text-white">
              <h3 className="text-sm font-semibold truncate">{posterPreview.title}</h3>
              <button
                type="button"
                onClick={() => setPosterPreview(null)}
                aria-label="Close poster preview"
                className="w-10 h-10 inline-flex items-center justify-center rounded-lg hover:bg-white/10 text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="max-h-[80vh] overflow-auto flex justify-center bg-[#10192D] p-3">
              <img
                src={posterPreview.posterUrl}
                alt={posterPreview.title}
                referrerPolicy="no-referrer"
                className="max-h-[75vh] w-auto object-contain rounded"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
