# Backlog and feature log

Keep this current. When you finish something, move it from **Open** to **Feature log** with one line. Anything dated after the imported log below was added by agents working directly in the repo.

## Open
### Bagdex and held items (Tyler)
- Stage 1 (held items in battle, Bagdex, give and take, saves) and Stage 2 (where items come from, see `docs/GAME_DESIGN.md`) are built on branch `tyler/bagdex-held-items`. The Bagdex is now open to every player.
- Stage 2 was tested in a phone-size browser: starting pendants, fruit after a wild win and none after fleeing, Lillian's lines and item, a side quest trainer, a Laurel Pass trainer, reloading, and older saves catching up.
- Stage 3 (a held item shop at Victory Summit) was dropped: 3 starting pendants + 39 trainers give all 42 one-of-a-kind items. Enemy trainers hold items too (see `docs/GAME_DESIGN.md`).
- Locked items to unlock later: 10 Strange Coin (needs the Abyssal and Ascendant types), 24 Omega Seed (needs Omega evolution), 43, 53, 60.
- Art: #51 Forced Recall got a new family-supplied picture on December 21, 2026. Every unlocked item has art now.
- Bagdex screens tested in a browser at phone size with a stand-in for the battle simulator (installs were blocked): give, swap, take, Farm, release, save, view-only mode. Fixed: the "give to which Mon?" list opened off-screen when scrolled down, and the lead screen showed the original item names.
- Tested with the real simulator (December 21, 2026): `node game/bagdex_battle_test.mjs` fights with all 55 unlocked items; in a phone-size browser, a fruit used up after winning, fleeing, catching and blacking out, item names in the battle log, the Bagdex in battle, choice locks, Emergency Beacon, evolving while holding an item, and a two-phone trade there and back. Fixed: wrong, doubled or missing item messages in the battle log, and an eaten fruit coming back if the Mon was handed another item later in the same battle. Doubles, triples and the Battle Hall with the Adventure team were tested too. Not tested yet: a real phone.
### Tucker and Tanner
- Heavyweights quotes: complete, they are in the Tanner and Tucker gym leader and side quest intros.
- Tanner: needs more brainstorming. Current idea: a rage meter that fills when his Mons are hit by super effective moves and confuses all his Mons if it gets too high. His starter story with Eggyhen is built (see the feature log). Only for a player named exactly Tanner.
- Both: decide the rest and load it in (starters that evolve into silly things, Trever and Tyler popping up to insult them, uncatchable wild Mons like Tuffy). See the "Tucker and Tanner stuff" doc.
### End game
- Decide if we are done or if we want to make something else.
- New game plus: Mondex progress carries over. You start over with one Mon, but your red dots, gold diamonds and blue stars stay with you in every new game plus. You do not keep your Mons: your team and Farm are lost and you choose a new starter like a normal game. Only the MonDex progress carries over (built). A New Game+ button shows on the save slot screen for any file where Victory Summit is complete. It describes what you lose, keep and gain before you confirm (built). Mega evolutions are paused for now.
- NuzLock: a new game plus option, unlocked after beating Hard. Could be a post-launch addition. The rules still need deciding.
- Achievements: decide what they are and where players view them.
### Bugs and cleanup
- Remove the Mon Balls from the images? Most of them are the trainers and Greg. Screenshots of them all are saved.
- Anna's Mystery Egg line: Tyler's art is in (see Completed). Remaining decision: the art was inspired by Yoshi, so keep an eye on it now that it is on the public site.
- Legendaries with healing moves (Rensylk and Aerialyn): decision: no change for now. We can afford to let them be difficult.
### Catch rate and Lustrous numbers
Chance that one Mon Ball catches a legendary at 1 HP with no status, now and with the proposed catch rates.
Legendaries | Catch rate now | Proposed rate | Chance per ball now | Chance per ball proposed
Nivalux, Storment, Rensylk | 30 | 14 | 28% | 17%
Okloyama, Hexabeake, Aerialyn, Missingno | 20 | 10 | 22% | 14%
Chance that a wild Mon or legendary is Lustrous, now and as proposed, with the extra chance each new game plus adds.
 | Easy | Normal | Hard
