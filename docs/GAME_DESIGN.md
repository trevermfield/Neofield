# Game design and decisions (settled; ask before changing)

## World
- 17 towns and gyms, routes 1 to 17, then the Victory Summit (Elite Four of four, then the Champion). Laurel Pass is a legendary area with 6 sites and 5 trainers. Glitch Shore is the final bonus side quest.
- 50 regular Neofield Mons (families in `game/regional.js`) plus special Mons: legendaries, bosses (Chemo etc.), glitch Mons (MissingNo and its pals), the Mystery Egg line (Anna only), Eeviil/Starreon (Makenna only). Every Mon has a Lustrous (shiny) picture in `www/mons/lustrous/` for the regular 50.
- Numbers (Tyler, December 22, 2026): #001-050 are the regular Mons and #051-100 are reserved for the expansion. Special Mons: #000 Missingno, #900 Eeviil, #901 Starreon, #902 Mystery Egg, #903 Yoshling, #904 Yoshin, #905 Chemo, #906 Weariness, #907 Fear, #908 Death, #909 Pain, #910 Loneliness, #911 Uncertainty.
- Names in our records only, never in the game: #900-901 are "Makenna's Eeviil" and "Makenna's Starreon"; #902-904 are "Anna's Mystery Egg", "Anna's Yoshling" and "Anna's Yoshin". Tyler plans a new Eeviil and Starreon that everyone can catch. The simulator and saves find Mons by name, so the new pair needs its own internal ids and must not take over `eeviil` and `starreon`, which Makenna's save uses.
- "Who's that Mon?" splash lists only the 50 regular Mons.
- "Prof." is used everywhere, never "Professor".

## Progress and difficulty
- Difficulty: Easy, Normal, Hard. New Game+ asks for a difficulty.
- Lustrous odds: wild Mons 2% / 3% / 4% (Easy / Normal / Hard), legendaries half that, +1% wild and +0.5% legendary per New Game+. Beating Prof. Okla adds +5% wild and +2.5% legendary for that run only.
- Legendary catch rates: Nivalux, Storment and Rensylk use rate 14 (about 17% per ball at 1 HP); Okloyama, Hexabeake, Aerialyn and Missingno use rate 10 (about 14%).
- PP is the base amount, not max.
- Starters have equal base stat totals per stage (303 / 405 / 531) with different roles.
- Beating the Champion gives 3x XP. Every Mon in a battle gets at least 1 XP.
- Before the Victory Summit has been beaten once, XP is normal. After that, each Elite Four fight gives every team Mon a flat 100 XP and the Champion 400, regardless of levels (level 100 Mons cannot gain).
- Side quest trainers: level 80 after the Summit is complete; they never field Mons with base stat total 600 or more, legendaries, mythicals, Ultra Beasts or Paradox Mons (including Gouging Fire, Raging Bolt, Iron Boulder, Iron Crown).

## New Game+
- Available on a save slot whose Victory Summit is complete. You lose your team and Farm and pick a new starter. Only MonDex progress (red dots, gold diamonds, blue stars) carries over.
- Prof. Okla's aide revives Cryodon for you once you pass the Route 6 stage; in New Game+ it is always Lustrous. (The old trigger only fired when Route 6 was tapped; it now fires whenever the map opens past that point, once per save.)

## Battle rules
- Wild Mon at 1 HP cannot act that turn and cannot heal while the catch prompt is up (catching is not stun-lockable).
- Doubles and triples exist in link battles and some fights. They are **not** VGC: no bring-4, no level 50, no clauses. All Mons on the team stay in, you pick leads. (A real VGC mode was offered, not requested.)
- Battle Hall teams: Adventure team and built teams can always battle. Only "no Mons" or "a Mon with no moves" blocks a team; legality problems are shown as heads-ups (the checker was deliberately relaxed). The builder's move list still offers only legal moves.
- Black Belt Ryo's Chetswatch knows Ice Punch instead of Coaching, as a one-off exception (Tyler, December 22, 2026). No other Chetswatch can learn it. Trainer move swaps like this are in `TRAIL_MOVES`.
- Area weather in side quests is applied in wild and boss fights (not the six Laurel Pass sites). Rainrush Valley is permanent Rain.
- Immunity messages (Psychic Terrain, Queenly Majesty, Dazzling, Armor Tail) show in the battle log.

## Link battles and trading
- Two phones connect with a 4-letter code through PeerJS. Host picks Singles, Doubles or Triples, or Trade. Trades need both players to accept. Legendary Mons traded away return to their site. Win-loss records are kept per friend by save name.

