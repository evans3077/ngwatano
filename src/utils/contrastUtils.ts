export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

/**
 * Parses a 3-digit or 6-digit hex color string into 8-bit RGB channels.
 */
export function parseHexColor(hex: string): RgbColor {
  const cleaned = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{6}$/.test(cleaned)) {
    throw new Error(`Invalid hex color: ${hex}`);
  }
  const full =
    cleaned.length === 3
      ? cleaned
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : cleaned;

  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
}

/**
 * WCAG 2.1 relative luminance calculation.
 */
export function getRelativeLuminance(hex: string): number {
  const { r, g, b } = parseHexColor(hex);
  const toLinear = (channel: number) => {
    const srgb = channel / 255;
    return srgb <= 0.03928
      ? srgb / 12.92
      : Math.pow((srgb + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/**
 * Computes WCAG 2.1 contrast ratio between two hex colors (range 1..21).
 */
export function getContrastRatio(foregroundHex: string, backgroundHex: string): number {
  const l1 = getRelativeLuminance(foregroundHex);
  const l2 = getRelativeLuminance(backgroundHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Canonical NGWATANO WCAG AAA color palette tokens.
 * Every text token is tuned for effortless readability for older adults
 * and users with low vision under bright coastal daylight.
 */
export const NGWATANO_CONTRAST_TOKENS = {
  // Light surfaces (crisp editorial alabaster + coastal mist)
  surfaceWhite: '#FFFFFF',
  surfaceCream: '#F8FAFC',
  surfaceStone: '#EEF2F6',

  // Dark surfaces (deep coastal navy)
  surfaceNavyDeep: '#0D1524',
  surfaceNavyMid: '#152033',

  // Light-surface inks (target >= 7.0:1 WCAG AAA)
  inkPrimary: '#0B111C',
  inkSecondary: '#1F2735',
  inkMuted: '#363F4F',
  inkPlaceholder: '#454E5E',
  inkBronzeAccent: '#5B3D00',
  inkLinkBlue: '#0D3456',

  // Light-surface UI control & border tokens (target >= 4.5:1 for interactive fields)
  borderControl: '#5E697B',
  borderActiveGold: '#8E6300',

  // Dark-surface inks (target >= 7.0:1 WCAG AAA)
  darkInkPrimary: '#FFFFFF',
  darkInkSecondary: '#E2E8F0',
  darkInkGold: '#F7D154',

  // CTA button surfaces (dark/white contrast >= 7.0:1)
  ctaNavyBg: '#0D1524',
  ctaNavyHoverBg: '#152033',
  ctaGoldBg: '#E2AD24',
  ctaGoldHoverBg: '#F0C042',
} as const;
