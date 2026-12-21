# Workflows

## Setup
```sh
git clone https://github.com/trevermfield/Neofield && cd Neofield
npm ci
npm run build && npm run check-teams
```
Node 22. `www/engine.js`, `www/index.html` and `www/version.json` are build output; never commit them.

## Test in a real browser (Playwright)
1. Serve the built site in the same command as the test (servers started in one step can be stopped before the next):
   `cd www && (python3 -m http.server 8124 &) ; sleep 1`
2. Open `http://localhost:8124/index.html?test`. **Wait 2 to 3 seconds** (about 14 seconds if the "Who's that Mon?" loading splash is still running) before clicking, or the splash can reset state.
3. Drive the game through `window.__neoTest.adv` (see ARCHITECTURE). Example: start a save, jump to a state, call `openQuest(i)`, take a screenshot, read `A()` values.
4. If a click is blocked by an overlay in tests, trigger it with `element.click()` through `page.evaluate`.
5. Screenshots at phone size (390 to 430 px wide). Check nothing wraps or overflows.
The engine alone can be tested with the `node game/*_test.mjs` scripts and the `sim/` bot.

## Add a Neofield Mon
1. Put the picture (transparent background PNG) in `www/mons/<id>.png`; a Lustrous version goes in `www/mons/lustrous/`.
2. Add the family in `game/regional.js` (stages, stats, abilities, moves, MonDex text, which `ROUTES` pool it belongs to).
3. Add the picture to `MON_PICS` in `game/art.js`.
4. `npm run build`, test a wild encounter, the MonDex entry and evolution.

## Add a side quest area
Follow the Rainrush Valley commit (`0385cda`, then `0fc30ab`) as the worked example:
1. Add the picture `www/areas/<slug>.webp` (780x910, quality about 82) and the trainer portrait `www/portraits/t-<trainer>.jpg`.
2. Add the entry to `AREAS`, plus `TRAINER_NAMES`, `TRAINER_ART`, `AREA_ART` (use placeholder stops), `AREA_WX` (weather id).
3. Because `AREAS` is index-based, add a flagged migration in `migrateA()` and set the flag in new saves. Check `LEG0`, `MISS`, unlock messages and any hard-coded indexes.
4. Push, then use the dev placement tool with Trever or Tyler to record real stop coordinates and paste them into `AREA_ART`.
5. Check wild levels, trainer team types and level, and the weather.

## Change an NPC's lines or a trainer's team
Trainer dialogue lives in `app_script.html` (search the trainer or area name). Gym teams are in `game/*_team.txt` and `teams.js`; run `npm run check-teams` after any change.

## Release
Push to `main`. GitHub Actions builds and deploys. Check the live site after about 2 minutes. The Android app loads the site, so it needs a rebuild only when `android/**` changes.

## Working with the family
- Requests arrive in plain language, often with screenshots. Restate what you will change in one or two sentences, do it, then give a short result (what changed, what you tested, one next step).
- If a request names something that does not exist in the code (a misspelled Mon, for example), search for likely matches and ask one short question rather than guessing.
- When something "didn't work" in play, reproduce it with `?test` and the helpers before fixing.
