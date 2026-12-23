// Feat trees and feat lists as an interactive planner. The data comes from the tables in the published text.
const key = s => s.toLowerCase().replace(/'/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const cells = l => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
const plain = s => s.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*/g, '');
const STAT = /^\*\*(.+?)\*\* · ([^·]+?) · (.+)$/;
const GROUPS = ['Path', 'Rite', 'Study', 'Domain'];

/* ---------- reading the tables ---------- */
function statBlocks(parts) {
  const map = new Map();
  parts.forEach((p, sec) => {
    let cur = null;
    for (const l of p.split('\n')) {
      const m = l.match(STAT);
      if (m) { cur = { sec, name: m[1], label: m[2], md: [l] }; if (!map.has(m[1])) map.set(m[1], []); map.get(m[1]).push(cur); }
      else if (l.startsWith('#')) cur = null;
      else if (cur) cur.md.push(l);
    }
  });
  return map;
}

export function readTree(h, i, parts) {
  const lines = parts[i].split('\n'), tables = [];
  for (let k = 0; k < lines.length; k++) {
    if (!lines[k].startsWith('|') || !/^\|[\s|:-]+\|$/.test(lines[k + 1] || '')) continue;
    const from = k, head = cells(lines[k]), rows = [];
    for (k += 2; k < lines.length && lines[k].startsWith('|'); k++) rows.push(cells(lines[k]));
    tables.push({ from, to: k, head, rows });
  }
  const isTree = t => t.head[0] === 'Level' && /^Root\b/.test(t.head.at(-1));
  const isList = t => t.head.includes('Feat') && t.head.includes('Level');
  const used = tables.filter(t => isTree(t) || isList(t));
  if (!used.length) return null;
  const nodes = [], tree = isTree(used[0]);
  let lanes = [], groupName = '';
  if (tree) {
    lanes = used[0].head.slice(1).map(x => { const m = x.match(/^(.+?) \((.+)\)$/); return m ? [m[1], m[2]] : [x, '']; });
    for (const r of used[0].rows) r.slice(1).forEach((c, lane) => {
      for (const m of c.matchAll(/\*\*(.+?)\*\*(?: \(([^)]*)\))?(?::\s*(.*?))?(?=;\s*\*\*|$)/g))
        nodes.push({ name: m[1], lvl: +r[0], lane, pre: m[2] ? [m[2].split(' or ').map(s => s.trim())] : [], sum: plain(m[3] || '') });
    });
  } else for (const t of used) {
    const at = n => t.head.indexOf(n), g = GROUPS.find(n => at(n) >= 0), s = Math.max(at('Effect'), at('Summary'));
    if (g) groupName = g;
    for (const r of t.rows) {
      const n = { name: plain(r[at('Feat')]), lvl: parseInt(r[at('Level')]), group: g ? r[at(g)] : '', pre: [], sum: plain(r[s] || '') };
      const m = n.sum.match(/^Prerequisite: ([^.]+)\. /);
      if (m) { n.need = m[1]; n.sum = n.sum.slice(m[0].length); }
      nodes.push(n);
    }
  }
  const blocks = statBlocks(parts), names = new Map(nodes.map((n, k) => [n.name, k])), word = h.sections[i][1].split(' ')[0];
  for (const n of nodes) {
    const b = (blocks.get(n.name) || []).filter(b => /^Feat/.test(b.label));
    n.block = b.find(b => h.sections[b.sec][1].includes(word)) || b[0];
    if (!tree) {
      const p = n.need || n.block?.md.join('\n').match(/\*\*Prerequisites?\*\* (.+?)(?=; \*\*|\n|$)/)?.[1] || '';
      n.pre = p.split(/[;,] /).map(s => s.trim()).filter(s => names.has(s)).map(s => [s]);
    }
    n.key = key(n.name);
    const act = n.block?.md.join('\n').match(/\*\*Actions?\*\* ([^;\n]+)/)?.[1].trim().toLowerCase();
    n.act = act || (/^(One action|Interact)\b/i.test(n.sum) ? '1 action' : /^Reaction\b/.test(n.sum) ? 'reaction' : '');
  }
  for (const n of nodes) n.pre = n.pre.map(a => a.map(s => names.get(s)).filter(k => k !== undefined)).filter(a => a.length);
  const slots = [...(nodes.some(n => n.lvl === 1) ? [1] : []), 2, 4, 6, 8, 10, 12, 14, 16, 18, 20];
  const groups = [...new Set(nodes.map(n => n.group).filter(Boolean))];
  // one table: it moves behind a "show as a table" switch; several: they stay in the text
  const table = used.length === 1 ? lines.slice(used[0].from, used[0].to).join('\n') : '';
  return { tree, nodes, lanes, groups, groupName, slots, table,
    before: lines.slice(0, used[0].from).join('\n'), after: lines.slice(used.length === 1 ? used[0].to : used[0].from).join('\n') };
}

