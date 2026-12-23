// Level and damage simulator. Numbers come from the published text where it can be read reliably
// (class tables, stat blocks); proficiency steps and class-specific scaling are listed in CLASSES.
// When a class changes its proficiencies or its damage scaling, update it here too.

/* ---------- official creature numbers: GM Core, Building Creatures (2e.aonprd.com/Rules.aspx?ID=2874), levels -1 to 23 ---------- */
const AC = [15, 16, 16, 18, 19, 21, 22, 24, 25, 27, 28, 30, 31, 33, 34, 36, 37, 39, 40, 42, 43, 45, 46, 48, 49]; // high; moderate is 1 less, low 3 less
const SAVE = { high: [8, 9, 10, 11, 12, 14, 15, 17, 18, 19, 21, 22, 24, 25, 26, 28, 29, 30, 32, 33, 35, 36, 38, 39, 40],
  moderate: [5, 6, 7, 8, 9, 11, 12, 14, 15, 16, 18, 19, 21, 22, 23, 25, 26, 28, 29, 30, 32, 33, 35, 36, 37],
  low: [2, 3, 4, 5, 6, 8, 9, 11, 12, 13, 15, 16, 18, 19, 20, 22, 23, 25, 26, 27, 29, 30, 32, 33, 34] };
const HP = L => L > 20 ? null : L >= 5 ? 75 + 20 * (L - 5) : { '-1': 8, 0: 15, 1: 20, 2: 30, 3: 45, 4: 60 }[L]; // moderate, middle of the range
const acOf = (L, tier) => AC[L + 1] - { high: 0, moderate: 1, low: 3 }[tier];

/* ---------- characters ---------- */
const at = (track, L) => track.filter(([l]) => l <= L).at(-1)?.[1] ?? 0; // 2 trained, 4 expert, 6 master, 8 legendary
const RANK = { 0: 'Untrained', 2: 'Trained', 4: 'Expert', 6: 'Master', 8: 'Legendary' };
const T = (...steps) => steps.map((l, i) => [l, 2 * i + 2]);           // T(1,7,15,19): trained at 1st, expert at 7th, ...
const E = (...steps) => steps.map((l, i) => [l, 2 * i + 4]);           // E(1,11): expert at 1st, master at 11th
const keyMod = (L, o) => (L >= 20 ? 6 : L >= 10 ? 5 : 4) + (o.apex && L >= 17 ? 1 : 0);
const dexMod = L => L >= 15 ? 5 : L >= 5 ? 4 : 3;                       // second attribute, starts at +3
const potency = (L, o) => o.runes ? (L >= 16 ? 3 : L >= 10 ? 2 : L >= 2 ? 1 : 0) : 0;
const striking = (L, o) => o.runes ? (L >= 19 ? 4 : L >= 12 ? 3 : L >= 4 ? 2 : 1) : 1;
const half = n => Math.floor(n / 2);

/* ---------- dice ---------- */
const roll = (...p) => p.filter(x => x.n || x.b);                        // [{n, d, b}]: n dice of size d plus b
const avg = p => p.reduce((s, x) => s + (x.n || 0) * ((x.d || 0) + 1) / 2 + (x.b || 0), 0);
const say = p => { const d = new Map(); let b = 0; for (const x of p) { if (x.n) d.set(x.d, (d.get(x.d) || 0) + x.n); b += x.b || 0; } return [...d].map(([k, n]) => `${n}d${k}`).concat(b ? [b] : []).join('+') || '0'; };
const parse = s => [...s.matchAll(/(\d+)d(\d+)(?:\+(\d+))?/g)].map(m => ({ n: +m[1], d: +m[2], b: +(m[3] || 0) }));

/* ---------- reading stat blocks ---------- */
const STAT = /^\*\*(.+?)\*\* · ([^·]+?) · (.+)$/;
function blocksOf(h, parts, want) {
  const out = [];
  parts.forEach((p, i) => {
    if (want && !want(h.sections[i][1])) return;
    let cur = null;
    for (const l of p.split('\n')) {
      const m = l.match(STAT);
      if (m) out.push(cur = { name: m[1], label: m[2].trim(), traits: m[3], text: '' });
      else if (l.startsWith('#')) cur = null;
      else if (cur) cur.text += l + '\n';
    }
  });
  return out;
}
const actions = t => { const a = t.match(/\*\*Actions?\*\* ([^;\n]+)/)?.[1].trim().toLowerCase() || ''; return a.includes('reaction') ? 0 : a.includes('free') ? 0 : +a[0] || 1; };
const saveOf = t => t.match(/\*\*Defense\*\* (?:basic )?(Fortitude|Reflex|Will)/)?.[1];
const isArea = t => /\*\*Area\*\*|[Ee]ach (enemy|creature)/.test(t);

