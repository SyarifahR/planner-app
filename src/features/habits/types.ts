import type { IconName } from '@/components/IconCircle';
import type { DateKey, TimeKey } from '@/lib/dates';

export type Habit = {
  id: string;
  name: string;
  icon: IconName;
  doneDates: DateKey[];
  reminderTime?: TimeKey | null;
  createdAt: number;
  updatedAt: number;
};

export type HabitInput = {
  name: string;
  icon: IconName;
  reminderTime?: TimeKey | null;
};

export const HABIT_ICONS: { icon: IconName; label: string }[] = [
  { icon: 'task-alt', label: 'Check' },
  { icon: 'water-drop', label: 'Water' },
  { icon: 'directions-run', label: 'Exercise' },
  { icon: 'fitness-center', label: 'Gym' },
  { icon: 'self-improvement', label: 'Meditate' },
  { icon: 'mosque', label: 'Prayer' },
  { icon: 'menu-book', label: 'Reading' },
  { icon: 'bedtime', label: 'Sleep' },
  { icon: 'restaurant', label: 'Eating' },
  { icon: 'medication', label: 'Medicine' },
  { icon: 'savings', label: 'Saving' },
  { icon: 'language', label: 'Language' },
  { icon: 'code', label: 'Coding' },
  { icon: 'brush', label: 'Art' },
  { icon: 'music-note', label: 'Music' },
  { icon: 'cleaning-services', label: 'Cleaning' },
  { icon: 'local-florist', label: 'Plants' },
  { icon: 'pets', label: 'Pets' },
];
