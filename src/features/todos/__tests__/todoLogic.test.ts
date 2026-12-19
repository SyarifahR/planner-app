import {
  cleanTodoTitle,
  createTodo,
  isReminderInFuture,
  reminderPresets,
  sortTodos,
  todoReminderLabel,
} from '../todoLogic';
import { Todo, TODO_MAX_LENGTH } from '../types';

describe('todo titles', () => {
  it('trims and collapses spaces', () => {
    expect(cleanTodoTitle('  buy   milk ')).toBe('buy milk');
  });

  it('rejects empty titles', () => {
    expect(cleanTodoTitle('   ')).toBeNull();
    expect(createTodo('')).toBeNull();
  });

  it('cuts long titles', () => {
    expect(cleanTodoTitle('a'.repeat(200))).toHaveLength(TODO_MAX_LENGTH);
  });
});

describe('sortTodos', () => {
  const todo = (
    id: string,
    done: boolean,
    createdAt: number,
    doneAt: number | null = null,
  ): Todo => ({
    id,
    title: id,
    done,
    createdAt,
    doneAt,
  });

  it('keeps open items in list order, then done items most recent first', () => {
    const order = sortTodos([
      todo('new', false, 3),
      todo('doneEarly', true, 2, 10),
      todo('old', false, 1),
      todo('doneLate', true, 4, 20),
    ]).map((t) => t.id);
    expect(order).toEqual(['new', 'old', 'doneLate', 'doneEarly']);
  });
});

describe('todo reminders', () => {
  const morning = new Date(2026, 11, 19, 10, 10);
  const night = new Date(2026, 11, 19, 21, 40);

  it('offers quick times, without this evening once it is late', () => {
    expect(reminderPresets(morning)).toEqual([
      { label: 'In about an hour', value: { date: '2026-12-19', time: '11:30' } },
      { label: 'This evening', value: { date: '2026-12-19', time: '20:00' } },
      { label: 'Tomorrow morning', value: { date: '2026-12-20', time: '09:00' } },
    ]);
    expect(reminderPresets(night).map((preset) => preset.label)).toEqual([
      'In about an hour',
      'Tomorrow morning',
    ]);
    expect(reminderPresets(night)[0].value).toEqual({ date: '2026-12-19', time: '23:00' });
  });

  it('checks the time is ahead and labels it', () => {
    const remindAt = { date: '2026-12-19', time: '20:00' };
    expect(isReminderInFuture(remindAt, morning)).toBe(true);
    expect(isReminderInFuture(remindAt, night)).toBe(false);
    expect(todoReminderLabel(remindAt, morning)).toBe('Today, 8:00 pm');
  });
});