function conduit(h, parts, o) {
  const out = [];
  for (const b of blocksOf(h, parts, t => t === `Appendix: ${o.group} stat blocks` || t === `${o.group} domain`)) {
    const t = b.text, m = b.label.match(/^(Cantrip|Spell|Focus) (\d+)$/);
    const dmg = t.match(/\*\*Damage\*\* ([^\n]+)/)?.[1];
    if (m && dmg) {
      const min = +m[2], slot = m[1] === 'Spell', ac = /\*\*Defense\*\* AC/.test(t), sv = saveOf(t);
      if (!ac && !sv) continue;
      const base = parse(dmg.replace(/,? plus \d+d\d+ per .*/, ''));
      const h1 = [...t.matchAll(/^\*\*Heightened \(\+(\d)\)\*\* ([^\n]+)/gm)].map(x => ({ step: +x[1], add: / by 1 die/.test(x[2]) ? [{ n: 1, d: base[0].d, b: 0 }] : parse(x[2].split(/persistent|, and the (?:Shaped|sustained)/)[0]).slice(0, 2), both: /\band the .* (?:each|damage) |each increase/.test(x[2].split('persistent')[0]) && /each increase/.test(x[2]) }));
      const fixed = [...t.matchAll(/^\*\*Heightened \((\d+)(?:st|nd|rd|th)\)\*\* ([^\n]+)/gm)].map(x => ({ rank: +x[1], to: /increases to/.test(x[2]), dice: parse(x[2]).slice(0, 1) })).filter(x => x.dice.length);
      out.push({ name: b.name, kind: ac ? 'attack' : 'save', save: sv, acts: actions(t), area: isArea(t), type: { Cantrip: 'Cantrip', Spell: 'Spell', Focus: 'Focus spell' }[m[1]], min: slot ? min * 2 - 1 : Math.max(1, min * 2 - 1), slot,
        dice(L) {
          const rank = Math.min(10, Math.ceil(L / 2)); let d = base.map(x => ({ ...x }));
          for (const x of fixed) if (rank >= x.rank) d = x.to ? x.dice : [...d, ...x.dice];
          for (const x of h1) { const k = Math.floor((rank - min) / x.step); if (k > 0) for (const a of x.add) for (let r = 0; r < (x.both && x.add.length === 1 ? base.length : 1); r++) d.push({ ...a, n: a.n * k }); }
          return roll(...d, { b: slot ? rank : 0 });
        } });
    } else if (/^Domain act/.test(b.label)) {
      const per = t.match(/takes (\d+)d(\d+) [a-z]+ damage, plus 1d\d+ for every 2 levels you have beyond 1st/), sv = t.match(/\*\*Defense\*\* (?:basic )?(\w+)|basic (\w+) save/);
      const add = (note, dice, min = 1) => out.push({ name: b.name, kind: 'save', save: sv[1] || sv[2], acts: actions(t), area: true, type: 'Domain action', min, note, dice });
      if (per) add('', L => roll({ n: +per[1] + half(L - 1), d: +per[2] }));
      else if (b.name === 'Discharge') add('with 2 charges', L => roll({ n: 2 * (L >= 17 ? 3 : L >= 9 ? 2 : 1), d: 6 }));
      else if (b.name === 'Fester') add('at stage 2', L => roll({ n: 2, d: L >= 17 ? 12 : L >= 13 ? 10 : L >= 9 ? 8 : L >= 5 ? 6 : 4 }));
    }
  }
  return out;
}

const REALM = { Gathering: 1, Foundation: 5, Core: 9, Soul: 13, Ascension: 17, Transcendent: 20 };
const FORM = { Sword: ['Drawn Edge', 8], Poison: ['Serpent Fang', 6], Paper: ['Paper Cut', 4], Ink: ['Quick Sketch', 4], Shadow: ['Slipping Knife', 6, 1], Meridian: ['Pressure Point', 4], 'Golden Bell': ['Bell Strike', 8], 'Drunken Fist': ['Stumbling Strike', 6, 1], Tribulation: ["Heaven's Spark", 6] };
const TRAIT = { Poison: 'Venom', 'Golden Bell': 'Bell', 'Drunken Fist': 'Drunken' };
function cultivator(h, parts, o) {
  const [form, , agile] = FORM[o.group], trait = TRAIT[o.group] || o.group, dc = CLASSES.cultivator.dc;
  const spec = L => { const p = at(dc, L); return L >= 15 ? p : L >= 7 ? p / 2 : 0; };             // 2/3 from 7th, 6/8 from 15th
  const hit = L => [{ n: striking(L, o), d: o.die, b: dexMod(L) + spec(L) }];
  const strike = { kind: 'strike', mod: L => dexMod(L), agile: !!agile };
  const out = [{ ...strike, name: form, acts: 1, type: 'Form', min: 1, dice: hit }];
  const seen = new Set();
  for (const b of blocksOf(h, parts, t => /^Appendix/.test(t))) {
    const m = b.label.match(/^(\w+) Art$/), t = b.text;
    if (!m || !REALM[m[1]] || !b.traits.split(', ').includes(trait) || seen.has(b.name)) continue;
    seen.add(b.name);
    const isStrike = /\*\*Strike Art\.\*\*/.test(t), line = t.match(/\*\*Damage\*\* ([^\n]+)/)?.[1], sv = saveOf(t);
    const head = t.split('**Heightened')[0], cost = t.match(/\*\*Cost\*\* (\d+)/)?.[1];
    const steps = [];
    if (isStrike) { const x = head.match(/(\d+d\d+) (?:extra|(?:poison|acid)[^.]*instead of the Strike)/); steps.push([REALM[m[1]], x ? parse(x[1]) : [], cost]); }
    else if (line && sv && parse(line).length) steps.push([REALM[m[1]], parse(line).slice(0, 1), cost]);
    else continue;
    for (const x of t.matchAll(/^\*\*Heightened \((\w+), (\d)[^)]*\)\*\* ([^\n]+)/gm)) {
      const d = x[3].match(isStrike ? /(\d+d\d+)(?: extra| damage)/ : /(\d+d\d+)[^.,;]* damage/);
      if (d && REALM[x[1]]) steps.push([REALM[x[1]], parse(d[1]), x[2]]);
    }
    if (isStrike && !steps.some(s => s[1].length)) continue;
    const now = L => steps.filter(s => s[0] <= L).at(-1), swap = /instead of the Strike's normal damage/.test(head);
    out.push({ name: b.name, type: `${m[1]} Art`, min: steps[0][0], acts: actions(t), area: !isStrike && isArea(t), once: m[1] === 'Transcendent',
      cost: L => `${now(L)[2]} flow`, ...(isStrike ? strike : { kind: 'save', save: sv }),
      dice: L => isStrike ? roll(...(swap ? [{ b: dexMod(L) + spec(L) }] : hit(L)), ...now(L)[1]) : roll(...now(L)[1], { b: spec(L) }) });
  }
  return out;
}

