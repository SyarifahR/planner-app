import {
  averagePerDay,
  categoryBreakdown,
  inPeriod,
  percentLabel,
  periodLabel,
  recordsInPeriod,
  shiftPeriod,
  totalsOf,
} from '../totalsLogic';
import type { MoneyRecord } from '../types';

let seq = 0;
function rec(date: string, cents: number, category: MoneyRecord['category'] = 'food'): MoneyRecord {
  seq += 1;
  const income = ['salary', 'freelance', 'gift', 'refund', 'otherIncome'].includes(category);
  return {
    id: `r${seq}`,
    kind: income ? 'income' : 'expense',
    amountCents: cents,
    category,
    date,
    merchant: '',
    payment: 'cash',
    note: '',
    receiptRef: null,
    receiptText: null,
    createdAt: seq,
    updatedAt: seq,
  };
}

const records = [
  rec('2026-12-19', 1250),
  rec('2026-12-19', 4500, 'transport'),
  rec('2026-12-01', 25000, 'bills'),
  rec('2026-12-25', 500000, 'salary'),
  rec('2026-11-30', 3000),
  rec('2025-12-19', 999),
];

describe('periods', () => {
  it('matches dates in the same day, month or year', () => {
    expect(inPeriod('2026-12-01', '2026-12-19', 'month')).toBe(true);
    expect(inPeriod('2026-11-30', '2026-12-19', 'month')).toBe(false);
    expect(inPeriod('2026-01-01', '2026-12-19', 'year')).toBe(true);
    expect(recordsInPeriod(records, '2026-12-19', 'day')).toHaveLength(2);
    expect(recordsInPeriod(records, '2026-12-19', 'month')).toHaveLength(4);
    expect(recordsInPeriod(records, '2026-12-19', 'year')).toHaveLength(5);
  });

  it('moves between periods, clamping month ends', () => {
    expect(shiftPeriod('2026-12-19', 'day', 1)).toBe('2026-12-20');
    expect(shiftPeriod('2026-03-31', 'month', -1)).toBe('2026-02-28');
    expect(shiftPeriod('2026-12-19', 'year', -1)).toBe('2025-12-19');
  });

  it('labels periods', () => {
    expect(periodLabel('2026-12-19', 'day', '2026-12-19')).toBe('Today');
    expect(periodLabel('2026-12-18', 'day', '2026-12-19')).toBe('Yesterday');
    expect(periodLabel('2026-12-10', 'day', '2026-12-19')).toBe('Thu, 10 Dec 2026');
    expect(periodLabel('2026-12-10', 'month', '2026-12-19')).toBe('December 2026');
    expect(periodLabel('2026-12-10', 'year', '2026-12-19')).toBe('2026');
  });
});

describe('totals', () => {
  it('adds expenses and income', () => {
    expect(totalsOf(recordsInPeriod(records, '2026-12-19', 'month'))).toEqual({
      expense: 30750,
      income: 500000,
      net: 469250,
      count: 4,
    });
    expect(totalsOf([])).toEqual({ expense: 0, income: 0, net: 0, count: 0 });
  });

  it('breaks expenses down by category, largest first', () => {
    const breakdown = categoryBreakdown(recordsInPeriod(records, '2026-12-19', 'month'));
    expect(breakdown.map((item) => [item.category, item.cents])).toEqual([
      ['bills', 25000],
      ['transport', 4500],
      ['food', 1250],
    ]);
    expect(breakdown[0].share).toBeCloseTo(25000 / 30750);
    expect(categoryBreakdown(records, 'income').map((item) => item.label)).toEqual(['Salary']);
    expect(percentLabel(0.813)).toBe('81%');
    expect(percentLabel(0.004)).toBe('<1%');
  });

  it('averages spending per day so far', () => {
    expect(averagePerDay(19000, '2026-12-19', 'month', '2026-12-19')).toBe(1000);
    expect(averagePerDay(31000, '2026-11-05', 'month', '2026-12-19')).toBe(1033);
    expect(averagePerDay(1000, '2026-12-19', 'day', '2026-12-19')).toBeNull();
    expect(averagePerDay(1000, '2027-01-19', 'month', '2026-12-19')).toBeNull();
  });
});
