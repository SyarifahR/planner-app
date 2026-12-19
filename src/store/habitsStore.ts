import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { normalizeHabitInput, toggleDoneDate } from '@/features/habits/habitLogic';
import type { Habit, HabitInput } from '@/features/habits/types';
import type { DateKey } from '@/lib/dates';
import { createId } from '@/lib/id';
import { insertAt, reorderByIds } from '@/lib/list';

type HabitsState = {
  habits: Habit[];
  addHabit: (input: HabitInput) => Habit;
  updateHabit: (id: string, input: HabitInput) => void;
  toggleHabit: (id: string, date: DateKey) => void;
  deleteHabit: (id: string) => void;
  restoreHabit: (item: Habit, index: number) => void;
  reorderHabits: (orderedIds: string[]) => void;
  clearHabits: () => void;
};

export const useHabitsStore = create<HabitsState>()(
  persist(
    (set) => ({
      habits: [],
      addHabit: (input) => {
        const now = Date.now();
        const habit: Habit = {
          ...normalizeHabitInput(input),
          id: createId(),
          doneDates: [],
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({ habits: [...state.habits, habit] }));
        return habit;
      },
      updateHabit: (id, input) =>
        set((state) => ({
          habits: state.habits.map((habit) =>
            habit.id === id
              ? { ...habit, ...normalizeHabitInput(input), updatedAt: Date.now() }
              : habit,
          ),
        })),
      toggleHabit: (id, date) =>
        set((state) => ({
          habits: state.habits.map((habit) =>
            habit.id === id
              ? {
                  ...habit,
                  doneDates: toggleDoneDate(habit.doneDates, date),
                  updatedAt: Date.now(),
                }
              : habit,
          ),
        })),
      deleteHabit: (id) => set((state) => ({ habits: state.habits.filter((h) => h.id !== id) })),
      restoreHabit: (item, index) =>
        set((state) =>
          state.habits.some((existing) => existing.id === item.id)
            ? state
            : { habits: insertAt(state.habits, item, index) },
        ),
      reorderHabits: (orderedIds) =>
        set((state) => ({ habits: reorderByIds(state.habits, orderedIds) })),
      clearHabits: () => set({ habits: [] }),
    }),
    {
      name: 'planner-habits',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ habits }) => ({ habits }),
    },
  ),
);
