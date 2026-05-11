# 🎬 Movie Tycoon — V37c Handoff Doc

> **Audience:** The next Emergent AI agent picking up this codebase from a previous one.
> This is the source-of-truth feature map as of V37c (May 2026).
> Read **§ TIPS FOR NEXT AGENT** before touching anything.

---

## 🧱 Tech Stack & Architecture

- **Frontend-only Expo React Native app** (TypeScript, expo-router file-based routing)
- **State**: single `GameState` React Context (`/app/frontend/src/game/state.tsx`) persisted to AsyncStorage
- **Sim engine**: pure functional weekly tick in `/app/frontend/src/game/sim.ts` (~4830 lines — ⚠️ huge)
- **Types**: `/app/frontend/src/game/types.ts` (>720 lines)
- **Seed data**: `/app/frontend/src/game/data.ts` (~1000 lines)
- **No backend, no DB, no third-party integrations** (the `/app/backend/` FastAPI is the platform's default skeleton and unused by the game)
- `WEEKS_PER_YEAR = 48`
- Currency: `state.player.cash` in **$B (billions)**; most movie/series budgets handled internally in **$M** then `/1000` to apply to cash
- Theme: bright cyan page background (`T.bg = #3FB6D9`) with dark grey cards (`T.cardDark = #1E1F23`). Section headers are dark bars with cyan left-edge accent (updated in V37b)
- Repo of record: `https://github.com/MoonDevMX/Tycoon-V36.git` (was V36 at start of session, now should be tagged V37 / V37c after push)

---

## 🆕 V37 → V37c — What was changed by the **previous (Claude Sonnet 4.5)** agent

### V37 — Negotiation core + TV in franchises

1. **Negotiation logic rewrite (the "backwards" bug)** in `sim.ts → aiTradeResponse` + `counterIPOffer`
   - Previously AI counter target was anchored on **freshly recomputed fair value**, so when the player compromised toward the AI, the AI's target stayed put or drifted away → felt punitive.
   - Now: AI anchors on **its own previous counter (`lastAiPriceB`)** and can only move toward the player. Auto-accept when player crosses AI's last position. 50% gap reduction per round.
   - Acceptance band: within 2% of fair = auto-accept. Hard reject < 50% of fair.
   - Sites updated: `resolveFranchiseAi`, `resolveBulkCatalogAi`, `counterIPOffer` (multi-dimensional: feeM, boPercent, merchPercent).
   - 6/6 unit tests verified by testing agent (sell: 110→102.5→103.75 → accept at 102; buy: 90→97.5→96.25 → accept at 98).

2. **TV Series Detail Page** — NEW file `/app/frontend/app/series/[id].tsx`
   - Header, stats (seasons / released / avg score / total budget), distribution (network + streaming + hybrid window), cast & crew section, per-season cards with score bars
   - RENEW SEASON modal (eps + budget)
   - **CANCEL SERIES** action with confirm modal — calls new `cancelTVSeries` in `sim.ts` that salvages 30% of remaining season budget and unlocks cast (2-week cooldown).

3. **Franchise → TV Series integration** in `franchise/[id].tsx`
   - New SERIES stat in header row alongside FILMS / AWARDS / CAREER BO / INVESTED
   - "TV Series" section between Films and the rest of the page, listing all `tvSeries.filter(s => s.franchiseId === id)` with status pills (in-prod / aired / cancelled)
   - "TV Series" button in **Expand Franchise** actions → routes to `/create-series`

4. **Series Creator parity-lite** in `create-series.tsx`
   - Cast picker shows: avatar (Avatar component from `ui/components`), name, ★fame, skill, TV salary breakdown, color trait badge, and an **acceptance chip** ("✓ Will sign" / "🤝 Considering" / "✗ Rejects")
   - Writer/Director rows enriched the same way
   - **Cast Chemistry preview** with colored dots + bonus %

5. **Removed "Streaming Series" category** from External IP marketplace (it was scrapped in favor of direct streaming-service licensing)
   - Removed from category chip list in `external-ip.tsx`, removed from URL param whitelist, added helpful note
   - Franchise "License to Other Streamers (Marketplace)" button → rewired to **"License to Rival Streamers"** which uses direct franchise broadcast (the `offerRivalOpen` modal in `franchise/[id].tsx`)

### V37b — Visible bug pass

6. **SectionHeader readability fix** (`src/ui/components.tsx`) — replaced thin cyan top/bottom borders with solid dark bar + bold left-edge cyan accent + larger padding. Section titles now pop against the cyan page bg on all pages.

7. **Removed leftover "Streaming series" copy** from franchise "License IP (Spin-offs)" subtitle.

8. **TV cast "Insulting offer" false-reject fixed** — `calculateAcceptance` now takes optional `expectationMultiplier` (default 1.0). Series Creator passes `0.6` so TV salary (60% of movie rate) compares against TV-rate expectations, not full movie expectations. Predictor is now accurate.

9. **Streaming-license expiry visible on franchise page** — each carrying service row shows either `Licensed-in · expires W##/Y####` (with "EXCLUSIVE" flag when applicable) or `Owned catalog (no expiry)` / `Rival's owned (wait for unwind)`.

10. **Cinema Quick Bulk modal cropping fixed** — converted from bottom-sheet (`justifyContent: 'flex-end'` + capped `maxHeight: 92%`) to a **full-screen safe-area sheet** with both top & bottom insets. Upgrade/Rename/Pricing toggle chips no longer cut off by status bar.

### V37c — Bulk cinema pricing + franchise broadcast

11. **Cinema Quick Bulk → "Pricing" mode** (3rd chip alongside Upgrade / Rename) — mass-set ticket-price level (value/standard/premium), food level (none/basic/premium/gourmet), and merch level (none/basic/premium) across N cinemas. Filter is idempotent: only applies to cinemas whose current preset differs.

12. **Franchise broadcast fair-value bug** — `quoteFranchiseBulkValueB` was delegating to `quoteFranchiseBulkLicense` which errors with "You already own this franchise" when player owns it → returned $0 → AI insta-rejected every outbound offer because `ratio = 0/X → hard reject`. **This is also why outbound offers never appeared in `/offers`** — they were being rejected before they got there. Now computes value math directly.

13. **Exclusivity toggle on franchise broadcast** — yellow chip "OPEN" ↔ "EXCLUSIVE". Toggling on auto-bumps asking price by +25% and passes `exclusivity: true` through to `proposeBulkCatalogLicense`.

---

## ✅ IMPLEMENTED FEATURES (full inventory)

### 1. Studio Setup & Game State
- New Studio flow (`/app/index.tsx`) — pick name + starting cash (1B / 3B / 10B / 25B)
- Dashboard (`/app/dashboard.tsx`) — central hub with week/year clock, cash, weekly tick controls (1w / 4w / 12w / 1yr)
- Save/Load/Reset game state via AsyncStorage
- News Log — last 100 events; color-coded (release / license / production / studio / red)

### 2. Movie Creation (`/app/create-movie.tsx`)
- Title, genre (12 genres), audience rating (G/PG/PG-13/R), description, plot generator
- Budget tiers (Indie → Mid → Tentpole → Blockbuster)
- Cast & Crew picker: Writer, Director, Lead Actor, Lead Actress, Support Actor, Support Actress
  - Salary base + BO % deal types (`contractTerms`, `dealTerms` in `sim.ts`)
  - Talent availability checks (retired / cooldown / locked)
  - Chemistry bonuses, genre fit bonuses, color trait synergies
  - **"Open Full Negotiation" button** that routes to per-talent negotiation page
- Release strategy: Wide Theatrical / Streaming / Hybrid
  - Hybrid window: 0w / 4w / 8w / 12w
- Holiday slot bonuses (`holidayFor` in `data.ts`)
- Talent locking: `inProductionMovieId` until release + 3-week cooldown

### 3. Talent Database (`/app/talent.tsx`)
- 4 roles: writer / director / actor / actress
- Stats: fame ★ (1–5), skill (0–100), salary $M, color traits, retired
- Hire / fire / contract negotiation
- Genre affinity & arc bonuses
- Availability windows + cooldowns

### 4. Current Movies (`/app/current-movies.tsx` + `/app/movie/[id].tsx`)
- Three buckets: In Production / Released / On Hold
- Hold/unhold movie before release
- Set release date manually or auto
- View box office, critic score, audience score, ROI
- Movie detail page with full breakdown

### 5. Marketing (`/app/marketing/[id].tsx`)
- Per-movie weekly marketing budget allocation across pre-release weeks
- Auto-marketing: `computeOptimalMarketingAllocation` distributes optimally
- Bulk auto toggle for all in-production
- Buzz drives opening weekend multipliers

### 6. Cinema Distribution
- 30 cinema chains = 5 per region × 6 regions (`CINEMA_CHAINS` in `data.ts`)
- Cinema deals page (`/app/cinemas.tsx`) — Deals / Manager / My Cinemas tabs
  - Negotiation: rev-split %, weeks, exclusivity
  - `signCinemaDeal`, `bulkSignCinemaDeals`, `generateCinemaProposals`
- **Cinema Manager** — auto-suggests inbound deals (rival cinemas → player movies)
- Auto cinema scheduling on release (`scheduleMovieInCinemas`)
- Owned Cinemas (My Cinemas tab)
  - Build cinemas (`buildOwnedCinemas`) by region with cost tiers (`OWNED_CINEMA_SPECS`)
  - Amenities (`AMENITY_SPECS`) — IMAX, Dolby, Recliners, Food Court, Arcade, VIP, etc.
  - Customization: ticket prices, food, merch levels (`TICKET_PRICE_SPECS`, `FOOD_SPECS`, `MERCH_SPECS`)
  - **Quick Bulk modal — 3 modes: Upgrade / Rename / Pricing** (V37c)
  - Rename / demolish individual locations
  - Schedule movie runs in owned cinemas
- Cinema supplier deals — rival studios route their releases through your cinemas

### 7. Festivals (`/app/festivals.tsx`)
- 5 templates: Cannes, Sundance, Berlin, Venice, Toronto (`FESTIVAL_TEMPLATES`)
- Bid on festival lots (`placeFestivalBid`)
- Win → prestige boost + critic score boost + cinema interest

### 8. Streaming Services (`/app/streaming.tsx` + `/app/streaming/[id].tsx`)
- Launch player streaming service with custom name (`launchPlayerStreamingService`)
- Tier system — Basic / Standard / Premium with custom pricing (`defaultTiers`)
- Add owned movies to tiers (`addMovieToStreaming`, `setMovieTierAccess`)
- License rival movies (`licenseMovieToStreaming`, `negotiateMovieLicense`, `renewLicense`)
- Subscriber dynamics (`recomputeStreamingSubs`) — content quality drives churn/growth
- Bulk licensing modal
  - Per-movie OR future-releases OR franchise-bulk modes
  - `signBulkLicenseDeal`, `quoteBulkLicenseDeal`, `signFranchiseBulkLicense`

### 9. Franchises (`/app/franchises.tsx` + `/app/franchise/[id].tsx`)
- Auto-created when sequel/prequel/spinoff is greenlit
- Popularity 0–100 affects future film revenue
- Brand chain: Original → Sequel → Prequel → Spinoff
- Franchise trading (`proposeFranchiseTrade`, accept/counter/reject)
- Franchise bulk catalog license to rivals (`signFranchiseBulkLicense`)
- **V37**: TV Series section (linked series with status pills)
- **V37b**: Streaming-license expiry display
- **V37c**: Outbound broadcast modal with EXCLUSIVE toggle + non-zero fair value

### 10. IP & Catalog Trading
- External IP licensors (Marvel/DC-style brands) — `seedExternalLicensors`, `quoteIPLicenseFee`
- Outbound IP listing — list YOUR IP as available to rivals
- Inbound IP offers from rivals
- Bulk catalog licensing between studios
- Studios market (`/app/rivals.tsx`)
- **V37**: "Streaming series" category removed; replaced by direct franchise broadcast

### 11. AI Rivals
- 5 AI studios (`RIVAL_NAMES`, `STUDIO_LOGOS`)
- Produce competing movies (`aiBudgetForRating`)
- React to player IP listings with bids
- Buy bulk catalog licenses
- Cinema deal proposals from rival side
- ⚠️ Currently do NOT trade with each other (see § MISSING)

### 12. TV Networks 📺
- 30 seeded networks across 6 regions × 3 kinds (`TV_NETWORKS_SEED`)
  - Public (free-to-air, high subs, low fees)
  - Cable (mid subs, mid fees)
  - Premium (low subs, high fees)
- License movies to networks — full negotiation (`proposeTVNetworkDeal`, accept counters)
- Launch your own channels (`createPlayerTVChannel`)
- Channel programming, monthly subscription fees
- Cable distribution deals — up to 4 boosts per channel +15% subs each
- Channel Packs — bundle 2+ owned channels (`createChannelPack`)
- Inbound content licensing — buy rival movies to programme your channels
- V36: Rename / Close channels (`renameTVChannel`, `deleteTVChannel`)

### 13. Cable Providers 📡
- 24 providers = 4 per region × 6 regions (`CABLE_PROVIDERS_SEED`)
- 3 tiers: Budget / Standard / Premium
- Recurring carriage deals — $/sub/month negotiable
- `tickCableCarriage` in `simulateWeek` pays weekly
- Negotiation modal in Cable tab of `/app/tv-networks.tsx`
- Early termination = 10% remaining-revenue penalty

### 14. TV Series 📼
- Create Series (`/app/create-series.tsx`)
  - 1–5 seasons × 6–22 episodes × $10M+ per season
  - Brand: Original / Sequel / Prequel / Spinoff
  - Optional franchise linkage
  - Release strategy: TV / Streaming / Hybrid
  - Hybrid 0w / 4w / 8w / 12w window
  - TV-first vs Streaming-first toggle
  - Cast & Crew picker (V37: avatar + acceptance chip + chemistry)
- Production tick (`tickTVSeries` in `sim.ts`)
  - `seasonProductionWeeks(eps) = max(18, 12 + eps × 1.5)` — 3× slower than movies
- My Series page (`/app/series.tsx`) — list with progress bar / cast / hybrid label
- **V37: Series Detail Page** (`/app/series/[id].tsx`) — renew + cancel
- Network license fee on TV release
- Streaming subscriber boost on streaming/hybrid release
- Franchise popularity boost (+2)

### 15. Bulk Operations
- `bulkSignCinemaDeals`
- `bulkLicenseMoviesToService`
- `setMarketingAutoBulk`
- Bulk catalog & franchise bulk deals
- **V37c**: Cinema Quick Bulk Pricing

### 16. UI / UX Polish
- Theme constants in `/app/frontend/src/ui/theme.ts`
- Reusable components in `/app/frontend/src/ui/components.tsx` (GreyButton, TopBar, SectionHeader, NeonStat, Avatar)
- Custom alert helper `/app/frontend/src/ui/ui-alert.tsx` (web + native)
- NegotiationModal shared component
- **V37b**: Section headers redesigned (dark bar + cyan accent)

---

## 📦 STATE SHAPE (`GameState` in `types.ts`)

```ts
GameState {
  player: Studio
  rivals: Studio[]
  movies: Movie[]
  talents: Talent[]
  franchises: Franchise[]
  streamingServices: StreamingService[]
  licenses: LicenseOffer[]
  festivals: Festival[]
  cinemaDeals: CinemaDeal[]
  cinemaProposals: CinemaProposal[]
  ownedCinemas: OwnedCinema[]
  cinemaSupplierDeals: CinemaSupplierDeal[]
  externalLicensors: ExternalLicensor[]
  externalIPs: ExternalIP[]
  externalIPOffers: ExternalIPOffer[]
  ipOffers: IPOffer[]
  outboundIPListings: OutboundIPListing[]
  outboundIPBids: OutboundIPBid[]
  bulkCatalogOffers: BulkCatalogOffer[]
  franchiseOffers: FranchiseOffer[]
  bulkLicenseDeals: BulkLicenseDeal[]
  tvNetworks: TVNetwork[]
  tvNetworkDeals: TVNetworkDeal[]
  tvSeries: TVSeries[]
  channelPacks: ChannelPack[]
  channelContentLicenses: ChannelContentLicense[]
  cableProviders: CableProvider[]
  cableCarriageDeals: CableCarriageDeal[]
  newsLog: NewsItem[]
  week, year, cash, etc.
}
```

---

## ❌ MISSING / KNOWN GAPS

### 🔴 P0 — User explicitly asked for these (in this order of frustration)

1. **AI ↔ AI inter-studio dealing** — User: "ALL STUDIOS SHOULD BE ABLE TO NEGOTIATE BETWEEN EACH OTHER AND USER IN MOVIES, FRANCHISES, CROSSOVERS, LICENSING EXCLUSIVES MULTIPLE LICENSING STREAMING EXTERNAL IP AND NEGOTIATE WITH TV NETWORKS AND CINEMAS." Currently AI rivals only react to player-initiated offers. They never propose to each other. **Biggest item by far** — needs new sim ticks like `tickAIInterStudioDeals(state)` that runs each week to spawn cross-rival offers.

2. **Streaming-service tier content gating actually enforced** — Tiers exist (`isExclusive`, `tierMovieIds`, `movieTierAccess`) but the subscriber-routing math in `recomputeStreamingSubs` may not actually gate content by tier. User: "STREAMING SERVICES SEEM TO NOT CONTENT GATE THEIR CATALOG BY TIERS DESPITE EXISTING."

3. **AI rival streaming services don't make their own TV series** — Extend AI tick to spawn `createTVSeries` calls for rivals based on their cash + franchise lineup.

### 🟡 P1 — Should-haves (user-mentioned)

4. **TV Series cast picker → opens full per-talent negotiation tab** (same as movie creator's "Open Full Negotiation" button)
   - Currently series uses fixed 60% rate via `t.salary * 0.6`. No salary/BO%/contract-type negotiation.
   - Need new sim plumbing for `signNegotiatedTVContract` and a `/negotiate-tv?talentId=&seriesId=` route.

5. **TV Series renewal as renegotiation** — currently `renewTVSeries` just greenlights a new season at picked budget; user wants cast renegotiation each season.

6. **TV / Cable Manager** (like Cinema Manager) — optimal-deal suggester for inbound + outbound network/cable deals based on the player's current channel lineup. Surfaces "your owned channels could be on Provider X for $Y" + "Network Z would license your movie M for $N".

7. **Cinema Manager — outbound** — surfaces "your owned cinemas could supply Studio X" proposals (like the existing inbound CinemaProposal flow but in reverse).

8. **Bulk licensing for TV networks / cable providers** — currently one-deal-at-a-time. Needs multi-select + apply-to-many bulk modal like Cinemas has.

9. **TV network / cable counter-from-player keyboard input** — current flow only supports Accept / Reject on AI counters. Need a third "counter back with custom fee" action wired to new sim functions (`counterTVNetworkCounter`, `counterCableCarriageCounter`).

### 🟢 P2 — Backlog

10. Network "Discover" tab — see what rival studios' TV series are airing
11. TV series cast performance — cast skill currently doesn't affect series avgScore (pure random 55–90)
12. Audience segments for TV — TV ignores demographics
13. TV series renewal AI — auto-cancel if avgScore < 50
14. Multi-territory TV networks — currently single-region only
15. Cable Providers analytics page — `lifetimeRevenueB` tracked but no dedicated screen
16. Channel inbound licensing → network-wide refactor — currently per-channel, user wants per-network

### 🔴 Tech Debt / Refactoring

- `/app/frontend/src/game/sim.ts` is ~4830 lines — needs splitting:
  - Suggested: `sim/movies.ts`, `sim/cinemas.ts`, `sim/streaming.ts`, `sim/tv.ts`, `sim/festivals.ts`, `sim/talent.ts`, `sim/cable.ts`, `sim/negotiation.ts` (shared `aiTradeResponse`)
  - High risk — `simulateWeek` orchestrates ~25 sub-ticks in specific order. Test thoroughly.
- **`cinemas.tsx` is now 1547 lines** (flagged by testing agent) — split into `app/cinemas/deals.tsx`, `manager.tsx`, `mine.tsx`.
- `newsLog` type mismatch — `GameState.newsLog` typed as `{week, year, text}[]` but actual entries use `{id, week, year, kind, title, detail, color}`. Compiles with TS errors but works at runtime.
- `SafeAreaView` from `react-native` — code uses `edges` prop which only exists on `react-native-safe-area-context`. Pre-existing TS errors.
- Inconsistent currency units — some functions use $M, others $B. Should standardize.
- ESLint can't parse `import type {...}` and `Record<>` generics in some files (config quirk). Use Babel parser to verify: `node -e "require('@babel/parser').parse(...)"`.

---

## 🗂 KEY FILE MAP

```
/app/frontend/
├── app/
│   ├── index.tsx                      # New game / load game
│   ├── setup.tsx                      # Starting cash picker
│   ├── dashboard.tsx                  # Main hub
│   ├── create-movie.tsx               # Movie greenlight
│   ├── create-series.tsx              # V37: avatar+acceptance chip+chemistry
│   ├── current-movies.tsx
│   ├── movie/[id].tsx
│   ├── marketing/[id].tsx
│   ├── negotiate.tsx                  # Per-talent contract negotiation (movie only)
│   ├── talent.tsx
│   ├── streaming.tsx
│   ├── streaming/[id].tsx
│   ├── streaming/launch.tsx
│   ├── cinemas.tsx                    # V37c: Quick Bulk Pricing mode (⚠️ 1547 lines)
│   ├── festivals.tsx
│   ├── franchises.tsx
│   ├── franchise/[id].tsx             # V37: TV series section + V37c: exclusivity toggle
│   ├── rivals.tsx                     # "Studios" market
│   ├── external-ip.tsx                # V37: "Streaming series" category removed
│   ├── tv-networks.tsx                # 4 tabs: Networks / Deals / Mine / Cable
│   ├── series.tsx                     # List page (cards link to detail)
│   ├── series/[id].tsx                # V37 NEW — detail page with renew + cancel
│   ├── offers.tsx                     # Deals & Offers (all pending negotiations)
│   ├── awards.tsx
│   ├── calendar.tsx
│   ├── _layout.tsx
│   └── +html.tsx
├── src/
│   ├── game/
│   │   ├── sim.ts                     # ⚠️ 4830 lines — V37 negotiation rewrite + V37 cancelTVSeries (bottom)
│   │   ├── state.tsx                  # React Context provider
│   │   ├── types.ts                   # All TS interfaces
│   │   ├── data.ts                    # All seed data + helpers
│   │   ├── marketing.ts               # Marketing curve calcs
│   │   └── draft.tsx                  # Pre-greenlight draft state
│   └── ui/
│       ├── theme.ts                   # Color tokens
│       ├── components.tsx             # V37b: SectionHeader redesigned
│       ├── NegotiationModal.tsx       # Shared negotiation modal
│       └── ui-alert.tsx               # Cross-platform alert
```

---

## 🎯 TIPS FOR NEXT AGENT (READ THIS FIRST)

### Don't break what works
1. **Don't rewrite `sim.ts`** — append new functions at the bottom. The order of operations in `simulateWeek` is delicate.
2. **State updates must be immutable** — every action returns `{ state: newState, error? }`. Never mutate.
3. **Test by playing 50+ weeks** — many bugs only emerge after multi-week ticks (talent unlock, license expiry, carriage revenue, franchise auto-creation).
4. **News log format**: `{ id: uid('news'), week, year, kind, title, detail, color }` — TS will complain (type is wrong) but runtime is happy.
5. **`uid(prefix)` helper** in `data.ts` — always use it for new IDs.
6. **`WEEKS_PER_YEAR = 48`**, not 52. Watch the wrap-around math.
7. **Currency**: `state.player.cash` is in $B. Most function args take $M for budgets but convert internally. Read carefully — the type system doesn't enforce this.

### Negotiation patterns (V37)
- For ANY new AI counter logic, **anchor on AI's last position** (`lastAiPriceB`), not freshly-recomputed fair. Otherwise you'll reintroduce the "drift-away" bug.
- Pattern in `aiTradeResponse`:
  ```ts
  const aiPrev = lastAiPriceB ?? (aiIsSeller ? fair * 1.05 : fair * 0.95);
  let newPrice = aiPrev + (priceB - aiPrev) * 0.5;
  if (aiIsSeller) newPrice = Math.min(Math.max(newPrice, aiFloor), aiPrev);
  else newPrice = Math.max(Math.min(newPrice, aiFloor), aiPrev);
  ```
- Auto-accept when player crosses AI's last counter (great deal).

### Outbound flows
- When the player is the SELLER (outbound), `fromStudioId === playerId`. Always pass `fromRivalStudioId: state.player.id` to `proposeBulkCatalogLicense`.
- Functions like `quoteFranchiseBulkLicense` short-circuit if player owns the franchise. **For outbound, compute the math directly** or use the bypass like `quoteFranchiseBulkValueB` (V37c fix).
- If you build any new "broadcast" action, verify it actually reaches `/offers` — the dashboard's `bulkCount` filter is `(o.fromStudioId === playerId || o.toStudioId === playerId) && status === 'pending'`.

### UI patterns
- **Page bg is bright cyan** (`T.bg`). Always render content in dark cards (`T.cardDark`) and use `<SectionHeader>` for groupings — the dark bar + cyan accent gives proper contrast.
- **All interactive elements need `testID`** in kebab-case. Testing agent relies on these.
- **Modals**: prefer full-screen safe-area sheets over bottom-sheets when there's a lot of content. Bottom-sheets with `maxHeight: 92%` get cropped on tall content (V37b lesson).
- **Avatar component** from `src/ui/components.tsx` — pass `skin`, `hair`, `hairStyle`, `facialHair` props. Don't fall back to a colored dot for new talent UIs.
- **Acceptance chip pattern**: green for accept, yellow for considering, orange for reject. Use `calculateAcceptance(talent, numMovies, upfront, boPercent, expectationMultiplier)` — pass `0.6` for TV.

### Environment
- **Restart expo after sim.ts changes**: `sudo supervisorctl restart expo`. Bundle takes 30-60s.
- **Persistent state** — game saves automatically to AsyncStorage. To force fresh game during testing, navigate to `/` and click "New Studio" (goes to `/setup`).
- **Preview URL**: read from `frontend/.env` → `EXPO_PACKAGER_PROXY_URL`. Don't hardcode.
- **Babel parser is the source of truth** for "does this TS compile" — ESLint chokes on `Record<>` generics in some files. Run:
  ```bash
  node -e "require('@babel/parser').parse(require('fs').readFileSync('PATH','utf8'),{sourceType:'module',plugins:['typescript','jsx']}); console.log('OK')"
  ```
- **expo-router file-based routing**: every file in `/app/frontend/app/` is a route. `[id].tsx` is a dynamic segment.

### Testing
- **Always use the `testing_agent_v3_expo` after non-trivial UI changes.** It will catch missing imports (it caught my `TICKET_PRICE_SPECS` regression mid-flight) and red-screen errors that lint won't.
- Give the testing agent full context — original problem statement + exact file paths + how to seed test state (e.g., "Start at /, click New Studio, pick 10B").
- The testing agent runs at mobile viewport 390×844 by default.

### Version markers
- Use `// V38 — ` comments for new additions. Current is V37c (May 2026).
- Bump version markers when shipping features so future agents can grep history.

### Coordination with user
- The user prefers: terse next-step bullets, no over-engineering, no upsells.
- When they say "do what you can with N credits", prioritize visible bugs over polish.
- **They will refill credits** if you make demonstrable progress — don't choke on small budgets, ship one solid thing.
- Screenshots from user phone are the source of truth for visible bugs — analyze them carefully (the cropped Quick Bulk modal was a top issue from one such screenshot).

### Build & deploy
- GitHub repo: `https://github.com/MoonDevMX/Tycoon-V36.git` (still named V36 but contains V37c)
- For APK/IPA: direct user to the **Emergent publish button** (top right corner). Don't try EAS CLI.
- For Git push: direct user to "Save to GitHub" feature in the Emergent UI.

---

## 🧪 V37 Negotiation Unit Tests (still in `/app/backend/tests/negotiation_logic_test.js`)

Run with: `node /app/backend/tests/negotiation_logic_test.js`

Covers:
- SELL flow convergence (110 → 102.5 → 103.75 → accept at 102)
- BUY flow convergence (90 → 97.5 → 96.25 → accept at 98)
- 3-round multi-step convergence
- Auto-accept when player crosses AI's last counter
- Hard reject for absurd offers (<50% of fair)

Add new tests here when extending `aiTradeResponse` for new domains.

---

## 📍 RECOMMENDED NEXT TASKS (in order of impact ÷ cost)

1. **TV/Cable counter-from-player keyboard input** (small surgical sim + UI) — directly resolves user complaint about asymmetric negotiation, ~1-2 sessions.

2. **Split `cinemas.tsx` (1547 lines)** into `app/cinemas/deals.tsx`, `manager.tsx`, `mine.tsx` — flagged by testing agent, makes future cinema features easier. ~1 session.

3. **AI rival streaming services produce TV series** — extend `tickTVSeries` to spawn AI productions. Makes the world feel alive. ~1-2 sessions.

4. **TV/Cable Manager** (optimal-deal suggester) — mirrors existing Cinema Manager pattern. ~2 sessions.

5. **Cinema Manager outbound** + bulk TV/cable licensing — completes the "every business has bulk + manager" theme. ~2-3 sessions.

6. **Streaming tier content gating** — sim-side enforcement of `isExclusive`/`tierMovieIds`. Likely needs subscriber-routing rewrite. ~2-3 sessions.

7. **AI ↔ AI inter-studio dealing** (the big one) — new weekly tick that spawns cross-rival deals across all 7+ deal types. Probably **3-5 sessions on its own**. Start with rival-to-rival movie licensing as a phased pilot, then expand to franchise/IP/cinema/network. Test extensively because it adds state-mutation surface area massively.

8. **TV Series cast full negotiation** + renewal renegotiation — adds `signNegotiatedTVContract` + `/negotiate-tv` route. ~2 sessions.

---

## 🙏 Handoff notes from Claude Sonnet 4.5 (the agent before you)

- The user is patient with budget but values **visible, repeatable progress** over deep refactors. Ship something user-visible each session.
- The negotiation fix (V37) was the highest-impact change I made — confirm with the user that it still feels right before extending. If they bring back the "AI moves away when I compromise" complaint, check whether new flows you add reuse `aiTradeResponse` correctly with the `lastAiPriceB` parameter.
- The `quoteFranchiseBulkValueB` returning 0 (V37c) was a **silent killer** — outbound offers were dying before reaching the offers page, making it look like the feature was broken. Watch for this pattern in other outbound flows (e.g., outbound channel content licensing).
- Cinemas screen at 1547 lines is a real risk — every edit gets slower. Push the split before adding manager-outbound + bulk-licensing.
- The user knows the game very well by now and will catch even small visual regressions in screenshots. Be careful with shared components (`SectionHeader`, `NegotiationModal`).

Good luck! 🎬
