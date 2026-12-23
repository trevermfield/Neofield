// Checks Omega evolution in the real simulator: node game/omega_test.mjs (needs `npm ci`).
import {createBattle, applyItem, aiChoose, Dex, estimate} from './core.js';
import {fruitWasEaten} from './items.js';
import fs from 'node:fs';
import {OMEGA, canOmega, omegaMoves, omegaPreview, undoOmega} from './omega.js';
let bad = 0;
const ok = (c, m) => { if (!c) { console.log('FAIL', m); bad++; } };
const mon = (species, moves, o = {}) => ({name: o.name || species, species, moves: [].concat(moves), ability: o.ability || 'Gluttony', item: o.item || '', level: o.level || 100, nature: 'Serious', evs: {}, gender: ''});
const VEN = o => mon('Venuzoid', ['Splash', 'Horn Leech', 'Solar Blade', 'Growl'], {item: 'Omega Seed', ability: 'Mega Sol', ...o});
const LAX = (mv, o) => mon('Snorlax', mv, o);
function start(a, b, type = 'singles', seed = [1, 2, 3, 4]) {
  const bt = createBattle({name: 'Me', team: a}, {name: 'Foe', team: b}, seed, type);
  bt.choose('p1', 'team 123456'.slice(0, 5 + a.length)); bt.choose('p2', 'team 123456'.slice(0, 5 + b.length));
  return [bt, bt.p1.pokemon[0], bt.p2.pokemon[0]];
}
for (const [id, o] of Object.entries(OMEGA)) {
  const n = Dex.species.get(id), w = Dex.species.get(o.name), sum = s => Object.values(s.baseStats).reduce((a, b) => a + b, 0);
  ok(w.exists && w.baseSpecies === n.name, `${o.name} exists`); ok(w.baseStats.hp === n.baseStats.hp, `${o.name}: HP must not change`);
  ok(sum(w) - sum(n) === (o.bonus || 100), `${o.name}: +${sum(w) - sum(n)} stats, should be +${o.bonus || 100}`);
  ok(Dex.abilities.get(o.ability).exists, `${o.name}: ability`); for (const f of ['', 'lustrous/']) ok(fs.existsSync(new URL(`../www/mons/${f}${o.id}.png`, import.meta.url)), `${o.name}: ${f || 'normal'} picture`); ok(!!o.quote, `${o.name}: MonDex quote`); ok(o.moves.length === 4, `${o.name}: four moves`);
  for (const m of o.moves) ok(Dex.moves.get(m).exists, `${o.name}: ${m}`);
  ok(Dex.moves.get(o.moves[3]).pp === 1, `${o.name}: the signature move has 1 PP`);
}
{ // the change itself
  const [b, v, s] = start([VEN(), VEN({name: 'Twin'}), LAX('Splash')], [LAX('Splash', {level: 100}), LAX('Splash', {name: 'B'})]);
  ok(canOmega(v), 'may Omega'); ok(omegaMoves(v).map(m => m.move).join() === OMEGA.venuzoid.moves.join(), 'the buttons');
  const pre = omegaPreview(b, v); ok(pre.storedStats.spa > v.storedStats.spa && v.species.name === 'Venuzoid', 'preview does not change the Mon');
  const hp = v.hp, max = v.maxhp;
  ok(b.choose('p1', 'move 1 mega'), 'choice accepted: ' + b.p1.choice.error); ok(v.moveSlots[0].id === 'splash', 'moves only change when the turn runs');
  b.choose('p2', 'move 1');
  ok(v.species.name === 'Venuzoid-Omega' && v.ability === 'electromorphosis', 'form and ability'); ok(v.hp === hp && v.maxhp === max, 'HP stays the same');
  ok(b.log.some(l => l.startsWith('|move|p1a: Venuzoid|Bolt Strike')), 'attacks the same turn'); ok(v.moveSlots[0].pp === 4 && v.moveSlots[3].pp === 1, 'PP');
  ok(!v.item && fruitWasEaten(v, 24), 'the seed is spent'); ok(!canOmega(b.p1.pokemon[1]), 'one Omega per team');
  ok(Object.keys(v.storedStats).every(k => pre.storedStats[k] === v.storedStats[k]), 'preview stats match');
  // it stays Omega after switching out and in, and its moves and PP stay
  b.makeChoices('switch 3', 'move 1'); b.makeChoices('switch 3', 'move 1');
  ok(v.isActive && v.species.name === 'Venuzoid-Omega' && v.moveSlots[0].id === 'boltstrike' && v.moveSlots[0].pp === 4, 'stays Omega after a switch');
  // the signature move works once
  b.p2.active[0].hp = b.p2.active[0].maxhp; b.makeChoices('move 4', 'move 1'); ok(v.moveSlots[3].pp === 0, 'signature spent');
  if (b.p2.requestState === 'switch') b.choose('p2', 'default');
  ok(!b.choose('p1', 'move 4'), 'the signature cannot be used twice');
}
for (const early of ['Bulbazoid', 'Ivyzoid']) for (const level of [5, 100]) { // only the final stage can Omega evolve, whatever the level
  const [b, v] = start([mon(early, ['Splash'], {item: 'Omega Seed', ability: 'Overgrow', level})], [LAX('Splash')]);
  ok(!canOmega(v) && !v.canMegaEvo, `${early} level ${level} gets no Omega box`); ok(!b.choose('p1', 'move 1 mega'), `${early} level ${level} cannot be forced to Omega`);
  b.choose('p1', 'move 1'); b.choose('p2', 'move 1');
  ok(v.species.name === early && v.item === 'omegaseed' && !fruitWasEaten(v, 24), `${early} level ${level} keeps its form and its seed`);
}
{ // without ticking the box nothing changes; the Knocked-off rule; another Mon with a seed
  const [b, v] = start([VEN()], [LAX('Knock Off')]); b.makeChoices('move 1', 'move 1');
  ok(v.species.name === 'Venuzoid' && v.item === 'omegaseed' && !fruitWasEaten(v, 24), 'an unused seed is kept, and cannot be knocked off');
  const [c, x] = start([LAX('Splash', {item: 'Omega Seed'})], [LAX('Splash')]); ok(!canOmega(x) && !c.choose('p1', 'move 1 mega'), 'other Mons cannot use the seed');
}
{ // Power Plant Nuke undoes stat changes first, both ways; Ground types keep theirs
  const nuke = (boosts, foe = 'Snorlax', vol) => { const [b, v, s] = start([VEN()], [mon(foe, 'Splash', {level: 100})]); s.setBoost(boosts); if (vol) s.addVolatile(vol); b.makeChoices('move 4 mega', 'move 1'); return {hurt: s.maxhp - s.hp, s, v, b}; };
  const a = nuke({}), up = nuke({spd: 6}), down = nuke({spd: -6, atk: -2});
  ok(a.hurt > 0 && up.hurt === a.hurt && down.hurt === a.hurt, `same damage whatever the stat changes: ${a.hurt} ${up.hurt} ${down.hurt}`);
  ok(Object.values(up.s.boosts).every(x => !x) && Object.values(down.s.boosts).every(x => !x), 'stat changes are gone');
  const g = nuke({def: 2}, 'Mudsdale'); ok(!g.hurt && g.s.boosts.def === 2, 'Ground types are immune and keep their boosts');
  const [b, v, s] = start([VEN()], [LAX(['Protect', 'Splash'])]); s.setBoost({def: 1}); b.makeChoices('move 4 mega', 'move 1'); ok(s.hp === s.maxhp && s.boosts.def === 1, 'Protect blocks it');
  console.log(`   a normal Nuke does ${Math.round(a.hurt / a.s.maxhp * 100)}% to a level 100 Snorlax`);
}
{ // Electromorphosis: the next Electric move is doubled
  const hit = foe => { const [b, v, s] = start([VEN()], [LAX(foe)]); b.makeChoices('move 3 mega', 'move 1'); s.hp = s.maxhp; v.hp = v.maxhp; v.setBoost({spa: 0}); const was = !!v.volatiles.charge; b.makeChoices('move 4', 'move 2'); return [was, s.maxhp - s.hp]; };
  const [c1, d1] = hit(['Tackle', 'Splash']), [c0, d0] = hit(['Splash', 'Splash']); ok(c1 && !c0, 'being hit charges it'); ok(d1 > d0 * 1.6, `charged Nuke ${d1} against ${d0}`);
}
for (const [type, n] of [['doubles', 2], ['triples', 3]]) { // every foe, and a target for single-target moves
  const mine = [VEN(), LAX('Splash', {name: 'x'}), LAX('Splash', {name: 'y'})].slice(0, n), foes = ['a', 'b', 'c'].slice(0, n).map(name => LAX('Splash', {name}));
  let [b, v] = start(mine, foes, type); const rest = ', move 1'.repeat(n - 1);
  ok(b.choose('p1', 'move 4 mega' + rest), `${type}: ${b.p1.choice.error}`); b.choose('p2', 'move 1' + rest);
  ok(b.p2.active.every(p => p.hp < p.maxhp), `${type}: the Nuke hits every foe`); ok(b.p1.active.every(p => p.hp === p.maxhp), `${type}: allies are safe`);
  [b, v] = start(mine, foes, type); ok(b.choose('p1', `move 1 2 mega` + rest), `${type}: Bolt Strike with a target: ${b.p1.choice.error}`); b.choose('p2', 'move 1' + rest); ok(v.species.name === 'Venuzoid-Omega', `${type}: changed`);
}
{ // fainting and Revive: back to normal, with the regular moves
  const [b, v] = start([VEN(), LAX('Splash')], [LAX(['Splash', 'Body Slam'])]); b.makeChoices('move 3 mega', 'move 1'); v.hp = 1; b.makeChoices('move 3', 'move 2');
  ok(v.fainted, 'fainted'); applyItem(b, 'p1', 'revive', v); if (b.p1.requestState === 'switch') b.choose('p1', 'switch 2');
  ok(v.species.name === 'Venuzoid' && v.baseMoveSlots[0].id === 'splash' && !canOmega(v), 'revived as a normal Venuzoid, with no seed'); ok(fruitWasEaten(v, 24), 'still spent');
}
{ // no PP refills for an Omega; everyone else still can
  const [b, v] = start([VEN()], [LAX('Splash')]); b.makeChoices('move 4 mega', 'move 1'); v.setItem('leppaberry'); b.makeChoices('move 3', 'move 1');
  ok(v.moveSlots[3].pp === 0 && v.item === 'leppaberry', 'a Leppa Fruit does nothing for an Omega and is not eaten');
  v.eatItem(true); v.moveSlots.forEach(m => { m.pp = m.maxpp; }); ok(v.moveSlots[3].pp === 0 && v.moveSlots[2].pp === 9, 'nothing can raise its PP');
  const [c, w] = start([LAX('Splash', {item: 'Leppa Berry'})], [LAX('Splash')]); w.moveSlots[0].pp = 1; c.makeChoices('move 1', 'move 1'); ok(w.moveSlots[0].pp === 10, 'other Mons still get PP back');
}
{ // Encore does not trap it in an old move
  const [b, v] = start([VEN()], [LAX('Encore')]); b.makeChoices('move 1', 'move 1'); if (v.volatiles.encore) { b.makeChoices('move 3 mega', 'move 1'); ok(b.log.some(l => l.includes("Land's Wrath")), 'Encore'); } else ok(false, 'Encore setup');
}
{ // Omega Bellowtoise
  const BEL = o => mon('Bellowtoise', ['Splash'], {item: 'Omega Seed', ability: 'Torrent', ...o});
  const go = (mv, foe, boosts = {}) => { const [b, v, s] = start([BEL()], [foe]); s.setBoost(boosts); b.choose('p1', `move ${mv} mega`); b.choose('p2', 'move 1'); return {b, v, s, hurt: s.maxhp - s.hp}; };
  const a = go(4, LAX('Splash')), up = go(4, LAX('Splash'), {def: 6}), down = go(4, LAX('Splash'), {def: -6, atk: 2});
  ok(a.v.species.name === 'Bellowtoise-Omega' && a.v.types.join() === 'Water,Steel', 'Bellowtoise changes'); ok(a.v.moveSlots[3].pp === 0, 'Missile Monsoon spent');
  ok(a.hurt > 0 && up.hurt === a.hurt && down.hurt === a.hurt && Object.values(up.s.boosts).every(x => !x), `Missile Monsoon undoes stat changes: ${a.hurt} ${up.hurt} ${down.hurt}`);
  const f = go(2, LAX('Protect')); ok(f.hurt > 0, 'Hyperspace Fury works, through Protect'); ok(f.v.boosts.def === -1, 'and lowers its own Defense');
  const [b2, , x] = start([mon('Snorlax', 'Hyperspace Fury')], [LAX('Splash')]); b2.makeChoices('move 1', 'move 1'); ok(x.hp === x.maxhp, 'nobody else may use Hyperspace Fury');
  for (const n of [1, 3]) ok(go(n, LAX('Splash')).hurt > 0, `Omega Bellowtoise move ${n}`);
  const g = go(1, LAX('Growl')); g.b.makeChoices('move 1', 'move 1'); ok(g.v.boosts.atk === 0 && g.b.log.some(l => l.includes('Full Metal Body')), 'Full Metal Body stops Growl');
  const [b3, v3] = start([BEL(), LAX('Splash', {name: 'x'}), LAX('Splash', {name: 'y'})], ['a', 'b', 'c'].map(name => LAX('Splash', {name})), 'triples');
  ok(b3.choose('p1', 'move 4 mega, move 1, move 1'), 'triples choice'); b3.choose('p2', 'move 1, move 1, move 1'); ok(b3.p2.active.every(p => p.hp < p.maxhp) && b3.p1.active.every(p => p.hp === p.maxhp), 'Missile Monsoon hits every foe and no ally');
  console.log(`   a normal Missile Monsoon does ${Math.round(a.hurt / a.s.maxhp * 100)}% to a level 100 Snorlax`);
}
{ // Omega Shardizar
  const SHA = o => mon('Shardizar', ['Splash'], {item: 'Omega Seed', ability: 'Blaze', ...o});
  const go = (mv, foe, boosts = {}) => { const [b, v, s] = start([SHA()], [foe]); s.setBoost(boosts); b.choose('p1', `move ${mv} mega`); b.choose('p2', 'move 1'); return {b, v, s, hurt: s.maxhp - s.hp}; };
  const a = go(4, LAX('Splash')), up = go(4, LAX('Splash'), {def: 6}), down = go(4, LAX('Splash'), {def: -6, atk: 2});
  ok(a.v.species.name === 'Shardizar-Omega' && a.v.types.join() === 'Fire,Dragon', 'Shardizar changes'); ok(a.v.moveSlots[3].pp === 0, 'White-Flame Diamond-Claw spent');
  ok(a.hurt > 0 && up.hurt === a.hurt && down.hurt === a.hurt && Object.values(up.s.boosts).every(x => !x), `White-Flame Diamond-Claw undoes stat changes: ${a.hurt} ${up.hurt} ${down.hurt}`);
  for (const [n, name] of [[1, 'Magma Storm'], [2, 'Light of Ruin'], [3, 'Dragon Rush']]) { // these can miss, so set accuracy up
    const [b, v, s] = start([SHA()], [LAX('Splash')]); v.setBoost({accuracy: 6}); b.choose('p1', `move ${n} mega`); b.choose('p2', 'move 1'); ok(s.hp < s.maxhp, `Omega Shardizar: ${name}`);
    if (n === 1) ok(!!s.volatiles.partiallytrapped, 'Magma Storm traps'); if (n === 2) ok(v.hp < v.maxhp, 'Light of Ruin has recoil');
  }
  const slam = ability => { const [b, v] = start([SHA()], [LAX(['Splash', 'Earthquake'])]); b.choose('p1', 'move 4 mega'); b.choose('p2', 'move 1'); if (ability) v.setAbility(ability); const s = b.p2.active[0]; s.hp = s.maxhp; const hp = v.hp; b.choose('p1', 'move 1'); b.choose('p2', 'move 2'); return hp - v.hp; };
  const [armor, none] = [slam(), slam('Blaze')]; ok(armor > 0 && armor < none && armor > none * 0.65, `Prism Armor softens a super effective hit: ${armor} against ${none}`);
  const [b3] = start([SHA(), LAX('Splash', {name: 'x'}), LAX('Splash', {name: 'y'})], ['a', 'b', 'c'].map(name => LAX('Splash', {name})), 'triples');
  ok(b3.choose('p1', 'move 4 mega, move 1, move 1'), 'triples choice'); b3.choose('p2', 'move 1, move 1, move 1'); ok(b3.p2.active.every(p => p.hp < p.maxhp) && b3.p1.active.every(p => p.hp === p.maxhp), 'White-Flame Diamond-Claw hits every foe and no ally');
  console.log(`   a normal White-Flame Diamond-Claw does ${Math.round(a.hurt / a.s.maxhp * 100)}% to a level 100 Snorlax`);
}
{ // Omega Wyrmega
  const WYR = o => mon('Wyrmega', ['Splash'], {item: 'Omega Seed', ability: 'Moxie', ...o});
  const go = (mv, foe, prep) => { const [b, v, s] = start([WYR()], [foe, LAX('Splash', {name: 'B'})]); if (prep) prep(b, v, s); b.choose('p1', `move ${mv} mega`); b.choose('p2', 'move 1'); return {b, v, s, hurt: s.maxhp - s.hp}; };
  const BUG = 'Aggron';   // resists Bug, so it survives
  const a = go(4, mon(BUG, 'Splash')); ok(a.v.species.name === 'Wyrmega-Omega' && a.v.ability === 'beastboost', 'Wyrmega changes');
  ok(a.hurt > 0 && a.s.boosts.spe === -3 && a.v.moveSlots[3].pp === 0, 'Mega Mandible Munch: damage, Speed -3, spent');
  for (const g of ['Protect', 'Detect', "King's Shield", 'Spiky Shield', 'Baneful Bunker', 'Silk Trap', 'Obstruct', 'Burning Bulwark', 'Wide Guard', 'Quick Guard']) {
    const x = go(4, mon(BUG, g)); ok(x.hurt > 0 && x.s.boosts.spe === -3, `Mega Mandible Munch breaks ${g}`); ok(x.v.hp === x.v.maxhp && !x.v.status && !Object.values(x.v.boosts).some(Boolean), `${g} does not punish it`);
  }
  const plain = a.hurt;
  for (const c of ['reflect', 'lightscreen', 'auroraveil', 'safeguard', 'mist']) {
    const x = go(4, mon(BUG, 'Splash'), (b, v, s) => s.side.addSideCondition(c, s)); ok(!x.s.side.sideConditions[c] && x.hurt === plain && x.s.boosts.spe === -3, `Mega Mandible Munch smashes ${c}: ${x.hurt} against ${plain}`);
  }
  const sub = go(4, mon(BUG, 'Splash'), (b, v, s) => s.addVolatile('substitute')); ok(!sub.s.volatiles.substitute && sub.hurt === plain && sub.s.boosts.spe === -3, `it smashes a Substitute and hits the Mon behind it: ${sub.hurt} against ${plain}`);
  ok(go(1, mon(BUG, 'Splash'), (b, v, s) => s.addVolatile('substitute')).hurt === 0, 'a Substitute still stops its other moves');
  ok(go(1, mon(BUG, 'Protect')).hurt === 0, 'its other moves are still stopped by Protect');
  const d = go(1, mon(BUG, 'Splash')); ok(d.hurt > 0 && d.v.boosts.def === -1 && d.v.boosts.spd === -1, 'Dragon Ascent lowers its own Defense and Sp. Def');
  for (const n of [2, 3]) { const x = go(n, mon(BUG, 'Splash'), (b, v) => v.setBoost({accuracy: 6})); ok(x.hurt > 0 && !!x.v.volatiles.mustrecharge, `move ${n} hits, then it must rest`); }
  for (const nature of ['Serious', 'Jolly', 'Timid']) { // Jolly is what every Adventure Wyrmega has
    const [b, v, s] = start([WYR({nature, evs: {atk: 252, spe: 252, hp: 4}})], [LAX('Splash'), LAX('Splash', {name: 'B'})]); s.hp = 1; b.makeChoices('move 1 mega', 'move 1');
    ok(s.fainted && v.boosts.atk === 1 && !v.boosts.spe, `Beast Boost raises Attack with a ${nature} nature`);
  }
  { // every other Mon keeps the normal rule: this one has more base Attack, but its Speed is set higher here
    const [b, v, s] = start([mon('Wyrmega', 'Tackle', {ability: 'Beast Boost'})], [LAX('Splash'), LAX('Splash', {name: 'B'})]);
    v.storedStats.spe = v.storedStats.atk + 10; s.hp = 1; b.makeChoices('move 1', 'move 1'); ok(s.fainted && v.boosts.spe === 1 && !v.boosts.atk, 'Beast Boost works as usual for other Mons');
  }
  const n = go(4, LAX('Splash')); console.log(`   Mega Mandible Munch does ${Math.round(n.hurt / n.s.maxhp * 100)}% to a level 100 Snorlax`);
}
{ // Omega Bonpyre
  const BON = o => mon('Bonpyre', ['Splash'], {item: 'Omega Seed', ability: 'Flash Fire', ...o});
  const go = (mv, foe, seed, prep) => { const [b, v, s] = start([BON()], [foe], 'singles', [seed || 1, 2, 3, 4]); if (prep) prep(v, s); b.choose('p1', `move ${mv} mega`); b.choose('p2', 'move 1'); return {b, v, s, hurt: s.maxhp - s.hp}; };
  const a = go(4, LAX('Splash')); ok(a.v.species.name === 'Bonpyre-Omega' && a.v.ability === 'overgrow' && a.v.types.join() === 'Fire,Grass', 'Bonpyre changes'); ok(a.hurt > 0 && a.v.moveSlots[3].pp === 0, 'Smoke Suffocation: damage, spent');
  const n = {brn: 0, psn: 0, '': 0}; for (let i = 1; i <= 200; i++) n[go(4, LAX('Splash'), i).s.status]++;
  ok(n[''] === 0 && n.brn + n.psn === 200 && n.brn > 70 && n.psn > 70, `always one of the two, about half each: ${JSON.stringify(n)}`);
  const kinds = new Set(); for (let i = 1; i <= 12; i++) { // each foe gets its own flip
    const [b] = start([BON(), LAX('Splash', {name: 'x'}), LAX('Splash', {name: 'y'})], ['a', 'b', 'c'].map(name => LAX('Splash', {name})), 'triples', [i, 5, 6, 7]);
    ok(b.choose('p1', 'move 4 mega, move 1, move 1'), 'triples choice'); b.choose('p2', 'move 1, move 1, move 1');
    ok(b.p2.active.every(p => p.hp < p.maxhp && p.status) && b.p1.active.every(p => p.hp === p.maxhp && !p.status), 'Smoke Suffocation hits every foe and no ally'); kinds.add(new Set(b.p2.active.map(p => p.status)).size);
  }
  ok(kinds.has(2), 'foes can get different ones');
  const st = go(4, mon('Aggron', 'Splash')); ok(!st.hurt && !st.s.status, 'Steel types are immune'); ok(go(4, LAX('Protect')).hurt === 0, 'Protect blocks it');
  const f = go(1, LAX('Splash')); ok(f.hurt > 0 && !!f.v.volatiles.lockedmove, 'Raging Fury hits and keeps going'); ok(go(2, LAX('Splash')).hurt > 0, 'Fiery Wrath');
  const seedy = low => go(3, LAX('Splash'), 1, v => { v.setBoost({accuracy: 6}); if (low) v.hp = Math.floor(v.maxhp / 3); }).hurt; const [hi, lo] = [seedy(), seedy(true)]; ok(hi > 0 && lo > hi * 1.4, `Overgrow at low HP: Seed Flare ${lo} against ${hi}`);
  console.log(`   Smoke Suffocation does ${Math.round(a.hurt / a.s.maxhp * 100)}% to a level 100 Snorlax, status damage included`);
}
{ // Omega Werebizon
  const WER = o => mon('Werebizon', ['Splash'], {item: 'Omega Seed', ability: 'Intimidate', ...o});
  const go = (mv, foe, prep) => { const [b, v, s] = start([WER(), LAX(['Splash', 'Body Slam'], {name: 'Friend'})], [foe, LAX('Splash', {name: 'B'})]); if (prep) prep(b, v, s); b.choose('p1', `move ${mv} mega`); b.choose('p2', 'move 1'); return {b, v, s, hurt: s.maxhp - s.hp}; };
  const half = v => v.maxhp - v.hp === Math.round(v.maxhp / 2);
  const a = go(4, LAX('Splash')); ok(a.v.species.name === 'Werebizon-Omega' && a.v.ability === 'shadowshield' && a.v.types.join() === 'Dark,Ghost', 'Werebizon changes');
  ok(a.hurt > 0 && half(a.v) && a.v.moveSlots[3].pp === 0, 'Dark Scythe of the Moon: damage, half its max HP, spent');
  const p = go(4, LAX('Protect')); ok(p.hurt === 0 && half(p.v), 'blocked: still costs half');
  const low = go(4, LAX('Splash'), (b, v) => { v.hp = Math.floor(v.maxhp / 2); }); ok(low.hurt > 0 && low.v.fainted, 'at half HP or less it hits, then faints');
  const ko = go(4, LAX('Splash'), (b, v, s) => { s.hp = 1; }); ok(ko.s.fainted && half(ko.v), 'a knockout costs half too');
  const blood = go(2, LAX('Splash')); ok(blood.hurt > 0, 'Blood Moon'); blood.b.choose('p2', 'move 1'); ok(!blood.b.choose('p1', 'move 2') && blood.b.choose('p1', 'move 3'), 'Blood Moon cannot be used twice in a row');
  ok(go(3, mon('Aggron', 'Splash')).hurt > 0, 'Moongeist Beam');
  const dance = go(1, LAX('Splash'), b => { const f = b.p1.pokemon[1]; f.hp = 1; f.setStatus('par'); f.moveSlots[1].pp = 0; }); ok(dance.v.fainted && dance.b.p1.requestState === 'switch', 'Lunar Dance: Werebizon faints');
  dance.b.choose('p1', 'switch 2'); const f = dance.b.p1.active[0]; ok(f.name === 'Friend' && f.hp === f.maxhp && !f.status && f.moveSlots[1].pp === f.moveSlots[1].maxpp, 'and the next Mon comes in fully healed');
  { const [b, v] = start([WER()], [LAX('Splash')]); b.makeChoices('move 1 mega', 'move 1'); ok(!v.fainted, 'Lunar Dance fails with nobody left to switch in'); }
  const slam = pct => { const [b, v] = start([WER()], [LAX('Crunch')]); if (pct) v.hp = v.maxhp - 1; const hp = v.hp; b.makeChoices('move 3 mega', 'move 1'); return hp - v.hp; }; const [full, hurt] = [slam(), slam(true)]; ok(full > 0 && full < hurt * 0.6, `Shadow Shield at full HP: ${full} against ${hurt}`);
  console.log(`   Dark Scythe of the Moon does ${Math.round(a.hurt / a.s.maxhp * 100)}% to a level 100 Snorlax`);
}
for (const early of ['Bizon', 'Campyre', 'Wyrmie', 'Wyrmpod', 'Shardmander', 'Shardmeleon', 'Grrtle', 'Roartortle']) { const [, v] = start([mon(early, ['Splash'], {item: 'Omega Seed', ability: 'Torrent'})], [LAX('Splash')]); ok(!canOmega(v) && !v.canMegaEvo, `${early} cannot Omega`); }
console.log(bad ? `${bad} problem(s)` : 'Omega evolution OK');
process.exit(bad ? 1 : 0);
