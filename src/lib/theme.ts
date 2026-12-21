// Fonts are inlined as data URLs so @font-face works inside sandboxed srcdoc
// previews (opaque origin) where cross-origin font fetches are blocked.
import jakartaUrl from '@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2?inline';
import frauncesUrl from '@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2?inline';
import groteskUrl from '@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2?inline';
import monoUrl from '@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2?inline';
import type { FontKey, Theme, ThemeColors } from './types';
import { deepClone, luminance, pickOnColor, mixHex, contrastRatio } from './utils';

export interface FontDef {
  key: FontKey;
  label: string;
  family: string;
  stack: string;
  file: string;
  url: string;
  weight: string;
  note: string;
}

export const FONTS: Record<FontKey, FontDef> = {
  jakarta: {
    key: 'jakarta',
    label: 'Plus Jakarta Sans',
    family: 'Plus Jakarta Sans',
    stack: '"Plus Jakarta Sans", "Avenir Next", "Segoe UI", system-ui, -apple-system, sans-serif',
    file: 'plus-jakarta-sans.woff2',
    url: jakartaUrl,
    weight: '200 800',
    note: 'Clean, friendly & modern',
  },
  fraunces: {
    key: 'fraunces',
    label: 'Fraunces',
    family: 'Fraunces',
    stack: '"Fraunces", "Iowan Old Style", "Palatino Linotype", Georgia, serif',
    file: 'fraunces.woff2',
    url: frauncesUrl,
    weight: '100 900',
    note: 'Expressive editorial serif',
  },
  grotesk: {
    key: 'grotesk',
    label: 'Space Grotesk',
    family: 'Space Grotesk',
    stack: '"Space Grotesk", "Avenir Next", "Trebuchet MS", sans-serif',
    file: 'space-grotesk.woff2',
    url: groteskUrl,
    weight: '300 700',
    note: 'Confident geometric display',
  },
  mono: {
    key: 'mono',
    label: 'JetBrains Mono',
    family: 'JetBrains Mono',
    stack: '"JetBrains Mono", ui-monospace, "SFMono-Regular", Menlo, monospace',
    file: 'jetbrains-mono.woff2',
    url: monoUrl,
    weight: '100 800',
    note: 'Technical & precise',
  },
};

export const FONT_KEYS: FontKey[] = ['jakarta', 'fraunces', 'grotesk', 'mono'];

