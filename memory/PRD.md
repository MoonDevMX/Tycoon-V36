# Tycoon Cinema App — PRD / Session V42

## What this app is
A single-player movie/TV studio tycoon simulation built in React Native + Expo. Player runs a studio, streaming services, cable channels, owned cinemas, and a cable carriage network. Fully client-side, AsyncStorage-backed.

## V42 (this session) — Cable Empire Expansion

### Channel inventory (the headline)
- **1,200 TV channels** now seed on Day 1 (was ~30). **200 per region × 6 regions** with 30/50/20 ratio:
  - 60 public + 100 cable + 40 premium per region
  - Verified live: `{"total":1200,"byRegion":{"North America":200,"Europe":200,"Latin America":200,"Asia":200,"Oceania":200,"Africa":200},"byKind":{"public":360,"cable":600,"premium":240}}`
- Procedural generator uses region-themed prefixes + genre flavor + kind-specific suffixes to keep names varied
- `ensureTVNetworks` now runs in `newGame()`, on save load, and every tick — backfills new channels into older saves seamlessly

### Cable carriage UI (major rebuild)
- **Bulk multi-select licensing** — pick many channels at once, single fee applied to all. "Select All Visible" / "Clear" actions.
- **Search by name** input (essential with 200 channels per region)
- **Kind filter chips** (All / Public / Cable / Premium) + **sort chips** (reputation / subscribers / name)
- Each chip shows colored left-border for kind, subscriber count inline
- Display capped at 60 channels with "X of Y, refine search" hint to keep UI responsive
- Bulk LICENSE button shows count: "LICENSE SELECTED (12)"

### Cable tier UI (renaming + add-ons)
- **Editable tier name** (TextInput defaultValue, was readonly Text) — the rename the user kept asking for
- **Channel pack tier add-on** — bundle owned packs into specific tiers as premium benefits (premium tier gets premium packs)
- New `includedChannelPackIds` field on `PlayerCableTier`
- `setPlayerCableTier` now accepts name patches with validation (1-32 chars)

### Channel packs
- **Delete / add channels** to existing packs (min 2)
- Owner-only enforcement

### Economy & Setup (from earlier this session)
- **Cinema build costs halved** ($20M→$8M small, ... $180M→$85M mega)
- **Starting cash tiers**: 500M / 1B / 10B / 50B / 100B / 250B ("Tycoon Heir")
- **Manual save slots** — full save/load/overwrite/delete from Dashboard
- **AI franchise discipline** — trilogy-favoured seeded history (45% chance of exactly 3 films); weekly AI weighs franchises ≥5 films at 0.15x and skips them 70% of the time

## Known V41 items still in queue
- License a whole network as one deal (currently per-channel)
- TV Series creator parity with movie creator's NegotiationModal (talent pool wiring)
- Cinema Manager / TV Network Manager auto-deal proposals for owned cinemas & own channels
- Marketing expansion to TV series, channels, cable carriage
- "My Cable" tab being moved next to channel tabs (UI layout polish)

## Architecture Notes
- WEEKS_PER_YEAR = 48 (12 months × 4 weeks)
- TV channel seed lives in `data.ts`: hand-named array `TV_NETWORKS_SEED` + procedural generator that .push()es to it on module load
- All channels merged into save via `ensureTVNetworks(state)` which keeps unique IDs
- Cable provider seed is similar with 6 per region (`ensureCableProviders`)
- ESLint TS parser errors on the big files are known — Metro bundler is source of truth
- Save slot keys: `mooncinema_slot_<name>`; index at `mooncinema_slots_index`
- Main save key: `mooncinema_save_v8`
