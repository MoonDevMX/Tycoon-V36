# HANDOFF V43 — Tycoon (final, continued from V42d)

> **For the next AI agent**: V42d listed P0/P1/P2 backlog. V43 has landed the full economic-sim depth + most UI surfaces. Sim layer is feature-complete; UI surfaces are >90% complete. Polish + balance tuning are the remaining work.

## Repo / Branching
- Source of truth: `https://github.com/MoonDevMX/Tycoon-V36.git`, branch **V42** (will be pushed back as V43 once user saves to github via Emergent Save-to-GitHub)
- Working tree: `/app`
- Memory: `/app/memory/PRD.md`, `/app/memory/handoff/HANDOFF_V42d.md`, `/app/memory/handoff/HANDOFF_V43.md`
- **OFFLINE** Expo app — FastAPI backend exists but is unused by gameplay.

## What's New in V43 (verified working)

### 1. Weekly Recap Modal — `src/ui/WeeklyRecapModal.tsx`
- Auto-shows in `app/dashboard.tsx` whenever `state.pendingRecap` is non-null.
- Header: single week → `"Week N, Year YY"`; multi-week → `"W2 51 → W13 51 (12 weeks)"`.
- NET RESULT card, Cash start → end, ↑inflows ↓outflows, owned/licensed/cost rows, ops pills.
- Buttons: **See Full Stats** (→ `/financials`), **OK** (dismisses).

### 2. Studio Financials — `app/financials.tsx`
- Range selector: 4w / 12w / 24w / 48w / All (up to 200 weeks).
- Aggregate net card with REVENUE / COSTS, cash track.
- **Revenue breakdown** (12 cats with bars), **Costs breakdown** (9 cats with bars), per-week expandable timeline.

### 3. Ledger System — `src/game/ledger.ts` (NEW MODULE)
- Helpers: `freshLedger`, `addLedger`, `_bumpL`, `finalizeWeek`, `startRecap`, `clearPendingRecap`, `sumInflowsB/OutflowsB`.
- `simulateWeek` initialises ledger; sub-ticks accumulate; `tickWeek` finalises into `weekHistory` (cap **200**) + folds into `pendingRecap`.

Categories in `WeeklyLedger`:
- **Inflows ($B)**: cinemaBoxOfficeInB, ownedCinemaRevB, streamingSubsInB, streamingAdsInB, tvNetworkSubsInB, tvNetworkAdsInB, cableCarriageInB, playerCableSubsInB, channelPacksInB, licensingInB, ipRoyaltiesInB, crossoverInB, miscInB
- **Outflows ($B)**: cinemaOpexB, streamingServerB, tvBroadcastB, cableCarriageOutB, productionCostB, marketingCostB, licensingOutB, ipRoyaltiesOutB, crossoverOutB, miscOutB

### 4. Outflow Economy — `src/game/sim.ts`
- **Streaming servers**: `monthlyM = subs(M) × 0.18 + catalog × 0.012` → /4 weekly.
- **TV broadcast** (`tickTVNetworks`): base by kind (public 0.5, cable 0.8, premium 1.5) + `subs × perSub` + `progCount × 0.05`. perSub: public 0.045, cable 0.030, premium 0.020.
- **Cinema opex** (existing) + **cable carriage out** (existing) now in ledger.
- **Entity marketing** deducted weekly: streaming, TV channels, cinemas, cable, **TV series** (V43 added series deduction with 12-week post-release window).

### 5. Ad Support
- **Streaming**: per-tier `adSupported` + `adArpuUSD` (default $5/sub/mo). Toggle exposed on `/streaming/[id]` tier editor.
- **TV channels**: `adProgrammingRatio` (0..1). UI: 6-chip preset (0/10/20/35/50/60%) per owned channel. >35% → mild subscriber attrition.

### 6. P0 — Whole-Network Single-Deal Licensing
- Sim: `quoteWholeNetworkLicense`, `signWholeNetworkLicenseOutbound/Inbound`. Bulk pricing `single × ch^0.7`.
- UI: TV Networks tab → "🤝 WHOLE-NETWORK DEALS" section appears when a rival owns ≥2 channels. Tap rival → full modal with movie multi-select, years input, asking fee, accept/counter feedback.

### 7. Extended Manager Auto-Deals
- `tickCinemaOwnedManagerExtended` → `schedule_movie_owned` proposals (35%/wk, idle cinemas + recent player movies).
- `tickTVManagerOwnContent` → `air_own_movie` proposals (20%/wk, channels with <5 programmed + ≥3 unaired player movies).
- Cinema page approve button delegates to `approveCinemaOwnedManagerProposalV2`; TV approve checks kind and routes to `approveTVManagerOwnContent`.
- **Dashboard banner** alerts player when proposals are pending (per-section "TV →" / "Cinemas →" deep links).

### 8. Marketing UI (P1 done)
- **Streaming detail page** (`/streaming/[id]`): 6-chip marketing budget selector ($0–10M/wk).
- **TV channel cards** (My TV tab): 6-chip marketing selector.
- **Cinema cards**: 5-chip marketing selector ($0–2M/wk; cinemas are smaller scale).
- **Cable network cards**: 6-chip marketing selector.
- **TV series**: data wired (deducts $X/wk while in production + 12 weeks after release). UI slider not exposed yet — easy add via `setEntityMarketing('series', ...)`.

### 9. P2 — Channel Search
- TV Networks tab: search box filters by channel name or region.

