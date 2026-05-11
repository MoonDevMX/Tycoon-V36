# Movie Tycoon — V35 Refinements PRD

## Source Repository
GitHub V35 branch: https://github.com/MoonDevMX/Tycoon-V27.git (branch `V35`)
Cloned & synced into `/app` on 2026-02-11.

## Phase 1 — Bug Fixes (DONE)

| # | Issue | File | Fix |
|---|-------|------|-----|
| 1 | Bulk Licensing → Existing Movies catalog modal cropped (no service/tier hierarchy visible) | `app/rivals.tsx` | Wrapped Catalog Pack modal in outer `ScrollView` + `SafeAreaView`, added Tier Hierarchy chip section, plumbed `tierIds` to `proposeBulkCatalogLicense` |
| 2 | "Offer to Rival Studio" targeted single service | `app/franchise/[id].tsx`, `app/movie/[id].tsx` | Replaced with **Open Market** broadcast — sends franchise_bulk (franchise) or catalog (movie) offer to ALL rival streamers, each can negotiate independently |
| 4 | Spanish text in Movie Creator release strategy buttons | `app/create-movie.tsx` | Translated to English |
| 5,9 | Hybrid release: no service/tier/window selection | `app/create-movie.tsx` | Added full Hybrid panel with service picker, tier chips, release window (0 Day&Date, 4w, 8w, 12w, 16w). Submit passes `streamingTargetServiceId/TierIds/WindowWeeks` for hybrid |
| 7 | Manual cinema calendar micromanagement | `app/cinemas.tsx` | Removed `Calendar` tab — movies auto-release based on production timeline; AI-driven `cinemaDeals` handle distribution. Schedule helpers retained inert for backwards compat |

## Phase 1b — Feedback Iteration (DONE)

| Feedback | File | Fix |
|----------|------|-----|
| Catalog Pack modal still cropped — service picker hidden | `app/rivals.tsx` | Replaced anchored-bottom modal with **centered modal**, removed inner films `ScrollView` (was eating scroll gestures), now everything scrolls in the single outer ScrollView so the service chips at the top are visible. |
| "Rival Studios" → "Studios" | `app/dashboard.tsx`, `app/rivals.tsx` | Renamed tile label and page TopBar title. |
| "Offer to Rival Streamers" should mirror the External IP marketplace flow | `app/franchise/[id].tsx`, `app/movie/[id].tsx` | Both buttons now **redirect to `/external-ip`** with `tab=mine`, `listFranchiseId`/`listMovieId`, and `category=streaming` — re-using the existing listing/bid marketplace UX. Removed the custom open-market modal in franchise page. |
| Cinemas — can't customize tickets, food, merch | `src/game/types.ts`, `src/game/sim.ts`, `src/game/state.tsx`, `app/cinemas.tsx` | Added `ticketPriceLevel` (value/standard/premium), `foodLevel` (none/basic/premium/gourmet), `merchLevel` (none/basic/premium) on `OwnedCinema`. New `setOwnedCinemaCustomization` action. Customization chips appear in the cog/edit cinema modal under **"TICKETS · FOOD · MERCH"** with per-level revenue multipliers and weekly opex (e.g. Gourmet food: ×1.22 revenue, +$0.32M/wk opex). Multipliers compose on top of existing IMAX/recliners/premium-concessions amenities. |

## Phase 1c — Feedback Iteration 2 (DONE)

| Feedback | File | Fix |
|----------|------|-----|
| Bulk Licensing modal STILL broken (only films visible, no header/services) | `app/rivals.tsx` | **Re-architected the Catalog Pack modal as a full-screen modal** (`transparent={false}`, sticky `fsHeader` with X-close + title, single ScrollView body, no nested SafeAreaView clipping). All sections (Service picker, Tier Hierarchy, Years, Films, Quote, Sign) now scroll cleanly from top. |
| Cinema chains disappeared — want **5 per region** including Cinépolis México | `src/game/data.ts` (`CINEMA_CHAINS`) | Expanded from 18 → **30 chains, 5 per region**. NA adds AMC Horizon, Cinemark North; EU adds UCI Continental, Pathé Lumière; LATAM adds Cinépolis México, Cinemark Brasil; Asia adds CGV Orient, SouthEast Reel; Oceania adds Event Oceania, Hoyts Pacific; Africa adds Skywalk Cape, Kilima Cinemas. |

## Phase 2 — TV Networks (DONE)

**#6** Full TV Networks system:
- **Data**: 30 seeded networks (5 per region × 6 regions) split between Public / Cable / Premium kinds. Real-feel names (National Broadcast NA, AmeriCable, Apex Premium, Le Premier, CCTV World, NollyTV, etc.). (`src/game/data.ts` → `TV_NETWORKS_SEED`)
- **Types**: `TVNetwork`, `TVNetworkDeal`, `TVChannelKind`, `TVNetworkRegion` (`src/game/types.ts`)
- **Sim** (`src/game/sim.ts`):
  - `ensureTVNetworks` (idempotent seeding into state)
  - `quoteTVNetworkDeal` (fee scales with BO, subs, kind, reputation, years, exclusivity)
  - `proposeTVNetworkDeal` (mirrors negotiation core: instant-accept within ±20% of fair value, else AI counter-offer)
  - `acceptTVNetworkCounter` / `rejectTVNetworkCounter`
  - `createPlayerTVChannel` ($0.10B public / $0.18B cable / $0.30B premium to launch own channel)
  - `tickTVNetworks` — weekly: licensed-franchise popularity +0.05, all streaming services popularity −0.02 per active deal (audience split implemented)
