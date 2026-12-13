import type {
  AlignmentLevel,
  Aspirant,
  PolicyCommitment,
  PolicyDomainId,
  SeatType,
} from '../types/ngwatano';

export interface PolicyDomainMeta {
  id: PolicyDomainId;
  shortLabel: string;
  title: string;
  charterStandard: string;
  kilifiFocus: string;
}

export const POLICY_DOMAINS: PolicyDomainMeta[] = [
  {
    id: 'water',
    shortLabel: 'Water',
    title: 'Clean Water & Boreholes',
    charterStandard:
      'Expand piped water lines, rehabilitate ward boreholes, and safeguard community water kiosk pricing.',
    kilifiFocus: 'Ganze, Magarini, Kaloleni & urban standpipes',
  },
  {
    id: 'bursaries',
    shortLabel: 'Bursaries',
    title: 'Bursaries & Technical Skills',
    charterStandard:
      'Publish open bursary calendars and ring-fence allocations for secondary students and TVET trainees.',
    kilifiFocus: 'County, NG-CDF & NGAAF transparent awards',
  },
  {
    id: 'enterprise',
    shortLabel: 'Trade & Chamas',
    title: 'Markets, Bodaboda & Chamas',
    charterStandard:
      'Protect small traders from punitive levies, build shaded stalls and stage shelters, and back chama SACCO credit.',
    kilifiFocus: 'Malindi, Mtwapa, Mariakani & Sokoni traders',
  },
  {
    id: 'health_land',
    shortLabel: 'Health & Land',
    title: 'Ward Clinics & Land Security',
    charterStandard:
      'Keep Level 2 & 3 dispensaries stocked with essential medicine and defend community land title adjudication.',
    kilifiFocus: 'Ward dispensaries & settlement security',
  },
  {
    id: 'accountability',
    shortLabel: 'Accountability',
    title: 'Open Barazas & Budget Audits',
    charterStandard:
      'Hold regular public ward barazas, answer resident inquiries on record, and track project budgets openly.',
    kilifiFocus: 'All 7 constituencies & 35 Kilifi wards',
  },
];

const SEAT_DEFAULT_LEVELS: Record<SeatType, Record<PolicyDomainId, AlignmentLevel>> = {
  Governor: {
    water: 'Primary Mandate',
    bursaries: 'Active Backing',
    enterprise: 'Primary Mandate',
    health_land: 'Primary Mandate',
    accountability: 'Primary Mandate',
  },
  Senator: {
    water: 'Oversight & Advocacy',
    bursaries: 'Oversight & Advocacy',
    enterprise: 'Active Backing',
    health_land: 'Primary Mandate',
    accountability: 'Primary Mandate',
  },
  'Women Representative': {
    water: 'Active Backing',
    bursaries: 'Primary Mandate',
    enterprise: 'Primary Mandate',
    health_land: 'Primary Mandate',
    accountability: 'Active Backing',
  },
  MP: {
    water: 'Active Backing',
    bursaries: 'Primary Mandate',
    enterprise: 'Active Backing',
    health_land: 'Oversight & Advocacy',
    accountability: 'Primary Mandate',
  },
  MCA: {
    water: 'Primary Mandate',
    bursaries: 'Active Backing',
    enterprise: 'Primary Mandate',
    health_land: 'Primary Mandate',
    accountability: 'Primary Mandate',
  },
};

const DOMAIN_KEYWORDS: Record<PolicyDomainId, string[]> = {
  water: ['water', 'borehole', 'irrigation', 'piped', 'pipeline', 'kiosk', 'drainage'],
  bursaries: ['bursary', 'bursaries', 'school', 'girl', 'stem', 'ecd', 'technical', 'vocational', 'education'],
  enterprise: ['market', 'boda', 'trader', 'chama', 'grant', 'sacco', 'enterprise', 'jobs', 'youth'],
  health_land: ['health', 'clinic', 'dispensary', 'maternal', 'land', 'title', 'sanitation', 'refuse'],
  accountability: ['audit', 'oversight', 'transparent', 'ward', 'lighting', 'road', 'equalization', 'baraza'],
};

