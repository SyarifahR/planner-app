import { MaterialIcons } from '@expo/vector-icons';
import { format } from 'date-fns';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { IconCircle } from '@/components/IconCircle';
import { DateKey, fromDateKey } from '@/lib/dates';
import { iconSize, radius, sizes, spacing, useTheme } from '@/theme';

import { doneInLastDays, streakLabel } from './habitLogic';
import type { Habit } from './types';

const DAY_CIRCLE = 26;

type HabitWeekRowProps = {
  habit: Habit;
  days: DateKey[];
  today: DateKey;
  onToggle: (date: DateKey) => void;
  onOpen: () => void;
  handle?: ReactNode;
};

export function HabitWeekRow({ habit, days, today, onToggle, onOpen, handle }: HabitWeekRowProps) {
  const { colors } = useTheme();
  const done = new Set(habit.doneDates);
  const streak = streakLabel(habit.doneDates, today);
  const weekCount = doneInLastDays(habit.doneDates, today, days.length);

  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${habit.name}, ${streak}, ${weekCount} of ${days.length} days`}
        accessibilityHint="Opens the habit to edit"
        onPress={onOpen}
        style={({ pressed }) => [styles.top, pressed && styles.pressed]}
      >
        <IconCircle name={habit.icon} />
        <View style={styles.text}>
          <AppText variant="h3" numberOfLines={1}>
            {habit.name}
          </AppText>
          <View style={styles.meta}>
            <MaterialIcons
              name="local-fire-department"
              size={iconSize.meta}
              color={weekCount > 0 ? colors.accent : colors.textSecondary}
            />
            <AppText variant="caption" color="textSecondary" numberOfLines={1}>
              {streak}
            </AppText>
          </View>
        </View>
        <AppText variant="caption" color="textSecondary">
          {weekCount}/{days.length}
        </AppText>
        {handle}
      </Pressable>
      <View style={styles.strip}>
        {days.map((date) => {
          const isDone = done.has(date);
          const isToday = date === today;
          const day = fromDateKey(date);
          return (
            <Pressable
              key={date}
              accessibilityRole="checkbox"
              accessibilityLabel={`${habit.name} on ${format(day, 'EEEE d MMMM')}${
                isToday ? ', today' : ''
              }`}
              accessibilityState={{ checked: isDone }}
              onPress={() => onToggle(date)}
              style={styles.day}
            >
              <AppText variant="caption" color={isToday ? 'primary' : 'textSecondary'}>
                {format(day, 'EEEEE')}
              </AppText>
              <View
                style={[
                  styles.circle,
                  isDone
                    ? { backgroundColor: colors.primary }
                    : {
                        borderWidth: 1.5,
                        borderColor: isToday ? colors.primary : colors.border,
                      },
                ]}
              >
                {isDone ? (
                  <MaterialIcons name="check" size={iconSize.meta} color={colors.textOnPrimary} />
                ) : null}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingVertical: spacing.md,
    gap: spacing.xs,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    minHeight: sizes.rowMin - spacing.md,
  },
  pressed: {
    opacity: 0.6,
  },
  text: {
    flex: 1,
    gap: spacing.xxs,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  strip: {
    flexDirection: 'row',
    marginLeft: sizes.iconCircle + spacing.lg - spacing.sm,
  },
  day: {
    flex: 1,
    minHeight: sizes.hitTarget,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xxs,
  },
  circle: {
    width: DAY_CIRCLE,
    height: DAY_CIRCLE,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
