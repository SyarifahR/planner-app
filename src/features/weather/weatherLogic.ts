import type { IconName } from '@/components/IconCircle';
import type { WeatherLocation } from '@/store/settingsStore';

export const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
export const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
export const WEATHER_MAX_AGE = 30 * 60_000;

export type Weather = {
  temperature: number;
  feelsLike: number | null;
  code: number;
  isDay: boolean;
  high: number | null;
  low: number | null;
  rainChance: number | null;
  observedAt: string;
};

export type Place = WeatherLocation & {
  id: number;
  detail: string;
};

type Condition = { label: string; icon: IconName; nightIcon?: IconName };

const CONDITIONS: { codes: number[]; condition: Condition }[] = [
  { codes: [0], condition: { label: 'Clear', icon: 'wb-sunny', nightIcon: 'nightlight' } },
  { codes: [1], condition: { label: 'Mostly clear', icon: 'wb-sunny', nightIcon: 'nights-stay' } },
  {
    codes: [2],
    condition: { label: 'Partly cloudy', icon: 'wb-cloudy', nightIcon: 'nights-stay' },
  },
  { codes: [3], condition: { label: 'Cloudy', icon: 'cloud' } },
  { codes: [45, 48], condition: { label: 'Fog', icon: 'foggy' } },
  { codes: [51, 53, 55, 56, 57], condition: { label: 'Drizzle', icon: 'grain' } },
  { codes: [61, 63, 66], condition: { label: 'Rain', icon: 'umbrella' } },
  { codes: [65, 67], condition: { label: 'Heavy rain', icon: 'umbrella' } },
  { codes: [80, 81], condition: { label: 'Showers', icon: 'umbrella' } },
  { codes: [82], condition: { label: 'Heavy showers', icon: 'umbrella' } },
  { codes: [71, 73, 75, 77, 85, 86], condition: { label: 'Snow', icon: 'ac-unit' } },
  { codes: [95], condition: { label: 'Thunderstorm', icon: 'thunderstorm' } },
  { codes: [96, 99], condition: { label: 'Thunderstorm, hail', icon: 'thunderstorm' } },
];

export function describeWeather(code: number, isDay = true): { label: string; icon: IconName } {
  const match = CONDITIONS.find((entry) => entry.codes.includes(code))?.condition;
  if (!match) return { label: 'Unknown', icon: 'cloud-queue' };
  return { label: match.label, icon: !isDay && match.nightIcon ? match.nightIcon : match.icon };
}

export function formatTemp(value: number | null): string {
  return value === null ? '–' : `${Math.round(value)}°`;
}

export function locationKey(location: WeatherLocation): string {
  return `${location.latitude.toFixed(3)},${location.longitude.toFixed(3)}`;
}

export function buildForecastUrl(location: WeatherLocation): string {
  const params = [
    `latitude=${location.latitude}`,
    `longitude=${location.longitude}`,
    'current=temperature_2m,apparent_temperature,weather_code,is_day',
    'daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    'timezone=auto',
    'forecast_days=1',
  ];
  return `${FORECAST_URL}?${params.join('&')}`;
}

export function buildGeocodeUrl(query: string): string {
  return `${GEOCODING_URL}?name=${encodeURIComponent(query.trim())}&count=8&language=en&format=json`;
}

function num(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function firstNum(value: unknown): number | null {
  return Array.isArray(value) ? num(value[0]) : null;
}

export function parseForecast(json: unknown): Weather {
  const data = json as {
    current?: Record<string, unknown>;
    daily?: Record<string, unknown>;
  };
  const current = data?.current;
  const temperature = num(current?.temperature_2m);
  const code = num(current?.weather_code);
  if (!current || temperature === null || code === null) {
    throw new Error('Unexpected weather response');
  }
  return {
    temperature,
    feelsLike: num(current.apparent_temperature),
    code,
    isDay: current.is_day !== 0,
    high: firstNum(data.daily?.temperature_2m_max),
    low: firstNum(data.daily?.temperature_2m_min),
    rainChance: firstNum(data.daily?.precipitation_probability_max),
    observedAt: typeof current.time === 'string' ? current.time : '',
  };
}

export function parsePlaces(json: unknown): Place[] {
  const results = (json as { results?: unknown[] })?.results;
  if (!Array.isArray(results)) return [];
  return results.flatMap((item) => {
    const place = item as Record<string, unknown>;
    const latitude = num(place.latitude);
    const longitude = num(place.longitude);
    const name = typeof place.name === 'string' ? place.name : '';
    if (latitude === null || longitude === null || !name) return [];
    const admin1 = typeof place.admin1 === 'string' ? place.admin1 : '';
    const country =
      typeof place.country === 'string'
        ? place.country
        : typeof place.country_code === 'string'
          ? place.country_code
          : '';
    const region = admin1 && admin1 !== name ? admin1 : '';
    return [
      {
        id: num(place.id) ?? Math.round(latitude * 1000 + longitude),
        name: region ? `${name}, ${region}` : name,
        detail: [region, country].filter(Boolean).join(', '),
        latitude,
        longitude,
      },
    ];
  });
}

export function weatherSummary(weather: Weather): string {
  const parts = [];
  if (weather.high !== null && weather.low !== null) {
    parts.push(`H ${formatTemp(weather.high)} L ${formatTemp(weather.low)}`);
  }
  if (weather.rainChance !== null) parts.push(`Rain ${Math.round(weather.rainChance)}%`);
  return parts.join(' · ');
}

export function isStale(fetchedAt: number | null, now: number, maxAge = WEATHER_MAX_AGE): boolean {
  return fetchedAt === null || now - fetchedAt > maxAge;
}
