# 🎬 Movie Tycoon — V38 iter-2 Handoff Doc

**Audience:** Another Emergent AI agent picking up this codebase.
**Current state:** V38 iter-2 (May 11, 2026). Started this session at V38 base from the GitHub V38 branch and made two major rounds of changes (iter-1 = visible bugs fix; iter-2 = AI world dynamics + outbound license rules).
**Previous agent:** Claude Sonnet 4.5.
**Read § TIPS FOR NEXT AGENT before touching anything.**

---

## 🔗 Critical Resources

- **GitHub:** https://github.com/MoonDevMX/Tycoon-V36.git — branch **V38** (latest)
- **VS Code preview:** https://vscode-e33b2383-2285-4dd2-a03c-f4e4d8794f29.preview.emergentagent.com/ (password: `60660269`)
- **Preview URL:** read from `frontend/.env` → `EXPO_PACKAGER_PROXY_URL`
- Earlier handoff docs in repo: `/app/HANDOFF_V37c.md` (still mostly accurate for foundations)
- PRD: `/app/memory/PRD.md`

---

## 🧱 Tech Stack

- Expo SDK 54, React Native, TypeScript, **expo-router** file-based routing, frontend-only
- State: React Context (`src/game/state.tsx`) → AsyncStorage
- Sim: pure functional weekly tick in `src/game/sim.ts` (**~5230 lines** after V38 append)
- Types: `src/game/types.ts` (~724 lines)
- Seed: `src/game/data.ts` (~1040 lines)
- No backend / DB / 3rd-party (the `/app/backend/` FastAPI is unused skeleton)
- `WEEKS_PER_YEAR = 48`. Cash in $B, budgets often in $M internally.
- Theme: cyan page bg (`T.bg = #3FB6D9`), dark cards (`T.cardDark = #1E1F23`)

---

## 🆕 V38 iter-1 changes (visible bugs)

1. **B3 — Outbound franchise license broadcast race fixed.** New `broadcastBulkCatalogLicense(state, args)` in sim.ts creates all per-rival offers in ONE state transaction. Replaces the V37c UI loop that called `proposeBulkCatalogLicense` N times in a synchronous handler and read stale `stateRef.current` (only the last call would persist). Adds visible news entries: `📢 published…` headline + outcome summary.
2. **B4 — Create TV Series → Direct-to-TV** now only lists player's own channels (orange empty-state warning if none owned). The 30 worldwide seed networks no longer appear here.
3. **B1 — Cinema Bulk region filter.** Chips (`NA`, `EU`, `LATAM`, `ASIA`, `OCE`, `AFR`) now map to full strings (`North America`, ...) via `REGION_KEY_MAP`. Previously chips never matched any cinema.
4. **B2 — Streaming license offer modal cropping.** Wrapped the bottom-sheet in `<SafeAreaView edges={['top']}>` + `maxHeight: 88%` + scroll padding.
5. **R1/R2 —** Renamed "Broadcast / Open Market" → **"Publish Offer · License to Streaming Services"** across franchise modal + button.

## 🆕 V38 iter-2 changes (this round)

### Quick fixes
- **A.** Movie detail page → real "Publish Offer · License to Streaming" modal in `/app/movie/[id].tsx` (was dead `/external-ip` redirect). Single-movie broadcast via `broadcastBulkCatalogLicense({dealKind:'catalog', movieIds:[m.id], ...})`.
- **B.** AI **never auto-accepts player-published offers.** `resolveBulkCatalogAi` intercepts `decision.action === 'accept'` when `offer.fromStudioId === player.id` and rewrites to a counter at the player's exact price. Player must always click ACCEPT in Deals & Offers.

### Big work — AI World Dynamics ("Make the world alive")
Added 6 new tick functions to sim.ts (master wrapper: `tickAIWorldDynamics`) and wired into `tickWeek`:
- **📦 `tickAIInterStudioLicensing`** — rivals license 1–3 movie packs from each other
- **🏆 `tickAIInterStudioFranchiseTrades`** — cash-rich rivals buy hot franchises from peers
- **🚀/📉 `tickAIStreamingLifecycle`** — rivals launch new services & shut down failing ones
- **📺 `tickAIRivalTVSeries`** — rivals greenlight TV series using **same talent pool** (competes with player)
- **📡 `tickTVNetworksLicenseAI`** — neutral TV networks pay AI rivals to air their hits
- **🔒 `tickAIExclusivity`** — rivals occasionally lock hits as service exclusives

