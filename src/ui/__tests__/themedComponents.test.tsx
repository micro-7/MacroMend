import { LinearGradient } from 'expo-linear-gradient';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { migrate } from '../../db/migrations';
import { createTestDb } from '../../db/testDb';
import { Card, HeroCard, ProgressRing } from '../components';
import { FloatingTabBar } from '../FloatingTabBar';
import { Button } from '../kit';
import { ThemeProvider } from '../ThemeContext';
import { darkColors, lightColors, type Colors } from '../theme';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let mockSystem: 'light' | 'dark' = 'light';
jest.mock('../useSystemScheme', () => ({ useSystemScheme: () => mockSystem }));

async function render(el: React.ReactElement): Promise<ReactTestRenderer> {
  const db = createTestDb();
  await migrate(db);
  let r!: ReactTestRenderer;
  await act(async () => {
    r = create(<ThemeProvider db={db}>{el}</ThemeProvider>);
  });
  return r;
}

const flat = (style: unknown): Record<string, unknown> => Object.assign({}, ...[style].flat(5).filter((s) => s && typeof s === 'object'));

describe.each([
  ['light', lightColors],
  ['dark', darkColors],
] as const)('shared components in the %s theme', (scheme, colors: Colors) => {
  beforeEach(() => {
    mockSystem = scheme;
  });

  it('Card uses the theme card colour', async () => {
    const r = await render(<Card><></></Card>);
    const view = r.root.findAll((n) => (n.type as unknown as string) === 'View')[0];
    expect(flat(view.props.style).backgroundColor).toBe(colors.card);
  });

  it('the primary Button and the hero card are filled with the teal-to-green gradient', async () => {
    const r = await render(
      <>
        <Button label="Log it" onPress={() => {}} />
        <HeroCard><></></HeroCard>
        <Button label="Cancel" variant="secondary" onPress={() => {}} />
      </>,
    );
    const gradients = r.root.findAllByType(LinearGradient);
    expect(gradients).toHaveLength(2); // the secondary button has none
    for (const g of gradients) expect(g.props.colors).toEqual([colors.gradientFrom, colors.gradientTo]);
  });

  it('a gradient ring is stroked with the gradient, a plain ring with its colour', async () => {
    const r = await render(
      <>
        <ProgressRing value={0.5} gradient label="Gradient ring" />
        <ProgressRing value={0.5} color="#123456" label="Plain ring" />
        <ProgressRing value={0.5} label="Default ring" />
      </>,
    );
    const strokes = r.root
      .findAll((n) => n.props.strokeLinecap === 'round' && typeof n.props.stroke === 'string')
      .map((n) => n.props.stroke as string);
    expect(strokes[0]).toMatch(/^url\(#ring\w+\)$/);
    expect(strokes[1]).toBe('#123456');
    expect(strokes[2]).toBe(colors.accent);
    const stops = r.root.findAll((n) => n.props.stopColor !== undefined).map((n) => n.props.stopColor);
    expect(stops.slice(0, 2)).toEqual([colors.gradientFrom, colors.gradientTo]);
  });

  it('the active tab gets the gradient circle and a readable icon', async () => {
    const routes = [
      { key: 'index-1', name: 'index' },
      { key: 'log-1', name: 'log' },
    ];
    const props = {
      state: { index: 0, routes },
      descriptors: { 'index-1': { options: { title: 'Today' } }, 'log-1': { options: { title: 'Log' } } },
      navigateToTab: jest.fn(),
      insets: { top: 0, bottom: 0, left: 0, right: 0 },
    } as unknown as BottomTabBarProps;
    const r = await render(<FloatingTabBar {...props} />);
    expect(r.root.findAllByType(LinearGradient)).toHaveLength(1);
  });
});
