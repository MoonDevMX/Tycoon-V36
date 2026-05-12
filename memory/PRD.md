# Tycoon Cinema App — PRD / Session V42

## What this app is
A single-player movie/TV studio tycoon simulation built in React Native + Expo. Player runs a studio, streaming services, cable channels, owned cinemas, and a cable carriage network. Fully client-side, AsyncStorage-backed.

## V42 Changes (this session — addressing user feedback from V41)

### Economy & Setup
- **Cinema build costs halved** (small $20M→$8M, medium $50M→$22M, large $100M→$48M, mega $180M→$85M) so owned cinemas are achievable earlier
- **Starting cash expanded** to 6 tiers: 500M / 1B / 10B / 50B / 100B / 250B (new "Tycoon Heir" tier)
- **Manual Save Slots** — name/save/load/overwrite/delete named snapshots from the Dashboard ("Save Slots" button)

### Cable / TV Channel Expansion
- **~210 TV channels** seeded across 6 regions (was ~30). Ratio per region: ~10 public / 17 cable / 7 premium (30% / 50% / 20%)
- Existing saves auto-merge new channels on load (via `ensureTVNetworks` in load + tick)
- **License-channel-for-cable modal** now sorts by kind (public → cable → premium) with quick-filter chips
- Channel kind shown as left-border accent on each chip for at-a-glance scanning

### Channel Packs
- **Delete channels from pack** (keeps minimum 2)
- **Add more owned channels to existing pack**
- New sim actions: `addChannelToPack`, `removeChannelFromPack`

### AI Franchise Discipline (less mega-franchise spam)
- **Seeded history**: trilogy-favoured distribution (45% chance of exactly 3 films, peaks at 3-5)
- **AI weekly production**: franchises ≥5 films skipped 70% of time; trilogies weighted heaviest in picker
- Originals more likely (probability of using existing franchise lowered 60%→45%)

## Known V41 items still in queue (not yet addressed this session)
- Bulk-licensing UI for cable carriage (sim layer supports it, UI is per-channel)
- License whole network as single deal (currently per-channel licensing only)
- TV Series creator negotiation parity with movie creator's NegotiationModal
- Cinema Manager / TV Network Manager auto-deal proposals for owned cinemas / own channels
- Marketing expansion to TV series, channels, cable carriage
- Cable tier rename UI affordance (sim supports via setPlayerCableTier(name))

## Architecture Notes
- WEEKS_PER_YEAR = 48 (12 months × 4 weeks)
- Cash unit: $B (billions) at studio level, $M (millions) at movie level
- ESLint TS parser errors on `sim.ts`, `state.tsx`, `tv-networks.tsx`, `data.ts` are known — Metro is source of truth
- New sim action 3-edit pattern: implement in sim.ts → alias in state.tsx import → wire in GameContext.Provider
