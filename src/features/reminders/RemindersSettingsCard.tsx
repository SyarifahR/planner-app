import { Linking, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { PrimaryButton } from '@/components/Buttons';
import { Card } from '@/components/Card';
import { IconCircle, IconName } from '@/components/IconCircle';
import { useNow } from '@/lib/useNow';
import { spacing } from '@/theme';

import type { PermissionInfo } from './notifications.types';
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

export function RemindersSettingsCard() {
  const { permission, request, scheduling } = useNotificationPermission();
  const now = useNow();
  const reminders = useAllReminders(now);
  const upcoming = reminders.filter((reminder) => reminder.fireAt > now.getTime()).length;
  const copy = describe(scheduling, permission);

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
        {scheduling === 'system' ? '' : ' Web reminders only show while the app is open.'}
      </AppText>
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
});
