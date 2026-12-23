// Checks the Mon numbers: node game/numbers_test.mjs (needs `npm ci`).
import {SPECIES, BOSS_SPECIES, FAMILIES} from './regional.js';
const SPECIAL = {missingno: 0, eeviil: 900, starreon: 901, mysteryegg: 902, yoshling: 903, yoshin: 904, chemo: 905, weariness: 906, fear: 907, death: 908, pain: 909, loneliness: 910, uncertainty: 911};
let bad = 0;
const ok = (c, m) => { if (!c) { console.log('FAIL', m); bad++; } };
const all = [...SPECIES, ...BOSS_SPECIES], special = new Set(FAMILIES.filter(f => f.num !== undefined).map(f => f.key));
ok(new Set(all.map(s => s.num)).size === all.length, 'every number is used once');
for (const [id, n] of Object.entries(SPECIAL)) ok(all.find(s => s.id === id)?.num === n, `${id} is #${n}`);
const regular = all.filter(s => !special.has(s.family));
regular.forEach((s, i) => ok(s.num === i + 1, `${s.name} is #${s.num}, should be #${i + 1}`));
ok(regular.length <= 100, 'regular Mons stay within #001-100');
ok(regular[0].name === 'Bulbazoid' && regular[49].name === 'Aerialyn', '#001 and #050');
console.log(bad ? `${bad} problem(s)` : `Mon numbers OK (${regular.length} regular, ${all.length - regular.length} special)`);
process.exit(bad ? 1 : 0);
