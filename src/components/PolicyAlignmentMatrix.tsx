import { useMemo, useRef, useState } from 'react';
import { ArrowLeftRight, ChevronDown, MessageSquarePlus } from 'lucide-react';
import {
  getAspirantPolicyCommitments,
  POLICY_DOMAINS,
} from '../data/policyAlignment';
import { useHorizontalTabCenter } from '../hooks/useScrollEditorial';
import type { AlignmentLevel, Aspirant, PolicyDomainId } from '../types/ngwatano';

interface PolicyAlignmentMatrixProps {
  aspirant: Aspirant;
  contenders: Aspirant[];
  onAskAboutDomain?: (domainTitle: string) => void;
  isActiveChapter?: boolean;
  chapterNumber?: string;
}

type DomainFilter = 'all' | PolicyDomainId;

function getAlignmentLabelStyle(level: AlignmentLevel): {
  barColor: string;
  barWidth: string;
  textColor: string;
} {
  switch (level) {
    case 'Primary Mandate':
      return {
        barColor: 'bg-[#C69722]',
        barWidth: 'w-6',
        textColor: 'text-[#8C660D] font-semibold',
      };
    case 'Active Backing':
      return {
        barColor: 'bg-[#1E3A5F]',
        barWidth: 'w-4',
        textColor: 'text-[#1E3A5F] font-semibold',
      };
    case 'Oversight & Advocacy':
      return {
        barColor: 'bg-slate-400',
        barWidth: 'w-2.5',
        textColor: 'text-slate-600 font-medium',
      };
  }
}

