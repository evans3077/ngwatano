import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeDefaultTabRanges,
  computeTabRangesFromRects,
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
