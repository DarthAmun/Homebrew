import { marked } from './marked.js';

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
  $('meta[name=theme-color]').content = h.ground;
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

function showcase(h) {
  paint(h);
  document.title = `${h.title} – DarthAmun's Homebrew`;
  document.body.className = 'show';
  const g = groups();
  const list = catalog.homebrews.filter(x => !g || filter === 'All' || x[g.key] === filter || x === h);
  const facts = Object.entries(h.facts || {});
  const rules = h.sections.filter(s => !s[1].startsWith('Appendix'));
  const apx = h.sections.filter(s => s[1].startsWith('Appendix'));
  const link = s => `<li><a href="#/${h.id}/read/${s[0]}">${esc(s[1].replace(/^Appendix: /, ''))}</a></li>`;
  const now = h.history[0];
  main.innerHTML = `
  <section class="stage${h.artKind === 'scene' ? ' scene' : ''}" aria-label="${esc(h.title)}">
    <div class="figure">${figure(h)}</div>
    <div class="pitch">
      <h1 style="--len:${Math.max(...h.title.split(' ').map(w => w.length))}">${esc(h.title)}</h1>
      <p class="tagline">${esc(h.tagline)}</p>
      <p class="summary">${esc(h.summary)}</p>
      ${facts.length ? `<dl class="facts">${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
      <div class="acts">
        <a class="btn" href="#/${h.id}/read/${h.sections[0][0]}">Read it</a>
        ${h.files.length ? `<a class="btn quiet" href="#downloads" data-jump="downloads">Downloads</a>` : ''}
      </div>
    </div>
    <nav class="roster" aria-label="Choose a homebrew">
      ${g ? `<div class="filters">${g.names.map(n => `<button data-filter="${esc(n)}" aria-pressed="${n === filter}">${esc(n)}</button>`).join('')}</div>` : ''}
      <ul>${list.map(x => `<li><a href="#/${x.id}" style="--g:${x.ground};--a:${x.accent}" ${x === h ? 'aria-current="page"' : ''}>
        <span class="tile">${x.emblem}</span><span class="name">${esc(x.title)}</span></a></li>`).join('')}</ul>
    </nav>
  </section>
  <div class="more">
    <section class="news">
      <h2>Version ${esc(h.version)}</h2>
      <p class="when">${esc(h.system)} ${esc(h.type.toLowerCase())}, updated ${day(h.updated)}</p>
      <p>${esc(now.text)}</p>
      ${h.history.length > 1 ? `<details><summary>Earlier versions</summary>${h.history.slice(1).map(v => `<h3>Version ${esc(v.version)}, ${day(v.date)}</h3><p>${esc(v.text)}</p>`).join('')}</details>` : ''}
    </section>
    <section class="files" id="downloads">
      <h2>Downloads</h2>
      ${h.files.length ? `<ul>${h.files.map(f => `<li>
          <a href="${fileUrl(h, f)}" download="${esc(f.name)}"><strong>${esc(f.label)}</strong>
          <span>Version ${esc(f.version)}, ${size(f.size)}${f.version !== h.version ? '. Older than the text on this page' : ''}</span></a></li>`).join('')}</ul>
        <button class="btn quiet" id="keep" hidden>Keep these files offline</button>`
      : `<p>No files for this one yet. You can read all of it here, and the text already works offline.</p>`}
    </section>
    <section class="chapters">
      <h2>Chapters</h2>
      <ul>${rules.map(link).join('')}</ul>
      ${apx.length ? `<h3>Full stat blocks</h3><ul>${apx.map(link).join('')}</ul>` : ''}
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
    return x ? m + plate(h, x) : m;
  });
}

const plate = (h, x) => `<img class="plate" src="${imgUrl(h, x)}" width="${x.w}" height="${x.h}" alt="">`;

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
    main.innerHTML = `<div class="sheet"><h1>This chapter isn't saved on your device yet</h1><p>Connect once and open the site. After that, every chapter works offline.</p><p><a href="#/${h.id}">Back to ${esc(h.title)}</a></p></div>`;
    document.body.className = 'read'; return;
  }
  document.body.className = 'read';
  const step = (s, dir) => s ? `<a class="${dir}" href="#/${h.id}/read/${s[0]}"><span>${dir === 'prev' ? 'Previous' : 'Next'}</span>${esc(s[1])}</a>` : '<span></span>';
  const toc = h.sections.map((s, k) => `<li><a href="#/${h.id}/read/${s[0]}" ${k === i ? 'aria-current="page"' : ''}>${esc(s[1])}</a></li>`).join('');
  main.innerHTML = `
  <div class="reader">
    <aside class="toc">
      <a class="back" href="#/${h.id}">${h.emblem}<span>${esc(h.title)}</span></a>
      <details ${matchMedia('(min-width:60rem)').matches ? 'open' : ''}><summary>Chapters</summary><ol>${toc}</ol></details>
    </aside>
    <div class="sheet">${hero ? plate(h, hero) : ''}<h1>${esc(title)}</h1>${render(parts[i], h)}
      <nav class="steps" aria-label="Chapters">${step(h.sections[i - 1], 'prev')}${step(h.sections[i + 1], 'next')}</nav>
    </div>
  </div>`;
  const on = $('.toc [aria-current]'), box = $('.toc ol');
  if (on && box) box.scrollTop = on.offsetTop - 120;
  const target = find && document.getElementById('s-' + find);
  if (target) { target.scrollIntoView({ block: 'start' }); target.classList.add('found'); }
  else scrollTo(0, 0);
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
  if (q.length < 2) { el.innerHTML = '<p>Type at least two letters.</p>'; return; }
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
  el.innerHTML = all.length ? all.slice(0, 60).map(([, h, n, l, u]) => `<a role="listitem" href="${u}" style="--g:${h.ground};--a:${h.accent}"><span class="mini">${h.emblem}</span><span><strong>${esc(n)}</strong><small>${esc(h.title)}, ${esc(l)}</small></span></a>`).join('')
    : `<p>Nothing is called “${esc(q)}”. Search looks at names, not at the full text.</p>`;
}
$('#find').onclick = openSearch;
$('#q').oninput = hits;
$('#hits').onclick = e => { if (e.target.closest('a')) dlg.close(); };
dlg.onclick = e => { if (e.target === dlg) dlg.close(); };
$('#q').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('#hits a')?.click(); } };
addEventListener('keydown', e => { if (e.key === '/' && !dlg.open && !/input|textarea/i.test(e.target.tagName)) { e.preventDefault(); openSearch(); } });

/* ---------- routing ---------- */
function route() {
  if (!catalog.homebrews.length) { main.innerHTML = '<p class="loading">Nothing is published yet.</p>'; return; }
  const [, id, mode, sec, find] = location.hash.split('/');
  const h = byId(id) || catalog.homebrews[0];
  if (mode === 'read') return reader(h, sec, find);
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
  const links = [...document.querySelectorAll('.roster li a')];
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
