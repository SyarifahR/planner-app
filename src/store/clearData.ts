import { useAppointmentsStore } from './appointmentsStore';
import { useHabitsStore } from './habitsStore';
import { useRemindersStore } from './remindersStore';
import { useTasksStore } from './tasksStore';
import { useTodosStore } from './todosStore';
import { useWeatherStore } from './weatherStore';

export type DataCounts = {
  tasks: number;
  todos: number;
  appointments: number;
  habits: number;
};

export function countLabel(counts: DataCounts): string {
  const parts = (
    [
      [counts.tasks, 'task'],
      [counts.todos, 'to-do'],
      [counts.appointments, 'appointment'],
      [counts.habits, 'habit'],
    ] as const
  )
    .filter(([count]) => count > 0)
    .map(([count, word]) => `${count} ${word}${count === 1 ? '' : 's'}`);
  return parts.length === 0 ? 'Nothing saved yet' : parts.join(' · ');
}

export function clearAllData() {
  useTasksStore.getState().clearTasks();
  useTodosStore.getState().clearTodos();
  useAppointmentsStore.getState().clearAppointments();
  useHabitsStore.getState().clearHabits();
  useRemindersStore.getState().clearReminderState();
  useWeatherStore.getState().clearWeather();
}
