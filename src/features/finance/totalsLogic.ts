import { addDays, addMonths, addYears, format } from 'date-fns';

import { DateKey, fromDateKey, toDateKey } from '@/lib/dates';

import { categoryInfo, MoneyCategory, MoneyRecord } from './types';

export type Period = 'day' | 'month' | 'year';

export type Totals = { expense: number; income: number; net: number; count: number };

export type CategoryShare = {
  category: MoneyCategory;
  label: string;
  cents: number;
  share: number;
  count: number;
};

export function periodKey(date: DateKey, period: Period): string {
  if (period === 'day') return date;
  if (period === 'month') return date.slice(0, 7);
  return date.slice(0, 4);
}

export function inPeriod(date: DateKey, anchor: DateKey, period: Period): boolean {
  return periodKey(date, period) === periodKey(anchor, period);
}

export function shiftPeriod(anchor: DateKey, period: Period, amount: number): DateKey {
  const date = fromDateKey(anchor);
  if (period === 'day') return toDateKey(addDays(date, amount));
  if (period === 'month') return toDateKey(addMonths(date, amount));
  return toDateKey(addYears(date, amount));
}

export function periodLabel(anchor: DateKey, period: Period, today: DateKey): string {
  if (period === 'day') {
    if (anchor === today) return 'Today';
    if (anchor === shiftPeriod(today, 'day', -1)) return 'Yesterday';
    return format(fromDateKey(anchor), 'EEE, d MMM yyyy');
  }
  if (period === 'month') return format(fromDateKey(anchor), 'MMMM yyyy');
  return anchor.slice(0, 4);
}

export function recordsInPeriod(
  records: MoneyRecord[],
  anchor: DateKey,
  period: Period,
): MoneyRecord[] {
  return records.filter((record) => inPeriod(record.date, anchor, period));
}

export function totalsOf(records: MoneyRecord[]): Totals {
  let expense = 0;
  let income = 0;
  for (const record of records) {
    if (record.kind === 'expense') expense += record.amountCents;
    else income += record.amountCents;
  }
  return { expense, income, net: income - expense, count: records.length };
}

export function categoryBreakdown(
  records: MoneyRecord[],
  kind: MoneyRecord['kind'] = 'expense',
): CategoryShare[] {
  const sums = new Map<MoneyCategory, { cents: number; count: number }>();
  let total = 0;
  for (const record of records) {
    if (record.kind !== kind) continue;
    const entry = sums.get(record.category) ?? { cents: 0, count: 0 };
    entry.cents += record.amountCents;
    entry.count += 1;
    sums.set(record.category, entry);
    total += record.amountCents;
  }
  return [...sums.entries()]
    .map(([category, { cents, count }]) => ({
      category,
      label: categoryInfo(category).label,
      cents,
      count,
      share: total === 0 ? 0 : cents / total,
    }))
    .sort((a, b) => b.cents - a.cents || a.label.localeCompare(b.label));
}

export function percentLabel(share: number): string {
  if (share > 0 && share < 0.01) return '<1%';
  return `${Math.round(share * 100)}%`;
}

export function averagePerDay(
  expense: number,
  anchor: DateKey,
  period: Period,
  today: DateKey,
): number | null {
  if (period === 'day' || expense === 0) return null;
  const start =
    period === 'month'
      ? fromDateKey(`${anchor.slice(0, 7)}-01`)
      : fromDateKey(`${anchor.slice(0, 4)}-01-01`);
  const end =
    period === 'month'
      ? addDays(addMonths(start, 1), -1)
      : fromDateKey(`${anchor.slice(0, 4)}-12-31`);
  const todayDate = fromDateKey(today);
  const last = todayDate < end ? todayDate : end;
  if (last < start) return null;
  const days = Math.round((last.getTime() - start.getTime()) / 86_400_000) + 1;
  return Math.round(expense / days);
}
