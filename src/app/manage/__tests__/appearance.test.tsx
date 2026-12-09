import { useEffect } from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { getSetting } from '@/db/settings';
import { migrate } from '@/db/migrations';
import { memoryKeyStore } from '@/ai/keyStore';
import { createTestDb } from '@/db/testDb';
import { wipeAllData } from '@/db/wipe';
import { THEME_MODE_KEY, ThemeProvider, useTheme, type ThemeValue } from '@/ui/ThemeContext';
import { darkColors, lightColors } from '@/ui/theme';
import AppearanceScreen from '../appearance';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let mockSystem: 'light' | 'dark' = 'dark';
jest.mock('@/ui/useSystemScheme', () => ({ useSystemScheme: () => mockSystem }));
jest.mock('react-native-safe-area-context', () => ({ SafeAreaView: ({ children }: { children: unknown }) => children }));

const seen: { current: ThemeValue | null } = { current: null };
function Probe() {
  const theme = useTheme();
  useEffect(() => {
    seen.current = theme;
  });
  return null;
}

async function mount() {
  const db = createTestDb();
  await migrate(db);
  let r!: ReactTestRenderer;
  await act(async () => {
    r = create(
      <ThemeProvider db={db}>
        <Probe />
        <AppearanceScreen />
      </ThemeProvider>,
    );
  });
  return { r, db };
}

const option = (r: ReactTestRenderer, label: string) =>
  r.root.findAll(
    (n) =>
      n.props.accessibilityRole === 'radio' &&
      typeof n.type !== 'string' &&
      n.findAll((x) => (x.type as unknown as string) === 'Text').some((x) => [x.props.children].flat().join('') === label),
  )[0];

describe('Appearance screen', () => {
  beforeEach(() => {
    mockSystem = 'dark';
    seen.current = null;
  });

  it('offers Light, Dark and System, with System selected at first', async () => {
    const { r } = await mount();
    expect(['System', 'Light', 'Dark'].map((l) => option(r, l).props.accessibilityState.selected)).toEqual([true, false, false]);
  });

  it('choosing Light changes the theme at once, even though the phone is dark, and saves it', async () => {
    const { r, db } = await mount();
    expect(seen.current!.colors).toBe(darkColors);
    await act(async () => option(r, 'Light').props.onPress());
    expect(seen.current!.colors).toBe(lightColors);
    expect(option(r, 'Light').props.accessibilityState.selected).toBe(true);
    expect(await getSetting(db, THEME_MODE_KEY)).toBe('light');
  });

  it('choosing System again follows the phone', async () => {
    const { r, db } = await mount();
    await act(async () => option(r, 'Light').props.onPress());
    await act(async () => option(r, 'System').props.onPress());
    expect(seen.current!.colors).toBe(darkColors);
    expect(await getSetting(db, THEME_MODE_KEY)).toBe('system');
  });

  it('"Delete all my data" removes the saved choice, so the app is back on System', async () => {
    const { r, db } = await mount();
    await act(async () => option(r, 'Dark').props.onPress());
    expect(await getSetting(db, THEME_MODE_KEY)).toBe('dark');
    await wipeAllData(db, { keys: memoryKeyStore(), deleteModel: async () => {} });
    expect(await getSetting(db, THEME_MODE_KEY)).toBeNull(); // a missing value reads as System
  });
});
