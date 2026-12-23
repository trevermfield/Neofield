// Omega evolution (Tyler's design, December 22, 2026).
// Like Mega Evolution, but it needs an Omega Seed, which is spent the moment it is used, and the Omega form has its own four moves.
// One Omega per team per battle. It lasts until the battle ends or the Mon faints.
//
// How it fits the simulator: the Omega Seed is a "mega stone", so the simulator's own Mega rules decide when a Mon may change
// and the choice is still written `move N mega`. For an Omega, N counts the OMEGA moves, not the Mon's regular ones.
// installOmega() (called by createBattle) adds the parts Mega does not have: the new moves and spending the seed.
import {Dex, Pokemon} from '@pkmn/sim';
import './regional.js';   // the Mons must exist first

const dex = Dex.forFormat('gen9nationaldexubers');
const toID = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
export const SEED = 'omegaseed';

// ---------- signature moves: brand-new, 1 PP each ----------
// Hits every foe, and undoes each one's stat changes first, so raised defenses do not soften the hit (a Substitute shields it)
// The three starter Omegas share this effect on purpose, each in its own type.
const RESET_ALL = {
  basePower: 150, accuracy: 100, target: 'allAdjacentFoes', flags: {protect: 1, mirror: 1},
  hitsEveryFoe: true,   // in triples it also reaches the foe on the far side
  basePowerCallback(pokemon, target, move) {
    if (target && !target.volatiles['substitute'] && Object.values(target.boosts).some(Boolean)) {
      target.clearBoosts();
      this.add('-clearboost', target);
    }
    return move.basePower;
  },
  desc: "Hits all foes. Each target's stat changes are undone before the damage.",
  shortDesc: 'Hits all foes and undoes their stat changes first.',
};
const SIGNATURES = {
  powerplantnuke: {...RESET_ALL, num: -9101, name: 'Power Plant Nuke', type: 'Electric', category: 'Special'},
  whiteflamediamondclaw: {...RESET_ALL, num: -9103, name: 'White-Flame Diamond-Claw', type: 'Fire', category: 'Physical'},
  missilemonsoon: {...RESET_ALL, num: -9102, name: 'Missile Monsoon', type: 'Water', category: 'Physical'},
  smokesuffocation: {
    num: -9105, name: 'Smoke Suffocation', type: 'Poison', category: 'Physical', basePower: 95, accuracy: 100, target: 'allAdjacentFoes',
    flags: {protect: 1, mirror: 1}, hitsEveryFoe: true,
    // a coin flip for each foe: burned or poisoned (a foe immune to the one it lands on gets nothing)
    secondary: {chance: 100, onHit(target, source) { target.trySetStatus(this.randomChance(1, 2) ? 'brn' : 'psn', source); }},
    desc: 'Hits all foes. Each one is either burned or poisoned, with a 50% chance of each.',
    shortDesc: 'Hits all foes. Each is burned (50%) or poisoned (50%).',
  },
  darkscytheofthemoon: {
    num: -9106, name: 'Dark Scythe of the Moon', type: 'Dark', category: 'Physical', basePower: 220, accuracy: 100, target: 'normal',
    flags: {contact: 1, protect: 1, mirror: 1, slicing: 1},
    // costs half the user's max HP, even if the move is blocked (the same rule as Steel Beam, which the flag also tells the computer players)
    mindBlownRecoil: true,
    onAfterMove(pokemon, target, move) {
      if (move.mindBlownRecoil) this.damage(Math.round(pokemon.maxhp / 2), pokemon, pokemon, this.dex.conditions.get('Dark Scythe of the Moon'), true);
    },
    desc: "The user loses half of its max HP, even if the move is blocked.",
    shortDesc: 'The user loses half of its max HP.',
  },
  megamandiblemunch: {
    num: -9104, name: 'Mega Mandible Munch', type: 'Bug', category: 'Physical', basePower: 180, accuracy: 100, target: 'normal',
    flags: {contact: 1, mirror: 1, bite: 1},   // no `protect` flag, and breaksProtect: every Protect-like move is broken, Wide Guard and the like included
    breaksProtect: true,
    // before the damage: destroy the target's Substitute and everything shielding its side ("Smash. Through. All." - Tyler)
    onTryHit(target) {
      target.removeVolatile('substitute');
      for (const id of ['reflect', 'lightscreen', 'auroraveil', 'safeguard', 'mist']) target.side.removeSideCondition(id);
    },
    secondary: {chance: 100, boosts: {spe: -3}},
    desc: "Smashes Protect and every move like it, Substitute, Reflect, Light Screen, Aurora Veil, Safeguard and Mist before the damage. Lowers the target's Speed by 3.",
    shortDesc: "Smashes through every protection, Substitute and screens included. Lowers the target's Speed by 3.",
  },
};
for (const [id, m] of Object.entries(SIGNATURES)) dex.data.Moves[id] = {pp: 1, noPPBoosts: true, priority: 0, secondary: null, gen: 9, ...m};

