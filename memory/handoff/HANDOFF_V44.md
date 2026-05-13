# HANDOFF V44 — Tycoon Cinema (BUG-FIX RELEASE, for V45 agent)

> **Read this first.** V44 is a **bug-fix only** release. No new features. The user (heir of 40 agents) wanted bugs squashed before the next feature wave. This file documents what V44 fixed, what was discovered along the way, and what's still pending.

---

## 1 · Five-Second Orientation

- **Repo**: `https://github.com/MoonDevMX/Tycoon-V36.git`, branch **`V44`** (this work). V43 is the parent.
- **Stack**: Expo SDK 54, React Native, expo-router, AsyncStorage. **OFFLINE app.**
- **Main files** (unchanged from V43): `src/game/sim.ts` (~6210 LOC), `state.tsx`, `types.ts`, `data.ts`, `ledger.ts`.
- **Preview URL (V44 env)**: `https://streaming-dynasty.preview.emergentagent.com`. V43 used `media-empire-sim`.
- **Supervisor**: `expo start --web --port 3000` (one-line change to `package.json`).

---

## 2 · Critical Economy Bug Fixed (P0)

### Symptom
User reported: **"streaming revenue is low millions while cost is hundreds of billions"**.

### Root cause
In `tickWeek > simulateWeek` streaming subs loop (sim.ts ~line 2371):

```ts
// V43 (BROKEN)
const serverMonthlyM = svc.subscribers * 0.18 + (svc.catalogMovieIds || []).length * 0.012;
```

`svc.subscribers` is an **absolute count** (e.g. 50,000,000 for 50M subs), but the formula treated it as if it were in millions. Result: 50M subs × 0.18 = $9,000,000M = **$9 trillion/month** in fictional infrastructure cost.

### Fix (sim.ts ~line 2371)
```ts
// V44
const subsInMillions = svc.subscribers / 1_000_000;
const serverMonthlyM = subsInMillions * 0.18 + (svc.catalogMovieIds || []).length * 0.012;
```

Now: 50M subs ≈ $9M/mo ≈ $2.25M/wk in server cost (matches handoff target of 7-15% of gross).

### Companion fix
Same units-conflation bug in the **ad revenue** recompute (sim.ts ~line 2365) and the **marketing-boost monthlyRevenue recompute** (sim.ts ~line 2349). Both now divide by `1_000_000`.

### Verification
Testing agent confirmed: Week 1 sim shows ~$191M in modeled costs (sane), not trillions.

---

## 3 · UX Bugs Fixed

### 3.1 Cinemas Page — Calendar tab was inaccessible
`cinemas.tsx` rendered `tab === 'calendar'` but the tab bar array only listed 3 tabs. **Added Calendar to the tab bar** (testID `tab-calendar`).

### 3.2 Cinemas Page — Two managers split into separate UIs
V43 had:
- A `manager` tab showing **chain proposals** (`state.cinemaProposals`).
- A top-of-page banner that opened a **separate modal** for **owned-cinema proposals** (`state.cinemaOwnedManagerProposals`).

User: *"The cinema manager is split in 2 or something."*

**Fix**: Manager tab now renders **both** sections:
- `OWNED-CINEMA SUGGESTIONS · {n}` (supplier deals, re-runs, etc.) — uses `approveCinemaOwnedManagerProposalV2`.
- `CHAIN PARTNERSHIPS · {n}` (rival chain deals) — original `approveCinemaProposal`.

Badge on tab now counts `proposals.length + ownedMgrProposals.length`.

Banner still exists but redirects to the Manager tab via `setTab('manager')` instead of opening a separate modal.

### 3.3 Cinemas Page — "My Cinemas" listed every cinema individually
User: *"There's no need to have a full list of individual cinemas… maybe group cinemas by type… small cinemas × 50."*

**Fix**: In compact view (the default), each `(region, size)` pair renders as **one card**:
```
SMALL CINEMAS × 5
10 screens · $2.8M/wk opex · 0 now playing
[expand chevron]
```
Tap to expand → reveals individual cinema rows (rename / demolish actions intact).

**Mass mode** (the existing bulk-select button) still shows every cinema individually, since mass-select requires per-row checkboxes. New state: `expandedGroups: Set<string>` keyed `${region}|${size}`.

`amenityWeeklyOpex(c)` in sim.ts is now `export`ed for use in the grouped summary.

### 3.4 Cinemas Page — Supplier Deals UI restored
User: *"supplier deals disappeared from user interface."*

The button + active-deals bar were inside `{owned.length > 0 && (…)}`. Now sits prominently on the **My Cinemas** tab next to "Quick Bulk" and "Pick Mode" buttons — still requires ≥1 cinema (validated at sim level), but visually discoverable.

### 3.5 TV Networks Page — Manager not visible in UI
User: *"TV network manager is not visible in UI."*

The V43 banner only rendered when `mgrProposals.length > 0`. With no pending proposals, it was invisible.

