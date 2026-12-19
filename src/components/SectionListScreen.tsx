import type { ReactElement, ReactNode } from 'react';
import { SectionList, SectionListProps, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { layout, sizes, spacing, useTheme } from '@/theme';

import { SakuraBackdrop } from './SakuraBackdrop';
import { CollapsibleHeader } from './CollapsibleHeader';
import { Fab, FabConfig } from './Fab';
import { useCollapsingScroll } from './useCollapsingScroll';

const AnimatedSectionList = Animated.createAnimatedComponent(SectionList);

type ListProps<ItemT, SectionT> = Pick<
  SectionListProps<ItemT, SectionT>,
  'sections' | 'renderItem' | 'renderSectionHeader' | 'keyExtractor' | 'extraData'
>;

type SectionListScreenProps<ItemT, SectionT> = ListProps<ItemT, SectionT> & {
  title: string;
  subtitle?: string;
  headerRight?: ReactNode;
  fab?: FabConfig;
  listHeader?: ReactElement;
};

export function SectionListScreen<ItemT, SectionT>({
  title,
  subtitle,
  headerRight,
  fab,
  listHeader,
  ...listProps
}: SectionListScreenProps<ItemT, SectionT>) {
  const { colors } = useTheme();
  const { scrollY, fabVisible, onScroll } = useCollapsingScroll();
  const List = AnimatedSectionList as unknown as typeof SectionList<ItemT, SectionT>;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <SakuraBackdrop />
      <CollapsibleHeader
        title={title}
        subtitle={subtitle}
        right={headerRight}
        scrollY={scrollY}
        floating={false}
      />
      <List
        {...listProps}
        onScroll={onScroll as unknown as SectionListProps<ItemT, SectionT>['onScroll']}
        scrollEventThrottle={16}
        stickySectionHeadersEnabled
        initialNumToRender={30}
        ListHeaderComponent={listHeader}
        style={styles.list}
        contentContainerStyle={[
          styles.content,
          {
            paddingBottom: fab ? sizes.fab + spacing.xxl + spacing.xl : spacing.xxl,
          },
        ]}
      />
      {fab ? <Fab {...fab} visible={fabVisible} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  list: {
    flex: 1,
  },
  content: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
  },
});
