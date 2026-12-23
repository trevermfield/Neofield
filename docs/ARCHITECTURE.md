# Architecture

## Layout
| Path | What it is |
| --- | --- |
| `game/app_script.html` | The whole UI and game logic: one inline IIFE (about 6,300 lines). Screens, adventure, side quests, battle UI, saves, Link Battle, dev tools. |
| `game/index_markup.html` | Markup and CSS for every screen. |
| `game/regional.js` | The Neofield Mon families (stages, stats, moves, MonDex text), `ROUTES` (wild pools), `STARTERS`, boss/legendary species, `REGIONAL_IDS`. Injects the Mons into the simulator's data. |
| `game/art.js` | Maps Mon ids to pictures (`MON_PICS`). |
| `game/adventure.js` | `newMember`, `growMember`, `randomMon`, `playerSets`, `awardXP`, `regionalWild(i, level)`. |
| `game/core.js` | Wrapper over `@pkmn/sim`: format `gen9nationaldexubers`, `parseTeam`, damage `estimate` (for move hints), `aiChoose` (computer opponent), the catch guard. |
| `game/builder.js` | Build Your Own Team: `checkTeam`, `learnableMoves`, level-matched gym teams. |
| `game/teams.js`, `game/*_team.txt` | The 17 gym teams and special teams (Elite Four etc.), in Showdown text format. |
| `game/progress.js` | Badge and progress helpers. |
| `game/items.js` | The 60 held items (Bagdex): table, simulator mapping, the custom gray items, log renaming. Art is in `www/items/NN.webp`. |
| `game/*_test.mjs`, `fuzz.mjs`, ... | Node test scripts for the engine (run directly with `node`). |
| `sim/` | Playthrough bot (`sim/README.md`). Reads constants straight from `app_script.html`. |
| `scripts/build.mjs` | Bundles `game/` into `www/engine.js` (global `Engine`) and `www/index.html`. `--artifact` builds a single-file variant. |
| `www/` | The deployed site. Committed assets: `mons/`, `mons/lustrous/`, `portraits/`, `areas/`, `dex/`, `summit/`, `music/`, icons. **Build output, git-ignored:** `engine.js`, `index.html`, `version.json`. |
| `android/` | Capacitor Android shell. It loads the website URL, so game updates need no new APK. |
| `.github/workflows/website.yml` | On push to `main`: `npm ci`, `npm run build`, deploy `www/` to GitHub Pages. |
| `.github/workflows/android.yml` | Builds the APK when `android/**` changes; writes the app's server URL from the repo owner/name. |

`E` inside `app_script.html` is the engine namespace (`Engine` from `engine.js`).

## Game modes
- **Adventure**: the main game. Prof. Okla, 17 routes and gyms, side quests, Team Shamburg, Victory Summit (Elite Four and Champion), New Game+.
- **Battle Hall**: single gym battles, Badge Rush (17 gyms, Elite Four, Champion), Elite Four challenge, Link Battles, Build Your Own Team. Hall teams have three sources (tabs): gym teams, the Adventure team, and built teams.
- 4 save slots per device. Built teams are shared across slots.

## Adventure state `A`
One object per save slot. Notable fields: `team`, `box` (the Farm), `dex`, `pos` (gyms beaten, 0 to 17), `done`, `summit`, `hof`, `hofStart` (New Game+ count), `quests` (side quest progress by area index), `tk`, `playerName`, `regional`, `dev`, `cryoGift`, `noShareXp` (Foster only), and migration flags `questsV3`, `questsV4`.

