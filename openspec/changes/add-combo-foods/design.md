# Design

## Context

`resolveItems()` (`src/ai/resolve.ts`) matches each name the AI returns with `matchFood()` (`src/core/match.ts`: exact name or alias, then spelling variants, then a close typo). A miss becomes a `not_found` item, shown on the confirm screen with Search online and Pick food. The food table is `ALL_FOODS` (`src/data/foods/index.ts`, `CATALOG_VERSION` 3), built from `indian.ts`, `usda.ts` and `global.ts`; a higher version re-seeds installs. The catalog test (`src/data/foods/__tests__/catalog.test.ts`) rejects duplicate ids, names or aliases and implausible values. The AI instructions (`src/ai/prompt.ts`) tell every model that a dish named with two foods is one item; that stays. See proposal.md for why.

## Goals / Non-Goals

**Goals:**
- Common combined plates log as one food with numbers that trace back to table foods.
- Any other name made of known foods is split instead of "Not found", on the confirm screen where the user can still change it.
- No made-up numbers, and nothing changes in what the AI is asked.

**Non-Goals:**
- Changing the AI instructions or the online lookup.
- A general recipe or "meal builder" feature.
- Splitting names with unknown parts (they stay "Not found").

## Decisions

**Combos are defined by their parts and calculated at load.** A new `src/data/foods/combos.ts` lists each plate as `{ slug, name, aliases, parts: [{ foodId, qty }] }` where `qty` is in the part's own unit (for example chole bhature = `in-chole` 1 katori + `in-bhatura` 2 pieces). A pure `buildCombos(foods)` turns that into ordinary `FoodSeed` rows: unit `plate`, `gramsPerUnit` = total grams of the parts, kcal and protein per 100 g = totals divided by that weight, rounded to one decimal, category = the most restrictive of the parts (non-veg, egg, veg, vegan), source `built-in`, id prefix `cb-`. It throws a clear error if a part id does not exist, which the catalog test turns into a failing test. Alternative: typed-in numbers like the other rows; rejected because they could silently disagree with the parts.

**Amounts per plate.** chole bhature: 1 katori chole + 2 bhatura; chole kulche: 1 katori chole + 2 kulcha; rajma chawal, dal chawal, chole chawal, kadhi chawal and sambar chawal: 1 katori of the curry + 1 katori white rice; idli sambar: 2 idli + 1 katori sambar; puri sabzi: 3 puri + 1 katori aloo sabzi. These are typical home portions and the user can change the amount like any food. Aliases cover Hinglish and common spellings (chhole bhature, chole bhatura, rajma rice, dal rice, dal bhat, idli sambhar, poori sabzi and similar); the existing duplicate-alias test guards against clashes.

**Catalog version.** `CATALOG_VERSION` goes from 3 to 4 so installs re-seed and receive the plates; seeding already updates only bundled rows and never touches the user's foods.

**Splitting is a pure function next to the matcher.** New `src/core/splitName.ts` exports `splitName(name, index): FoodMatch[] | null`. Steps: normalise the name, drop joining words (`and`, `aur`, `with`, `ke`, `saath`, `+`, `&`) and stray punctuation, keep at most 6 words; for 2 then 3 parts, try every way of cutting the words into consecutive groups and run `matchFood()` on each group; accept a cut only when every group matches (exact, variant or fuzzy, but a group shorter than 4 letters must match exactly); prefer fewer parts, then fewer fuzzy matches, then the first cut. Reject results that use the same food twice. Single-word names and names that already match as a whole return `null`. Alternative: asking the AI to split; rejected because the AI only reads text and the table must decide.

**Resolve and confirm.** `resolveItems()` calls `splitName()` only after `matchFood()` returns null; each part becomes a normal matched `ResolvedItem` with the original quantity and unit run through `resolveQuantity()` for that part's food (so "plate" falls back to the food's own unit), plus `splitFrom` set to the original name. `ConfirmItem` gets an optional `splitFrom`; keys stay unique across the list. `ConfirmList` shows "Split from “…”. Check the amounts." under the food name. Everything after that (edit, remove, log) is unchanged, and `splitFrom` is not stored in the log (the typed text is already kept as `rawText`).

**Why splitting still helps once plates exist.** The plates cover the common dishes; splitting covers everything else the AI keeps together (paneer roti, egg rice, dal sabzi) without listing every pair in the table.

## Risks / Trade-offs

- [A wrong split, for example two words that happen to be foods but are one dish] → every part is shown with a note and is editable; names that match as a whole are never split; fuzzy parts must be at least 4 letters.
- [Plate portions may not match what someone ate] → the amount is editable and the unit hint shows the weight; portions use the same katori and piece sizes as the rest of the table.
- [A combo defined with a missing food id] → `buildCombos` throws and a test fails before it can ship.
- [The food count shown in the README and docs goes stale] → updated in the docs task.

## Migration Plan

No database migration. The new catalog version re-seeds on first launch after the update, adding the plates; nothing is removed or changed for the user. Rollback is installing the previous APK (the extra rows are ignored by it).
