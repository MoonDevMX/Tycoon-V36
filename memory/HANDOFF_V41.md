# HANDOFF V41 — Tycoon Cinema App

Single-source-of-truth handoff for the next agent taking over the Tycoon Cinema codebase. Read this entire file before touching anything.

---

## 1. APP OVERVIEW

**What it is:** Single-player movie/TV studio tycoon sim. The player runs a studio that:
- Makes movies & TV series (talent picker, multi-stage production)
- Operates streaming services with tiered subscriptions
- Owns TV channels in 6 regions × 3 kinds (cable/premium/public)
- Bundles channels into packs, signs cable carriage deals
- **V41: runs a Dish/Sky-style cable carriage business**
- Licenses content (movies, IP, franchises) inbound/outbound vs 5 AI rival studios
- Owns cinemas and signs supplier deals
- Hosts/bids at festivals, runs an awards season

**Stack:** Expo SDK 54 · expo-router (file-based) · React Native (NO web HTML) · TypeScript · React Context state + AsyncStorage persistence. **No backend** — everything is client-side simulation.

**Theme tokens:** `src/ui/theme.ts` — cyan page bg `#3FB6D9`, dark cards `#1E1F23`, `T.*` palette (cyan/magenta/yellow/green/red/orange).

---

## 2. REPO + ENVIRONMENT

- **GitHub:** `https://github.com/MoonDevMX/Tycoon-V36.git` — latest branch is **V40** (V41 not yet pushed by user). The user pushes via the Emergent "Save to GitHub" button.
- **Workspace:** `/app/frontend` is the source root. Backend in `/app/backend` exists (FastAPI) but is **unused** by the app.
- **Preview URL:** taken from `EXPO_PUBLIC_BACKEND_URL` in `/app/frontend/.env`. Do not modify .env.
- **Restart:** `sudo supervisorctl restart expo` after `sim.ts` / `state.tsx` / `data.ts` edits. Hot reload doesn't apply to those.
- **Metro is in CI mode** (no watch). Every code change needs a manual restart to be 100% safe.
- **Linter** (eslint) chokes on TS `Record<>` generics & `import type` — **don't trust the lint errors on tv-networks.tsx / sim.ts / state.tsx**, those are eslint parser limits, not bugs. Trust the Metro bundler instead — check `/var/log/supervisor/expo.out.log` for "Web Bundled NNNms ... (912 modules)".

---

## 3. FILE MAP (key ones)

### Game logic
| Path | Lines | Purpose |
|---|---|---|
| `src/game/types.ts` | ~830 | All shared types. **GameState** at top. |
| `src/game/sim.ts` | ~5800 | All sim logic: tickers, actions, generators, AI. |
| `src/game/state.tsx` | ~960 | React Context wrapper exposing actions to UI. EVERY new sim action must be wired here. |
| `src/game/data.ts` | ~1050 | Seeded networks, cable providers, festival templates, names. |
| `src/game/marketing.ts` | small | Marketing helpers. |
| `src/game/draft.tsx` | small | Movie draft helper. |
| `src/ui/theme.ts` | small | Color tokens. |
| `src/ui/components.tsx` | small | `TopBar`, `Avatar`, `SectionHeader`, `NegotiationModal`. |
| `src/ui/ui-alert.ts` | small | Cross-platform alert (web uses `window.alert`, native uses `Alert`). |

### Screens (file-based routes under `app/`)
- `app/index.tsx` — landing, new game flow
- `app/_layout.tsx` — root layout with GameProvider, SafeAreaProvider
- `app/dashboard.tsx` — home dashboard (cash, week, news, quick actions)
- `app/movies.tsx`, `app/movie/[id].tsx`
- `app/series.tsx`, `app/series/[id].tsx`
- `app/franchise.tsx`, `app/franchise/[id].tsx`
- `app/cinemas.tsx`, `app/studio/[id].tsx`
- `app/streaming/` — streaming service screens
- `app/marketing/[id].tsx`
- `app/talent.tsx`, `app/talent/[id].tsx`
- `app/negotiate/[id].tsx`
- `app/tv-networks.tsx` — **HUGE** (~1400 lines, all TV/cable management)
- `app/create-movie.tsx`, `app/create-series.tsx`
- `app/offers.tsx` — Deals & Offers center
- `app/festivals.tsx`, `app/awards.tsx`
- `app/leaderboard.tsx`, `app/portfolio.tsx`, `app/finance.tsx`, `app/news.tsx`, `app/trends.tsx`, `app/launch.tsx`, `app/studio-stats.tsx`

---

## 4. ARCHITECTURE QUIRKS (DO NOT GET BURNED)

