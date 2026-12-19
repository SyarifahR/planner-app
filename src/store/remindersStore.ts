import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { pruneByExpiry } from '@/features/reminders/reminderLogic';

type RemindersState = {
  dismissed: Record<string, number>;
  notified: Record<string, number>;
  syncRequest: number;
  requestSync: () => void;
  dismiss: (fireKey: string, expiresAt: number) => void;
  markNotified: (fireKey: string, expiresAt: number) => void;
  prune: (now: number) => void;
  clearReminderState: () => void;
};

export const useRemindersStore = create<RemindersState>()(
  persist(
    (set) => ({
      dismissed: {},
      notified: {},
      syncRequest: 0,
      requestSync: () => set((state) => ({ syncRequest: state.syncRequest + 1 })),
      dismiss: (fireKey, expiresAt) =>
        set((state) => ({ dismissed: { ...state.dismissed, [fireKey]: expiresAt } })),
      markNotified: (fireKey, expiresAt) =>
        set((state) => ({ notified: { ...state.notified, [fireKey]: expiresAt } })),
      prune: (now) =>
        set((state) => ({
          dismissed: pruneByExpiry(state.dismissed, now),
          notified: pruneByExpiry(state.notified, now),
        })),
      clearReminderState: () => set({ dismissed: {}, notified: {} }),
    }),
    {
      name: 'planner-reminders',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ dismissed, notified }) => ({ dismissed, notified }),
    },
  ),
);
