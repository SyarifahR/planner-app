import {
  buildSampleData,
  isSampleId,
  mergeSample,
  withoutSample,
} from '@/features/sample/sampleData';

import { useAppointmentsStore } from './appointmentsStore';
import { useHabitsStore } from './habitsStore';
import { useMoneyStore } from './moneyStore';
import { useProfileStore } from './profileStore';
import { useTasksStore } from './tasksStore';
import { useTodosStore } from './todosStore';

export function loadSampleData(now: Date = new Date()): void {
  const sample = buildSampleData(now);
  useTasksStore.setState((state) => ({ tasks: mergeSample(state.tasks, sample.tasks) }));
  useTodosStore.setState((state) => ({ todos: mergeSample(state.todos, sample.todos, true) }));
  useAppointmentsStore.setState((state) => ({
    appointments: mergeSample(state.appointments, sample.appointments),
  }));
  useHabitsStore.setState((state) => ({ habits: mergeSample(state.habits, sample.habits) }));
  useMoneyStore.setState((state) => ({ records: mergeSample(state.records, sample.records) }));
}

export function removeSampleData(): void {
  useTasksStore.setState((state) => ({ tasks: withoutSample(state.tasks) }));
  useTodosStore.setState((state) => ({ todos: withoutSample(state.todos) }));
  useAppointmentsStore.setState((state) => ({ appointments: withoutSample(state.appointments) }));
  useHabitsStore.setState((state) => ({ habits: withoutSample(state.habits) }));
  useMoneyStore.setState((state) => ({ records: withoutSample(state.records) }));
}

export function countSampleItems(): number {
  return [
    useTasksStore.getState().tasks,
    useTodosStore.getState().todos,
    useAppointmentsStore.getState().appointments,
    useHabitsStore.getState().habits,
    useMoneyStore.getState().records,
  ].reduce((sum, list) => sum + list.filter((item) => isSampleId(item.id)).length, 0);
}

export function startDemoMode(now: Date = new Date()): void {
  loadSampleData(now);
  useProfileStore.getState().setDemoMode(true);
}

export function resolveUnknownDemoMode(): void {
  if (useProfileStore.getState().demoMode !== null) return;
  useProfileStore.getState().setDemoMode(countSampleItems() > 0);
}

export function endDemoMode(): void {
  removeSampleData();
  useProfileStore.getState().setDemoMode(false);
}
