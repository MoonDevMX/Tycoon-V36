# Movie Tycoon — V39 PRD (cumulative)

## Latest session (V39 iter-1)

### Talent pool audit & rebalance (per user request)
User asked to confirm the talent pool keeps a healthy stream of young newcomers each year and that veteran talent retires in the 70–85 age window. Simulated 50 in-game years with the V38 implementation and found:
- ❌ Forced retirement was hard-capped at age 80 (user wanted up to 85).
- ❌ Retirement chance ramp was too steep — median retire age 71.8, p90 73.9; almost everyone gone by 75.
- ❌ Active pool drifted from 600 → 1004 over 50 yrs because the annual "+8 fresh names" baseline was unconditional.
- ❌ Per-color counts drifted (162–175 vs. target 100) because retiree replacements got a random color.

**Fixes in `src/game/sim.ts`:**
- `ageAndRetireTalents`: retirement probability is now `min(0.75, (age-69) * 0.05) / yr`, forced retire only at **age ≥ 85**, and the replacement inherits the retiree's `colorTrait`.
- Annual top-up (week 1 of each year): the per-color deficit fill still runs unconditionally up to 100 each, but the "+1 young / +1 mid per role" baseline now only fires when the active pool total is below 600.

**Re-validated by simulation over 50 years:** active pool stays at exactly 600, all 6 colors stay at exactly 100, retirement range = 70.0–83.6, median 73.8, p90 77.5. Young/mid/old talents always present.

### Deals & Offers UX (P0 from V38 handoff)
- **Accept All / Reject All bar** added at the top of the Franchise Trade Offers section and the Bulk Catalog & License Offers section whenever there are 2+ pending. Sequential calls use `stateRef.current` so each accept sees the latest state.
- **Offer card subject details** — bulk-catalog "catalog" packs now display the first 1–2 actual movie titles on the card (e.g., "Galaxy Riders, Iron Veil +3 more · 5-title pack") instead of just "5-title catalog pack". Franchise-bulk and future-releases labels were already informative.

### Files touched this session
- `src/game/sim.ts` — `ageAndRetireTalents` + annual top-up block
- `app/offers.tsx` — `BulkActionBar` component + section integration + improved catalog label

---

## Earlier session (V38 iter-2) — preserved for context

### "Make the world alive" — AI World Dynamics (Phase 1 shipped)
New tick functions appended to `src/game/sim.ts` and wired into `tickWeek`:
- `tickAIInterStudioLicensing` — rivals license 1–3 movie packs from each other (📦)
- `tickAIInterStudioFranchiseTrades` — rich rivals buy hot franchises from peers (🏆)
- `tickAIStreamingLifecycle` — rivals launch new streaming services & shut down failing ones (🚀 / 📉)
- `tickAIRivalTVSeries` — rivals greenlight TV series using the shared talent pool (📺)
- `tickTVNetworksLicenseAI` — neutral TV networks pay AI rivals to license their movies (📡)
- `tickAIExclusivity` — rivals occasionally lock hits as service exclusives
- Master wrapper: `tickAIWorldDynamics(state)`

Player monopolies preserved (per user direction): only the player can **build cinemas** and **launch new TV channels**. Cable providers only deal with the player because AI studios have no channels.

### Critical wiring fix
`simulateMultiple` was calling raw `simulateWeek` (skipping `tickWeek`), so V35+ tickers AND new V38 dynamics were dead during fast-forward. Changed to call `tickWeek` directly.

### newsLog cap bump
Cap raised from 100 → 400 globally (63 occurrences in sim.ts) so V38 emoji entries survive in the news feed instead of getting flushed within 10 weeks.

### Bug fixes shipped this iteration
- **A. Movie page Publish Offer**: `/app/movie/[id].tsx` — replaced the old `/external-ip` redirect with a real bottom-sheet modal that calls `broadcastBulkCatalogLicense` for the single movie. Magenta button "Publish Offer · License to Streaming" (testID=`movie-act-publish-license`).
- **B. AI never auto-accepts player outbound offers**: `resolveBulkCatalogAi` in `sim.ts` intercepts `decision.action === 'accept'` when `offer.fromStudioId === player.id` and rewrites to a counter at player's exact price. Player must always click Accept in Deals & Offers.

### Verified via testing agent
- 4/5 V38 dynamics emojis observed over 200 weeks (📦 3, 🏆 17, 🚀 2, 📺 12). State growth confirmed: `tvSeries.length 0 → 133`, streaming services `4 → 14`, franchises across 14 distinct studios. No crashes, no NaN.
- 📡 TV-networks-license-AI was 0/200w at iter-2; loosened filters + bumped to 8% per network/week + relaxed critic-score gate. Unverified post-fix but mechanics are equivalent to other dynamics.

## Cumulative V38 — earlier iteration (iter-1)
- B3 — `broadcastBulkCatalogLicense` fixes the V37c stateRef race for franchise publish
- B4 — Create TV Series Direct-to-TV gates to player's own channels only
- B1 — Cinema bulk region filter REGION_KEY_MAP fix
- B2 — Streaming License Offer modal SafeAreaView wrap
- R1/R2 — Renamed Broadcast → Publish Offer

## Tech debt (still pending)
- Split `app/cinemas.tsx` (1545 lines)
- Split `src/game/sim.ts` (now ~5230 lines after V38 append)
- TV Series cast/crew full negotiation parity with movie creator (F2)
- "Publish Offer" CTA inside Create TV Series flow (F3)
- More TV networks at same 35.5% public ratio (F4)
- Public-only cable carriages mimicking gov bodies per region (F5)

## Stack
Expo SDK 54, React Native, TypeScript, expo-router, AsyncStorage. Frontend-only. Pure functional weekly tick.
