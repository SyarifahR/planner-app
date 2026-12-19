export type Todo = {
  id: string;
  title: string;
  done: boolean;
  createdAt: number;
  doneAt: number | null;
};

export const TODO_MAX_LENGTH = 120;
