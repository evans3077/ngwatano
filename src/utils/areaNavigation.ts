import {
  ALL_CONSTITUENCY_NAMES,
  getWardsForConstituency,
} from '../data/kilifiGeography';
import { SEAT_TYPES, type Aspirant, type SeatType } from '../types/ngwatano';

export type SeatFilter = 'All' | SeatType;

export function isValidConstituency(value: string): boolean {
  return (
    value === 'All' ||
    value === 'Countywide' ||
    ALL_CONSTITUENCY_NAMES.includes(value)
  );
}

export function getWardsToDisplay(constituency: string): string[] {
  if (!constituency || constituency === 'All' || constituency === 'Countywide') {
    return [];
  }
  return getWardsForConstituency(constituency);
}

export function isValidWardForConstituency(
  ward: string,
  constituency: string
): boolean {
  if (!ward || ward === 'All') return true;
  const wards = getWardsToDisplay(constituency);
  return wards.includes(ward);
}

export function buildDirectoryUrl(params: {
  constituency?: string;
  ward?: string;
  seat?: SeatFilter;
  query?: string;
}): string {
  const sp = new URLSearchParams();
  if (params.seat && params.seat !== 'All' && SEAT_TYPES.includes(params.seat)) {
    sp.set('seat', params.seat);
  }
  if (
    params.constituency &&
    params.constituency !== 'All' &&
    isValidConstituency(params.constituency)
  ) {
    sp.set('constituency', params.constituency);
    if (
      params.ward &&
      params.ward !== 'All' &&
      isValidWardForConstituency(params.ward, params.constituency)
    ) {
      sp.set('ward', params.ward);
    }
  }
  if (params.query && params.query.trim()) {
    sp.set('q', params.query.trim());
  }
  const qs = sp.toString();
  return qs ? `/aspirants?${qs}` : '/aspirants';
}

export interface DirectoryFilterInput {
  seat: SeatFilter;
  constituency: string;
  ward: string;
  backedOnly?: boolean;
  query: string;
}

export function filterAspirantsList(
  aspirants: Aspirant[],
  filters: DirectoryFilterInput
): Aspirant[] {
  const q = filters.query.trim().toLowerCase();

  const matched = aspirants.filter((a) => {
    if (a.endorsedStatus === 'Archived') return false;
    if (filters.seat !== 'All' && a.seat !== filters.seat) return false;

    if (filters.constituency !== 'All') {
      if (filters.constituency === 'Countywide') {
        if (a.constituency !== 'Countywide') return false;
      } else if (a.constituency !== filters.constituency) {
        return false;
      }
    }

    if (filters.ward !== 'All' && a.ward !== filters.ward) {
      return false;
    }

    if (
      filters.backedOnly &&
      a.endorsedStatus !== 'Official Flagbearer' &&
      a.endorsedStatus !== 'Endorsed'
    ) {
      return false;
    }

    if (q) {
      const pillarText = a.manifestoPillars
        .map((p) => `${p.title} ${p.summary}`)
        .join(' ');
      const haystack = [
        a.fullName,
        a.seat,
        a.constituency,
        a.ward ?? '',
        a.homeRoots ?? '',
        a.tagline,
        a.bio,
        pillarText,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });

  return matched
    .map((item, idx) => ({ item, idx }))
    .sort((a, b) => {
      const seatDiff =
        SEAT_TYPES.indexOf(a.item.seat) - SEAT_TYPES.indexOf(b.item.seat);
      return seatDiff !== 0 ? seatDiff : a.idx - b.idx;
    })
    .map((entry) => entry.item);
}

function normalizeOriginText(value: string): string {
  return value
    .toLowerCase()
    .replace(/\b(ward|constituency|sub-county|county)\b/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function hasDistinctHomeRoots(
  constituency: string,
  ward?: string,
  homeRoots?: string
): boolean {
  const rawRoots = (homeRoots ?? '').trim();
  if (!rawRoots) return false;
  const normalizedRoots = normalizeOriginText(rawRoots);
  if (!normalizedRoots) return false;

  const locationStr = ward ? `${ward}, ${constituency}` : constituency;
  const normalizedLocation = normalizeOriginText(locationStr);
  return normalizedRoots !== normalizedLocation;
}

