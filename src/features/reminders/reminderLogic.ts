import { formatTimeRange } from '@/features/appointments/appointmentLogic';
import type { Appointment } from '@/features/appointments/types';
import type { Habit } from '@/features/habits/types';
import type { Task } from '@/features/tasks/types';
import type { Todo } from '@/features/todos/types';
import {
  addDaysToKey,
  DateKey,
  formatDateLabel,
  formatTime,
  fromDateKey,
  TimeKey,
  toDateKey,
  todayKey,
} from '@/lib/dates';

import { REMINDER_MINUTES, ReminderOffset } from './types';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
export const SCHEDULE_LIMIT = 60;
export const HABIT_DAYS_AHEAD = 7;

export type ReminderKind = 'task' | 'appointment' | 'habit' | 'todo';

export type Reminder = {
  key: string;
  fireKey: string;
  kind: ReminderKind;
  itemId: string;
  title: string;
  body: string;
  path: string;
  eventAt: number;
  fireAt: number;
  expiresAt: number;
};

export function dayPhrase(label: string): string {
  return ['Today', 'Tomorrow', 'Yesterday'].includes(label) ? label.toLowerCase() : `on ${label}`;
}

export function eventTime(date: DateKey, time: TimeKey): number {
  const [hours, minutes] = time.split(':').map(Number);
  const day = fromDateKey(date);
  day.setHours(hours, minutes, 0, 0);
  return day.getTime();
}

export function fireTime(eventAt: number, offset: ReminderOffset): number | null {
  if (offset === 'none') return null;
  return eventAt - REMINDER_MINUTES[offset] * MINUTE;
}

function build(
  base: Omit<Reminder, 'fireKey' | 'fireAt' | 'body'>,
  offset: ReminderOffset,
  describe: (fireAt: number) => string,
): Reminder | null {
  const fireAt = fireTime(base.eventAt, offset);
  if (fireAt === null) return null;
  return { ...base, fireAt, fireKey: `${base.key}@${fireAt}`, body: describe(fireAt) };
}

export function taskReminder(task: Task): Reminder | null {
  if (task.completed || !task.time || task.reminder === 'none') return null;
  const time = task.time;
  const eventAt = eventTime(task.date, time);
  return build(
    {
      key: `task:${task.id}`,
      kind: 'task',
      itemId: task.id,
      title: task.title,
      path: `/task/${task.id}`,
      eventAt,
      expiresAt: eventAt + HOUR,
    },
    task.reminder,
    (fireAt) =>
      `Task due ${dayPhrase(formatDateLabel(task.date, new Date(fireAt)))} at ${formatTime(time)}`,
  );
}

export function appointmentReminder(appointment: Appointment): Reminder | null {
  if (appointment.reminder === 'none') return null;
  const eventAt = eventTime(appointment.date, appointment.startTime);
  const endAt = appointment.endTime ? eventTime(appointment.date, appointment.endTime) : null;
  return build(
    {
      key: `appointment:${appointment.id}`,
      kind: 'appointment',
      itemId: appointment.id,
      title: appointment.title,
      path: `/appointment/${appointment.id}`,
      eventAt,
      expiresAt: endAt && endAt > eventAt ? endAt : eventAt + HOUR,
    },
    appointment.reminder,
    (fireAt) =>
      [
        `${formatDateLabel(appointment.date, new Date(fireAt))}, ${formatTimeRange(
          appointment.startTime,
          appointment.endTime,
        )}`,
        appointment.location,
      ]
        .filter(Boolean)
        .join(' · '),
  );
}

function endOfDay(date: DateKey): number {
  const day = fromDateKey(date);
  day.setHours(23, 59, 59, 999);
  return day.getTime();
}

