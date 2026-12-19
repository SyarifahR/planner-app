import { useEffect, useState } from 'react';
import { AppState, Linking, Platform, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { PrimaryButton, TextButton } from '@/components/Buttons';
import { Card } from '@/components/Card';
import { IconCircle, IconName } from '@/components/IconCircle';
import { useNow } from '@/lib/useNow';
import { useRemindersStore } from '@/store/remindersStore';
import { spacing } from '@/theme';

import { notificationPlatform } from './notifications';
import type { ExactAlarmStatus, PermissionInfo } from './notifications.types';
import { useAllReminders, useNotificationPermission } from './useReminders';

type StatusCopy = {
  icon: IconName;
  title: string;
  detail: string;
  action?: { label: string; kind: 'request' | 'settings' };
};

function describe(
  scheduling: 'system' | 'whileOpen' | 'bannerOnly',
  permission: PermissionInfo | null,
): StatusCopy {
  if (!permission) {
    return { icon: 'notifications-none', title: 'Checking notifications…', detail: '' };
  }
  if (scheduling === 'bannerOnly' || permission.status === 'unsupported') {
    return {
      icon: 'notifications-none',
      title: 'Reminders show on Today',
      detail:
        'This browser can’t show notifications, so due reminders appear as a banner on Today while the app is open.',
    };
  }
  if (scheduling === 'system') {
    if (permission.status === 'granted') {
      return {
        icon: 'notifications-active',
        title: 'Notifications are on',
        detail:
          'Reminders for tasks, appointments, habits and to-dos arrive even when the app is closed.',
      };
    }
    if (permission.status === 'denied') {
      return {
        icon: 'notifications-off',
        title: 'Notifications are blocked',
        detail:
          'Turn them on for Planner in your phone’s settings. Due reminders still show on Today.',
        action: { label: 'Open settings', kind: 'settings' },
      };
    }
    return {
      icon: 'notifications-off',
      title: 'Notifications are off',
      detail:
        'Allow them to get reminders for tasks, appointments, habits and to-dos on this phone.',
      action: { label: 'Allow notifications', kind: 'request' },
    };
  }
  if (permission.status === 'granted') {
    return {
      icon: 'notifications-active',
      title: 'Browser notifications are on',
      detail: 'They pop up while Planner is open in a tab. Due reminders also show on Today.',
    };
  }
  if (permission.status === 'denied') {
    return {
      icon: 'notifications-off',
      title: 'Browser notifications are blocked',
      detail: 'Allow them in your browser’s site settings. Due reminders still show on Today.',
    };
  }
  return {
    icon: 'notifications-off',
    title: 'Browser notifications are off',
    detail: 'Allow them to get a pop-up while Planner is open in a tab.',
    action: { label: 'Allow browser notifications', kind: 'request' },
  };
}

type TestState = 'idle' | 'sending' | 'sent' | 'blocked' | 'failed';

const TEST_MESSAGES: Record<Exclude<TestState, 'idle' | 'sending'>, string> = {
  sent: 'Test sent. It should pop up in about 5 seconds, even if you leave the app.',
  blocked: 'Notifications are not allowed yet, so the test could not be sent.',
  failed: 'The test could not be sent. Try again after restarting the app.',
};

export function RemindersSettingsCard() {
  const { permission, request, scheduling } = useNotificationPermission();
  const now = useNow();
  const reminders = useAllReminders(now);
  const syncRequest = useRemindersStore((s) => s.syncRequest);
  const requestSync = useRemindersStore((s) => s.requestSync);
  const [exact, setExact] = useState<ExactAlarmStatus>('unsupported');
  const upcoming = reminders.filter((reminder) => reminder.fireAt > now.getTime()).length;
  const copy = describe(scheduling, permission);
  const [scheduled, setScheduled] = useState<number | null>(null);
  const [test, setTest] = useState<TestState>('idle');
  const granted = permission?.status === 'granted';
  const canTest =
    scheduling !== 'bannerOnly' && permission !== null && permission.status !== 'unsupported';

  useEffect(() => {
    if (!granted) return;
    let active = true;
    const timer = setTimeout(() => {
      notificationPlatform
        .scheduledCount()
        .then((count) => {
          if (active) setScheduled(count);
        })
        .catch(() => undefined);
    }, 500);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [granted, upcoming, syncRequest]);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const check = () => {
      notificationPlatform
        .getExactAlarms()
        .then(setExact)
        .catch(() => undefined);
    };
    check();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') check();
    });
    return () => subscription.remove();
  }, []);

  const allowExact = async () => {
    const status = await notificationPlatform.requestExactAlarms().catch(() => exact);
    setExact(status);
    if (status === 'granted') requestSync();
  };

  const sendTest = async () => {
    setTest('sending');
    try {
      let info = permission;
      if (info?.status !== 'granted' && info?.canAskAgain) info = await request();
      if (info?.status !== 'granted') {
        setTest('blocked');
        return;
      }
      setTest((await notificationPlatform.sendTest()) ? 'sent' : 'blocked');
    } catch {
      setTest('failed');
    }
  };

  return (
    <Card style={styles.card}>
      <AppText variant="h3">Reminders</AppText>
      <View style={styles.status}>
        <IconCircle name={copy.icon} />
        <View style={styles.text}>
          <AppText variant="body">{copy.title}</AppText>
          {copy.detail ? (
            <AppText variant="bodySmall" color="textSecondary">
              {copy.detail}
            </AppText>
          ) : null}
        </View>
      </View>
      {copy.action ? (
        <PrimaryButton
          label={copy.action.label}
          icon="notifications-active"
          onPress={() => {
            if (copy.action?.kind === 'settings') {
              Linking.openSettings().catch(() => undefined);
            } else {
              request().catch(() => undefined);
            }
          }}
        />
      ) : null}
      <AppText variant="caption" color="textSecondary">
        {upcoming === 0
          ? 'No reminders set. Add one to a task, appointment, habit or to-do.'
          : `${upcoming} upcoming reminder${upcoming === 1 ? '' : 's'} set.`}
        {granted && scheduled !== null && upcoming > 0
          ? ` ${scheduled} scheduled on this phone.`
          : ''}
        {scheduling === 'system' ? '' : ' Web reminders only show while the app is open.'}
      </AppText>
      {granted && exact === 'denied' ? (
        <View style={styles.status}>
          <IconCircle name="alarm-off" />
          <View style={styles.text}>
            <AppText variant="body">Reminders may arrive late</AppText>
            <AppText variant="bodySmall" color="textSecondary">
              Allow alarms and reminders for Planner so each reminder comes at its exact time.
            </AppText>
            <TextButton
              label="Allow exact alarms"
              icon="alarm-on"
              onPress={() => {
                allowExact().catch(() => undefined);
              }}
              style={styles.testButton}
            />
          </View>
        </View>
      ) : null}
      {granted && Platform.OS === 'android' ? (
        <View style={styles.status}>
          <IconCircle name="battery-alert" />
          <View style={styles.text}>
            <AppText variant="body">Not arriving when Planner is closed?</AppText>
            <AppText variant="bodySmall" color="textSecondary">
              Set Planner’s battery use to Unrestricted. On Xiaomi, Oppo and Vivo phones, also turn
              on Autostart.
            </AppText>
            <TextButton
              label="Open app settings"
              icon="settings"
              onPress={() => {
                Linking.openSettings().catch(() => undefined);
              }}
              style={styles.testButton}
            />
          </View>
        </View>
      ) : null}
      {canTest ? (
        <View style={styles.test}>
          <TextButton
            label={test === 'sending' ? 'Sending…' : 'Send a test notification'}
            icon="notifications"
            onPress={() => {
              if (test !== 'sending') sendTest();
            }}
            style={styles.testButton}
          />
          {test === 'idle' || test === 'sending' ? null : (
            <AppText
              variant="caption"
              color={test === 'sent' ? 'success' : 'error'}
              accessibilityLiveRegion="polite"
            >
              {TEST_MESSAGES[test]}
            </AppText>
          )}
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.lg,
  },
  status: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.lg,
  },
  text: {
    flex: 1,
    gap: spacing.xxs,
  },
  test: {
    gap: spacing.xxs,
  },
  testButton: {
    alignSelf: 'flex-start',
    marginHorizontal: -spacing.lg,
    marginVertical: -spacing.sm,
  },
});
