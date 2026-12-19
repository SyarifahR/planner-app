import { format } from 'date-fns';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { DateKey, fromDateKey } from '@/lib/dates';
import { radius, sizes, spacing, useTheme } from '@/theme';

import type { CalendarDay, DayMarkers } from './calendarLogic';

const DAY_CIRCLE = 30;
const DOT = 5;

type MonthGridProps = {
  weeks: CalendarDay[][];
  selected: DateKey;
  today: DateKey;
  markers: Map<DateKey, DayMarkers>;
  onSelect: (date: DateKey) => void;
};

function describe(day: CalendarDay, marker: DayMarkers | undefined, today: DateKey): string {
  const parts = [format(fromDateKey(day.date), 'EEEE, d MMMM yyyy')];
  if (day.date === today) parts.push('today');
  if (marker?.appointments) {
    parts.push(`${marker.appointments} appointment${marker.appointments === 1 ? '' : 's'}`);
  }
  if (marker?.tasks) parts.push(`${marker.tasks} task${marker.tasks === 1 ? '' : 's'}`);
  if (marker?.records) {
    parts.push(`${marker.records} money record${marker.records === 1 ? '' : 's'}`);
  }
  return parts.join(', ');
}

function MonthGridBase({ weeks, selected, today, markers, onSelect }: MonthGridProps) {
  const { colors } = useTheme();
  return (
    <View style={styles.grid}>
      {weeks.map((week) => (
        <View key={week[0].date} style={styles.week}>
          {week.map((day) => {
            const marker = markers.get(day.date);
            const isSelected = day.date === selected;
            const isToday = day.date === today;
            const textColor = isSelected
              ? 'textOnPrimary'
              : isToday
                ? 'primary'
                : day.inMonth
                  ? 'textPrimary'
                  : 'textSecondary';
            return (
              <Pressable
                key={day.date}
                accessibilityRole="button"
                accessibilityLabel={describe(day, marker, today)}
                accessibilityState={{ selected: isSelected }}
                onPress={() => onSelect(day.date)}
                style={[styles.cell, !day.inMonth && styles.outside]}
              >
                <View
                  style={[
                    styles.circle,
                    isSelected && { backgroundColor: colors.primary },
                    isToday &&
                      !isSelected && {
                        borderColor: colors.primary,
                        borderWidth: 1.5,
                      },
                  ]}
                >
                  <AppText
                    variant={isToday || isSelected ? 'label' : 'bodySmall'}
                    color={textColor}
                  >
                    {day.day}
                  </AppText>
                </View>
                <View style={styles.dots}>
                  {marker?.appointments ? (
                    <View style={[styles.dot, { backgroundColor: colors.accent }]} />
                  ) : null}
                  {marker?.tasks ? (
                    <View
                      style={[
                        styles.dot,
                        marker.openTasks > 0
                          ? { backgroundColor: colors.primary }
                          : { borderColor: colors.primary, borderWidth: 1 },
                      ]}
                    />
                  ) : null}
                  {marker?.records ? (
                    <View style={[styles.dot, { backgroundColor: colors.accent }]} />
                  ) : null}
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

export const MonthGrid = memo(MonthGridBase);

const styles = StyleSheet.create({
  grid: {
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xs,
  },
  week: {
    flexDirection: 'row',
  },
  cell: {
    flex: 1,
    minHeight: sizes.rowMin,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xxs,
    paddingVertical: spacing.xxs,
  },
  outside: {
    opacity: 0.55,
  },
  circle: {
    width: DAY_CIRCLE,
    height: DAY_CIRCLE,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dots: {
    flexDirection: 'row',
    gap: spacing.xxs,
    height: DOT,
  },
  dot: {
    width: DOT,
    height: DOT,
    borderRadius: DOT / 2,
  },
});