## Side quests (indexes matter)
- `AREAS` in `app_script.html`: 17 ordinary areas (index 0 to 16), then 6 Laurel Pass legendary sites, then the Glitch Shore (last, `MISS = AREAS.length - 1`). `LEG0 = AREAS.length - 6` (first legendary site, index 17) and `MISS` is the Glitch Shore (index 23); both are computed from the array length, so adding an ordinary area before them shifts them automatically (but saves still need a migration).
- Area `i` unlocks after gym `i+1` is beaten (`i < min(A.pos, LEG0)`). Area 15 is Rainrush Valley (after Parchmont); area 16 is Dragon's Den (after Skyquiver, the 17th gym).
- The wild Mons of area `i` come from `ROUTES[i]` via `E.regionalWild(i, level)`. `ROUTES[0]` is "Route 1", so area 15 uses the Route 16 pool and area 16 the Route 17 pool.
- Levels: `questLevel(i)` is the average of the two nearby gym levels (`GYM_LV`) unless the area sets `qlv` (Dragon's Den: 61) or `lv` (legends). The trainer is one level above the quest level. After the Victory Summit is complete every trainer is level 80.
- Art and layout: `www/areas/<slug>.webp` (780x910), `AREA_ART[name]` = five percent coordinates `[x, y]`: entrance, three wild spots, trainer. Slug comes from `areaSlug`. Weather per area: `AREA_WX`; applied by `applyAreaWx`. Trainer portraits: `www/portraits/t-<trainer>.jpg`, via `TRAINER_ART` and `TRAINER_NAMES`.
- Dev placement tool (Developer mode): tap the picture to record stop positions, copy the JSON from the text box (stored in localStorage `areaStops` while testing), then put the values into `AREA_ART`.

## Saves and migrations
- localStorage keys are `slot1.` to `slot4.` plus shared keys (`builtTeams`, `recentTeams`, `lastSlot`, ...). See `SLOT_KEYS` and `SHARED_SAVE_KEYS`. "Save backup" in Options exports and imports them.
- `migrateA()` runs when a save loads. **Whenever you reorder or insert anything that saves refer to by index, add a flagged migration there and set the flag in the new-save object too** (otherwise brand-new saves get shifted on their second load). Example: `questsV4` shifted `A.quests` keys 15 and up by one when Rainrush Valley was inserted.
- Renamed Mons are handled by an id map in the same function.

## Held items and the Bagdex
- `game/items.js` is the one table (`HELD`, numbers 1 to 60 as in the family's Bagdex sheet). Most items copy a real Showdown item: `base` is that item, and in battle the Mon holds the **real** item (so rules that check for it, like Light Clay and Heavy-Duty Boots, keep working). `E.shownItemName` turns the real name back into the Neofield name in the battle log and lead screen, in the Adventure and when the Adventure team fights in the Battle Hall (`neoItems()`). Gray items 1 to 9 are custom and injected into the simulator in `items.js` (+15% to two types); `core.js` `estimate()` adds the same 15% to damage hints.
- Saves: a Mon holds one item as `m.held` (item number, 0 or missing = none). `A.items` is `{number: free copies}` (copies a Mon is holding are not counted). Non-fruit items exist once; fruits (group green, `stack`) stack. New saves start with `items: {}`; `migrateA()` adds it to older saves. No renumbering is needed because nothing indexes by item number in other saves.
- `setAtLevel(..., {item})` and `playerSets` put the held item on the battle set. The Battle Hall's "Adventure team" gets the same items. Fruits eaten in a Hall battle are not used up (only Adventure's `readAdvHP` clears `m.held` when `E.fruitWasEaten`).
- Locked items (`LOCKED` in `items.js`: 10, 24, 43, 53, 60) show as "???" with no art, name or text and have no battle code yet. Remove a number from `LOCKED` to unlock it (10 also needs the Abyssal and Ascendant types; 24 works in battle but players cannot find it yet; the Developer tools hand it out).
- The Bagdex is a full-screen overlay (`#bagdex`, code under "Bagdex: held items" in `app_script.html`), opened from the Bag ("View Bagdex") and from the battle bag (view only). Give and Take only work outside battle. Items return to the bag when a Mon is released or traded. It shows on every Neofield adventure (`bagdexOn()`); the Developer tools have a "Every held item" button.
- Rewards: `winHeld(who)` gives an item for a first win, `findFruit()` rolls `FRUIT_CHANCE` after wild battles, `addCaught()` rolls `WILD_HELD_CHANCE` for a fruit held by the caught Mon (added after the battle, never in the simulator), and `syncHeld()` runs whenever a save starts or loads and hands over anything still owed. `A.itemsWon` is `{who: item number}`, keyed by leader key or trainer name (not index, so reordering `AREAS` is safe; renaming a trainer's key needs a migration). A save without `A.itemsWon` is from before Stage 2. `nextHeldItem` in `items.js` picks the item. If you unlock a new non-fruit item, there is no trainer left to give it.
- Trainers' items: `game/trainer_items.js`. `trainerItems(who, sets)` applies the list, `summitItems(sets)` picks six different items for an Elite Four team from `SUMMIT_PICKS`. If a leader's team changes, update `SUMMIT_PICKS` and run `node game/trainer_items_test.mjs`.
- Tests: `node game/bagdex_test.mjs` (table, names, art) and `node game/bagdex_battle_test.mjs` (every item's effect in a real battle). Run both after changing `items.js`; a newly unlocked item must be added to the battle test. Item lines in the battle log are in `translate()` (`-item`, `-enditem`, `-activate`, `-fail`).

## Battle engine details (`@pkmn/sim`)
- Format `gen9nationaldexubers`; Neofield Mons and custom moves are injected at startup (`regional.js`, `copyMove`).
- Weather/terrain set from code needs a source: `setWeather(id, 'debug')`; duration 0 means permanent.
- Side-condition handlers use plain `onX` names (e.g. `onTryHeal`).
- Wild catch guard (`CATCH_GUARD` in `core.js`): a wild Mon at 1 HP cannot attack or heal for the rest of that turn, and healing is frozen once the catch prompt is up.
- `estimate()` (damage hints) must never return null; moves with `basePowerCallback` use formulas or a fallback base power of 60.
- Messages the sim logs but the game does not show are a recurring source of "nothing happened" reports. Check `log()` handlers (`case 'cant'`, `-activate`) when adding abilities, terrains or moves.

## Test hooks and dev mode
- Open the page with `?test` to get `window.__neoTest`. `.adv` has `start(name, familyKey)`, `A()`, `bag()`, `openQuest(i, o)`, `champIntro`, `champDefeat`, `refreshQuests`, `fight`, `win`, `summit`, `migrate`, `mutA`, and more. Search `__neoTest` in `app_script.html`.
- Developer mode (`devOn()`) shows dev buttons (restart a side quest, place stops, jump around). Dev tools must stay hidden when it is off.
- Test saves are throwaway; start one with `__neoTest.adv.start('Bob', 'cryodon')`. Starter family keys are in `STARTERS`.

## Name-locked content
`isTannerName`, `isTuckerName`, `isMakennaName`, `isAnnaName`, `isTylerName`, `isTT()`, and `isFosterName`. Victory Summit mode comes from `summitForName`: `classic` (Tyler), `anna`, `tucker`/`tanner` variants, and `open` for everyone else.

## Omega evolution
- `game/omega.js` holds everything: the `OMEGA` table (types, ability, stats, four moves), the signature moves (`SIGNATURES`), and the battle rules (`installOmega`, called by `createBattle`).
- The Omega Seed is a mega stone to the simulator, so its Mega rules decide who may change and when. The choice is `move N mega`, where N counts the Omega moves.
- A form is `<Name>-Omega` with id `<id>omega` and its pictures at `www/mons/<id>omega.png` and `www/mons/lustrous/<id>omega.png` (used when the Mon that spent the seed is Lustrous). HP must match the normal form; the total must be +100, or the entry's `bonus` (Wyrmega: 50).
- To add one: add it to `OMEGA`, its signature move to `SIGNATURES`, and its picture, then run `node game/omega_test.mjs`. A signature with a new kind of effect needs its own checks there.
- The move buttons switch with `omegaOn()` in `renderControls` and `renderControlsMulti`. The tick belongs to one battle, turn and Mon.
