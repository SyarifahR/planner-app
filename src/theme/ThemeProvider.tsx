import { createContext, ReactNode, useContext, useMemo } from 'react';
import { useColorScheme, useWindowDimensions } from 'react-native';

import { useSettingsStore } from '@/store/settingsStore';

import { buildColors, resolvePalette, ThemeColors, ThemeMode } from './colors';
import type { Palette } from './palettes';
import { buildTypography, Typography } from './typography';

export type Theme = {
  palette: Palette;
  colors: ThemeColors;
  isDark: boolean;
  mode: ThemeMode;
  typography: Typography;
};

const ThemeContext = createContext<Theme | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const { width } = useWindowDimensions();
  const mode = useSettingsStore((s) => s.themeMode);
  const lightPaletteId = useSettingsStore((s) => s.lightPaletteId);
  const darkPaletteId = useSettingsStore((s) => s.darkPaletteId);

  const palette = resolvePalette(mode, systemScheme, lightPaletteId, darkPaletteId);
  const typography = useMemo(() => buildTypography(width), [width]);

  const theme = useMemo<Theme>(
    () => ({
      palette,
      colors: buildColors(palette),
      isDark: palette.mode === 'dark',
      mode,
      typography,
    }),
    [palette, mode, typography],
  );

  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  const theme = useContext(ThemeContext);
  if (!theme) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }
  return theme;
}
