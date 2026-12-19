import {
  addDaysToKey,
  formatDateLabel,
  formatTime,
  fromDateKey,
  toDateKey,
  toTimeKey,
} from '@/lib/dates';
import { createId } from '@/lib/id';

import { Todo, TODO_MAX_LENGTH, TodoReminder } from './types';

export function cleanTodoTitle(title: string): string | null {
  const trimmed = title.trim().replace(/\s+/g, ' ');
  if (!trimmed) return null;
  return trimmed.slice(0, TODO_MAX_LENGTH);
}

export function createTodo(title: string, now: number = Date.now()): Todo | null {
  const clean = cleanTodoTitle(title);
  if (!clean) return null;
  return { id: createId(), title: clean, done: false, createdAt: now, doneAt: null };
}

export function sortTodos(todos: Todo[]): Todo[] {
  return [...todos].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    if (a.done && b.done) return (b.doneAt ?? 0) - (a.doneAt ?? 0);
    return 0;
  });
}

export function todoReminderLabel(remindAt: TodoReminder, now: Date = new Date()): string {
  return `${formatDateLabel(remindAt.date, now)}, ${formatTime(remindAt.time)}`;
}

export function todoReminderKey(remindAt: TodoReminder): string {
  return `${remindAt.date} ${remindAt.time}`;
}

export function isReminderInFuture(remindAt: TodoReminder, now: Date = new Date()): boolean {
  const [hours, minutes] = remindAt.time.split(':').map(Number);
  const at = fromDateKey(remindAt.date);
  at.setHours(hours, minutes, 0, 0);
  return at.getTime() > now.getTime();
}

export function reminderPresets(now: Date = new Date()): { label: string; value: TodoReminder }[] {
  const inAnHour = new Date(now.getTime() + 60 * 60_000);
  inAnHour.setMinutes(inAnHour.getMinutes() < 30 ? 30 : 60, 0, 0);
  const today = toDateKey(now);
  const presets: { label: string; value: TodoReminder }[] = [
    { label: 'In about an hour', value: { date: toDateKey(inAnHour), time: toTimeKey(inAnHour) } },
  ];
  if (now.getHours() < 19) {
    presets.push({ label: 'This evening', value: { date: today, time: '20:00' } });
  }
  presets.push({
    label: 'Tomorrow morning',
    value: { date: addDaysToKey(today, 1), time: '09:00' },
  });
  return presets;
}

export function defaultTodoReminder(now: Date = new Date()): TodoReminder {
  return reminderPresets(now)[0].value;
}
