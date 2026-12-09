import * as SystemUI from 'expo-system-ui';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { ImageStyle, TextStyle, ViewStyle } from 'react-native';
import type { Db } from '../db/db';
import { getSetting, setSetting } from '../db/settings';
import { colorsFor, darkColors, parseThemeMode, resolveScheme, type Colors, type Scheme, type ThemeMode } from './theme';
import { useSystemScheme } from './useSystemScheme';

export const THEME_MODE_KEY = 'theme_mode';

export interface ThemeValue {
  /** What the user chose: light, dark or system. */
  mode: ThemeMode;
  /** The theme being drawn right now. */
  scheme: Scheme;
  colors: Colors;
  setMode: (mode: ThemeMode) => Promise<void>;
  /** False until the saved choice has been read, so the splash screen can wait for it. */
  loaded: boolean;
}

// Without a provider (small component tests) the app draws in the dark theme.
const FALLBACK: ThemeValue = { mode: 'dark', scheme: 'dark', colors: darkColors, setMode: async () => {}, loaded: true };
const Ctx = createContext<ThemeValue>(FALLBACK);

/**
 * Holds the chosen theme mode (saved in the settings table) and the colours it resolves to. `db` is null while
 * the database is still opening; the mode is then "system" until the saved choice arrives.
 */
export function ThemeProvider({ db, children }: { db: Db | null; children: ReactNode }) {
  const system = useSystemScheme();
  const [mode, setModeState] = useState<ThemeMode>('system');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!db) return;
    let cancelled = false;
    getSetting(db, THEME_MODE_KEY)
      .catch(() => null)
      .then((raw) => {
        if (cancelled) return;
        setModeState(parseThemeMode(raw));
        setLoaded(true);
      }).catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [db]);

  const scheme = resolveScheme(mode, system);
  const colors = colorsFor(scheme);

  // The area behind the app (shown while screens change and in the status and navigation areas) follows the theme.
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.bg).catch(() => undefined);
  }, [colors.bg]);

  const setMode = useCallback(
    async (next: ThemeMode) => {
      setModeState(next);
      if (db) await setSetting(db, THEME_MODE_KEY, next);
    },
    [db],
  );

  const value = useMemo<ThemeValue>(() => ({ mode, scheme, colors, setMode, loaded }), [mode, scheme, colors, setMode, loaded]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useTheme(): ThemeValue {
  return useContext(Ctx);
}

type Style = ViewStyle | TextStyle | ImageStyle;

/**
 * Build a screen's styles from the colours of the active theme. The styles are built once per theme and reused,
 * so switching themes re-draws the screen without rebuilding on every render.
 */
export function makeStyles<T extends { [key: string]: Style }>(factory: (colors: Colors) => T): () => T {
  const cache = new Map<Scheme, T>();
  return function useStyles(): T {
    const { scheme, colors } = useTheme();
    let styles = cache.get(scheme);
    if (!styles) {
      styles = factory(colors);
      cache.set(scheme, styles);
    }
    return styles;
  };
}
