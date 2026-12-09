import { darkColors, lightColors, parseThemeMode, resolveScheme, colorsFor, statusBarStyleFor, type Colors } from '../theme';

function luminance(hex: string): number {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// [foreground, background, minimum ratio]: 4.5 for text, 3 for large headings and icons.
const PAIRS: [keyof Colors, keyof Colors, number][] = [
  ['text', 'bg', 4.5], ['text', 'card', 4.5], ['text', 'cardHigh', 4.5],
  ['muted', 'bg', 4.5], ['muted', 'card', 4.5], ['muted', 'cardHigh', 4.5],
  ['brandBright', 'bg', 4.5], ['brandBright', 'card', 4.5], ['brandBright', 'cardHigh', 4.5],
  ['info', 'bg', 4.5], ['info', 'card', 4.5],
  ['warning', 'bg', 4.5], ['warning', 'card', 4.5],
  ['danger', 'bg', 4.5], ['danger', 'card', 4.5],
  ['onBrand', 'brand', 4.5], ['onBrand', 'gradientFrom', 4.5], ['onBrand', 'gradientTo', 4.5],
  ['accent', 'bg', 3], ['accent', 'card', 3],
];

describe.each([
  ['light', lightColors],
  ['dark', darkColors],
] as const)('%s colours contrast', (_name, colors) => {
  it.each(PAIRS)('%s on %s is at least %s:1', (fg, bg, min) => {
    expect(contrast(colors[fg], colors[bg])).toBeGreaterThanOrEqual(min);
  });
});

describe('themes', () => {
  it('define exactly the same colour names, as valid hex colours', () => {
    expect(Object.keys(lightColors).sort()).toEqual(Object.keys(darkColors).sort());
    for (const t of [lightColors, darkColors]) for (const v of Object.values(t)) expect(v).toMatch(/^#[0-9A-F]{6}$/i);
  });

  it('light is brighter than dark in the background', () => {
    expect(luminance(lightColors.bg)).toBeGreaterThan(luminance(darkColors.bg));
    expect(colorsFor('light')).toBe(lightColors);
    expect(colorsFor('dark')).toBe(darkColors);
  });
});

describe('status bar', () => {
  it('uses light icons on the dark theme and dark icons on the light theme', () => {
    expect(statusBarStyleFor('dark')).toBe('light');
    expect(statusBarStyleFor('light')).toBe('dark');
  });
});

describe('theme mode', () => {
  it.each([['light', 'light'], ['dark', 'dark'], ['system', 'system'], [null, 'system'], [undefined, 'system'], ['', 'system'], ['blue', 'system']] as const)(
    'stored value %s reads as %s',
    (raw, mode) => {
      expect(parseThemeMode(raw)).toBe(mode);
    },
  );

  it('uses the chosen theme, or the phone\'s when the mode is system', () => {
    expect(resolveScheme('light', 'dark')).toBe('light');
    expect(resolveScheme('dark', 'light')).toBe('dark');
    expect(resolveScheme('system', 'dark')).toBe('dark');
    expect(resolveScheme('system', 'light')).toBe('light');
    expect(resolveScheme('system', null)).toBe('light');
  });
});
