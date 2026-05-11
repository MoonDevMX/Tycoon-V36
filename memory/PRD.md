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

## Phase 2 — TV Features (PENDING NEXT ITERATION)
- **#3** TV Series creation (Prequels/Spinoffs/Sequels/Direct-Streaming/Direct-TV/Hybrid; per-season aggregate; renew seasons; license)
- **#6** TV Networks page — full simulation (regions NA/EU/LATAM/Asia/Oceania/Africa; Public/Cable/Premium tiers; channel packs; AI studio licensing; audience-split affecting streaming popularity)
- **#8** TV Show release logic — same window mechanics as hybrid (0/4/8/12 weeks)

## Architecture Notes
- App is a **frontend-only Expo Router** game with state in `AsyncStorage` (via `src/game/state.tsx`)
- Sim engine: `src/game/sim.ts` (~4000 lines) — single-source-of-truth for week tick, BO, licensing, festivals, cinemas
- Types: `src/game/types.ts`
- Backend (`backend/server.py`) is a minimal FastAPI stub (not used by gameplay)
- No external API integrations (no LLM, no auth, no DB)

## Test Data
- New Studio button generates a default studio with seed talents, rivals, franchises, audience segments via `newGame()` in `sim.ts`.
