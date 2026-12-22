// Held items for Adventure mode ("Bagdex"). 60 items, numbered as in the family's Bagdex sheet.
//
// Most items behave exactly like a real Showdown item and only carry a new name: `base` is the real item
// the battle simulator uses (the Mon holds the real item in battle, so every rule that checks for it keeps
// working). The battle log renames it back with `shownItemName`. The ten gray items are custom:
// numbers 1 to 9 are injected into the simulator below.
//
// A Mon stores the number of the item it holds as `m.held` (0 or missing = nothing).
// The bag stores unheld counts in `A.items` ({number: count}).
//
// `locked` items cannot be obtained yet. They appear in the Bagdex as "???" with no art, name or description.
import {Dex} from '@pkmn/sim';

const dex = Dex.forFormat('gen9nationaldexubers');

export const GROUPS = {
  gray:   {label: 'Pendants and charms', color: '#9aa3ad'},
  green:  {label: 'Fruits and seeds',    color: '#6bbf59'},
  blue:   {label: 'Utility',             color: '#5b9bd5'},
  purple: {label: 'Tactics',             color: '#a06ad6'},
  gold:   {label: 'Power',               color: '#e0b43a'},
};

// n, name, base (real item it copies, '' for custom), group, description
const T = [
  [1, 'Sapphire Pendant', '', 'gray', 'Boosts Water- and Dark-type attacks by 15%.', ['Water', 'Dark']],
  [2, 'Ruby Pendant', '', 'gray', 'Boosts Fire- and Fairy-type attacks by 15%.', ['Fire', 'Fairy']],
  [3, 'Emerald Pendant', '', 'gray', 'Boosts Grass- and Electric-type attacks by 15%.', ['Grass', 'Electric']],
  [4, 'Ruin Totem', '', 'gray', 'Boosts Psychic- and Ghost-type attacks by 15%.', ['Psychic', 'Ghost']],
  [5, 'Nimbus Stone', '', 'gray', 'Boosts Flying- and Rock-type attacks by 15%.', ['Flying', 'Rock']],
  [6, 'Silver Dust', '', 'gray', 'Boosts Bug- and Ground-type attacks by 15%.', ['Bug', 'Ground']],
  [7, 'Frozen Fist', '', 'gray', 'Boosts Ice- and Fighting-type attacks by 15%.', ['Ice', 'Fighting']],
  [8, 'Smelly Sock', '', 'gray', 'Boosts Poison- and Normal-type attacks by 15%.', ['Poison', 'Normal']],
  [9, 'Forged Figurine', '', 'gray', 'Boosts Dragon- and Steel-type attacks by 15%.', ['Dragon', 'Steel']],
  [10, 'Strange Coin', '', 'gray', 'Boosts Abyssal- and Ascendant-type attacks by 15%.'],
  [11, 'Sitrus Fruit', 'Sitrus Berry', 'green', "Restores 25% of the holder's maximum HP when its HP falls to 50% or below."],
  [12, 'Persim Fruit', 'Persim Berry', 'green', 'Cures confusion.'],
  [13, 'Chople Fruit', 'Chople Berry', 'green', 'Reduces damage from one super-effective Fighting-type attack.'],
  [14, 'Cheri Fruit', 'Cheri Berry', 'green', 'Cures paralysis.'],
  [15, 'Pecha Fruit', 'Pecha Berry', 'green', 'Cures poison.'],
  [16, 'Rawst Fruit', 'Rawst Berry', 'green', 'Cures burn.'],
  [17, 'Aspear Fruit', 'Aspear Berry', 'green', 'Cures freezing.'],
  [18, 'Leppa Fruit', 'Leppa Berry', 'green', 'Restores 10 PP to a move that has run out of PP.'],
  [19, 'Occa Fruit', 'Occa Berry', 'green', 'Reduces damage from one super-effective Fire-type attack.'],
  [20, 'Wacan Fruit', 'Wacan Berry', 'green', 'Reduces damage from one super-effective Electric-type attack.'],
  [21, 'Yache Fruit', 'Yache Berry', 'green', 'Reduces damage from one super-effective Ice-type attack.'],
  [22, 'Shuca Fruit', 'Shuca Berry', 'green', 'Reduces damage from one super-effective Ground-type attack.'],
  [23, 'Chesto Fruit', 'Chesto Berry', 'green', 'Cures sleep.'],
  [24, 'Omega Seed', '', 'green', 'Held item consumed to Omega evolve.'],
  [25, 'Precision Lens', 'Wide Lens', 'blue', "Increases the accuracy of the holder's moves by 10%."],
  [26, 'Predator Lens', 'Scope Lens', 'blue', "Increases the holder's critical-hit ratio by one stage."],
  [27, 'Thornplate', 'Rocky Helmet', 'blue', 'Damages an attacker that hits the holder with a contact move.'],
  [28, 'Veil Mantle', 'Covert Cloak', 'blue', 'Protects the holder from additional effects of attacks.'],
  [29, 'Wildproof Goggles', 'Safety Goggles', 'blue', 'Protects the holder from powder moves and weather damage.'],
  [30, 'Resonance Core', 'Throat Spray', 'blue', 'Consumed after the holder uses a sound-based move; raises its Special Attack.'],
  [31, 'Fairy Dust', 'Air Balloon', 'blue', 'Grants Ground-type immunity until the holder is hit by an attack, which destroys the item.'],
  [32, 'Crown of Impact', "King's Rock", 'blue', 'Gives eligible attacks a chance to make the target flinch.'],
  [33, 'Chain of Ruin', 'Binding Band', 'blue', 'Increases damage dealt by trapping moves.'],
  [34, 'Instant Herb', 'Power Herb', 'blue', 'Consumed to let the holder use a move that normally requires a charge turn immediately.'],
  [35, 'Clarity Herb', 'Mental Herb', 'blue', 'Consumed when it cures mental restrictions such as Taunt, Encore, or Disable.'],
  [36, 'Firststrike Charm', 'Quick Claw', 'blue', 'Occasionally allows the holder to move before its target.'],
  [37, 'Pathfinder Boots', 'Heavy-Duty Boots', 'blue', 'Protects the holder from entry hazards when it enters battle.'],
  [38, 'Terrain Beacon', 'Terrain Extender', 'blue', 'Extends the duration of terrain created by the holder.'],
  [39, 'Damp Crystal', 'Damp Rock', 'blue', 'Extends the duration of rain.'],
  [40, 'Heat Crystal', 'Heat Rock', 'blue', 'Extends the duration of harsh sunlight.'],
  [41, 'Smooth Crystal', 'Smooth Rock', 'blue', 'Extends the duration of sandstorm.'],
  [42, 'Icy Crystal', 'Icy Rock', 'blue', 'Extends the duration of snow.'],
  [43, 'Blazing Orb', 'Flame Orb', 'blue', 'Inflicts burn on the holder during battle.'],
  [44, 'Life Essence', 'Leftovers', 'purple', "Restores 1/16 of the holder's maximum HP at the end of each turn."],
  [45, 'Corrupted Essence', 'Black Sludge', 'purple', 'Restores HP to Poison-type holders each turn but damages non-Poison-type holders.'],
  [46, 'Vengeance Sigil', 'Weakness Policy', 'purple', "Boosts the holder's Attack and Special Attack by two stages when hit by a super-effective attack."],
  [47, 'Guardian Sigil', 'Clear Amulet', 'purple', 'Prevents opponents from lowering the holder\'s stats.'],
  [48, "Hunter's Belt", 'Expert Belt', 'purple', "Boosts the holder's super-effective attacks by 20%."],
  [49, 'Prism Clay', 'Light Clay', 'purple', 'Extends the duration of Reflect, Light Screen, and Aurora Veil.'],
  [50, 'Reflection Wreath', 'Mirror Herb', 'purple', "Consumed after copying an opponent's stat boosts once."],
  [51, 'Forced Recall', 'Red Card', 'purple', "Consumed when activated by an opponent's attack; forces the attacker to switch out."],
  [52, 'Emergency Beacon', 'Eject Button', 'purple', 'Consumed when the holder is hit by an attack and switches out.'],
  [53, 'Reversal Herb', 'White Herb', 'purple', "Consumed when it restores the holder's lowered stats."],
  [54, 'Momentum Core', 'Metronome', 'gold', "Each consecutive use of the same move increases the move's power by 20%, up to a maximum of 2x damage."],
  [55, 'Ruinous Core', 'Life Orb', 'gold', "Boosts the holder's damage by 30%, but causes recoil after it attacks."],
  [56, 'Last Stand', 'Focus Sash', 'gold', 'If the holder is at full HP, it survives one otherwise-knockout hit with 1 HP.'],
  [57, 'Velocity Charm', 'Choice Scarf', 'gold', 'Boosts Speed by 50% but locks the holder into its first selected move.'],
  [58, "Titan's Band", 'Choice Band', 'gold', 'Boosts Attack by 50% but locks the holder into its first selected move.'],
  [59, 'Arcane Lens', 'Choice Specs', 'gold', 'Boosts Special Attack by 50% but locks the holder into its first selected move.'],
  [60, 'Battle Vest', 'Assault Vest', 'gold', 'Boosts Special Defense by 50% and prevents the holder from using status moves.'],
];

