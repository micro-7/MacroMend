import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { ProgressBar, ProgressRing, clampFraction } from '../components';
import { Button } from '../kit';
import { Title, splitEmphasis } from '../Title';
import { darkColors, fonts } from '../theme';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function render(el: React.ReactElement): ReactTestRenderer {
  let r!: ReactTestRenderer;
  act(() => void (r = create(el)));
  return r;
}

describe('Title', () => {
  it('marks words between stars as emphasis and keeps the rest plain', () => {
    expect(splitEmphasis('Not sure *what* to *eat* next?')).toEqual([
      { text: 'Not sure ', emphasis: false },
      { text: 'what', emphasis: true },
      { text: ' to ', emphasis: false },
      { text: 'eat', emphasis: true },
      { text: ' next?', emphasis: false },
    ]);
  });

  it('leaves an unmatched star as plain text', () => {
    expect(splitEmphasis('5 * 3')).toEqual([{ text: '5 * 3', emphasis: false }]);
  });

  it('shows emphasis words in the highlight colour, the rest in the text colour, all in the bold display font, and reads aloud without stars', () => {
    const r = render(<Title>Fix *my* day</Title>);
    const header = r.root.findByProps({ accessibilityRole: 'header' });
    expect(header.props.accessibilityLabel).toBe('Fix my day');
    const pieces = r.root
      .findAll((n) => (n.type as unknown as string) === 'Text' && n.props.style?.fontFamily)
      .map((n) => ({ family: n.props.style.fontFamily, color: n.props.style.color }));
    expect(pieces.every((p) => p.family === fonts.display)).toBe(true);
    // The theme here is the default (dark) one, because no provider is mounted.
    expect(pieces.map((p) => p.color)).toEqual([darkColors.text, darkColors.accent, darkColors.text]);
  });

  it('lets the hero card choose its own colours', () => {
    const r = render(<Title color="#FFFFFF" emphasisColor="#CFFAEA">Eat *well*</Title>);
    const colors = r.root.findAll((n) => (n.type as unknown as string) === 'Text' && n.props.style?.fontFamily).map((n) => n.props.style.color);
    expect(colors).toEqual(['#FFFFFF', '#CFFAEA']);
  });
});

describe('ProgressRing and ProgressBar', () => {
  it.each([
    [0, 0],
    [0.5, 50],
    [1.4, 100],
    [-1, 0],
    [Number.NaN, 0],
  ])('value %s reads as %s%%', (value, percent) => {
    expect(clampFraction(value)).toBe(percent / 100);
    const ring = render(<ProgressRing value={value} label="Calories" />);
    expect(ring.root.findByProps({ accessibilityRole: 'progressbar' }).props.accessibilityValue).toEqual({ min: 0, max: 100, now: percent });
    const bar = render(<ProgressBar value={value} label="Download" />);
    expect(bar.root.findByProps({ accessibilityRole: 'progressbar' }).props.accessibilityValue.now).toBe(percent);
  });
});

describe('Button', () => {
  it('calls onPress, and does not when disabled', () => {
    const onPress = jest.fn();
    const on = render(<Button label="Log it" onPress={onPress} />);
    act(() => on.root.findByProps({ accessibilityRole: 'button' }).props.onPress());
    expect(onPress).toHaveBeenCalledTimes(1);

    const off = render(<Button label="Log it" onPress={onPress} disabled />);
    const b = off.root.findByProps({ accessibilityRole: 'button' });
    expect(b.props.accessibilityState).toEqual({ disabled: true });
    expect(b.props.disabled).toBe(true);
  });

  it('shows pressed feedback through its style', () => {
    const r = render(<Button label="Log it" onPress={() => {}} variant="light" />);
    const style = r.root.findByProps({ accessibilityRole: 'button' }).props.style as (s: { pressed: boolean }) => unknown[];
    const flat = (pressed: boolean) => Object.assign({}, ...(style({ pressed }) as object[]).filter(Boolean));
    expect(flat(false).opacity).toBeUndefined();
    expect(flat(true)).toMatchObject({ opacity: 0.85 });
  });
});
