import { router, useLocalSearchParams } from 'expo-router';

import { AppText } from '@/components/AppText';
import { FormScreen } from '@/components/FormScreen';
import { deleteHabitWithUndo } from '@/features/undo/deleteWithUndo';
import { HabitForm } from '@/features/habits/HabitForm';
import { emptyHabitInput, habitStatsLabel, habitToInput } from '@/features/habits/habitLogic';
import { todayKey } from '@/lib/dates';
import { useHabitsStore } from '@/store/habitsStore';

export default function HabitScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const isNew = id === 'new';
  const habit = useHabitsStore((s) => (isNew ? undefined : s.habits.find((h) => h.id === id)));
  const addHabit = useHabitsStore((s) => s.addHabit);
  const updateHabit = useHabitsStore((s) => s.updateHabit);

  const close = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace({ pathname: '/tasks', params: { view: 'habits' } });
    }
  };

  if (!isNew && !habit) {
    return (
      <FormScreen title="Habit not found" onClose={close}>
        <AppText color="textSecondary">This habit was deleted or no longer exists.</AppText>
      </FormScreen>
    );
  }

  const stats = habit ? habitStatsLabel(habit.doneDates, todayKey()) : undefined;

  return (
    <HabitForm
      mode={isNew ? 'create' : 'edit'}
      initial={habit ? habitToInput(habit) : emptyHabitInput()}
      stats={stats}
      onClose={close}
      onSubmit={(input) => {
        if (habit) {
          updateHabit(habit.id, input);
        } else {
          addHabit(input);
        }
        close();
      }}
      onDelete={
        habit
          ? () => {
              deleteHabitWithUndo(habit.id);
              close();
            }
          : undefined
      }
    />
  );
}
