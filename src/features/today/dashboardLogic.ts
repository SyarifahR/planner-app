import { format } from 'date-fns';

import { isAppointmentNow, isAppointmentOver } from '@/features/appointments/appointmentLogic';
import type { Appointment } from '@/features/appointments/types';
import { formatRM } from '@/features/finance/moneyLogic';
import { compareTasks } from '@/features/tasks/taskLogic';
import type { Task } from '@/features/tasks/types';
import {
  addDaysToKey,
  DateKey,
  formatTime,
  fromDateKey,
  TimeKey,
  todayKey,
  toTimeKey,
} from '@/lib/dates';

export type UpNextItem =
  | { kind: 'appointment'; key: string; date: DateKey; time: TimeKey; appointment: Appointment }
  | { kind: 'task'; key: string; date: DateKey; time: TimeKey | null; task: Task };

function compareUpNext(a: UpNextItem, b: UpNextItem): number {
  if (a.date !== b.date) return a.date < b.date ? -1 : 1;
  if (a.time !== b.time) {
    if (a.time === null) return 1;
    if (b.time === null) return -1;
    return a.time < b.time ? -1 : 1;
  }
  if (a.kind !== b.kind) return a.kind === 'appointment' ? -1 : 1;
  if (a.kind === 'task' && b.kind === 'task') return compareTasks(a.task, b.task);
  return 0;
}

export function upNext(tasks: Task[], appointments: Appointment[], now: Date): UpNextItem[] {
  const today = todayKey(now);
  const items: UpNextItem[] = [
    ...appointments
      .filter((appointment) => appointment.date >= today && !isAppointmentOver(appointment, now))
      .map((appointment): UpNextItem => ({
        kind: 'appointment',
        key: `a-${appointment.id}`,
        date: appointment.date,
        time: appointment.startTime,
        appointment,
      })),
    ...tasks
      .filter((task) => !task.completed && task.date >= today)
      .map((task): UpNextItem => ({
        kind: 'task',
        key: `t-${task.id}`,
        date: task.date,
        time: task.time,
        task,
      })),
  ];
  return items.sort(compareUpNext);
}

export function countToday(items: UpNextItem[], today: DateKey): number {
  return items.filter((item) => item.date === today).length;
}

export type WhenLabel = {
  primary: string;
  secondary: string | null;
  now: boolean;
  late: boolean;
};

export function whenLabel(item: UpNextItem, now: Date): WhenLabel {
  const today = todayKey(now);
  const time = item.time ? formatTime(item.time) : null;
  if (item.date === today) {
    if (item.kind === 'appointment' && isAppointmentNow(item.appointment, now)) {
      return { primary: 'Now', secondary: time, now: true, late: false };
    }
    const late = item.kind === 'task' && item.time !== null && item.time < toTimeKey(now);
    return { primary: time ?? 'Any time', secondary: late ? 'Late' : null, now: false, late };
  }
  const day =
    item.date === addDaysToKey(today, 1) ? 'Tomorrow' : format(fromDateKey(item.date), 'EEE d MMM');
  return { primary: day, secondary: time, now: false, late: false };
}

export function compactRM(cents: number): string {
  const abs = Math.abs(cents);
  const sign = cents < 0 ? '-' : '';
  if (abs >= 100_000) {
    const thousands = (abs / 100_000).toFixed(1).replace(/\.0$/, '');
    return `${sign}RM ${thousands}k`;
  }
  if (abs >= 10_000) return `${sign}RM ${Math.round(abs / 100)}`;
  return formatRM(cents);
}
