import { useMemo, useState } from 'react';
import { Check, MessageSquarePlus, ThumbsUp } from 'lucide-react';
import type { Aspirant, AspirantInquiry } from '../types/ngwatano';

interface CommunityEndorsementFeedProps {
  aspirant: Aspirant;
  inquiries: AspirantInquiry[];
  coSignedIds: string[];
  onToggleCoSign: (inquiryId: string) => void;
  onStartEndorsement: () => void;
  isActiveChapter?: boolean;
  chapterNumber?: string;
}

type SortMode = 'cosigned' | 'newest';

function formatNoteDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Recent';
  return date.toLocaleDateString('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function CommunityEndorsementFeed({
  aspirant,
  inquiries,
  coSignedIds,
  onToggleCoSign,
  onStartEndorsement,
  isActiveChapter = false,
  chapterNumber = '04',
}: CommunityEndorsementFeedProps) {
  const [wardFilter, setWardFilter] = useState<string>('All');
  const [sortMode, setSortMode] = useState<SortMode>('cosigned');

  const endorsements = useMemo(
    () =>
      inquiries.filter(
        (inq) =>
          inq.aspirantId === aspirant.id &&
          inq.inquiryType === 'Endorsement Note'
      ),
    [inquiries, aspirant.id]
  );

  const wardsRepresented = useMemo(() => {
    const unique = Array.from(
      new Set(endorsements.map((e) => e.senderWard).filter(Boolean))
    );
    return unique.sort((a, b) => a.localeCompare(b));
  }, [endorsements]);

  const totalCoSigns = useMemo(
    () =>
      endorsements.reduce((sum, item) => sum + (item.coSignCount ?? 0), 0),
    [endorsements]
  );

  const visibleEndorsements = useMemo(() => {
    const filtered =
      wardFilter === 'All'
        ? endorsements
        : endorsements.filter((e) => e.senderWard === wardFilter);

    return [...filtered].sort((a, b) => {
      if (sortMode === 'cosigned') {
        const diff = (b.coSignCount ?? 0) - (a.coSignCount ?? 0);
        if (diff !== 0) return diff;
      }
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [endorsements, wardFilter, sortMode]);

  return (
    <section
      className={`bg-white border rounded-lg p-3.5 sm:p-7 space-y-3.5 sm:space-y-5 transition-colors duration-200 ${
        isActiveChapter ? 'border-[#C69722]/75' : 'border-[#E2DDD2]'
      }`}
    >
      {/* Header + Add Endorsement Trigger */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 sm:gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-mono tabular-nums font-semibold text-[#8C660D]">
              {chapterNumber}
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span className="font-semibold text-[#8C660D]">
              Kilifi Ward Voices
            </span>
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B1220]">
            Community Endorsement Feed
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Public endorsements submitted by Kilifi elders, chama treasurers,
            bodaboda leaders, and ward residents.
          </p>
        </div>

        <button
          type="button"
          onClick={onStartEndorsement}
          className="inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2 min-h-[40px] lg:min-h-[38px] rounded-lg bg-[#0B1220] text-[#E3B84F] text-xs font-bold hover:bg-[#10192D] transition-[background-color,transform] duration-150 active:scale-[0.98] whitespace-nowrap shrink-0"
        >
          <MessageSquarePlus className="w-4 h-4 shrink-0" />
          <span>Add Your Endorsement</span>
        </button>
      </div>

      {/* Broadsheet Coverage Ledger */}
      <div className="grid grid-cols-3 border-y border-[#E2DDD2] py-2 sm:py-3 gap-2.5 sm:gap-4">
        <div>
          <p className="font-mono tabular-nums text-lg sm:text-xl font-bold text-[#0B1220]">
            {endorsements.length}
          </p>
          <p className="text-[11px] sm:text-xs text-slate-600 leading-snug">
            {endorsements.length === 1 ? 'Endorsement note' : 'Endorsement notes'}
          </p>
        </div>
        <div className="border-l border-[#E2DDD2] pl-2.5 sm:pl-4">
          <p className="font-mono tabular-nums text-lg sm:text-xl font-bold text-[#0B1220]">
            {wardsRepresented.length}
          </p>
          <p className="text-[11px] sm:text-xs text-slate-600 leading-snug">
            {wardsRepresented.length === 1 ? 'Kilifi ward' : 'Kilifi wards'}
          </p>
        </div>
        <div className="border-l border-[#E2DDD2] pl-2.5 sm:pl-4">
          <p className="font-mono tabular-nums text-lg sm:text-xl font-bold text-[#8C660D]">
            {totalCoSigns}
          </p>
          <p className="text-[11px] sm:text-xs text-slate-600 leading-snug">Resident co-signs</p>
        </div>
      </div>

      {/* Ward Filter & Sort Bar */}
      {endorsements.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="endorsement-ward-filter" className="sr-only">
              Filter endorsements by Kilifi ward
            </label>
            <select
              id="endorsement-ward-filter"
              value={wardFilter}
              onChange={(e) => setWardFilter(e.target.value)}
              className="w-full sm:w-auto px-3 py-2 lg:py-1.5 min-h-[44px] lg:min-h-[38px] rounded-lg border border-[#D5CFC2] bg-white text-base md:text-xs font-medium text-[#0B1220] focus:outline-none focus:ring-2 focus:ring-[#C69722]"
            >
              <option value="All">All Wards ({endorsements.length})</option>
              {wardsRepresented.map((ward) => (
                <option key={ward} value={ward}>
                  {ward} Ward
                </option>
              ))}
            </select>
          </div>

          <div
            role="group"
            aria-label="Sort endorsement notes"
            className="grid grid-cols-2 sm:inline-flex items-center gap-1 p-1 bg-[#F2EFE9] rounded-lg w-full sm:w-fit"
          >
            <button
              type="button"
              onClick={() => setSortMode('cosigned')}
              className={`px-3 py-1.5 min-h-[42px] lg:min-h-[32px] rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                sortMode === 'cosigned'
                  ? 'bg-white text-[#0B1220] border border-[#E2DDD2]'
                  : 'text-slate-600 hover:text-[#0B1220]'
              }`}
            >
              Most Co-Signed
            </button>
            <button
              type="button"
              onClick={() => setSortMode('newest')}
              className={`px-3 py-1.5 min-h-[42px] lg:min-h-[32px] rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                sortMode === 'newest'
                  ? 'bg-white text-[#0B1220] border border-[#E2DDD2]'
                  : 'text-slate-600 hover:text-[#0B1220]'
              }`}
            >
              Newest
            </button>
          </div>
        </div>
      )}

      {/* Feed Entries */}
      {visibleEndorsements.length === 0 ? (
        <div className="py-5 text-center space-y-2.5 border-b border-[#E2DDD2]">
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            {wardFilter !== 'All'
              ? `No endorsements recorded from ${wardFilter} Ward yet.`
              : `No endorsement notes recorded for ${aspirant.fullName} yet.`}
          </p>
          {wardFilter !== 'All' ? (
            <button
              type="button"
              onClick={() => setWardFilter('All')}
              className="text-xs font-semibold text-[#1E3A5F] hover:underline"
            >
              Show all Kilifi wards
            </button>
          ) : (
            <button
              type="button"
              onClick={onStartEndorsement}
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-md bg-[#C69722] text-[#0B1220] text-xs font-bold hover:bg-[#AD8218] transition-colors"
            >
              Add Endorsement Note
            </button>
          )}
        </div>
      ) : (
        <ul
          key={`${wardFilter}-${sortMode}`}
          className="ngwatano-panel-enter divide-y divide-[#E2DDD2] border-b border-[#E2DDD2]"
        >
          {visibleEndorsements.map((item) => {
            const isCoSigned = coSignedIds.includes(item.id);
            const count = item.coSignCount ?? 0;

            return (
              <li
                key={item.id}
                className="py-4 px-2 sm:px-3 -mx-2 sm:-mx-3 rounded-md hover:bg-[#F8F6F1]/75 transition-colors duration-150 space-y-2.5"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <span className="font-semibold text-sm text-[#0B1220]">
                      {item.senderName}
                    </span>
                    {item.senderRole && (
                      <>
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                        <span className="text-[#1E3A5F] font-medium">
                          {item.senderRole}
                        </span>
                      </>
                    )}
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="text-slate-600">{item.senderWard} Ward</span>
                  </div>

                  <time
                    dateTime={item.createdAt}
                    className="font-mono tabular-nums text-[11px] text-slate-500"
                  >
                    {formatNoteDate(item.createdAt)}
                  </time>
                </div>

                <p className="text-sm sm:text-[15px] text-slate-800 leading-relaxed">
                  &ldquo;{item.question}&rdquo;
                </p>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleCoSign(item.id)}
                    aria-pressed={isCoSigned}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 lg:py-1.5 min-h-[44px] lg:min-h-[36px] rounded-md border text-xs font-semibold transition-[color,background-color,border-color,transform] duration-150 active:scale-95 whitespace-nowrap ${
                      isCoSigned
                        ? 'bg-[#0B1220] text-[#E3B84F] border-[#0B1220]'
                        : 'bg-[#F8F6F1] text-[#0B1220] border-[#D5CFC2] hover:border-[#C69722]'
                    }`}
                  >
                    {isCoSigned ? (
                      <Check className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <ThumbsUp className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>{isCoSigned ? 'Co-signed' : 'Co-sign'}</span>
                    <span aria-hidden="true" className="opacity-50">
                      ·
                    </span>
                    <span className="font-mono tabular-nums">{count}</span>
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
