// Checks the trainers' held items: node game/trainer_items_test.mjs (needs `npm ci`).
import {TEAM_TEXT, CHAMPION_TEXT, leaderSets} from './core.js';
import {HELD, simItem} from './items.js';
import {TRAINER_ITEMS, SUMMIT_PICKS, trainerItems, summitItems} from './trainer_items.js';
let bad = 0;
const fail = m => { console.log('FAIL', m); bad++; };
const usable = n => HELD.some(h => h.n === n && !h.locked) && !!simItem(n);
for (const [who, r] of Object.entries(TRAINER_ITEMS)) for (const n of [r.all, r.best, r.weak && r.weak[1], ...Object.values(r.mons || {})]) if (n && !usable(n)) fail(`${who}: item #${n} is locked or unknown`);
const leaders = Object.keys(TEAM_TEXT).filter(k => k !== 'okla');
const teams = {}; for (const k of leaders) teams[k] = leaderSets(TEAM_TEXT[k], 72);
const all = leaders.flatMap(k => teams[k].map(s => s.species));
for (const s of all) if (!SUMMIT_PICKS[s]) fail(`${s} has no Elite Four items`);
for (const s in SUMMIT_PICKS) { if (!all.includes(s)) fail(`${s} is on no leader's team`); for (const n of SUMMIT_PICKS[s]) if (!usable(n)) fail(`${s}: item #${n}`); }
// every leader alone, and many random mixed teams of six: everyone holds something and nothing repeats
const check = (name, sets) => { const got = summitItems(sets).map(s => s.item); if (got.some(x => !x) || new Set(got).size !== got.length) fail(`${name}: ${sets.map((s, i) => `${s.species} ${got[i] || 'nothing'}`).join(', ')}`); return got; };
for (const k of leaders) check(k, teams[k]);
const pool = leaders.flatMap(k => teams[k]);
for (let i = 0; i < 500; i++) { const t = []; while (t.length < 6) { const s = pool[Math.floor(Math.random() * pool.length)]; if (!t.includes(s)) t.push(s); } check('mixed team', t); }
const ch = trainerItems('champion', leaderSets(CHAMPION_TEXT, 78));
if (ch.length !== 6 || new Set(ch.map(s => s.item)).size !== 6 || ch.some(s => !s.item)) fail('the fixed Champion');
if (trainerItems('lillian', teams.lillian).some(s => s.item)) fail('Lillian should hold nothing');
console.log(bad ? `${bad} problem(s)` : 'Trainer items OK');
process.exit(bad ? 1 : 0);
