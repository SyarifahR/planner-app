import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { cleanName, isValidName } from '@/features/profile/profileLogic';

type ProfileState = {
  name: string | null;
  signIn: (name: string) => boolean;
  signOut: () => void;
};

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      name: null,
      signIn: (raw) => {
        if (!isValidName(raw)) return false;
        set({ name: cleanName(raw) });
        return true;
      },
      signOut: () => set({ name: null }),
    }),
    {
      name: 'planner-profile',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ name }) => ({ name }),
    },
  ),
);
