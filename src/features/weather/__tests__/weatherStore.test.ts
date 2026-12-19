import { DEFAULT_LOCATION } from '@/store/settingsStore';
import { useWeatherStore } from '@/store/weatherStore';

const reply = (body: unknown, ok = true, status = 200) =>
  Promise.resolve({ ok, status, json: () => Promise.resolve(body) } as Response);

const forecast = {
  current: { time: 't', temperature_2m: 29, weather_code: 2, is_day: 1 },
  daily: { temperature_2m_max: [32], temperature_2m_min: [25] },
};

describe('weather store', () => {
  beforeEach(() => useWeatherStore.getState().clearWeather());

  it('loads and caches the weather for a location', async () => {
    const fetchMock = jest.fn(() => reply(forecast));
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    await useWeatherStore.getState().refresh(DEFAULT_LOCATION);
    const { cache, status } = useWeatherStore.getState();
    expect(status).toBe('idle');
    expect(cache?.weather.temperature).toBe(29);
    expect(cache?.key).toBe('3.139,101.687');

    await useWeatherStore.getState().refresh(DEFAULT_LOCATION);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await useWeatherStore.getState().refresh(DEFAULT_LOCATION, true);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('keeps the last weather and reports offline when the network fails', async () => {
    globalThis.fetch = jest.fn(() => reply(forecast)) as unknown as typeof fetch;
    await useWeatherStore.getState().refresh(DEFAULT_LOCATION);

    globalThis.fetch = jest.fn(() =>
      Promise.reject(new TypeError('Network request failed')),
    ) as unknown as typeof fetch;
    await useWeatherStore.getState().refresh(DEFAULT_LOCATION, true);
    expect(useWeatherStore.getState().status).toBe('offline');
    expect(useWeatherStore.getState().cache?.weather.temperature).toBe(29);
  });

  it('reports an error for a bad response', async () => {
    globalThis.fetch = jest.fn(() => reply({ error: true }, false, 400)) as unknown as typeof fetch;
    await useWeatherStore.getState().refresh(DEFAULT_LOCATION);
    expect(useWeatherStore.getState().status).toBe('error');
    expect(useWeatherStore.getState().cache).toBeNull();
  });
});
