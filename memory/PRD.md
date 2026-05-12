# Tycoon Cinema App — PRD / Session V42

## What this app is
A single-player movie/TV studio tycoon simulation built in React Native + Expo. Player runs a studio, streaming services, cable channels, owned cinemas, and a cable carriage network. Fully client-side, AsyncStorage-backed.

## V42d (this round) — UI breathing room + bug fix

### Tab order fixed
- "My Cable" tab is now **right next to "My TV Network"** as requested
- Final order: Networks → My TV Network → My Cable → Cable

### Carried channels list is now collapsible
- Big tappable header `CARRIED CHANNELS (N) — Region` with chevron up/down
- Tap to collapse — frees a huge amount of space when you have many channels
- Delete buttons enlarged from 18px to 22px with bigger touch padding (44pt friendly)

### Tier configurator no longer cramped
- New `tcChip` style: **larger padding (14×10), 13px font, 2px borders, 42pt min-height** — proper touch targets
- Tier card padding doubled (16px), 2px border, more spacing between tiers
- Tier name input enlarged: 17px font, 12px padding, 2px border
- Price input bigger: 12px padding, 15px font
- PPV button bigger: 16×12 padding, 18px icon
- Delete tier icon enlarged to 24px with 12px touch padding
- Section labels bumped to 12px bold with emoji prefixes (📺 channels, 🎁 packs, 📡 streaming)
- Streaming service name in bundle picker bumped from 10px dim → 12px bold

### Critical bug fix
- Found and fixed pre-existing **Rules of Hooks violation** in `tv-networks.tsx`: a `useMemo` and one `useState` were located AFTER `if (!state) return null`. Moved both above the conditional return. The crash you'd hit after a fresh new game is gone.

## V42c — Tier Configurator UX (earlier this session)
- Auto-clustered "sister channels" into packs by name prefix
- Per-cable-tier streaming bundle: pick basic/standard/premium of each service
- Default-in for new channels added to cable carriage

## V42b — Cable Empire Expansion (earlier this session)
- **1,200 TV channels** seeded on Day 1 (200/region × 6 regions, 30/50/20 ratio)
- Bulk multi-select licensing modal with search, kind filter, sort
- Channel pack add/remove channels, channel-pack-as-tier-add-on
- Tier name editable

## V42 — Foundations (start of session)
- Manual save slots (save/load/overwrite/delete from Dashboard)
- Starting cash 500M / 1B / 10B / 50B / 100B / 250B
- Cinema build costs halved
- AI franchise discipline (trilogy bias, mega-franchise penalty)

## Still queued for next session
- Whole-network single-deal licensing for TV networks
- TV Series creator parity with movie NegotiationModal
- Cinema Manager / TV Network Manager auto-deal proposals
- Marketing expansion to TV series, channels, cable carriage

## Architecture Notes
- WEEKS_PER_YEAR = 48
- ALL hooks must be above `if (!state) return null;` in screen components (this rule was being violated; now fixed in tv-networks.tsx)
- ESLint TS parser errors on big files are known — Metro is source of truth
- Save keys: main `mooncinema_save_v8`, slots `mooncinema_slot_<name>`, index `mooncinema_slots_index`
- 3-edit pattern for new sim actions: implement in sim.ts → alias in state.tsx import → wire in GameContext.Provider
