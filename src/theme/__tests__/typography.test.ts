import {
  buildTypography,
  MAX_FACTOR,
  MIN_FACTOR,
  MIN_FONT_SIZE,
  scaleFactor,
  scaleFont,
} from '../typography';

describe('scaleFactor', () => {
  it('is 1 at the 390 px base width', () => {
    expect(scaleFactor(390)).toBe(1);
  });

  it('clamps small phones to the minimum factor', () => {
    expect(scaleFactor(320)).toBe(MIN_FACTOR);
  });

  it('clamps large phones and desktop browsers to the maximum factor', () => {
    expect(scaleFactor(430)).toBe(MAX_FACTOR);
    expect(scaleFactor(1920)).toBe(MAX_FACTOR);
  });
});

describe('scaleFont', () => {
  it('rounds to the nearest half pixel', () => {
    expect(scaleFont(14, 1.05)).toBe(14.5);
  });

  it('never goes below the minimum size', () => {
    expect(scaleFont(11, 0.95)).toBe(MIN_FONT_SIZE);
  });
});

describe('buildTypography', () => {
  it('keeps body text compact on every screen size', () => {
    expect(buildTypography(320).body.style.fontSize).toBe(13.5);
    expect(buildTypography(390).body.style.fontSize).toBe(14);
    expect(buildTypography(430).body.style.fontSize).toBe(14.5);
    expect(buildTypography(1440).body.style.fontSize).toBe(14.5);
  });

  it('uses Noto Serif Display for titles and Noto Serif for body text', () => {
    const t = buildTypography(390);
    expect(t.h1.style.fontFamily).toBe('NotoSerifDisplay_700Bold');
    expect(t.body.style.fontFamily).toBe('NotoSerif_400Regular');
  });

  it('caps system font scaling, tighter for headings than body', () => {
    const t = buildTypography(390);
    expect(t.body.maxFontSizeMultiplier).toBe(1.3);
    expect(t.h1.maxFontSizeMultiplier).toBe(1.15);
  });

  it('sets line height in whole pixels', () => {
    const t = buildTypography(390);
    expect(t.body.style.lineHeight).toBe(20);
    expect(Number.isInteger(t.h2.style.lineHeight)).toBe(true);
  });
});