/* ---------- rules ---------- */
// Which level each feat is taken at: one feat per slot, never below its level, prerequisites in an earlier slot.
function schedule(T, picks) {
  const left = new Set(picks), taken = new Set(), at = new Map();
  for (const s of T.slots) {
    const can = [...left].filter(k => T.nodes[k].lvl <= s && T.nodes[k].pre.every(a => a.some(p => taken.has(p))));
    if (!can.length) continue;
    const k = can.sort((a, b) => T.nodes[a].lvl - T.nodes[b].lvl || a - b)[0];
    at.set(s, k); taken.add(k); left.delete(k);
  }
  return left.size ? null : at;
}
// The smallest set of missing prerequisites for a feat
function missing(T, k, have) {
  const add = new Set();
  for (const alt of T.nodes[k].pre) {
    if (alt.some(p => have.has(p) || add.has(p))) continue;
    const best = alt.map(p => new Set([...missing(T, p, new Set([...have, ...add])), p])).sort((a, b) => a.size - b.size)[0];
    best.forEach(p => add.add(p));
  }
  return add;
}

// The saved route of a tree as [[level, feat name], ...]
export function savedRoute(h, i, parts) {
  const T = readTree(h, i, parts);
  let keys = []; try { keys = JSON.parse(localStorage.getItem(`route:${h.id}:${h.sections[i][0]}`))?.picks || []; } catch {}
  const at = T && schedule(T, new Set(keys.map(k => T.nodes.findIndex(n => n.key === k)).filter(k => k >= 0)));
  return at ? [...at].map(([l, k]) => [l, T.nodes[k].name]) : [];
}

