import { format } from 'date-fns';
import { memo, useMemo } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { DateKey, fromDateKey } from '@/lib/dates';
import { layout, radius, spacing, useTheme } from '@/theme';

import { DayMarkers, monthGrid, monthKeyOf, summaryLabel, yearMonths } from './calendarLogic';

const CELL = 18;
const WIDE_ENOUGH_FOR_THREE = 456;

type YearGridProps = {
  year: DateKey;
  today: DateKey;
  markers: Map<DateKey, DayMarkers>;
  onPickMonth: (monthStart: DateKey) => void;
};

type MiniMonthProps = {
  monthStart: DateKey;
  today: DateKey;
  markers: Map<DateKey, DayMarkers>;
  onPress: () => void;
};

function MiniMonth({ monthStart, today, markers, onPress }: MiniMonthProps) {
  const { colors } = useTheme();
  const weeks = useMemo(() => monthGrid(monthStart), [monthStart]);
  const isCurrent = monthKeyOf(today) === monthKeyOf(monthStart);

  let tasks = 0;
  let appointments = 0;
  weeks.forEach((week) =>
    week.forEach((day) => {
      const marker = day.inMonth ? markers.get(day.date) : undefined;
      if (marker) {
        tasks += marker.tasks;
        appointments += marker.appointments;
      }
    }),
  );

  const name = format(fromDateKey(monthStart), 'MMMM yyyy');
  const summary = summaryLabel({ tasks, appointments });

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${name}${isCurrent ? ', this month' : ''}, ${summary}`}
      accessibilityHint="Shows this month"
      onPress={onPress}
      style={({ pressed }) => [
        styles.month,
        { borderColor: isCurrent ? colors.primary : 'transparent' },
        pressed && styles.pressed,
      ]}
    >
      <AppText variant="label" color={isCurrent ? 'primary' : 'textPrimary'} style={styles.name}>
        {format(fromDateKey(monthStart), 'MMM')}
      </AppText>
      <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        {weeks.map((week) => (
          <View key={week[0].date} style={styles.week}>
            {week.map((day) => {
              if (!day.inMonth) return <View key={day.date} style={styles.cell} />;
              const isToday = day.date === today;
              const marked = markers.has(day.date);
              return (
                <View key={day.date} style={styles.cell}>
                  <View
                    style={[
                      styles.dayCircle,
                      isToday
                        ? { backgroundColor: colors.primary }
                        : marked
                          ? { backgroundColor: colors.primaryLight }
                          : null,
                    ]}
                  >
                    <AppText
                      variant="caption"
                      color={isToday ? 'textOnPrimary' : marked ? 'primary' : 'textSecondary'}
                      style={styles.dayText}
                    >
                      {day.day}
                    </AppText>
                  </View>
                </View>
              );
            })}
          </View>
        ))}
      </View>
    </Pressable>
  );
}

function YearGridBase({ year, today, markers, onPickMonth }: YearGridProps) {
  const months = useMemo(() => yearMonths(year), [year]);
  const { width } = useWindowDimensions();
  const contentWidth = Math.min(width, layout.maxContentWidth) - layout.screenPadding * 2;
  const columns = contentWidth >= WIDE_ENOUGH_FOR_THREE ? 3 : 2;
  return (
    <View style={styles.grid}>
      {months.map((monthStart) => (
        <View key={monthStart} style={[styles.slot, { width: `${100 / columns}%` }]}>
          <MiniMonth
            monthStart={monthStart}
            today={today}
            markers={markers}
            onPress={() => onPickMonth(monthStart)}
          />
        </View>
      ))}
    </View>
  );
}

export const YearGrid = memo(YearGridBase);

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: spacing.xs,
  },
  slot: {
    padding: spacing.xxs,
  },
  month: {
    borderRadius: radius.control,
    borderWidth: 1,
    padding: spacing.xs,
    gap: spacing.xxs,
  },
  pressed: {
    opacity: 0.6,
  },
  name: {
    paddingLeft: spacing.xxs,
  },
  week: {
    flexDirection: 'row',
  },
  cell: {
    flex: 1,
    height: CELL + 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCircle: {
    width: CELL,
    height: CELL,
    borderRadius: CELL / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayText: {
    lineHeight: CELL,
  },
});
