import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { fetchWeather, WeatherRequestError } from '@/features/weather/weatherApi';
import { isStale, locationKey, Weather } from '@/features/weather/weatherLogic';

import type { WeatherLocation } from './settingsStore';

export type WeatherStatus = 'idle' | 'loading' | 'offline' | 'error';

type WeatherCache = {
  key: string;
  weather: Weather;
  fetchedAt: number;
};

type WeatherState = {
  cache: WeatherCache | null;
  status: WeatherStatus;
  refresh: (location: WeatherLocation, force?: boolean) => Promise<void>;
  clearWeather: () => void;
};

let inFlight: string | null = null;

export const useWeatherStore = create<WeatherState>()(
  persist(
    (set, get) => ({
      cache: null,
      status: 'idle',
      refresh: async (location, force = false) => {
        const key = locationKey(location);
        const { cache } = get();
        const fresh = cache?.key === key && !isStale(cache.fetchedAt, Date.now());
        if ((fresh && !force) || inFlight === key) return;
        inFlight = key;
        set({ status: 'loading' });
        try {
          const weather = await fetchWeather(location);
          set({ cache: { key, weather, fetchedAt: Date.now() }, status: 'idle' });
        } catch (error) {
          set({
            status:
              error instanceof WeatherRequestError && error.kind === 'offline'
                ? 'offline'
                : 'error',
          });
        } finally {
          inFlight = null;
        }
      },
      clearWeather: () => set({ cache: null, status: 'idle' }),
    }),
    {
      name: 'planner-weather',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ cache }) => ({ cache }),
    },
  ),
);
