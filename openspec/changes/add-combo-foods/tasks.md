# Tasks

## 1. Combined dishes in the food table

- [ ] 1.1 Add `src/data/foods/combos.ts` with the nine plates (parts, amounts and aliases from design.md) and a pure `buildCombos(foods)`; add them to `ALL_FOODS` and bump `CATALOG_VERSION` to 4; verify unit tests that each plate's weight, kcal and protein per 100 g equal the totals of its parts, that the category is the most restrictive of the parts, and that a missing part id throws
- [ ] 1.2 Extend the catalog tests to cover the plates (unique names and aliases, plausible values) and add matching tests for every plate name and alias ("chole bhature", "chhole bhatura", "rajma rice", "dal rice", "dal bhat", "idli sambhar", "poori sabzi" and the rest); verify `npm test` passes and the Log search finds "chole bhature" in a database test with no network

## 2. Splitting unknown combined names

- [ ] 2.1 Add `src/core/splitName.ts` with `splitName(name, index)` as in design.md; verify unit tests for two known foods ("paneer roti"), three foods, joining words ("dal and rice", "dal aur rice"), a typo in one part, an unknown part ("paneer blorptex" returns null), a single word, a name that matches as a whole ("curd rice" is not split), a part shorter than 4 letters needing an exact match, and the same food twice
- [ ] 2.2 Use it in `resolveItems()` and carry `splitFrom` through `toConfirmItems()` to the confirm list, with the note "Split from “…”. Check the amounts." under each part; verify tests that "2 paneer roti" gives paneer and roti with amount 2 in their own units and no Not found, that an unsplittable name stays Not found, that "chole bhature" stays one item, that unit "plate" falls back to each food's own unit, and that keys stay unique when several items are split

## 3. Docs

- [ ] 3.1 Update `docs/food-data-sources.md` (a section on combined dishes: how the values are calculated, the list and portions), the food counts in `README.md`, and remove the chole bhature follow-up from `docs/status.md`; verify the counts match `ALL_FOODS.length` and the per-file counts

## 4. Test this phase

- [ ] 4.1 Run `npx tsc --noEmit`, `npm run lint`, `npm test` and `npx expo-doctor`; verify all pass
- [ ] 4.2 Push to main and verify the GitHub Actions APK build succeeds

Manual checks on your Android phone (install the new APK over the old one; your data stays):
1. On Log, type **chole bhature** and tap **Log it with AI**. The confirm list shows one item "chole bhature" (1 plate, about 750 kcal and 22 g protein), not "Not found". Log it: Today shows it.
2. Try **rajma chawal** (about 390 kcal for 1 plate), **dal chawal**, **idli sambar** (about 200 kcal) and **puri sabzi**. Each shows as one matched item.
3. Turn on airplane mode and type **chole bhature** in the Log box without tapping the AI button: the plate is in the list.
4. Type **paneer roti** and tap **Log it with AI** (with the AI on): the confirm list shows paneer and roti as two items, each with the note "Split from “paneer roti”". Change the roti amount, remove the paneer, tap Log: only the roti is logged.
5. Type **blorptex**: it still says it couldn't find any food (or shows Not found).
6. Type **paneer blorptex**: it shows Not found (no split), with Pick food and Search online.
7. **2 panner paratha** and **curd rice** still come out as one item each.
