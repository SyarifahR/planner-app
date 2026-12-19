import type { Reminder } from './reminderLogic';

export type NotificationPermission = 'granted' | 'denied' | 'undetermined' | 'unsupported';

export type PermissionInfo = {
  status: NotificationPermission;
  canAskAgain: boolean;
};

export type NotificationPlatform = {
  scheduling: 'system' | 'whileOpen' | 'bannerOnly';
  setup: () => Promise<void>;
  getPermission: () => Promise<PermissionInfo>;
  requestPermission: () => Promise<PermissionInfo>;
  sync: (upcoming: Reminder[]) => Promise<void>;
  scheduledCount: () => Promise<number | null>;
  sendTest: () => Promise<boolean>;
  showNow: (reminder: Reminder, onOpen: (path: string) => void) => boolean;
  subscribeToOpens: (onOpen: (path: string) => void) => () => void;
};
