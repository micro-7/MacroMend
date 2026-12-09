# Proposal

## Why

Typing "chole bhature" with an AI provider shows **Not found**. The AI instructions (added so that "curd rice" and "paneer paratha" stay one item) keep a combined dish together, but the food table has only the parts (`chole`, `bhatura`) and no combined dish, so the lookup fails. The same happens for other common plates such as rajma chawal, dal chawal, idli sambar and puri sabzi. Found by the owner on the phone on 26 November 2026; the options were written up in `docs/status.md` and the owner chose options 1 and 2.

## What Changes

- **Combined dishes in the food table.** A short list of common plates is added (chole bhature, chole kulche, rajma chawal, dal chawal, chole chawal, kadhi chawal, sambar chawal, idli sambar, puri sabzi). Each is defined by the foods already in the table and an amount of each (for example chole bhature = 1 katori chole + 2 bhatura), and its calories and protein are **calculated from those parts**, never typed in. One plate is the logging unit. Searching or typing the dish name finds it, offline.
- **Unknown combined names are split.** When a name matches no food but is made of known foods ("paneer roti", "chole bhature" if it were missing), the confirm screen shows the separate foods, each with a note "Split from “…”", instead of "Not found". Each part gets the same amount, in its own usual unit, and the user can change or remove any of them. A name that cannot be split completely stays "Not found".
- The AI instructions stay as they are (changing them back was rejected: it would break "curd rice" and "paneer paratha").
- Calories and protein still come only from the food table; the AI still only reads text.

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
- `food-catalog`: the bundled table also holds common combined dishes whose values are calculated from their parts.
- `food-matching`: a name that matches nothing but is made of known foods is split into those foods.
- `text-logging`: unmatched items are first split into known foods where possible, and only shown as "Not found" when they cannot be.

## Impact

- Code: a new `src/data/foods/combos.ts` (definitions and the calculation), `ALL_FOODS` and `CATALOG_VERSION` in `src/data/foods/index.ts` (version 3 to 4, so installs re-seed), a new `src/core/splitName.ts`, `src/ai/resolve.ts` and `src/ai/confirm.ts` (split items), `src/ui/ConfirmList.tsx` (the "Split from" note).
- Data: about 9 new foods (the food count shown in the README and About changes); no database migration, because the table is re-seeded by the catalog version.
- Docs: `docs/food-data-sources.md` gets a section on combined dishes; `docs/status.md` loses the open follow-up.
- Tests: catalog tests (names unique, values equal the parts), matching tests for every combo name, unit tests for the splitting, and a confirm-list test for the note.
- No new dependencies.
