import { StyleSheet, Text, type TextProps } from 'react-native';
import { useTheme } from './ThemeContext';
import { fonts, type as typeScale } from './theme';

export interface Piece {
  text: string;
  /** True for words that were wrapped in *stars*; they are shown in the highlight colour. */
  emphasis: boolean;
}

/** Split "Not sure *what* to *eat* next?" into plain and emphasised pieces. An unmatched star stays as plain text. */
export function splitEmphasis(text: string): Piece[] {
  const parts = text.split('*');
  if (parts.length % 2 === 0) return [{ text, emphasis: false }];
  return parts.map((t, i) => ({ text: t, emphasis: i % 2 === 1 })).filter((p) => p.text !== '');
}

/**
 * A headline in the bold display font. Words between *stars* are shown in the highlight colour; `color` is the
 * colour of the other words and `emphasisColor` that of the starred words (theme text and accent by default; the
 * hero card passes its own, because it sits on a gradient).
 */
export function Title({
  children,
  size = 'title',
  style,
  color,
  emphasisColor,
  ...rest
}: { children: string; size?: 'hero' | 'title'; color?: string; emphasisColor?: string } & TextProps) {
  const { colors } = useTheme();
  const base = typeScale[size];
  const plain = children.replace(/\*/g, '');
  return (
    <Text accessibilityRole="header" accessibilityLabel={plain} style={[styles.text, base, { color: color ?? colors.text }, style]} {...rest}>
      {splitEmphasis(children).map((p, i) => (
        <Text key={i} style={{ fontFamily: fonts.display, color: p.emphasis ? emphasisColor ?? colors.accent : color ?? colors.text }}>
          {p.text}
        </Text>
      ))}
    </Text>
  );
}

const styles = StyleSheet.create({ text: {} });
