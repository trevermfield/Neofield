// Every level-up move in the MonDex has a clear text: node game/movetext_test.mjs
import {Dex} from './core.js'; import './omega.js'; import {levelMoves} from './adventure.js'; import {SPECIES} from './regional.js'; import {moveText, moveNumbers} from './movetext.js';
let bad = 0, n = 0; const seen = new Set();
for (const s of [...SPECIES.map(x => Dex.species.get(x.name)), ...Dex.species.all()]) { let ms = []; try { ms = levelMoves(s); } catch (e) { continue; }
  for (const {id} of ms) { if (seen.has(id)) continue; seen.add(id); n++; const t = moveText(id); if (!t || /pok[eé]mon|pkmn|\(s\)|\bSpe\b|\bSp[AD]\b/i.test(t)) { console.log('FAIL', id, t); bad++; } if (!/PP$/.test(moveNumbers(id))) { console.log('FAIL', id, moveNumbers(id)); bad++; } } }
if (process.argv[2]) for (const s of SPECIES) for (const {id} of levelMoves(Dex.species.get(s.name))) if (seen.delete(id)) console.log(Dex.moves.get(id).name + ' | ' + moveNumbers(id) + ' | ' + moveText(id));
console.log(bad ? `${bad} problem(s)` : `Texts of ${n} moves OK`); process.exit(bad ? 1 : 0);