export interface ThemePreset {
  id: string;
  name: string;
  vibe: string;
  theme: Theme;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'ivory',
    name: 'Ivory Editorial',
    vibe: 'Warm paper, terracotta & serif',
    theme: {
      presetId: 'ivory',
      colors: {
        primary: '#b4532a',
        accent: '#1f4d3e',
        bg: '#f7f3ec',
        surface: '#fffdf9',
        text: '#1c1916',
        muted: '#6c655b',
        border: '#e5ddd0',
      },
      headingFont: 'fraunces',
      bodyFont: 'jakarta',
      radius: 18,
    },
  },
  {
    id: 'midnight',
    name: 'Midnight SaaS',
    vibe: 'Deep space, violet & electric lime',
    theme: {
      presetId: 'midnight',
      colors: {
        primary: '#8b7dff',
        accent: '#c9f45c',
        bg: '#090b11',
        surface: '#121622',
        text: '#f4f6ff',
        muted: '#9aa4bd',
        border: '#252c40',
      },
      headingFont: 'grotesk',
      bodyFont: 'jakarta',
      radius: 16,
    },
  },
  {
    id: 'sunlit',
    name: 'Sunlit Pop',
    vibe: 'Cream, coral & sunshine yellow',
    theme: {
      presetId: 'sunlit',
      colors: {
        primary: '#ff4d2e',
        accent: '#ffc83d',
        bg: '#fff6ec',
        surface: '#ffffff',
        text: '#19130f',
        muted: '#6f6055',
        border: '#f0dfce',
      },
      headingFont: 'grotesk',
      bodyFont: 'jakarta',
      radius: 24,
    },
  },
  {
    id: 'forest',
    name: 'Deep Forest',
    vibe: 'Pine shadow, amber & cream',
    theme: {
      presetId: 'forest',
      colors: {
        primary: '#e9b44c',
        accent: '#e76f51',
        bg: '#0e1b16',
        surface: '#162822',
        text: '#f8f1e4',
        muted: '#adc0b4',
        border: '#2b4339',
      },
      headingFont: 'fraunces',
      bodyFont: 'jakarta',
      radius: 20,
    },
  },
  {
    id: 'porcelain',
    name: 'Porcelain Blue',
    vibe: 'Cool mist, cobalt & deep teal',
    theme: {
      presetId: 'porcelain',
      colors: {
        primary: '#1f5eff',
        accent: '#0b7f86',
        bg: '#f4f7fc',
        surface: '#ffffff',
        text: '#0c1829',
        muted: '#5b6d85',
        border: '#dce6f2',
      },
      headingFont: 'grotesk',
      bodyFont: 'jakarta',
      radius: 14,
    },
  },
  {
    id: 'noir',
    name: 'Noir Luxe',
    vibe: 'Ink black, champagne gold & cream',
    theme: {
      presetId: 'noir',
      colors: {
        primary: '#d8b36a',
        accent: '#eadfc8',
        bg: '#0a0a0b',
        surface: '#151517',
        text: '#f7f3ea',
        muted: '#a7a195',
        border: '#2a292c',
      },
      headingFont: 'fraunces',
      bodyFont: 'jakarta',
      radius: 8,
    },
  },
  {
    id: 'berry',
    name: 'Berry Fizz',
    vibe: 'Blush, fuchsia & tangerine',
    theme: {
      presetId: 'berry',
      colors: {
        primary: '#d946ef',
        accent: '#ff8a5b',
        bg: '#fff5fa',
        surface: '#ffffff',
        text: '#281327',
        muted: '#775d76',
        border: '#f3d8e8',
      },
      headingFont: 'grotesk',
      bodyFont: 'jakarta',
      radius: 22,
    },
  },
];

export function getPreset(id: string): ThemePreset {
  return THEME_PRESETS.find((p) => p.id === id) ?? THEME_PRESETS[0];
}

export function makeTheme(presetId: string): Theme {
  const theme = deepClone(getPreset(presetId).theme);
  theme.presetId = getPreset(presetId).id;
  return theme;
}

export interface DerivedColors {
  onPrimary: string;
  onAccent: string;
  onGradient: string;
  onGradientInverse: string;
  isDark: boolean;
  gradientContrast: number;
}

/**
 * Derive readable foreground tokens from a palette. Gradient text uses
 * whichever ink has the better worst-case contrast against both gradient stops.
 */
export function deriveColors(colors: ThemeColors): DerivedColors {
  const darkInk = '#0d1017';
  const lightInk = '#ffffff';
  const worst = (ink: string) =>
    Math.min(contrastRatio(ink, colors.primary), contrastRatio(ink, colors.accent));
  const onGradient = worst(darkInk) >= worst(lightInk) ? darkInk : lightInk;
  const onGradientInverse = onGradient === darkInk ? lightInk : darkInk;
  return {
    onPrimary: pickOnColor(colors.primary),
    onAccent: pickOnColor(colors.accent),
    onGradient,
    onGradientInverse,
    isDark: luminance(colors.bg) < 0.2,
    gradientContrast: worst(onGradient),
  };
}

export function gradientPreview(theme: Theme): string {
  return `linear-gradient(135deg, ${theme.colors.primary}, ${theme.colors.accent})`;
}

export function paletteSwatches(theme: Theme): string[] {
  return [
    theme.colors.bg,
    theme.colors.surface,
    theme.colors.primary,
    theme.colors.accent,
    theme.colors.text,
  ];
}

export function averageGradientColor(theme: Theme): string {
  return mixHex(theme.colors.primary, theme.colors.accent, 0.5);
}
