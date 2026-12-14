import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeDefaultTabRanges,
  computeEffectiveStickyOffset,
  computeJumpDestination,
  computeTabCenterScrollLeft,
  computeTabRangesFromRects,
  computeTubeBreakpoints,
  computeTubeProgress,
} from './scrollTubeUtils.ts';

test('computeDefaultTabRanges partitions [0, 1] evenly', () => {
  const ranges = computeDefaultTabRanges(4);
  assert.equal(ranges.length, 4);
  assert.equal(ranges[0].startFrac, 0);
  assert.equal(ranges[0].endFrac, 0.25);
  assert.equal(ranges[3].startFrac, 0.75);
  assert.equal(ranges[3].endFrac, 1);
});

test('computeTabRangesFromRects places split boundaries at midpoint gaps', () => {
  // Two buttons: [0..40] and [60..100] inside a 100px inner track
  const ranges = computeTabRangesFromRects(
    [
      { left: 10, width: 40 },
      { left: 70, width: 40 },
    ],
    10,
    100
  );
  assert.equal(ranges.length, 2);
  assert.equal(ranges[0].startFrac, 0);
  assert.equal(ranges[0].endFrac, 0.5);
  assert.equal(ranges[1].startFrac, 0.5);
  assert.equal(ranges[1].endFrac, 1);
});

test('computeTubeProgress stays near-empty at top, monotonically increases down, reaches 1.0 at end, and drains up', () => {
  const sectionTops = [520, 1100, 1680, 2300, 2780, 3180];
  const groupBottom = 3780;
  const maxScrollY = 3300;
  const viewportHeight = 844;
  const stickyOffsetPx = 106;

  const atHero = computeTubeProgress({
    scrollY: 0,
    maxScrollY,
    viewportHeight,
    stickyOffsetPx,
    sectionTops,
    groupBottom,
  });
  assert.equal(atHero.progress, 0.045);
  assert.equal(atHero.activeIndex, 0);

  const atBioStart = computeTubeProgress({
    scrollY: 404,
    maxScrollY,
    viewportHeight,
    stickyOffsetPx,
    sectionTops,
    groupBottom,
  });
  assert.equal(atBioStart.progress, 0.045);
  assert.equal(atBioStart.activeIndex, 0);

  let prev = atBioStart.progress;
  for (let y = 450; y <= maxScrollY; y += 120) {
    const res = computeTubeProgress({
      scrollY: y,
      maxScrollY,
      viewportHeight,
      stickyOffsetPx,
      sectionTops,
      groupBottom,
    });
    assert.ok(
      res.progress >= prev,
      `Expected monotonic increase at y=${y}: ${res.progress} >= ${prev}`
    );
    prev = res.progress;
  }

  const atEnd = computeTubeProgress({
    scrollY: maxScrollY,
    maxScrollY,
    viewportHeight,
    stickyOffsetPx,
    sectionTops,
    groupBottom,
  });
  assert.equal(atEnd.progress, 1);
  assert.equal(atEnd.activeIndex, sectionTops.length - 1);

  // Scrolling back up reduces fill symmetrically
  const midDown = computeTubeProgress({
    scrollY: 1800,
    maxScrollY,
    viewportHeight,
    stickyOffsetPx,
    sectionTops,
    groupBottom,
  });
  const backUp = computeTubeProgress({
    scrollY: 1100,
    maxScrollY,
    viewportHeight,
    stickyOffsetPx,
    sectionTops,
    groupBottom,
  });
  assert.ok(backUp.progress < midDown.progress);
  assert.ok(backUp.progress > atBioStart.progress);
});

test('computeTubeProgress fills to 1.0 before next band on mid-page sections like Home Electoral Seats', () => {
  const sectionTops = [1750, 1870, 1990, 2110, 2230];
  const groupBottom = 2360;
  const maxScrollY = 3956;

  const beforeSection = computeTubeProgress({
    scrollY: 1500,
    maxScrollY,
    viewportHeight: 844,
    stickyOffsetPx: 106,
    sectionTops,
    groupBottom,
  });
  assert.equal(beforeSection.progress, 0.045);

  const midSection = computeTubeProgress({
    scrollY: 1920,
    maxScrollY,
    viewportHeight: 844,
    stickyOffsetPx: 106,
    sectionTops,
    groupBottom,
  });
  assert.ok(midSection.progress > 0.35 && midSection.progress < 0.75);

  // When the last seat clears the sticky submenu (~2244), tube reaches 100% full
  const endSection = computeTubeProgress({
    scrollY: 2250,
    maxScrollY,
    viewportHeight: 844,
    stickyOffsetPx: 106,
    sectionTops,
    groupBottom,
  });
  assert.equal(endSection.progress, 1);
  assert.equal(endSection.activeIndex, 4);

  // Immediately begins draining on upward scroll once inside the group
  const scrollUpImmediate = computeTubeProgress({
    scrollY: 2200,
    maxScrollY,
    viewportHeight: 844,
    stickyOffsetPx: 106,
    sectionTops,
    groupBottom,
  });
  assert.ok(scrollUpImmediate.progress < 1 && scrollUpImmediate.progress > 0.85);
});

