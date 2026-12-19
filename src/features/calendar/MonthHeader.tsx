import { MaterialIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { GlassPanel } from '@/components/GlassPanel';
import { hitSlopFor, iconSize, layout, sizes, spacing, useTheme } from '@/theme';

import { weekdayLabels } from './calendarLogic';

const WEEKDAYS = weekdayLabels();
const NAV_SIZE = 32;

type PeriodNavProps = {
  label: string;
  previousLabel: string;
  nextLabel: string;
  onPrevious: () => void;
  onNext: () => void;
};

export function PeriodNav({ label, previousLabel, nextLabel, onPrevious, onNext }: PeriodNavProps) {
  const { colors } = useTheme();
  return (
    <View style={styles.nav}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={previousLabel}
        onPress={onPrevious}
        hitSlop={hitSlopFor(NAV_SIZE)}
        style={styles.navButton}
      >
        <MaterialIcons name="chevron-left" size={iconSize.fab} color={colors.textPrimary} />
      </Pressable>
      <AppText variant="h3" accessibilityRole="header" style={styles.navLabel} numberOfLines={1}>
        {label}
      </AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={nextLabel}
        onPress={onNext}
        hitSlop={hitSlopFor(NAV_SIZE)}
        style={styles.navButton}
      >
        <MaterialIcons name="chevron-right" size={iconSize.fab} color={colors.textPrimary} />
      </Pressable>
    </View>
  );
}

export function WeekdayRow() {
  return (
    <View style={styles.weekdays} importantForAccessibility="no-hide-descendants">
      {WEEKDAYS.map((label, index) => (
        <AppText key={index} variant="caption" color="textSecondary" style={styles.weekday}>
          {label}
        </AppText>
      ))}
    </View>
  );
}

type PanelHeaderProps = PeriodNavProps & {
  weekdays?: boolean;
};

export function PanelHeader({ weekdays = false, ...nav }: PanelHeaderProps) {
  return (
    <View style={styles.sticky}>
      <GlassPanel edge="top" style={styles.panel}>
        <PeriodNav {...nav} />
        {weekdays ? <WeekdayRow /> : null}
      </GlassPanel>
    </View>
  );
}

const styles = StyleSheet.create({
  sticky: {
    paddingHorizontal: layout.screenPadding,
  },
  panel: {
    paddingHorizontal: spacing.xs,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: sizes.control - spacing.md,
  },
  navButton: {
    width: NAV_SIZE,
    height: NAV_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navLabel: {
    flex: 1,
    textAlign: 'center',
  },
  weekdays: {
    flexDirection: 'row',
    marginTop: spacing.xs,
    paddingHorizontal: spacing.xs,
  },
  weekday: {
    flex: 1,
    textAlign: 'center',
  },
});
