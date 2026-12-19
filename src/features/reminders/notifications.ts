import * as Notifications from 'expo-notifications';
import { AndroidImportance, IosAuthorizationStatus } from 'expo-notifications';
import { Platform } from 'react-native';

import type { NotificationPlatform, PermissionInfo } from './notifications.types';

const CHANNEL_ID = 'reminders';
const ID_PREFIX = 'planner:';
const TEST_ID = 'planner-test';
export const TEST_DELAY_SECONDS = 5;

function toInfo(response: Notifications.NotificationPermissionsStatus): PermissionInfo {
  const granted = response.granted || response.ios?.status === IosAuthorizationStatus.PROVISIONAL;
  if (granted) return { status: 'granted', canAskAgain: true };
  return {
    status: response.canAskAgain ? 'undetermined' : 'denied',
    canAskAgain: response.canAskAgain,
  };
}

let setupPromise: Promise<void> | null = null;

function ensureSetup(): Promise<void> {
  if (!setupPromise) {
    setupPromise = (async () => {
      Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowBanner: true,
          shouldShowList: true,
          shouldPlaySound: true,
          shouldSetBadge: false,
        }),
      });
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
          name: 'Reminders',
          importance: AndroidImportance.HIGH,
          vibrationPattern: [0, 200, 120, 200],
        });
      }
    })();
    setupPromise.catch(() => {
      setupPromise = null;
    });
  }
  return setupPromise;
}

async function readyThen<T>(run: () => Promise<T>): Promise<T> {
  await ensureSetup().catch(() => undefined);
  return run();
}

export function resetNotificationSetupForTests() {
  setupPromise = null;
}

export const notificationPlatform: NotificationPlatform = {
  scheduling: 'system',

  setup() {
    return ensureSetup();
  },

  getPermission() {
    return readyThen(async () => toInfo(await Notifications.getPermissionsAsync()));
  },

  requestPermission() {
    return readyThen(async () =>
      toInfo(
        await Notifications.requestPermissionsAsync({
          ios: { allowAlert: true, allowSound: true, allowBadge: false },
        }),
      ),
    );
  },

  sync(upcoming) {
    return readyThen(async () => {
      const scheduled = await Notifications.getAllScheduledNotificationsAsync();
      const wanted = new Map(upcoming.map((reminder) => [ID_PREFIX + reminder.fireKey, reminder]));
      const existing = new Set<string>();

      await Promise.all(
        scheduled
          .filter((request) => request.identifier.startsWith(ID_PREFIX))
          .map((request) => {
            if (wanted.has(request.identifier)) {
              existing.add(request.identifier);
              return null;
            }
            return Notifications.cancelScheduledNotificationAsync(request.identifier);
          }),
      );

      for (const [identifier, reminder] of wanted) {
        if (existing.has(identifier)) continue;
        await Notifications.scheduleNotificationAsync({
          identifier,
          content: {
            title: reminder.title,
            body: reminder.body,
            data: { path: reminder.path },
            sound: true,
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: reminder.fireAt,
            channelId: CHANNEL_ID,
          },
        });
      }
    });
  },

  scheduledCount() {
    return readyThen(async () => {
      const scheduled = await Notifications.getAllScheduledNotificationsAsync();
      return scheduled.filter((request) => request.identifier.startsWith(ID_PREFIX)).length;
    });
  },

  sendTest() {
    return readyThen(async () => {
      await Notifications.scheduleNotificationAsync({
        identifier: TEST_ID,
        content: {
          title: 'Planner test',
          body: 'Notifications are working on this phone.',
          sound: true,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: TEST_DELAY_SECONDS,
          channelId: CHANNEL_ID,
        },
      });
      return true;
    });
  },

  showNow() {
    return false;
  },

  subscribeToOpens(onOpen) {
    const open = (response: Notifications.NotificationResponse | null) => {
      const path = response?.notification.request.content.data?.path;
      if (typeof path === 'string') onOpen(path);
    };
    Notifications.getLastNotificationResponseAsync()
      .then((response) => {
        if (response) {
          open(response);
          Notifications.clearLastNotificationResponseAsync().catch(() => undefined);
        }
      })
      .catch(() => undefined);
    const subscription = Notifications.addNotificationResponseReceivedListener(open);
    return () => subscription.remove();
  },
};