**Player monopolies preserved (per user direction):**
1. Building cinemas — player only
2. Launching new TV channels — player only (cable providers therefore only deal with player)

### Critical wiring bug fix (long-standing silent bug)
`simulateMultiple` was calling **raw `simulateWeek`** in a loop, bypassing `tickWeek`. This meant ALL V35+ tickers (TV networks, TV series, channel packs, cable carriage, supplier deals, owned cinemas, marketing manager, cinema proposals, …) AND new V38 dynamics were **dead during fast-forward**. One-line fix at `sim.ts:2347`.

### newsLog cap bump
Cap raised from 100 → 400 globally (63 sed-replaced occurrences) so V38 emoji entries survive in the news feed instead of getting flushed within 10 weeks.

### Verified via testing agent
- 4/5 V38 emoji flavors observed over 200-week fast-forward (📦 3, 🏆 17, 🚀 2, 📺 12)
- State grew: `tvSeries 0 → 133`, `streamingServices 4 → 14`, franchises spread across 14 distinct studios
- No crashes, no NaN, all rival cash finite & sane
- 📡 (TV networks license AI movies) was 0 at last full retest. Probability + filters loosened post-test but **not yet re-verified**

---

## 🔴🟡🟢 USER'S LATEST FEEDBACK (handle these next — verbatim intent)

User explicitly listed these as the next priorities, on top of the deferred items below:

### 🔴 P0 — Deals & Offers UX overhaul (the new spam-fest)
1. **Bulk Accept-All / Reject-All / Multi-select** on Deals & Offers page. Now that publish-offer works, AI rivals send back so many counters it spams the page. User wants:
   - Tap "Accept All" / "Reject All" buttons
   - Or multi-select checkboxes on each card with batch actions
2. **Show subject details on offer cards.** Current bulk offer cards just say "Bulk Catalog & License Offer" — user can't tell which franchise/movie is being licensed. Add the franchise name, movie title(s), or service name prominently on each card.

### 🔴 P0 — TV Network licensing is per-channel, should be per-network
3. Currently when user licenses content to their TV network, it goes per-channel which means user can't reshuffle programming between their own channels. Should be: license once to the network, then user assigns/reassigns programming across their channels freely.

### 🟡 P1 — Bulk movie licensing UX
4. **Keyboard input for "license top N movies"** in bulk licensing. Currently user must tap each movie one-by-one. Want:
   - Sort by recent / popularity / rating
   - Type a number N
   - Top-N auto-selected
   - Similar to the existing bulk licensing flow but with auto-pick

### 🟡 P1 — Manager AI optimization
5. **TV Network Manager** — should auto-find optimal deals (inbound + outbound) for player's channels:
   - Cable carriage deals
   - Licensing to other networks
   - Buying content from rivals
   - Same pattern as Cinema Manager
6. **Cinema Manager for OWNED cinemas** — proactively suggest deals with studios for player's own cinemas (not just for chain partnerships). Currently the suggestion only works for the partnered-chain side.

### 🟡 P1 — Movie scheduling cleanup
7. **Remove the "Schedule" button** on owned cinemas. User says it was "supposed to be scrapped" so movies release in sync with other cinema chains automatically. Verify the player intent — they want movies in owned cinemas to release on the same release date as the chain runs, not via manual scheduling.

### 🟡 P1 — TV Series Maker parity with Movie Creator
8. Cast/crew picker in Create TV Series still:
   - Can't actually negotiate (still locked at 60% rate)
   - Redirects to talent pool instead of staying in-form
   - Missing the inline acceptance preview that movie creator has
9. Need full negotiation flow + signNegotiatedTVContract action (or extend signNegotiatedContract).

---

## ✅ Full Feature Inventory (cumulative)

