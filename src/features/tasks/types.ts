import type { DateKey, TimeKey } from '@/lib/dates';
import type { ReminderOffset } from '@/features/reminders/types';

export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskCategory = 'work' | 'personal' | 'other';

export type Task = {
  id: string;
  title: string;
  date: DateKey;
  time: TimeKey | null;
  priority: TaskPriority;
  category: TaskCategory;
  reminder: ReminderOffset;
  notes: string;
  completed: boolean;
  completedAt: number | null;
  createdAt: number;
  updatedAt: number;
};

export type TaskInput = {
  title: string;
  date: DateKey;
  time: TimeKey | null;
  priority: TaskPriority;
  category: TaskCategory;
  reminder: ReminderOffset;
  notes: string;
};

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

export const CATEGORY_LABELS: Record<TaskCategory, string> = {
  work: 'Work',
  personal: 'Personal',
  other: 'Other',
};
