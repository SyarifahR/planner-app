import { addDays, format, isValid, parse } from 'date-fns';

export type DateKey = string;
export type TimeKey = string;

const DATE_KEY_FORMAT = 'yyyy-MM-dd';
const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_KEY_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export function toDateKey(date: Date): DateKey {
  return format(date, DATE_KEY_FORMAT);
}

export function todayKey(now: Date = new Date()): DateKey {
  return toDateKey(now);
}

export function fromDateKey(key: DateKey): Date {
  return parse(key, DATE_KEY_FORMAT, new Date());
}

export function isDateKey(value: string): boolean {
  return DATE_KEY_PATTERN.test(value) && isValid(fromDateKey(value));
}

export function isTimeKey(value: string): boolean {
  return TIME_KEY_PATTERN.test(value);
}

export function addDaysToKey(key: DateKey, amount: number): DateKey {
  return toDateKey(addDays(fromDateKey(key), amount));
}

export function toTimeKey(date: Date): TimeKey {
  return format(date, 'HH:mm');
}

export function timeKeyToDate(time: TimeKey, base: Date = new Date()): Date {
  const [hours, minutes] = time.split(':').map(Number);
  const date = new Date(base);
  date.setHours(hours, minutes, 0, 0);
  return date;
}

export function formatTime(time: TimeKey): string {
  const [hours, minutes] = time.split(':').map(Number);
  const suffix = hours >= 12 ? 'pm' : 'am';
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour12}:${String(minutes).padStart(2, '0')} ${suffix}`;
}

export function formatDateLabel(key: DateKey, now: Date = new Date()): string {
  const today = todayKey(now);
  if (key === today) return 'Today';
  if (key === addDaysToKey(today, 1)) return 'Tomorrow';
  if (key === addDaysToKey(today, -1)) return 'Yesterday';
  const date = fromDateKey(key);
  const sameYear = date.getFullYear() === now.getFullYear();
  return format(date, sameYear ? 'EEE, d MMM' : 'EEE, d MMM yyyy');
}
