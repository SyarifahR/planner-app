import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { normalizeTaskInput } from '@/features/tasks/taskLogic';
import type { Task, TaskInput } from '@/features/tasks/types';
import { createId } from '@/lib/id';
import { insertAt } from '@/lib/list';

type TasksState = {
  tasks: Task[];
  addTask: (input: TaskInput) => Task;
  updateTask: (id: string, input: TaskInput) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  restoreTask: (item: Task, index: number) => void;
  clearTasks: () => void;
};

export const useTasksStore = create<TasksState>()(
  persist(
    (set) => ({
      tasks: [],
      addTask: (input) => {
        const now = Date.now();
        const task: Task = {
          ...normalizeTaskInput(input),
          id: createId(),
          completed: false,
          completedAt: null,
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({ tasks: [...state.tasks, task] }));
        return task;
      },
      updateTask: (id, input) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id
              ? { ...task, ...normalizeTaskInput(input), updatedAt: Date.now() }
              : task,
          ),
        })),
      toggleTask: (id) =>
        set((state) => ({
          tasks: state.tasks.map((task) => {
            if (task.id !== id) return task;
            const completed = !task.completed;
            const now = Date.now();
            return { ...task, completed, completedAt: completed ? now : null, updatedAt: now };
          }),
        })),
      deleteTask: (id) => set((state) => ({ tasks: state.tasks.filter((task) => task.id !== id) })),
      restoreTask: (item, index) =>
        set((state) =>
          state.tasks.some((existing) => existing.id === item.id)
            ? state
            : { tasks: insertAt(state.tasks, item, index) },
        ),
      clearTasks: () => set({ tasks: [] }),
    }),
    {
      name: 'planner-tasks',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ tasks }) => ({ tasks }),
    },
  ),
);