/* ---------- the board ---------- */
export function mount(el, T, h, i, tools, link) {
  const { esc, glyph, render, toast, rule } = tools;
  const store = `route:${h.id}:${h.sections[i][0]}`, find = s => T.nodes.findIndex(n => n.key === s);
  const load = () => { try { return JSON.parse(localStorage.getItem(store)) || {}; } catch { return {}; } };
  const saved = load();
  const valid = keys => { const p = new Set(keys.map(find).filter(k => k >= 0)); while (p.size && !schedule(T, p)) p.delete([...p].pop()); return p; };
  const own = valid(saved.picks || []);
  let picks = link ? valid(link.split('.')) : new Set(own);
  let shared = !!link && [...picks].sort().join() !== [...own].sort().join();
  let group = [...picks].map(k => T.nodes[k].group).find(Boolean) || (shared ? '' : saved.group) || '';
  let sel = -1, view = 'route', opened = false;
  const kids = T.nodes.map((_, k) => T.nodes.flatMap((n, j) => n.pre.some(a => a.includes(k)) ? [j] : []));
  const wide = matchMedia('(min-width: 76rem)'), roomy = matchMedia('(min-width: 48rem)');
  const lvl = n => n + (n === 1 ? 'st' : n === 2 ? 'nd' : 'th');
  const save = () => { if (!shared) try { localStorage.setItem(store, JSON.stringify({ picks: [...picks].map(k => T.nodes[k].key), group })); localStorage.setItem(`tree:${h.id}`, h.sections[i][0]); } catch {} };
  try { localStorage.setItem(`tree:${h.id}`, h.sections[i][0]); } catch {}

  el.innerHTML = `
    ${h.trees.length > 1 ? `<nav class="trees" aria-label="Choose a tree">${h.trees.map(([s, label]) => `<a href="#/${h.id}/read/${h.sections[s][0]}" ${s === i ? 'aria-current="page"' : ''}>${esc(label)}</a>`).join('')}</nav>` : ''}
    ${T.groups.length ? `<div class="groups" role="group" aria-label="Your ${esc(T.groupName.toLowerCase())}"><span>Your ${esc(T.groupName.toLowerCase())}</span>${['', ...T.groups].map(g => `<button data-group="${esc(g)}">${esc(g || 'Show all')}</button>`).join('')}</div>` : ''}
    <div class="desk"><div class="board">
      ${T.tree ? `<div class="lanes">${T.lanes.map(([n, role]) => `<div><strong>${esc(n)}</strong><small>${esc(role)}</small></div>`).join('')}</div>` : ''}
      <div class="field"><svg class="wires" aria-hidden="true"></svg><div class="nodes"></div></div>
    </div>
    <aside class="side" aria-label="Your route"><div class="dock"></div><div class="info" tabindex="-1"></div></aside></div>`;
  const $ = s => el.querySelector(s), field = $('.field'), box = $('.nodes');
  let place = new Map(), rows = [], cols = 4;

  function arrange() {
    cols = T.tree ? T.lanes.length : wide.matches ? 5 : roomy.matches ? 6 : 4;
    place = new Map(); rows = [];
    const show = T.nodes.map((_, k) => k).filter(k => !group || !T.nodes[k].group || T.nodes[k].group === group);
    for (const L of [...new Set(show.map(k => T.nodes[k].lvl))].sort((a, b) => a - b)) {
      const here = show.filter(k => T.nodes[k].lvl === L), start = rows.length;
      const put = (k, c) => { let r = start; while (rows[r]?.cells[c] !== undefined) r++; while (rows.length <= r) rows.push({ lvl: L, first: rows.length === start, cells: [] }); rows[r].cells[c] = k; place.set(k, [r, c]); };
      if (T.tree) here.forEach(k => put(k, T.nodes[k].lane));
      else {
        const need = Math.ceil(here.length / cols), free = [];
        for (let r = 0; r < need; r++) for (let c = 0; c < cols; c++) free.push([r, c]);
        const chain = k => T.nodes[k].pre.flat().find(p => place.has(p));
        // feats that build on another one sit in its column, the rest fill up from the left
        for (const k of [...here].sort((a, b) => (chain(b) !== undefined) - (chain(a) !== undefined))) {
          const p = chain(k), want = p !== undefined ? place.get(p)[1] : -1;
          const j = Math.max(0, free.findIndex(([, c]) => c === want)), [r, c] = free.splice(j, 1)[0];
          while (rows.length <= start + r) rows.push({ lvl: L, first: rows.length === start, cells: [] });
          rows[start + r].cells[c] = k; place.set(k, [start + r, c]);
        }
      }
    }
    field.style.setProperty('--cols', cols);
    box.innerHTML = rows.map((r, y) => (r.first ? `<span class="lvl" style="grid-row:${y + 1}">${r.lvl}</span>` : '') + r.cells.map((k, c) => k === undefined ? '' : node(k, y, c)).join('')).join('');
    draw();
  }
  function node(k, y, c) {
    const n = T.nodes[k];
    return `<button class="node${n.lvl === 20 ? ' cap' : ''}" data-k="${k}" style="grid-area:${y + 1}/${c + 2}"><span class="stone"><span>${n.act && tools.ICON[n.act] ? glyph(n.act) : '<i></i>'}</span></span><b>${esc(n.name)}</b>${n.group && !group ? `<em>${esc(n.group)}</em>` : ''}<small>${esc(n.sum)}</small></button>`;
  }

  /* wires: straight down where the way is free, otherwise along rails between the columns */
  const path = pts => { // cut corners at 45 degrees
    let d = `M${pts[0]}`;
    for (let j = 1; j < pts.length; j++) {
      const [a, b, c] = [pts[j - 1], pts[j], pts[j + 1]];
      if (!c) { d += `L${b}`; break; }
      const cut = (p, q) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), t = Math.min(6, L / 2) / (L || 1); return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; };
      d += `L${cut(b, a)}L${cut(b, c)}`;
    }
    return d;
  };
  function draw() {
    const at = new Map(), base = field.getBoundingClientRect();
    if (!base.width) return;
    for (const b of box.querySelectorAll('.node')) {
      const s = b.querySelector('.stone').getBoundingClientRect(), r = b.getBoundingClientRect(), e = [...b.children].filter(x => x.offsetHeight).at(-1).getBoundingClientRect();
      at.set(+b.dataset.k, { x: s.left + s.width / 2 - base.left, top: s.top - base.top, bot: e.bottom - base.top + 3, l: r.left - base.left, r: r.right - base.left });
    }
    const top = rows.map(r => Math.min(...r.cells.filter(k => k !== undefined).map(k => at.get(k).top))), bot = rows.map(r => Math.max(...r.cells.filter(k => k !== undefined).map(k => at.get(k).bot)));
    const colX = c => { const r = rows.flatMap(r => r.cells[c] !== undefined ? [at.get(r.cells[c])] : [])[0]; return r; };
    const edge = c => c < cols && colX(c) ? colX(c).l : colX(c - 1).r; // the line between column c-1 and c
    const rails = {};
    const rail = (c, src, y1, y2) => {
      const lanes = rails[c] ??= []; let s = 0;
      while (lanes[s]?.some(o => o.src !== src && o.y1 < y2 + 6 && y1 < o.y2 + 6)) s++;
      return { s, take: () => { (lanes[s] ??= []).push({ src, y1, y2 }); return edge(c) + (s % 2 ? 1 : -1) * Math.ceil(s / 2) * 5; } };
    };
    let out = '';
    const list = [];
    T.nodes.forEach((n, t) => { if (at.has(t)) n.pre.forEach(alt => alt.forEach(p => { if (at.has(p)) list.push([p, t, alt.length > 1]); })); });
    for (const [p, t, either] of list) {
      const a = at.get(p), b = at.get(t), [ra, ca] = place.get(p), [rb, cb] = place.get(t);
      let pts;
      const clear = ca === cb && !rows.slice(ra + 1, rb).some(r => r.cells[ca] !== undefined);
      if (clear) pts = [[a.x, a.bot], [b.x, b.top - 3]];
      else {
        const y1 = bot[ra] + 7, y2 = top[rb] - 11;
        if (rb === ra + 1) pts = [[a.x, a.bot], [a.x, y2], [b.x, y2], [b.x, b.top - 3]];
        else {
          const R = rail(ca + 1, p, y1, y2), Lf = rail(ca, p, y1, y2);
          const x = (cb > ca || (cb === ca && R.s <= Lf.s) ? R : Lf).take();
          pts = [[a.x, a.bot], [a.x, y1], [x, y1], [x, y2], [b.x, y2], [b.x, b.top - 3]];
        }
      }
      out += `<g data-e="${p},${t}"${either ? ' class="either"' : ''}><path d="${path(pts)}"/><circle cx="${pts[0][0]}" cy="${pts[0][1]}" r="2.4"/><circle cx="${b.x}" cy="${b.top - 3}" r="2.4"/></g>`;
    }
    const svg = $('.wires');
    svg.setAttribute('viewBox', `0 0 ${base.width} ${base.height}`); svg.style.height = base.height + 'px';
    svg.innerHTML = out;
    mark();
  }

  /* states */
  const ready = k => T.nodes[k].pre.every(a => a.some(p => picks.has(p)));
  function family(k) { // everything the selected feat can build on, and what follows directly
    const up = new Set([k]), walk = x => T.nodes[x].pre.flat().forEach(p => { if (!up.has(p)) { up.add(p); walk(p); } });
    walk(k); return up;
  }
  function mark() {
    const up = sel >= 0 ? family(sel) : null;
    for (const b of box.querySelectorAll('.node')) {
      const k = +b.dataset.k, on = picks.has(k);
      b.classList.toggle('on', on); b.classList.toggle('shut', !on && !ready(k)); b.classList.toggle('sel', k === sel);
      b.classList.toggle('far', !!up && !up.has(k) && !kids[sel].includes(k));
      b.setAttribute('aria-label', `${T.nodes[k].name}, level ${T.nodes[k].lvl}${on ? ', in your route' : ready(k) ? '' : ', needs other feats first'}`);
    }
    for (const g of el.querySelectorAll('.wires g')) {
      const [p, t] = g.dataset.e.split(',').map(Number);
      g.classList.toggle('on', picks.has(p) && picks.has(t));
      g.classList.toggle('hot', !!up && ((up.has(p) && up.has(t)) || p === sel));
      g.classList.toggle('dim', !!up && !((up.has(p) && up.has(t)) || p === sel));
    }
    for (const b of el.querySelectorAll('[data-group]')) b.setAttribute('aria-pressed', b.dataset.group === group);
    $('.dock').innerHTML = `<button class="count" data-do="route"><strong>${picks.size} of ${T.slots.length} feats</strong><span>${opened && view === 'route' && !wide.matches ? 'Close' : 'Your route'}</span></button>
      <ol>${[...T.slots].map(s => { const k = plan().get(s); return `<li>${k === undefined ? `<span>${s}</span>` : `<button data-go="${k}" aria-label="Level ${s}: ${esc(T.nodes[k].name)}">${s}</button>`}</li>`; }).join('')}</ol>`;
    el.classList.toggle('opened', opened);
  }
  const plan = () => schedule(T, picks) || new Map();

  /* the panel: either one feat or the whole route */
  function info() {
    const n = T.nodes[sel];
    if (view === 'feat' && n) {
      const chip = k => `<button class="chip${picks.has(k) ? ' on' : ''}" data-go="${k}">${esc(T.nodes[k].name)}</button>`;
      const on = picks.has(sel), add = on ? null : missing(T, sel, picks), extra = add ? [...add].sort((a, b) => T.nodes[a].lvl - T.nodes[b].lvl) : [];
      const foreign = n.group && group && n.group !== group;
      const fits = on || (!foreign && schedule(T, new Set([...picks, ...extra, sel])));
      const why = picks.size + extra.length + 1 > T.slots.length ? `That would be more than ${T.slots.length} feats. Remove one first.` : `There is no free slot at ${lvl(n.lvl)} level or later. Remove a later feat first.`;
      const s = [...plan()].find(([, k]) => k === sel)?.[0];
      $('.info').innerHTML = `<button class="shutit" data-do="close" aria-label="Close">×</button>
        <div class="deal">${on ? `<button class="btn quiet" data-do="drop">Remove</button><p>In your route, taken at ${lvl(s)} level.</p>`
          : fits ? `<button class="btn" data-do="take">${extra.length ? `Take all ${extra.length + 1}` : 'Take this feat'}</button>${extra.length ? `<p>Adds ${extra.map(k => esc(T.nodes[k].name)).join(', ')} first.</p>` : ''}` : `<p>${why}</p>`}</div>
        ${n.pre.length ? `<div class="kin"><span>Needs</span>${n.pre.map(a => a.map(chip).join('<i>or</i>')).join('<i>and</i>')}</div>` : ''}
        ${kids[sel].length ? `<div class="kin"><span>Leads to</span>${kids[sel].map(chip).join('')}</div>` : ''}
        ${n.block ? render(n.block.md.join('\n'), h) : `<article class="stat"><header><h4>${esc(n.name)}</h4><span>Feat ${n.lvl}</span></header><p>${esc(n.sum)}</p></article>`}`;
    } else {
      const p = plan();
      $('.info').innerHTML = `<button class="shutit" data-do="close" aria-label="Close">×</button><h4>${shared ? 'A shared route' : 'Your route'}</h4>
        ${shared ? `<p>You opened someone's link. Your own route is untouched.</p><p class="deeds"><button class="btn" data-do="keep">Use as mine</button><button class="btn quiet" data-do="back">Back to mine</button></p>` : ''}
        ${picks.size ? `<ol class="time">${T.slots.map(s => `<li${p.has(s) ? '' : ' class="none"'}><small>Level ${s}</small>${p.has(s) ? `<button data-go="${p.get(s)}">${esc(T.nodes[p.get(s)].name)}</button>` : '<span>Free</span>'}</li>`).join('')}</ol>
          <p class="deeds"><button class="btn quiet" data-do="share">Share link</button><button class="btn quiet" data-do="copy">Copy as text</button><button class="btn quiet" data-do="clear">Clear</button></p>${tools.sim ? `<p><a href="${tools.sim}">See each level in the simulator</a></p>` : ''}`
          : `<p>Tap a feat to read it and see what it needs. Take it, and it lands in your route at the earliest level you can have it.</p><p>If a feat needs others first, you can take the whole path to it at once. Your route is saved on this device.</p>`}`;
    }
  }
  function select(k, focus) {
    sel = k; view = 'feat'; opened = true;
    if (T.nodes[k].group && group && T.nodes[k].group !== group) { group = ''; arrange(); }
    mark(); info(); $('.info').scrollTop = 0;
    const b = box.querySelector(`[data-k="${k}"]`);
    if (focus && b) b.scrollIntoView({ block: wide.matches ? 'nearest' : 'center', behavior: 'smooth' });
    else if (b && !wide.matches && b.getBoundingClientRect().bottom > innerHeight * .42) b.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
  function change() { save(); mark(); info(); }
  const text = () => `${h.title}${T.tree && h.trees.length > 1 ? ', ' + h.sections[i][1].replace(/ domain tree$/, '') : ''}\n` + [...plan()].map(([s, k]) => `${s}: ${T.nodes[k].name}`).join('\n');
  const url = () => `${location.href.split('#')[0]}#/${h.id}/read/${h.sections[i][0]}/~${[...plan().values()].map(k => T.nodes[k].key).join('.')}`;
  const copy = async (t, ok) => { try { await navigator.clipboard.writeText(t); toast(ok); } catch { toast('Copying was blocked by the browser.'); } };
  const acts = {
    take() {
      const g = T.nodes[sel].group;
      missing(T, sel, picks).forEach(k => picks.add(k)); picks.add(sel);
      if (g && !group) { group = g; arrange(); }
      change();
    },
    drop() {
      picks.delete(sel); const lost = [];
      for (let again = true; again;) { again = false; for (const k of picks) if (!ready(k)) { picks.delete(k); lost.push(T.nodes[k].name); again = true; } }
      if (lost.length) toast(`Also removed: ${lost.join(', ')}`);
      change();
    },
    route() { if (!wide.matches && opened && view === 'route') return acts.close(); view = 'route'; sel = -1; opened = true; mark(); info(); },
    close() { opened = false; sel = -1; view = 'route'; mark(); info(); },
    clear() { const old = new Set(picks); picks.clear(); change(); toast('Route cleared.'); acts.undo = () => { picks = old; change(); }; },
    keep() { shared = false; change(); toast('Saved as your route.'); history.replaceState(null, '', url().split('/~')[0]); },
    back() { picks = new Set(own); shared = false; group = saved.group || ''; arrange(); info(); history.replaceState(null, '', url().split('/~')[0]); },
    async share() { if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ title: `${h.title} route`, url: url() }); } catch {} } else copy(url(), 'Link copied.'); },
    copy() { copy(text(), 'Route copied.'); },
  };
  el.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.k) return +t.dataset.k === sel && opened ? acts.close() : select(+t.dataset.k);
    if (t.dataset.go) return select(+t.dataset.go, true);
    if (t.dataset.do) return acts[t.dataset.do]();
    if (t.dataset.group !== undefined) {
      group = t.dataset.group;
      const lost = group ? [...picks].filter(k => T.nodes[k].group && T.nodes[k].group !== group) : [];
      lost.forEach(k => picks.delete(k));
      if (lost.length) toast(`Removed from your route: ${lost.map(k => T.nodes[k].name).join(', ')}`);
      if (sel >= 0) acts.close();
      save(); arrange(); info();
    }
  });
  el.addEventListener('keydown', e => { if (e.key === 'Escape' && opened) { const k = sel; acts.close(); box.querySelector(`[data-k="${k}"]`)?.focus(); } });
  let w = 0;
  new ResizeObserver(() => { if (!el.isConnected) return; if (field.clientWidth !== w) { w = field.clientWidth; arrange(); info(); } else draw(); }).observe(field);
  arrange(); info();
  document.fonts?.ready.then(draw);
  if (shared) { opened = true; mark(); }
  const cur = $('.trees [aria-current]'); if (cur) cur.parentNode.scrollLeft = cur.offsetLeft - cur.parentNode.clientWidth / 2 + cur.offsetWidth / 2;
}
