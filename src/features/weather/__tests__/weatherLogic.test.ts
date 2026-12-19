import {
  buildForecastUrl,
  buildGeocodeUrl,
  describeWeather,
  formatTemp,
  isStale,
  locationKey,
  parseForecast,
  parsePlaces,
  weatherSummary,
} from '../weatherLogic';

const KL = { name: 'Kuala Lumpur', latitude: 3.139, longitude: 101.6869 };

const forecast = {
  current: {
    time: '2026-12-19T15:15',
    temperature_2m: 26.6,
    apparent_temperature: 33,
    weather_code: 55,
    is_day: 1,
  },
  daily: {
    temperature_2m_max: [30.8],
    temperature_2m_min: [25.4],
    precipitation_probability_max: [100],
  },
};

describe('weather codes', () => {
  it('maps WMO codes to a label and icon', () => {
    expect(describeWeather(0)).toEqual({ label: 'Clear', icon: 'wb-sunny' });
    expect(describeWeather(0, false)).toEqual({ label: 'Clear', icon: 'nightlight' });
    expect(describeWeather(3, false).icon).toBe('cloud');
    expect(describeWeather(55).label).toBe('Drizzle');
    expect(describeWeather(81).label).toBe('Showers');
    expect(describeWeather(95)).toEqual({ label: 'Thunderstorm', icon: 'thunderstorm' });
    expect(describeWeather(42)).toEqual({ label: 'Unknown', icon: 'cloud-queue' });
  });

  it('rounds temperatures', () => {
    expect(formatTemp(26.6)).toBe('27°');
    expect(formatTemp(-0.4)).toBe('0°');
    expect(formatTemp(-2.6)).toBe('-3°');
    expect(formatTemp(null)).toBe('–');
  });
});

describe('parseForecast', () => {
  it('reads current weather and today’s range', () => {
    const weather = parseForecast(forecast);
    expect(weather).toEqual({
      temperature: 26.6,
      feelsLike: 33,
      code: 55,
      isDay: true,
      high: 30.8,
      low: 25.4,
      rainChance: 100,
      observedAt: '2026-12-19T15:15',
    });
    expect(weatherSummary(weather)).toBe('H 31° L 25° · Rain 100%');
  });

  it('tolerates a missing daily block', () => {
    const weather = parseForecast({ current: { ...forecast.current, is_day: 0 } });
    expect(weather.isDay).toBe(false);
    expect(weather.high).toBeNull();
    expect(weatherSummary(weather)).toBe('');
  });

  it('rejects responses without a temperature or code', () => {
    expect(() => parseForecast({})).toThrow();
    expect(() => parseForecast({ current: { weather_code: 1 } })).toThrow();
    expect(() => parseForecast({ error: true, reason: 'bad' })).toThrow();
    expect(() => parseForecast(null)).toThrow();
  });
});

describe('places', () => {
  it('builds readable place names and skips broken results', () => {
    const places = parsePlaces({
      results: [
        {
          id: 1735106,
          name: 'George Town',
          latitude: 5.41123,
          longitude: 100.33543,
          country: 'Malaysia',
          admin1: 'Penang',
        },
        {
          id: 2,
          name: 'Singapore',
          latitude: 1.28,
          longitude: 103.85,
          country: 'Singapore',
          admin1: 'Singapore',
        },
        {
          id: 4,
          name: 'George Town',
          latitude: 19.29,
          longitude: -81.37,
          country_code: 'KY',
          admin1: 'George Town',
        },
        { id: 3, name: 'Broken' },
      ],
    });
    expect(places).toEqual([
      {
        id: 1735106,
        name: 'George Town, Penang',
        detail: 'Penang, Malaysia',
        latitude: 5.41123,
        longitude: 100.33543,
      },
      { id: 2, name: 'Singapore', detail: 'Singapore', latitude: 1.28, longitude: 103.85 },
      { id: 4, name: 'George Town', detail: 'KY', latitude: 19.29, longitude: -81.37 },
    ]);
    expect(parsePlaces({})).toEqual([]);
  });
});

describe('urls and caching', () => {
  it('builds the forecast and search URLs', () => {
    const url = buildForecastUrl(KL);
    expect(url).toContain(
      'https://api.open-meteo.com/v1/forecast?latitude=3.139&longitude=101.6869',
    );
    expect(url).toContain('current=temperature_2m,apparent_temperature,weather_code,is_day');
    expect(buildGeocodeUrl(' Kota Bharu ')).toContain('name=Kota%20Bharu&count=8');
  });

  it('keys locations and decides when the cache is stale', () => {
    expect(locationKey(KL)).toBe('3.139,101.687');
    expect(isStale(null, 1000)).toBe(true);
    expect(isStale(0, 29 * 60_000)).toBe(false);
    expect(isStale(0, 31 * 60_000)).toBe(true);
  });
});
