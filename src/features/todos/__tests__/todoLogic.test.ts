import { cleanTodoTitle, createTodo, sortTodos } from '../todoLogic';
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
