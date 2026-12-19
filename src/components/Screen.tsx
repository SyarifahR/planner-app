import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HeaderIconButton } from './HeaderIconButton';

import { layout, sizes, spacing, useTheme } from '@/theme';

import { SakuraBackdrop } from './SakuraBackdrop';
import { CollapsibleHeader, HeaderVariant } from './CollapsibleHeader';
import { Fab, FabConfig } from './Fab';
import { useCollapsingScroll } from './useCollapsingScroll';

type ScreenProps = {
  title: string;
  subtitle?: string;
  headerRight?: ReactNode;
  headerVariant?: HeaderVariant;
  onBack?: () => void;
  fab?: FabConfig;
  children: ReactNode;
};

export function Screen({
  title,
  subtitle,
  headerRight,
  headerVariant = 'gradient',
  onBack,
  fab,
  children,
}: ScreenProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { scrollY, fabVisible, onScroll } = useCollapsingScroll();
  const headerHeight = insets.top + sizes.headerExpanded;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <SakuraBackdrop />
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        scrollIndicatorInsets={{ top: sizes.headerExpanded }}
        contentContainerStyle={{
          paddingTop: headerHeight + layout.screenPadding,
          paddingBottom: fab ? sizes.fab + spacing.xxl + spacing.xl : spacing.xxl,
        }}
      >
        <View style={styles.column}>{children}</View>
      </Animated.ScrollView>
      <CollapsibleHeader
        title={title}
        subtitle={subtitle}
        right={headerRight}
        left={
          onBack ? (
            <HeaderIconButton
              icon="arrow-back"
              accessibilityLabel="Back"
              onPress={onBack}
              onGradient={headerVariant === 'gradient'}
            />
          ) : undefined
        }
        variant={headerVariant}
        scrollY={scrollY}
      />
      {fab ? <Fab {...fab} visible={fabVisible} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  column: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: layout.screenPadding,
    gap: layout.cardGap,
  },
});
