# Tycoon Cinema — PRD

## Snapshot
Frontend-only React Native (Expo SDK 54, expo-router, TypeScript) movie/TV studio tycoon simulator. State via React Context + AsyncStorage. Sim loop in `src/game/sim.ts` (~5.8k lines). V41 expanded networks: 32 TV networks, 34 cable providers (incl. 12 public — 2 per region), Player Cable Carriage Network business vertical.

## V41 — All-in-One Delivery (shipped this session)

### Networks & Carriers
- **+2 public TV networks**: PBS World (NA), BBC World Europa (Europe). Every region now ≥2 public.
- **+12 cable providers (public tier)** — 2 per region (PBS Signal NA, CBC North, BBC Freeview, ARTE Public, TV Brasil, Canal 11 MX, NHK Terrestrial, Doordarshan, ABC FreeNet, TVNZ Public, SABC, NTA Nigeria).
- **`CableProvider.tier` extended** with `'public'` value. New cyan badge.
- **Region match** for cable carriage: `quoteCableCarriageDeal` rejects channel↔provider region mismatches.
- **Public vs commercial match**: public providers carry only public channels; commercial providers (budget/standard/premium) only carry cable/premium channels.

### My TV Network tab
- "Mine" renamed → "My TV Network"; "Deals" tab merged in as header (active outbound license deals with Accept-Counter inline).
- **Channel Pack management modal** (NEW): rename, flat fee edit, per-tier price edit (budget/standard/premium), toggle tiered pricing on/off, all keyboard input.
- **Licensed-in content badge** on each channel.
- **Deprecated "Sign Cable Deal +15%" button REMOVED** from Manage Channel (replaced by Cable Carriage mechanic).
- **Manage Channel programming picker** now shows owned movies AND licensed-in movies (per-network license behavior).

### Per-Network Licensing (refactor)
- `setChannelProgramming` no longer filters out licensed-in content. The licensed pool is *network-wide* — any of player's channels can program any movie covered by an active `channelContentLicense` the player holds.
- User can now reshuffle licensed content across owned channels freely.

### TV Network Licensing Modal — Bulk-style
- Mirrors catalog-pack UX: **Select All**, **Clear**, **Latest 5/10/25**, **Top 5/10/25 by BO**, "X of Y" counter.
- Already-licensed movies shown as disabled with check icon.

### TV Series Creator — homogeneity with Movie creator
- **Multi-select streaming services** (was single).
- **Multi-select channels** (was single) + **channel pack selection** (new).
- Submits primary network/service to `createTVSeries`; additional channels routed via new `addSeriesToChannels` sim action. Packs auto-expand to their member channels.
- TVChannel type gained `programmingSeriesIds?: string[]`.

### Movie page — License-to-Streaming picker
- Publish Offer modal now has **target service multi-select** chips (ALL or specific rivals).
- Default = ALL (back-compat).

### "Where Licensed" view
- Movie detail page (owned, released) shows panel listing:
  · streaming services carrying it
  · TV channels broadcasting it (own + rival)
  · active license contracts

### License to TV Network buttons
- On Movie / Franchise / Series detail pages (deep-links into /tv-networks).

### Cinema Manager
- Inbound proposal probability bumped 0.18 → 0.45/tick — supplier deals now actually surface.

### IP offers — Streaming Series scrapped
- `generateInboundIPOffer` now filters out `category: 'streaming'` IPs (per user request).

### NEW: My Cable Carriage Network (5th tab in `/tv-networks`)
- Player runs Dish/Sky-style cable distribution business.
- **`PlayerCableNetwork` type** with `carriedChannelLicenses[]` (per-sub-per-month fees) and `tiers[]` (Basic/Standard/Premium by default).
- **8 new sim actions**: create, delete, rename, addChannel, removeChannel, setTier (price/PPV/channels/streamingBundle), addTier, deleteTier.
- **`tickPlayerCableNetworks`** weekly economy: tier subscribers grow/shrink by price + content factor, weekly tier revenue, weekly carriage costs paid to channel owners (net to player; rivals receive cash for their channels carried).
- **Launch cost**: $0.5B founding + 0.5M founding subs.
- **Tier features**: keyboard price input, channel-pack assignment chips per tier, PPV on/off toggle, streaming-service bundling (own only).
- Region-locked: cable network only carries channels of its own region.

## Files touched (V41)
- `src/game/types.ts` — `programmingSeriesIds`, `PlayerCableNetwork`, `tier: 'public'`.
- `src/game/data.ts` — +2 public TV networks, +12 public cable providers, `cableCarriageFeeRange` supports `public`.
- `src/game/sim.ts` — region+kind match, `renameChannelPack`, `setChannelPackMonthlyFee`, `addSeriesToChannels`, `setChannelProgramming` (network-wide licensed pool), 8 player cable actions, `tickPlayerCableNetworks`, cinema manager probability, IP offer streaming filter.
- `src/game/state.tsx` — wired all new actions.
- `app/tv-networks.tsx` — tabs (5 now), pack manage modal, bulk license toolbar, programming with licensed-in, region filters, My Cable tab + create + manage + add-channel modals, deprecated button removed.
- `app/create-series.tsx` — multi-select services + channels + packs, `addSeriesToChannels` follow-up call.
- `app/movie/[id].tsx` — service-target multi-select on Publish Offer, "Where Licensed" panel, License to TV Network button.
- `app/franchise/[id].tsx` — License to TV Network button.
- `app/series/[id].tsx` — License to TV Network button.

## Known deferred (not in V41)
- AI cable providers don't currently negotiate against the player's cable network actively (passive seeded baseline only).
- Channel-pack cable carriage (one carriage deal per pack) — packs are carried via individual channel deals.

## Architecture Constants
- `WEEKS_PER_YEAR = 48`
- Cash in `$B`, budgets often in `$M`
- All player TouchableOpacity have `testID` (kebab-case)
- `// V41` markers on new additions

## Build & Deploy
- Restart: `sudo supervisorctl restart expo` after sim.ts changes.
- Publish APK/IPA via Emergent publish button (top right).
- Save to GitHub via Emergent save button.