1. **`WEEKS_PER_YEAR = 48`** (not 52). Used everywhere as `state.year * 48 + state.week`.
2. **Cash:** stored in `$B` on `player.cash` and `rivals[].cash`. Movie/series budgets are typically in `$M`. **The type system does not enforce units** — read carefully. `costB = costM / 1000`.
3. **TouchableOpacity testIDs:** every interactive element MUST have a kebab-case `testID`. Mandatory house style.
4. **No HTML, no className, no CSS files.** React Native components only. `StyleSheet.create()` everywhere.
5. **Web confirms:** for destructive actions in tv-networks.tsx & similar, use `typeof window !== 'undefined' && (window as any).confirm(...)` pattern — `Alert.alert` doesn't actually prompt on web.
6. **State persistence:** `state.tsx` calls `persist(state)` after every successful action. State is saved to AsyncStorage as JSON.
7. **Adding a new sim action requires 3 edits**:
   1. Implement `export function fooBar(state, ...args): { state, error?, ... }` in `sim.ts`.
   2. Add `fooBar as fooBarAlias` to the existing import line at top of `state.tsx`.
   3. Wire in the `GameContext` value object inside the JSX (`<GameContext.Provider value={{ ... fooBar: (a, b) => { ... } }}>`) AND add the typescript signature to the `GameContextValue` type. Both places.
