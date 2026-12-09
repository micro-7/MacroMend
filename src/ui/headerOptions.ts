import { useMemo } from 'react';
import { useTheme } from './ThemeContext';
import { fonts } from './theme';

/** Header look shared by every stack, in the active theme: themed bar, themed title, teal back arrow, no shadow. */
export function useHeaderOptions() {
  const { colors } = useTheme();
  return useMemo(
    () =>
      ({
        headerTintColor: colors.brandBright,
        headerStyle: { backgroundColor: colors.bg },
        headerTitleStyle: { color: colors.text, fontFamily: fonts.displayBold },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.bg },
      }) as const,
    [colors],
  );
}