Today (wild and legendary) | 5% | 10% | 15%
Proposed wild | 2% | 3% | 4%
Proposed legendary | 1% | 1.5% | 2%
Added by each new game plus (wild / legendary) | +1% / +0.5% | +1% / +0.5% | +1% / +0.5%
Gentler option for wild | 3% | 5% | 7%
Tyler notes:
- Tuck/Tan: the gym and side quest intros, Tanner's starter story and Tucker's starter death are built. The Heavyweights quotes are complete. Still open: the rage meter, silly evolutions and uncatchable wild Mons like Tuffy.

### Ideas mentioned recently
- Decided (Tyler, 2026-12-21): Android signing key: nothing urgent. Before any wider release, create a new key, keep it out of the repo, store its passwords in GitHub secrets and have the build workflow read them. Players with the old APK would have to uninstall and reinstall.
- Decided (Tyler, 2026-12-21): no work on Mystery Egg, the Feedback button, data collection or Tanner's rage meter until further notice.
- Optional: a real VGC-style doubles mode (bring 4 of 6, level 50, species/item clauses) if asked.
- Optional: let Misty/Electric terrain in side quest areas not block status moves.
- Player feedback: a Feedback button and a Google Form (spec was written but is not built).
- Data collection from players (visitor counts, anonymous event logging) was discussed, not started.
- Let the Battle Hall builder offer any move (it only offers legal moves today).
- Android keystore (`android/app/gym-battles.keystore`) is committed in a public repo. Check with Trever whether it is a throwaway debug key before the app is published anywhere.

## Feature log
### Since the earlier handoff (newest first)
- Built: in doubles and triples every Mon shows its types next to its level, as short blocks (Wa for Water, Fg for Fighting, Gd for Ground). When a move or ability changes a Mon's types, the battle log says so and its card shows the new ones; a Mon with three types gets the short blocks in singles too (January 1, 2027).
- Built: when an ability causes sleep, poison, a burn, paralysis or freezing (Effect Spore, Static, Flame Body, Synchronize and others), the battle log names it right above, like "[Ability: Effect Spore]" (January 1, 2027).
- Built: arrows below the map card step to the town or route next to you, with its name on the button (December 28, 2026).
- Built: the Farm has a search (name, number or type, like the MonDex) and sorting by newest, oldest, highest level or lowest level, also on the link trade screen (December 27, 2026).
- Fixed: after a move like Hyper Beam, the Recharge button said "undefined"; it now says "Has to rest this turn" (December 27, 2026).
- Fixed: move buttons and computer trainers now know that Scrappy lets Normal and Fighting moves hit Ghost types; they said "No effect" (December 27, 2026). Check: `node game/hints_test.mjs`.
- Fixed: Wyrmie, Wyrmpod and Wyrmega can learn Cut at level 1, as Tyler designed (the simulator hid it as an outdated move). Omega pages use the plain move texts too (December 26, 2026).
- MonDex: tap a level-up move to read what it does (Tyler, December 26, 2026). One opens at a time. The texts come from `game/movetext.js`, which rewrites the simulator's shorthand in plain words; the Team page and the learn-a-move screen use them too. Check them with `node game/movetext_test.mjs`.
- Held items and the Bagdex, Stages 1 and 2 (see `docs/ARCHITECTURE.md`, "Held items and the Bagdex"). Live since December 21, 2026. Bagdex rows restyled to Tyler's mockup (bigger picture, name then a colored #001 number, button beside the picture).
- Rainrush Valley added as side quest 16 (Rain, Ace Catcher Finn, Water/Electric Mons, Route 16 pool); Dragon's Den moved to 17 (after Skyquiver, Route 17 pool, Rayne level 62, 80 after the Summit). Saves migrate.
- Battle Hall no longer blocks teams for legality reasons; only "no Mon" or "a Mon with no moves" blocks.
- Okla's aide now gives the revived Cryodon whenever the map opens past the Route 6 stage (not only when Route 6 is tapped).
- Foster saves: "Shared XP" toggle on Team & bag.
- Glitch Shore art and stop positions; Psychic Terrain / Queenly Majesty / Dazzling / Armor Tail immunity log lines.
- Healing frozen once the catch prompt is up. Electro Ball / Gyro Ball hints fixed. Shadow Force and Electro Shot doubles bug fixed.
- Side quest art as quest map backgrounds, per-area weather and terrain, dev "restart this quest", smooth marker movement along each path.
- Tony Perkis (Tucker/Tanner saves): new art, new intro, defeat scene, tap-to-continue on every line.

