import type { WeatherLocation } from '@/store/settingsStore';

import {
  buildForecastUrl,
  buildGeocodeUrl,
  parseForecast,
  parsePlaces,
  Place,
  Weather,
} from './weatherLogic';

const TIMEOUT_MS = 10_000;

export class WeatherRequestError extends Error {
  constructor(
    message: string,
    readonly kind: 'offline' | 'error',
  ) {
    super(message);
  }
}

async function getJson(url: string): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  let response: Response;
  try {
    response = await fetch(url, { signal: controller.signal });
  } catch {
    throw new WeatherRequestError('Network request failed', 'offline');
  } finally {
    clearTimeout(timer);
  }
  if (!response.ok) {
    throw new WeatherRequestError(`Request failed with ${response.status}`, 'error');
  }
  try {
    return await response.json();
  } catch {
    throw new WeatherRequestError('Invalid response', 'error');
  }
}

export async function fetchWeather(location: WeatherLocation): Promise<Weather> {
  const json = await getJson(buildForecastUrl(location));
  try {
    return parseForecast(json);
  } catch {
    throw new WeatherRequestError('Unexpected weather response', 'error');
  }
}

export async function searchPlaces(query: string): Promise<Place[]> {
  if (query.trim().length < 2) return [];
  return parsePlaces(await getJson(buildGeocodeUrl(query)));
}
