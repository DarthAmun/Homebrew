import { marked } from './marked.js';
import { readTree, mount, savedRoute } from './planner.js';
import { canSimulate, mountSim } from './sim.js';

const $ = (s, el = document) => el.querySelector(s);
const main = $('#main');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const LIBRARY = 'homebrew-library';
const hasCache = 'caches' in window;
let catalog, index, filter = 'All';
const docs = new Map();

const fileUrl = (h, f) => `library/${h.id}/${f.name}?v=${f.hash}`;
const docUrl = h => `library/${h.id}/doc.md?v=${h.doc}`;
const artUrl = h => `library/${h.id}/art.webp?v=${h.art}`;
const imgUrl = (h, x) => `library/${h.id}/${x.name}?v=${x.hash}`;
const size = n => n > 1e6 ? (n / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1e3)) + ' KB';
const day = d => new Date(d + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const byId = id => catalog.homebrews.find(h => h.id === id);

function toast(t) {
  const el = $('#toast');
  el.textContent = t; el.classList.add('on');
  clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 3200);
}

function paint(h) {
  const r = document.documentElement.style;
  r.setProperty('--ground', h.ground); r.setProperty('--accent', h.accent);
  tint();
}

/* ---------- light and dark ---------- */
const root = document.documentElement;
const system = matchMedia('(prefers-color-scheme: dark)');
const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : system.matches;
function tint() { // browser bar colour, and the button that offers the other theme
  const g = getComputedStyle(root).getPropertyValue('--ground');
  $('meta[name=theme-color]').content = isDark() || document.body.className === 'read' ? root.style.getPropertyValue('--ground') || g : '#f1f1f6';
  $('#theme').setAttribute('aria-label', isDark() ? 'Switch to light mode' : 'Switch to dark mode');
  $('#theme svg').innerHTML = isDark() ? '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>' : '<path d="M19.5 14.2A8 8 0 0 1 9.8 4.5a8 8 0 1 0 9.7 9.7z"/>';
}
$('#theme').onclick = () => {
  const t = isDark() ? 'light' : 'dark';
  if ((t === 'dark') === system.matches) { delete root.dataset.theme; } else root.dataset.theme = t; // back to following the device
  try { root.dataset.theme ? localStorage.setItem('theme', t) : localStorage.removeItem('theme'); } catch {}
  tint();
};
system.addEventListener('change', tint);

/* ---------- status ---------- */
const STATUS = {
  draft: ['Draft', 'Still being written. Rules can be missing or change completely.', ''],
  playtest: ['Playtest', 'Complete enough to play. Numbers and wording can still change.', '<path class="full" d="M1 9h10v3.4L6 17l-5-4.6z"/>'],
  final: ['Final', 'Finished. Only errors get fixed.', '<path class="full" d="M6 1l5 4.6v6.8L6 17l-5-4.6V5.6z"/>'],
  retired: ['Retired', 'Kept for reading, no longer updated.', '<path d="M1 15 11 3"/>'],
};
const status = h => {
  const [name, , fill] = STATUS[h.status] || STATUS.playtest;
  return `<span class="status"><svg viewBox="0 0 12 18" aria-hidden="true"><path d="M6 1l5 4.6v6.8L6 17l-5-4.6V5.6z"/>${fill}</svg>${name}</span>`;
};

/* ---------- line and dot art ---------- */
const mirror = g => g + `<g transform="matrix(-1 0 0 1 680 0)">${g}</g>`;
const dots = l => l.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('');
const line = d => `<path pathLength="1" d="${d}"/>`;
const ORNAMENT = `<svg class="orn" viewBox="0 0 680 1000" aria-hidden="true">${line('M340 -58 732 172V828L340 1058 -52 828V172Z')}${dots([[340, -58, 11], [340, 1058, 11]])}${mirror(
  line('M732 500H790') + line('M850 500H960') + line('M820 455 850 500 820 545 790 500Z') + line('M732 172 800 132H905') + line('M732 828 800 868H905') + line('M770 230V400') + line('M770 600V770') +
  dots([[732, 172, 10], [732, 828, 10], [732, 500, 7], [820, 500, 8], [985, 500, 8], [1015, 500, 6], [1040, 500, 4], [925, 132, 7], [950, 132, 5], [925, 868, 7], [950, 868, 5], [770, 210, 6], [770, 420, 6], [770, 580, 6], [770, 790, 6], [536, 57, 6], [536, 943, 6]]))}</svg>`;
