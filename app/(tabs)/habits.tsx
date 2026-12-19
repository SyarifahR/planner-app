import { router } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { Card } from '@/components/Card';
import { Divider } from '@/components/Divider';
import { EmptyState } from '@/components/EmptyState';
import { ReorderableList } from '@/components/ReorderableList';
import { Screen } from '@/components/Screen';
import { SwipeableRow } from '@/components/SwipeableRow';
import { lastDays, todaySummary } from '@/features/habits/habitLogic';
import { HabitWeekRow } from '@/features/habits/HabitWeekRow';
import { deleteHabitWithUndo } from '@/features/undo/deleteWithUndo';
import { todayKey } from '@/lib/dates';
import { useNow } from '@/lib/useNow';
import { useHabitsStore } from '@/store/habitsStore';
import { spacing } from '@/theme';

export default function HabitsScreen() {
  const habits = useHabitsStore((s) => s.habits);
  const toggleHabit = useHabitsStore((s) => s.toggleHabit);
  const reorderHabits = useHabitsStore((s) => s.reorderHabits);
  const openHabit = (id: string) => router.push({ pathname: '/habit/[id]', params: { id } });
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
          <ReorderableList
            items={habits}
            keyOf={(habit) => habit.id}
            labelOf={(habit) => habit.name}
            onReorder={reorderHabits}
            renderDivider={() => <Divider />}
            renderItem={(habit, { handle }) => (
              <SwipeableRow
                label={habit.name}
                onEdit={() => openHabit(habit.id)}
                onDelete={() => deleteHabitWithUndo(habit.id)}
              >
                <HabitWeekRow
                  habit={habit}
                  days={days}
                  today={today}
                  onToggle={(date) => toggleHabit(habit.id, date)}
                  onOpen={() => openHabit(habit.id)}
                  handle={habits.length > 1 ? handle : null}
                />
              </SwipeableRow>
            )}
          />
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
