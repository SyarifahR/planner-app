import {
  completionSummary,
  emptyTaskInput,
  normalizeTaskInput,
  overdueTasks,
  sortTasks,
  tasksForDate,
  TITLE_MAX_LENGTH,
  validateTaskInput,
} from '../taskLogic';
import type { Task } from '../types';

let seq = 0;
function makeTask(overrides: Partial<Task>): Task {
  seq += 1;
  return {
    id: `t${seq}`,
    title: `Task ${seq}`,
    date: '2026-12-19',
    time: null,
    priority: 'medium',
    category: 'personal',
    reminder: 'none',
    notes: '',
    completed: false,
    completedAt: null,
    createdAt: seq,
    updatedAt: seq,
    ...overrides,
  };
}

describe('validateTaskInput', () => {
  it('needs a title', () => {
    expect(validateTaskInput(emptyTaskInput('2026-12-19')).title).toBe('Enter a title.');
    expect(validateTaskInput({ ...emptyTaskInput('2026-12-19'), title: '   ' }).title).toBeDefined();
  });

  it('limits title length', () => {
    const input = { ...emptyTaskInput('2026-12-19'), title: 'x'.repeat(TITLE_MAX_LENGTH + 1) };
    expect(validateTaskInput(input).title).toMatch(/under/);
  });

  it('checks the date and time', () => {
    const base = { ...emptyTaskInput('2026-12-19'), title: 'Pay bills' };
    expect(validateTaskInput(base)).toEqual({});
    expect(validateTaskInput({ ...base, date: '2026-13-01' }).date).toBeDefined();
    expect(validateTaskInput({ ...base, time: '25:00' }).time).toBeDefined();
  });
});

describe('normalizeTaskInput', () => {
  it('trims text and clears the reminder when there is no time', () => {
    const result = normalizeTaskInput({
      ...emptyTaskInput('2026-12-19'),
      title: '  Pay bills  ',
      notes: ' note ',
      reminder: '15m',
    });
    expect(result.title).toBe('Pay bills');
    expect(result.notes).toBe('note');
    expect(result.reminder).toBe('none');
  });

  it('keeps the reminder when a time is set', () => {
    const result = normalizeTaskInput({
      ...emptyTaskInput('2026-12-19'),
      title: 'Meeting',
      time: '09:00',
      reminder: '15m',
    });
    expect(result.reminder).toBe('15m');
  });
});

describe('sorting and grouping', () => {
  it('puts open tasks first, then timed tasks by time, then priority', () => {
    const done = makeTask({ title: 'done', time: '07:00', completed: true });
    const anyTimeLow = makeTask({ title: 'any-low', priority: 'low' });
    const anyTimeHigh = makeTask({ title: 'any-high', priority: 'high' });
    const late = makeTask({ title: 'late', time: '16:00' });
    const early = makeTask({ title: 'early', time: '08:30' });
    const order = sortTasks([done, anyTimeLow, late, anyTimeHigh, early]).map((t) => t.title);
    expect(order).toEqual(['early', 'late', 'any-high', 'any-low', 'done']);
  });

  it('filters tasks for a date', () => {
    const today = makeTask({ date: '2026-12-19' });
    makeTask({ date: '2026-12-20' });
    expect(tasksForDate([today, makeTask({ date: '2026-12-20' })], '2026-12-19')).toEqual([today]);
  });

  it('finds unfinished tasks from earlier days', () => {
    const old = makeTask({ date: '2026-12-17' });
    const oldDone = makeTask({ date: '2026-12-17', completed: true });
    const today = makeTask({ date: '2026-12-19' });
    expect(overdueTasks([old, oldDone, today], '2026-12-19')).toEqual([old]);
  });

  it('counts finished tasks', () => {
    const tasks = [makeTask({ completed: true }), makeTask({}), makeTask({})];
    expect(completionSummary(tasks)).toEqual({ done: 1, total: 3 });
  });
});