const RULE = `<svg class="rule" viewBox="0 0 400 30" aria-hidden="true"><path class="gemlet" d="M200 3l9 7v10l-9 7-9-7V10z"/><path d="M200 -4l16 11v16l-16 11-16-11V7zM232 15H345M168 15H55"/>${dots([[224, 15, 2.6], [176, 15, 2.6], [288, 15, 2.6], [112, 15, 2.6], [355, 15, 2.8], [45, 15, 2.8], [366, 15, 2], [34, 15, 2], [375, 15, 1.4], [25, 15, 1.4]])}</svg>`;

/* ---------- landing ---------- */
const KINDS = [['Classes', ['Class', 'Subclass', 'Archetype']], ['Items and rules', ['Items', 'Rules', 'Spells', 'Ancestry']], ['For the game master', ['Bestiary', 'Adventure', 'Setting']]];
const wide = matchMedia('(min-width: 60rem)');
wide.addEventListener('change', () => { if (document.body.className !== 'read') route(); });

function honeycomb(cells, max = 5) {
  const per = wide.matches ? Math.max(3, Math.min(max, Math.ceil((cells.length + 1) / 2))) : 3;
  const rows = [];
  for (let i = 0; i < cells.length;) { const n = rows.length % 2 ? per - 1 : per; rows.push(cells.slice(i, i + n)); i += n; }
  const odd = rows[0].length % 2;
  // every second row sits half a cell to the side; a short last row may need a nudge to land on the lattice
  return `<div class="comb"${odd ? '' : ' style="--at:calc(50% + var(--c) / 2)"'}>${rows.map((r, i) => `<div class="row${(r.length + i) % 2 === odd ? '' : ' half'}">${r.join('')}</div>`).join('')}</div>`;
}
const longest = t => Math.max(...t.split(' ').map(w => w.length));
const comb = list => honeycomb(list.map(h => `<a class="cell${h.title.includes(' ') && !wide.matches ? ' two' : ''}" href="#/${h.id}" style="--g:${h.ground};--a:${h.accent};--len:${longest(h.title)}"><span>${h.emblem.replace('<svg', '<svg class="emblem"')}<b>${esc(h.title)}</b>${status(h)}</span></a>`));

/* ---------- featured parts: domains, paths, rites ... with their own art ---------- */
// where to crop so that the focus point (percent of the picture) lands in the middle of the gem
function crop(x, f) {
  const [fx = 50, fy = x.h > x.w ? 14 : 35] = f.focus || [], r = 0.97 * x.w / x.h, clamp = v => Math.round(Math.min(1, Math.max(0, v)) * 100);
  return r > 1 ? `${clamp((fx / 100 * r - 0.5) / (r - 1))}% 50%` : `50% ${clamp((fy / 100 / r - 0.42) / (1 / r - 1))}%`;
}
function facets(h) {
  if (!h.features?.length) return '';
  return `<section class="facets"><h2>${esc(h.featureTitle || 'Inside')}</h2>${RULE}${honeycomb(h.features.map(f => {
    const x = (h.images || []).find(x => x.at === f.at);
    return `<a class="cell pic${x?.cut === false ? ' full' : ''}" href="#/${h.id}/read/${h.sections[f.section][0]}${f.anchor ? '/' + f.anchor : ''}" style="--g:var(--ground);--a:var(--accent);--len:${longest(f.label)}"><span>${x ? `<img src="${imgUrl(h, x)}" alt="" loading="lazy" style="object-position:${crop(x, f)}">` : ''}<b>${esc(f.label)}</b></span></a>`;
  }), 6)}</section>`;
}
// chapters that belong together ("Water domain", "Water spell list", ...) share one entry
function chapters(h) {
  const names = (h.features || []).map(f => f.label), out = [], sets = new Map();
  h.sections.forEach((s, i) => {
    const bare = s[1].replace(/^Appendix: /, '');
    const n = names.find(n => bare.startsWith(n + ' '));
    const item = { slug: s[0], title: s[1], i };
    if (!n) return out.push(item);
    item.part = bare.slice(n.length + 1).replace(/^./, c => c.toUpperCase());
    if (sets.has(n)) return sets.get(n).items.push(item);
    const set = { name: n, items: [item] }; sets.set(n, set); out.push(set);
  });
  return out.map(x => x.items?.length === 1 ? x.items[0] : x);
}
const FILE = { // small line drawings for the download plates
  pdf: '<path d="M110 50H240L300 110V350H110ZM240 50V110H300M150 170H260M150 215H260M150 260H220"/>',
  pathbuilder: '<path d="M200 50 330 125V275L200 350 70 275V125ZM200 50V350M70 125 330 275M330 125 70 275"/><circle class="s" cx="200" cy="200" r="22"/>',
  startome: '<path d="M200 330Q140 295 60 305V105Q140 95 200 130Q260 95 340 105V305Q260 295 200 330V130"/><path class="s" d="M200 160 212 200 252 212 212 224 200 264 188 224 148 212 188 200Z"/>',
  other: '<path d="M200 60V250M130 190 200 260 270 190M90 330H310"/>',
};
const HOW = { pdf: 'To read or print', pathbuilder: 'Import as a custom pack', startome: 'Import as homebrew', other: 'Download' };

