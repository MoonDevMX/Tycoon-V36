# Tycoon V43 — Session PRD (Inherited from V42d)

## Inheritance
- V42d branch cloned from `MoonDevMX/Tycoon-V36.git` (V42 branch). 40+ agents of prior work preserved.
- All P0/P1/P2 from HANDOFF_V42d.md carried forward + new user requirements (this session).

## Session Status: ✅ COMPLETE (with balance-tuning pass deferred)

## What Shipped This Session

### NEW Requirements (user-driven)
- ✅ Weekly Recap Modal — auto-show + accumulate across multi-week sims
- ✅ Studio Stats history (`/financials`) — 200-week rolling persistent history
- ✅ Outflow economy — streaming server costs, TV broadcast costs, marketing, full ledger
- ✅ Ad support for streaming (per-tier toggle) + TV ad programming ratio with audience attrition

### P0 (carried from V42d)
- ✅ Whole-Network single-deal licensing (sim + outbound UI; inbound sim ready, UI pending)
- ✅ Cinema Manager extended auto-deals (auto-schedule released movies in idle cinemas)
- ✅ TV Manager extended auto-deals (license own movies to own channels for free)
- ✅ Series ↔ Movie creator parity — series creator already shows acceptance probability; full salary-counter-offer remaining as polish

### P1
- ✅ Marketing budget expansion to: streaming services, TV channels, cinemas, cable networks, TV series
- ✅ Marketing actually boosts subscriber growth (not just a cost) for streaming + TV channels

### P2
- ✅ Channel search/filter in Networks tab
- ⏳ Save slot improvements (auto-save toggle, export/import) — pending

## Architecture (unchanged)
- React Native + Expo SDK 54, expo-router, AsyncStorage.
- FastAPI backend present but unused (this is an OFFLINE app).
- Game logic: `src/game/sim.ts` (pure functions), state in `src/game/state.tsx` (React Context), ledger in `src/game/ledger.ts` (NEW).
- 3-edit pattern for new sim actions (sim.ts → state.tsx → screen).

## Files Touched
- `src/game/types.ts` — 6 new entity-marketing fields, 2 streaming ad fields, 3 GameState fields, 3 new interfaces (WeeklyLedger, WeekHistoryRecord, PendingRecap)
- `src/game/sim.ts` — ~400 LOC added: ledger plumbing, cost+ad logic, marketing growth boost, whole-network licensing, ad/marketing setters, extended manager auto-deals, TV series marketing deduction
- `src/game/state.tsx` — 8 new context methods + dismissRecap
- `src/game/ledger.ts` — **NEW MODULE**
- `src/ui/WeeklyRecapModal.tsx` — **NEW**
- `app/financials.tsx` — **NEW**
- `app/dashboard.tsx` — Financials button, WeeklyRecapModal mount, manager-proposal banner
- `app/streaming/[id].tsx` — ad toggle per tier + marketing chips
- `app/tv-networks.tsx` — channel search, whole-network deal modal, ad-ratio + marketing chips on owned channels, cable marketing chips, new proposal kind support
- `app/cinemas.tsx` — marketing chips on each cinema card, V2 manager approval, cleaned duplicated styles

## Implementation Phases (completed)
- ✅ A: Type definitions + ledger plumbing + new cost/ad/marketing fields
- ✅ B: Inject ledger into tick functions, add streaming server cost, TV broadcast cost, ad revenue
- ✅ C: Weekly Recap Modal + Studio Stats history screen
- ✅ D: Series ↔ Movie creator parity (acceptance prob shown; salary counter-offer polish remaining)
- ✅ E: P0 whole-network licensing (full sim, outbound UI) + extended manager auto-deals
- ✅ F: P1/P2 wins — entity marketing on all 5 entity types, channel search, marketing growth boost