8. **Pull from V40 branch when bootstrapping:** the `/app/frontend/` workspace will be a near-empty template. Pull from `https://github.com/MoonDevMX/Tycoon-V36.git` branch V40 (or wherever the user pushed last), preserving `.env`, `.git`, `.emergent`, `.expo`.
9. **Sim tick order is fragile.** `simulateWeek` calls dozens of tickers in sequence. New tickers should be added inside `tickAIWorldDynamics` (search for `s = tickCinemaOwnedManager(s); s = tickPlayerCableNetworks(s);` to see the pattern).
10. **Cross-platform alert:** use `uiAlert(title, body)` from `src/ui/ui-alert.ts` — NOT `Alert.alert` directly (won't show on web in some flows).
11. **Don't trust lint:** eslint can't parse TS generics. Babel/Metro does. **Source of truth = Metro bundler output**.
12. **Don't run testing_agent_v3_expo on routine UI work** — V40 handoff convention: smoke-test by bundle health + screenshot only. Only call it for cross-cutting backend-flow changes (there is no backend, so practically never).

---

## 5. V41 RELEASE — WHAT WAS SHIPPED THIS SESSION

### New types (`types.ts`)
- `TVChannel.programmingSeriesIds?: string[]`
- `CableProvider.tier` extended with `'public'` value
- **NEW** `PlayerCableNetwork` interface (with `tiers[]`, `carriedChannelLicenses[]`, etc.)
- `GameState.playerCableNetworks?: PlayerCableNetwork[]`

### Data seed (`data.ts`)
- +2 public TV networks: `tv_pbs_world` (NA), `tv_bbc_world` (Europe).
- +12 public cable providers (2 per region): `cp_pbs_signal_na`, `cp_cbc_north`, `cp_bbc_freeview`, `cp_arte_public`, `cp_tvbrasil_pub`, `cp_canal11_mx`, `cp_nhk_terrestrial`, `cp_doordarshan`, `cp_abc_freenet`, `cp_tvnz_public`, `cp_sabc_pub`, `cp_nta_nigeria`.
- `cableCarriageFeeRange` now accepts `'public'` tier (mult 0.85).

### Sim (`sim.ts`)
- `quoteCableCarriageDeal` — enforces **region match** + **public↔public / commercial↔commercial** kind match.
- `setChannelProgramming` — **per-network licensing**: includes any movie covered by player's active licenses on ANY channel.
- `renameChannelPack`, `setChannelPackMonthlyFee` (NEW).
- `addSeriesToChannels` (NEW) — bulk-add series to multiple owned channels.
- `generateInboundIPOffer` — filters out `category === 'streaming'`.
- `tickCinemaOwnedManager` — probability bumped 0.18 → 0.45.
- **NEW Player Cable Carriage:** `createPlayerCableNetwork`, `deletePlayerCableNetwork`, `renamePlayerCableNetwork`, `addChannelToPlayerCable`, `removeChannelFromPlayerCable`, `setPlayerCableTier`, `addPlayerCableTier`, `deletePlayerCableTier`, `tickPlayerCableNetworks` (wired into `tickAIWorldDynamics`).

### state.tsx
- Imported all new sim actions with aliases (`setChPFee`, `renameChP`, `addSeriesToCh`, `createPCN`, `delPCN`, `renPCN`, `addChToPC`, `remChFromPC`, `setPCT`, `addPCT`, `delPCT`).
- Wired them all in the Context value.
- Updated `GameContextValue` type with new signatures.

### app/tv-networks.tsx (big one)
- 5 tabs now: **Networks · My TV Network · Cable · My Cable** (Deals tab merged into My TV Network).
- "Mine" → "My TV Network" label.
- Outbound license deals shown at top of My TV Network as inline cards.
- **Channel Pack Manage modal** (rename / flat fee / tier prices / toggle tiered).
- **"License to TV Network" bulk modal** — Select All / Clear / Latest N / Top N BO chips.
- **Manage Channel programming pool** = own movies + licensed-in.
- **Region-aware cable provider buttons** + carriage modal channel filter (region + tier kind).
- **Deprecated "Sign Cable Deal +15%" REMOVED** from Manage Channel modal.
- **NEW My Cable tab** with create / manage / add-channel modals.

### app/create-series.tsx
- `networkId` → `networkIds[]` (multi-select).
- `streamSvcId` → `streamSvcIds[]` (multi-select).
- NEW `packIds[]` (channel-pack multi-select; packs auto-expand on submit).
- `addSeriesToChannels(seriesId, allChannelIds)` called post-creation.

### app/movie/[id].tsx
- Publish Offer modal: `pubTargets[]` chips — `ALL` or specific rivals.
- "Where Licensed" panel (streaming services / TV channels / active contracts).
- "License to TV Network" button (deep-links /tv-networks).

### app/franchise/[id].tsx & app/series/[id].tsx
- "License to TV Network" button.

---

## 6. KNOWN OPEN / NOT-DONE ITEMS (BACKLOG)

### From user explicit requests during V41 (DEFERRED)
1. **AI cable providers don't actively compete against the player cable network.** Player cable carriage runs in a passive sandbox. No AI poaching, no rival cable network offers/news. Add `tickAICableCompetition(state)` that simulates AI providers signing carriage deals with rival channels and steals subs from the player cable network when overpriced.
2. **Channel-pack-as-single-cable-deal.** Currently carriage is one deal per channel. User wanted: "I can't offer Channel packs to cable carriages." Implement: `signCableCarriagePackDeal(providerId, packId, fee)` that signs ONE logical deal but carries every channel in the pack. UI in Cable tab: provider button → pack picker alongside channel picker.

### From the original V40 handoff that may still need polish
3. **Festivals & Awards visibility.** Currently 4 festivals/year (Wk 6/18/30/42, 3-week auction window), awards ceremony Wk 46. User reported "I never see them." V41 made no changes here. Verify the news entries fire, add dashboard quick-link tiles, and double-check `resolveFestivalLots` + awards ceremony actually trigger.
4. **TV Series creator inline negotiation overlay.** Movie creator opens a `NegotiationModal`-style flow when picking talent. Series creator still uses static talent picker. Make them homogeneous.
5. **Per-season renewal flow for TV series.** Talent retention + re-negotiation each season. Currently series greenlights all seasons upfront with the same cast.
6. **Programming series UI on Manage Channel.** Series can be added to `programmingSeriesIds` via `addSeriesToChannels` from create-series, but the Manage Channel programming picker only shows movies. Add a series sub-section.

### Tech debt
7. **eslint config** can't parse `Record<>` generics / `import type` in some files (tv-networks.tsx, sim.ts, state.tsx). Babel/Metro is fine. Either fix eslint config (`@typescript-eslint/parser`) or accept the false positives and rely on Metro bundle output for validation.
8. **shadow*** style props deprecation warnings flood the expo log. Migrate to `boxShadow` at some point.
9. **`addSeriesToChannels` doesn't ensure channels exist** when called post-`createTVSeries` if user picked packs that contain channels they don't fully own. Edge case but worth a `console.warn`.
10. **Type-safety on cable tier subscribers split.** `tickPlayerCableNetworks` updates `t.subscribers` per tier but the initial create seeds arbitrary values (0.3/0.15/0.05M). Refine with a proper migration of subs between tiers when player changes prices.

---

## 7. MENTAL MODEL — HOW THE GAME LOOPS

```
Player action (UI button)
  → state.tsx wrapper method
    → sim.ts pure function returns { state, error?, ... }
    → wrapper persists if no error & updates Context
  → React re-renders subscribed views

Weekly tick (player taps "ADVANCE WEEK" on dashboard)
  → simulateWeek(state) in sim.ts
    → progresses movies/series in production
    → settles box office, streaming revenue, TV subs
    → tickAIWorldDynamics → AI studio actions
    → ticks: tvNetworks → channelPacks → cinemaOwnedManager → playerCableNetworks
    → festival/awards logic (if matching week)
    → news log append
  → state.tsx persists + setState
```

---

## 8. USER FEEDBACK PATTERNS (from full conversation history)

- User is **terse**, dislikes upsells & over-engineering. Says "no phases just pure work".
- Prefers **visible bugs first** over polish.
- Likes **phased delivery** when scope is huge — but in V41 demanded ALL items.
- **Plays in browser preview** (Brave on Android), test on `width: 390, height: 800` viewport.
- Pushes to GitHub via Emergent "Save to GitHub" button — **does NOT use git CLI**. Don't tell user to `git push`. Tell them to use the button.
- User describes features in stream-of-consciousness — re-read each message carefully and parse into items.

---

## 9. BUILD / DEPLOY

- **Preview:** automatic via supervisor on the cloud container at `https://tycoon-licensing-fix-1.preview.emergentagent.com`.
- **APK / IPA / production:** user uses the Emergent **Publish** button (top-right of UI). Do NOT suggest EAS CLI.
- **GitHub:** user uses Emergent **Save to GitHub** button.
- **Rollback:** user uses Emergent rollback feature — never `git reset`.

---

## 10. PROTECTED FILES — DO NOT TOUCH

- `/app/frontend/.env` — EXPO_PACKAGER_PROXY_URL, EXPO_PACKAGER_HOSTNAME, EXPO_PUBLIC_BACKEND_URL.
- `/app/backend/.env` — MONGO_URL.
- `/app/frontend/metro.config.js`.
- `/app/frontend/app.json` `expo.scheme` / `expo.ios.bundleIdentifier` / `expo.android.package`.
- `.git/`, `.emergent/`, `.expo/`.

---

## 11. QUICK COMMANDS CHEAT SHEET

```bash
# Pull V40/V41 fresh from GitHub
cd /tmp && git clone --depth 1 --branch V40 https://github.com/MoonDevMX/Tycoon-V36.git tycoon-v40

# Restart preview after sim/state/data changes
sudo supervisorctl restart expo

# Watch bundle health
tail -f /var/log/supervisor/expo.out.log

# Verify bundler succeeded (must end "(912 modules)" or higher)
tail -n 30 /var/log/supervisor/expo.out.log | grep "Bundled"

# Yarn install (only if package.json changed)
cd /app/frontend && yarn install
```

---

## 12. CRITICAL HOTSPOTS — WHERE BUGS HIDE

- **`setChannelProgramming`** — recently expanded to network-wide license pool. If user reports licensed-in movies not appearing, check this function first.
- **`quoteCableCarriageDeal`** — region + kind match logic. New tier 'public' must be handled in all switches.
- **`tickPlayerCableNetworks`** — sub growth formula is rough; rebalance if player's cable network grows too fast/slow.
- **`generateInboundIPOffer`** — now skips streaming IPs; if user later wants them back, remove the filter.
- **`createTVSeries`** is called by create-series.tsx with only the FIRST channel/svc; the multi-select fans out post-creation via `addSeriesToChannels`. If you ever change `createTVSeries` to accept arrays, retire `addSeriesToChannels`.
- **Cinema Manager** — probability now 0.45 per tick. If too many proposals flood the UI, lower it back to 0.30.
- **The `Tab` type union** in `tv-networks.tsx` includes `'deals'` for back-compat even though there's no tab button — don't remove without auditing every `tab === 'deals'` reference.

---

## 13. NEXT-PRIORITY WORK ORDER (recommended)

1. **AI Cable competition tick** — close the loop on the cable carriage business so it feels alive.
2. **Channel-pack-as-single-cable-deal** — user explicitly asked.
3. **Programming series on Manage Channel** — paired with `programmingSeriesIds` already in the type.
4. **Festivals/Awards audit** — user has flagged this for 2 versions now; investigate `resolveFestivalLots` + `tickAwardsCeremony`.
5. **TV Series creator NegotiationModal parity** — homogeneity with movies.
6. **Per-season renewal flow** — talent retention.
7. **Type/lint cleanup** — switch eslint to `@typescript-eslint/parser`.

---

## 14. CONTACT POINTS

- User: solo project owner. Speaks English with typos (Spanish/French heritage). Often switches between specific bugs and big-picture feature asks in the same message. Always re-read messages 2x and parse into bullet list before responding.
- This handoff was generated 2026-05-12 after V41 was shipped in two waves (Phase 1 then Full Pass) and not yet pushed to GitHub.

— END HANDOFF V41 —
