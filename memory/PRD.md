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

## Phase 2 — Still Pending (TV Features)
- **#3** TV Series creation in Movie Creator
- **#6** TV Networks full system with regions / channel packs / audience split
- **#8** TV release windows (0/4/8/12w)

## Architecture Notes
- App is a **frontend-only Expo Router** game with state in `AsyncStorage` (via `src/game/state.tsx`)
- Sim engine: `src/game/sim.ts` (~4000 lines) — single-source-of-truth for week tick, BO, licensing, festivals, cinemas
- Types: `src/game/types.ts`
- Backend (`backend/server.py`) is a minimal FastAPI stub (not used by gameplay)
- No external API integrations (no LLM, no auth, no DB)

## Test Data
- New Studio button generates a default studio with seed talents, rivals, franchises, audience segments via `newGame()` in `sim.ts`.
