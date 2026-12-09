import { ScrollView } from 'react-native';
import { Hint, OptionRow } from '@/ui/kit';
import { Screen } from '@/ui/Screen';
import { useTheme } from '@/ui/ThemeContext';
import { MODE_LABELS, type ThemeMode } from '@/ui/theme';

const OPTIONS: { mode: ThemeMode; description: string }[] = [
  { mode: 'system', description: "Follow the phone: light or dark, changing when the phone's setting changes." },
  { mode: 'light', description: 'Always light, even when the phone is in dark mode.' },
  { mode: 'dark', description: 'Always dark, even when the phone is in light mode.' },
];

/** Settings → Appearance: Light, Dark or System. The change applies at once and is saved on the phone. */
export default function AppearanceScreen() {
  const { mode, setMode } = useTheme();
  return (
    <Screen title="Appearance">
      <ScrollView>
        <Hint>Choose how MacroMend looks. System follows your phone&apos;s light or dark setting.</Hint>
        {OPTIONS.map((o) => (
          <OptionRow key={o.mode} label={MODE_LABELS[o.mode]} description={o.description} selected={mode === o.mode} onPress={() => setMode(o.mode)} />
        ))}
      </ScrollView>
    </Screen>
  );
}
