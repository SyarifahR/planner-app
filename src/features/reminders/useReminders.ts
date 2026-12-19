import { useCallback, useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';

import { toDateKey } from '@/lib/dates';
import { useAppointmentsStore } from '@/store/appointmentsStore';
import { useHabitsStore } from '@/store/habitsStore';
import { useRemindersStore } from '@/store/remindersStore';
import { useTasksStore } from '@/store/tasksStore';
import { useTodosStore } from '@/store/todosStore';

import { notificationPlatform } from './notifications';
import type { PermissionInfo } from './notifications.types';
import { collectReminders, dueReminders, Reminder } from './reminderLogic';

export function useAllReminders(now: Date): Reminder[] {
  const tasks = useTasksStore((s) => s.tasks);
  const appointments = useAppointmentsStore((s) => s.appointments);
  const habits = useHabitsStore((s) => s.habits);
  const todos = useTodosStore((s) => s.todos);
  const today = toDateKey(now);
  return useMemo(
    () => collectReminders(tasks, appointments, habits, todos, today),
    [tasks, appointments, habits, todos, today],
  );
}

export function useDueReminders(now: Date): Reminder[] {
  const reminders = useAllReminders(now);
  const dismissed = useRemindersStore((s) => s.dismissed);
  return useMemo(
    () => dueReminders(reminders, now.getTime(), dismissed),
    [reminders, now, dismissed],
  );
}

export function useNotificationPermission() {
  const [permission, setPermission] = useState<PermissionInfo | null>(null);

  const refresh = useCallback(() => {
    notificationPlatform
      .getPermission()
      .then(setPermission)
      .catch(() => setPermission({ status: 'unsupported', canAskAgain: false }));
  }, []);

  const request = useCallback(async () => {
    const result = await notificationPlatform.requestPermission();
    setPermission(result);
    if (result.status === 'granted') useRemindersStore.getState().requestSync();
    return result;
  }, []);

  useEffect(() => {
    refresh();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    return () => subscription.remove();
  }, [refresh]);

  return { permission, refresh, request, scheduling: notificationPlatform.scheduling };
}
