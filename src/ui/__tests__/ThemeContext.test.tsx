import { useEffect } from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import * as SystemUI from 'expo-system-ui';
import { migrate } from '../../db/migrations';
import { getSetting, setSetting } from '../../db/settings';
import { createTestDb } from '../../db/testDb';
import { ThemeProvider, THEME_MODE_KEY, makeStyles, useTheme, type ThemeValue } from '../ThemeContext';
import { darkColors, lightColors } from '../theme';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let mockSystem: 'light' | 'dark' | null = 'light';
jest.mock('../useSystemScheme', () => ({ useSystemScheme: () => mockSystem }));

const seen: { current: ThemeValue | null } = { current: null };
function Probe() {
  const theme = useTheme();
  useEffect(() => {
    seen.current = theme;
  });
  return null;
}
const theme = () => seen.current!;

async function freshDb() {
  const db = createTestDb();
  await migrate(db);
  return db;
}

async function mount(db: ReturnType<typeof createTestDb> | null): Promise<ReactTestRenderer> {
  let r!: ReactTestRenderer;
  await act(async () => {
    r = create(
      <ThemeProvider db={db}>
        <Probe />
      </ThemeProvider>,
    );
  });
  return r;
}

beforeEach(() => {
  mockSystem = 'light';
  seen.current = null;
});

describe('ThemeProvider', () => {
  it('starts on system, which follows the phone: light', async () => {
    await mount(await freshDb());
    expect(theme()).toMatchObject({ mode: 'system', scheme: 'light', loaded: true });
    expect(theme().colors).toBe(lightColors);
  });

  it('system follows the phone when it is dark', async () => {
    mockSystem = 'dark';
    await mount(await freshDb());
    expect(theme().scheme).toBe('dark');
    expect(theme().colors).toBe(darkColors);
  });

  it('system follows the phone switching while the app is open', async () => {
    const db = await freshDb();
    const r = await mount(db);
    expect(theme().scheme).toBe('light');
    mockSystem = 'dark';
    await act(async () => {
      r.update(
        <ThemeProvider db={db}>
          <Probe />
        </ThemeProvider>,
      );
    });
    expect(theme().scheme).toBe('dark');
  });

  it('a chosen theme ignores the phone', async () => {
    mockSystem = 'dark';
    await mount(await freshDb());
    await act(async () => theme().setMode('light'));
    expect(theme()).toMatchObject({ mode: 'light', scheme: 'light' });
    mockSystem = 'light';
    await act(async () => theme().setMode('dark'));
    expect(theme()).toMatchObject({ mode: 'dark', scheme: 'dark' });
  });

  it('saves the choice and reads it back after a restart', async () => {
    const db = await freshDb();
    const first = await mount(db);
    await act(async () => theme().setMode('dark'));
    expect(await getSetting(db, THEME_MODE_KEY)).toBe('dark');
    await act(async () => first.unmount());
    mockSystem = 'light';
    await mount(db);
    expect(theme()).toMatchObject({ mode: 'dark', scheme: 'dark', loaded: true });
  });

  it('reads an unknown stored value as system', async () => {
    const db = await freshDb();
    await setSetting(db, THEME_MODE_KEY, 'purple');
    await mount(db);
    expect(theme().mode).toBe('system');
  });

  it('is not loaded until the database is there, and works on system until then', async () => {
    const r = await mount(null);
    expect(theme()).toMatchObject({ mode: 'system', loaded: false });
    const db = await freshDb();
    await setSetting(db, THEME_MODE_KEY, 'dark');
    await act(async () => {
      r.update(
        <ThemeProvider db={db}>
          <Probe />
        </ThemeProvider>,
      );
    });
    expect(theme()).toMatchObject({ mode: 'dark', loaded: true });
  });

  it('draws in the dark theme when there is no provider', () => {
    let r!: ReactTestRenderer;
    act(() => void (r = create(<Probe />)));
    expect(theme().scheme).toBe('dark');
    r.unmount();
  });
});

describe('system background', () => {
  it('follows the theme, so nothing flashes in the wrong colour', async () => {
    (SystemUI.setBackgroundColorAsync as jest.Mock).mockClear();
    mockSystem = 'light';
    await mount(await freshDb());
    expect(SystemUI.setBackgroundColorAsync).toHaveBeenLastCalledWith(lightColors.bg);
    await act(async () => theme().setMode('dark'));
    expect(SystemUI.setBackgroundColorAsync).toHaveBeenLastCalledWith(darkColors.bg);
  });
});

describe('makeStyles', () => {
  const useStyles = makeStyles((c) => ({ box: { backgroundColor: c.bg } }));
  let built = 0;
  const useCounted = makeStyles((c) => {
    built++;
    return { box: { backgroundColor: c.card } };
  });
  const bg: { current: unknown } = { current: null };
  function Box() {
    const background = useStyles().box.backgroundColor;
    useCounted();
    useEffect(() => {
      bg.current = background;
    });
    return null;
  }

  it('gives each theme its own colours and builds the styles once per theme', async () => {
    mockSystem = 'light';
    const db = await freshDb();
    const r = await mount(db);
    const render = async () =>
      act(async () => {
        r.update(
          <ThemeProvider db={db}>
            <Probe />
            <Box />
            <Box />
          </ThemeProvider>,
        );
      });
    await render();
    expect(bg.current).toBe(lightColors.bg);
    await act(async () => theme().setMode('dark'));
    await render();
    expect(bg.current).toBe(darkColors.bg);
    await render();
    expect(built).toBe(2); // once for light, once for dark, however many boxes or renders
  });
});
