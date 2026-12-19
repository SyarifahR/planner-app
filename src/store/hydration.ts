import { useSyncExternalStore } from 'react';

import { useAppointmentsStore } from './appointmentsStore';
import { useHabitsStore } from './habitsStore';
import { useMoneyStore } from './moneyStore';
import { useProfileStore } from './profileStore';
import { useRemindersStore } from './remindersStore';
import { useSettingsStore } from './settingsStore';
import { useTasksStore } from './tasksStore';
import { useTodosStore } from './todosStore';
import { useWeatherStore } from './weatherStore';

type PersistedStore = {
  persist: {
    hasHydrated: () => boolean;
    onFinishHydration: (listener: () => void) => () => void;
  };
};

const PERSISTED_STORES: PersistedStore[] = [
  useSettingsStore,
  useTasksStore,
  useTodosStore,
  useAppointmentsStore,
  useHabitsStore,
  useRemindersStore,
  useWeatherStore,
  useMoneyStore,
  useProfileStore,
];

function subscribe(onChange: () => void) {
  const unsubscribers = PERSISTED_STORES.map((store) => store.persist.onFinishHydration(onChange));
  return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
}

function allHydrated() {
  return PERSISTED_STORES.every((store) => store.persist.hasHydrated());
}

export function useAppHydrated(): boolean {
  return useSyncExternalStore(subscribe, allHydrated, allHydrated);
}
