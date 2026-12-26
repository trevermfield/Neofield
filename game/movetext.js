// What a move does, in plain words for players. The simulator's own texts are full of shorthand ("the foe(s)", "SpD", "Pokemon").
import {Dex} from '@pkmn/sim';
const dex = Dex.forFormat('gen9nationaldexubers');
// Written out by hand: Makenna's and Anna's moves (renamed copies, which have no text) and a few that stay cryptic after the cleanup below
const OWN = {
  nightblade: '20% chance to make the target flinch.', lightningstorm: 'Paralyzes the target.', thunderbeam: '10% chance to paralyze the target.',
  shootingstar: 'Hits nearby Mons, partners too. 30% chance to burn each one.', wiggle: 'Does nothing at all.', poweroftheonering: '20% chance to make the target flinch.',
  splash: 'Does nothing at all.', rapidspin: 'Frees the user from hazards, binding moves and Leech Seed. Raises its Speed by 1.',
  bulldoze: 'Hits nearby Mons, partners too. Lowers their Speed by 1.', earthquake: 'Hits nearby Mons, partners too. Double damage to a Mon using Dig.',
  surf: 'Hits nearby Mons, partners too. Double damage to a Mon using Dive.', magnitude: 'Hits nearby Mons, partners too. Its power is different every time.',
  electroshot: 'Raises Sp. Atk by 1, then hits on the next turn. In rain it hits right away.', curse: 'Raises Attack and Defense by 1, lowers Speed by 1. A Ghost type puts a curse on the target instead.',
  incinerate: "Hits all foes. Burns up a fruit they hold.",
  stealthrock: 'Sharp rocks hurt foes as they switch in, more if they are weak to Rock.', gust: 'Double damage to a Mon using Fly or Bounce.',
  roost: "Heals half of the user's max HP. A Flying type is not Flying until the turn ends.", stickyweb: 'Foes on the ground lose 1 Speed as they switch in.',
};
export function plainText(text) {
  return String(text || '')
    .replace(/(?:the )?foe\(s\) (?=Attack|Defense|Sp\.|Speed|evasiveness|accuracy|Berry)/g, "foes' ").replace(/(?:the )?foe\(s\)/g, 'foes').replace(/'s foes/g, "'s foes")
    .replace(/All active (?:Pokemon|Pok[eé]mon)/g, 'All Mons in battle').replace(/adjacent (?:Pokemon|Pok[eé]mon|Pkmn)/g, 'nearby Mons').replace(/\b(a|an|this|next hurt|fainted|hurt|the) (?:Pokemon|Pok[eé]mon)\b/gi, '$1 Mon').replace(/Pok[eé]mon|Pkmn/g, 'Mons')
    .replace(/\bSpD\b/g, 'Sp. Def').replace(/\bSpA\b/g, 'Sp. Atk').replace(/\bSpe\b/g, 'Speed').replace(/(?<!Sp\. )\bAtk\b/g, 'Attack').replace(/(?<!Sp\. )\bDef\b/g, 'Defense')
    .replace(/\bdmg\b/g, 'damage').replace(/No additional effect\./g, 'No extra effect.')
    .replace(/This move does not check accuracy\./g, 'Never misses.').replace(/ \(not acc\/eva\)/g, '').replace(/High critical hit ratio\./g, 'Lands critical hits more often.').replace(/High crit\./g, 'Lands critical hits more often.')
    .replace(/Has (33%|1\/4|1\/2) recoil\./g, (_, n) => `The user takes ${{'33%': 'a third', '1/4': 'a quarter', '1/2': 'half'}[n]} of the damage it deals.`)
    .replace(/100% chance to (lower|raise|confuse|burn|poison|flinch)\b/g, (_, v) => v[0].toUpperCase() + v.slice(1) + (v === 'flinch' ? 'es' : 's')).replace(/100% chance to paralyze/g, 'Paralyzes')
    .replace(/\bBerry\b/g, 'fruit').replace(/adjacent foes/g, 'nearby foes').replace(/type\(s\)/g, 'types').trim();
}
export function moveText(name) {
  const m = dex.moves.get(name);
  return OWN[m.id] || plainText(m.shortDesc || m.desc);
}
// "Special · 90 power · 100% accuracy · 15 PP"
export function moveNumbers(name) {
  const m = dex.moves.get(name), status = m.category === 'Status';
  return [m.category, status ? '' : m.basePower ? `${m.basePower} power` : 'Power varies', m.accuracy === true ? (status ? '' : 'Never misses') : `${m.accuracy}% accuracy`, `${m.pp} PP`].filter(Boolean).join(' · ');
}
