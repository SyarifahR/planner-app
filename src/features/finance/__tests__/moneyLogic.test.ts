import {
  centsToInput,
  emptyRecordInput,
  formatRM,
  groupByDate,
  normalizeRecordInput,
  parseAmount,
  validateRecordInput,
  withKind,
} from '../moneyLogic';
import type { MoneyRecord } from '../types';

function record(overrides: Partial<MoneyRecord>): MoneyRecord {
  return {
    id: 'r1',
    kind: 'expense',
    amountCents: 1250,
    category: 'food',
    date: '2026-12-19',
    merchant: 'Kedai Kopi',
    payment: 'cash',
    note: '',
    receiptRef: null,
    receiptText: null,
    createdAt: 1,
    updatedAt: 1,
    ...overrides,
  };
}

describe('amounts', () => {
  it('parses typed amounts into sen', () => {
    expect(parseAmount('12.50')).toBe(1250);
    expect(parseAmount('12.5')).toBe(1250);
    expect(parseAmount('12')).toBe(1200);
    expect(parseAmount('.99')).toBe(99);
    expect(parseAmount('RM 1,234.56')).toBe(123456);
    expect(parseAmount('myr45')).toBe(4500);
    expect(parseAmount('12.345')).toBeNull();
    expect(parseAmount('12,5')).toBeNull();
    expect(parseAmount('abc')).toBeNull();
    expect(parseAmount('')).toBeNull();
    expect(parseAmount('-5')).toBeNull();
  });

  it('formats ringgit with thousands separators', () => {
    expect(formatRM(1250)).toBe('RM 12.50');
    expect(formatRM(123456789)).toBe('RM 1,234,567.89');
    expect(formatRM(5)).toBe('RM 0.05');
    expect(formatRM(-2000)).toBe('-RM 20.00');
    expect(formatRM(2000, { sign: true })).toBe('+RM 20.00');
    expect(centsToInput(1250)).toBe('12.50');
  });
});

describe('record input', () => {
  it('validates amount and category', () => {
    const input = emptyRecordInput('2026-12-19');
    expect(validateRecordInput(input)).toEqual({ amount: 'Enter an amount.' });
    expect(validateRecordInput({ ...input, amount: '0' }).amount).toBe(
      'The amount must be more than 0.',
    );
    expect(validateRecordInput({ ...input, amount: '1.234' }).amount).toBe(
      'Use numbers only, like 12.50.',
    );
    expect(validateRecordInput({ ...input, amount: '12.50' })).toEqual({});
    expect(validateRecordInput({ ...input, amount: '5', category: 'salary' }).category).toBe(
      'Pick a category.',
    );
  });

  it('switches to a matching category when the kind changes', () => {
    const expense = { ...emptyRecordInput('2026-12-19'), category: 'bills' as const };
    expect(withKind(expense, 'income').category).toBe('salary');
    expect(withKind(withKind(expense, 'income'), 'expense').category).toBe('food');
    expect(withKind({ ...expense, category: 'other' }, 'expense').category).toBe('other');
  });

  it('normalizes text and amount', () => {
    const normalized = normalizeRecordInput({
      ...emptyRecordInput('2026-12-19'),
      amount: 'RM 8.9',
      merchant: '  Tealive   Mid  Valley ',
      receiptText: '   ',
    });
    expect(normalized.amountCents).toBe(890);
    expect(normalized.merchant).toBe('Tealive Mid Valley');
    expect(normalized.receiptText).toBeNull();
  });
});

describe('groupByDate', () => {
  it('groups newest first with day totals', () => {
    const groups = groupByDate([
      record({ id: 'a', date: '2026-12-18', amountCents: 500 }),
      record({ id: 'b', date: '2026-12-19', amountCents: 1000, createdAt: 1 }),
      record({
        id: 'c',
        date: '2026-12-19',
        kind: 'income',
        category: 'salary',
        amountCents: 300000,
        createdAt: 2,
      }),
    ]);
    expect(groups.map((group) => group.date)).toEqual(['2026-12-19', '2026-12-18']);
    expect(groups[0].records.map((item) => item.id)).toEqual(['c', 'b']);
    expect(groups[0]).toMatchObject({ expense: 1000, income: 300000 });
  });
});
