export interface TabRange {
  startFrac: number;
  endFrac: number;
}

export interface TabRectLike {
  left: number;
  width: number;
}

export interface TubeProgressInput {
  scrollY: number;
  maxScrollY: number;
  viewportHeight: number;
  stickyOffsetPx: number;
  sectionTops: number[];
  groupBottom: number;
  tabRanges?: TabRange[];
  minFill?: number;
}

export interface TubeProgressResult {
  progress: number;
  activeIndex: number;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function computeDefaultTabRanges(count: number): TabRange[] {
  if (count <= 0) return [];
  const ranges: TabRange[] = [];
  for (let i = 0; i < count; i++) {
    ranges.push({
      startFrac: i / count,
      endFrac: (i + 1) / count,
    });
  }
  return ranges;
}

/**
 * Computes contiguous [startFrac, endFrac] territories across [0, 1] for each tab
 * inside the submenu track so that section boundaries align with the midpoint gap
 * between adjacent tab labels.
 */
export function computeTabRangesFromRects(
  rects: TabRectLike[],
  trackInnerLeft: number,
  trackInnerWidth: number
): TabRange[] {
  const n = rects.length;
  if (n === 0) return [];
  if (trackInnerWidth <= 0 || rects.some((r) => r.width <= 0)) {
    return computeDefaultTabRanges(n);
  }
  if (n === 1) {
    return [{ startFrac: 0, endFrac: 1 }];
  }

  const boundaries: number[] = [0];
  for (let i = 0; i < n - 1; i++) {
    const currRight = rects[i].left + rects[i].width;
    const nextLeft = rects[i + 1].left;
    const midpointPx = (currRight + nextLeft) / 2 - trackInnerLeft;
    const prevBoundary = boundaries[i];
    const frac = clamp(
      midpointPx / trackInnerWidth,
      prevBoundary + 0.001,
      1 - (n - 1 - i) * 0.001
    );
    boundaries.push(frac);
  }
  boundaries.push(1);

  return Array.from({ length: n }, (_, i) => ({
    startFrac: boundaries[i],
    endFrac: boundaries[i + 1],
  }));
}

/**
 * Pure piecewise-linear scroll-to-fill mapper.
 * - Starts near-empty (minFill) at the top of the first section.
 * - Fills smoothly in lockstep with scrollY across each section's tab range.
 * - Reaches 1.0 (100% full) when scrolling through the section group ends
 *   (whether mid-page before the next section or at maxScrollY near page bottom).
 * - Symmetrically drains when scrolling back up.
 */
export function computeTubeProgress(
  input: TubeProgressInput
): TubeProgressResult {
  const {
    scrollY,
    maxScrollY,
    stickyOffsetPx,
    sectionTops,
    groupBottom,
    tabRanges,
  } = input;

  const n = sectionTops.length;
  if (n === 0) {
    return { progress: 0, activeIndex: 0 };
  }

  const minFill = clamp(input.minFill ?? 0.045, 0.01, 0.25);
  const ranges =
    tabRanges && tabRanges.length === n
      ? tabRanges
      : computeDefaultTabRanges(n);

  const safeTops = [...sectionTops];
  for (let i = 1; i < n; i++) {
    if (safeTops[i] < safeTops[i - 1]) {
      safeTops[i] = safeTops[i - 1];
    }
  }
  const safeGroupBottom = Math.max(groupBottom, safeTops[n - 1] + 40);

  const startAnchor = Math.max(0, stickyOffsetPx + 6);
  const startY = Math.max(0, safeTops[0] - startAnchor);

  const stickyEndPad = Math.max(startAnchor + 4, stickyOffsetPx + 10);
  const safeMaxScroll = Math.max(0, maxScrollY - 4);
  const rawEndY = safeGroupBottom - stickyEndPad;
  const endY = Math.max(startY + n, Math.min(safeMaxScroll, rawEndY));

  if (scrollY <= startY) {
    return { progress: minFill, activeIndex: 0 };
  }
  if (scrollY >= endY) {
    return { progress: 1, activeIndex: n - 1 };
  }

  const endAnchor = Math.max(startAnchor, safeGroupBottom - endY);
  const totalSpan = Math.max(1, safeGroupBottom - safeTops[0]);

  const breakpoints: number[] = [startY];
  for (let i = 1; i < n; i++) {
    const posRatio = clamp((safeTops[i] - safeTops[0]) / totalSpan, 0, 1);
    const blendedAnchor = startAnchor + (endAnchor - startAnchor) * posRatio;
    const rawBp = safeTops[i] - blendedAnchor;
    const minBp = breakpoints[i - 1] + 1;
    const maxBp = endY - (n - i);
    breakpoints.push(clamp(rawBp, minBp, Math.max(minBp, maxBp)));
  }
  breakpoints.push(endY);

  let seg = n - 1;
  for (let i = 0; i < n; i++) {
    if (scrollY <= breakpoints[i + 1]) {
      seg = i;
      break;
    }
  }

  const segStart = breakpoints[seg];
  const segEnd = breakpoints[seg + 1];
  const localT = segEnd > segStart ? clamp((scrollY - segStart) / (segEnd - segStart), 0, 1) : 1;

  const range = ranges[seg];
  const rawFrac = range.startFrac + (range.endFrac - range.startFrac) * localT;
  const progress = clamp(minFill + (1 - minFill) * rawFrac, minFill, 1);

  return {
    progress,
    activeIndex: seg,
  };
}
