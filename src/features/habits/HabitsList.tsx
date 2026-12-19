import { router } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { Card } from '@/components/Card';
import { Divider } from '@/components/Divider';
import { EmptyState } from '@/components/EmptyState';
import { ReorderableList } from '@/components/ReorderableList';
import { SwipeableRow } from '@/components/SwipeableRow';
import { deleteHabitWithUndo } from '@/features/undo/deleteWithUndo';
import type { DateKey } from '@/lib/dates';
import { useHabitsStore } from '@/store/habitsStore';
import { spacing } from '@/theme';

import { lastDays } from './habitLogic';
import { HabitWeekRow } from './HabitWeekRow';

type HabitsListProps = {
  today: DateKey;
};

export function HabitsList({ today }: HabitsListProps) {
  const habits = useHabitsStore((s) => s.habits);
  const toggleHabit = useHabitsStore((s) => s.toggleHabit);
  const reorderHabits = useHabitsStore((s) => s.reorderHabits);
  const days = useMemo(() => lastDays(today), [today]);
  const openHabit = (id: string) => router.push({ pathname: '/habit/[id]', params: { id } });

  if (habits.length === 0) {
    return (
      <EmptyState
        icon="repeat"
        title="Start a habit"
        message="Tap + to add a habit and track it over the last 7 days."
      />
    );
  }

  return (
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
  );
}

const styles = StyleSheet.create({
  card: {
    paddingVertical: spacing.xs,
  },
});