function landing() {
  document.title = "DarthAmun's Homebrew";
  document.body.className = 'home-page';
  paint({ ground: '#2b2f63', accent: '#f6dc92' });
  const all = catalog.homebrews;
  const systems = [...new Set(all.map(h => h.system))].sort();
  const known = KINDS.flatMap(k => k[1]);
  const kinds = sys => [...KINDS, ['More', null]].map(([name, types]) => {
    const l = all.filter(h => h.system === sys && (types ? types.includes(h.type) : !known.includes(h.type))).sort((a, b) => a.title.localeCompare(b.title));
    return l.length ? `<section class="kind"><h2>${name}</h2>${comb(l)}</section>` : '';
  }).join('');
  const used = Object.keys(STATUS).filter(k => k !== 'retired' || all.some(h => h.status === k));
  main.innerHTML = `
  <div class="land">
    <div class="hello"><h1>DarthAmun's Homebrew</h1><p>Classes, creatures and rules for ${systems.length === 1 ? esc(systems[0]) : 'your table'}. Read them here, even offline, or take the files with you.</p>${RULE}</div>
    <div class="kinds">${systems.map(s => (systems.length > 1 ? `<h2 class="sys">${esc(s)}</h2>` : '') + kinds(s)).join('')}</div>
    <div class="more">
      <section class="recent"><h2>Latest changes</h2><ul>${all.slice(0, 4).map(h => `<li><a href="#/${h.id}" style="--g:${h.ground};--a:${h.accent}"><span class="tile">${h.emblem}</span><strong>${esc(h.title)} ${esc(h.version)}</strong><span>${esc(h.history[0].text)}</span></a></li>`).join('')}</ul></section>
      <section class="legend"><h2>What the status means</h2><dl>${used.map(k => `<dt>${status({ status: k })}</dt><dd>${STATUS[k][1]}</dd>`).join('')}</dl></section>
      ${footer({ system: systems.join(' ') })}
    </div>
  </div>`;
}

/* ---------- showcase ---------- */
// the emblem always draws itself first; art fades in once the drawing is done and the picture has loaded
const figure = h => {
  const emblem = h.emblem.replace('<svg', '<svg class="emblem"');
  const art = h.art ? `<img class="art" src="${artUrl(h)}" alt="">` : '';
  return h.artKind === 'cutout' ? `<div class="gem"><div class="gem-in">${emblem}</div></div>${art}` : `<div class="gem"><div class="gem-in">${emblem}${art}</div></div>`;
};
async function reveal() {
  const img = $('.figure .art');
  if (!img) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  try { await Promise.all([img.decode(), new Promise(r => setTimeout(r, still ? 0 : 1150))]); }
  catch { return; } // the picture is missing: the emblem stays
  img.closest('.figure').classList.add('ready');
}

function groups() {
  const systems = [...new Set(catalog.homebrews.map(h => h.system))];
  const types = [...new Set(catalog.homebrews.map(h => h.type))];
  if (systems.length > 1) return { key: 'system', names: ['All', ...systems] };
  if (types.length > 1 && catalog.homebrews.length > 8) return { key: 'type', names: ['All', ...types] };
  return null;
}

function lastTree(h) { // the tree this player looked at last, or the first one
  const slugs = h.trees.map(t => h.sections[t[0]][0]);
  let s; try { s = localStorage.getItem(`tree:${h.id}`); } catch {}
  return slugs.includes(s) ? s : slugs[0];
}

