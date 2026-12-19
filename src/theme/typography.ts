import { layout } from './spacing';

export const fontFamilies = {
  regular: 'NotoSerif_400Regular',
  medium: 'NotoSerif_500Medium',
  semiBold: 'NotoSerif_600SemiBold',
  bold: 'NotoSerif_700Bold',
  displayBold: 'NotoSerifDisplay_700Bold',
} as const;

export type TypeVariant =
  | 'display'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'body'
  | 'bodySmall'
  | 'label'
  | 'caption'
  | 'button';

type BaseStyle = {
  size: number;
  ratio: number;
  family: string;
  maxScale: number;
};

export const BASE_TYPE_SCALE: Record<TypeVariant, BaseStyle> = {
  display: { size: 26, ratio: 1.2, family: fontFamilies.displayBold, maxScale: 1.15 },
  h1: { size: 20, ratio: 1.25, family: fontFamilies.displayBold, maxScale: 1.15 },
  h2: { size: 17, ratio: 1.3, family: fontFamilies.semiBold, maxScale: 1.15 },
  h3: { size: 15, ratio: 1.3, family: fontFamilies.semiBold, maxScale: 1.15 },
  body: { size: 14, ratio: 1.45, family: fontFamilies.regular, maxScale: 1.3 },
  bodySmall: { size: 13, ratio: 1.4, family: fontFamilies.regular, maxScale: 1.3 },
  label: { size: 13, ratio: 1.3, family: fontFamilies.medium, maxScale: 1.3 },
  caption: { size: 11, ratio: 1.3, family: fontFamilies.medium, maxScale: 1.15 },
  button: { size: 14, ratio: 1.2, family: fontFamilies.semiBold, maxScale: 1.15 },
};

export const BASE_WIDTH = 390;
export const MIN_FACTOR = 0.95;
export const MAX_FACTOR = 1.05;
export const MIN_FONT_SIZE = 11;

export type TypeStyle = {
  style: {
    fontFamily: string;
    fontSize: number;
    lineHeight: number;
  };
  maxFontSizeMultiplier: number;
};

export type Typography = Record<TypeVariant, TypeStyle>;

export function scaleFactor(width: number): number {
  const contentWidth = Math.min(width, layout.maxContentWidth);
  return Math.min(MAX_FACTOR, Math.max(MIN_FACTOR, contentWidth / BASE_WIDTH));
}

export function scaleFont(size: number, factor: number): number {
  return Math.max(MIN_FONT_SIZE, Math.round(size * factor * 2) / 2);
}

export function buildTypography(width: number): Typography {
  const factor = scaleFactor(width);
  const entries = (Object.keys(BASE_TYPE_SCALE) as TypeVariant[]).map((variant) => {
    const base = BASE_TYPE_SCALE[variant];
    const fontSize = scaleFont(base.size, factor);
    const value: TypeStyle = {
      style: {
        fontFamily: base.family,
        fontSize,
        lineHeight: Math.round(fontSize * base.ratio),
      },
      maxFontSizeMultiplier: base.maxScale,
    };
    return [variant, value] as const;
  });
  return Object.fromEntries(entries) as Typography;
}