### Imported log
- Harsh sunlight now shows a few sun rays that shine and shift, instead of the floating spores.
- Legendary catch rate lowered (see the table above). At 1 HP one ball now works about 17% of the time on Nivalux, Storment and Rensylk, and about 14% on the others.
- Lustrous is harder to farm. Wild Mons are 2% / 3% / 4% on Easy / Normal / Hard, legendaries are half that, and each new game plus adds 1% (wild) or 0.5% (legendary). The gentler 3 / 5 / 7% option is still in the table if we want it.
- All PP lowered from max to base amount.
- Move tutor can teach forgotten moves: it now offers every level-up move a Mon is past the level for and no longer knows, plus the battle-set moves it could already teach.
- Starters now have equal base stat totals at each stage (303, 405 and 531). They keep different roles: the grass line leans on Attack, the fire line on Sp. Atk and Speed, and the water line on defense.
- Level 85 Mon getting no XP from the Elite Four: fixed. Every Mon now gets at least 1 XP from a battle.
- A wild Mon left at 1 HP is too weak to attack for the rest of that turn, so it cannot heal itself out of the catch. The log says it is too weak to attack. If the Mon Ball does not catch it, the Mon can attack again.
- Prof. Okla is usable in the Battle Hall as a team you can use, once the slot's adventure has beaten the Champion or Okla. He was already a Battle Hall opponent.
- Wild Mon lists on routes now show a gold diamond for each Lustrous Mon you have caught, next to the red dot.
- Trading over the link: host picks Trade, both phones show both offers, and the swap happens when both accept. Lustrous and legendary Mons can be traded. A legendary you trade away returns to its site, like a released one. A friend's Mon is rebuilt from the game's own data, so the stats cannot be edited.
- Doubles and triples in link battles: the host picks Singles, Doubles or Triples. A team with too few Mons is padded, the same as against the computer.
- Beating the Champion gives 3x XP.
- The Battle Hall keeps your win-loss record against each friend by their save name, shown after each link battle and in the Link Battle card.
- Lustrous Cryodon in new game plus: when Okla's aide revives Cryodon on Route 7 in any new game plus, it is always Lustrous, and the aide comments on how it shimmers.
- Makenna's special Mon: a player named exactly Makenna is not offered the three starters. Prof. Okla says he found something she will like better and offers only Eeviil (Dark, Fur Coat, all six base stats 80). It evolves into Starreon at level 25 (Dark and Electric, Beads of Ruin, all six base stats 100). Moves are as Makenna's note lists them, with the four renames Night Blade (Dark Pulse), Lightning Storm (Thunder Wave), Thunderbeam (Thunderbolt) and Shooting Star (Searing Shot). Eeviil and Starreon use Tyler's art from the Drive, never appear in the wild, and only show in the MonDex once Makenna has seen them. Its ability is Fur Coat.
- Prof. instead of Professor: every place the game said Professor now says Prof.
Tucker's starter dies (name locked to Tucker): when his starter Mon would evolve for the first time (level 16), it does not evolve. The caption reads "Oh... it died." Back on the map, Prof. Okla says he was having lunch at Chow Garden and heard from other, more competent Mon trainers that it died because Tucker did not love it enough, and asks him to come back to Willow Hearth. After a short talk Tucker promises never to jump on it or throw it against the wall, and gets it back at the level it was just before it evolved, with nothing else changed. If Tucker has no other Mon on his team or Farm, the death is skipped so the team is never empty.
Laurel Pass: all five trainers use the updated intro and after-victory dialogue from the Laurel Pass doc. Black Belt Ryo now has four Mons (Damerish, Banchief, Chetswatch, Maraudoom) and Expert Hana five (Zapybara, Sycamage, Yucrane, Nidomonk, Coltmare).
Tanner and Tucker intros: on saves named Tanner or Tucker, all 17 gym leaders and 16 side quest trainers use Tyler's Tanner and Tucker intro lines from the intros doc. [player name] is replaced with the player's name. Other players still get the normal lines.
Route Mon lists on the open map show "Seen" or "Not seen yet" before catching, then a red dot and "Caught" once caught, or a red dot, gold diamond and "Caught" once the Lustrous is caught.
Anna's Mystery Egg (name locked to Anna): after she picks a regular starter, Prof. Okla also gives her a Mystery Egg at level 1 with Tyler's line about the baby. It hatches at level 5 into Yoshling and evolves at level 17 into Yoshin (Scrappy, the full move list from the note, with Wiggle as the Splash rename and Power Of The One Ring as the Zen Headbutt rename). It is a hidden Mon that only shows in the MonDex once seen. Stats and types were my picks (all Normal). The pictures are Tyler's AI-made art (Misc. Art files 00A, 00B and 00C).
The Mystery Egg's evolution screens and result lines say hatching ("is hatching", "hatched into Yoshling").
Side quest trainers never field legend-class Mons: their teams skip any Mon with a base stat total of 600 or more (Dragonite, Garchomp, Metagross and the like), on top of the legendaries that were already excluded.
Gouging Fire, Raging Bolt, Iron Boulder and Iron Crown (Paradox Mons the game data forgot to tag) are now excluded from every random trainer and wild team, along with the legendaries, mythicals, Ultra Beasts and other Paradox Mons that were already excluded.
Anna's Victory Summit (name locked to Anna): a fixed family Elite Four. Tyler (singles); Tucker, Kaley, Tanner, Oksana, Trever and Rachel (doubles, 1 Mon each); Kent and Lynne (doubles); Makenna, Charlotte and Lillian (triples). The Champion is THE OWNER with a three-image reveal. The Summit screen and Champion intro were tested; the individual fights have not been played through.
Anna's Mystery Egg art: Tyler's images replaced the placeholders for the Mystery Egg, Yoshling and Yoshin. Names, stats, evolutions and moves did not change.
Tony Perkis (Tucker and Tanner saves only): he replaces the Champion's intro. Tony1 silhouette with his first line, Tony2 fades in over it, "Tony Perkis" shows and fades away, then the Icarus, PerkiSystem ([player name]) and "show you a fight" lines. The Champion fight itself is unchanged (the Open Summit mirror team of the player's own Mons). No special defeat line yet.
Prof. Okla's aide: after the first win over Okla he adds that Lustrous sightings are up 5% (wild +5%, legendary +2.5%, on top of difficulty and New Game+). It lasts for that run only and is gone in a New Game+.
Elite Four XP: before the Victory Summit has been beaten once, nothing changes. After that (rematches), each Elite Four fight gives every Mon on the team a flat 100 XP and the Champion 400 XP, whatever the levels or who fought (Farm Mons get none, level 100 Mons cannot gain). A full Summit rematch is 800 XP per Mon, about 8 levels. This replaced the earlier per-knockout floor. Original text: each Elite Four knockout pays at least three quarters of what an even-level fight pays (34 XP, about 800 XP per Mon over all four fights), because a level 80 team earned 2 to 10 XP per knockout from level 62 to 68 foes (Okla's level 99 Mons give about 90). The Champion's XP is now flat too.
Other fixes today: dev tools now only show while Developer mode is on, and New Game+ lets you pick Easy, Normal or Hard.
Walk in the grass in side quests: once a side quest area is cleared (ordinary areas, the Laurel Pass sites and the Glitch Shore), its screen has a Walk in the grass button. Each walk is one wild Mon a little below the quest's level, drawn from the same kinds of Mons as the quest's own wild Mons. You can catch it (Lustrous odds apply) or flee. The result screen has Keep walking and Quest map. Normal XP, double on the Laurel Pass. Losing a grass fight does not restart the cleared quest.
