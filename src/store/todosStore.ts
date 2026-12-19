import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { cleanTodoTitle, createTodo } from '@/features/todos/todoLogic';
import type { Todo, TodoReminder } from '@/features/todos/types';
import { insertAt, reorderByIds } from '@/lib/list';

type TodosState = {
  todos: Todo[];
  addTodo: (title: string) => Todo | null;
  renameTodo: (id: string, title: string) => void;
  toggleTodo: (id: string) => void;
  setTodoReminder: (id: string, remindAt: TodoReminder | null) => void;
  deleteTodo: (id: string) => void;
  restoreTodo: (item: Todo, index: number) => void;
  reorderTodos: (orderedIds: string[]) => void;
  clearCompleted: () => void;
  clearTodos: () => void;
};

export const useTodosStore = create<TodosState>()(
  persist(
    (set) => ({
      todos: [],
      addTodo: (title) => {
        const todo = createTodo(title);
        if (todo) {
          set((state) => ({ todos: [todo, ...state.todos] }));
        }
        return todo;
      },
      renameTodo: (id, title) => {
        const clean = cleanTodoTitle(title);
        if (!clean) return;
        set((state) => ({
          todos: state.todos.map((todo) => (todo.id === id ? { ...todo, title: clean } : todo)),
        }));
      },
      toggleTodo: (id) =>
        set((state) => ({
          todos: state.todos.map((todo) =>
            todo.id === id
              ? { ...todo, done: !todo.done, doneAt: todo.done ? null : Date.now() }
              : todo,
          ),
        })),
      setTodoReminder: (id, remindAt) =>
        set((state) => ({
          todos: state.todos.map((todo) => (todo.id === id ? { ...todo, remindAt } : todo)),
        })),
      deleteTodo: (id) => set((state) => ({ todos: state.todos.filter((todo) => todo.id !== id) })),
      restoreTodo: (item, index) =>
        set((state) =>
          state.todos.some((existing) => existing.id === item.id)
            ? state
            : { todos: insertAt(state.todos, item, index) },
        ),
      reorderTodos: (orderedIds) =>
        set((state) => ({ todos: reorderByIds(state.todos, orderedIds) })),
      clearCompleted: () => set((state) => ({ todos: state.todos.filter((todo) => !todo.done) })),
      clearTodos: () => set({ todos: [] }),
    }),
    {
      name: 'planner-todos',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ todos }) => ({ todos }),
    },
  ),
);
