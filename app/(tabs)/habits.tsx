import { router } from 'expo-router';
import { Fragment, useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { Card } from '@/components/Card';
import { Divider } from '@/components/Divider';
import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';
import { lastDays, todaySummary } from '@/features/habits/habitLogic';
import { HabitWeekRow } from '@/features/habits/HabitWeekRow';
import { todayKey } from '@/lib/dates';
import { useNow } from '@/lib/useNow';
import { useHabitsStore } from '@/store/habitsStore';
import { spacing } from '@/theme';

export default function HabitsScreen() {
  const habits = useHabitsStore((s) => s.habits);
  const toggleHabit = useHabitsStore((s) => s.toggleHabit);
  const now = useNow();
  const today = todayKey(now);
  const days = useMemo(() => lastDays(today), [today]);
  const summary = todaySummary(habits, today);

  const subtitle =
    summary.total === 0
      ? 'Build streaks one day at a time'
      : summary.done === summary.total
        ? `All ${summary.total} done today`
        : `${summary.done} of ${summary.total} done today`;

  return (
    <Screen
      title="Habits"
      subtitle={subtitle}
      fab={{
        accessibilityLabel: 'Add habit',
        onPress: () => router.push({ pathname: '/habit/[id]', params: { id: 'new' } }),
      }}
    >
      {habits.length === 0 ? (
        <EmptyState
          icon="repeat"
          title="Start a habit"
          message="Tap + to add a habit and track it over the last 7 days."
        />
      ) : (
        <Card style={styles.card}>
          {habits.map((habit, index) => (
            <Fragment key={habit.id}>
              {index > 0 ? <Divider /> : null}
              <HabitWeekRow
                habit={habit}
                days={days}
                today={today}
                onToggle={(date) => toggleHabit(habit.id, date)}
                onOpen={() => router.push({ pathname: '/habit/[id]', params: { id: habit.id } })}
              />
            </Fragment>
          ))}
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingVertical: spacing.xs,
  },
});
