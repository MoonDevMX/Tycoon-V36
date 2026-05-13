# Tycoon V43 — Session PRD (Inherited from V42d)

## Inheritance
- V42d branch cloned from `MoonDevMX/Tycoon-V36.git`. 40+ agents of prior work preserved.
- All P0/P1/P2 from HANDOFF_V42d.md carried forward + new user requirements (this session).

## NEW Session Requirements (User-driven, top priority)

### 1. Weekly Recap Modal (accumulating)
- After simulating a week (or multiple weeks), show a modal summarising:
  - Multi-week accumulation when user skips N weeks (sum across all skipped weeks).
  - Total revenue + breakdown by source:
    - **Owned**: cinemas (own), streaming (own), TV networks (own), cable carriage (player providers), channel packs.
    - **Licensed**: bulk catalog & franchise deals, TV network deals, External IP, crossovers.
  - Total costs + breakdown: server costs (streaming), infrastructure (cinemas), carriage costs (cable), broadcast costs (TV), production, marketing, royalties.
  - Net cash delta for the period.
  - Movies/series released, awards won, nominations received.
- Modal: closable; opens automatically post-sim; reopenable later.

### 2. Studio Stats — full history (P0 NEW)
- New "Studio Stats" screen accessible from My Studio.
- Per-week persistent history (last 200 weeks default).
- Charts for revenue vs costs over time, breakdowns, trends.

### 3. Outflow Money (Game changer)
- **Streaming server costs**: scaled by subs + catalog size.
- **TV network broadcast costs**: per-channel base + scaled by subs and programming. Public > cable > premium in raw cost-burden ratio (since public has no sub fees, must rely on ads).
- **Owned-cinema opex**: already exists, but now visible & tracked.
- **Player cable carriage costs**: already exists.
- Difficulty: sensible challenge — not crackhead, not sleepy. Managers help reduce micromanagement.

### 4. Ad Support
- **Streaming**: Per-tier `adSupported` toggle. When on, lower sub price + ad revenue stream.
- **TV channels**: `adProgrammingRatio` (0..1). Higher ratio = more ad revenue but audience attrition risk.

### 5. Unify Series Maker with Movie Maker (P0 carried over)
- Series creator gets full NegotiationModal UX: counter-offer salary/role, expectation display, acceptance probability.

## P0 (Carried Over from V42d)
- **Whole-network single-deal licensing**: one click licenses content to all sister channels in a rival network.
- **Cinema Manager auto-deals for owned cinemas**: schedule released movies, franchise re-runs.
- **TV Network Manager auto-deals**: license own content to own channels, adjust fees, more cable suggestions.

## P1
- Marketing expansion to TV series, channels, cable, streaming, owned cinemas.

## P2
- Channel search/filter in Networks tab.
- Save slot improvements (auto-save, export/import).

## Architecture (unchanged)
- React Native + Expo SDK 54, expo-router, AsyncStorage.
- FastAPI backend present but unused (this is an OFFLINE app).
- Game logic: `src/game/sim.ts` (pure functions), state in `src/game/state.tsx` (React Context).
- 3-edit pattern for new sim actions (sim.ts → state.tsx → screen).

## Implementation Phases (this session)
- **A**: Type definitions + ledger plumbing + new cost/ad/marketing fields.
- **B**: Inject ledger into tick functions, add streaming server cost, TV broadcast cost, ad revenue.
- **C**: Weekly Recap Modal + Studio Stats history screen.
- **D**: Series ↔ Movie creator parity via NegotiationModal.
- **E**: P0 whole-network licensing + extended manager auto-deals.
- **F**: P1/P2 quick wins (marketing entity-level lite, channel search).
