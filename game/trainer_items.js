// Which held items the trainers' Mons carry in the Adventure (Tyler's list, December 22, 2026).
// Numbers are Bagdex numbers (see items.js). Trainers use copies: nothing here touches the player's own items.
import {Dex as dex} from './core.js';
import {simItem} from './items.js';

const SITRUS = 11, CHOPLE = 13, OCCA = 19, WACAN = 20, YACHE = 21, SHUCA = 22;
// Rules: {all: n} every Mon · {best: n} the strongest Mon · {weak: [type, n]} every Mon that takes 2x or more from a type
// · {mons: {species: n}} · {random: true} each Mon a random fruit #11 to #17 (Mons already named in `mons` keep theirs)
const RANDOM = {random: true}, ONE_SITRUS = {best: SITRUS};
export const TRAINER_ITEMS = {
  // gym leaders (Lillian has none)
  trever: {all: 16}, oksana: {all: 14}, charlotte: {weak: ['Ground', SHUCA]}, tyler: {weak: ['Ground', SHUCA]}, tucker: {weak: ['Fighting', CHOPLE]},
  kaley: {all: 12}, makenna: {all: 23}, lynne: {weak: ['Ice', YACHE]}, tanner: {weak: ['Fire', OCCA]}, theo: {weak: ['Fire', OCCA]},
  jack: {mons: {Scrafty: 27}}, tali: {mons: {Espeon: 28}}, parker: {mons: {Charizard: 34}}, kent: {weak: ['Ice', YACHE]}, rachel: {all: 15}, anna: {weak: ['Electric', WACAN]},
  // side quest trainers (Bug Catcher and Spelunker have none); the same in the level 80 rematches
  'Hiker': ONE_SITRUS, 'Fisher': ONE_SITRUS, 'Desert Nomad': ONE_SITRUS, 'Fire Breather': ONE_SITRUS, 'Swamp Guide': ONE_SITRUS, 'Skier': ONE_SITRUS,
  'Ruin Maniac': RANDOM, 'Swimmer': RANDOM, 'Storm Chaser': RANDOM, 'Night Watcher': RANDOM, 'Bird Keeper': RANDOM, 'Mechanic': RANDOM, 'Picnicker': RANDOM, 'Ace Catcher': RANDOM, 'Dragon Tamer': RANDOM,
  // Team Shamburg (Foster and Miranda have none)
  'Shamburg Grunt Ivori': {all: SITRUS}, 'Shamburg Grunt Harbor': {mons: {Electrode: 49}}, 'Shamburg Lieutenant Addi': {mons: {Scolipede: 32}},
  'Shamburg Grunt Savannah': {all: SITRUS}, 'Shamburg Grunt Merrit': {mons: {Exploud: 30}}, 'Shamburg Lieutenant Kathi': {mons: {Drapion: 26}},
  'Boss Greg': {mons: {Seviper: SITRUS, Slaking: 56, Feraligatr: 46, Haxorus: 55}},
  // Laurel Pass
  'Ace Trainer Mira': {mons: {Venuzoid: 3}}, 'Veteran Boone': {mons: {Bellowtoise: 1}}, 'Cooltrainer Juno': {mons: {Shardizar: 2}},
  'Black Belt Ryo': {mons: {Chetswatch: 7}}, 'Expert Hana': {mons: {Nidomonk: 38}, random: true},
  // the fixed Champion (the other Champions copy the player's team and its items)
  champion: {mons: {Weariness: CHOPLE, Loneliness: 44, Pain: 46, Death: 34, Fear: 56, Uncertainty: 55}},
};