- **Studio Setup** — new game / 1B–25B starting cash / dashboard with tick controls
- **Movie Creation** — title / genre / rating / runtime / 6-role cast / deal types / hybrid windows / holiday slots / IP attach / crossover / target release date
- **Talent Database** — 4 roles / fame ★ / skill / color traits / hire-fire-negotiate
- **Current Movies** — In Production / Released / On Hold + detail pages
- **Marketing** — per-movie weekly + auto-allocation + bulk toggle
- **Cinema Distribution** — 30 chains / Cinema Manager (inbound auto-deals) / 6-region Owned Cinemas with amenities + customization + supplier deals
- **Festivals** — 5 templates, bid + win bonuses
- **Streaming Services** — launch own / tier system / catalog / licensing / bulk modes
- **Franchises** — auto-created from sequels / popularity / trading / bulk license / V37 TV series section / V37c outbound broadcast with EXCLUSIVE toggle / V38 publish-offer wired correctly
- **IP & Catalog Trading** — external licensors / outbound listings / inbound offers / bulk catalog
- **AI Rivals** — 5 studios making movies, **V38: now also trade with each other, launch streaming, make TV series, get licensed by networks, play exclusivity**
- **TV Networks** — 30 networks across 6 regions × 3 kinds / license movies / launch your own channels / Channel Packs / inbound content licensing
- **Cable Providers** — 24 providers across 6 regions / carriage deals with subscriber boosts / weekly revenue tick
- **TV Series** — 1-5 seasons / brand / franchise link / TV/Streaming/Hybrid / detail page + cancel action / **V38: AI rivals also make series**
- **Bulk Operations** — cinema deals / movie licensing / marketing / cinema pricing
- **UI polish** — theme.ts tokens / shared components / SectionHeader / cross-platform alerts

---

## ❌ Missing / Known Gaps (priority order — UPDATED)

### 🔴 P0 — From user's latest message (this session)
1. **Deals & Offers Accept All / Reject All / multi-select** — combat the spam after publish
2. **Offer card details** — show franchise/movie name prominently
3. **TV licensing per-network not per-channel** — refactor data model
4. **Bulk movie license keyboard N input** — sort & auto-pick top N
5. **TV Network Manager** — proactive optimal deal suggestions
6. **Cinema Manager extended to OWNED cinemas** — suggest studio deals for player's cinemas
7. **Remove Schedule button** on owned cinemas (sync with chain runs)
8. **TV Series cast/crew negotiation parity** + inline-not-redirect picker

### 🔴 P0 — Long-running from earlier handoffs (now PARTIALLY done in V38)
- ~~AI ↔ AI inter-studio dealing~~ **DONE V38** for movies + franchises. Still TODO: AI external IP attaching, AI crossovers, AI festival bids beyond current.
- **Streaming tier content gating** — tiers exist (`isExclusive`, `movieTierAccess`) but sim subscriber-routing doesn't enforce.
- ~~AI rivals don't make TV series~~ **DONE V38** via `tickAIRivalTVSeries`.

