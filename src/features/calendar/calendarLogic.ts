import {
  addMonths,
  addWeeks,
  addYears,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  startOfMonth,
  startOfWeek,
} from 'date-fns';

import type { Appointment } from '@/features/appointments/types';
import { compareTasks } from '@/features/tasks/taskLogic';
import type { Task } from '@/features/tasks/types';
import { DateKey, fromDateKey, toDateKey } from '@/lib/dates';

export const WEEK_STARTS_ON = 1;

export type CalendarDay = {
  date: DateKey;
  day: number;
  inMonth: boolean;
};

export type DayMarkers = {
  appointments: number;
  tasks: number;
  openTasks: number;
  records?: number;
};

export type AgendaItem =
  | { kind: 'appointment'; key: string; time: string; appointment: Appointment }
  | { kind: 'task'; key: string; time: string | null; task: Task };

export function monthKeyOf(date: DateKey): string {
  return date.slice(0, 7);
}

export function shiftMonth(date: DateKey, amount: number): DateKey {
  return toDateKey(addMonths(fromDateKey(date), amount));
}

export function shiftWeek(date: DateKey, amount: number): DateKey {
  return toDateKey(addWeeks(fromDateKey(date), amount));
}

export function shiftYear(date: DateKey, amount: number): DateKey {
  return toDateKey(addYears(fromDateKey(date), amount));
}

export function yearMonths(date: DateKey): DateKey[] {
  const year = date.slice(0, 4);
  return Array.from(
    { length: 12 },
    (_, index) => `${year}-${String(index + 1).padStart(2, '0')}-01`,
  );
}

export function pickMonth(selected: DateKey, monthStart: DateKey): DateKey {
  if (monthKeyOf(selected) === monthKeyOf(monthStart)) return selected;
  return monthStart;
}

export function weekAsDays(date: DateKey): CalendarDay[] {
  return weekDates(date).map((key) => ({
    date: key,
    day: fromDateKey(key).getDate(),
    inMonth: true,
  }));
}

export function monthGrid(date: DateKey): CalendarDay[][] {
  const anchor = fromDateKey(date);
  const month = anchor.getMonth();
  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(anchor), { weekStartsOn: WEEK_STARTS_ON }),
    end: endOfWeek(endOfMonth(anchor), { weekStartsOn: WEEK_STARTS_ON }),
  });
  const weeks: CalendarDay[][] = [];
  days.forEach((day, index) => {
    if (index % 7 === 0) weeks.push([]);
    weeks[weeks.length - 1].push({
      date: toDateKey(day),
      day: day.getDate(),
      inMonth: day.getMonth() === month,
    });
  });
  return weeks;
}

export function weekDates(date: DateKey): DateKey[] {
  const start = startOfWeek(fromDateKey(date), {
    weekStartsOn: WEEK_STARTS_ON,
  });
  return eachDayOfInterval({
    start,
    end: endOfWeek(start, { weekStartsOn: WEEK_STARTS_ON }),
  }).map(toDateKey);
}

export function weekdayLabels(): string[] {
  const start = startOfWeek(new Date(2026, 0, 5), {
    weekStartsOn: WEEK_STARTS_ON,
  });
  return eachDayOfInterval({
    start,
    end: endOfWeek(start, { weekStartsOn: WEEK_STARTS_ON }),
  }).map((day) => format(day, 'EEEEE'));
}

export function formatWeekRange(date: DateKey): string {
  const days = weekDates(date);
  const first = fromDateKey(days[0]);
  const last = fromDateKey(days[6]);
  if (first.getFullYear() !== last.getFullYear()) {
    return `${format(first, 'd MMM yyyy')} – ${format(last, 'd MMM yyyy')}`;
  }
  if (first.getMonth() !== last.getMonth()) {
    return `${format(first, 'd MMM')} – ${format(last, 'd MMM yyyy')}`;
  }
  return `${format(first, 'd')} – ${format(last, 'd MMM yyyy')}`;
}

export function buildDayMarkers(
  tasks: Task[],
  appointments: Appointment[],
): Map<DateKey, DayMarkers> {
  const markers = new Map<DateKey, DayMarkers>();
  const entry = (date: DateKey) => {
    let value = markers.get(date);
    if (!value) {
      value = { appointments: 0, tasks: 0, openTasks: 0 };
      markers.set(date, value);
    }
    return value;
  };
  tasks.forEach((task) => {
    const value = entry(task.date);
    value.tasks += 1;
    if (!task.completed) value.openTasks += 1;
  });
  appointments.forEach((appointment) => {
    entry(appointment.date).appointments += 1;
  });
  return markers;
}

function compareAgendaItems(a: AgendaItem, b: AgendaItem): number {
  if (a.time !== b.time) {
    if (a.time === null) return 1;
    if (b.time === null) return -1;
    return a.time < b.time ? -1 : 1;
  }
  if (a.kind !== b.kind) return a.kind === 'appointment' ? -1 : 1;
  if (a.kind === 'task' && b.kind === 'task') return compareTasks(a.task, b.task);
  if (a.kind === 'appointment' && b.kind === 'appointment') {
    return a.appointment.createdAt - b.appointment.createdAt;
  }
  return 0;
}

export function agendaForDate(
  tasks: Task[],
  appointments: Appointment[],
  date: DateKey,
): AgendaItem[] {
  const items: AgendaItem[] = [
    ...appointments
      .filter((appointment) => appointment.date === date)
      .map((appointment): AgendaItem => ({
        kind: 'appointment',
        key: `a-${appointment.id}`,
        time: appointment.startTime,
        appointment,
      })),
    ...tasks
      .filter((task) => task.date === date)
      .map((task): AgendaItem => ({
        kind: 'task',
        key: `t-${task.id}`,
        time: task.time,
        task,
      })),
  ];
  return items.sort(compareAgendaItems);
}

export function countInRange(
  tasks: Task[],
  appointments: Appointment[],
  inRange: (date: DateKey) => boolean,
): { tasks: number; appointments: number } {
  return {
    tasks: tasks.filter((task) => inRange(task.date)).length,
    appointments: appointments.filter((appointment) => inRange(appointment.date)).length,
  };
}

export function summaryLabel(counts: { tasks: number; appointments: number }): string {
  const parts: string[] = [];
  if (counts.appointments > 0) {
    parts.push(`${counts.appointments} appointment${counts.appointments === 1 ? '' : 's'}`);
  }
  if (counts.tasks > 0) {
    parts.push(`${counts.tasks} task${counts.tasks === 1 ? '' : 's'}`);
  }
  return parts.length > 0 ? parts.join(' · ') : 'Nothing planned';
}
