import { createId } from '@/lib/id';

import { Todo, TODO_MAX_LENGTH } from './types';

export function cleanTodoTitle(title: string): string | null {
  const trimmed = title.trim().replace(/\s+/g, ' ');
  if (!trimmed) return null;
  return trimmed.slice(0, TODO_MAX_LENGTH);
}

export function createTodo(title: string, now: number = Date.now()): Todo | null {
  const clean = cleanTodoTitle(title);
  if (!clean) return null;
  return { id: createId(), title: clean, done: false, createdAt: now, doneAt: null };
}

export function sortTodos(todos: Todo[]): Todo[] {
  return [...todos].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    if (a.done && b.done) return (b.doneAt ?? 0) - (a.doneAt ?? 0);
    return b.createdAt - a.createdAt;
  });
}
