// Fights with every Bagdex item in the real simulator and checks that it does what its text says:
// node game/bagdex_battle_test.mjs (needs `npm ci`).
import {createBattle, estimate} from './core.js';
import {HELD, simItem, heldInfo, fruitWasEaten} from './items.js';

let bad = 0;
const done = new Set();
const ok = (n, cond, what) => { done.add(n); if (!cond) { console.log('FAIL', `#${n} ${heldInfo(n).name}: ${what}`); bad++; } };
const mon = (species, moves, o = {}) => ({name: species, species, moves: [].concat(moves), ability: o.ability || 'Pressure', item: o.item || '', level: o.level || 50, nature: 'Serious', evs: {}, gender: ''});
// Plays `turns` turns; each side uses its moves in order. Returns the battle and the first Mon on each side.
function play(n, me, foe, turns = 1, o = {}) {
  const b = createBattle({name: 'Me', team: [{...me, item: simItem(n)}, mon('Pikachu', 'Splash')]}, {name: 'Foe', team: [foe, mon('Pikachu', 'Splash')]}, o.seed || [1, 2, 3, 4]);
  const [m, f] = [b.p1.pokemon[0], b.p2.pokemon[0]];
  b.choose('p1', 'team 12'); b.choose('p2', 'team 12');
  if (o.before) o.before(b, m, f);
  for (let k = 0; k < turns && !b.ended && b.requestState === 'move'; k++) {
    b.makeChoices(`move ${Math.min(k + 1, me.moves.length)}`, `move ${Math.min(k + 1, foe.moves.length)}`);
  }
  return {b, m, f, log: b.log.join('\n')};
}
const lost = p => p.maxhp - p.hp;
const LAX = (mv, o) => mon('Snorlax', mv, o), S = 'Splash';
// The damage one attack does with and without the item (same random numbers)
const ratio = (n, me, foe) => lost(play(n, me, foe).f) / lost(play(0, me, foe).f);
const near = (x, want) => Math.abs(x - want) < 0.04;

// gray: +15% to two types, nothing for others; the damage hint agrees
const MOVE = {Water: 'Surf', Dark: 'Dark Pulse', Fire: 'Flamethrower', Fairy: 'Moonblast', Grass: 'Energy Ball', Electric: 'Thunderbolt', Psychic: 'Psychic', Ghost: 'Shadow Ball', Flying: 'Air Slash', Rock: 'Power Gem', Bug: 'Bug Buzz', Ground: 'Earth Power', Ice: 'Ice Beam', Fighting: 'Aura Sphere', Poison: 'Sludge Bomb', Normal: 'Hyper Voice', Dragon: 'Dragon Pulse', Steel: 'Flash Cannon'};
for (const h of HELD.filter(x => x.types && !x.locked)) {
  for (const t of h.types) {
    const foe = mon(t === 'Ghost' || t === 'Psychic' ? 'Lugia' : 'Blissey', S, {level: 100}), me = mon('Mewtwo', MOVE[t], {level: 100});
    const r = ratio(h.n, me, foe);
    ok(h.n, near(r, 1.15), `${t} attacks changed by x${r.toFixed(2)}`);
    const hint = n => { const x = play(n, me, foe, 0); return estimate(x.b, x.m, x.f, x.m.moveSlots[0].id).frac; };
    ok(h.n, near(hint(h.n) / hint(0), 1.15), `${t} damage hint`);
  }
  const other = h.types.includes('Water') ? 'Fire' : 'Water';
  ok(h.n, ratio(h.n, mon('Mewtwo', MOVE[other]), mon('Blissey', S)) === 1, `changed ${other} attacks`);
}

