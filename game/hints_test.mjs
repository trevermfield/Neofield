// Checks that the damage hints know Scrappy: node game/hints_test.mjs
import {createBattle, estimate, Dex} from './core.js';
let bad = 0;
const ok = (c, m) => { if (!c) { console.log('FAIL', m); bad++; } };
const mon = (species, move, ability) => ({name: species, species, moves: [move], ability, item: '', level: 60, nature: 'Serious', evs: {}, gender: ''});
for (const [who, move, ability, foe, hits] of [['Chetswatch', 'Body Slam', 'Scrappy', 'Ripgool', true], ['Chetswatch', 'Body Slam', 'Hustle', 'Ripgool', false], ['Maraudur', 'Brick Break', 'Scrappy', 'Ripgool', true],
  ['Maraudur', 'Brick Break', 'Guts', 'Ripgool', false], ['Yoshin', 'Egg Bomb', 'Scrappy', 'Ripgool', true]]) {
  const b = createBattle({name: 'A', team: [mon(who, move, ability)]}, {name: 'B', team: [mon(foe, 'Splash', 'Gluttony')]}, [1, 2, 3, 4], 'singles'); b.choose('p1', 'team 1'); b.choose('p2', 'team 1');
  const e = estimate(b, b.p1.active[0], b.p2.active[0], Dex.moves.get(move).id); ok((e.eff > 0) === hits, `${who} (${ability}) ${move} on ${foe}: ${e.eff}`);
}
console.log(bad ? `${bad} problems` : 'hints OK'); process.exit(bad ? 1 : 0);
