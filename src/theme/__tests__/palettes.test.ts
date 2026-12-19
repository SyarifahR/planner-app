import { contrastRatio } from '@/lib/contrast';

import { buildColors, resolvePalette } from '../colors';
import { DARK_PALETTE_IDS, LIGHT_PALETTE_IDS, PALETTES, PaletteId } from '../palettes';

const AA = 4.5;

const allIds = Object.keys(PALETTES) as PaletteId[];

describe('palettes', () => {
  it('has two light and four dark palettes with matching modes', () => {
    expect(LIGHT_PALETTE_IDS).toHaveLength(2);
    expect(DARK_PALETTE_IDS).toHaveLength(4);
    LIGHT_PALETTE_IDS.forEach((id) => expect(PALETTES[id].mode).toBe('light'));
    DARK_PALETTE_IDS.forEach((id) => expect(PALETTES[id].mode).toBe('dark'));
  });

  it.each(allIds)('%s text pairs pass WCAG AA', (id) => {
    const c = buildColors(PALETTES[id]);
    const pairs: [string, string, string][] = [
      ['textPrimary on background', c.textPrimary, c.background],
      ['textPrimary on surface', c.textPrimary, c.surface],
      ['textSecondary on background', c.textSecondary, c.background],
      ['textSecondary on surfaceMuted', c.textSecondary, c.surfaceMuted],
      ['textOnPrimary on primary', c.textOnPrimary, c.primary],
      ['primary on surface', c.primary, c.surface],
      ['primary on primaryLight', c.primary, c.primaryLight],
      ['textOnGradient on gradientStart', c.textOnGradient, c.gradientStart],
      ['textOnGradient on gradientEnd', c.textOnGradient, c.gradientEnd],
      ['textOnAccent on accent', c.textOnAccent, c.accent],
      ['error on surface', c.error, c.surface],
      ['success on surface', c.success, c.surface],
    ];
    pairs.forEach(([label, fg, bg]) => {
      expect({ label, ratio: contrastRatio(fg, bg) >= AA }).toEqual({ label, ratio: true });
    });
  });
});

describe('resolvePalette', () => {
  it('uses the light palette in light mode', () => {
    expect(resolvePalette('light', 'dark', 'lightPink', 'wine').id).toBe('lightPink');
  });

  it('uses the dark palette in dark mode', () => {
    expect(resolvePalette('dark', 'light', 'lightPink', 'wine').id).toBe('wine');
  });

  it('follows the device in system mode', () => {
    expect(resolvePalette('system', 'dark', 'pastelPink', 'maroon').id).toBe('maroon');
    expect(resolvePalette('system', 'light', 'pastelPink', 'maroon').id).toBe('pastelPink');
  });

  it('falls back to the light palette when the device scheme is unknown', () => {
    expect(resolvePalette('system', null, 'pastelPink', 'maroon').id).toBe('pastelPink');
  });
});