export function habitReminders(
  habit: Habit,
  today: DateKey,
  days: number = HABIT_DAYS_AHEAD,
): Reminder[] {
  const time = habit.reminderTime;
  if (!time) return [];
  const reminders: Reminder[] = [];
  for (let offset = 0; offset < days; offset += 1) {
    const date = addDaysToKey(today, offset);
    if (habit.doneDates.includes(date)) continue;
    const eventAt = eventTime(date, time);
    const reminder = build(
      {
        key: `habit:${habit.id}:${date}`,
        kind: 'habit',
        itemId: habit.id,
        title: habit.name,
        path: '/tasks?view=habits',
        eventAt,
        expiresAt: Math.min(eventAt + 3 * HOUR, endOfDay(date)),
      },
      'atTime',
      () => `Daily habit at ${formatTime(time)}. Tap to tick it off.`,
    );
    if (reminder) reminders.push(reminder);
  }
  return reminders;
}

export function todoReminder(todo: Todo): Reminder | null {
  const remindAt = todo.remindAt;
  if (todo.done || !remindAt) return null;
  const eventAt = eventTime(remindAt.date, remindAt.time);
  return build(
    {
      key: `todo:${todo.id}`,
      kind: 'todo',
      itemId: todo.id,
      title: todo.title,
      path: '/todos',
      eventAt,
      expiresAt: eventAt + 3 * HOUR,
    },
    'atTime',
    (fireAt) =>
      `To-do reminder for ${dayPhrase(formatDateLabel(remindAt.date, new Date(fireAt)))} at ${formatTime(remindAt.time)}`,
  );
}

export function collectReminders(
  tasks: Task[],
  appointments: Appointment[],
  habits: Habit[] = [],
  todos: Todo[] = [],
  today: DateKey = todayKey(),
): Reminder[] {
  return [
    ...tasks.map(taskReminder),
    ...appointments.map(appointmentReminder),
    ...habits.flatMap((habit) => habitReminders(habit, today)),
    ...todos.map(todoReminder),
  ]
    .filter((reminder): reminder is Reminder => reminder !== null)
    .sort((a, b) => a.fireAt - b.fireAt);
}

export function dueReminders(
  reminders: Reminder[],
  now: number,
  dismissed: Record<string, number>,
): Reminder[] {
  return reminders
    .filter((r) => r.fireAt <= now && now < r.expiresAt && !(r.fireKey in dismissed))
    .sort((a, b) => a.eventAt - b.eventAt);
}

export function remindersToSchedule(
  reminders: Reminder[],
  now: number,
  limit = SCHEDULE_LIMIT,
): Reminder[] {
  return reminders.filter((r) => r.fireAt > now).slice(0, limit);
}

export function relativeLabel(reminder: Reminder, now: number): string {
  const verb = reminder.kind === 'appointment' ? 'Starts' : 'Due';
  const past = reminder.kind === 'appointment' ? 'Started' : 'Was due';
  const diff = reminder.eventAt - now;
  const minutes = Math.round(Math.abs(diff) / MINUTE);
  const at = formatTime(toTimeKeyOf(reminder.eventAt));
  if (reminder.kind === 'habit' && diff <= 0 && Math.abs(diff) >= MINUTE) {
    return `Daily habit, planned for ${at}`;
  }
  if (minutes === 0) return `${verb} now`;
  if (diff < 0) return `${past} ${minutes} min ago`;
  if (minutes < 60) return `${verb} in ${minutes} min`;
  const day = formatDateLabel(toDateKey(new Date(reminder.eventAt)), new Date(now));
  if (day === 'Today') {
    const hours = Math.round(minutes / 60);
    return `${verb} in ${hours} hour${hours === 1 ? '' : 's'}, ${at}`;
  }
  return `${verb} ${dayPhrase(day)} at ${at}`;
}

function toTimeKeyOf(ms: number): TimeKey {
  const date = new Date(ms);
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

export function pruneByExpiry(record: Record<string, number>, now: number): Record<string, number> {
  return Object.fromEntries(Object.entries(record).filter(([, expiresAt]) => expiresAt > now));
}
