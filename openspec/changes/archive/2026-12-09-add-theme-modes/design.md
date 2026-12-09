# Design

## Context

After `refresh-ui`, colours live in one table, `palette` in `src/ui/theme.ts`, and about 30 files build `StyleSheet.create({...})` objects from it when the module loads. That works for one fixed theme but cannot change while the app runs. Fonts are loaded by `useAppFonts` behind the splash screen; text goes through the shared `Text` and `TextInput` components; `Title` renders headlines with `*emphasis*` words in italic serif. `app.json` sets `userInterfaceStyle: "dark"` and a dark splash background. Settings live in the `settings` table (`getSetting` / `setSetting`), which "Delete all my data" clears. Motivation and scope: see proposal.md.

## Goals / Non-Goals

**Goals:**
- Two complete colour tables with the same role names, so every screen supports both themes.
- Switching theme re-renders the app in place, with no restart and no flash.
- Keep the change mechanical for screens: same layout and logic, new style source.

**Non-Goals:**
- New layouts or features on any screen (the exercises idea is separate, in `docs/future.md`).
- Per-screen theme overrides, custom accent colours or more than two themes.
- Anything taken from the FitFreak site itself (code, text, images, logo); only the general feel is used.

## Decisions

**Colour roles, two tables.** `theme.ts` exports `lightColors` and `darkColors` with identical keys: `bg`, `card`, `cardHigh`, `border`, `text`, `muted`, `brand` (deep teal, solid fills and hero card base), `brandBright` (teal used for text, links and icons on the background), `gradientFrom` / `gradientTo` (teal to green, buttons, hero, rings), `accent` (highlight: active tab, emphasis words), `info`, `warning`, `danger`, `onBrand`. Starting values: light `bg #EEF7F3`, `card #FFFFFF`, `text #0D2229`; dark `bg #07131A`, `card #10222B`, `text #EAF4F1`; gradient `#0EA5A4 → #22C55E`. Exact shades are tuned until the contrast test passes in both tables. Rejected: deriving the dark table from the light one automatically (contrast is hard to guarantee).

**Theme provider and style hook.** A `ThemeProvider` (root layout, inside `DbProvider`) holds the mode (`light | dark | system`) from the `theme_mode` setting, reads the phone's scheme with React Native's `useColorScheme`, and exposes `{ mode, scheme, colors, setMode }` through `useTheme()`. Screens replace module-level `StyleSheet.create` with `const useStyles = makeStyles((c) => ({ ... }))` and `const styles = useStyles()`; `makeStyles` memoises one style object per scheme, so styles are built once per theme, not per render. Rejected: restarting the app on change (slow, loses screen state); mutating a global palette (module-level styles would not update).

**Gradient.** `expo-linear-gradient` for the primary button, hero card and active tab circle. Rings use an SVG `LinearGradient` inside the existing `ProgressRing` (react-native-svg is already installed), so no second gradient system. Warning state (over target) keeps a solid warning colour.

**Headings.** `@expo-google-fonts/plus-jakarta-sans` (ExtraBold 800 for titles and the hero, Bold 700 for section headings), imported per weight to keep the APK small; the Instrument Serif package is removed. `Title` keeps the `*word*` syntax but renders emphasis words in the `accent` colour instead of italic, so existing headlines ("Not sure *what* to *eat* next?") need no text change. Rejected: Sora (the reference's font; avoid looking like a copy).

**System bars and splash.** `app.json` `userInterfaceStyle: "automatic"`; `expo-splash-screen` gets `backgroundColor` for light and `dark.backgroundColor` for dark. `expo-system-ui` sets the root background to the active `bg` whenever the theme changes, and `StatusBar` style follows the scheme. Headers (`darkHeader` → `useHeaderOptions()`) and the tab bar read colours from the theme.

**Setting storage.** `theme_mode` in the `settings` table; a missing or unknown value means `system`, which covers new installs, upgrades and "Delete all my data" without a migration. The theme is read before the first screen renders (the provider waits for the value together with fonts), so the first frame is already in the right theme.

**Order of work.** Tokens and provider first, then shared components, then screens in groups (Today and tabs; logging; settings and phone model; onboarding and error). Screens not yet converted keep working because a temporary `palette` alias points at the dark table until the last group removes it.

## Risks / Trade-offs

- [Touching ~30 files can break a screen by accident] → logic untouched, only the style source changes; existing tests must pass after each group, and a source test fails if any file still uses module-level colours.
- [Light theme contrast on mint backgrounds] → the contrast test covers every text/background pair in both tables.
- [Theme read late causes a flash] → the provider loads `theme_mode` before hiding the splash.
- [Gradient views cost a little more to draw] → used only on a few elements, not on list rows.

## Migration Plan

No data migration: a missing `theme_mode` means System. Upgrading users see the app follow their phone's theme on first launch. Rollback is reinstalling the previous APK after clearing app data (Android does not allow installing an older version over a newer one).
