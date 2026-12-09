# Proposal

## Why

The owner likes the fresh, sporty feel of the FitFreak reference site (light mint background, teal gradients, bold headlines, activity rings) and wants MacroMend to feel like that, in its own way rather than a copy. MacroMend is dark only today; the owner also wants to choose Light, Dark or follow the phone's setting.

## What Changes

- A new MacroMend look in a **fresh mint and teal** palette, our own shades and layout (no code, text, images or logo taken from the reference):
  - **Light theme:** soft mint background, white rounded cards, deep teal-navy text.
  - **Dark theme:** deep navy background, slightly lighter navy cards, light text.
  - Main buttons, the hero card and the progress rings use a **teal-to-green gradient**; one highlight colour marks the active tab and emphasis words.
- **Headings** switch from the serif font to a **bold modern sans** (Plus Jakarta Sans); body text and numbers stay Inter. Emphasis words in headlines are shown in the highlight colour instead of italic.
- **Settings → Appearance** with three choices: **Light**, **Dark**, **System** (follows the phone, changes as the phone switches). The default for new and existing installs is **System**. The choice is saved on the phone.
- The status bar, navigation headers, tab bar, splash background and the app's system background follow the active theme, so there is no white or black flash when switching or starting.
- Every screen is updated to the new colours in both themes (Today, Log, confirm, entry, Fix my day, all Settings screens, phone model, About, onboarding, error screen).
- No change to logging, parsing, matching, calculations or stored data other than the new theme setting.

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
- `app-appearance`: the dark-only style becomes light and dark themes in the mint and teal palette with gradients; headings use a bold sans with coloured emphasis; a new Appearance setting chooses Light, Dark or System. (This capability is introduced by the not-yet-archived `refresh-ui` change, so `refresh-ui` must be archived before this change.)

## Impact

- Code: `src/ui/theme.ts` gains a light and a dark colour table with the same role names and a theme provider; styles that today read colours at module load move to a theme-aware style hook, so every screen and component using colours is touched (about 30 files with styles). The tab bar, headers, rings, buttons and hero card gain the gradient.
- Settings: a new `settings` key `theme_mode` (`light`, `dark`, `system`); no database migration needed. "Delete all my data" resets it to System.
- Config: `app.json` `userInterfaceStyle` becomes `automatic`; the splash screen gets light and dark backgrounds.
- New dependencies (Expo SDK 58 versions): `expo-linear-gradient` (gradients), `expo-system-ui` (system background colour), `@expo-google-fonts/plus-jakarta-sans` (headings, only the weights used). The serif font package is removed. Expected APK change: about the same size (one font family swapped for another).
- Tests: the contrast test runs over both colour tables; new tests for the Appearance setting, System following the phone, and the theme provider. Existing tests keep their texts.
- Order: archive `refresh-ui` first, then this change.