function showcase(h) {
  paint(h);
  document.title = `${h.title} – DarthAmun's Homebrew`;
  document.body.className = 'show';
  tint();
  const g = groups();
  const list = catalog.homebrews.filter(x => !g || filter === 'All' || x[g.key] === filter || x === h);
  const facts = Object.entries(h.facts || {});
  const link = s => `<li><a href="#/${h.id}/read/${s.slug}">${esc(s.title)}</a></li>`;
  const entry = v => `<li><strong>Version ${esc(v.version)}</strong><small>${day(v.date)}</small><p>${esc(v.text)}</p></li>`;
  const now = h.history[0];
  main.innerHTML = `
  <section class="stage${h.artKind === 'scene' ? ' scene' : ''}" aria-label="${esc(h.title)}">
    <div class="figure">${ORNAMENT}${figure(h)}</div>
    <div class="pitch">
      <h1 style="--len:${Math.max(...h.title.split(' ').map(w => w.length))}">${esc(h.title)}</h1>
      <p class="tagline">${esc(h.tagline)}</p>
      ${status(h)}
      <p class="summary">${esc(h.summary)}</p>
      ${facts.length ? `<dl class="facts">${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
      <div class="acts">
        <a class="btn" href="#/${h.id}/read/${h.sections[0][0]}">Read it</a>
        ${h.trees?.length ? `<a class="btn quiet" href="#/${h.id}/read/${lastTree(h)}">Plan feats</a>` : ''}
        ${canSimulate(h) ? `<a class="btn quiet" href="#/${h.id}/sim">Simulator</a>` : ''}
        ${h.files.length ? `<a class="btn quiet" href="#downloads" data-jump="downloads">Downloads</a>` : ''}
      </div>
    </div>
    <nav class="roster" aria-label="Choose a homebrew">
      ${g ? `<div class="filters">${g.names.map(n => `<button data-filter="${esc(n)}" aria-pressed="${n === filter}">${esc(n)}</button>`).join('')}</div>` : ''}
      <ul><li class="all"><a href="#/"><span class="tile"><svg viewBox="0 0 400 400" aria-hidden="true"><path d="M200 60 270 100V180L200 220 130 180V100ZM130 180 200 220V300L130 340 60 300V220ZM270 180 340 220V300L270 340 200 300V220Z"/></svg></span><span class="name">All</span></a></li>${list.map(x => `<li><a data-h href="#/${x.id}" style="--g:${x.ground};--a:${x.accent}" ${x === h ? 'aria-current="page"' : ''}>
        <span class="tile">${x.emblem}</span><span class="name">${esc(x.title)}</span></a></li>`).join('')}</ul>
    </nav>
  </section>
  ${facets(h)}
  <div class="more">
    <section class="news">
      <h2>Versions</h2>
      <p class="when">${esc(h.system)} ${esc(h.type.toLowerCase())}, updated ${day(h.updated)}</p>
      <ol class="time">${[now].map(entry).join('')}</ol>
      ${h.history.length > 1 ? `<details><summary>Earlier versions</summary><ol class="time">${h.history.slice(1).map(entry).join('')}</ol></details>` : ''}
      <p class="state">${status(h)} ${(STATUS[h.status] || STATUS.playtest)[1]}</p>
    </section>
    <section class="files" id="downloads">
      <h2>Downloads</h2>
      ${h.files.length ? `<ul>${h.files.map(f => `<li><a class="file" href="${fileUrl(h, f)}" download="${esc(f.name)}"><svg viewBox="0 0 400 400" aria-hidden="true">${FILE[f.kind] || FILE.other}</svg>
          <span><strong>${esc(f.label)}</strong><small>${HOW[f.kind] || HOW.other}. ${size(f.size)}${f.version !== h.version ? `, still version ${esc(f.version)}` : ''}</small></span></a></li>`).join('')}</ul>
        <button class="btn quiet" id="keep" hidden>Keep these files offline</button>`
      : `<p>No files for this one yet. You can read all of it here, and the text already works offline.</p>`}
    </section>
    <section class="chapters">
      <h2>Chapters</h2>
      <ul>${chapters(h).filter(x => !x.items).map(link).join('')}</ul>
      ${chapters(h).some(x => x.items) ? `<div class="sets">${chapters(h).filter(x => x.items).map(x => `<div><h3>${esc(x.name)}</h3><p>${x.items.map(p => `<a href="#/${h.id}/read/${p.slug}">${esc(p.part)}</a>`).join('')}</p></div>`).join('')}</div>` : ''}
    </section>
    ${footer(h)}
  </div>`;
  const cur = $('.roster [aria-current]');
  const ul = $('.roster ul');
  ul.scrollLeft = cur.offsetLeft - ul.clientWidth / 2 + cur.offsetWidth / 2;
  keepButton(h);
  reveal();
}

function footer(h) {
  const paizo = /pathfinder|starfinder/i.test(h.system);
  return `<footer><p>Homebrew by DarthAmun. Unofficial, free, and made for the table.</p>${paizo ? `<p>This site uses trademarks and/or copyrights owned by Paizo Inc., used under Paizo's Community Use Policy (<a href="https://paizo.com/licenses/communityuse">paizo.com/licenses/communityuse</a>). We are expressly prohibited from charging you to use or access this content. This site is not published, endorsed, or specifically approved by Paizo. For more information about Paizo Inc. and Paizo products, visit <a href="https://paizo.com">paizo.com</a>.</p>` : ''}</footer>`;
}

async function keepButton(h) {
  const b = $('#keep');
  if (!b || !hasCache) return;
  const c = await caches.open(LIBRARY);
  const urls = h.files.map(f => fileUrl(h, f));
  const kept = (await Promise.all(urls.map(u => c.match(u)))).every(Boolean);
  b.hidden = false;
  if (kept) { b.textContent = 'Files are saved offline'; b.disabled = true; return; }
  b.onclick = async () => {
    b.disabled = true; b.textContent = 'Saving…';
    try { await c.addAll(urls); b.textContent = 'Files are saved offline'; }
    catch { b.disabled = false; b.textContent = 'Keep these files offline'; toast('Saving failed. Check your connection and try again.'); }
  };
}

/* ---------- reader ---------- */
const STAT = /^\*\*(.+?)\*\* · ([^·]+?) · (.+)$/;
const ICON = {
  '1 action': ['1', 'One action'], '2 actions': ['2', 'Two actions'], '3 actions': ['3', 'Three actions'],
  'reaction': ['R', 'Reaction'], 'free action': ['F', 'Free action'],
};
function glyph(kind) {
  const [k, label] = ICON[kind];
  const d = (x, o) => `<path d="M${x} 8 ${x + 7} 1l7 7-7 7z"${o ? ' class="open"' : ''}/>`;
  const n = +k || 1;
  const body = k === 'R' ? '<path class="open" d="M14 9a5.5 5.5 0 1 1-2-4.6"/><path d="M15 1v6H9z"/>' : k === 'F' ? d(1, true) : Array.from({ length: n }, (_, i) => d(1 + i * 9)).join('');
  return `<svg class="act" viewBox="0 0 ${k === 'R' || k === 'F' ? 16 : 7 + n * 9} 16" role="img" aria-label="${label}">${body}</svg>`;
}
const key = s => s.toLowerCase().replace(/'/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function render(md, h) {
  const out = []; let plain = [], stat = null;
  const heads = new Set([...md.matchAll(/^### (.+)$/gm)].map(m => m[1].trim()));
  const html = lines => marked.parse(lines.join('\n')).replace(/<table>/g, '<div class="scroll" tabindex="0"><table>').replace(/<\/table>/g, '</table></div>');
  const flush = () => {
    if (stat) {
      let act = '';
      const body = stat.body.join('\n').replace(/\*\*Actions?\*\* ([^;\n]+)(; )?/, (m, a) => {
        if (!ICON[a.trim().toLowerCase()]) return m;
        act = glyph(a.trim().toLowerCase()); return '';
      }).replace(/; *(?=\n|$)/, '');
      // a ### heading with the same name already shows the picture
      const pic = !heads.has(stat.name) && (h.images || []).find(x => x.at === stat.name);
      const own = (h.images || []).find(x => x.at === `${stat.name} · ${stat.label}`);
      const tok = own && own.w <= 1.3 * own.h;
      const art = !own ? '' : tok ? `<img class="token" src="${imgUrl(h, own)}" width="${own.w}" height="${own.h}" alt="" loading="lazy">` : plate(h, own);
      out.push(`${pic ? plate(h, pic) : ''}<article class="stat${tok ? ' with-token' : ''}" id="s-${key(stat.name)}"><header><h4>${esc(stat.name)} ${act}</h4><span>${esc(stat.label)}</span></header>
        <ul class="traits">${stat.traits.split(',').map(t => `<li>${esc(t.trim())}</li>`).join('')}</ul>${art}${html(body.split('\n'))}</article>`);
      stat = null;
    }
    if (plain.length) { out.push(html(plain)); plain = []; }
  };
  for (const l of md.split('\n')) {
    const m = l.match(STAT);
    if (m) { flush(); stat = { name: m[1], label: m[2], traits: m[3], body: [] }; }
    else if (l.startsWith('#')) { flush(); plain.push(l); }
    else (stat ? stat.body : plain).push(l);
  }
  flush();
  return out.join('').replace(/<h3>(.*?)<\/h3>/g, (m, t) => {
    const plain = new DOMParser().parseFromString(t, 'text/html').body.textContent;
    const x = (h.images || []).find(x => x.at === plain);
    const head = `<h3 id="s-${key(plain)}"><span>${t}</span></h3>`;
    return x ? head + plate(h, x) : head;
  });
}

// cutouts stand free; full pictures and diagrams get a frame and open in full size
const plate = (h, x) => {
  const img = `<img class="plate" src="${imgUrl(h, x)}" width="${x.w}" height="${x.h}" alt="" loading="lazy">`;
  return x.cut === false ? `<a class="frame" href="${imgUrl(h, x)}" target="_blank" rel="noopener" aria-label="Open the picture in full size">${img}</a>` : img;
};

async function getDoc(h) {
  if (!docs.has(h.id)) {
    const r = await fetch(docUrl(h));
    if (!r.ok) throw new Error(r.status);
    docs.set(h.id, ('\n' + await r.text()).split(/\n## .+\n/).slice(1));
  }
  return docs.get(h.id);
}

async function reader(h, slug, find) {
  paint(h);
  let i = h.sections.findIndex(s => s[0] === slug);
  if (i < 0) i = 0;
  const title = h.sections[i][1];
  document.title = `${title} – ${h.title}`;
  const hero = (h.images || []).find(x => x.at === title);
  let parts;
  try { parts = await getDoc(h); }
  catch {
    main.innerHTML = `<div class="sheet"><header class="opening"><h1>Not on this device yet</h1>${RULE}</header><p>This chapter hasn't been saved for offline reading.</p><p>Connect once and open the site. After that, every chapter works offline.</p><p><a href="#/${h.id}">Back to ${esc(h.title)}</a></p></div>`;
    document.body.className = 'read'; return;
  }
  document.body.className = 'read';
  // a chapter with a feat tree or feat list shows the planner in place of its table
  const T = (h.trees || []).some(t => t[0] === i) ? readTree(h, i, parts) : null;
  const body = !T ? render(parts[i], h) : `${render(T.before, h)}<section class="planner"></section>${T.table ? `<details class="astable"><summary>Show as a table</summary>${render(T.table, h)}</details>` : ''}${render(T.after, h)}`;
  const route = find?.startsWith('~') ? find.slice(1) : '';
  if (route) find = '';
  const step = (s, dir) => s ? `<a class="${dir}" href="#/${h.id}/read/${s[0]}"><span>${dir === 'prev' ? 'Previous' : 'Next'}</span>${esc(s[1])}</a>` : '<span></span>';
  const item = (s, t) => `<li><a href="#/${h.id}/read/${s.slug}" ${s.i === i ? 'aria-current="page"' : ''}>${esc(t)}</a></li>`;
  const toc = chapters(h).map(x => x.items ? `<li class="set"><details ${x.items.some(p => p.i === i) ? 'open' : ''}><summary>${esc(x.name)}</summary><ol>${x.items.map(p => item(p, p.part)).join('')}</ol></details></li>` : item(x, x.title)).join('');
  main.innerHTML = `
  <div class="reader">
    <aside class="toc">
      <a class="back" href="#/${h.id}"><span class="tile">${h.emblem}</span><span>${esc(h.title)}</span></a>
      <details class="list" ${wide.matches ? 'open' : ''}><summary>Chapters</summary><ol>${toc}</ol></details>
    </aside>
    <div class="sheet">
      <header class="opening">${hero && hero.cut !== false ? `<img src="${imgUrl(h, hero)}" width="${hero.w}" height="${hero.h}" alt="">` : ''}<h1>${esc(title)}</h1>${RULE}</header>
      ${hero && hero.cut === false ? plate(h, hero) : ''}${body}
      <nav class="steps" aria-label="Chapters">${step(h.sections[i - 1], 'prev')}${step(h.sections[i + 1], 'next')}</nav>
    </div>
  </div>`;
  const on = $('.toc [aria-current]'), box = $('.toc .list');
  if (on && box) box.scrollTop = on.offsetTop - 120;
  if (T) mount($('.planner'), T, h, i, { esc, glyph, render, toast, ICON, sim: canSimulate(h) ? `#/${h.id}/sim${h.trees.length > 1 ? '/' + h.trees.find(t => t[0] === i)[1].toLowerCase() : ''}` : '' }, route);
  const target = find && document.getElementById('s-' + find);
  if (target) { target.scrollIntoView({ block: 'start' }); target.classList.add('found'); }
  else scrollTo(0, 0);
}

