import { useColorScheme } from 'react-native';
import type { Scheme } from './theme';

/** The phone's own light or dark setting, updated live when the phone switches. A separate hook so tests can replace it. */
export function useSystemScheme(): Scheme | null {
  const s = useColorScheme();
  return s === 'dark' || s === 'light' ? s : null;
}