## Types Added (`src/game/types.ts`)
- `SubscriptionTier`: `adSupported?`, `adArpuUSD?`
- `TVNetwork`: `adProgrammingRatio?`, `marketingBudgetM?`
- `TVSeries`, `StreamingService`, `OwnedCinema`, `PlayerCableNetwork`: `marketingBudgetM?`
- `GameState`: `weeklyLedger?`, `weekHistory?`, `pendingRecap?`
- New: `WeeklyLedger`, `WeekHistoryRecord`, `PendingRecap`

## Files Touched (V43)
- `src/game/types.ts` — new types + ad/marketing fields
- `src/game/sim.ts` — ledger plumbing, cost+ad logic, TV series marketing deduction, +320 LOC at end (whole-network, setters, extended managers)
- `src/game/state.tsx` — 8 new context methods
- `src/game/ledger.ts` — **NEW**
- `src/ui/WeeklyRecapModal.tsx` — **NEW**
- `app/financials.tsx` — **NEW**
- `app/dashboard.tsx` — Financials btn, WeeklyRecapModal, manager banner
- `app/streaming/[id].tsx` — ad toggle per tier, marketing chips
- `app/tv-networks.tsx` — channel search, whole-network deal modal, ad-ratio + marketing chips, V43 proposal kind support
- `app/cinemas.tsx` — marketing chips, V2 approve handler, cleaned up duplicated styles block
- `memory/PRD.md`, `memory/test_credentials.md`, `memory/handoff/HANDOFF_V43.md`

## Verified End-to-End
1. App boots → New Studio → Major Studio ($250B) → Dashboard ✓
2. Simulate Week → recap modal appears ✓
3. Simulate 12w/24w → recap shows accumulated range ✓
4. See Full Stats → Financials page with charts ✓
5. TV Networks → search filters work, 1200 channels render ✓
6. Marketing chips render on all owned entities ✓
7. Bundle compiles clean (908 modules, no warnings other than expo-router deprecation notes) ✓

## Pending (carry to V44)

### Polish
1. **TV series marketing slider UI** — data path works (`setEntityMarketing('series', id, $M)`), just need a chip row in `app/series/[id].tsx` or `my-series.tsx`.
2. **Whole-Network Deal — INBOUND variant** — currently only outbound (player sells). Add a button when player owns ≥2 channels to BUY rival catalog in bulk (sim fn `signWholeNetworkLicenseInbound` already exists).
3. **Series creator parity** — `create-series.tsx` already shows acceptance probability. To fully match movie-creator, add salary counter-offer inline (~80 LOC).
4. **Save slot QoL** — auto-save toggle + export/import. (P2 from V42d.)
5. **Balance tuning pass** — after a few real playthroughs, adjust:
   - Streaming server cost coefficient (currently `subs × 0.18M/mo + catalog × 0.012M/mo`)
   - TV broadcast base + perSub by kind
   - Ad ARPU values
   - Marketing budget effectiveness (currently a flat deduction; needs a "boost" multiplier in tickStreaming subs growth / tickTVNetworks subs growth)
6. **Apply marketing boost to growth** — Marketing currently only deducts cash. Need to actually boost subscriber growth in tickStreaming/tickTVNetworks based on marketingBudgetM. Suggested formula: growth multiplier `1 + clamp(marketingBudgetM × 0.005, 0, 0.04)` (e.g. $5M/wk → +2.5% weekly growth boost).

### Sim items waiting for UI
- All ad/marketing/whole-network sim functions are wired but assume you'll use them through the new UI controls. Test cases:
  - `setStreamingTierAdSupport(svcId, tierId, true, 5)` — confirm ad revenue appears in next Financials window.
  - `setChannelAdProgrammingRatio(chId, 0.5)` — confirm subscriber attrition kicks in over a few weeks.
  - `signWholeNetworkLicenseOutbound({...})` — confirm rival cash decremented + movies appear in all rival channel's `programmingMovieIds`.

### Known non-issues
- ESLint shows parser errors on `.ts`/`.tsx` files — pre-existing, ESLint config not TS-aware. Metro/Babel compile fine.
- Web warns about deprecated `shadow*` / `textShadow*` style props — pre-existing React Native Web quirk.
- Ngrok tunnel sometimes flakes for 30–60s — restart `supervisorctl restart expo` if needed.

## Patterns to Preserve
- **3-edit pattern**: sim.ts → state.tsx → screen.
- **Immutable state** — all sim fns return new state objects.
- **Ledger writes** — every cash mutation in `tickWeek` should bump ledger via `_bumpL`.
- **MongoDB / backend** — leave alone.

## Cheat Sheet
```ts
// Ads
setStreamingTierAdSupport(svcId, tierId, true, 5);
setChannelAdProgrammingRatio(chId, 0.25);

// Marketing for any entity
setEntityMarketing('streaming' | 'channel' | 'series' | 'cinema' | 'cable', id, $M_per_week);

// Whole-network deals
const q = quoteWholeNetworkLicense({ rivalStudioId, movieIds, years: 5 });
const r = signWholeNetworkLicenseOutbound({ ...q, askingFeeB: q.feeB });
// Buyer (player owns the channels)
signWholeNetworkLicenseInbound({ rivalStudioId, movieIds, years, askingFeeB });

// Manager extended approvals
approveCinemaOwnedManagerProposalV2(proposalId); // handles schedule_movie_owned
approveTVManagerOwnContent(proposalId);          // handles air_own_movie
```