/* ---------- simulator ---------- */
async function simulator(h, group) {
  if (!canSimulate(h)) { location.hash = `#/${h.id}`; return; }
  paint(h); document.title = `Simulator – ${h.title}`;
  let parts;
  const open = `<header class="opening"><h1>Simulator</h1><p>${esc(h.title)}, level by level</p>${RULE}</header>`;
  try { parts = await getDoc(h); }
  catch { main.innerHTML = `<div class="sheet">${open}<p>The simulator needs the text of this class. Connect once and open the site, after that it works offline.</p></div>`; document.body.className = 'read'; tint(); return; }
  if (group) { // the planner links to one domain
    const label = (h.trees || []).find(t => t[1].toLowerCase() === group)?.[1];
    if (label) try { const k = `sim:${h.id}`, s = JSON.parse(localStorage.getItem(k) || '{}'); if (s.group !== label) { delete s.turns; s.group = label; s.kind = ''; } localStorage.setItem(k, JSON.stringify(s)); } catch {}
  }
  document.body.className = 'read'; tint();
  main.innerHTML = `<div class="simpage"><div class="toc"><a class="back" href="#/${h.id}"><span class="tile">${h.emblem}</span><span>${esc(h.title)}</span></a></div><div class="sheet">${open}<div class="sim"></div></div></div>`;
  mountSim($('.sim'), h, parts, { esc, glyph: k => glyph(k === '1 actions' ? '1 action' : k), planOf(g) {
    const t = (h.trees.length > 1 && h.trees.find(t => t[1] === g)) || h.trees[0];
    return { items: savedRoute(h, t[0], parts), href: `#/${h.id}/read/${h.sections[t[0]][0]}` };
  } });
  scrollTo(0, 0);
}

