# AGENTS.md: start here (for any AI coding agent)

This file and the `docs/` folder are the complete project memory for Neofield. A new agent should need nothing else. If you learn something a future agent would need, **add it to these files in the same commit as your change.** Do not leave knowledge only in a chat.

## What this is
Neofield is a phone creature-battling adventure game made by Trever and his brothers (Tyler, Tucker, Tanner). Creatures are called **Mons**. Battles run on the Pokémon Showdown simulator (`@pkmn/sim` 0.10.11). It ships as a website (GitHub Pages) and an Android app (a Capacitor shell that loads the website). Players include family and friends, so saves and behavior must not break for existing players.

Repo: `trevermfield/Neofield`, **public**. Never commit secrets, email addresses, or private links. Pushing to `main` deploys the live game within a couple of minutes.

## Read these next
- `docs/ARCHITECTURE.md`: code map, data model, save format and migrations, sim details.
- `docs/GAME_DESIGN.md`: game rules and design decisions already made (do not reverse them without asking).
- `docs/WORKFLOWS.md`: how to build, test in a browser, and do common tasks (add a Mon, side quest, trainer, art).
- `docs/BACKLOG.md`: open work, feature log, and ideas that are paused.

## Commands
```sh
npm ci
npm run build         # builds game/ into www/engine.js and www/index.html (both git-ignored build output)
npm run check-teams   # every gym team must validate (17 teams OK)
npm run serve         # http://localhost:8080
```
Always run `npm run build` and `npm run check-teams` before pushing.

## Rules that matter
1. **Ask before anything irreversible or that changes a decision in `docs/GAME_DESIGN.md`.** Otherwise make sensible choices and say what you chose.
2. **Do not break existing saves.** Anything index-based (side quest numbers, route numbers, Mon ids) needs a migration in `migrateA()`. See ARCHITECTURE.
3. **Test in a real browser** (Playwright, see WORKFLOWS) for anything visual or interactive, not just by reading code. Say plainly what you could and could not test.
4. **Third-party copyrighted art is not used.** Use only art the family made. Keep the Champion's on-screen name a fictional placeholder; never put a real private person's details in the game or repo.
5. **Name-locked features** exist for specific saves (Tyler, Tucker, Tanner, Anna, Makenna, and others). Check with the `isXName` helpers in `game/app_script.html`; never apply them to other players.
6. **Commits:** short imperative subject, a body if needed. Push to `main` only when the change is tested. If you are an AI agent, add your own attribution trailer per your tool's convention (Claude sessions add `Co-Authored-By` and `Claude-Session` lines).
7. **Don't repaste long outputs into chat.** Summarize. The people you work with are not programmers.
8. Keep user-facing messages short and plain. Name files and buttons the way the game does.

## Who is who
- **Trever**: repo owner, usually relays his brothers' requests. Plain-language communicator.
- **Tyler**: main creative lead (Mon art, story, design). Plays the "classic" Victory Summit.
- **Tucker, Tanner**: get special story content on saves with exactly those names.
- Testers and family play the live site. A save named exactly **Foster** has an extra "Shared XP" toggle.

## Before you finish any task
Update `docs/BACKLOG.md` (move the item to the feature log) and any other doc whose facts changed.