### 🟡 P1
- **TV/Cable counter-from-player input** — currently only Accept/Reject on AI counters. Needs `counterTVNetworkCounter`, `counterCableCarriageCounter` sim fns + UI button.
- **TV Series renewal as renegotiation** (current `renewTVSeries` just greenlights at picked budget)
- **TV/Cable Manager** — mirror Cinema Manager pattern for inbound + outbound (P0 #5 above)
- **Cinema Manager outbound** — your owned cinemas → rival studios proposals (P0 #6 above)
- **Bulk licensing modal for TV networks / cable providers** — currently one-deal-at-a-time

### 🟢 P2
- Network "Discover" tab
- TV cast skill affects series score (currently random 55-90)
- Audience segments for TV
- TV renewal AI (auto-cancel < 50)
- Multi-territory networks
- Cable Providers analytics page
- Channel inbound licensing → network-wide refactor (overlaps with P0 #3)
- More TV networks at same 35.5% public ratio (network count rebalance)
- Public-only cable carriages mimicking gov bodies per region

### 🔴 Tech Debt
- **`sim.ts` is now ~5230 lines** — must be split by domain soon (negotiation, movies, cinemas, streaming, tv, festivals, talent, cable, **ai-dynamics V38**)
- **`cinemas.tsx` is 1545 lines** — flagged by testing agent. Split into `app/cinemas/deals.tsx`, `manager.tsx`, `mine.tsx`
- newsLog type mismatch (`{week,year,text}[]` declared, two formats in use — V38 used the typed one)
- `SafeAreaView` `edges` prop only exists on `react-native-safe-area-context`, not core RN — pre-existing TS errors
- Currency unit inconsistency ($M vs $B) — not type-enforced
- ESLint chokes on `Record<>` generics & `import type` — use Babel parser for syntax validation:
  ```bash
  node -e "require('@babel/parser').parse(require('fs').readFileSync('PATH','utf8'),{sourceType:'module',plugins:['typescript','jsx']}); console.log('OK')"
  ```

---

## 🗂 Key File Map

```
/app/frontend/app/
├── index.tsx, setup.tsx, dashboard.tsx
├── create-movie.tsx, create-series.tsx       # V38: create-series channel gating
├── current-movies.tsx, movie/[id].tsx        # V38: real publish-offer modal
├── marketing/[id].tsx, negotiate.tsx
├── talent.tsx, festivals.tsx, awards.tsx, calendar.tsx
├── streaming.tsx, streaming/[id].tsx, streaming/launch.tsx
├── cinemas.tsx                                # ⚠️ 1545 lines, V38: region filter fix
├── franchises.tsx, franchise/[id].tsx        # V38: rename + broadcast fix
├── rivals.tsx, external-ip.tsx
├── tv-networks.tsx                            # 4 tabs: Networks/Deals/Mine/Cable
├── series.tsx, series/[id].tsx
└── offers.tsx                                 # ⚠️ Needs P0 bulk-accept UX

/app/frontend/src/
├── game/sim.ts                                # ⚠️ 5230 lines, V38: broadcastBulkCatalogLicense + AI dynamics + simulateMultiple fix
├── game/state.tsx, types.ts, data.ts, marketing.ts, draft.tsx
└── ui/theme.ts, components.tsx, NegotiationModal.tsx, ui-alert.tsx
```

---

## 🎯 Tips for Next Agent (READ FIRST)

### Don't break what works
- **Never rewrite sim.ts** — append at bottom. `simulateWeek`'s ~25 sub-tick order is delicate.
- State updates are immutable. Every action returns `{ state, error? }`. Never mutate.
- Test by playing 50–200 weeks — many bugs only emerge after multi-week ticks.
- News log format: type says `{ week, year, text }[]` but some entries are `{ id, kind, title, detail, color }` (V35 TV series, cancel actions). TS complains but runtime is fine. Use the typed format for new entries.
- Use `uid(prefix)` helper from data.ts for new IDs.
- `WEEKS_PER_YEAR = 48` not 52. Watch year wrap math.
- Cash in $B, budgets often $M. The type system doesn't enforce — read carefully.

### Critical gotcha discovered V38 iter-2
- **`simulateMultiple` MUST call `tickWeek`, not `simulateWeek`.** This was broken silently for many versions. If you add new weekly tickers in tickWeek, they ONLY run during single-week tick. Make sure simulateMultiple wraps tickWeek now.

### Negotiation patterns (V37 / V38)
- For any new AI counter, anchor on AI's last position not fresh fair:
  ```ts
  const aiPrev = lastAiPriceB ?? (aiIsSeller ? fair * 1.05 : fair * 0.95);
  let newPrice = aiPrev + (priceB - aiPrev) * 0.5;
  if (aiIsSeller) newPrice = Math.min(Math.max(newPrice, aiFloor), aiPrev);
  else newPrice = Math.max(Math.min(newPrice, aiFloor), aiPrev);
  ```
- **V38 rule:** When `offer.fromStudioId === player.id`, AI never auto-accepts — converts accept→counter at player's price. Apply same pattern if extending to franchise trades / IP offers.
- Player ACCEPT in /offers is now the ONLY way to close player-published offers.

### Outbound flows
- Player as seller: `fromStudioId === playerId`.
- Use `broadcastBulkCatalogLicense(state, args)` for multi-target broadcasts (single transaction, no race).
- For single-target proposals, `proposeBulkCatalogLicense` still works but you must NOT call it in a loop inside a UI handler (stale stateRef race) — use broadcast instead.

### AI World Dynamics conventions (V38)
- All AI tick functions: low probability per rival per week (1.5%–8%)
- All write to newsLog with emoji prefixes
- All update `relationships` via `nudgeRelInPlace`
- Master wrapper `tickAIWorldDynamics` lives at bottom of sim.ts (~line 5200). Add new dynamics here.

### UI patterns
- Page bg is bright cyan — always use dark cards + `<SectionHeader>` for contrast.
- Every interactive needs `testID` in kebab-case (testing agent depends on it).
- Modals: prefer full-screen safe-area sheets (`<SafeAreaView edges={['top']}>` + `maxHeight: 88%`) over bottom-sheets for content-heavy flows.
- Use `Avatar` component (not colored dots) for talent display.
- Acceptance chips: green/yellow/orange for accept/considering/reject. Pass `0.6` multiplier to `calculateAcceptance` for TV rates.

### Environment
- Restart Expo after sim.ts changes: `sudo supervisorctl restart expo` (30–60s bundle).
- Force fresh game: navigate to `/` and click "New Studio".
- Preview URL from `frontend/.env` — never hardcode.
- ESLint unreliable on this codebase — use Babel parser CLI (above) to validate TS syntax.

### Testing
- Use `testing_agent_v3_expo` after non-trivial sim/UI changes. It runs at 390×844 mobile viewport.
- The testing agent is THE source of truth for probabilistic AI behavior — it can fast-forward 200 weeks and dump state cleanly.
- Give full context: original problem + exact file paths + how to seed test state.
- Testing agent flagged 2 critical bugs in V38 alone (`simulateMultiple` wiring, AI TV series guard too strict). Trust it.

### Version markers
- Use `// V39 — ` for new additions. Bump per release.

### User coordination
- User prefers terse next-step bullets, no over-engineering, no upsells.
- "Do what you can with N credits" = prioritize visible bugs over polish.
- User refills credits if you show progress — don't choke on small budgets, ship one solid thing.
- Screenshots from user's phone are the source of truth for visible bugs. Analyze carefully.
- User likes phased delivery — don't try to ship 10 features at once. 2–3 max per session.
- When in doubt, **ASK the user before acting**. User said "Tell me before acting" and that respect is rewarded.

### Build & deploy
- Direct user to Emergent publish button for APK/IPA. Don't try EAS CLI.
- Direct to "Save to GitHub" feature for git pushes.

---

## 🧪 Existing Tests

- `/app/backend/tests/negotiation_logic_test.js` — 6 unit tests for `aiTradeResponse`. Run with `node`. Add new tests here when extending negotiation.
- Testing agent reports in `/app/test_reports/iteration_N.json`. Latest = iteration_6 (V38 iter-2 retest PASS).

---

## 📍 Recommended Next Tasks (impact ÷ cost)

Based on user's latest feedback (P0 items), order would be:

1. **Deals & Offers Accept-All + multi-select + offer detail labels** — user's #1 pain post-V38 publish flow. ~1 session.
2. **TV licensing per-network refactor** — touches `tvNetworks`, `tvNetworkDeals`, `setChannelProgramming`. ~2 sessions.
3. **Bulk movie licensing "license top N by sort"** — small surgical UX win. ~0.5 session.
4. **TV Network Manager auto-deals** — mirror Cinema Manager. ~2 sessions.
5. **Cinema Manager outbound for owned cinemas** + remove Schedule button. ~1 session.
6. **TV Series cast negotiation parity** — biggest dev cost; full `signNegotiatedTVContract` route. ~2 sessions.
7. **AI external IP attaching + AI crossovers + Streaming tier gating sim-side** — finishes the V38 "alive world" trio. ~2–3 sessions.
8. **Tech debt: split sim.ts and cinemas.tsx** — unblocks all future work. ~1 session each.

---

## 🙏 Handoff notes from previous agent (Claude Sonnet 4.5)

- V38 iter-1 fixed 6 long-standing visible bugs (cinema region filter, modal cropping, broadcast race, network gating, button labels). Solid foundation.
- V38 iter-2 shipped the "world alive" P0 from the V37c handoff. AI rivals now trade, license, launch, make series, get aired. 4/5 emojis verified at 200 weeks. The 5th (📡) had tuning bumps after the retest — please confirm it now fires.
- **The biggest insight of V38 iter-2 was the `simulateMultiple → simulateWeek` wiring bug.** This was silently dead for many versions. ALL fast-forward AI behavior was kneecapped. Now fixed — but watch for fallout: things that "kind of worked" before may now genuinely fire and might over-trigger. If user reports anything spammy/unbalanced, lower the probabilities in the V38 dynamic ticks first.
- User just flagged the spam-from-publish as P0 — handle that BEFORE anything else fancy.
- User knows the game very well and will catch even small regressions. Be careful with shared components (`SectionHeader`, `NegotiationModal`, `Avatar`).
- The user's preferred workflow: ask first, ship one solid thing, then ask again. Don't dive into mega-changes without confirming scope.

Good luck! 🎬

— Closing out V38 iter-2 at May 11, 2026, ~04:30 AM (user local).
