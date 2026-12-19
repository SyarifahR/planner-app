import { useCallback, useEffect } from 'react';
import { AppState } from 'react-native';

import { useSettingsStore } from '@/store/settingsStore';
import { useWeatherStore } from '@/store/weatherStore';

import { locationKey } from './weatherLogic';

const CHECK_EVERY = 10 * 60_000;

export function useWeather() {
  const location = useSettingsStore((s) => s.location);
  const cache = useWeatherStore((s) => s.cache);
  const status = useWeatherStore((s) => s.status);
  const refreshStore = useWeatherStore((s) => s.refresh);
  const key = locationKey(location);

  const refresh = useCallback(
    (force = false) => {
      refreshStore(location, force).catch(() => undefined);
    },
    [location, refreshStore],
  );

  const matches = cache?.key === key;
  return {
    key,
    location,
    weather: matches ? cache.weather : null,
    fetchedAt: matches ? cache.fetchedAt : null,
    status,
    refresh,
  };
}

export function useWeatherSync() {
  const { key, refresh } = useWeather();

  useEffect(() => {
    refresh();
    const timer = setInterval(() => refresh(), CHECK_EVERY);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, [key, refresh]);
}