function defaultScopeForAspirant(aspirant: Aspirant): string {
  if (aspirant.ward) return `${aspirant.ward} Ward (${aspirant.constituency})`;
  if (aspirant.constituency !== 'Countywide') {
    return `${aspirant.constituency} Constituency`;
  }
  return 'All 7 Kilifi Constituencies';
}

function defaultMechanismForSeat(seat: SeatType, domainId: PolicyDomainId): string {
  switch (seat) {
    case 'Governor':
      if (domainId === 'water') return 'County Water & Irrigation Capital Budget';
      if (domainId === 'bursaries') return 'Kilifi County Ward Scholarship Fund';
      if (domainId === 'enterprise') return 'County Trade & Cooperative Credit Desk';
      if (domainId === 'health_land') return 'County Health Facilities & Lands Department';
      return 'Quarterly County Expenditure & Project Audits';
    case 'Senator':
      if (domainId === 'health_land') return 'Senate Lands Committee & Legal Adjudication';
      if (domainId === 'accountability') return 'Senate Public Accounts & Audit Hearings';
      return 'Senate Revenue Oversight & Equalization Motion';
    case 'Women Representative':
      if (domainId === 'bursaries' || domainId === 'enterprise') {
        return 'NGAAF Chama Grants & Girl-Child Bursaries';
      }
      if (domainId === 'health_land') return 'Maternal Dignity & Market Sanitation Fund';
      return 'Sub-County NGAAF Public Award Register';
    case 'MP':
      if (domainId === 'bursaries') return 'Constituency NG-CDF Bursary & TVET Portal';
      if (domainId === 'water') return 'National Water Agency & NG-CDF Co-Funding';
      if (domainId === 'enterprise') return 'Constituency Youth Hubs & Feeder Roads';
      return 'National Assembly Oversight & Ward Clinics';
    case 'MCA':
      if (domainId === 'water') return 'Ward Development Fund Water Kiosks';
      if (domainId === 'enterprise') return 'County Assembly Market By-Laws & Stage Shelters';
      if (domainId === 'health_land') return 'Ward ECD, Sanitation & Dispensary Motions';
      return 'Ward Baraza Follow-Through & Assembly Oversight';
  }
}

/**
 * Returns a complete 5-domain policy commitment matrix for any aspirant.
 * Uses curated commitments when defined and gracefully derives commitments from
 * manifesto pillars + seat mandate for newly added or edited profiles.
 */
export function getAspirantPolicyCommitments(aspirant: Aspirant): PolicyCommitment[] {
  const byDomain = new Map<PolicyDomainId, PolicyCommitment>();
  for (const item of aspirant.policyCommitments ?? []) {
    byDomain.set(item.domainId, item);
  }

  const scope = defaultScopeForAspirant(aspirant);

  return POLICY_DOMAINS.map((domain) => {
    const existing = byDomain.get(domain.id);
    if (existing) return existing;

    const keywords = DOMAIN_KEYWORDS[domain.id];
    const matchedPillar = aspirant.manifestoPillars.find((pillar) => {
      const text = `${pillar.title} ${pillar.summary}`.toLowerCase();
      return keywords.some((kw) => text.includes(kw));
    });

    const fallbackLevel = SEAT_DEFAULT_LEVELS[aspirant.seat][domain.id];

    return {
      domainId: domain.id,
      level: matchedPillar ? 'Primary Mandate' : fallbackLevel,
      pledge: matchedPillar
        ? `${matchedPillar.title}: ${matchedPillar.summary}`
        : `${domain.charterStandard} Coordinated with ${scope} chapters.`,
      wardScope: scope,
      deliveryMechanism: defaultMechanismForSeat(aspirant.seat, domain.id),
    };
  });
}