// The simulator lets only one Mon use Hyperspace Fury. An Omega that has it in its set may use it too.
const fury = dex.data.Moves.hyperspacefury, furyTry = fury.onTry;
Object.assign(fury, {desc: "Never misses and hits through Protect. Lowers the user's Defense by 1.", shortDesc: "Never misses and hits through Protect. Lowers the user's Defense by 1."});
fury.onTry = function (source, ...rest) {
  const o = omegaForm(source.species.name);
  return o && o.moves.includes('Hyperspace Fury') ? undefined : furyTry.call(this, source, ...rest);
};

// An Omega's Beast Boost goes by its highest BASE stat, so nature and training cannot move it: Omega Wyrmega always gains Attack (Tyler)
const beast = dex.data.Abilities.beastboost, beastKO = beast.onSourceAfterFaint;
beast.onSourceAfterFaint = function (length, target, source, effect) {
  const o = omegaForm(source.species.name);
  if (!o) return beastKO.call(this, length, target, source, effect);
  if (effect && effect.effectType === 'Move') {
    const best = ['atk', 'def', 'spa', 'spd', 'spe'].reduce((a, b) => o.stats[b] > o.stats[a] ? b : a);
    this.boost({[best]: length}, source);
  }
};

// Plain wording for two moves whose original text says "Pokemon"
dex.data.Moves.lunardance.shortDesc = 'The user faints. The next Mon to come in gets all its HP and PP back and is cured.';
dex.data.Moves.moongeistbeam.shortDesc = "Ignores the target's Ability.";

export const isSignature = id => toID(id) in SIGNATURES;

// ---------- the Omega forms ----------
// key: the Mon's id. quote: its MonDex line, shown in italics and quotation marks. stats: hp must stay the same as the normal form.
export const OMEGA = {
  venuzoid: {quote: 'Unrequested Fission Surplus', types: ['Grass', 'Electric'], ability: 'Electromorphosis', abilityText: 'After it is hit by an attack, its next Electric move does double damage.', stats: {hp: 85, atk: 115, def: 110, spa: 120, spd: 105, spe: 96},
    moves: ['Bolt Strike', 'Leaf Storm', "Land's Wrath", 'Power Plant Nuke']},
  shardizar: {quote: 'I am fire. I am death', types: ['Fire', 'Dragon'], ability: 'Prism Armor', abilityText: 'Super effective hits do a quarter less damage to it.', stats: {hp: 76, atk: 127, def: 96, spa: 133, spd: 88, spe: 111},
    moves: ['Magma Storm', 'Light of Ruin', 'Dragon Rush', 'White-Flame Diamond-Claw']},
  bellowtoise: {quote: 'Weapons are part of my religion', types: ['Water', 'Steel'], ability: 'Full Metal Body', abilityText: 'Other Mons cannot lower its stats.', stats: {hp: 86, atk: 136, def: 127, spa: 106, spd: 96, spe: 80},
    moves: ['Steam Eruption', 'Hyperspace Fury', 'Flash Cannon', 'Missile Monsoon']},
  bonpyre: {quote: 'The brightest flame casts the darkest shadow', types: ['Fire', 'Grass'], ability: 'Overgrow', abilityText: 'At a third of its HP or less, its Grass moves do 50% more damage.', stats: {hp: 85, atk: 130, def: 90, spa: 130, spd: 95, spe: 85},
    moves: ['Raging Fury', 'Fiery Wrath', 'Seed Flare', 'Smoke Suffocation']},
  werebizon: {quote: 'I am become Death, shatterer of worlds', types: ['Dark', 'Ghost'], ability: 'Shadow Shield', abilityText: 'At full HP, attacks do half damage to it.', stats: {hp: 105, atk: 130, def: 90, spa: 120, spd: 70, spe: 95},
    moves: ['Lunar Dance', 'Blood Moon', 'Moongeist Beam', 'Dark Scythe of the Moon']},
  // bonus: Wyrmega already totals 600, so its Omega gets +50 instead of +100: Sp. Atk +20, Sp. Def +10, Speed +20 (Tyler)
  wyrmega: {quote: 'The ancient serpent, who is called The Devil', types: ['Bug', 'Dragon'], ability: 'Beast Boost', abilityText: 'Each time it knocks out a Mon, its Attack goes up by 1.', bonus: 50, stats: {hp: 91, atk: 134, def: 95, spa: 100, spd: 100, spe: 130},
    moves: ['Dragon Ascent', 'Roar of Time', 'Hyper Beam', 'Mega Mandible Munch']},
};
const STONE = {};
for (const [id, o] of Object.entries(OMEGA)) {
  const base = dex.data.Pokedex[id];
  o.id = id + 'omega'; o.base = base.name; o.name = `${base.name}-Omega`; o.label = `Omega ${base.name}`;
  STONE[base.name] = o.name;
  dex.data.Pokedex[o.id] = {num: base.num, name: o.name, baseSpecies: base.name, forme: 'Omega', types: o.types, baseStats: o.stats,
    abilities: {0: o.ability}, heightm: base.heightm, weightkg: base.weightkg, color: base.color, eggGroups: base.eggGroups, requiredItem: 'Omega Seed', gen: 9};
  dex.data.FormatsData[o.id] = {tier: 'Illegal'};   // a form with a base Mon needs an entry here
}
dex.data.Items[SEED] = {name: 'Omega Seed', num: -9124, gen: 9, megaStone: STONE, itemUser: Object.keys(STONE), onTakeItem: false,
  desc: 'Held item consumed to Omega evolve.', shortDesc: 'Held item consumed to Omega evolve.'};

