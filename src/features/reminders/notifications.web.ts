import type {
  NotificationPermission,
  NotificationPlatform,
  PermissionInfo,
} from './notifications.types';

function isAppleMobile(): boolean {
  if (typeof navigator === 'undefined') return false;
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}

function supported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window && !isAppleMobile();
}

function current(): PermissionInfo {
  if (!supported()) return { status: 'unsupported', canAskAgain: false };
  const map: Record<string, NotificationPermission> = {
    granted: 'granted',
    denied: 'denied',
    default: 'undetermined',
  };
  const status = map[window.Notification.permission] ?? 'undetermined';
  return { status, canAskAgain: status === 'undetermined' };
}

export const notificationPlatform: NotificationPlatform = {
  scheduling: supported() ? 'whileOpen' : 'bannerOnly',

  async setup() {},

  async getPermission() {
    return current();
  },

  async requestPermission() {
    if (!supported()) return current();
    await window.Notification.requestPermission();
    return current();
  },

  async sync() {},

  async scheduledCount() {
    return null;
  },

  async getExactAlarms() {
    return 'unsupported' as const;
  },

  async requestExactAlarms() {
    return 'unsupported' as const;
  },

  async sendTest() {
    if (current().status !== 'granted') return false;
    setTimeout(() => {
      try {
        new window.Notification('Planner test', {
          body: 'Browser notifications are working.',
          tag: 'planner-test',
        });
      } catch {}
    }, 5000);
    return true;
  },

  showNow(reminder, onOpen) {
    if (current().status !== 'granted') return false;
    try {
      const notification = new window.Notification(reminder.title, {
        body: reminder.body,
        tag: reminder.fireKey,
      });
      notification.onclick = () => {
        window.focus();
        onOpen(reminder.path);
        notification.close();
      };
      return true;
    } catch {
      return false;
    }
  },

  subscribeToOpens() {
    return () => undefined;
  },
};
