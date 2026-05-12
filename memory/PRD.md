# Tycoon Cinema App — PRD / Session V42

## What this app is
A single-player movie/TV studio tycoon simulation built in React Native + Expo. Player runs a studio, streaming services, cable channels, owned cinemas, and a cable carriage network. Fully client-side, AsyncStorage-backed.

## V42c (this round) — Tier Configurator UX

### Auto-grouping "sister channels" into packs in tier configurator
- When the tier configurator shows the carried channels, it now **auto-clusters by first word of the name** (e.g. "Pacific Sports Cable", "Pacific Drama Cable", "Pacific News Cable" → "📦 Pacific Pack (3/12)")
- A pack tile shows N/M = how many of its sister channels are in the current tier
- **Tap pack tile** → toggle ALL N channels in/out at once
- **Tap "view" chevron next to the pack** → expand inline list of individual channels (still tap-to-toggle)
- Singletons & pairs render as individual chips (no auto-pack for <3 channels)
- Pack tile color: green (all in), yellow (partial), dark (all out)

### Default channels added to all tiers automatically
- When a channel is licensed for cable via `addChannelToPlayerCable`, it is now auto-added to every existing tier
- Player removes it from cheaper tiers manually (matches the "default in, tap to remove" mental model the user described)

### Per-cable-tier streaming bundle (the tier-of-streaming you asked for)
- The streaming bundle UI is now **per-service tier picker**, not a flat on/off toggle
- For each owned streaming service the tier shows: `[none] [Basic $X/mo] [Standard $Y/mo] [Premium $Z/mo]`
- Premium cable tier can bundle the streaming Premium tier; basic cable bundles streaming Basic
- New field `includedStreamingTiers: { serviceId, tierId }[]` on `PlayerCableTier`
- Legacy field `includedStreamingServiceIds` kept in sync for backward compatibility with existing sim ticks

## V42b — Cable Empire Expansion (earlier this session)
- **1,200 TV channels** seeded on Day 1 — 200 per region × 6 regions, 30/50/20 ratio
- Bulk multi-select licensing modal with search, kind filter, sort
- Channel pack add/remove channels, channel-pack-as-tier-add-on
- Tier name editable

## V42 — Foundations (start of session)
- Manual save slots (save/load/overwrite/delete from Dashboard)
- Starting cash 500M / 1B / 10B / 50B / 100B / 250B
- Cinema build costs halved
- AI franchise discipline (trilogy bias, mega-franchise penalty)

## Still queued for next session
- Whole-network single-deal licensing for TV networks (currently per-channel)
- TV Series creator parity with movie NegotiationModal
- Cinema Manager auto-deal proposals for owned cinemas
- TV Network Manager auto-deal proposals for own channels & cable
- Marketing expansion to TV series, channels, cable carriage

## Architecture Notes
- WEEKS_PER_YEAR = 48 (12 months × 4 weeks)
- TV channels: hand-named `TV_NETWORKS_SEED` array + procedural generator pushed in `data.ts` module load
- `ensureTVNetworks` runs in newGame, save load, every tick — auto-merges new channels for existing saves
- ESLint TS parser errors on the big files are known — Metro bundler is source of truth
- Save keys: main `mooncinema_save_v8`, slots `mooncinema_slot_<name>`, index `mooncinema_slots_index`
- 3-edit pattern for new sim actions: implement in sim.ts → alias in state.tsx import → wire in GameContext.Provider