/* ---------- search ---------- */
const dlg = $('#search');
async function openSearch() {
  dlg.showModal(); $('#q').focus(); $('#q').select();
  if (!index) {
    try { index = await (await fetch(`library/index.json?v=${catalog.index}`)).json(); }
    catch { index = []; toast('Search needs one visit online first.'); }
  }
  hits();
}
function hits() {
  const q = $('#q').value.trim().toLowerCase(), el = $('#hits');
  if (q.length < 2) {
    el.innerHTML = `<p>Type at least two letters, or jump to a homebrew.</p><div class="jump">${[...catalog.homebrews].sort((a, b) => a.title.localeCompare(b.title)).map(h => `<a href="#/${h.id}" style="--g:${h.ground};--a:${h.accent}"><span class="tile">${h.emblem}</span><span class="name">${esc(h.title)}</span></a>`).join('')}</div>`;
    return;
  }
  const all = [];
  for (const h of catalog.homebrews) {
    if (h.title.toLowerCase().includes(q)) all.push([0, h, h.title, h.tagline, `#/${h.id}`]);
    for (const s of h.sections) if (s[1].toLowerCase().includes(q)) all.push([s[1].toLowerCase().startsWith(q) ? 1 : 3, h, s[1], 'Chapter', `#/${h.id}/read/${s[0]}`]);
  }
  for (const [id, sec, name, label] of index || []) {
    const at = name.toLowerCase().indexOf(q);
    if (at < 0) continue;
    const h = byId(id);
    if (h) all.push([at === 0 ? 1 : 2, h, name, label, `#/${id}/read/${h.sections[sec][0]}/${key(name)}`]);
  }
  all.sort((a, b) => a[0] - b[0] || a[2].localeCompare(b[2]));
  el.innerHTML = all.length ? all.slice(0, 60).map(([, h, n, l, u]) => `<a role="listitem" href="${u}" style="--g:${h.ground};--a:${h.accent}"><span class="tile">${h.emblem}</span><span><strong>${esc(n)}</strong><small>${esc(h.title)}, ${esc(l)}</small></span></a>`).join('')
    : `<p>Nothing is called “${esc(q)}”. Search looks at names, not at the full text.</p>`;
}
$('#find').onclick = openSearch;
$('#q').oninput = hits;
$('#hits').onclick = e => { if (e.target.closest('a')) dlg.close(); };
dlg.onclick = e => { if (e.target === dlg) dlg.close(); };
$('#q').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); if ($('#q').value.trim().length > 1) $('#hits a')?.click(); } };
addEventListener('keydown', e => { if (e.key === '/' && !dlg.open && !/input|textarea/i.test(e.target.tagName)) { e.preventDefault(); openSearch(); } });

