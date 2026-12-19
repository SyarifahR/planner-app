import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { cleanName, isValidName } from '@/features/profile/profileLogic';

type ProfileState = {
  name: string | null;
  demoMode: boolean | null;
  signIn: (name: string) => boolean;
  signOut: () => void;
  setDemoMode: (on: boolean) => void;
};

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      name: null,
      demoMode: false,
      signIn: (raw) => {
        if (!isValidName(raw)) return false;
        set({ name: cleanName(raw) });
        return true;
      },
      signOut: () => set({ name: null }),
      setDemoMode: (on) => set({ demoMode: on }),
    }),
    {
      name: 'planner-profile',
      version: 2,
      migrate: (persisted, version) => {
        const state = (persisted ?? {}) as Partial<ProfileState>;
        return version < 2 ? { ...state, demoMode: null } : state;
      },
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ name, demoMode }) => ({ name, demoMode }),
    },
  ),
);