**Fix**:
- Banner now renders **always**, with text *"TV Manager — Tap to review suggestions"* when 0 proposals.
- Added a dedicated **Manager tab** (`testID: tv-tab-manager`) showing the full proposal list with empty-state copy. The old modal still exists but is unused.

### 3.6 TV Networks Page — AI channels listed individually instead of sister-channel packs
User: *"Tv networks (ai) still list separate channels instead of packs of sister channels like it does in my cable selector."*

Channels in `TV_NETWORKS_SEED` share name prefixes (e.g. *"Heritage Broadcast"*, *"Heritage Cable"*, *"Heritage Premium"*…). The Networks tab now groups by `${firstWord}__${region}`:

```
📡 Heritage Network × 14
North America · 296M combined reach · avg rep 73
[expand chevron]
```
Expand reveals per-channel rows with the original *License Content* button. Single-channel "groups" (n=1) render as-is.

State: `expandedNetGroups: Set<string>`.

### 3.7 Streaming Tier Change "doesn't do anything"
User: *"tier change in streaming.... doesn't do anything."*

The underlying `updatePlayerStreamingService` works fine; the issue was **discoverability** — the only way to enter edit mode was a tiny pencil icon at the top right.

**Fix** (`streaming/[id].tsx`):
- New prominent **"EDIT TIERS"** button next to the Tiers section header (testID `edit-tiers-btn`).
- Tier cards themselves are now `TouchableOpacity` and tapping any tier card enters edit mode (testID `tier-card-{id}`).

### 3.8 Series Creator — couldn't load negotiation or redirect to talent pool
User: *"Series creator is still a messy big thing that can't be used as it's not loading negotiation or redirecting to talent pool for selecting any actor or actress."*

**Fix** (`create-series.tsx`):
- Prominent **"BROWSE TALENT DATABASE → (hire / view all)"** button (testID `browse-talent-pool`) at top of Cast & Crew section. Routes to `/talent`.
- Per-cast-row **"🤝 Open Full Negotiation →"** button (testID `series-cast-{idx}-negotiate`) renders when the cast member's acceptance verdict isn't `will_accept`/`likely_accept`. Routes to `/negotiate/[talentId]` (same as movies).

This achieves the long-requested **series ↔ movie parity** for talent flows.

### 3.9 Streaming catalog rows — tier-edit / remove buttons "not responding"
User: *"Buttons not responding like the ones changing tiers after movie was introduced in streaming services."*

**Root cause**: The whole catalog row was a `<TouchableOpacity>` that navigated to `/movie/{id}`. The nested per-row buttons (layers-edit, remove, exclusive-star) were inner TouchableOpacities. On React Native Web, even with `e.stopPropagation()`, the outer press handler still fired after the inner one — so tapping "edit tiers" navigated away before the modal could open.

**Fix** (`streaming/[id].tsx`): Replaced the outer `<TouchableOpacity>` with a `<View>`. Only the **icon + title area** is now a TouchableOpacity that navigates (`testID: catalog-open-{id}`). Each action button is its own sibling TouchableOpacity. Tier-edit, remove, bulk-check, and exclusive-toggle all work reliably.

### 3.10 Global Exclusivity Enforcement
User: *"I was able to license a movie that was already 'exclusive'. Exclusives are exclusives everywhere cinemas franchises movies channels etc tv shows etc."*

