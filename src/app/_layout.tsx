import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import { ParseSessionProvider } from '@/ai/ParseSession';
import { DayProvider } from '@/db/DayContext';
import { DbProvider } from '@/db/DbContext';
import { ProfileProvider, useProfile } from '@/db/ProfileContext';
import { PhoneModelProvider } from '@/phone/PhoneModelContext';
import { useAppDatabase, type AppDatabaseState } from '@/db/useAppDatabase';
import { useAppFonts } from '@/ui/useAppFonts';
import { ErrorScreen } from '@/ui/ErrorScreen';
import { useHeaderOptions } from '@/ui/headerOptions';
import { ThemeProvider, useTheme } from '@/ui/ThemeContext';
import { statusBarStyleFor } from '@/ui/theme';

function Routes() {
  const { onboarded } = useProfile();
  const header = useHeaderOptions();
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: header.contentStyle }}>
      {/* The app is only reachable once onboarding is finished; until then everything lands on step 1. */}
      <Stack.Protected guard={onboarded} redirectTo="/onboarding/goal">
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="manage" />
        <Stack.Screen name="entry" options={{ presentation: 'modal', headerShown: true, ...header, title: 'Log food' }} />
        <Stack.Screen name="fix" options={{ headerShown: true, ...header, title: 'Fix my day' }} />
        <Stack.Screen name="confirm" options={{ presentation: 'modal', headerShown: true, ...header, title: 'Check and log' }} />
      </Stack.Protected>
      <Stack.Protected guard={!onboarded}>
        <Stack.Screen name="onboarding" />
      </Stack.Protected>
    </Stack>
  );
}

// Keep the splash screen up until the fonts and the saved theme are ready, so nothing flashes in the wrong look.
SplashScreen.preventAutoHideAsync().catch(() => undefined);

function AppRoot({ state, retry }: { state: AppDatabaseState; retry: () => void }) {
  const fontsReady = useAppFonts();
  const { loaded: themeLoaded, scheme, colors } = useTheme();
  // If the database failed there is no saved theme to wait for.
  const ready = fontsReady && (themeLoaded || state.status === 'error');
  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => undefined);
  }, [ready]);
  if (!ready) return null;

  const statusBar = <StatusBar style={statusBarStyleFor(scheme)} />;
  if (state.status === 'error') {
    return (
      <>
        {statusBar}
        <ErrorScreen message={state.message} onRetry={retry} />
      </>
    );
  }
  if (state.status === 'loading') {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        {statusBar}
        <ActivityIndicator size="large" color={colors.brandBright} />
      </View>
    );
  }

  return (
    <DbProvider value={state.db}>
      <ProfileProvider db={state.db}>
        <DayProvider db={state.db}>
          <PhoneModelProvider db={state.db}>
            <ParseSessionProvider>
              {statusBar}
              <Routes />
            </ParseSessionProvider>
          </PhoneModelProvider>
        </DayProvider>
      </ProfileProvider>
    </DbProvider>
  );
}

export default function RootLayout() {
  const { state, retry } = useAppDatabase();
  // The saved theme lives in the database, so the theme provider gets it as soon as it is open.
  return (
    <ThemeProvider db={state.status === 'ready' ? state.db : null}>
      <AppRoot state={state} retry={retry} />
    </ThemeProvider>
  );
}