- **State actions** wired (`src/game/state.tsx`)
- **UI**: New `/tv-networks` page (`app/tv-networks.tsx`) with 3 tabs (Networks, My Deals, My Channels), region & kind filters, full-screen License modal (same UX pattern as the fixed Catalog Pack), Launch Channel modal.
- **Dashboard tile** added (TV Networks · 30 networks · active/pending counts)

## Phase 1d — Feedback Iteration 3 (DONE)

| Feedback | File | Fix |
|----------|------|-----|
| Bulk Licensing: must select one-by-one + selected films unreadable (blue-on-blue) | `app/rivals.tsx` | (a) Added **quick-select input**: type N → "Pick latest N" or "Top N by BO" presets, plus existing "Select All" and "Clear". (b) Modal background switched from `T.bg` (bright cyan) → `T.panel` (dark grey) so films contrast. (c) Selected film row uses green border + soft green tint (was cyan-on-cyan). |
| External-IP listing has no "Streaming Rights" option | `app/external-ip.tsx` | (a) Category row is now a wrapping grid (was horizontal scroll cutting Streaming off-screen). (b) Streaming chip gets distinct magenta highlight. (c) New `?category=streaming` URL param is honored when navigated from Franchise/Movie page. (d) Renamed display label to **"Streaming Rights"**. |
| TV Channels do nothing (no broadcast, no fee, no cable deals) | `src/game/types.ts`, `src/game/sim.ts`, `src/game/state.tsx`, `app/tv-networks.tsx` | New fields on `TVNetwork`: `monthlyFeeUSD`, `programmingMovieIds`, `cableDistributionDeals`. New actions: `setChannelMonthlyFee`, `setChannelProgramming`, `signCableDistributionDeal`. **Manage Channel** modal added in My Channels tab — set subscription fee, pick which of your released movies to broadcast (5+ titles → +1%/wk subs; empty → −0.5%/wk attrition), sign Cable Operator distribution deals ($0.05B per deal × 4 max, each +15% subscribers). `tickTVNetworks` now also credits **weekly subscription revenue** to player cash (subs × fee ÷ 4). Public channels skip subscription (ad-supported). |

## Phase 2 — TV Series + Channel Packs + Inbound Licensing (DONE)

### TV Series Creation (#3)
- New `/create-series` page — full form: Title, Brand (Original / Sequel / Prequel / Spinoff), Parent Franchise picker (for non-originals), Seasons (1–5), Episodes/Season (6/8/10/13/16/22), Budget/Season ($M), Release Strategy (Direct-to-TV / Direct-to-Streaming / Hybrid), service+tier picker, TV network picker, Hybrid window (0/4/8/12w).
- New `/series` page — shows all your series, seasons with release status & scores, RENEW button (pay budget × add new season).
- Sim: `createTVSeries`, `renewTVSeries`, `tickTVSeries` (production ticks each week, season releases when timer hits 0 → boosts franchise popularity +2, streaming subscriber bonus 80k–300k, TV network license fee paid).
- Production timeline scales with episode count (≈ 4 + 0.5×eps weeks per season).
- Dashboard tile "TV Series" with live counts.

### Channel Packs (Bundle)
- New `createChannelPack` action — bundle 2+ owned channels into a pack with shared monthly fee. Synergy: pack subscribers = avg(channel subs) × 0.30 × (1 + 0.10 × N channels).
- New `tickChannelPacks` — weekly subscriber growth based on combined programming (10+ titles → +1.5%/wk, fewer → slower or attrition) and revenue (subs × fee ÷ 4 credited weekly).
- UI: "CREATE CHANNEL PACK (BUNDLE)" button in My Channels tab (appears when ≥2 channels owned). Pick channels, set bundle fee. Existing packs listed with revenue and delete option.

### Inbound Channel Licensing (player channel buys rival movies)
- `quoteChannelContentLicense` and `proposeChannelContentLicense` actions. Player pays rival studio cash upfront for rights to broadcast for N years. Accepts if asking ≥ 80% of fair (~12% of BO × years multiplier); otherwise rival counters.
- Movies are added to channel's `programmingMovieIds` on accept.
- UI: "License Content" button on each owned channel → modal picks rival, years, films, asking fee, shows fair value, submit. Accept-counter / reject-counter flow via `acceptChannelContentCounter` / `rejectChannelContentCounter`.

App bundles cleanly (911 modules — 2 new pages added).

## Architecture Notes
- App is a **frontend-only Expo Router** game with state in `AsyncStorage` (via `src/game/state.tsx`)
- Sim engine: `src/game/sim.ts` (~4000 lines) — single-source-of-truth for week tick, BO, licensing, festivals, cinemas
- Types: `src/game/types.ts`
- Backend (`backend/server.py`) is a minimal FastAPI stub (not used by gameplay)
- No external API integrations (no LLM, no auth, no DB)

## Test Data
- New Studio button generates a default studio with seed talents, rivals, franchises, audience segments via `newGame()` in `sim.ts`.