// Elite Four: each leader Mon's best items, best first. An Elite Four battle never has the same item twice (see summitItems).
export const SUMMIT_PICKS = {
  Cradily: [44, 27, 46, 11], Roserade: [45, 56, 59, 3], Lilligant: [55, 56, 3, 44], Bellossom: [44, 3, 11, 27], Leafeon: [55, 3, 26, 58], Torterra: [21, 55, 48, 58],
  Metagross: [46, 55, 48, 9, 58], Skarmory: [27, 44, 47, 11], Steelix: [44, 27, 51, 11], Aggron: [58, 22, 13, 9], Magneton: [31, 22, 59, 56], Empoleon: [48, 59, 9, 44],
  Gastrodon: [44, 27, 11, 51], Milotic: [44, 27, 11, 47], Stoutland: [58, 8, 26, 55, 11], Primarina: [30, 59, 55, 2], Palafin: [58, 1, 11, 55], Blastoise: [59, 1, 48, 55, 11],
  Pikachu: [56, 55, 3], Kilowattrel: [3, 55, 59, 5, 11], Pawmot: [55, 7, 58, 22], Morpeko: [26, 3, 57, 22], Jolteon: [59, 30, 3, 57, 48], Lanturn: [44, 11, 22, 27],
  Gengar: [56, 55, 4, 59], Nidoking: [55, 48, 59, 6], Crobat: [58, 45, 26, 5], Tentacruel: [45, 27, 44, 11], Beedrill: [58, 56, 57, 8], Venusaur: [45, 11, 8, 44, 55],
  Tyranitar: [46, 41, 58, 44, 1], Golem: [58, 46, 51, 6, 5], Aerodactyl: [48, 55, 5, 26, 57], Kabutops: [55, 1, 56, 5], Magcargo: [56, 46, 2, 59], Sudowoodo: [58, 5, 46, 27, 11],
  Golurk: [46, 58, 4, 27, 6], Spiritomb: [44, 27, 47, 11], Trevenant: [11, 44, 27, 4], Mismagius: [56, 55, 4, 59], Chandelure: [57, 59, 4, 55], Dragapult: [34, 58, 9, 55],
  Zoroark: [56, 55, 1, 59], Greninja: [55, 48, 59, 1], Meowscarada: [58, 55, 1, 57], Hydreigon: [59, 57, 48, 1, 55], Umbreon: [44, 27, 11, 47], Absol: [26, 55, 1, 56],
  Nidoqueen: [55, 45, 48, 44], Dugtrio: [56, 6, 58], Mudsdale: [44, 27, 46, 58], Marowak: [58, 6, 46, 11, 55], Flygon: [58, 57, 48, 21, 6], Swampert: [44, 27, 48, 6],
  'Ninetales-Alola': [49, 42, 56], 'Sandslash-Alola': [19, 46, 55, 7], Mamoswine: [58, 55, 48, 56, 7], Weavile: [58, 55, 7, 26, 56], Lapras: [44, 59, 7, 11], Jynx: [56, 55, 59, 7],
  Galvantula: [56, 59, 30, 3], Armaldo: [27, 44, 5, 58], Scizor: [58, 19, 55, 6], Yanmega: [55, 59, 30, 6], Volcarona: [44, 2, 55, 11, 37], Heracross: [58, 57, 55, 7, 54],
  Hitmonchan: [7, 58, 27, 11], Machamp: [58, 46, 7, 26], Poliwrath: [44, 11, 1, 27, 7], Scrafty: [27, 44, 7, 11], Blaziken: [55, 2, 56, 7], Lucario: [46, 55, 56, 7, 59],
  Claydol: [44, 27, 51, 11], Starmie: [55, 59, 48, 1], Espeon: [28, 59, 55, 4, 44], 'Rapidash-Galar': [26, 2, 55, 4], Delphox: [59, 48, 2, 55], Alakazam: [55, 56, 4, 59],
  Infernape: [48, 55, 56, 7, 2], 'Rotom-Heat': [44, 11, 2, 59], Houndoom: [55, 56, 1, 59], Ceruledge: [44, 2, 4, 55], Turtonator: [56, 46, 2], Charizard: [34, 55, 2, 59],
  Duraludon: [44, 59, 9, 46], Dragonair: [23, 44, 11], Kingdra: [59, 55, 9, 1, 48], Tyrantrum: [58, 46, 9, 5], Garchomp: [55, 27, 21, 6, 56, 9], Salamence: [21, 55, 9, 8],
  Blissey: [44, 27, 11, 47], Togekiss: [32, 44, 5, 2, 11], Azumarill: [58, 11, 2, 1], Sylveon: [30, 44, 2, 59], Mimikyu: [55, 56, 2, 4], Gardevoir: [55, 30, 2, 4],
  Ninjask: [56, 55, 5, 6], Corviknight: [44, 27, 5, 11], Decidueye: [26, 55, 3, 46], Dodrio: [58, 57, 5, 55], Dragonite: [47, 46, 55, 21, 9], Pidgeot: [25, 5, 59, 11],
};

const total = set => Object.values(dex.species.get(set.species).baseStats).reduce((a, b) => a + b, 0);
// How hard a type hits this Mon (abilities that make it immune count)
const IMMUNE = {levitate: 'Ground', stormdrain: 'Water', waterabsorb: 'Water', dryskin: 'Water', voltabsorb: 'Electric', lightningrod: 'Electric', motordrive: 'Electric', flashfire: 'Fire', sapsipper: 'Grass'};
export function takes(type, set) {
  const sp = dex.species.get(set.species);
  if (IMMUNE[dex.abilities.get(set.ability).id] === type || !dex.getImmunity(type, sp)) return 0;
  return 2 ** dex.getEffectiveness(type, sp);
}
const withItem = (set, n) => n ? {...set, item: simItem(n)} : set;

// A trainer's team with its held items. `who` is a gym leader's key or a trainer's name; anyone not on the list holds nothing.
export function trainerItems(who, sets) {
  const rule = TRAINER_ITEMS[who];
  if (!rule) return sets;
  const best = rule.best ? sets.reduce((a, b) => total(b) > total(a) ? b : a) : null;
  return sets.map(set => {
    let n = rule.all || (rule.mons && rule.mons[set.species]) || 0;
    if (set === best) n = rule.best;
    if (rule.weak && takes(rule.weak[0], set) >= 2) n = rule.weak[1];
    if (!n && rule.random) n = 11 + Math.floor(Math.random() * 7);
    return withItem(set, n);
  });
}

// An Elite Four team: the best mix of items from SUMMIT_PICKS with no item twice.
export function summitItems(sets) {
  let best = null, cost = Infinity;
  const used = new Set(), cur = [];
  const walk = (i, c) => {
    if (c >= cost) return;
    if (i === sets.length) { best = cur.slice(); cost = c; return; }
    (SUMMIT_PICKS[sets[i].species] || []).forEach((n, rank) => {
      if (used.has(n)) return;
      used.add(n); cur[i] = n; walk(i + 1, c + rank * rank + rank); used.delete(n);
    });
    // nothing on its list is free: hold nothing rather than repeat an item
    cur[i] = 0; walk(i + 1, c + 100);
  };
  walk(0, 0);
  return sets.map((s, i) => withItem(s, best[i]));
}
