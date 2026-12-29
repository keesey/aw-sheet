# AW Sheet

Interactive, iPad-friendly character sheet for **Jenluwess "Shim Sham" Wivvashimmeh** (Starfinder 2e Swashbuckler / Battledancer). Tailored to this character only — not a generic sheet.

Live: [`/shim-sham`](https://aw-sheet.vercel.app/shim-sham)

Rules reference: [Archives of Nethys (Starfinder 2e)](https://2e.aonsrd.com).

## Features

- **Combat & exploration** — Encounter / Explore modes, panache, cover, dueling/baton parry toggles
- **HP & Force Field** — damage/healing, temp HP (absorbs first), Raise (3×/day), +2 HP/turn regen
- **Stats** — attributes (with condition highlighting), AC, saves, Perception, Class DC, speeds (land, fly from jetpack, climb), senses
- **Strikes & area weapons** — level-scaling attacks, MAP, attack roll first and then damage for the result you pick (Critical Failure to Critical Success), crit doubling, Deadly on crit, Zero Pistol range-increment penalties
- **Skills & actions** — AoN links, Stylish Combatant (+1 / +2 at 9+) and Continuous Flair (exploration at 11+), bravado actions
- **Saves** — optional Charmed Life first, then the roll, then the result you pick; applies panache from Charmed Life, the daily Meyel's Chosen Pahtra reroll on a critical failure, and sickened reduction from Retch
- **Conditions** — AoN-accurate effects (e.g. fatigued → AC/saves only; enfeebled/clumsy/stupefied via attribute deltas)
- **Equipment** — tabs for each container (Held, Worn, Stowed, Hideaway Limb, Cloud Storage, Dropped), consumable use tracking, ammunition with the weapons using it, ad hoc items in any container, bulk/encumbrance warnings
- **Progression** — level up through 15 (Levels panel: feats, class features, attribute boosts)
- **Rest** — header button; CON×level heal, reset dailies, tick doomed/drained down
- **Notes** — editable runtime notes with automatic session log entries
- **Credits** — ± adjustment

## Local development

Requires **Node.js 24+** (see `.nvmrc`). Uses **Yarn**.

```bash
cd ~/Documents/workspace/aw-sheet
nvm use          # if using nvm
yarn install
yarn dev           # → http://localhost:3000/shim-sham
yarn build         # production build
```

Copy `.env.example` to `.env.local` and set Upstash Redis vars for server-side persistence during local dev. Optionally set `SHIM_SHAM_ACCESS_TOKEN` to test the production unlock flow locally.

Without Redis configured, the API still computes state changes but only the client persists them — `localStorage` key `shim-sham-runtime`, with a yellow banner: *"Vercel Redis not configured — saving to this browser only."*

Default runtime starts at **level 1**, full HP, fresh consumables/dailies (`createDefaultRuntime` in `lib/shim-sham/sheet/static.ts`).

## Deployment

Host on **Vercel** with **Upstash Redis** (Vercel Storage / Marketplace). No custom domain required.

1. Push to GitHub and import in [Vercel](https://vercel.com)
2. Project **Storage** tab → add **Upstash Redis**
3. Env vars are injected automatically (`KV_REST_API_URL`, `KV_REST_API_TOKEN`)
4. Deploy — free tier is plenty for a single-user private sheet
5. Set `SHIM_SHAM_ACCESS_TOKEN` in project env vars (generate with `openssl rand -hex 32`) so only you can load or save the shared sheet state

Without Redis configured, the server still computes state changes but only the client persists them — `localStorage` key `shim-sham-runtime`, with a yellow banner: *"Vercel Redis not configured — saving to this browser only."*

Without `SHIM_SHAM_ACCESS_TOKEN`, sheet load/save remains open for local development.

## Architecture

```
Browser (CharacterSheet.tsx)
  ↕ Server Actions (app/shim-sham/actions.ts)
  ↕ load/save RuntimeState
Upstash Redis (or localStorage fallback on client)
  +
Static data + computed level stats → buildCharacterSheet(runtime)
```

**Runtime state** (mutable): level, HP, panache, encounter/explore toggles, jetpack, parry/cover, credits, conditions, Force Field, consumables, batteries, chem tank, Meyel reroll, notes, ad hoc items.

**Static data** (in code): weapons, skills, actions, inventory, ancestry/class links.

**Computed per level** (from `progression.ts` feats/attribute boosts + rank tables): attributes (`attributes.ts`), AC (`armor.ts`), saves, Perception, Class DC, max HP, strikes, skills.

### Key paths

| Path | Purpose |
|------|---------|
| `app/shim-sham/CharacterSheet.tsx` | Main UI |
| `app/shim-sham/components/panels/` | Conditions, Inventory, Levels panels |
| `app/shim-sham/actions.ts` | Server Actions: load, save, unlock |
| `lib/shim-sham/data/` | Static character content (progression, inventory, actions) |
| `lib/shim-sham/rules/` | Stat computation, conditions, patches |
| `lib/shim-sham/sheet/` | `buildCharacterSheet()`, view model, persistence |
| `lib/kv.ts` | Upstash Redis load/save |

## Data sources

| Source | Used for |
|--------|----------|
| [Level progression gist](https://gist.github.com/keesey/7ae2c20287b0555a44d3f910eecb4530) | `lib/shim-sham/data/progression.ts` (feats, boosts) |
| `lib/shim-sham/sheet/static.ts` | Actions, character identity, default runtime |
| `lib/shim-sham/data/inventory.ts` | Equipment and consumables |
| [Combat playbook gist](https://gist.github.com/keesey/2c6a5bb30f1ccc30e4d4b7fe3e1c7e78) | Reference only (not in UI) |
| Paper sheet (`Scoured Stars/character sheet.png`) | Reference only (not in repo) |

Gist stat blocks list attributes, Fort/Ref/Will, AC, and HP — not Perception or Class DC. The sheet calculates those from AoN rules.

## Server Actions

When `SHIM_SHAM_ACCESS_TOKEN` is set, `loadSheetAction` and `saveSheetAction` require an httpOnly cookie obtained from `unlockSheetAction(token)`. The sheet UI shows an unlock screen automatically.

### `loadSheetAction()`

Returns `{ ok: true, sheet, kvConfigured }` or `{ ok: false, unauthorized: true }`.

### `saveSheetAction(payload)`

Partial runtime updates or actions (same payload shape as before):

```json
{ "panache": true }
{ "action": "hp-delta", "delta": -7 }
{ "action": "activate-force-field" }
{ "action": "deactivate-force-field" }
{ "action": "force-field-regen" }
{ "action": "rest" }
{ "action": "level-up" }
{ "credits": 1500 }
{ "conditions": [{ "id": "frightened", "value": 1 }] }
```

When Redis is not configured, include `_baseRuntime` with the client's current runtime snapshot.

## Known gaps

- **Default runtime** — starts fresh at level 1 (full HP, unused consumables/dailies); not synced to in-game session state.
- **Inventory editing** — worn equipment is view-only; consumable tracking and ad hoc items only.
- **Roll engine** — you pick the result of a Strike or save yourself, including any Keen Flair crit on a 19.
- **Offline** — web manifest for standalone install (`app/manifest.ts`); no service worker / offline cache.
- **Data to verify** — swim speed (35′ with panache at level 6, not in progression).
