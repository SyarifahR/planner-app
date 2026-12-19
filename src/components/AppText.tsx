import { Text, TextProps } from 'react-native';

import { ColorToken, TypeVariant, useTheme } from '@/theme';

export type AppTextProps = TextProps & {
  variant?: TypeVariant;
  color?: ColorToken;
};

export function AppText({ variant = 'body', color = 'textPrimary', style, ...rest }: AppTextProps) {
  const { colors, typography } = useTheme();
  const type = typography[variant];
  return (
    <Text
      maxFontSizeMultiplier={type.maxFontSizeMultiplier}
      {...rest}
      style={[type.style, { color: colors[color] }, style]}
    />
  );
}
