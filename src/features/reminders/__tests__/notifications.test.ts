import * as Notifications from 'expo-notifications';

import { notificationPlatform } from '../notifications';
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
