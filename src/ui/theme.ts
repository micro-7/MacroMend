/** Spacing, radii and type scale shared by every screen. */
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { card: 16, hero: 24, input: 12, pill: 999 } as const;

export type ThemeMode = 'light' | 'dark' | 'system';
export type Scheme = 'light' | 'dark';

/** The colours a theme must define. Both themes use exactly these names. */
export interface Colors {
  bg: string;
  card: string;
  cardHigh: string;
  border: string;
  text: string;
  muted: string;
  /** Solid teal: hero card base and filled shapes. */
  brand: string;
  /** Teal for text, links and icons on the background. */
  brandBright: string;
  /** Start and end of the teal-to-green gradient (main buttons, hero card, rings, active tab). */
  gradientFrom: string;
  gradientTo: string;
  /** The highlight colour: emphasis words and accents. */
  accent: string;
  /** Third ring colour. */
  info: string;
  warning: string;
  danger: string;
  /** Text and icons on `brand` and on the gradient. */
  onBrand: string;
}

export const lightColors: Colors = {
  bg: '#EEF7F3',
  card: '#FFFFFF',
  cardHigh: '#E3F0EB',
  border: '#D3E4DD',
  text: '#0D2229',
  muted: '#4A646C',
  brand: '#0F766E',
  brandBright: '#0B6B63',
  gradientFrom: '#0B7F74',
  gradientTo: '#15803D',
  accent: '#0B8A7E',
  info: '#1D4ED8',
  warning: '#A04A06',
  danger: '#B91C1C',
  onBrand: '#FFFFFF',
};

export const darkColors: Colors = {
  bg: '#07131A',
  card: '#10222B',
  cardHigh: '#18303B',
  border: '#23404C',
  text: '#EAF4F1',
  muted: '#9DB4BB',
  brand: '#0F766E',
  brandBright: '#5EEAD4',
  gradientFrom: '#0B7F74',
  gradientTo: '#15803D',
  accent: '#34D3B0',
  info: '#8FB8FF',
  warning: '#F0A64A',
  danger: '#FF8A8A',
  onBrand: '#FFFFFF',
};

/** Status bar icons: light icons on the dark theme, dark icons on the light theme. */
export const statusBarStyleFor = (scheme: Scheme): 'light' | 'dark' => (scheme === 'dark' ? 'light' : 'dark');

export const colorsFor = (scheme: Scheme): Colors => (scheme === 'dark' ? darkColors : lightColors);

/** An unknown or missing stored value means "follow the phone". */
export function parseThemeMode(raw: string | null | undefined): ThemeMode {
  return raw === 'light' || raw === 'dark' || raw === 'system' ? raw : 'system';
}

/** The theme to draw: the chosen one, or the phone's when the mode is "system" (light if the phone does not say). */
export function resolveScheme(mode: ThemeMode, system: Scheme | null | undefined): Scheme {
  return mode === 'system' ? (system === 'dark' ? 'dark' : 'light') : mode;
}

/** Font families. Loaded in the root layout; the system font is used until they are ready. */
export const fonts = {
  /** Bold modern sans for titles and hero headlines. */
  display: 'PlusJakartaSans_800ExtraBold',
  /** Section headings. */
  displayBold: 'PlusJakartaSans_700Bold',
  body: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
} as const;

export const type = {
  hero: { fontFamily: fonts.display, fontSize: 32, lineHeight: 36 },
  title: { fontFamily: fonts.display, fontSize: 30, lineHeight: 34 },
  heading: { fontFamily: fonts.semibold, fontSize: 18 },
  body: { fontFamily: fonts.body, fontSize: 16 },
  small: { fontFamily: fonts.body, fontSize: 13 },
  number: { fontFamily: fonts.bold, fontSize: 26, fontVariant: ['tabular-nums'] as const },
} as const;

/**
 * TEMPORARY: the old fixed colours, so screens that are not converted to `useTheme()` yet keep compiling (dark
 * only). The last group of this change removes it.
 */
export const palette = { ...darkColors, coral: darkColors.accent };