function shaman() {
  const might = L => L >= 17 ? 5 : L >= 13 ? 4 : L >= 9 ? 3 : L >= 5 ? 2 : 1;
  const m = (name, type, acts, n, d, save, area, note) => ({ name, type, acts, kind: 'save', save, area, note, min: 1, dice: L => roll({ n: n * might(L), d }) });
  const shock = L => roll({ n: 2 + half(L - 1), d: 4 }), S = { type: 'Shock', acts: 2, min: 1, dice: shock };
  return [
    { ...S, name: 'Earth Shock', kind: 'save', save: 'Fortitude' }, { ...S, name: 'Frost Shock', kind: 'save', save: 'Reflex' },
    { ...S, name: 'Flame Shock', kind: 'attack', note: 'without its persistent fire' }, { ...S, name: 'Lightning Shock', kind: 'attack' },
    m('Searing Totem: Pulse', 'Totem pulse', 0, 1, 6, 'Reflex', false, 'each turn while it stands'), m('Magma Totem: Pulse', 'Totem pulse', 0, 1, 4, 'Reflex', true, 'each turn while it stands'),
    m('Searing Totem: Fire Nova', 'Invocation', 1, 2, 6, 'Reflex', true, 'spends the totem'), m('Magma Totem: Invocation', 'Invocation', 1, 2, 4, 'Reflex', true, 'spends the totem'),
    m('Stoneclaw Totem: Invocation', 'Invocation', 1, 1, 6, 'Reflex', true, 'spends the totem'), m('Undertow Totem: Invocation', 'Invocation', 1, 2, 4, 'Fortitude', true, 'spends the totem'),
    m('Capacitor Totem: discharge', 'Totem pulse', 0, 2, 4, 'Fortitude', true, 'on its second pulse'), m('Grounding Totem: Invocation', 'Invocation', 1, 1, 4, 'Reflex', false, 'without stored charges'),
    { name: 'Storm Chain', type: 'Feat 8', acts: 2, kind: 'save', save: 'Reflex', area: true, min: 8, note: 'spends a carved totem', dice: L => roll({ n: half(L), d: 8 }) },
    { name: 'Thunderstorm', type: 'Feat 10', acts: 2, kind: 'save', save: 'Fortitude', area: true, min: 10, dice: L => roll({ n: half(L), d: 6 }) },
    { name: 'Shattering Earth', type: 'Feat 16', acts: 3, kind: 'save', save: 'Reflex', area: true, min: 16, note: 'spends a carved totem', dice: L => roll({ n: Math.floor(L / 3), d: 10 }) },
    { name: 'Plant or Recall a totem', type: 'Other', acts: 1, kind: 'none', min: 1, dice: () => [] },
  ];
}

function soulbow(h, parts, o) {
  const per = L => L >= 13 ? 3 : L >= 7 ? 2 : 1, spec = L => L >= 15 ? 6 : L >= 13 ? 3 : L >= 7 ? 2 : 0;
  const bow = L => [{ n: striking(L, o), d: o.die, b: spec(L) }], strike = { kind: 'strike', mod: keyMod };
  const tens = (d, L, t) => ({ n: per(L) * t, d, b: half(L) * t });
  const out = [
    { ...strike, name: 'Strike', type: 'Bow', acts: 1, min: 1, uses: true, plain: true, dice: bow },
    { name: 'Draw Taut', type: 'Bow', acts: 1, min: 1, kind: 'none', draws: true, dice: () => [] },
    { ...strike, name: 'Loose', type: 'Bow', acts: 1, min: 1, uses: true, dice: (L, x) => roll(...bow(L), tens(12, L, x.tension)) },
  ];
  for (const b of blocksOf(h, parts, t => t === `${o.group} path`)) {
    const m = b.label.match(/^Flight (\d+)$/), d = b.text.match(/\*\*Damage\*\* d(\d+) [a-z]+ per tension die, plus your tension bonus/);
    if (!m || !d) continue;
    const attack = b.traits.includes('Attack'), sv = saveOf(b.text), fx = { type: `Flight ${m[1]}`, min: +m[1], acts: 1, uses: true };
    out.push(attack ? { ...strike, ...fx, name: b.name, dice: (L, x) => roll(...bow(L), ...(x.tension ? [tens(+d[1], L, x.tension)] : [])) }
      : { ...fx, name: b.name, kind: 'save', save: sv, area: isArea(b.text), dice: (L, x) => x.tension ? roll(tens(+d[1], L, x.tension)) : [] });
  }
  return out;
}

function delvewright(h, parts, o) {
  const n = L => 2 + half(L - 1), honed = o.group === 'Trapwright', out = [{ name: 'Lay Pattern', type: 'Other', acts: 1, min: 1, kind: 'none', dice: () => [] }];
  for (const b of blocksOf(h, parts, t => t === 'Patterns')) {
    const m = b.label.match(/^Pattern (\d+)$/), d = b.text.match(/\*\*Damage\*\* (\d+)d(\d+)/);
    if (!m || !d) continue;
    const wide = /\*\*Size\*\* wide/.test(b.text), halfDice = /half the usual number of dice/.test(b.text);
    out.push({ name: b.name, type: `${wide ? 'Wide' : 'Single'} mark`, min: +m[1], acts: 1, kind: 'save', save: saveOf(b.text), area: wide, note: 'Spring, once per round',
      dice: L => { const k = halfDice ? Math.ceil(n(L) / 2) : n(L); return roll({ n: k, d: +d[2], b: honed ? k : 0 }); } });
  }
  return out;
}