## Content decisions
- Anna's Victory Summit is a fixed family Elite Four with a fictional placeholder Champion name. Keep it fictional.
- Tucker's starter "dies" at its first evolution (level 16), then Okla returns it after a promise dialogue. Skipped if he has no other Mon.
- Tanner's starter is Eggyhen (only for a save named exactly Tanner). Tanner/Tucker saves have their own gym and side quest intro lines and Tony Perkis in place of the Champion intro (tap to continue on every line).
- Okla's line after the Summit win: "I followed your journey every step of the way."
- Mystery Egg art is Tyler's own AI-made art. Original art is preferred; third-party copyrighted reference art is never used.
- Mega evolutions are paused. Legendaries with healing moves (Rensylk, Aerialyn): no change; they stay difficult.
- A save named exactly **Foster** has a "Shared XP" toggle on the Team & bag screen. Off: only Mons that fought earn XP (including flat Elite Four XP). On is the default.

## Held items and the Bagdex (Tyler, December 2026)
- 60 items. Colors are only visual groups (gray pendants and charms, green fruits and seeds, blue utility, purple tactics, gold power). Most items work exactly like the real item they are based on, under a new name; the gray ones are custom (+15% to two types).
- One item per Mon, on the team or in the Farm. Fruits and seeds (green) stack and are used up for good when they trigger; the Mon holds nothing afterwards. Every other item exists once and can be held by one Mon. Items that fire once in battle (herbs, Sigils, Forced Recall and so on) act like their real item (inert for the rest of that battle) and are held again after the fight.
- Moves that knock off, steal or swap an item only matter during that battle; each Mon has its original item after the fight (unless it was a fruit that was used up).
- Items can be given and taken only outside battle. The Bagdex can be viewed in and out of battle. Taking an item is also possible from a Mon's team card and from the Farm.
- A Mon you trade away or release never takes its item: it goes back to your bag.
- Omega evolution (Tyler, December 22, 2026, in testing): like Mega Evolution, but it needs a held Omega Seed, spent for good the moment it is used, even if you lose or flee. One Omega per team per battle, until the battle ends or the Mon faints. The form has +100 base stats (never HP) and its own four moves; ticking the box switches the buttons. The fourth is a signature move with 1 PP, shown in sparkling gold. After a player's first Omega evolution of a Mon, its MonDex entry gets an Omega button (`A.dex.omega`). Nothing can restore an Omega's PP, Leppa Fruits included. A fainted Omega that is revived comes back in its normal form. The mirrored Champion does not copy Omega Seeds. The three starter Omegas share one signature effect, each in its own type; every other Omega gets a new one. Omega Wyrmega gets only +50 (Sp. Atk +20, Sp. Def +10, Speed +20), because Wyrmega already totals 600, and its Beast Boost always raises Attack (it goes by base stats, not nature or training). So far: Omega Venuzoid, Omega Shardizar, Omega Bellowtoise, Omega Werebizon, Omega Bonpyre and Omega Wyrmega. Those are all the Mons in the game that have Omega art.
- The Bagdex shows every non-locked item from the start of any new game and New Game+, with "Not obtained yet" until you find it. Locked items show "???" (no art, name or text). Locked for now: 10 Strange Coin (needs the Abyssal and Ascendant types), 24 Omega Seed (Omega evolution), 43 Blazing Orb, 53 Reversal Herb, 60 Battle Vest.
- Held items also work in the Battle Hall with the Adventure team.
- Where items come from (Tyler, December 21, 2026): every playthrough starts with #1 Sapphire, #2 Ruby and #3 Emerald Pendant. The other 39 one-of-a-kind items come one each from the 17 gym leaders, 17 side quest trainers and 5 Laurel Pass trainers, on the first win only. Each gives a random item from the first color that is not finished: gray, blue, purple, then gold. Beating or catching any wild Mon has a 40% chance to give a random fruit (fleeing gives nothing). A caught wild Mon also has a 33% chance to be holding a random fruit. This is separate from the 40%, it never eats the fruit in the battle where you catch it, and nothing announces it: it is a surprise on the Team or Farm screen. No held items are sold in shops. Lillian explains held items after you beat her.
- Saves from before this get the pendants and one item for each gym and trainer already beaten, all at once. If such a save has already won the Victory Summit, all 17 side quest trainers count as beaten, because the reset after a Summit win erases which ones were.
- Each named area has one fruit of its own, for fruits found there and fruits held by Mons caught there (Tyler's list, December 22, 2026; `AREA_FRUIT`). Routes, Laurel Pass itself and Prof. Okla's Lab give any fruit. The rates are the same everywhere. The Bagdex says where to find each item, but never names Glitch Shore, which is a secret.
- Enemy trainers hold items (Tyler's list, December 22, 2026), the same on every difficulty and in side quest rematches. The full list is `TRAINER_ITEMS` in `game/trainer_items.js`. "Weak to a type" means 2x or more, 4x included. Each Elite Four battle gives all six Mons a different item. The Champion copies the items the player's Mons hold; the fixed Champion (saves with "Tyler" in the name) has its own six. Enemy items are not shown until they trigger, and they are copies, so the player's items are never affected.

## Style
- Short, friendly in-game text. No real private people's details in the game.
- Saves of existing players must keep working.