export function PolicyAlignmentMatrix({
  aspirant,
  contenders,
  onAskAboutDomain,
  isActiveChapter = false,
  chapterNumber = '03',
}: PolicyAlignmentMatrixProps) {
  const [selectedDomain, setSelectedDomain] = useState<DomainFilter>('all');
  const [compareId, setCompareId] = useState<string>('');
  const [expandedDomainId, setExpandedDomainId] = useState<PolicyDomainId | null>(
    null
  );
  const domainTablistRef = useRef<HTMLDivElement | null>(null);
  useHorizontalTabCenter(domainTablistRef, selectedDomain);

  const primaryCommitments = useMemo(
    () => getAspirantPolicyCommitments(aspirant),
    [aspirant]
  );

  const compareAspirant = useMemo(
    () => contenders.find((c) => c.id === compareId),
    [contenders, compareId]
  );

  const compareCommitments = useMemo(
    () =>
      compareAspirant ? getAspirantPolicyCommitments(compareAspirant) : null,
    [compareAspirant]
  );

  const visibleDomains = useMemo(
    () =>
      selectedDomain === 'all'
        ? POLICY_DOMAINS
        : POLICY_DOMAINS.filter((d) => d.id === selectedDomain),
    [selectedDomain]
  );

  const primaryMandateCount = primaryCommitments.filter(
    (c) => c.level === 'Primary Mandate'
  ).length;
  const comparePrimaryCount = compareCommitments
    ? compareCommitments.filter((c) => c.level === 'Primary Mandate').length
    : 0;

  const sameSeatFirst = useMemo(() => {
    const sameSeat = contenders.filter((c) => c.seat === aspirant.seat);
    const otherSeats = contenders.filter((c) => c.seat !== aspirant.seat);
    return { sameSeat, otherSeats };
  }, [contenders, aspirant.seat]);

  const firstSameSeat = sameSeatFirst.sameSeat[0];

  return (
    <section
      className={`bg-white border rounded-lg p-3.5 sm:p-7 space-y-3.5 sm:space-y-5 transition-colors duration-200 ${
        isActiveChapter ? 'border-[#C69722]/75' : 'border-[#E2DDD2]'
      }`}
    >
      {/* Header & Quick Contender Compare */}
      <div className="space-y-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-mono tabular-nums font-semibold text-[#8C660D]">
              {chapterNumber}
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span className="font-semibold text-[#8C660D]">
              Ngwatano Charter Alignment
            </span>
          </div>
          <h2 className="font-display text-2xl font-bold text-[#0B1220]">
            Policy Alignment Matrix
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed max-w-prose">
            Commitments across five Kilifi charter priorities.
          </p>
        </div>

        {contenders.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {firstSameSeat && (
              <button
                type="button"
                onClick={() =>
                  setCompareId((prev) =>
                    prev === firstSameSeat.id ? '' : firstSameSeat.id
                  )
                }
                className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] lg:min-h-[38px] rounded-md text-xs font-semibold border transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.98] whitespace-nowrap ${
                  compareId === firstSameSeat.id
                    ? 'bg-[#0B1220] text-[#E3B84F] border-[#0B1220]'
                    : 'bg-[#F8F6F1] text-[#0B1220] border-[#D5CFC2] hover:border-[#C69722]'
                }`}
              >
                <ArrowLeftRight className="w-3.5 h-3.5 shrink-0" />
                <span>
                  vs {firstSameSeat.fullName.split(' ').slice(-1)[0]}
                </span>
              </button>
            )}

            <div className="flex-1 sm:flex-initial min-w-0 sm:min-w-[215px]">
              <label htmlFor="policy-matrix-compare" className="sr-only">
                Compare policy matrix with another Kilifi aspirant
              </label>
              <select
                id="policy-matrix-compare"
                value={compareId}
                onChange={(e) => setCompareId(e.target.value)}
                className="w-full px-3 py-2 min-h-[44px] lg:min-h-[38px] rounded-md border border-[#D5CFC2] bg-[#F8F6F1] text-base md:text-xs font-semibold text-[#0B1220] focus:outline-none focus:ring-2 focus:ring-[#C69722]"
              >
                <option value="">Single Candidate View</option>
                {sameSeatFirst.sameSeat.length > 0 && (
                  <optgroup label={`Other ${aspirant.seat} Contenders`}>
                    {sameSeatFirst.sameSeat.map((c) => (
                      <option key={c.id} value={c.id}>
                        Compare: {c.fullName}
                      </option>
                    ))}
                  </optgroup>
                )}
                {sameSeatFirst.otherSeats.length > 0 && (
                  <optgroup label="Other Kilifi Seats">
                    {sameSeatFirst.otherSeats.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.fullName} ({c.seat})
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Broadsheet Domain Filter Tabs */}
      <div
        ref={domainTablistRef}
        role="tablist"
        aria-label="Filter policy alignment matrix by Kilifi priority"
        className="flex sm:flex-wrap items-center gap-x-2 sm:gap-x-3 border-b border-[#E2DDD2] overflow-x-auto no-scrollbar"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedDomain === 'all'}
          onClick={() => setSelectedDomain('all')}
          className={`px-2.5 py-2.5 lg:pb-2.5 lg:pt-1 min-h-[42px] lg:min-h-[36px] text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 -mb-px ${
            selectedDomain === 'all'
              ? 'border-[#C69722] text-[#0B1220]'
              : 'border-transparent text-slate-500 hover:text-[#0B1220]'
          }`}
        >
          <span>All</span>
          <span className="hidden sm:inline"> (5)</span>
        </button>
        {POLICY_DOMAINS.map((domain) => {
          const active = selectedDomain === domain.id;
          return (
            <button
              key={domain.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedDomain(domain.id)}
              className={`px-2.5 py-2.5 lg:pb-2.5 lg:pt-1 min-h-[42px] lg:min-h-[36px] text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 -mb-px ${
                active
                  ? 'border-[#C69722] text-[#0B1220]'
                  : 'border-transparent text-slate-500 hover:text-[#0B1220]'
              }`}
            >
              {domain.shortLabel}
            </button>
          );
        })}
      </div>

      {/* Broadsheet Alignment Summary Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 py-2.5 border-y border-[#E2DDD2] text-xs text-slate-600">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span>
            <strong className="text-[#0B1220] font-semibold">
              {aspirant.fullName}:
            </strong>{' '}
            <span className="font-mono tabular-nums text-[#8C660D] font-semibold">
              {primaryMandateCount} / 5
            </span>{' '}
            Primary Mandate
          </span>
          {compareAspirant && (
            <span>
              <strong className="text-[#0B1220] font-semibold">
                {compareAspirant.fullName}:
              </strong>{' '}
              <span className="font-mono tabular-nums text-[#1E3A5F] font-semibold">
                {comparePrimaryCount} / 5
              </span>{' '}
              Primary Mandate
            </span>
          )}
        </div>
        <span className="text-slate-500">
          {compareAspirant
            ? 'Side-by-side alignment'
            : 'Select a row for charter benchmark'}
        </span>
      </div>

      {/* Matrix Rows */}
      {compareAspirant && compareCommitments ? (
        /* Side-by-Side Comparison Matrix */
        <div
          key={`cmp-${compareAspirant.id}-${selectedDomain}`}
          className="ngwatano-panel-enter divide-y divide-[#E2DDD2] border-b border-[#E2DDD2]"
        >
          <div className="hidden md:grid md:grid-cols-12 gap-4 pb-2.5 text-xs font-semibold text-slate-500">
            <div className="md:col-span-3">Kilifi Policy Domain</div>
            <div className="md:col-span-4 text-[#0B1220]">{aspirant.fullName}</div>
            <div className="md:col-span-5 text-[#1E3A5F]">
              {compareAspirant.fullName} ({compareAspirant.seat})
            </div>
          </div>

          {visibleDomains.map((domain, idx) => {
            const left = primaryCommitments.find((c) => c.domainId === domain.id);
            const right = compareCommitments.find((c) => c.domainId === domain.id);
            if (!left || !right) return null;
            const leftStyle = getAlignmentLabelStyle(left.level);
            const rightStyle = getAlignmentLabelStyle(right.level);

            return (
              <div
                key={domain.id}
                className="py-3 sm:py-4 grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-4 items-start"
              >
                <div className="md:col-span-3 space-y-1">
                  <span className="font-mono tabular-nums text-[11px] font-semibold text-[#8C660D]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h3 className="font-display text-base font-bold text-[#0B1220]">
                    {domain.title}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {domain.kilifiFocus}
                  </p>
                </div>

                <div className="md:col-span-4 space-y-1.5">
                  <p className="md:hidden text-xs font-semibold text-[#0B1220]">
                    {aspirant.fullName}
                  </p>
                  <div className="flex items-center gap-2 text-xs">
                    <span
                      aria-hidden="true"
                      className={`h-[2px] ${leftStyle.barWidth} ${leftStyle.barColor}`}
                    />
                    <span className={leftStyle.textColor}>{left.level}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    {left.pledge}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {left.deliveryMechanism}
                  </p>
                </div>

                <div className="md:col-span-5 space-y-1.5 md:pl-4 md:border-l md:border-[#E2DDD2]">
                  <p className="md:hidden text-xs font-semibold text-[#1E3A5F]">
                    {compareAspirant.fullName}
                  </p>
                  <div className="flex items-center gap-2 text-xs">
                    <span
                      aria-hidden="true"
                      className={`h-[2px] ${rightStyle.barWidth} ${rightStyle.barColor}`}
                    />
                    <span className={rightStyle.textColor}>{right.level}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    {right.pledge}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {right.deliveryMechanism}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Single Aspirant Charter Alignment Matrix */
        <div
          key={`single-${selectedDomain}`}
          className="ngwatano-panel-enter divide-y divide-[#E2DDD2] border-b border-[#E2DDD2]"
        >
          {visibleDomains.map((domain) => {
            const domainIndex =
              POLICY_DOMAINS.findIndex((d) => d.id === domain.id) + 1;
            const commitment = primaryCommitments.find(
              (c) => c.domainId === domain.id
            );
            if (!commitment) return null;

            const style = getAlignmentLabelStyle(commitment.level);
            const isOpen = expandedDomainId === domain.id;

            return (
              <div
                key={domain.id}
                className={`py-2.5 sm:py-3.5 px-2 sm:px-3 -mx-2 sm:-mx-3 rounded-md transition-colors duration-150 ${
                  isOpen ? 'bg-[#F8F6F1]' : 'hover:bg-[#F8F6F1]/75'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() =>
                    setExpandedDomainId((prev) =>
                      prev === domain.id ? null : domain.id
                    )
                  }
                  className="w-full text-left grid grid-cols-1 md:grid-cols-12 gap-2.5 md:gap-4 items-start py-1 group focus-visible:outline-2 focus-visible:outline-[#C69722] rounded"
                >
                  <div className="md:col-span-4 space-y-1">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono tabular-nums font-semibold text-[#8C660D]">
                        {String(domainIndex).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span
                        aria-hidden="true"
                        className={`h-[2px] ${style.barWidth} ${style.barColor}`}
                      />
                      <span className={style.textColor}>{commitment.level}</span>
                    </div>
                    <h3 className="font-display text-base font-bold text-[#0B1220] group-hover:text-[#1E3A5F] transition-colors">
                      {domain.title}
                    </h3>
                  </div>

                  <div className="md:col-span-7 space-y-1">
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {commitment.pledge}
                    </p>
                    <p className="text-xs text-slate-500">
                      {commitment.wardScope} · {commitment.deliveryMechanism}
                    </p>
                  </div>

                  <div className="md:col-span-1 flex md:justify-end items-center pt-0.5">
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#0B1220]' : ''
                      }`}
                    />
                  </div>
                </button>

                <div className="ngwatano-accordion-body" data-open={isOpen}>
                  <div className="ngwatano-accordion-inner">
                    <div className="mt-2.5 pt-3 border-t border-[#E2DDD2]/80 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center text-xs">
                      <div className="sm:col-span-8 space-y-1">
                        <p className="font-semibold text-[#0B1220]">
                          Ngwatano Chapter Benchmark
                        </p>
                        <p className="text-slate-600 leading-relaxed">
                          {domain.charterStandard}
                        </p>
                      </div>
                      {onAskAboutDomain && (
                        <div className="sm:col-span-4 flex sm:justify-end">
                          <button
                            type="button"
                            onClick={() => onAskAboutDomain(domain.title)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] lg:min-h-[38px] rounded-md border border-[#D5CFC2] bg-white text-xs font-semibold text-[#1E3A5F] hover:border-[#C69722] hover:text-[#0B1220] transition-[color,border-color,transform] duration-150 active:scale-[0.98] whitespace-nowrap"
                          >
                            <MessageSquarePlus className="w-3.5 h-3.5" />
                            <span>Ask on {domain.shortLabel}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