const CLASSES = {
  conduit: { hp: 6, key: 'Int, Wis or Cha', dcName: 'Spell DC', dc: T(1, 7, 15, 19), perception: T(1, 11), fort: T(1, 5), ref: T(1, 9), will: E(1, 17), weapons: T(1, 11), armor: ['Unarmored', T(1, 13)], group: 'domain', abilities: conduit,
    start: a => { const top = f => a.filter(f).sort((x, y) => y.ex - x.ex)[0]?.name; return [[top(x => x.slot && x.acts === 2)], [top(x => x.type === 'Cantrip' && x.acts === 2)]]; }, hint: 'Turn 1 is a spell from your slots, turn 2 a cantrip.' },
  cultivator: { hp: 8, key: 'Wisdom', dcName: 'Technique DC', dc: T(1, 5, 13, 19), attack: true, perception: T(1, 5, 13), fort: E(1, 7, 15), ref: E(1, 11), will: T(1, 3, 9, 17), weapons: T(1, 5, 13), armor: ['Light and unarmored', T(1, 7, 13, 19)], group: 'path', die: g => FORM[g][1], abilities: cultivator,
    start: (a, g) => { const f = FORM[g][0], art = a.filter(x => /Art$/.test(x.type) && x.acts === 2 && !x.once).sort((x, y) => y.ex - x.ex)[0]?.name; return [[f, f, f], [art, f]]; }, hint: 'The rhythm from the class text: a turn of Forms, then an Art and a Form.' },
  shaman: { hp: 8, key: 'Wisdom', dcName: 'Class DC', dc: T(1, 7, 15, 19), attack: true, perception: T(1, 9), fort: E(1, 11), ref: T(1, 3), will: E(1, 7, 15), weapons: T(1, 11), armor: ['Light, medium, unarmored', T(1, 13, 19)], abilities: shaman,
    start: () => [['Plant or Recall a totem', 'Lightning Shock'], ['Searing Totem: Pulse', 'Lightning Shock', 'Searing Totem: Fire Nova']], hint: 'Plant and Shock, then let the totem pulse, Shock again and invoke it.' },
  soulbow: { hp: 8, key: 'Dexterity', dcName: 'Class DC', dc: T(1, 7, 15, 19), perception: E(1, 11), fort: T(1, 3), ref: E(1, 7), will: E(1, 11), weapons: T(1, 5, 13), armor: ['Light and unarmored', T(1, 11, 17)], group: 'path', die: () => 8, abilities: soulbow, tension: true,
    start: () => [['Strike', 'Draw Taut', 'Draw Taut'], ['Draw Taut', 'Loose', 'Strike']], hint: 'The typical rhythm from the class text: draw for a turn, then release at full draw.' },
  delvewright: { hp: 8, key: 'Intelligence', dcName: 'Class DC', dc: T(1, 7, 15, 19), perception: E(1, 9), fort: T(1, 7), ref: E(1, 11), will: E(1, 17), weapons: T(1, 11), armor: ['Light, medium, unarmored', T(1, 13, 19)], group: 'path', groups: ['Trapwright', 'Warden', 'Mason', 'Saboteur'], abilities: delvewright,
    start: () => [['Lay Pattern', 'Lay Pattern', 'Blade Slit'], ['Lay Pattern', 'Lay Pattern', 'Blade Slit']], hint: 'You Lay two marks and Spring one each turn. Marks that enemies walk into come on top.' },
  monstrumologist: { hp: 6, key: 'Intelligence', dcName: 'Class DC', dcBy: { Professor: T(1, 9, 19), Chimerist: T(1, 7, 15, 19), Grafter: T(1, 9, 19) }, perception: E(1, 9), fort: T(1, 9), ref: T(1, 5), will: E(1, 17), weapons: T(1, 11), armor: ['Light and unarmored', T(1, 13)], group: 'study', groups: ['Professor', 'Chimerist', 'Grafter'] },
};
export const canSimulate = h => !!CLASSES[h.id];

