export type ReminderOffset = 'none' | 'atTime' | '5m' | '15m' | '30m' | '1h' | '1d';

export const REMINDER_OPTIONS: { value: ReminderOffset; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'atTime', label: 'At time' },
  { value: '5m', label: '5 min before' },
  { value: '15m', label: '15 min before' },
  { value: '30m', label: '30 min before' },
  { value: '1h', label: '1 hour before' },
  { value: '1d', label: '1 day before' },
];

export const REMINDER_MINUTES: Record<Exclude<ReminderOffset, 'none'>, number> = {
  atTime: 0,
  '5m': 5,
  '15m': 15,
  '30m': 30,
  '1h': 60,
  '1d': 1440,
};
