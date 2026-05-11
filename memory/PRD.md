# Tycoon Cinema — PRD

## Snapshot
Frontend-only React Native (Expo SDK 54, expo-router, TypeScript) movie/TV studio tycoon simulator. State via React Context + AsyncStorage. Sim loop in `src/game/sim.ts` (~5.6k lines). 30 seeded TV networks (now 32 — +2 public after V41), 24 cable providers, 6 regions.

## V41 — Phase 1 (THIS DELIVERY)
Focused fixes from user feedback on V40.

### Shipped
- **2 new public TV networks** — PBS World (NA), BBC World Europa (Europe). Every region now has ≥2 public carriers.
- **"Mine" tab renamed → "My TV Network"** in `app/tv-networks.tsx`.
- **"Deals" tab removed** — outbound license deals (player movies on rival networks) merged into "My TV Network" tab as a header section with Accept-Counter / Reject inline.
- **Channel Pack management modal (NEW)** — keyboard input for: pack name, flat monthly fee, per-tier prices (budget/standard/premium). Toggle tier pricing on/off. New sim actions: `renameChannelPack`, `setChannelPackMonthlyFee` (existing `setChannelPackTierPricing` reused).
- **Channel licensed-in content surfaced** — Manage Channel shows "📺 N licensed-in titles" badge when channelContentLicenses are active on that channel.
- **Region match for cable carriage** — `quoteCableCarriageDeal` errors out if `channel.region !== provider.region`. Carriage modal channel picker only shows channels in provider's region. Cable provider deal button auto-selects an eligible regional channel or alerts.
- **"License to TV Network" buttons** added on Movie detail, Franchise detail, and Series detail pages (deep-links to /tv-networks).

### Files changed
- `src/game/data.ts` — added `tv_pbs_world`, `tv_bbc_world` to seed.
- `src/game/sim.ts` — region check in carriage quote; `renameChannelPack`, `setChannelPackMonthlyFee` new exports.
- `src/game/state.tsx` — wired both new actions.
- `app/tv-networks.tsx` — tab rename, deals→mine merge, pack manage modal, region-aware carriage, region-aware channel picker.
- `app/movie/[id].tsx` — License to TV Network button (owned, released).
- `app/franchise/[id].tsx` — License to TV Network button.
- `app/series/[id].tsx` — License to TV Network action.

## V41 — Phase 2 (NEXT)
Still open from user feedback (not in this pass):
- **TV licensing per-network refactor** — content licenses currently tied to specific channels; user wants network-level licensing with reshuffling between owned channels/packs.
- **Bulk-select movies from TV-network detail** — multi-select pack to license to a network in one round trip.
- **"Where my content is licensed" view** — per-movie / per-series page section listing TV channels currently broadcasting it.
- **Cinema Manager: AI-studio supplier deals** — verify rivals propose supplier deals for player-owned cinemas; surface them.
- **TV Series creator parity with Movie creator** — talent picker from pool (writer/director/cast), inline negotiation overlay, per-season renewal flow with cast retention/negotiation.
- **Festivals visibility** — currently 4/year (Wk 6/18/30/42), 3-week auction window. User reports not seeing them — add dashboard quick-link + persistent news entries.
- **Awards audit** — verify Wk 46 ceremony fires every year; surface winners more prominently.

## Architecture Constants
- `WEEKS_PER_YEAR = 48` (NOT 52)
- Cash in `$B`, budgets often in `$M`; type system does not enforce. Read carefully.
- All player TouchableOpacity have `testID` (kebab-case).
- Theme: cyan page (`#3FB6D9`), dark cards (`#1E1F23`); `T.*` tokens in `src/ui/theme.ts`.
- `// V41` markers on new additions.

## Build & Deploy
- Restart: `sudo supervisorctl restart expo` after sim.ts changes.
- Publish APK/IPA via Emergent publish button (top right).
- Save to GitHub via Emergent save button.
