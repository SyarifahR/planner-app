import { BlurView } from 'expo-blur';
import { Platform, StyleSheet, View, ViewProps } from 'react-native';

import { layout, radius, useTheme, withAlpha } from '@/theme';

export type GlassEdge = 'all' | 'top' | 'bottom';

type GlassPanelProps = ViewProps & {
  edge?: GlassEdge;
  padded?: boolean;
};

const CAN_BLUR = Platform.OS !== 'android';

export function GlassPanel({
  edge = 'all',
  padded = false,
  style,
  children,
  ...rest
}: GlassPanelProps) {
  const { colors, isDark } = useTheme();
  const tint = withAlpha(colors.surface, CAN_BLUR ? (isDark ? 0.5 : 0.55) : isDark ? 0.86 : 0.88);
  const outline = isDark ? withAlpha(colors.textPrimary, 0.14) : withAlpha(colors.surface, 0.9);

  return (
    <View
      {...rest}
      style={[
        styles.panel,
        edgeStyles[edge],
        {
          borderColor: outline,
          boxShadow: isDark || edge !== 'all' ? undefined : `0 6px 20px ${colors.shadow}`,
        },
        padded && styles.padded,
        style,
      ]}
    >
      {CAN_BLUR ? (
        <BlurView
          intensity={isDark ? 40 : 50}
          tint={isDark ? 'dark' : 'light'}
          style={[StyleSheet.absoluteFill, edgeStyles[edge]]}
        />
      ) : null}
      <View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, edgeStyles[edge], { backgroundColor: tint }]}
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    overflow: 'hidden',
    borderWidth: 1,
  },
  padded: {
    padding: layout.cardPadding,
  },
});

const edgeStyles = StyleSheet.create({
  all: {
    borderRadius: radius.card,
  },
  top: {
    borderTopLeftRadius: radius.card,
    borderTopRightRadius: radius.card,
    borderBottomWidth: 0,
  },
  bottom: {
    borderBottomLeftRadius: radius.card,
    borderBottomRightRadius: radius.card,
    borderTopWidth: 0,
  },
});
