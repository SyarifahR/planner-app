import { addDaysToKey, DateKey } from '@/lib/dates';

import type { Habit, HabitInput } from './types';

export const HABIT_NAME_MAX_LENGTH = 60;
export const STREAK_DAYS = 7;

export type HabitInputErrors = Partial<Record<'name', string>>;

export function emptyHabitInput(): HabitInput {
  return { name: '', icon: 'task-alt', reminderTime: null };
}

export function habitToInput(habit: Habit): HabitInput {
  return { name: habit.name, icon: habit.icon, reminderTime: habit.reminderTime ?? null };
}

export function normalizeHabitInput(input: HabitInput): HabitInput {
  return { ...input, name: input.name.trim().replace(/\s+/g, ' ') };
}

export function validateHabitInput(input: HabitInput): HabitInputErrors {
  const name = input.name.trim();
  if (!name) return { name: 'Enter a habit name.' };
  if (name.length > HABIT_NAME_MAX_LENGTH) {
    return { name: `Keep the name under ${HABIT_NAME_MAX_LENGTH} characters.` };
  }
  return {};
}

export function isDoneOn(habit: Habit, date: DateKey): boolean {
  return habit.doneDates.includes(date);
}

export function toggleDoneDate(doneDates: DateKey[], date: DateKey): DateKey[] {
  return doneDates.includes(date)
    ? doneDates.filter((item) => item !== date)
    : [...doneDates, date].sort();
}

export function lastDays(today: DateKey, count: number = STREAK_DAYS): DateKey[] {
  return Array.from({ length: count }, (_, index) => addDaysToKey(today, index - count + 1));
}

export function currentStreak(doneDates: DateKey[], today: DateKey): number {
  const done = new Set(doneDates);
  let day = done.has(today) ? today : addDaysToKey(today, -1);
  let streak = 0;
  while (done.has(day)) {
    streak += 1;
    day = addDaysToKey(day, -1);
  }
  return streak;
}

export function bestStreak(doneDates: DateKey[]): number {
  const sorted = [...new Set(doneDates)].sort();
  let best = 0;
  let run = 0;
  let previous: DateKey | null = null;
  for (const date of sorted) {
    run = previous !== null && addDaysToKey(previous, 1) === date ? run + 1 : 1;
    best = Math.max(best, run);
    previous = date;
  }
  return best;
}

export function doneInLastDays(doneDates: DateKey[], today: DateKey, count = STREAK_DAYS): number {
  const days = new Set(lastDays(today, count));
  return doneDates.filter((date) => days.has(date)).length;
}

export function streakLabel(doneDates: DateKey[], today: DateKey): string {
  const streak = currentStreak(doneDates, today);
  if (streak === 0) return 'No streak yet';
  return `${streak}-day streak`;
}

export function todaySummary(habits: Habit[], today: DateKey): { done: number; total: number } {
  return {
    done: habits.filter((habit) => isDoneOn(habit, today)).length,
    total: habits.length,
  };
}

function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}

export function habitStatsLabel(doneDates: DateKey[], today: DateKey): string {
  return [
    `Current streak ${plural(currentStreak(doneDates, today), 'day')}`,
    `best ${plural(bestStreak(doneDates), 'day')}`,
    `done ${plural(doneDates.length, 'time')} in total`,
  ].join(' · ');
}
