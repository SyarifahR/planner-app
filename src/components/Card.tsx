import { StyleSheet, View, ViewProps } from 'react-native';

import { cardSurface, layout, radius, useTheme } from '@/theme';

export type CardProps = ViewProps & {
  padded?: boolean;
};

export function Card({ padded = true, style, ...rest }: CardProps) {
  const { colors, isDark } = useTheme();
  return (
    <View
      {...rest}
      style={[styles.card, cardSurface(colors, isDark), padded && styles.padded, style]}
    />
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.card,
  },
  padded: {
    padding: layout.cardPadding,
  },
});
