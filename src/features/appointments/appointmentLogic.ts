import {
  DateKey,
  formatTime,
  isDateKey,
  isTimeKey,
  TimeKey,
  toTimeKey,
  todayKey,
} from '@/lib/dates';

import type { Appointment, AppointmentInput } from './types';

export const APPOINTMENT_TITLE_MAX_LENGTH = 120;

export type AppointmentInputErrors = Partial<
  Record<'title' | 'date' | 'startTime' | 'endTime', string>
>;

export function addMinutesToTime(time: TimeKey, minutes: number): TimeKey | null {
  const [hours, mins] = time.split(':').map(Number);
  const total = hours * 60 + mins + minutes;
  if (total < 0 || total >= 24 * 60) return null;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

export function defaultStartTime(date: DateKey, now: Date = new Date()): TimeKey {
  if (date !== todayKey(now)) return '09:00';
  const nextHour = now.getHours() + 1;
  return nextHour > 23 ? '23:00' : `${String(nextHour).padStart(2, '0')}:00`;
}

export function emptyAppointmentInput(date: DateKey, now: Date = new Date()): AppointmentInput {
  const startTime = defaultStartTime(date, now);
  return {
    title: '',
    withWhom: '',
    type: 'client',
    date,
    startTime,
    endTime: addMinutesToTime(startTime, 60),
    location: '',
    notes: '',
    reminder: '30m',
  };
}

export function appointmentToInput(appointment: Appointment): AppointmentInput {
  const { title, withWhom, type, date, startTime, endTime, location, notes, reminder } =
    appointment;
  return {
    title,
    withWhom,
    type,
    date,
    startTime,
    endTime,
    location,
    notes,
    reminder,
  };
}

export function normalizeAppointmentInput(input: AppointmentInput): AppointmentInput {
  return {
    ...input,
    title: input.title.trim(),
    withWhom: input.withWhom.trim(),
    location: input.location.trim(),
    notes: input.notes.trim(),
    endTime: input.endTime && isTimeKey(input.endTime) ? input.endTime : null,
  };
}

export function validateAppointmentInput(input: AppointmentInput): AppointmentInputErrors {
  const errors: AppointmentInputErrors = {};
  const title = input.title.trim();
  if (!title) {
    errors.title = 'Enter a title.';
  } else if (title.length > APPOINTMENT_TITLE_MAX_LENGTH) {
    errors.title = `Keep the title under ${APPOINTMENT_TITLE_MAX_LENGTH} characters.`;
  }
  if (!isDateKey(input.date)) {
    errors.date = 'Pick a date.';
  }
  if (!isTimeKey(input.startTime)) {
    errors.startTime = 'Pick a start time.';
  }
  if (input.endTime !== null) {
    if (!isTimeKey(input.endTime)) {
      errors.endTime = 'Pick a valid end time.';
    } else if (isTimeKey(input.startTime) && input.endTime <= input.startTime) {
      errors.endTime = 'End after the start.';
    }
  }
  return errors;
}

export function hasAppointmentErrors(errors: AppointmentInputErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function compareAppointments(a: Appointment, b: Appointment): number {
  if (a.date !== b.date) return a.date < b.date ? -1 : 1;
  if (a.startTime !== b.startTime) return a.startTime < b.startTime ? -1 : 1;
  return a.createdAt - b.createdAt;
}

export function sortAppointments(appointments: Appointment[]): Appointment[] {
  return [...appointments].sort(compareAppointments);
}

export function appointmentsForDate(appointments: Appointment[], date: DateKey): Appointment[] {
  return sortAppointments(appointments.filter((item) => item.date === date));
}

function finishTime(appointment: Appointment): TimeKey {
  return appointment.endTime ?? appointment.startTime;
}

export function isAppointmentOver(appointment: Appointment, now: Date = new Date()): boolean {
  const today = todayKey(now);
  if (appointment.date !== today) return appointment.date < today;
  return finishTime(appointment) < toTimeKey(now);
}

export function isAppointmentNow(appointment: Appointment, now: Date = new Date()): boolean {
  if (appointment.date !== todayKey(now)) return false;
  const time = toTimeKey(now);
  return appointment.startTime <= time && time < (appointment.endTime ?? appointment.startTime);
}

export function upcomingAppointments(
  appointments: Appointment[],
  now: Date = new Date(),
): Appointment[] {
  return sortAppointments(appointments.filter((item) => !isAppointmentOver(item, now)));
}

export function formatTimeRange(start: TimeKey, end: TimeKey | null): string {
  return end ? `${formatTime(start)} – ${formatTime(end)}` : formatTime(start);
}
