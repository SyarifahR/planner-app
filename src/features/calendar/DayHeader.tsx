import { format } from 'date-fns';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { DateKey, fromDateKey } from '@/lib/dates';
import { layout, radius, sizes, spacing, useTheme, withAlpha } from '@/theme';

type DayHeaderProps = {
  date: DateKey;
  today: DateKey;
  summary: string;
  selected?: boolean;
  onPress?: () => void;
};

export function DayHeader({ date, today, summary, selected = false, onPress }: DayHeaderProps) {
  const { colors } = useTheme();
  const isToday = date === today;
  const label = format(fromDateKey(date), 'EEEE, d MMMM');

  const content = (
    <>
      <View style={styles.titleRow}>
        <AppText variant="h3" color={selected ? 'primary' : 'textPrimary'} numberOfLines={1}>
          {label}
        </AppText>
        {isToday ? (
          <View style={[styles.badge, { backgroundColor: colors.primaryLight }]}>
            <AppText variant="caption" color="primary">
              Today
            </AppText>
          </View>
        ) : null}
      </View>
      <AppText variant="caption" color="textSecondary" numberOfLines={1}>
        {summary}
      </AppText>
    </>
  );

  const containerStyle = [
    styles.header,
    { backgroundColor: withAlpha(colors.background, 0.94), borderColor: colors.border },
  ];

  if (!onPress) {
    return (
      <View accessibilityRole="header" style={containerStyle}>
        {content}
      </View>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}${isToday ? ', today' : ''}, ${summary}`}
      accessibilityState={{ selected }}
      accessibilityHint="Selects this day for new items"
      onPress={onPress}
      style={containerStyle}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: {
    minHeight: sizes.rowMin,
    justifyContent: 'center',
    paddingHorizontal: layout.screenPadding + spacing.xs,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  badge: {
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
  },
});