// green: used up for good
const eaten = (n, r, cond, what) => { ok(n, cond, what); ok(n, fruitWasEaten(r.m, n), 'should count as used up'); };
{
  let r = play(11, LAX(S), mon('Machamp', 'Seismic Toss'), 3); eaten(11, r, lost(r.m) < 150 && /\[from\] item: Sitrus Berry/.test(r.log), 'should heal');
  r = play(11, LAX(S), mon('Machamp', 'Seismic Toss'), 1); ok(11, !fruitWasEaten(r.m, 11) && r.m.item, 'should be kept above half HP');
  r = play(12, LAX(S), mon('Gengar', 'Confuse Ray')); eaten(12, r, !r.m.volatiles.confusion, 'should cure confusion');
  for (const [n, st] of [[14, 'par'], [15, 'psn'], [16, 'brn'], [17, 'frz'], [23, 'slp']]) {
    r = play(n, LAX(S), mon('Gengar', S), 1, {before: (b, m) => m.setStatus(st)}); eaten(n, r, !r.m.status, `should cure ${st}`);
  }
  r = play(18, LAX(S), mon('Gengar', S), 1, {before: (b, m) => { m.moveSlots[0].pp = 1; }}); eaten(18, r, r.m.moveSlots[0].pp === 10, 'should restore 10 PP');
  for (const [n, sp, mv] of [[13, 'Snorlax', 'Brick Break'], [19, 'Venusaur', 'Flamethrower'], [20, 'Blastoise', 'Thunderbolt'], [21, 'Venusaur', 'Ice Beam'], [22, 'Raichu', 'Earth Power']]) {
    r = play(n, mon(sp, S), mon('Gengar', mv)); const no = play(0, mon(sp, S), mon('Gengar', mv));
    eaten(n, r, near(lost(r.m) / lost(no.m), 0.5), 'should halve the attack');
  }
  // a fruit that was knocked off or swapped away comes back; one that was eaten stays used up even if the Mon holds something else later
  r = play(12, LAX(S), mon('Gengar', 'Knock Off')); ok(12, !r.m.item && !fruitWasEaten(r.m, 12), 'a knocked-off fruit should come back');
  r = play(12, LAX(S), mon('Gengar', ['Confuse Ray', 'Trick'], {item: 'Leftovers'}), 2); ok(12, r.m.item === 'leftovers' && fruitWasEaten(r.m, 12), 'eaten, then given an item by Trick');
}

// blue
{
  const accuracy = n => { let a = 0; play(n, LAX('Focus Blast'), mon('Blissey', S), 1, {before: (b, m, f) => { a = b.runEvent('ModifyAccuracy', f, m, b.dex.getActiveMove('focusblast'), 70); }}); return a; };
  ok(25, near(accuracy(25) / 70, 1.1), 'should raise accuracy by 10%');
  let crit = 0; play(26, LAX('Tackle'), LAX(S), 1, {before: (b, m, f) => { crit = b.runEvent('ModifyCritRatio', m, f, b.dex.getActiveMove('tackle'), 1); }}); ok(26, crit === 2, 'should raise the critical-hit stage');
  let r = play(27, LAX(S), mon('Machamp', 'Tackle')); ok(27, lost(r.f) === Math.floor(r.f.maxhp / 6), 'should hurt the attacker');
  r = play(28, LAX(S), mon('Machamp', 'Fake Out')); ok(28, lost(r.m) > 0 && !/flinch/.test(r.log), 'should stop the flinch');
  r = play(29, LAX(S), mon('Gengar', 'Spore')); ok(29, !r.m.status, 'should block powder moves');
  r = play(29, LAX(S), mon('Gengar', 'Sandstorm')); ok(29, !lost(r.m), 'should block sandstorm damage');
  r = play(30, LAX('Hyper Voice'), LAX(S)); ok(30, r.m.boosts.spa === 1 && !r.m.item, 'should raise Sp. Atk');
  r = play(31, mon('Raichu', S), mon('Machamp', ['Earthquake', 'Tackle'])); ok(31, !lost(r.m) && r.m.item, 'should be immune to Ground');
  r = play(31, mon('Raichu', S), mon('Machamp', 'Tackle')); ok(31, lost(r.m) && !r.m.item, 'should pop when hit');
  let fl = 0; for (let i = 1; i <= 60; i++) if (/\|cant\|p2a: Snorlax\|flinch/.test(play(32, mon('Raichu', 'Tackle'), LAX(S), 1, {seed: [i, i, i, i]}).log)) fl++;
  ok(32, fl > 0 && fl < 25, `flinched ${fl} of 60`);
  r = play(33, mon('Raichu', 'Whirlpool'), LAX(S));
  ok(33, r.f.volatiles.partiallytrapped && r.f.volatiles.partiallytrapped.boundDivisor === 6, 'should trap for 1/6');
  r = play(34, mon('Venusaur', 'Solar Beam'), LAX(S)); ok(34, lost(r.f) > 0 && !r.m.item, 'should skip the charge turn');
  r = play(35, mon('Raichu', S), mon('Gengar', 'Taunt')); ok(35, !r.m.volatiles.taunt && !r.m.item, 'should cure Taunt');
  let qc = 0; for (let i = 1; i <= 60; i++) if (/item: Quick Claw/.test(play(36, LAX('Tackle'), mon('Raichu', S), 1, {seed: [i, i, i, i]}).log)) qc++;
  ok(36, qc > 3 && qc < 25, `went first ${qc} of 60`);
  r = play(37, LAX(S), mon('Gengar', S), 0, {before: b => { b.p1.addSideCondition('stealthrock', 'debug'); b.makeChoices('switch 2', 'move 1'); b.makeChoices('switch 2', 'move 1'); }}); ok(37, r.m.isActive && !lost(r.m), 'should ignore entry hazards');
  r = play(38, LAX('Grassy Terrain'), mon('Gengar', S)); ok(38, r.b.field.terrainState.duration === 7, 'terrain should last 8 turns');
  for (const [n, mv] of [[39, 'Rain Dance'], [40, 'Sunny Day'], [41, 'Sandstorm'], [42, 'Snowscape']]) { r = play(n, LAX(mv), mon('Gengar', S)); ok(n, r.b.field.weatherState.duration === 7, 'weather should last 8 turns'); }
}