const byForm = new Map(Object.values(OMEGA).map(o => [o.id, o]));
export const omegaForm = name => byForm.get(toID(name)) || null;          // 'Venuzoid-Omega' -> its entry
export const hasOmega = name => OMEGA[toID(name)] || null;                // 'Venuzoid' -> its entry
export const canOmega = p => p && p.canMegaEvo && p.item === SEED ? hasOmega(p.species.name) : null;   // may this Mon change right now?

function omegaSlots(o) {
  return o.moves.map(name => {
    const m = dex.moves.get(name);
    return {move: m.name, id: m.id, pp: m.pp, maxpp: m.pp, target: m.target, disabled: false, disabledSource: '', used: false};
  });
}
// What the move buttons show while the Omega box is ticked
export const omegaMoves = p => omegaSlots(canOmega(p));
// The Mon as it will be after changing, for damage hints
export function omegaPreview(battle, p) {
  const o = canOmega(p); if (!o) return p;
  const species = battle.dex.species.get(o.name), stats = battle.spreadModify(species.baseStats, p.set);
  return Object.assign(Object.create(p), {species, types: species.types, ability: toID(o.ability), item: '', storedStats: {...p.storedStats, ...stats}});
}

// An Omega's PP can only go down: no Leppa Fruit, from anywhere, and no other effect may give any back
function noRefill(slot) {
  let pp = slot.pp;
  return Object.defineProperty(slot, 'pp', {enumerable: true, configurable: true, get: () => pp, set: v => { pp = Math.min(pp, v); }});
}
const leppa = dex.data.Items.leppaberry, {onUpdate, onEat} = leppa;
leppa.onUpdate = function (pokemon) { if (!pokemon.omegaFrom) onUpdate.call(this, pokemon); };   // an Omega does not even eat it
leppa.onEat = function (pokemon) { if (!pokemon.omegaFrom) onEat.call(this, pokemon); };

export function installOmega(battle) {
  for (const side of battle.sides) {
    const choose = side.chooseMove;
    side.chooseMove = function (moveText, targetLoc, event) {
      const p = event === 'mega' ? this.active[this.getChoiceIndex()] : null, o = canOmega(p);
      if (!o) return choose.call(this, moveText, targetLoc, event);
      // check the choice against the Omega moves, then put the regular ones back until the change really happens
      const mine = p.moveSlots;
      p.moveSlots = omegaSlots(o);
      try { return choose.call(this, moveText, targetLoc, event); } finally { p.moveSlots = mine; }
    };
  }
  const evolve = battle.actions.runMegaEvo;
  battle.actions.runMegaEvo = function (pokemon) {
    const o = canOmega(pokemon);
    const done = evolve.call(this, pokemon);
    if (!done || !o) return done;
    pokemon.omegaFrom = pokemon.baseMoveSlots;
    pokemon.baseMoveSlots = omegaSlots(o).map(noRefill);
    pokemon.moveSlots = pokemon.baseMoveSlots.slice();
    for (const v of ['encore', 'disable', 'choicelock']) pokemon.removeVolatile(v);   // these point at a move it no longer has
    pokemon.item = ''; pokemon.itemState = this.battle.initEffectState({id: '', target: pokemon});
    pokemon.omegaSpent = true;   // fruitWasEaten() reads this after the battle
    return done;
  };
}
// A fainted Omega goes back to its normal form, so a Revive must bring back its regular moves too
export function undoOmega(p) {
  if (!p.omegaFrom) return;
  p.baseMoveSlots = p.omegaFrom; p.moveSlots = p.baseMoveSlots.slice(); p.omegaFrom = null;
}

// Signature moves that hit every foe, wherever they stand in triples
const targets = Pokemon.prototype.getMoveTargets;
Pokemon.prototype.getMoveTargets = function (move, target) {
  if (!move.hitsEveryFoe) return targets.call(this, move, target);
  const all = this.foes(true).filter(p => !p.fainted);
  return {targets: all, pressureTargets: all};
};
