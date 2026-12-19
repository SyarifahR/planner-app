import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  SharedValue,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DemoTag } from '@/features/demo/DemoTag';
import { layout, radius, sizes, spacing, useTheme } from '@/theme';

import { AppText } from './AppText';

const SAKURA = require('../../assets/images/sakura-petals.png');

export type HeaderVariant = 'gradient' | 'plain';

type CollapsibleHeaderProps = {
  title: string;
  subtitle?: string;
  scrollY: SharedValue<number>;
  right?: ReactNode;
  left?: ReactNode;
  variant?: HeaderVariant;
  floating?: boolean;
};

export const HEADER_COLLAPSE_DISTANCE = sizes.headerExpanded - sizes.headerCollapsed;

export function CollapsibleHeader({
  title,
  subtitle,
  scrollY,
  right,
  left,
  variant = 'gradient',
  floating = true,
}: CollapsibleHeaderProps) {
  const insets = useSafeAreaInsets();
  const { colors, typography, isDark } = useTheme();
  const isGradient = variant === 'gradient';
  const textColor = isGradient ? 'textOnGradient' : 'textPrimary';
  const titleRatio = typography.h2.style.fontSize / typography.h1.style.fontSize;
  const subtitleHeight = typography.bodySmall.style.lineHeight;
  const topInset = insets.top;

  const containerStyle = useAnimatedStyle(() => ({
    height:
      topInset +
      interpolate(
        scrollY.value,
        [0, HEADER_COLLAPSE_DISTANCE],
        [sizes.headerExpanded, sizes.headerCollapsed],
        Extrapolation.CLAMP,
      ),
  }));

  const titleStyle = useAnimatedStyle(() => ({
    transform: [
      {
        scale: interpolate(
          scrollY.value,
          [0, HEADER_COLLAPSE_DISTANCE],
          [1, titleRatio],
          Extrapolation.CLAMP,
        ),
      },
    ],
  }));

  const subtitleStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      scrollY.value,
      [0, HEADER_COLLAPSE_DISTANCE * 0.6],
      [1, 0],
      Extrapolation.CLAMP,
    ),
    height: interpolate(
      scrollY.value,
      [0, HEADER_COLLAPSE_DISTANCE],
      [subtitleHeight, 0],
      Extrapolation.CLAMP,
    ),
  }));

  const edgeStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      scrollY.value,
      [HEADER_COLLAPSE_DISTANCE * 0.5, HEADER_COLLAPSE_DISTANCE],
      [0, 1],
      Extrapolation.CLAMP,
    ),
  }));

  return (
    <Animated.View
      accessibilityRole="header"
      style={[
        styles.container,
        !floating && styles.inFlow,
        isGradient && styles.rounded,
        containerStyle,
      ]}
    >
      {isGradient ? (
        <LinearGradient
          colors={[colors.gradientStart, colors.gradientEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      {isGradient ? (
        <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.clip]}>
          <Image
            source={SAKURA}
            contentFit="contain"
            style={[styles.sakura, { opacity: isDark ? 0.4 : 0.55 }]}
          />
        </View>
      ) : (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.background }]} />
      )}
      <View style={[styles.inner, { paddingTop: topInset }]}>
        <View style={styles.content}>
          <View style={styles.titleRow}>
            {left ? <View style={styles.left}>{left}</View> : null}
            <Animated.View style={[styles.titleWrap, titleStyle]}>
              <AppText variant="h1" color={textColor} numberOfLines={1} style={styles.title}>
                {title}
              </AppText>
              <DemoTag />
            </Animated.View>
            {right ? <View style={styles.right}>{right}</View> : null}
          </View>
          {subtitle ? (
            <Animated.View style={[styles.subtitleWrap, subtitleStyle]}>
              <AppText variant="bodySmall" color={textColor} numberOfLines={1}>
                {subtitle}
              </AppText>
            </Animated.View>
          ) : null}
        </View>
      </View>
      {isGradient ? null : (
        <Animated.View style={[styles.edge, { backgroundColor: colors.border }, edgeStyle]} />
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    overflow: 'hidden',
  },
  inFlow: {
    position: 'relative',
  },
  rounded: {
    borderBottomLeftRadius: radius.header,
    borderBottomRightRadius: radius.header,
  },
  inner: {
    flex: 1,
  },
  content: {
    flex: 1,
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    justifyContent: 'center',
    paddingHorizontal: layout.screenPadding + spacing.xs,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  titleWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    transformOrigin: 'left center',
  },
  title: {
    flexShrink: 1,
  },
  left: {
    marginLeft: -spacing.md,
    marginRight: -spacing.xs,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  subtitleWrap: {
    overflow: 'hidden',
    marginTop: spacing.xxs,
  },
  clip: {
    overflow: 'hidden',
  },
  sakura: {
    position: 'absolute',
    right: -30,
    bottom: -70,
    width: 200,
    height: 200,
  },
  edge: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 1,
  },
});
