import type { Locale } from '@/lib/i18n/types';
import type { VisionSimulationMode } from './types';

export interface TileColorSpec {
  id: string;
  bgHex: string;
  hoverHex: string;
  textHex: string;
  borderClass: string;
  badgeClass: string;
}

/**
 * Standard Neon Arcade palette tuned so every tile satisfies WCAG 2.1 AA (>= 4.5:1)
 * including dark ink (#090b14) on the bright Gold/Yellow tile.
 */
export const STANDARD_TILE_PALETTE: TileColorSpec[] = [
  {
    id: 'red',
    bgHex: '#d91e41',
    hoverHex: '#e62e50',
    textHex: '#ffffff',
    borderClass: 'border-rose-200/35',
    badgeClass: 'bg-black/25 text-white',
  },
  {
    id: 'blue',
    bgHex: '#1d5fd6',
    hoverHex: '#2b6ee6',
    textHex: '#ffffff',
    borderClass: 'border-blue-200/35',
    badgeClass: 'bg-black/25 text-white',
  },
  {
    id: 'gold',
    bgHex: '#f5a600',
    hoverHex: '#ffb31a',
    textHex: '#090b14',
    borderClass: 'border-amber-950/35',
    badgeClass: 'bg-black/15 text-[#090b14]',
  },
  {
    id: 'emerald',
    bgHex: '#008744',
    hoverHex: '#00994d',
    textHex: '#ffffff',
    borderClass: 'border-emerald-200/35',
    badgeClass: 'bg-black/25 text-white',
  },
];

/**
 * Okabe-Ito inspired Color-Vision-Deficiency (CVD) safe palette:
 * Distinct hues & luminance values verified >= 4.5:1 contrast across
 * Protanopia, Deuteranopia, and Tritanopia.
 */
export const CVD_SAFE_TILE_PALETTE: TileColorSpec[] = [
  {
    id: 'okabe-blue',
    bgHex: '#005587',
    hoverHex: '#0066a1',
    textHex: '#ffffff',
    borderClass: 'border-sky-200/45',
    badgeClass: 'bg-black/25 text-white',
  },
  {
    id: 'okabe-orange',
    bgHex: '#e69f00',
    hoverHex: '#f5ad0a',
    textHex: '#090b14',
    borderClass: 'border-amber-950/40',
    badgeClass: 'bg-black/15 text-[#090b14]',
  },
  {
    id: 'okabe-pink',
    bgHex: '#cc79a7',
    hoverHex: '#d68bb5',
    textHex: '#090b14',
    borderClass: 'border-pink-950/35',
    badgeClass: 'bg-black/15 text-[#090b14]',
  },
  {
    id: 'okabe-teal',
    bgHex: '#005c43',
    hoverHex: '#006e50',
    textHex: '#ffffff',
    borderClass: 'border-teal-200/45',
    badgeClass: 'bg-black/25 text-white',
  },
];

export const CVD_MATRICES: Record<
  Exclude<VisionSimulationMode, 'normal' | 'low_vision'>,
  number[]
> = {
  protanopia: [
    0.567, 0.433, 0, 0, 0,
    0.558, 0.442, 0, 0, 0,
    0, 0.242, 0.758, 0, 0,
    0, 0, 0, 1, 0,
  ],
  deuteranopia: [
    0.625, 0.375, 0, 0, 0,
    0.7, 0.3, 0, 0, 0,
    0, 0.3, 0.7, 0, 0,
    0, 0, 0, 1, 0,
  ],
  tritanopia: [
    0.95, 0.05, 0, 0, 0,
    0, 0.433, 0.567, 0, 0,
    0, 0.475, 0.525, 0, 0,
    0, 0, 0, 1, 0,
  ],
  grayscale: [
    0.2126, 0.7152, 0.0722, 0, 0,
    0.2126, 0.7152, 0.0722, 0, 0,
    0.2126, 0.7152, 0.0722, 0, 0,
    0, 0, 0, 1, 0,
  ],
};

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export function hexToRgb(hex: string): RgbColor {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function rgbToHex({ r, g, b }: RgbColor): string {
  const toHex = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function simulateHexColor(
  hex: string,
  mode: Exclude<VisionSimulationMode, 'normal' | 'low_vision'>
): string {
  const { r, g, b } = hexToRgb(hex);
  const m = CVD_MATRICES[mode];
  return rgbToHex({
    r: m[0] * r + m[1] * g + m[2] * b,
    g: m[5] * r + m[6] * g + m[7] * b,
    b: m[10] * r + m[11] * g + m[12] * b,
  });
}

export function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const linearize = (channel: number) => {
    const srgb = channel / 255;
    return srgb <= 0.03928
      ? srgb / 12.92
      : Math.pow((srgb + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

export function computeWcagContrastRatio(fgHex: string, bgHex: string): number {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function worstCaseCvdContrast(fgHex: string, bgHex: string): {
  minRatio: number;
  worstMode: 'protanopia' | 'deuteranopia' | 'tritanopia';
} {
  const modes: Array<'protanopia' | 'deuteranopia' | 'tritanopia'> = [
    'protanopia',
    'deuteranopia',
    'tritanopia',
  ];
  let minRatio = Infinity;
  let worstMode: 'protanopia' | 'deuteranopia' | 'tritanopia' = 'protanopia';

  for (const mode of modes) {
    const simFg = simulateHexColor(fgHex, mode);
    const simBg = simulateHexColor(bgHex, mode);
    const ratio = computeWcagContrastRatio(simFg, simBg);
    if (ratio < minRatio) {
      minRatio = ratio;
      worstMode = mode;
    }
  }

  return { minRatio, worstMode };
}

/**
 * Plain-language localized color naming (inspired by Inclusive Bible's ColorAccessibility)
 * so color-blind creators can identify swatches without guessing hex values.
 */
export function describeColorName(hex: string, locale: Locale): string {
  const { r, g, b } = hexToRgb(hex);
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  const d = max - min;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));

  let h = 0;
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h = Math.round(h * 60);
    if (h < 0) h += 360;
  }

  const pick = (en: string, es: string, pt: string) =>
    locale === 'es-ES' ? es : locale === 'pt-BR' ? pt : en;

  if (l >= 0.94) return pick('White', 'Blanco', 'Branco');
  if (l <= 0.1) return pick('Black', 'Negro', 'Preto');
  if (s <= 0.12) {
    if (l >= 0.72) return pick('Light Gray', 'Gris Claro', 'Cinza Claro');
    if (l <= 0.35) return pick('Dark Gray', 'Gris Oscuro', 'Cinza Escuro');
    return pick('Gray', 'Gris', 'Cinza');
  }

  if (h < 15 || h >= 345) return pick('Red', 'Rojo', 'Vermelho');
  if (h < 40) return pick('Orange / Coral', 'Naranja / Coral', 'Laranja / Coral');
  if (h < 65) return pick('Gold / Yellow', 'Dorado / Amarillo', 'Dourado / Amarelo');
  if (h < 160) return pick('Emerald / Green', 'Verde Esmeralda', 'Verde Esmeralda');
  if (h < 200) return pick('Teal / Cyan', 'Cian / Turquesa', 'Ciano / Turquesa');
  if (h < 255) return pick('Blue', 'Azul', 'Azul');
  if (h < 295) return pick('Purple / Violet', 'Morado / Violeta', 'Roxo / Violeta');
  return pick('Pink / Magenta', 'Rosa / Magenta', 'Rosa / Magenta');
}