/* ---------- routing ---------- */
function route() {
  if (!catalog.homebrews.length) { main.innerHTML = '<p class="loading">Nothing is published yet.</p>'; return; }
  const [, id, mode, sec, find] = location.hash.split('/');
  const h = byId(id);
  if (!h) { landing(); scrollTo(0, 0); return; }
  if (mode === 'read') return reader(h, sec, find);
  if (mode === 'sim') return simulator(h, sec);
  const wasShow = document.body.className === 'show';
  showcase(h);
  if (!wasShow) scrollTo(0, 0);
}
main.addEventListener('click', e => {
  const j = e.target.closest('[data-jump]');
  if (j) { e.preventDefault(); document.getElementById(j.dataset.jump).scrollIntoView({ behavior: 'smooth' }); }
  const f = e.target.closest('[data-filter]');
  if (f) {
    filter = f.dataset.filter;
    const g = groups(), cur = byId(location.hash.split('/')[1]) || catalog.homebrews[0];
    if (filter !== 'All' && cur[g.key] !== filter) location.hash = '#/' + catalog.homebrews.find(x => x[g.key] === filter).id;
    else route();
  }
});
// arrow keys and swipes move through the roster
function move(d) {
  if (document.body.className !== 'show') return;
  const links = [...document.querySelectorAll('.roster a[data-h]')];
  const i = links.findIndex(a => a.hasAttribute('aria-current'));
  const next = links[(i + d + links.length) % links.length];
  if (next) location.hash = next.getAttribute('href');
}
addEventListener('keydown', e => {
  if (dlg.open || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === 'ArrowRight') move(1);
  if (e.key === 'ArrowLeft') move(-1);
});
let sx, sy;
main.addEventListener('touchstart', e => { const ok = e.target.closest('.stage') && !e.target.closest('.roster'); sx = ok ? e.touches[0].clientX : null; sy = e.touches[0].clientY; }, { passive: true });
main.addEventListener('touchend', e => {
  if (sx == null) return;
  const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
  if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) move(dx < 0 ? 1 : -1);
}, { passive: true });

