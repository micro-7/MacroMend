# app-appearance Specification

## Purpose

Gives every MacroMend screen one consistent, modern dark look with clear feedback when the user taps or logs, while staying readable and fully usable offline.

## Requirements

### Requirement: Dark theme on every screen
Every screen SHALL use the app's mint and teal style in the active theme: in the light theme a soft mint background with white rounded cards and dark teal-navy text, in the dark theme a deep navy background with lighter navy cards and light text. In both themes main actions, the hero card and progress rings SHALL use a teal-to-green gradient, and one highlight colour SHALL mark active and emphasised elements. No screen SHALL keep a colour that only suits the other theme.

#### Scenario: Opening any screen
- **WHEN** the user opens Today, Log, Fix my day, the confirm screen, any Settings screen or any onboarding step in either theme
- **THEN** the screen uses that theme's background with content on rounded cards, and its main action button has the teal-to-green gradient

### Requirement: Readable text and numbers
Body text, food names and all numbers SHALL use a clean sans-serif font, and text SHALL keep a contrast ratio of at least 4.5:1 against its background (3:1 for large headings) in both themes. Screen titles and hero headlines SHALL use a bold modern sans-serif display font, and MAY show single emphasis words in the highlight colour.

#### Scenario: Reading the Today numbers
- **WHEN** the user looks at calories and protein on Today in the light theme and then in the dark theme
- **THEN** the numbers are in the sans-serif font and clearly readable in both

### Requirement: Works offline with bundled assets
Fonts and icons SHALL be part of the installed app, so every screen looks the same with no internet connection, including on first launch.

#### Scenario: First launch offline
- **WHEN** the app is installed and opened for the first time in airplane mode
- **THEN** headings use the bold display font and icons are shown, with no missing glyphs or fallback boxes

### Requirement: Floating tab bar
The Today, Log and Settings tabs SHALL be shown in a floating, rounded tab bar with a line icon and label for each tab, in the active theme's colours; the active tab SHALL be marked with a gradient circle behind its icon.

#### Scenario: Switching tabs
- **WHEN** the user taps Log
- **THEN** the gradient circle moves to the Log icon and the Log screen is shown

### Requirement: Feedback on taps and logging
Buttons and tappable cards SHALL visibly react while pressed. Logging food (from the log screen, the confirm screen or Fix my day) SHALL give a short vibration, unless the phone has vibration turned off.

#### Scenario: Logging food
- **WHEN** the user taps Log it and the entry is saved
- **THEN** the phone gives one short vibration and the entry appears on Today

### Requirement: Friendly empty and loading states
Empty lists SHALL show a short friendly message with what to do next instead of a blank area, and long waits (AI reading text, phone model loading, online search, downloads) SHALL show a progress indicator with a short description.

#### Scenario: Empty meal
- **WHEN** a meal slot has nothing logged today
- **THEN** its card shows a short message such as "Nothing yet" with a way to add food

#### Scenario: Phone model download
- **WHEN** the phone model is downloading
- **THEN** a progress bar fills with the percentage shown next to it

### Requirement: Appearance setting
Settings SHALL offer an Appearance choice of Light, Dark or System. System SHALL follow the phone's light or dark setting and SHALL update while the app is open when the phone switches. The choice SHALL be saved on the phone and kept after restarting the app. A new install, an existing install upgraded to this version, and an install after "Delete all my data" SHALL start on System.

#### Scenario: Choosing Light
- **WHEN** the user opens Settings → Appearance and chooses Light
- **THEN** every screen changes to the light theme at once and stays light after the app is restarted, even if the phone is in dark mode

#### Scenario: Following the phone
- **GIVEN** Appearance is System
- **WHEN** the phone switches from light to dark mode while MacroMend is open
- **THEN** MacroMend changes to the dark theme without a restart

#### Scenario: Default after an update
- **WHEN** a user upgrades from a version without the Appearance setting
- **THEN** Appearance is System and the app follows the phone

### Requirement: No flash between themes
The status bar, navigation headers, tab bar, screen backgrounds and the app's system background SHALL use the active theme's colours, so starting the app or switching themes never shows a white or black flash in the wrong theme.

#### Scenario: Starting in light mode
- **GIVEN** the phone is in light mode and Appearance is System
- **WHEN** the app starts
- **THEN** the splash, status bar and first screen are light, with dark status-bar icons