/* ---------- expected damage ---------- */
// probability of [critical failure, failure, success, critical success] for d20 + mod against dc
function degrees(mod, dc) {
  const p = [0, 0, 0, 0];
  for (let d = 1; d <= 20; d++) { const t = d + mod; let g = t >= dc + 10 ? 3 : t >= dc ? 2 : t <= dc - 10 ? 0 : 1; if (d === 20) g = Math.min(3, g + 1); if (d === 1) g = Math.max(0, g - 1); p[g] += 1 / 20; }
  return p;
}
function strikeStats(C, a, L, o, map) {
  const prof = a.kind === 'strike' ? (C.attack ? at(C.dc, L) : at(C.weapons, L)) : at(C.dc, L);
  return L + prof + (a.kind === 'strike' ? a.mod(L, o) + potency(L, o) : keyMod(L, o)) - map;
}
function expect(C, a, L, o, ctx = { map: 0, tension: 0 }) {
  if (a.kind === 'none') return { ex: 0, p: [0, 0, 0, 0] };
  const D = Math.min(23, L + o.foe), base = avg(a.dice(L, ctx));
  if (a.kind === 'save') { const p = degrees(SAVE[o.save][D + 1], 10 + L + at(C.dc, L) + keyMod(L, o)); return { ex: base * (2 * p[0] + p[1] + p[2] / 2), p }; }
  const p = degrees(strikeStats(C, a, L, o, ctx.map), acOf(D, o.ac));
  return { ex: base * (p[2] + 2 * p[3]), p };
}
function play(C, list, turns, L, o) { // plays the turns in order; tracks the multiple attack penalty and Tension
  let tension = C.tension && L >= 9 ? 1 : 0; const max = 3;
  return turns.map(names => {
    let n = 0, sum = 0, acts = 0; const rows = [];
    for (const name of names) {
      const a = list.find(x => x.name === name); if (!a) continue;
      const step = a.agile ? 4 : 5, ctx = { map: a.kind === 'strike' || a.kind === 'attack' ? Math.min(2, n) * step : 0, tension }, ready = L >= a.min;
      const x = ready ? expect(C, a, L, o, ctx) : { ex: 0 }, ex = x.ex * (a.area ? o.foes : 1);
      if (a.kind === 'strike' || a.kind === 'attack') n++;
      if (a.draws) tension = Math.min(max, tension + 1); if (a.uses) tension = 0;
      sum += ex; acts += a.acts; rows.push({ a, ex, ctx, ready });
    }
    return { sum, acts, rows };
  });
}
const martial = { dc: T(1), weapons: T(1, 5, 13) }, caster = { dc: T(1, 7, 15, 19) };
const YARD = [ // official yardsticks, worked out with the same engine
  { name: 'Longbow, 2 Strikes', get: (L, o) => { const a = { kind: 'strike', mod: keyMod, dice: l => [{ n: striking(l, o), d: 8, b: l >= 15 ? 6 : l >= 13 ? 3 : l >= 7 ? 2 : 0 }] }; return expect(martial, a, L, o, { map: 0 }).ex + expect(martial, a, L, o, { map: 5 }).ex; } },
  { name: 'Slot spell, 2d6 per rank', get: (L, o) => expect(caster, { kind: 'save', dice: l => [{ n: 2 * Math.ceil(l / 2), d: 6 }] }, L, o).ex * o.foes },
];

/* ---------- class table ---------- */
function features(parts, group) {
  const by = new Map();
  for (const p of parts) for (const m of p.matchAll(/^\|(.+)\|\n\|[\s|:-]+\|\n((?:\|.*\n?)+)/gm)) {
    const head = m[1].split('|').map(s => s.trim()), c = head.findIndex(x => ['Class features', 'Features', 'Base class'].includes(x));
    if (head[0] !== 'Level' || c < 0) continue;
    const g = head.indexOf(group);
    for (const r of m[2].trim().split('\n')) {
      const x = r.replace(/^\||\|$/g, '').split('|').map(s => s.trim().replace(/\*\*/g, ''));
      by.set(parseInt(x[0]), [x[c], g > 0 ? x[g] : ''].filter(Boolean).join(', '));
    }
  }
  return by;
}
const splitList = s => { const out = []; let depth = 0, cur = ''; for (const ch of s) { if (ch === '(') depth++; if (ch === ')') depth--; if ((ch === ',' || ch === ';') && !depth) { out.push(cur); cur = ''; } else cur += ch; } return [...out, cur].map(x => x.trim()).filter(Boolean).map(x => x[0].toUpperCase() + x.slice(1)); };

