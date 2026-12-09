# Future work

Things that are deliberately **not** part of the current build. Nothing here is started. Each item can become its own OpenSpec change (`/opsx:propose`) when the owner decides.

## GitHub Release (chosen next step, signed with the owner's own key)

Publish the APK on GitHub Releases before any Play Store work. Plan and steps are in `docs/status.md` (Open follow-ups). The Play Store release below stays a later step.

## Play Store release

Everything needed is already prepared; only the owner's steps remain. Do this when ready to publish.

- Steps: `docs/release.md` (upload key, four GitHub secrets, tag `v1.0.0`, Play Console).
- Listing text and data-safety answers: `docs/play-store-listing.md`.
- Privacy policy (live): https://micro-7.github.io/MacroMend/privacy-policy
- Needs: the one-time $25 Google Play developer fee, and for a new personal account a closed test with at least 12 testers for 14 days before production.
- Still to produce by hand: screenshots (list in the listing doc) and the 1024 x 500 feature graphic.

## Open Food Facts backup search

Open Food Facts limits anonymous requests, so on some days its search fails ("could not be searched right now") and packaged brands such as MuscleBlaze do not appear. USDA works reliably with the owner's own key.

- Idea: try Open Food Facts' newer search service (search-a-licious) as a second endpoint when the current one is blocked, and show a plain message when both fail.
- Needs testing on the owner's phone, because the cloud environment cannot reach Open Food Facts.

## Phone model: load ahead of time

The first reading after the phone model has been idle takes about a minute because the model is loading; later readings are quick.

- Idea: show "Loading the phone model, the first reading can take about a minute" while it loads, and a "Load now" button in Settings → Phone model.
- Idea: try the Vulkan (graphics chip) version of the model if the normal one is too slow on some phones.

## Light theme or "follow the phone's setting"

The refresh made the app dark only. Colours are one table of named roles (`src/ui/theme.ts`), so a light set with the same names plus a switch (or following Android's dark/light setting) is a small change. Not started.

## Mascot on the Today hero card

The reference design has a small friendly illustration on the green "Not sure what to eat next?" card. We kept the card clean. Could add one small bundled illustration (a smiling bowl or roti). Not started; the owner never decided.

## Exercises and workouts (owner's idea, to discuss)

A new feature that shows exercises, covering both gym workouts and home workouts (no equipment). Added on 26 November 2026 at the owner's request. Nothing is decided yet: scope, how it fits with the diet side, and whether workouts are only shown or also logged will be discussed first, then written up as an OpenSpec proposal.

### Ideas from FitFreak (reference only, looked at on 9 December 2026)

The owner shared https://fitfreak-one.vercel.app/ as a reference. Only its public pages were seen (the app itself needs an account). It is a Next.js web app with a server and logins, so not everything fits MacroMend. No public code licence was found: use it for ideas only, never copy its code, text, images or logo.

What it offers: adaptive workout plans (goal, schedule, equipment, injuries, "swap any exercise in a tap"), a library of 108 exercises, an AI coach that answers from the user's logs, macro targets and meal plans, analytics (sets per muscle, strength curves, adherence, muscle balance), safe goals (two-week milestones, a calorie floor, "see a professional"), and streaks, XP, levels, 16 badges and personal-record celebrations. Its UI: light mint/teal theme, white rounded cards, teal-to-blue gradient buttons, big bold headlines, concentric activity rings ("86% on track") with floating cards for the streak, a coach tip and a strength chart, and numbered "how it works" steps.

How the ideas fit MacroMend (offline, no login, no server):
- **Fits well:** a bundled exercise library covering gym and home (no equipment) workouts; simple workout plans by goal and equipment with a Swap button (like Fix my day); logging sets and reps; a workout streak; personal-record celebrations.
- **Fits with care:** strength charts and sets per muscle (calculated on the phone); badges and XP (keep them light).
- **Does not fit as-is:** an always-on AI coach reading all the user's data on a server. A limited version could use the user's own AI key or the phone model, and must follow the core rule that AI only reads text and never invents the numbers.

