import { deleteReceiptImage } from '@/features/finance/receipts/receiptStorage';
import { useAppointmentsStore } from '@/store/appointmentsStore';
import { useHabitsStore } from '@/store/habitsStore';
import { useMoneyStore } from '@/store/moneyStore';
import { useTasksStore } from '@/store/tasksStore';
import { useTodosStore } from '@/store/todosStore';
import { useUndoStore } from '@/store/undoStore';

function deletedLabel(kind: string, title: string): string {
  const name = title.trim();
  return name ? `Deleted ${kind} “${name}”` : `Deleted ${kind}`;
}

export function deleteTaskWithUndo(id: string): void {
  const { tasks, deleteTask } = useTasksStore.getState();
  const index = tasks.findIndex((task) => task.id === id);
  if (index < 0) return;
  const task = tasks[index];
  deleteTask(id);
  useUndoStore
    .getState()
    .show(deletedLabel('task', task.title), () =>
      useTasksStore.getState().restoreTask(task, index),
    );
}

export function deleteTodoWithUndo(id: string): void {
  const { todos, deleteTodo } = useTodosStore.getState();
  const index = todos.findIndex((todo) => todo.id === id);
  if (index < 0) return;
  const todo = todos[index];
  deleteTodo(id);
  useUndoStore
    .getState()
    .show(deletedLabel('to-do', todo.title), () =>
      useTodosStore.getState().restoreTodo(todo, index),
    );
}

export function deleteAppointmentWithUndo(id: string): void {
  const { appointments, deleteAppointment } = useAppointmentsStore.getState();
  const index = appointments.findIndex((item) => item.id === id);
  if (index < 0) return;
  const appointment = appointments[index];
  deleteAppointment(id);
  useUndoStore
    .getState()
    .show(deletedLabel('appointment', appointment.title), () =>
      useAppointmentsStore.getState().restoreAppointment(appointment, index),
    );
}

export function deleteHabitWithUndo(id: string): void {
  const { habits, deleteHabit } = useHabitsStore.getState();
  const index = habits.findIndex((habit) => habit.id === id);
  if (index < 0) return;
  const habit = habits[index];
  deleteHabit(id);
  useUndoStore
    .getState()
    .show(deletedLabel('habit', habit.name), () =>
      useHabitsStore.getState().restoreHabit(habit, index),
    );
}

export function deleteRecordWithUndo(id: string): void {
  const { records, deleteRecord } = useMoneyStore.getState();
  const index = records.findIndex((record) => record.id === id);
  if (index < 0) return;
  const record = records[index];
  deleteRecord(id);
  const label = record.merchant || (record.kind === 'income' ? 'income' : 'expense');
  useUndoStore.getState().show(
    deletedLabel('record', label),
    () => useMoneyStore.getState().restoreRecord(record, index),
    () => {
      const stillGone = !useMoneyStore.getState().records.some((item) => item.id === record.id);
      if (stillGone && record.receiptRef) {
        deleteReceiptImage(record.receiptRef).catch(() => undefined);
      }
    },
  );
}
