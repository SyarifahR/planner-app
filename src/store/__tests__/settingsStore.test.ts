import { act } from '@testing-library/react-native';

import { DEFAULT_SETTINGS, useSettingsStore } from '../settingsStore';

describe('settingsStore', () => {
  beforeEach(() => {
    act(() => useSettingsStore.getState().resetSettings());
  });

  it('starts with System mode, Pastel Pink and Cranberry', () => {
    const state = useSettingsStore.getState();
    expect(state.themeMode).toBe('system');
    expect(state.lightPaletteId).toBe('pastelPink');
    expect(state.darkPaletteId).toBe('cranberry');
    expect(state.location.name).toBe('Kuala Lumpur');
  });

  it('updates mode and palettes', () => {
    act(() => {
      useSettingsStore.getState().setThemeMode('dark');
      useSettingsStore.getState().setLightPalette('lightPink');
      useSettingsStore.getState().setDarkPalette('wine');
    });
    const state = useSettingsStore.getState();
    expect(state.themeMode).toBe('dark');
    expect(state.lightPaletteId).toBe('lightPink');
    expect(state.darkPaletteId).toBe('wine');
  });

  it('resets to defaults', () => {
    act(() => {
      useSettingsStore.getState().setDarkPalette('maroon');
      useSettingsStore.getState().resetSettings();
    });
    expect(useSettingsStore.getState().darkPaletteId).toBe(DEFAULT_SETTINGS.darkPaletteId);
  });
});
