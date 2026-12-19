import type { ViewStyle } from 'react-native';

import type { ThemeColors } from './colors';

export function cardSurface(colors: ThemeColors, isDark: boolean): ViewStyle {
  if (isDark) {
    return {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    };
  }
  return {
    backgroundColor: colors.surface,
    boxShadow: `0 4px 16px ${colors.shadow}`,
  };
}