// Not obtainable yet: shown as "???" with no art, name or description. Remove a number to unlock it
// (10 also needs the Abyssal and Ascendant types; 24 needs a way to find it).
export const LOCKED = new Set([10, 24, 43, 53, 60]);
// Locked for players, but it works in battle (game/omega.js): the Developer tools can hand it out for testing.
const TESTING = new Set([24]);

export const HELD = T.map(([n, name, base, group, desc, types]) => ({
  n, name, base, group, desc, types: types || null,
  stack: group === 'green',       // fruits and seeds stack ("you have 3"); every other item exists once
  locked: LOCKED.has(n),
  art: `items/${String(n).padStart(2, '0')}.webp`,
}));
const BY_N = new Map(HELD.map(h => [h.n, h]));
export const heldInfo = n => BY_N.get(+n) || null;
export const HELD_NUMBERS = HELD.map(h => h.n);
export const isFruit = n => { const h = BY_N.get(+n); return !!h && h.stack; };

// ---------- custom gray items (1 to 9): +15% to attacks of two types ----------
const toID = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
for (const h of HELD) {
  if (!h.types || h.locked) continue;
  dex.data.Items[toID(h.name)] = {
    name: h.name, num: -9100 - h.n, gen: 9,
    desc: h.desc, shortDesc: h.desc,
    onBasePowerPriority: 15,
    onBasePower(basePower, user, target, move) {
      if (move && h.types.includes(move.type)) return this.chainModify([4710, 4096]);   // about 1.15
    },
  };
}

