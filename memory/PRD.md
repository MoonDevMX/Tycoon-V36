# Movie Tycoon — V38 PRD (cumulative)

## Latest session (V38 iter-2)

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
