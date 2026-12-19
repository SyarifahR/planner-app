import type { DateKey, TimeKey } from '@/lib/dates';

export type TodoReminder = {
  date: DateKey;
  time: TimeKey;
};

export type Todo = {
  id: string;
  title: string;
  done: boolean;
  createdAt: number;
  doneAt: number | null;
  remindAt?: TodoReminder | null;
};

export const TODO_MAX_LENGTH = 120;
