import {
  DarkPaletteId,
  LightPaletteId,
  Palette,
  PaletteColors,
  PaletteMode,
  PALETTES,
} from './palettes';

export type ThemeMode = 'system' | 'light' | 'dark';

export type StatusColors = {
  success: string;
  warning: string;
  error: string;
  info: string;
};

export type ThemeColors = PaletteColors &
  StatusColors & {
    textOnAccent: string;
    backdrop: string;
    shadow: string;
    shadowStrong: string;
  };

export type ColorToken = keyof ThemeColors;

export const STATUS_COLORS: Record<PaletteMode, StatusColors> = {
  light: {
    success: '#15803D',
    warning: '#B45309',
    error: '#B91C1C',
    info: '#0369A1',
  },
  dark: {
    success: '#4ADE80',
    warning: '#FBBF24',
    error: '#F87171',
    info: '#38BDF8',
  },
};

export function buildColors(palette: Palette): ThemeColors {
  const { colors, mode } = palette;
  const isDark = mode === 'dark';
  return {
    ...colors,
    ...STATUS_COLORS[mode],
    textOnAccent: isDark ? colors.background : colors.textPrimary,
    backdrop: isDark ? 'rgba(0, 0, 0, 0.55)' : 'rgba(58, 26, 40, 0.35)',
    shadow: isDark ? 'rgba(0, 0, 0, 0)' : 'rgba(58, 26, 40, 0.08)',
    shadowStrong: isDark ? 'rgba(0, 0, 0, 0.5)' : 'rgba(58, 26, 40, 0.22)',
  };
}

export function resolvePalette(
  mode: ThemeMode,
  systemScheme: 'light' | 'dark' | null | undefined,
  lightPaletteId: LightPaletteId,
  darkPaletteId: DarkPaletteId,
): Palette {
  const useDark = mode === 'dark' || (mode === 'system' && systemScheme === 'dark');
  return useDark ? PALETTES[darkPaletteId] : PALETTES[lightPaletteId];
}

export function withAlpha(hex: string, alpha: number): string {
  const value = hex.replace('#', '');
  const full =
    value.length === 3
      ? value
          .split('')
          .map((c) => c + c)
          .join('')
      : value.slice(0, 6);
  const a = Math.round(Math.min(1, Math.max(0, alpha)) * 255)
    .toString(16)
    .padStart(2, '0');
  return `#${full}${a}`.toUpperCase();
}
