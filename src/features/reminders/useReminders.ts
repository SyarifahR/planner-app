import { useCallback, useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';

import { useAppointmentsStore } from '@/store/appointmentsStore';
import { useRemindersStore } from '@/store/remindersStore';
import { useTasksStore } from '@/store/tasksStore';

import { notificationPlatform } from './notifications';
import type { PermissionInfo } from './notifications.types';
import { collectReminders, dueReminders, Reminder } from './reminderLogic';

export function useAllReminders(): Reminder[] {
  const tasks = useTasksStore((s) => s.tasks);
  const appointments = useAppointmentsStore((s) => s.appointments);
  return useMemo(() => collectReminders(tasks, appointments), [tasks, appointments]);
}

export function useDueReminders(now: Date): Reminder[] {
  const reminders = useAllReminders();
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
