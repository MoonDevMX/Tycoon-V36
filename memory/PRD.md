# Movie Tycoon — V38 Iteration

## Session Goal
Fix critical V37c regressions where outbound franchise/movie licensing offers silently disappeared, plus several visible UI bugs in the cinema and TV series flows.

## Shipped in V38 (this session)

### Bug Fixes
- **B3 — Outbound license broadcast (root cause: stateRef race)**
  New `broadcastBulkCatalogLicense(state, args)` in `src/game/sim.ts` creates all per-rival offers in a SINGLE state transaction. Replaces the V37c UI loop that called `proposeBulkCatalogLicense` N times and read stale `stateRef.current`, persisting only the last call. Adds visible news entries: `📢 published…` headline + `✅ Accepted / ↔️ Countered / ❌ Passed` summary.
- **B4 — TV Series Direct-to-TV network gating**
  Create TV Series → Direct-to-TV strategy now lists ONLY the player's own channels (filtered by `ownerStudioId === player.id`). Empty state shows orange warning: launch a channel first. The 30 worldwide seed networks no longer appear here.
- **B1 — Cinema Bulk region filter**
  Region chips (`NA`, `EU`, `LATAM`, `ASIA`, `OCE`, `AFR`) now map to full strings (`North America`, etc.) via `REGION_KEY_MAP`. Previously chips never matched any cinema.
- **B2 — Streaming license offer modal cropping**
  Wrapped the bottom-sheet modal in `<SafeAreaView edges={['top']}>` with `maxHeight: 88%` + scroll padding so it never overlaps the status bar.

### Renames / Wording
- **R1** Franchise page button: "License to Rival Streamers" → **"Publish Offer · License to Streaming Services"**
- **R2** Modal title: "Open-Market Offer" → **"License to Streaming Services"**; primary CTA: "BROADCAST TO ALL RIVAL STREAMERS" → **"PUBLISH OFFER · ALL STREAMERS"**

## Deferred to next session (acknowledged by user)
- **F1** TV Series outbound licensing (publish-offer flow for series → networks + streaming)
- **F2** TV Series Creator cast/crew full negotiation (parity with movie creator)
- **F3** "Publish Offer" CTA inside TV Series creator
- **F4** Rebalance TV networks (currently 35.5% public — already on target; user might want MORE total at same ratio)
- **F5** Public-only cable carriages (gov-body style, regional)
- **R3** In-app clarification copy distinguishing "TV Network licensing" vs "Cable Carriage" (partial copy added inside create-series.tsx Direct-to-TV panel; full pass next session)
- Tech debt: split `app/cinemas.tsx` (1545 lines) into sub-routes; split `src/game/sim.ts` (4914 lines after V38 append) by domain
- AI ↔ AI inter-studio dealing (P0)
- Streaming tier content gating sim-side enforcement (P0)
- AI rivals making TV series (P0)

## Tech Stack
Expo SDK 54, React Native, TypeScript, expo-router. Frontend-only, no backend. State via React Context + AsyncStorage. Pure functional weekly tick.

## Key Files Modified (V38)
- `src/game/sim.ts` — appended `broadcastBulkCatalogLicense` (~95 lines)
- `src/game/state.tsx` — exposed `broadcastBulkCatalogLicense` through context
- `app/franchise/[id].tsx` — replaced broadcast loop, renamed labels
- `app/cinemas.tsx` — region key map fix
- `app/create-series.tsx` — playerChannels gating + clarification copy
- `app/offers.tsx` — SafeAreaView wrap on license offer modal

## Notes for Next Agent
- See `/app/HANDOFF_V37c.md` for the full historical context (still mostly accurate).
- Latest GitHub branch: **V38**.
- The `broadcastBulkCatalogLicense` pattern (single-transaction multi-target) is reusable — apply the same fix when wiring outbound TV/cable bulk flows in F1.
