// Checks the Bagdex held items against the real simulator: node game/bagdex_test.mjs
// (needs `npm ci`). Every item that copies a real item must name one that exists, the custom gray items
// must load, and the item art must be there.
import {Dex} from '@pkmn/sim';
import {existsSync} from 'node:fs';
import {HELD, simItem, shownItemName} from './items.js';
import {setAtLevel, playerSets} from './adventure.js';

const dex = Dex.forFormat('gen9nationaldexubers');
let bad = 0;
const fail = m => { console.log('FAIL', m); bad++; };
if (HELD.length !== 60) fail('there should be 60 items');
for (const h of HELD) {
  if (h.locked) { if (simItem(h.n) !== '') fail(`#${h.n} is locked but has a battle item`); continue; }
  const it = dex.items.get(simItem(h.n));
  if (!it.exists) fail(`#${h.n} ${h.name}: no simulator item named "${simItem(h.n)}"`);
  if (h.base && shownItemName(h.base) !== h.name) fail(`#${h.n}: the log name does not map back`);
  if (h.art && !existsSync(new URL(`../www/${h.art}`, import.meta.url))) fail(`#${h.n}: missing art ${h.art}`);
}
// a held item reaches the battle set
const member = {final: {species: 'Charizard', moves: ['Flamethrower'], ability: 'Blaze'}, level: 50, held: 44};
if (playerSets([member])[0].item !== 'Leftovers') fail('a Mon holding Life Essence should hold Leftovers in battle');
if (playerSets([{...member, held: 0}])[0].item !== '') fail('a Mon holding nothing should hold nothing');
console.log(bad ? `${bad} problem(s)` : 'Bagdex items OK');
process.exit(bad ? 1 : 0);
