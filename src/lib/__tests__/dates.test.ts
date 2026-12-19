import {
  addDaysToKey,
  formatDateLabel,
  formatTime,
  isDateKey,
  isTimeKey,
  toDateKey,
  todayKey,
} from '../dates';

const NOW = new Date(2026, 11, 19, 10, 0);

describe('date keys', () => {
  it('formats a date as yyyy-MM-dd', () => {
    expect(toDateKey(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(todayKey(NOW)).toBe('2026-12-19');
  });

  it('validates date and time keys', () => {
    expect(isDateKey('2026-12-19')).toBe(true);
    expect(isDateKey('2026-02-30')).toBe(false);
    expect(isDateKey('19/12/2026')).toBe(false);
    expect(isTimeKey('09:05')).toBe(true);
    expect(isTimeKey('24:00')).toBe(false);
    expect(isTimeKey('9:05')).toBe(false);
  });

  it('adds days across month and year ends', () => {
    expect(addDaysToKey('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDaysToKey('2026-03-01', -1)).toBe('2026-02-28');
  });
});

describe('formatTime', () => {
  it('uses a 12-hour clock', () => {
    expect(formatTime('00:15')).toBe('12:15 am');
    expect(formatTime('09:05')).toBe('9:05 am');
    expect(formatTime('12:00')).toBe('12:00 pm');
    expect(formatTime('15:30')).toBe('3:30 pm');
  });
});

describe('formatDateLabel', () => {
  it('names nearby days', () => {
    expect(formatDateLabel('2026-12-19', NOW)).toBe('Today');
    expect(formatDateLabel('2026-12-20', NOW)).toBe('Tomorrow');
    expect(formatDateLabel('2026-12-18', NOW)).toBe('Yesterday');
  });

  it('shows the weekday and date, with the year only when different', () => {
    expect(formatDateLabel('2026-12-24', NOW)).toBe('Thu, 24 Dec');
    expect(formatDateLabel('2027-01-04', NOW)).toBe('Mon, 4 Jan 2027');
  });
});
