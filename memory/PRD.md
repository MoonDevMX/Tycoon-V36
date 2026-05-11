# Movie Tycoon — V39 PRD (cumulative)

## Latest session (V39 iter-3) — Managers & tier pricing

### What got shipped this round

**TV Network Manager (P1 #5 from V38 handoff)**
- New ticker `tickTVNetworkManager` (sim.ts) scans weekly for two kinds of opportunities and queues `TVManagerProposal[]` entries on `state.tvManagerProposals`:
  - **cable_carriage (outbound)** — a cable provider with no active carriage on any of the player's channels would carry one for $X/sub/mo. Quote is set at ~65% of the provider's fair range (likely-accept).
  - **channel_content_license (inbound)** — a rival with 2+ hot recent films packaged for the player's weakest channel at ~quoteChannelContentLicense × 1.05.
- Up to 6 active proposals at any time; entries older than 8 weeks auto-trim.
- New sim actions: `approveTVManagerProposal` (applies through `signCableCarriageDeal` / `proposeChannelContentLicense`) and `rejectTVManagerProposal`.
- UI: `tv-networks.tsx` shows a yellow "💡 TV Manager: N new deal suggestions" banner just below the TopBar when proposals exist. Tapping opens a full-screen modal listing every proposal with rationale + APPROVE / DISMISS buttons. News-log entry `💡 TV Manager: …` pings the player when new suggestions appear.

**Cinema Owner Manager (P1 #6 from V38 handoff)**
- New ticker `tickCinemaOwnedManager` (sim.ts) — when the player has 1+ owned cinemas, picks an eligible rival (rating ≥ 2, no existing supplier deal, no pending proposal) at ~18%/wk and queues a `CinemaOwnedManagerProposal` to route the rival's traditional + hybrid releases into the player's cinemas for `quoteCinemaSupplierDeal × 0.85` (likely-accept).
- Queue cap: 4. Trims at 8-week age.
- New sim actions: `approveCinemaOwnedManagerProposal` (applies via `signCinemaSupplierDeal`) and `rejectCinemaOwnedManagerProposal`.
- UI: `cinemas.tsx` shows a yellow "💡 Cinema Manager: N suggestions for your cinemas" banner. Tap → modal with each proposal + APPROVE / DISMISS.

Both managers are wired into the V38 `tickAIWorldDynamics` master, so they run during single-week ticks AND during fast-forward (the iter-2 `simulateMultiple → tickWeek` fix).

**Channel pack tier-aware pricing (the user's third ask)**
- `ChannelPack` type gained `pricingByTier?: { budget: number; standard: number; premium: number }`.
- `createChannelPack` accepts the optional `pricingByTier` arg.
- New action `setChannelPackTierPricing(packId, pricing | null)` lets the player toggle tiered pricing on existing packs.
- `tickChannelPacks` (sim.ts) now computes weekly revenue tier-aware: it derives the player's active-carriage tier subscriber mix (`budget / standard / premium` shares across `cableCarriageDeals.status === 'active'`), defaulting to 50/35/15 if no carriage is active, then computes `revenue = subs × Σ_tier (tierShare_t × price_t)`. Backward-compatible: if `pricingByTier` is undefined, the flat `monthlyFeeUSD` is used like before.
- UI: the channel pack creation modal now has a "TIER-BASED PRICING" toggle that reveals three inputs (budget / standard / premium) defaulting to $14.99 / $19.99 / $29.99. When the toggle is on, the pack is created with `pricingByTier` populated.

### Files touched this iteration
- `src/game/types.ts` — added `TVManagerProposal`, `CinemaOwnedManagerProposal`, `ManagerProposalDirection`; extended `ChannelPack` with `pricingByTier`; extended `GameState` with `tvManagerProposals[]` + `cinemaOwnedManagerProposals[]`.
- `src/game/sim.ts` — extended import; `tickChannelPacks` rewritten for tier-aware revenue; `createChannelPack` accepts pricingByTier; new `setChannelPackTierPricing`; appended `tickTVNetworkManager`, `approveTVManagerProposal`, `rejectTVManagerProposal`, `tickCinemaOwnedManager`, `approveCinemaOwnedManagerProposal`, `rejectCinemaOwnedManagerProposal`; wired both tickers into `tickAIWorldDynamics`.
- `src/game/state.tsx` — exposed all 5 new actions through the Game context.
- `app/tv-networks.tsx` — banner + full-screen Manager modal; tiered-pricing inputs in the pack creation modal; new styles `mgrBanner`, `mgrCard`, `mgrBtn`, `dirPill`.
- `app/cinemas.tsx` — banner + full-screen Manager modal under the existing TopBar; new styles `ownedMgrBanner`, `ownedMgrCard`, `ownedMgrBtn`, `ownedDirPill`, `modalHeader`, `modalHeaderTitle`.

### Still deferred (explicit, with reasoning)
- **TV licensing per-network refactor** — high blast radius on programming/channel data model.
- **Bulk movie licensing top-N keyboard picker** — needs a new selection UI that doesn't currently exist.
- **TV Series cast negotiation parity** — needs new `signNegotiatedTVContract` sim action + inline negotiation overlay (handoff estimates 2 sessions).
- **Tech debt — split sim.ts (~5550 lines) and cinemas.tsx (~1620 lines)** — explicitly deferred per "BE EXTRA ULTRA CAREFUL".

---

## Earlier session (V39 iter-2)

### Continuation of the V39 iter-1 talent rebalance — shipped this round

**Deals & Offers UX — feature-complete for the P0 spam scenario**
- `app/offers.tsx` gained a **MULTI-SELECT** toggle. Tapping it switches the cards to checkbox mode; user picks any combination of franchise trade offers and bulk catalog offers, then taps **ACCEPT SEL** / **REJECT SEL** to act on the batch.
- The **Accept All** / **Reject All** per-section bars from iter-1 remain.
- Catalog packs already show actual movie titles on the card (iter-1).

**Owned-cinema scheduling now auto-syncs with chain runs (P1 #7)**
- `app/cinemas.tsx`: the "BULK SCHEDULE" button on owned cinemas is removed.
- `src/game/sim.ts → scheduleMovieInCinemas`: when the player locks a chain release for a movie, the same movie is now auto-slotted (`scheduledReleases`) into ALL player-owned cinemas at the same `fromWeek/fromYear` (6-week run). No manual step needed.
- Existing `scheduleMoviesInOwnedCinemas` sim function is retained for backwards compat; nothing calls the removed button anymore.

**More "alive world" AI dynamics appended to `sim.ts`**
- `tickAIExternalIPAttaching` — Rivals (~2.5%/wk each, max 4 active licenses each) license a hot external IP (`popularity ≥ 50`) from the existing licensor pool, pay the upfront fee, optionally take EXCLUSIVE rights (~18% chance), and post 📚 news. Stored as standard `ownedIPLicenses` rows, so the existing UI surfaces them under "Rival Studios → IP". Cash actually moves.
- `tickAIRivalCrossovers` — Cash-rich rivals occasionally (~1.2%/wk) license another studio's hot franchise (`popularity ≥ 55`) for a crossover, paying a popularity-scaled fee. Money is credited to the franchise owner (player or rival), relationship nudged +3, news posts 🎬. Player is paid in real time when their franchise is the target.
- Wired both into the `tickAIWorldDynamics` master wrapper after the V38 dynamics.

**Streaming tier gating — already implemented, verified**
- `recomputeStreamingSubs` (data.ts:658–747) already routes subscribers per tier using `movieTierAccess`, `isExclusive`, `exclusiveMovieIds`, and `tier.isExclusive`. The accessible-fraction multiplier (0.2–1.0) means tiers with no catalog draw far fewer subscribers. Removed from open items.

### Files touched this iteration
- `src/game/sim.ts` — `scheduleMovieInCinemas` (owned-cinema auto-sync); appended `tickAIExternalIPAttaching` + `tickAIRivalCrossovers`; wired both into `tickAIWorldDynamics`.
- `app/offers.tsx` — multi-select state, toggle bar, per-card checkbox/highlight, batch accept/reject, new styles.
- `app/cinemas.tsx` — removed BULK SCHEDULE button.

---

## Earlier session (V39 iter-1)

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
- **Accept All / Reject All bar** added at the top of the Franchise Trade Offers section and the Bulk Catalog & License Offers section whenever there are 2+ pending.
- **Offer card subject details** — bulk-catalog "catalog" packs now display the first 1–2 actual movie titles on the card.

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
