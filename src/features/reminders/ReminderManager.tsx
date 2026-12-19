import { router } from 'expo-router';
import { useEffect, useMemo, useRef } from 'react';
import { AppState } from 'react-native';

import { useNow } from '@/lib/useNow';
import { useRemindersStore } from '@/store/remindersStore';

import { notificationPlatform } from './notifications';
import { dueReminders, Reminder, remindersToSchedule } from './reminderLogic';
import { useAllReminders } from './useReminders';

const WEB_NOTIFY_WINDOW = 10 * 60_000;

function openPath(path: string) {
  router.push(path as Parameters<typeof router.push>[0]);
}

export function ReminderManager() {
  const now = useNow(15_000);
  const reminders = useAllReminders(now);
  const notified = useRemindersStore((s) => s.notified);
  const markNotified = useRemindersStore((s) => s.markNotified);
  const prune = useRemindersStore((s) => s.prune);
  const syncRequest = useRemindersStore((s) => s.syncRequest);
  const requestSync = useRemindersStore((s) => s.requestSync);
  const askedRef = useRef(false);
  const upcomingRef = useRef<Reminder[]>([]);

  useEffect(() => {
    prune(Date.now());
    notificationPlatform.setup().catch(() => undefined);
    const unsubscribe = notificationPlatform.subscribeToOpens(openPath);
    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') requestSync();
    });
    return () => {
      unsubscribe();
      appState.remove();
    };
  }, [prune, requestSync]);

  const upcoming = useMemo(() => remindersToSchedule(reminders, now.getTime()), [reminders, now]);
  const signature = upcoming
    .map((reminder) => `${reminder.fireKey}|${reminder.title}|${reminder.body}`)
    .join(',');

  useEffect(() => {
    upcomingRef.current = upcoming;
  }, [upcoming]);

  useEffect(() => {
    if (notificationPlatform.scheduling !== 'system') return;
    let cancelled = false;
    (async () => {
      let permission = await notificationPlatform.getPermission();
      if (
        permission.status === 'undetermined' &&
        permission.canAskAgain &&
        upcomingRef.current.length > 0 &&
        !askedRef.current
      ) {
        askedRef.current = true;
        permission = await notificationPlatform.requestPermission();
      }
      if (!cancelled && permission.status === 'granted') {
        await notificationPlatform.sync(upcomingRef.current);
      }
    })().catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [signature, syncRequest]);

  useEffect(() => {
    if (notificationPlatform.scheduling !== 'whileOpen') return;
    const time = now.getTime();
    dueReminders(reminders, time, notified)
      .filter((reminder) => time - reminder.fireAt < WEB_NOTIFY_WINDOW)
      .forEach((reminder) => {
        notificationPlatform.showNow(reminder, openPath);
        markNotified(reminder.fireKey, reminder.expiresAt);
      });
  }, [reminders, now, notified, markNotified]);

  return null;
}
