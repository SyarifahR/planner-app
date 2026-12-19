import * as Notifications from 'expo-notifications';

import { Platform } from 'react-native';

import { notificationPlatform, resetNotificationSetupForTests } from '../notifications';
import type { Reminder } from '../reminderLogic';

const mocked = Notifications as jest.Mocked<typeof Notifications>;

function reminder(fireKey: string, fireAt: number): Reminder {
  return {
    key: fireKey.split('@')[0],
    fireKey,
    kind: 'task',
    itemId: 'x',
    title: 'Pay bills',
    body: 'Task due today at 3:00 pm',
    path: '/task/x',
    eventAt: fireAt,
    fireAt,
    expiresAt: fireAt,
  };
}

describe('native notification sync', () => {
  beforeEach(() => jest.clearAllMocks());

  it('cancels stale reminders, keeps current ones and schedules new ones', async () => {
    mocked.getAllScheduledNotificationsAsync.mockResolvedValueOnce([
      { identifier: 'planner:task:a@100' },
      { identifier: 'planner:task:old@200' },
      { identifier: 'something-else' },
    ] as unknown as Notifications.NotificationRequest[]);

    await notificationPlatform.sync([reminder('task:a@100', 100), reminder('task:b@300', 300)]);

    expect(mocked.cancelScheduledNotificationAsync).toHaveBeenCalledTimes(1);
    expect(mocked.cancelScheduledNotificationAsync).toHaveBeenCalledWith('planner:task:old@200');
    expect(mocked.scheduleNotificationAsync).toHaveBeenCalledTimes(1);
    expect(mocked.scheduleNotificationAsync).toHaveBeenCalledWith({
      identifier: 'planner:task:b@300',
      content: {
        title: 'Pay bills',
        body: 'Task due today at 3:00 pm',
        data: { path: '/task/x' },
        sound: true,
      },
      trigger: { type: 'date', date: 300, channelId: 'reminders' },
    });
  });

  it('reports permission states', async () => {
    await expect(notificationPlatform.getPermission()).resolves.toEqual({
      status: 'undetermined',
      canAskAgain: true,
    });
    mocked.getPermissionsAsync.mockResolvedValueOnce({
      granted: false,
      canAskAgain: false,
    } as unknown as Notifications.NotificationPermissionsStatus);
    await expect(notificationPlatform.getPermission()).resolves.toEqual({
      status: 'denied',
      canAskAgain: false,
    });
  });
});

describe('native notification setup', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    resetNotificationSetupForTests();
  });

  it('creates the Android channel before asking for permission', async () => {
    jest.replaceProperty(Platform, 'OS', 'android');
    await notificationPlatform.requestPermission();
    const channelAt = mocked.setNotificationChannelAsync.mock.invocationCallOrder[0];
    const askAt = mocked.requestPermissionsAsync.mock.invocationCallOrder[0];
    expect(channelAt).toBeLessThan(askAt);
    await notificationPlatform.getPermission();
    expect(mocked.setNotificationChannelAsync).toHaveBeenCalledTimes(1);
  });

  it('sends a test notification a few seconds later', async () => {
    await expect(notificationPlatform.sendTest()).resolves.toBe(true);
    expect(mocked.scheduleNotificationAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        identifier: 'planner-test',
        trigger: { type: 'timeInterval', seconds: 5, channelId: 'reminders' },
      }),
    );
  });

  it('counts only Planner reminders as scheduled', async () => {
    mocked.getAllScheduledNotificationsAsync.mockResolvedValueOnce([
      { identifier: 'planner:task:a@100' },
      { identifier: 'planner-test' },
      { identifier: 'other' },
    ] as unknown as Notifications.NotificationRequest[]);
    await expect(notificationPlatform.scheduledCount()).resolves.toBe(1);
  });
});
