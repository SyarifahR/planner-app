import { format } from 'date-fns';

import type { DayMarkers } from '@/features/calendar/calendarLogic';
import { DateKey, fromDateKey, isDateKey } from '@/lib/dates';

import { isIncomeCategory, MoneyCategory, MoneyKind, MoneyRecord, MoneyRecordInput } from './types';

export const MAX_AMOUNT_CENTS = 99_999_999_99;
export const MERCHANT_MAX_LENGTH = 80;
export const NOTE_MAX_LENGTH = 500;

export type MoneyInputErrors = Partial<Record<'amount' | 'date' | 'category', string>>;

export function parseAmount(text: string): number | null {
  const cleaned = text
    .replace(/\s+/g, '')
    .replace(/^(RM|MYR)/i, '')
    .replace(/,(?=\d{3}(\D|$))/g, '');
  if (!/^\d*(\.\d{0,2})?$/.test(cleaned) || cleaned === '' || cleaned === '.') return null;
  const [whole, fraction = ''] = cleaned.split('.');
  const cents = Number(whole || '0') * 100 + Number(fraction.padEnd(2, '0'));
  return Number.isSafeInteger(cents) ? cents : null;
}

export function centsToInput(cents: number): string {
  return (cents / 100).toFixed(2);
}

export function formatRM(cents: number, options: { sign?: boolean } = {}): string {
  const abs = Math.abs(cents);
  const whole = Math.floor(abs / 100).toLocaleString('en-US');
  const text = `RM ${whole}.${String(abs % 100).padStart(2, '0')}`;
  if (cents < 0) return `-${text}`;
  return options.sign && cents > 0 ? `+${text}` : text;
}

export function defaultCategory(kind: MoneyKind): MoneyCategory {
  return kind === 'income' ? 'salary' : 'food';
}

export function emptyRecordInput(date: DateKey, kind: MoneyKind = 'expense'): MoneyRecordInput {
  return {
    kind,
    amount: '',
    category: defaultCategory(kind),
    date,
    merchant: '',
    payment: kind === 'income' ? 'transfer' : 'cash',
    note: '',
    receiptRef: null,
    receiptText: null,
  };
}

export function recordToInput(record: MoneyRecord): MoneyRecordInput {
  return {
    kind: record.kind,
    amount: centsToInput(record.amountCents),
    category: record.category,
    date: record.date,
    merchant: record.merchant,
    payment: record.payment,
    note: record.note,
    receiptRef: record.receiptRef,
    receiptText: record.receiptText,
  };
}

export function withKind(input: MoneyRecordInput, kind: MoneyKind): MoneyRecordInput {
  if (input.kind === kind) return input;
  const fits =
    kind === 'income' ? isIncomeCategory(input.category) : !isIncomeCategory(input.category);
  return { ...input, kind, category: fits ? input.category : defaultCategory(kind) };
}

export function validateRecordInput(input: MoneyRecordInput): MoneyInputErrors {
  const errors: MoneyInputErrors = {};
  const cents = parseAmount(input.amount);
  if (input.amount.trim() === '') {
    errors.amount = 'Enter an amount.';
  } else if (cents === null) {
    errors.amount = 'Use numbers only, like 12.50.';
  } else if (cents === 0) {
    errors.amount = 'The amount must be more than 0.';
  } else if (cents > MAX_AMOUNT_CENTS) {
    errors.amount = 'That amount is too large.';
  }
  if (!isDateKey(input.date)) errors.date = 'Pick a date.';
  const incomeCategory = isIncomeCategory(input.category);
  if ((input.kind === 'income') !== incomeCategory) errors.category = 'Pick a category.';
  return errors;
}

export function hasErrors(errors: MoneyInputErrors): boolean {
  return Object.keys(errors).length > 0;
}

export type NormalizedRecord = Omit<MoneyRecord, 'id' | 'createdAt' | 'updatedAt'>;

export function normalizeRecordInput(input: MoneyRecordInput): NormalizedRecord {
  return {
    kind: input.kind,
    amountCents: parseAmount(input.amount) ?? 0,
    category: input.category,
    date: input.date,
    merchant: input.merchant.trim().replace(/\s+/g, ' ').slice(0, MERCHANT_MAX_LENGTH),
    payment: input.payment,
    note: input.note.trim().slice(0, NOTE_MAX_LENGTH),
    receiptRef: input.receiptRef,
    receiptText: input.receiptText?.trim() ? input.receiptText.trim() : null,
  };
}

export function sortRecords(records: MoneyRecord[]): MoneyRecord[] {
  return [...records].sort((a, b) =>
    a.date === b.date ? b.createdAt - a.createdAt : a.date < b.date ? 1 : -1,
  );
}

export type RecordGroup = {
  date: DateKey;
  records: MoneyRecord[];
  expense: number;
  income: number;
};

export function groupByDate(records: MoneyRecord[]): RecordGroup[] {
  const groups: RecordGroup[] = [];
  for (const record of sortRecords(records)) {
    let group = groups[groups.length - 1];
    if (!group || group.date !== record.date) {
      group = { date: record.date, records: [], expense: 0, income: 0 };
      groups.push(group);
    }
    group.records.push(record);
    group[record.kind] += record.amountCents;
  }
  return groups;
}

export function recordTitle(
  record: Pick<MoneyRecord, 'merchant' | 'category'>,
  label: string,
): string {
  return record.merchant || label;
}

export function dayGroupLabel(group: RecordGroup): string {
  const parts = [];
  if (group.expense > 0) parts.push(`Spent ${formatRM(group.expense)}`);
  if (group.income > 0) parts.push(`Earned ${formatRM(group.income)}`);
  return parts.join(' · ');
}

export function shortDate(date: DateKey): string {
  return format(fromDateKey(date), 'd MMM yyyy');
}

export function recordDayMarkers(records: MoneyRecord[]): Map<DateKey, DayMarkers> {
  const markers = new Map<DateKey, DayMarkers>();
  records.forEach((record) => {
    const marker = markers.get(record.date) ?? { appointments: 0, tasks: 0, openTasks: 0 };
    markers.set(record.date, { ...marker, records: (marker.records ?? 0) + 1 });
  });
  return markers;
}
