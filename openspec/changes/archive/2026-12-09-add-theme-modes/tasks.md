# Tasks

## 1. Foundations

- [x] 1.1 Install `expo-linear-gradient`, `expo-system-ui` and `@expo-google-fonts/plus-jakarta-sans` at Expo SDK 58 versions and remove `@expo-google-fonts/instrument-serif`; verify `npx expo-doctor` passes and `npx expo export --platform android` bundles
- [x] 1.2 Replace the single palette with `lightColors` and `darkColors` (same role names, including gradient and accent colours); verify the contrast test checks every text/background pair in both tables (4.5:1 text, 3:1 large headings and icons)
- [x] 1.3 Add `ThemeProvider`, `useTheme()` and `makeStyles()`; store `theme_mode` in settings (missing or unknown = system); follow the phone's scheme live; verify unit tests for light, dark, system following a scheme change, saving and reloading the choice, and an unknown stored value reading as system
- [x] 1.4 Load the theme before hiding the splash; set `userInterfaceStyle: "automatic"`, light and dark splash backgrounds, the system background via `expo-system-ui` and the status bar style per theme; verify `npx expo config --type public` shows the settings and a render test that the status bar style follows the theme
- [x] 1.5 Switch headings to Plus Jakarta Sans (only the weights used) and render `*emphasis*` words in the accent colour; verify the Title tests and the font-loading test are updated and pass

## 2. Shared components

- [x] 2.1 Move `kit.tsx`, `components.tsx`, `Screen`, `Text`, `TextInput`, `ProgressRing` (SVG gradient), `ProgressBar`, `FloatingTabBar` (gradient active circle) and header options onto `useTheme()` / `makeStyles()`; add the gradient to primary buttons and the hero card; verify existing component tests pass and new tests check both themes' colours

## 3. Screens

- [x] 3.1 Convert Today, the tabs layout, Log and Settings to theme-aware styles; verify the Today, Log and tab bar tests pass in both themes
- [x] 3.2 Convert entry, confirm, Fix my day, the online food flow, food picker and their forms; verify the existing tests pass
- [x] 3.3 Convert every manage screen (profile, slots, usual foods, AI providers, provider, my foods, food, food lookup, phone model, test phone model, About), onboarding steps and the error screen; remove the temporary `palette` alias; verify a source test fails if any file builds styles from colours at module load

## 4. Appearance setting

- [x] 4.1 Add Settings → Appearance (a row showing the current choice that opens Light / Dark / System options); verify a render test that choosing an option saves `theme_mode` and changes the theme at once, and that "Delete all my data" leaves the app on System

## 5. Test this phase

- [x] 5.1 Run `npx tsc --noEmit`, `npm run lint`, `npm test` and `npx expo-doctor`; verify all pass
- [x] 5.2 Push to main and verify the GitHub Actions APK build succeeds and the APK size stays within about 1 MB of the previous build

Manual checks on your Android phone (install the new APK over the old one; your data stays):
1. Open the app with your phone in light mode: the splash and Today are light (mint background, white cards), status bar icons are dark, no dark flash.
2. Switch the phone to dark mode while MacroMend is open: the app turns dark (navy) without restarting.
3. Settings → Appearance: choose Light; switch the phone to dark mode: MacroMend stays light. Close and reopen: still light. Choose System again: it follows the phone.
4. Today in both themes: the hero card and Fix my day button, the rings (teal-green gradient, amber when over target) and meal cards are clear and readable; the greeting heading is the new bold font, and "what" and "eat" in the hero are in the highlight colour.
5. The floating tab bar: the active tab has the gradient circle in both themes.
6. Go through Log → Log it with AI → confirm, Fix my day, all Settings screens, Phone model and About in light mode: everything readable, no dark leftovers, everything works as before.
7. Optional, when you are done testing: Delete all my data: onboarding shows in your phone's theme and Appearance is back on System.