// The item name the battle simulator uses for a held-item number ('' for none, and for items with no code yet).
export function simItem(n) {
  const h = BY_N.get(+n);
  if (!h || (h.locked && !TESTING.has(h.n))) return '';
  return h.base || h.name;
}
// The simulator name for a held-item number is what a Mon actually holds in battle;
// this turns that name back into the Neofield name for the battle log.
const SHOWN = new Map(HELD.filter(h => !h.locked && h.base).map(h => [toID(h.base), h.name]));
export function shownItemName(simName) { return SHOWN.get(toID(simName)) || simName; }
// Did a battle use up the fruit this Mon held? (A fruit that was knocked off or tricked away comes back after the battle.)
export function fruitWasEaten(p, n) {
  if (!isFruit(n) || !p) return false;
  if (+n === 24) return !!p.omegaSpent;
  const base = toID(simItem(n));
  return toID(p.item) !== base && toID(p.lastItem) === base;   // it may hold something else by now (Trick, Thief)
}
// 15% estimate for damage hints
export function grayBoost(simName, type) {
  const h = HELD.find(x => x.types && !x.locked && toID(x.name) === toID(simName));
  return h && h.types.includes(type) ? 1.15 : 1;
}

// ---------- finding items ----------
// Every playthrough starts with these three pendants.
export const START_ITEMS = [1, 2, 3];
// Chance to find a fruit after beating or catching a wild Mon.
export const FRUIT_CHANCE = 0.4;
// Chance that a wild Mon you catch turns out to be holding a fruit.
export const WILD_HELD_CHANCE = 0.33;
// The one-of-a-kind items come in this order: all the gray ones, then blue, purple and gold.
export const TIERS = ['gray', 'blue', 'purple', 'gold'];
const pick = a => a[Math.floor(Math.random() * a.length)];
// The next item a gym leader or trainer gives: a random one you do not own yet from the first color that is not finished (0 = you own them all).
export function nextHeldItem(owned) {
  for (const g of TIERS) {
    const left = HELD.filter(h => h.group === g && !h.stack && !h.locked && !owned.has(h.n));
    if (left.length) return pick(left).n;
  }
  return 0;
}
export const randomFruit = () => pick(HELD.filter(h => h.stack && !h.locked)).n;
