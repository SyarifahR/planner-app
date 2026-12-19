import { DateKey, isDateKey, isTimeKey } from '@/lib/dates';

import type { Task, TaskInput, TaskPriority } from './types';

export const TITLE_MAX_LENGTH = 120;

export type TaskInputErrors = Partial<Record<'title' | 'date' | 'time', string>>;

const PRIORITY_RANK: Record<TaskPriority, number> = { high: 0, medium: 1, low: 2 };

export function emptyTaskInput(date: DateKey): TaskInput {
  return {
    title: '',
    date,
    time: null,
    priority: 'medium',
    category: 'personal',
    reminder: 'none',
    notes: '',
  };
}

export function taskToInput(task: Task): TaskInput {
  const { title, date, time, priority, category, reminder, notes } = task;
  return { title, date, time, priority, category, reminder, notes };
}

export function normalizeTaskInput(input: TaskInput): TaskInput {
  const time = input.time && isTimeKey(input.time) ? input.time : null;
  return {
    ...input,
    title: input.title.trim(),
    notes: input.notes.trim(),
    time,
    reminder: time ? input.reminder : 'none',
  };
}

export function validateTaskInput(input: TaskInput): TaskInputErrors {
  const errors: TaskInputErrors = {};
  const title = input.title.trim();
  if (!title) {
    errors.title = 'Enter a title.';
  } else if (title.length > TITLE_MAX_LENGTH) {
    errors.title = `Keep the title under ${TITLE_MAX_LENGTH} characters.`;
  }
  if (!isDateKey(input.date)) {
    errors.date = 'Pick a date.';
  }
  if (input.time !== null && !isTimeKey(input.time)) {
    errors.time = 'Pick a valid time.';
  }
  return errors;
}

export function hasErrors(errors: TaskInputErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function compareTasks(a: Task, b: Task): number {
  if (a.completed !== b.completed) return a.completed ? 1 : -1;
  if (a.date !== b.date) return a.date < b.date ? -1 : 1;
  if (a.time !== b.time) {
    if (a.time === null) return 1;
    if (b.time === null) return -1;
    return a.time < b.time ? -1 : 1;
  }
  const rank = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
  if (rank !== 0) return rank;
  return a.createdAt - b.createdAt;
}

export function sortTasks(tasks: Task[]): Task[] {
  return [...tasks].sort(compareTasks);
}

export function tasksForDate(tasks: Task[], date: DateKey): Task[] {
  return sortTasks(tasks.filter((task) => task.date === date));
}

export function overdueTasks(tasks: Task[], today: DateKey): Task[] {
  return sortTasks(tasks.filter((task) => !task.completed && task.date < today));
}

export function completionSummary(tasks: Task[]): { done: number; total: number } {
  return { done: tasks.filter((task) => task.completed).length, total: tasks.length };
}

export type TaskDateGroup = { date: DateKey; tasks: Task[] };

export type TaskListGroups = {
  overdue: Task[];
  today: Task[];
  upcoming: TaskDateGroup[];
  done: Task[];
};

export function taskListGroups(tasks: Task[], today: DateKey): TaskListGroups {
  const upcoming = new Map<DateKey, Task[]>();
  sortTasks(tasks.filter((task) => !task.completed && task.date > today)).forEach((task) => {
    upcoming.set(task.date, [...(upcoming.get(task.date) ?? []), task]);
  });
  return {
    overdue: overdueTasks(tasks, today),
    today: tasksForDate(tasks, today),
    upcoming: [...upcoming].map(([date, list]) => ({ date, tasks: list })),
    done: tasks
      .filter((task) => task.completed && task.date !== today)
      .sort((a, b) => (b.completedAt ?? 0) - (a.completedAt ?? 0)),
  };
}
