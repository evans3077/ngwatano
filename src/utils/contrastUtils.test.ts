import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  getContrastRatio,
  NGWATANO_CONTRAST_TOKENS as T,
} from './contrastUtils.ts';

describe('NGWATANO WCAG AAA contrast token system', () => {
  it('ensures all light-surface text tokens meet WCAG AAA (>= 7.0:1) on White, Cream, and Stone', () => {
    const lightSurfaces = [T.surfaceWhite, T.surfaceCream, T.surfaceStone];
    const lightTextInks = [
      ['inkPrimary', T.inkPrimary],
      ['inkSecondary', T.inkSecondary],
      ['inkMuted', T.inkMuted],
      ['inkBronzeAccent', T.inkBronzeAccent],
      ['inkLinkBlue', T.inkLinkBlue],
    ] as const;

    for (const surface of lightSurfaces) {
      for (const [label, ink] of lightTextInks) {
        const ratio = getContrastRatio(ink, surface);
        assert.ok(
          ratio >= 7.0,
          `${label} (${ink}) on ${surface} has contrast ${ratio.toFixed(2)}:1, expected >= 7.0:1`
        );
      }
    }
  });

  it('ensures placeholder text meets WCAG AAA (>= 7.0:1) on White inputs', () => {
    const ratio = getContrastRatio(T.inkPlaceholder, T.surfaceWhite);
    assert.ok(
      ratio >= 7.0,
      `Placeholder (${T.inkPlaceholder}) on white has contrast ${ratio.toFixed(2)}:1, expected >= 7.0:1`
    );
  });

  it('ensures form input and interactive borders exceed WCAG 1.4.11 (>= 4.5:1)', () => {
    for (const surface of [T.surfaceWhite, T.surfaceCream]) {
      const controlRatio = getContrastRatio(T.borderControl, surface);
      const activeRatio = getContrastRatio(T.borderActiveGold, surface);
      assert.ok(
        controlRatio >= 4.5,
        `Control border (${T.borderControl}) on ${surface} is ${controlRatio.toFixed(2)}:1, expected >= 4.5:1`
      );
      assert.ok(
        activeRatio >= 4.5,
        `Active gold border (${T.borderActiveGold}) on ${surface} is ${activeRatio.toFixed(2)}:1, expected >= 4.5:1`
      );
    }
  });

  it('ensures all dark-surface inks and sunlit gold meet WCAG AAA (>= 7.0:1)', () => {
    const darkSurfaces = [T.surfaceNavyDeep, T.surfaceNavyMid];
    const darkInks = [
      ['darkInkPrimary', T.darkInkPrimary],
      ['darkInkSecondary', T.darkInkSecondary],
      ['darkInkGold', T.darkInkGold],
    ] as const;

    for (const surface of darkSurfaces) {
      for (const [label, ink] of darkInks) {
        const ratio = getContrastRatio(ink, surface);
        assert.ok(
          ratio >= 7.0,
          `${label} (${ink}) on ${surface} has contrast ${ratio.toFixed(2)}:1, expected >= 7.0:1`
        );
      }
    }
  });

  it('ensures primary gold CTA buttons achieve WCAG AAA dark-on-gold contrast (>= 7.0:1)', () => {
    const restRatio = getContrastRatio(T.inkPrimary, T.ctaGoldBg);
    const hoverRatio = getContrastRatio(T.inkPrimary, T.ctaGoldHoverBg);
    assert.ok(
      restRatio >= 7.0,
      `Gold CTA text on rest background is ${restRatio.toFixed(2)}:1, expected >= 7.0:1`
    );
    assert.ok(
      hoverRatio >= 7.0,
      `Gold CTA text on hover background is ${hoverRatio.toFixed(2)}:1, expected >= 7.0:1`
    );
  });
});