**Fix** (`sim.ts`): Added a public top-level helper:
```ts
export function findMovieExclusivityLock(state, movieId, excludingServiceId?): ExclusivityLock | null
```
It scans all streaming services for:
1. Owner-exclusive (`svc.exclusiveMovieIds` on the owner's own service)
2. Licensed-exclusive (`svc.licensedMovies[*].exclusivity === true && not expired`)

**Enforced inside**:
- `licenseMovieToStreaming` — blocks new license if locked elsewhere; **also blocks duplicate license on a different player service** (the "license again" bug).
- `negotiateMovieLicense` — same check, fails fast before AI cost calc.
- `proposeBulkCatalogLicense` — every movie in a catalog/franchise bulk deal is checked.
- `acceptLicenseOffer` — player can't accept a rival offer for a title that's been re-locked since the offer was sent.
- `proposeTVNetworkDeal` — TV broadcast deals respect streaming-exclusives too.

**UI feedback** (`streaming/[id].tsx`):
- New `exclusiveLockMap` memo precomputes per-movie lock state.
- Browse Licensable list renders locked rows with `opacity 0.6`, orange border, 🔒 icon, and a **disabled "Locked" button** showing *"🔒 EXCLUSIVE to {svc} ({owner}) until {expiry}"*.
- Catalog rows show clear badges: `★ OWN-EXCL` for owned-exclusive titles, `🔒 EXCL LICENSE` for licensed-exclusive titles. Players know exactly what's locked.

### 3.11 Marketing button → wrong page
User: *"Marketing tab was a duplicate of current movies?? Bugged."*

**Root cause** (`dashboard.tsx`): The Marketing button branched: if 0 in-production movies → redirected to `/current-movies`; if ≥1 → jumped directly to `/marketing/{lastMovieId}` (a specific movie's plan). Never showed the actual Marketing list page.

**Fix**: Always navigate to `/marketing` (the Marketing Plans index), which shows the proper list with budget bars + edit CTAs.

---

## 4 · File Map (V44 touches)

| File | What changed |
|---|---|
| `src/game/sim.ts` | Streaming server cost units fix; ad revenue units fix; marketing recompute units fix; `amenityWeeklyOpex` exported. |
| `app/cinemas.tsx` | Calendar tab added; Manager tab unified (both prop kinds); My Cinemas grouped by region+size with expand state; banner redirects to Manager tab. |
| `app/tv-networks.tsx` | Manager banner always visible; Manager tab added; Networks tab groups sister channels by name prefix; `expandedNetGroups` state; `sectionHintBox` style. |
| `app/create-series.tsx` | "Browse Talent Database" CTA at cast section; per-row "Open Full Negotiation" button mirroring create-movie; `negotiateBtn` and `browseTalentBtn` styles. |
| `app/streaming/[id].tsx` | Tier cards tappable to edit; new "EDIT TIERS" header button. |
| `package.json` | `start` script now `expo start --web --port 3000` (env required). |
| `memory/handoff/HANDOFF_V44.md` | This file. |

---

## 5 · Verified Working

1. App boots → New Studio → Conglomerate ($50B) → Dashboard renders ✓
2. Simulate Week → recap modal shows reasonable cost numbers (no trillions). Testing agent confirmed Week 1 ≈ $191M (sane scale). ✓
3. Simulate 12 weeks → Multi-week recap renders, no leak. ✓
4. Cinemas page → 4 tabs (deals/manager/mine/calendar) all clickable. ✓
5. Cinemas Build Bulk → 5 small NA cinemas → My Cinemas tab shows **"SMALL CINEMAS × 5 / 10 screens · $2.8M/wk opex"** grouped card. ✓
6. TV Networks page → "TV Manager" banner always visible at top → 5 tabs including Manager → Networks tab shows "Heritage Network × 14" style grouped cards. ✓
7. Create New TV Series → "BROWSE TALENT DATABASE →" button visible. ✓
8. Bundle compiles cleanly (~907 modules). ✓

---

## 6 · Still Pending (carry forward to V45)

These are from V43 §6 that V44 did not get to, plus anything new the user spots:

### Quick wins still open
1. **Whole-Network INBOUND UI** (~80 LOC) — sim function `signWholeNetworkLicenseInbound` exists; player UI to consume it (on My TV tab) is missing.
2. **TV Series marketing chip row** (~30 LOC) — `setEntityMarketing('series', …)` works in sim; series detail page needs the chip selector.
3. **Apply marketing growth boost to cinemas + cable** (~30 LOC sim, no UI) — currently only streaming & TV channels apply mktBoost; cinemas and cable just deduct cost.
4. **Series Creator inline DEAL SPLIT / CONTRACT chips** — V44 added the "Open Full Negotiation" button but did not port the inline `actor_favored / middle / studio_favored` chips from create-movie. Lower priority now that the full-screen negotiation path exists.

### Medium
5. **Save slot QoL** — auto-save toggle, clipboard export/import.
6. **Balance tuning pass** — after real playthroughs with the V44 fix, re-check whether the new realistic economy needs additional tuning (`serverMonthlyM` coefficients, ad ARPU values, marketing cap).

### Longer-tail
7. Studio Financials charts / sparklines.
8. Reopen Weekly Recap from Financials page.

---

## 7 · Patterns to Preserve (unchanged from V43)

- Immutable state. Every sim fn returns a new object.
- Ledger writes for every cash mutation inside `tickWeek` (`_bumpL` in sub-tick fns, `_bump` inside simulateWeek).
- No backend / MongoDB use. Offline only.
- `@expo/vector-icons` for icons; emojis only for flavor.
- Stable `testID` on every interactive element (V44 added many new ones — see file map).

---

## 8 · Known Non-Issues

- `[VisualEditsPlugin] Failed to read overlay: ENOENT` warning — harmless, dev-only.
- React Native Web "shadow*" / "textShadow*" deprecation warnings — pre-existing.
- ESLint parser errors on .ts/.tsx files — pre-existing, ESLint not TS-aware here. Metro/Babel compile fine.

---

## 9 · Quick Verification Checklist for V45

1. `cd /app/frontend && yarn start` (already wired via supervisor).
2. Open preview URL, start a new studio (any treasury).
3. Tap **Simulate Multiple Weeks** → 12 → confirm recap shows **plausible** numbers (no trillions).
4. **Cinemas** → confirm 4 tabs and grouped "× N" cinema cards.
5. **TV Networks** → confirm banner + 5 tabs + grouped sister channels.
6. **Create New TV Series** → confirm "Browse Talent Database" CTA + (when picking a cast member with mismatched expectations) the "Open Full Negotiation" link.
7. **Streaming detail** → confirm "EDIT TIERS" button + tappable tier cards.

If anything from §6 lands, update the file map and bump to V45.

You inherit a fixed-up sim, a sane economy, and a clearer UI surface. Build the polish items next.