// purple
{
  let r = play(44, LAX(S), mon('Machamp', S), 1, {before: (b, m) => { m.hp = 100; }}); ok(44, r.m.hp === 100 + Math.floor(r.m.maxhp / 16), 'should heal 1/16');
  r = play(45, LAX(S), mon('Machamp', S)); ok(45, lost(r.m) === Math.floor(r.m.maxhp / 8), 'should hurt non-Poison Mons');
  r = play(45, mon('Muk', S), mon('Machamp', S), 1, {before: (b, m) => { m.hp = 50; }}); ok(45, r.m.hp > 50, 'should heal Poison Mons');
  r = play(46, LAX(S), mon('Machamp', 'Brick Break')); ok(46, r.m.boosts.atk === 2 && r.m.boosts.spa === 2 && !r.m.item, 'should raise both attacks by two');
  r = play(47, LAX(S), mon('Machamp', 'Growl')); ok(47, r.m.boosts.atk === 0, 'should block stat drops');
  const belt = ratio(48, mon('Machamp', 'Brick Break'), LAX(S)); ok(48, near(belt, 1.2), `super-effective hits x${belt.toFixed(2)}`);
  ok(48, ratio(48, mon('Machamp', 'Tackle'), LAX(S)) === 1, 'changed a normal hit');
  for (const mv of ['Reflect', 'Light Screen']) { r = play(49, LAX(mv), mon('Gengar', S)); ok(49, Object.values(r.b.p1.sideConditions)[0].duration === 7, `${mv} should last 8 turns`); }
  r = play(50, LAX(S), mon('Machamp', 'Swords Dance')); ok(50, r.m.boosts.atk === 2 && !r.m.item, 'should copy the boost');
  r = play(51, LAX(S), mon('Machamp', 'Tackle')); ok(51, !r.f.isActive && !r.m.item, 'should force the attacker out');
  r = play(52, LAX(S), mon('Machamp', 'Tackle')); ok(52, r.b.p1.requestState === 'switch' && !r.m.item, 'should ask the holder to switch');
}

// gold
{
  const dmg = (n, turns) => { const r = play(n, mon('Raichu', 'Tackle'), LAX(S, {level: 100}), turns, {before: b => { b.randomizer = d => d; }}); return lost(r.f); };
  const third = n => dmg(n, 3) - dmg(n, 2);
  ok(54, near(dmg(54, 1) / dmg(0, 1), 1) && third(54) > third(0) * 1.25, 'should grow stronger when repeated');
  const orb = ratio(55, mon('Mewtwo', 'Psychic'), LAX(S)); ok(55, near(orb, 1.3), `x${orb.toFixed(2)}`);
  let r = play(55, LAX('Tackle'), LAX(S)); ok(55, lost(r.m) === Math.floor(r.m.maxhp / 10), 'should cause recoil');
  r = play(56, mon('Raichu', S), mon('Machamp', 'Earthquake', {level: 100})); ok(56, r.m.hp === 1 && !r.m.item, 'should survive at 1 HP');
  const speed = n => play(n, LAX([S, 'Tackle']), LAX(S), 0).m.getStat('spe');
  ok(57, near(speed(57) / speed(0), 1.5), 'should raise Speed');
  ok(58, near(ratio(58, mon('Raichu', ['Tackle', S]), LAX(S)), 1.5), 'should raise Attack');
  ok(59, near(ratio(59, mon('Raichu', ['Thunderbolt', S]), LAX(S)), 1.5), 'should raise Sp. Atk');
  for (const n of [57, 58, 59]) { r = play(n, LAX(['Tackle', S]), LAX(S)); ok(n, r.m.getMoveRequestData().moves[1].disabled, 'should lock the first move'); }
}

for (const h of HELD) if (!h.locked && !done.has(h.n)) { console.log('FAIL', `#${h.n} ${h.name} is not tested`); bad++; }
console.log(bad ? `${bad} problem(s)` : `${done.size} items work in battle`);
process.exit(bad ? 1 : 0);