test('computeTubeProgress distributes tied 2-column grid rows cleanly so scroll-up never skips Senator on tablet', () => {
  // Tablet 768x1024 layout on /aspirants: Senator (index 2) and Women Rep (index 3) share row 1 (top=1434)
  const sectionTops = [486, 524, 1434, 1434, 1951, 2468];
  const groupBottom = 3020;
  const maxScrollY = 2320;
  const stickyOffsetPx = 126;

  const { breakpoints } = computeTubeBreakpoints({
    maxScrollY,
    viewportHeight: 1024,
    stickyOffsetPx,
    sectionTops,
    groupBottom,
  });

  // Senator (breakpoints[2]..breakpoints[3]) must have a wide band (>= 120px), never 1px
  const senatorSpan = breakpoints[3] - breakpoints[2];
  const womenRepSpan = breakpoints[4] - breakpoints[3];
  assert.ok(senatorSpan >= 120, `Expected wide Senator span, got ${senatorSpan}`);
  assert.ok(womenRepSpan >= 120, `Expected wide Women Rep span, got ${womenRepSpan}`);

  // Walking back up in 100px steps from maxScrollY hits every single tab 0..5
  const visitedUp = new Set<number>();
  let prevProgress = 1.01;
  for (let y = maxScrollY; y >= 0; y -= 100) {
    const res = computeTubeProgress({
      scrollY: y,
      maxScrollY,
      viewportHeight: 1024,
      stickyOffsetPx,
      sectionTops,
      groupBottom,
    });
    visitedUp.add(res.activeIndex);
    assert.ok(
      res.progress <= prevProgress,
      `Expected monotonic decrease on scroll up at y=${y}: ${res.progress} <= ${prevProgress}`
    );
    prevProgress = res.progress;
  }

  for (let i = 0; i < sectionTops.length; i++) {
    assert.ok(visitedUp.has(i), `Missing tab index ${i} when scrolling up at 100px steps`);
  }

  // Jumping directly to Women Rep breakpoint lands on activeIndex 3
  const jumpWomenRep = computeTubeProgress({
    scrollY: Math.ceil(breakpoints[3] + 6),
    maxScrollY,
    viewportHeight: 1024,
    stickyOffsetPx,
    sectionTops,
    groupBottom,
  });
  assert.equal(jumpWomenRep.activeIndex, 3);
});

test('computeEffectiveStickyOffset and computeJumpDestination clamp targets safely into each tab segment', () => {
  assert.equal(computeEffectiveStickyOffset(106, 390), 110);
  assert.equal(computeEffectiveStickyOffset(106, 768), 126);

  const breakpoints = [1800, 1950, 2100, 2250, 2400];
  const maxScroll = 3500;

  // Clicking first tab (index 0) even if rawTop is slightly before startY lands cleanly inside [1800, 1950]
  const dest0 = computeJumpDestination(0, 1790, maxScroll, breakpoints);
  assert.ok(dest0 >= 1802 && dest0 <= 1946, `dest0=${dest0}`);

  // Clicking a tied middle tab whose rawTop undershoots is pulled cleanly into its segment
  const dest2 = computeJumpDestination(2, 1920, maxScroll, breakpoints);
  assert.ok(dest2 >= 2106 && dest2 <= 2246, `dest2=${dest2}`);

  // Clicking the last tab guarantees passing breakpoints[n - 1] + 6
  const destLast = computeJumpDestination(3, 2245, maxScroll, breakpoints);
  assert.ok(destLast >= 2256 && destLast <= maxScroll, `destLast=${destLast}`);
});

test('computeTabCenterScrollLeft centers overflowing tabs within bounds', () => {
  // No overflow returns 0
  assert.equal(computeTabCenterScrollLeft(320, 326, 200, 80), 0);

  // Middle overflowing tab centers horizontally inside 300px viewport over 540px strip
  const mid = computeTabCenterScrollLeft(540, 300, 240, 80);
  assert.equal(mid, 130);

  // Far right tab clamps cleanly at maxScroll (240)
  const right = computeTabCenterScrollLeft(540, 300, 460, 80);
  assert.equal(right, 240);
});

