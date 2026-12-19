import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { ThemeMode } from '@/theme/colors';
import {
  DarkPaletteId,
  DEFAULT_DARK_PALETTE,
  DEFAULT_LIGHT_PALETTE,
  LightPaletteId,
} from '@/theme/palettes';

export type WeatherLocation = {
  name: string;
  latitude: number;
  longitude: number;
};

export const DEFAULT_LOCATION: WeatherLocation = {
  name: 'Kuala Lumpur',
  latitude: 3.139,
  longitude: 101.6869,
};

type SettingsData = {
  themeMode: ThemeMode;
  lightPaletteId: LightPaletteId;
  darkPaletteId: DarkPaletteId;
  location: WeatherLocation;
};

type SettingsActions = {
  setThemeMode: (mode: ThemeMode) => void;
  setLightPalette: (id: LightPaletteId) => void;
  setDarkPalette: (id: DarkPaletteId) => void;
  setLocation: (location: WeatherLocation) => void;
  resetSettings: () => void;
};

export type SettingsState = SettingsData & SettingsActions;

export const DEFAULT_SETTINGS: SettingsData = {
  themeMode: 'system',
  lightPaletteId: DEFAULT_LIGHT_PALETTE,
  darkPaletteId: DEFAULT_DARK_PALETTE,
  location: DEFAULT_LOCATION,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,
      setThemeMode: (themeMode) => set({ themeMode }),
      setLightPalette: (lightPaletteId) => set({ lightPaletteId }),
      setDarkPalette: (darkPaletteId) => set({ darkPaletteId }),
      setLocation: (location) => set({ location }),
      resetSettings: () => set(DEFAULT_SETTINGS),
    }),
    {
      name: 'planner-settings',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ themeMode, lightPaletteId, darkPaletteId, location }) => ({
        themeMode,
        lightPaletteId,
        darkPaletteId,
        location,
      }),
    },
  ),
);
