export type PaletteMode = 'light' | 'dark';

export type LightPaletteId = 'pastelPink' | 'lightPink';
export type DarkPaletteId = 'cranberry' | 'darkPink' | 'maroon' | 'wine';
export type PaletteId = LightPaletteId | DarkPaletteId;

export type PaletteColors = {
  background: string;
  surface: string;
  surfaceMuted: string;
  border: string;
  primary: string;
  primaryPressed: string;
  primaryLight: string;
  gradientStart: string;
  gradientEnd: string;
  accent: string;
  textPrimary: string;
  textSecondary: string;
  textOnPrimary: string;
  textOnGradient: string;
};

export type Palette = {
  id: PaletteId;
  name: string;
  mode: PaletteMode;
  colors: PaletteColors;
};

export const PALETTES: Record<PaletteId, Palette> = {
  pastelPink: {
    id: 'pastelPink',
    name: 'Pastel Pink',
    mode: 'light',
    colors: {
      background: '#FFF4F7',
      surface: '#FFFFFF',
      surfaceMuted: '#FCE6EE',
      border: '#F6D3E0',
      primary: '#B03A68',
      primaryPressed: '#8E2B52',
      primaryLight: '#FBE1EB',
      gradientStart: '#F9C5D8',
      gradientEnd: '#F2A0BF',
      accent: '#E46A97',
      textPrimary: '#3A1A28',
      textSecondary: '#7A5064',
      textOnPrimary: '#FFFFFF',
      textOnGradient: '#3A1A28',
    },
  },
  lightPink: {
    id: 'lightPink',
    name: 'Light Pink',
    mode: 'light',
    colors: {
      background: '#FFF9FB',
      surface: '#FFFFFF',
      surfaceMuted: '#FDEEF2',
      border: '#F7DCE5',
      primary: '#A8476A',
      primaryPressed: '#873753',
      primaryLight: '#FDE8EF',
      gradientStart: '#FFE1EA',
      gradientEnd: '#FBC8D7',
      accent: '#EC8FAE',
      textPrimary: '#3B2029',
      textSecondary: '#7C5866',
      textOnPrimary: '#FFFFFF',
      textOnGradient: '#3B2029',
    },
  },
  cranberry: {
    id: 'cranberry',
    name: 'Cranberry',
    mode: 'dark',
    colors: {
      background: '#1C0A0F',
      surface: '#2A1118',
      surfaceMuted: '#381821',
      border: '#4B2430',
      primary: '#E8667F',
      primaryPressed: '#D44D68',
      primaryLight: '#3F1823',
      gradientStart: '#9E1B34',
      gradientEnd: '#650F22',
      accent: '#FF8FA3',
      textPrimary: '#FBEAEE',
      textSecondary: '#CFA6B1',
      textOnPrimary: '#1C0A0F',
      textOnGradient: '#FFFFFF',
    },
  },
  darkPink: {
    id: 'darkPink',
    name: 'Dark Pink',
    mode: 'dark',
    colors: {
      background: '#1D0A15',
      surface: '#2B1120',
      surfaceMuted: '#39182B',
      border: '#4C2439',
      primary: '#F06FA8',
      primaryPressed: '#DB5692',
      primaryLight: '#41162D',
      gradientStart: '#A02560',
      gradientEnd: '#661440',
      accent: '#FF9CC6',
      textPrimary: '#FCEBF3',
      textSecondary: '#D2A8BD',
      textOnPrimary: '#1D0A15',
      textOnGradient: '#FFFFFF',
    },
  },
  maroon: {
    id: 'maroon',
    name: 'Maroon',
    mode: 'dark',
    colors: {
      background: '#190A0B',
      surface: '#261113',
      surfaceMuted: '#33181B',
      border: '#462326',
      primary: '#E27D86',
      primaryPressed: '#CC6670',
      primaryLight: '#3A171B',
      gradientStart: '#800020',
      gradientEnd: '#4A0012',
      accent: '#F2A0A7',
      textPrimary: '#FAEBEC',
      textSecondary: '#CDA8AC',
      textOnPrimary: '#190A0B',
      textOnGradient: '#FFFFFF',
    },
  },
  wine: {
    id: 'wine',
    name: 'Wine',
    mode: 'dark',
    colors: {
      background: '#1B0A11',
      surface: '#28111A',
      surfaceMuted: '#351824',
      border: '#482433',
      primary: '#D9809A',
      primaryPressed: '#C36883',
      primaryLight: '#3B1726',
      gradientStart: '#7B2D3F',
      gradientEnd: '#4A1A27',
      accent: '#EBA3B6',
      textPrimary: '#FAEBF0',
      textSecondary: '#CCA7B4',
      textOnPrimary: '#1B0A11',
      textOnGradient: '#FFFFFF',
    },
  },
};

export const LIGHT_PALETTE_IDS: LightPaletteId[] = ['pastelPink', 'lightPink'];
export const DARK_PALETTE_IDS: DarkPaletteId[] = ['cranberry', 'darkPink', 'maroon', 'wine'];

export const DEFAULT_LIGHT_PALETTE: LightPaletteId = 'pastelPink';
export const DEFAULT_DARK_PALETTE: DarkPaletteId = 'cranberry';
