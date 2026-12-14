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

export interface TubeBreakpointsResult {
  startY: number;
  endY: number;
  minFill: number;
  ranges: TabRange[];
  breakpoints: number[];
}

const SAME_ROW_TOLERANCE_PX = 20;

/**
 * Computes piecewise scroll-Y breakpoints for each section tab.
 * Handles tied/shared grid rows (such as 2-column tablet layouts) by distributing
 * the shared row's vertical scroll span proportionally across those tabs instead
 * of collapsing any tab to a 1px dead zone.
 */
export function computeTubeBreakpoints(
  input: Omit<TubeProgressInput, 'scrollY'>
): TubeBreakpointsResult {
  const {
    maxScrollY,
    stickyOffsetPx,
    sectionTops,
    groupBottom,
    tabRanges,
  } = input;

  const minFill = clamp(input.minFill ?? 0.045, 0.01, 0.25);
  const n = sectionTops.length;
  if (n === 0) {
    return {
      startY: 0,
      endY: 0,
      minFill,
      ranges: [],
      breakpoints: [],
    };
  }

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

  const endAnchor = Math.max(startAnchor, safeGroupBottom - endY);
  const totalSpan = Math.max(1, safeGroupBottom - safeTops[0]);

  const rawBreakpoints: number[] = [startY];
  for (let i = 1; i < n; i++) {
    const posRatio = clamp((safeTops[i] - safeTops[0]) / totalSpan, 0, 1);
    const blendedAnchor = startAnchor + (endAnchor - startAnchor) * posRatio;
    const rawBp = clamp(safeTops[i] - blendedAnchor, startY, endY);
    rawBreakpoints.push(rawBp);
  }
  rawBreakpoints.push(endY);

  // Distribute tied or near-tied rows (within SAME_ROW_TOLERANCE_PX) proportionally
  const breakpoints = [...rawBreakpoints];
  let idx = 0;
  while (idx < n) {
    let endCluster = idx;
    while (
      endCluster + 1 < n &&
      safeTops[endCluster + 1] - safeTops[idx] <= SAME_ROW_TOLERANCE_PX
    ) {
      endCluster++;
    }

    if (endCluster > idx) {
      const bandStart = idx === 0 ? startY : breakpoints[idx];
      const bandEnd = endCluster + 1 < n ? rawBreakpoints[endCluster + 1] : endY;
      const bandSpan = Math.max(0, bandEnd - bandStart);

      const clusterWidths: number[] = [];
      let totalWeight = 0;
      for (let m = idx; m <= endCluster; m++) {
        const w = Math.max(0.01, ranges[m].endFrac - ranges[m].startFrac);
        clusterWidths.push(w);
        totalWeight += w;
      }

      let accWeight = 0;
      for (let m = idx; m <= endCluster; m++) {
        if (m > idx) {
          const frac = totalWeight > 0 ? accWeight / totalWeight : (m - idx) / (endCluster - idx + 1);
          breakpoints[m] = bandStart + bandSpan * frac;
        }
        accWeight += clusterWidths[m - idx];
      }
    }

    idx = endCluster + 1;
  }

  // Ensure strictly monotonic ordering inside [startY, endY]
  for (let i = 1; i < n; i++) {
    const minBp = breakpoints[i - 1] + 1;
    const maxBp = endY - (n - i);
    breakpoints[i] = clamp(breakpoints[i], minBp, Math.max(minBp, maxBp));
  }
  breakpoints[n] = Math.max(breakpoints[n - 1] + 1, endY);

  return {
    startY,
    endY,
    minFill,
    ranges,
    breakpoints,
  };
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
  const n = input.sectionTops.length;
  if (n === 0) {
    return { progress: 0, activeIndex: 0 };
  }

  const { startY, endY, minFill, ranges, breakpoints } =
    computeTubeBreakpoints(input);

  if (input.scrollY <= startY) {
    return { progress: minFill, activeIndex: 0 };
  }
  if (input.scrollY >= endY) {
    return { progress: 1, activeIndex: n - 1 };
  }

  let seg = n - 1;
  for (let i = 0; i < n; i++) {
    if (input.scrollY <= breakpoints[i + 1]) {
      seg = i;
      break;
    }
  }

  const segStart = breakpoints[seg];
  const segEnd = breakpoints[seg + 1];
  const localT =
    segEnd > segStart ? clamp((input.scrollY - segStart) / (segEnd - segStart), 0, 1) : 1;

  const range = ranges[seg];
  const rawFrac = range.startFrac + (range.endFrac - range.startFrac) * localT;
  const progress = clamp(minFill + (1 - minFill) * rawFrac, minFill, 1);

  return {
    progress,
    activeIndex: seg,
  };
}

export function computeEffectiveStickyOffset(
  baseOffsetPx: number,
  viewportWidth: number
): number {
  return viewportWidth >= 768
    ? Math.max(baseOffsetPx, 126)
    : Math.max(baseOffsetPx, 110);
}

/**
 * Computes a bounded scroll-Y target for jumping directly to tab `index`,
 * guaranteeing that clicking any tab always lands cleanly inside that tab's
 * active segment [breakpoints[index], breakpoints[index + 1]] rather than
 * overshooting or falling short on tied grid rows or compact sections.
 */
export function computeJumpDestination(
  index: number,
  rawTop: number,
  maxScroll: number,
  breakpoints: number[]
): number {
  const safeMax = Math.max(0, maxScroll);
  const clampedRaw = clamp(rawTop, 0, safeMax);
  const n = Math.max(0, breakpoints.length - 1);
  if (n === 0 || index < 0 || index >= n) {
    return clampedRaw;
  }

  const segStart = breakpoints[index];
  const segEnd = breakpoints[index + 1];

  if (index === 0) {
    const minTarget = Math.min(safeMax, segStart + 2);
    const maxTarget = Math.max(minTarget, segEnd - 4);
    return Math.round(clamp(clampedRaw, minTarget, maxTarget));
  }

  if (index === n - 1) {
    const minTarget = Math.min(safeMax, segStart + 6);
    return Math.round(clamp(Math.max(clampedRaw, minTarget), 0, safeMax));
  }

  const minTarget = Math.min(safeMax, segStart + 6);
  const maxTarget = Math.max(minTarget, segEnd - 4);
  return Math.round(clamp(clampedRaw, minTarget, maxTarget));
}

/**
 * Computes the horizontal scrollLeft needed to center an active tab inside an
 * overflowing tablist on narrow screens.
 */
export function computeTabCenterScrollLeft(
  containerScrollWidth: number,
  containerClientWidth: number,
  tabOffsetLeft: number,
  tabOffsetWidth: number
): number {
  if (containerScrollWidth <= containerClientWidth + 2) return 0;
  const maxScroll = Math.max(0, containerScrollWidth - containerClientWidth);
  const centered = tabOffsetLeft - containerClientWidth / 2 + tabOffsetWidth / 2;
  return Math.round(clamp(centered, 0, maxScroll));
}