/* ---------- offline library ---------- */
// keep every chapter, picture and the search index on the device; drop outdated copies
async function sync() {
  if (!hasCache) return;
  const c = await caches.open(LIBRARY);
  const abs = u => new URL(u, document.baseURI).href;
  const text = [`library/index.json?v=${catalog.index}`, ...catalog.homebrews.flatMap(h => [docUrl(h), ...(h.art ? [artUrl(h)] : []), ...(h.images || []).map(x => imgUrl(h, x))])].map(abs);
  const files = new Map(catalog.homebrews.flatMap(h => h.files.map(f => [abs(fileUrl(h, f)).split('?')[0], abs(fileUrl(h, f))])));
  const want = new Set([...text, ...files.values(), abs('library/catalog.json')]);
  // the first visit loads the catalog before the service worker is in charge, so store it here
  await c.put(abs('library/catalog.json'), new Response(JSON.stringify(catalog), { headers: { 'Content-Type': 'application/json' } }));
  const have = new Set((await c.keys()).map(r => r.url));
  for (const u of text) if (!have.has(u)) await c.add(u).catch(() => {});
  for (const u of have) if (!want.has(u)) {
    const newer = files.get(u.split('?')[0]);
    if (newer) { try { await c.add(newer); } catch { continue; } } // a saved download got a new version
    await c.delete(u);
  }
}

let prompt;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; $('#install').hidden = false; });
$('#install').onclick = async () => { await prompt.prompt(); $('#install').hidden = true; };

try {
  catalog = await (await fetch('library/catalog.json')).json();
  addEventListener('hashchange', route);
  route();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(sync, sync);
} catch (e) {
  console.error(e);
  main.innerHTML = '<p class="loading">The library could not load. Check your connection and reload the page.</p>';
}