/* ---------- the page ---------- */
export function mountSim(el, h, parts, tools) {
  const { esc, glyph, rule, planOf } = tools, C0 = CLASSES[h.id], store = `sim:${h.id}`;
  const num = n => n >= 100 ? Math.round(n) : (Math.round(n * 10) / 10).toFixed(1), nth = n => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
  const groups = C0.groups || (C0.group ? h.id === 'conduit' ? h.trees.map(t => t[1]) : h.id === 'cultivator' ? Object.keys(FORM) : h.sections.filter(s => / path$/.test(s[1])).map(s => s[1].replace(/ path$/, '')) : []);
  let o = { L: 1, foe: 0, ac: 'high', save: 'moderate', foes: 2, apex: true, runes: true, con: 2, tension: 3, turn: 0, kind: '', all: false };
  try { o = { ...o, ...JSON.parse(localStorage.getItem(store) || '{}') }; } catch {}
  if (!groups.includes(o.group)) o.group = groups[0];
  if (!o.die && C0.die) o.die = C0.die(o.group);
  let C, list, table;
  const setup = () => { C = { ...C0, dc: C0.dcBy ? C0.dcBy[o.group] : C0.dc }; list = C.abilities ? C.abilities(h, parts, o) : []; table = features(parts, o.group); };
  const usual = (L = o.L) => C.start(list.filter(a => a.min <= L).map(a => ({ ...a, ex: expect(C, a, L, o, { map: 0, tension: 3 }).ex * (a.area ? o.foes : 1) })), o.group).map(t => t.filter(Boolean));
  const turns = () => o.turns || usual();
  const save = () => { try { localStorage.setItem(store, JSON.stringify(o)); } catch {} };
  setup();

  const seg = (name, val, opts) => `<div class="seg" role="group">${opts.map(([v, t]) => `<button data-set="${name}" data-v="${v}" aria-pressed="${String(v) === String(val)}">${t}</button>`).join('')}</div>`;
  el.innerHTML = `
    ${groups.length ? `<div class="groups" role="group" aria-label="Your ${C0.group}"><span>Your ${C0.group}</span>${groups.map(g => `<button data-set="group" data-v="${esc(g)}">${esc(g)}</button>`).join('')}</div>` : ''}
    <div class="level"><label for="lv">Level</label><output></output><input id="lv" type="range" min="1" max="20" value="${o.L}"><div class="ticks" aria-hidden="true">${Array.from({ length: 20 }, (_, i) => `<i${(i + 1) % 5 && i ? '' : ' class="big"'}></i>`).join('')}</div></div>
    <section class="have"></section>
    ${C0.abilities ? `<section class="hurt"><h3><span>Damage</span></h3><div class="foe"></div><div class="result"></div><div class="graph"></div><div class="kit"></div></section>` : `<section><h3><span>Damage</span></h3><p>The ${esc(h.title)} fights with borrowed attacks and grafts, so its damage depends on the monsters in the notebook. There is no fair number to show here.</p></section>`}
    <section class="fine"><h3><span>How the numbers are made</span></h3><ul>
      <li>Creature numbers are the official ones from <a href="https://2e.aonprd.com/Rules.aspx?ID=2874">GM Core, Building Creatures</a>. Damage is the average over every possible roll, with critical hits and failures.</li>
      <li>The chart's grey lines are for comparison: two Strikes with a martial longbow, and an area spell of your highest rank every turn against the same number of enemies.</li>
      <li>Your key attribute is +4 at 1st level, +5 at 10th and +6 at 20th.</li>
      <li>Persistent damage, conditions, resistances, weaknesses and feats that change damage are not counted, so real results differ.</li></ul></section>`;
  const $ = s => el.querySelector(s);

  function have() {
    const L = o.L, k = keyMod(L, o), dc = 10 + L + at(C.dc, L) + k, tile = (n, v, s) => `<div><dt>${n}</dt><dd>${v}</dd><small>${s}</small></div>`;
    const prof = (n, t) => tile(n, RANK[at(t, L)], `+${L + at(t, L)}${t.find(x => x[0] === L && L > 1) ? ', new' : ''}`);
    const feats = planOf(o.group), now = feats.items.filter(f => f[0] <= L), news = table.get(L);
    const later = [...table].filter(([l]) => l > L).sort((a, b) => a[0] - b[0]).map(([l, t]) => [l, splitList(t).filter(x => !/^(.* feats?|skill increase|attribute boosts)$/i.test(x))]).filter(x => x[1].length)[0];
    $('.have').innerHTML = `<h3><span>At ${nth(L)} level</span></h3>
      <dl class="tiles">${tile('Hit Points', 8 + L * (C.hp + o.con), `with 8 from ancestry, Con +${o.con}`)}${tile(C.dcName, dc, `${RANK[at(C.dc, L)]}, ${C.key === 'Int, Wis or Cha' ? 'key attribute' : C.key} +${k}`)}
      ${prof('Perception', C.perception)}${prof('Fortitude', C.fort)}${prof('Reflex', C.ref)}${prof('Will', C.will)}${prof('Weapons', C.weapons)}${prof(C.armor[0], C.armor[1])}</dl>
      <p class="hush">The plus is level and proficiency. Add the attribute and your items.</p>
      ${news ? `<h4>New at this level</h4><ul class="plain">${splitList(news).map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '<h4>New at this level</h4><p>Only the general steps every class gets.</p>'}
      ${later ? `<p class="hush">Next, at ${nth(later[0])} level: ${esc(later[1].join(', '))}.</p>` : ''}
      <h4>Feats from your route</h4>${now.length ? `<ol class="time">${now.map(([l, n]) => `<li><small>Level ${l}</small><strong>${esc(n)}</strong></li>`).join('')}</ol>` : `<p>${feats.items.length ? 'None yet at this level.' : 'You have no route yet.'}</p>`}
      <p><a class="btn quiet" href="${feats.href}">${feats.items.length ? 'Change route' : 'Plan feats'}</a></p>`;
  }

  function foe() {
    $('.foe').innerHTML = `
      <div><span>Enemy level</span>${seg('foe', o.foe, [[-2, '–2'], [-1, '–1'], [0, 'Same'], [1, '+1'], [2, '+2'], [3, '+3']])}</div>
      <div><span>Enemy AC</span>${seg('ac', o.ac, [['low', 'Low'], ['moderate', 'Medium'], ['high', 'High']])}</div>
      <div><span>Enemy save</span>${seg('save', o.save, [['low', 'Low'], ['moderate', 'Medium'], ['high', 'High']])}</div>
      <div><span>Enemies in an area</span>${seg('foes', o.foes, [1, 2, 3, 4, 5].map(n => [n, n]))}</div>
      ${C.die ? `<div><span>Weapon die</span>${seg('die', o.die, [4, 6, 8, 10, 12].map(n => [n, 'd' + n]))}</div>` : ''}
      <div><span>Constitution</span>${seg('con', o.con, [0, 1, 2, 3, 4, 5].map(n => [n, '+' + n]))}</div>
      <div><span>Items</span><div class="seg"><button data-flip="runes" aria-pressed="${o.runes}">Runes</button><button data-flip="apex" aria-pressed="${o.apex}">Apex from 17th</button></div></div>`;
  }

  const foeWord = () => `${o.foe ? `level ${o.L + o.foe}` : 'same-level'} enemy`;
  function result() {
    const t = turns(), r = play(C, list, t, o.L, o), per = (r[0].sum + r[1].sum) / 2, hp = HP(o.L + o.foe);
    const bad = r.map(x => x.acts > 3);
    $('.result').innerHTML = `<h4>Your two turns</h4><p class="hush">${o.turns ? 'Your own mix.' : esc(C.hint)} Tap a turn, then add actions from the list below.</p>
      <div class="turns">${r.map((x, i) => `<div class="turn${o.turn === i ? ' on' : ''}" data-turn="${i}"><button class="pick" data-set="turn" data-v="${i}" aria-pressed="${o.turn === i}"><strong>Turn ${i + 1}</strong><span${bad[i] ? ' class="over"' : ''}>${x.acts} of 3 actions${bad[i] ? ', too many' : ''}</span></button>
        <ul>${x.rows.map((y, j) => `<li><span>${y.a.acts ? glyph(`${y.a.acts} action${y.a.acts > 1 ? 's' : ''}`) : '<i class="none"></i>'}</span><span><b>${esc(y.a.name)}</b><small>${!y.ready ? `from ${nth(y.a.min)} level` : y.a.kind === 'none' ? 'no damage' : say(y.a.dice(o.L, y.ctx)) + (y.ctx.map ? `, –${y.ctx.map} to hit` : '') + (y.a.uses && !y.a.plain && y.ctx.tension ? `, ${y.ctx.tension} Tension` : '') + (y.a.area && o.foes > 1 ? `, ${o.foes} enemies` : '')}</small></span><em>${y.a.kind === 'none' ? '' : num(y.ex)}</em><button data-drop="${i},${j}" aria-label="Remove ${esc(y.a.name)}">×</button></li>`).join('') || '<li class="empty">Nothing yet</li>'}</ul><p><span>Expected damage</span><strong>${num(x.sum)}</strong></p></div>`).join('')}</div>
      <dl class="tiles big"><div><dt>Average per turn</dt><dd>${num(per)}</dd><small>against a ${foeWord()}</small></div>${hp && per ? `<div><dt>Share of its Hit Points</dt><dd>${Math.round(per / hp * 100)}%</dd><small>of ${hp}, a medium amount${r.some(x => x.rows.some(y => y.a.area)) && o.foes > 1 ? `, spread over ${o.foes}` : ''}</small></div>` : ''}</dl>
      ${o.turns ? '<p><button class="btn quiet" data-reset>Back to the usual turns</button></p>' : ''}`;
  }

  /* one line for your turns, two quiet yardsticks; hover, drag or arrow keys read a level */
  function graph() {
    const W = Math.max(280, $('.graph').clientWidth), H = Math.round(Math.min(340, Math.max(230, W * .5))), l = 34, r = 12, top = 14, bot = 30, Ls = Array.from({ length: 20 }, (_, i) => i + 1);
    const mine = Ls.map(L => { const x = play(C, list, o.turns || usual(L), L, o); return x.some(y => y.rows.some(z => !z.ready)) ? null : (x[0].sum + x[1].sum) / 2; }), yard = YARD.map(y => Ls.map(L => y.get(L, o)));
    const peak = Math.max(...mine.filter(x => x !== null), ...yard.flat(), 5), step = [1, 2, 5, 10, 20, 25, 50, 100, 200].find(s => peak / s <= 5) || 500, max = Math.ceil(peak / step) * step;
    const X = L => l + (L - 1) / 19 * (W - l - r), Y = v => top + (1 - v / max) * (H - top - bot);
    const line = (v, c) => { let d = '', on = false; v.forEach((y, i) => { if (y === null) { on = false; return; } d += `${on ? 'L' : 'M'}${X(i + 1).toFixed(1)} ${Y(y).toFixed(1)}`; on = true; }); return `<path class="${c}" d="${d}"/>`; };
    const cur = o.L - 1;
    $('.graph').innerHTML = `<h4>Average damage per turn by level</h4>
      <ul class="legend-row"><li><svg viewBox="0 0 30 8"><path class="mine" d="M1 4H29"/></svg>Your turns</li>${YARD.map((y, i) => `<li><svg viewBox="0 0 30 8"><path class="yard${i}" d="M1 4H29"/></svg>${y.name}</li>`).join('')}</ul>
      <div class="plot" tabindex="0" role="img" aria-label="Line chart. The table below has every value."><svg viewBox="0 0 ${W} ${H}">
        ${Array.from({ length: max / step + 1 }, (_, i) => i * step).map(v => `<path class="grid" d="M${l} ${Y(v)}H${W - r}"/><text x="${l - 7}" y="${Y(v) + 5}" text-anchor="end">${v}</text>`).join('')}
        ${[1, 5, 10, 15, 20].map(L => `<text x="${X(L)}" y="${H - 7}" text-anchor="middle">${L}</text>`).join('')}
        <path class="here" d="M${X(o.L)} ${top}V${H - bot}"/>${yard.map((v, i) => line(v, 'yard' + i)).join('')}${line(mine, 'mine')}
        ${mine[cur] !== null ? `<circle class="dot" cx="${X(o.L)}" cy="${Y(mine[cur])}" r="5.5"/>` : ''}</svg><div class="tip" hidden></div></div>
      ${mine.some(x => x === null) ? `<p class="hush">The line starts where you have every action in your turns.</p>` : ''}
      <details><summary>Show as a table</summary><div class="scroll"><table><thead><tr><th>Level</th><th>Your turns</th>${YARD.map(y => `<th>${y.name}</th>`).join('')}</tr></thead><tbody>${Ls.map((L, i) => `<tr><td>${L}</td><td>${mine[i] === null ? '–' : num(mine[i])}</td>${yard.map(v => `<td>${num(v[i])}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`;
    const plot = $('.plot'), tip = $('.tip'), svg = plot.querySelector('svg');
    const show = L => { tip.hidden = false; tip.innerHTML = `<strong>Level ${L}</strong><span>Your turns: ${mine[L - 1] === null ? 'not yet' : num(mine[L - 1])}</span>${YARD.map((y, i) => `<span>${y.name}: ${num(yard[i][L - 1])}</span>`).join('')}`; const x = X(L) / W * plot.clientWidth, tw = tip.offsetWidth; tip.style.left = Math.max(0, Math.min(plot.clientWidth - tw, x > plot.clientWidth / 2 ? x - tw - 10 : x + 10)) + 'px'; svg.querySelector('.here').setAttribute('d', `M${X(L)} ${top}V${H - bot}`); };
    const find = e => { const b = svg.getBoundingClientRect(); return Math.min(20, Math.max(1, Math.round(((e.clientX - b.left) / b.width * W - l) / (W - l - r) * 19) + 1)); };
    plot.onpointermove = e => show(find(e)); plot.onpointerleave = () => { tip.hidden = true; svg.querySelector('.here').setAttribute('d', `M${X(o.L)} ${top}V${H - bot}`); };
    plot.onclick = e => { level(find(e)); };
    plot.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); level(Math.min(20, Math.max(1, o.L + d))); $('.plot').focus(); } };
  }

  function kit() {
    const ctx = { map: 0, tension: o.tension }, kinds = [...new Set(list.map(a => a.type.replace(/ \d+$/, '').replace(/^\w+ Art$/, 'Art')))].filter(k => k !== 'Other');
    if (!kinds.includes(o.kind)) o.kind = '';
    const rows = list.filter(a => a.min <= o.L && (!o.kind || a.type.startsWith(o.kind) || (o.kind === 'Art' && / Art$/.test(a.type)))).map(a => ({ a, ...expect(C, a, o.L, o, ctx) })).sort((x, y) => (x.a.kind === 'none') - (y.a.kind === 'none') || y.ex - x.ex);
    const shown = o.all ? rows : rows.slice(0, 10), soon = list.filter(a => a.min > o.L).length;
    $('.kit').innerHTML = `<h4>What you can use at ${nth(o.L)} level</h4>
      ${kinds.length > 2 ? seg('kind', o.kind, [['', 'All'], ...kinds.map(k => [k, { Cantrip: 'Cantrips', Spell: 'Spells', Focus: 'Focus' }[k] || k])]) : ''}
      ${C.tension ? `<div class="line"><span>Show with Tension</span>${seg('tension', o.tension, [[1, 1], [2, 2], [3, 3]])}</div>` : ''}
      <ul class="moves">${shown.map(({ a, ex, p }) => `<li><span>${a.acts ? glyph(`${a.acts} action${a.acts > 1 ? 's' : ''}`) : '<i class="none"></i>'}</span><span><b>${esc(a.name)}</b><small>${[a.type, a.cost?.(o.L), a.kind === 'none' ? '' : say(a.dice(o.L, ctx)), a.kind === 'save' ? `${a.save}, ${Math.round((p[0] + p[1]) * 100)}% fail` : a.kind === 'none' ? '' : `${Math.round((p[2] + p[3]) * 100)}% hit, ${Math.round(p[3] * 100)}% critical`, a.note].filter(Boolean).map(esc).join('; ')}</small></span><em>${a.kind === 'none' ? '' : num(ex)}</em><button data-add="${esc(a.name)}" aria-label="Add ${esc(a.name)} to turn ${o.turn + 1}">+</button></li>`).join('')}</ul>
      ${rows.length > 10 ? `<p><button class="btn quiet" data-flip="all">${o.all ? 'Show the top 10' : `Show all ${rows.length}`}</button></p>` : ''}
      <p class="hush">Expected damage to one ${foeWord()}. The plus adds it to turn ${o.turn + 1}.${soon ? ` ${soon} more unlock at higher levels.` : ''}</p>`;
  }

  function paint() {
    $('output').textContent = o.L; const i = $('#lv'); i.value = o.L; i.style.setProperty('--at', (o.L - 1) / 19); i.setAttribute('aria-valuetext', `Level ${o.L}`);
    for (const b of el.querySelectorAll('.groups button')) b.setAttribute('aria-pressed', b.dataset.v === o.group);
    have(); if (C.abilities) { foe(); result(); graph(); kit(); }
  }
  let wide = el.clientWidth;
  if (C.abilities) new ResizeObserver(() => { if (el.isConnected && Math.abs(el.clientWidth - wide) > 4) { wide = el.clientWidth; graph(); } }).observe(el);
  const level = L => { o.L = L; save(); paint(); };
  $('#lv').oninput = e => level(+e.target.value);
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.set) {
      const v = isNaN(d.v) || d.v === '' ? d.v : +d.v; o[d.set] = v;
      if (d.set === 'group') { if (C0.die) o.die = C0.die(v); delete o.turns; o.kind = ''; setup(); }
      if (d.set === 'die') setup();
    } else if (d.flip) { o[d.flip] = !o[d.flip]; setup(); }
    else if (d.add) { o.turns = turns().map(t => [...t]); o.turns[o.turn].push(d.add); }
    else if (d.drop) { const [i, j] = d.drop.split(',').map(Number); o.turns = turns().map(t => [...t]); o.turns[i].splice(j, 1); }
    else if ('reset' in d) delete o.turns;
    else return;
    save(); const y = b.getBoundingClientRect().top, sel = d.set ? `[data-set="${d.set}"][data-v="${CSS.escape(d.v)}"]` : d.add ? `[data-add="${CSS.escape(d.add)}"]` : d.flip ? `[data-flip="${d.flip}"]` : '';
    paint();
    const again = sel && el.querySelector(sel); if (again) { again.focus({ preventScroll: true }); scrollBy(0, again.getBoundingClientRect().top - y); } // the page keeps its place while numbers change
  });
  paint();
}
export const _test = { CLASSES, expect, degrees, play, say, avg, YARD, HP, acOf, SAVE, features };
