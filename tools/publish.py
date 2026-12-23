#!/usr/bin/env python3
"""Publish or update one homebrew on the site.

  python3 tools/publish.py ID --version 24 --doc export.md [--changes "..."] \
      [--file path.pdf] [--file pack.json] [--art cover.jpg] [--emblem emblem.svg] \
      [--chapter-art "path-sword.png=Path: Sword"]... \
      [--title ..] [--system "Pathfinder 2e"] [--type Class] [--tagline ..] [--summary ..] \
      [--fact "Key attribute=Wisdom"]... [--ground "#123456"] [--accent "#abcdef"]
  python3 tools/publish.py --rebuild          refresh search index and service worker only
  python3 tools/publish.py ID --status final     change only the status (or tagline, facts, ...)
  python3 tools/publish.py ID --unpublish     take a homebrew off the site

Existing entries keep every field you don't pass. A --file replaces the earlier file of the same
kind (pdf, startome, pathbuilder, other+name) and remembers the version it belongs to.
--art is the big picture: an opaque cover fills the screen, a cutout PNG stands on the colour.
--feature "Water domain=Water@29" shows a part (a ## or ### heading or stat block with chapter art) as a gem on the homebrew's
page. @X,Y (percent of the picture) is the point to centre, usually the character's face; Y is optional.
--chapter-art puts a picture at a chapter (## title, shown above it), at a ### heading inside one,
or above a stat block (its bold name, e.g. "Water Initiate"), or inside one ("Name · Label": a token
beside the text, or a wide picture under the header).
"""
import argparse, datetime, hashlib, json, re, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LIB = ROOT / 'library'
CAT = LIB / 'catalog.json'
STAT = re.compile(r'^\*\*(.+?)\*\* · ([^·]+?) · (.+)$')
# working notes that stay in the Claude Doc and off the site
DROP = r'^(version and change|balance notes|not drafted|benchmarks|numbers and benchmarks|design notes|chassis comparison)'
CUT = re.compile(r'\s*(\*\*Reading this doc|Change marks|Each iteration marks|Text marked|From Version \d|Version \d+(\.\d+)*[: ])')


def slug(t):
    return re.sub(r'[^a-z0-9]+', '-', t.lower().replace("'", '')).strip('-')


def digest(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()[:10]


def clean_doc(text, drop):
    text = text.replace('\r', '').replace('▲ ', '').replace('▲', '')
    text = re.sub(r'^\*\*Open questions?\b.*\n?', '', text, flags=re.M)      # designer notes inside chapters
    text = re.sub(r'^\*Image: [^*\n]+\*\n?', '', text, flags=re.M)
    text = re.sub(r'\[([^\]]+)\]\(https://claude\.ai/[^)]*\)', r'\1', text)   # private doc links stay off the site          # placeholders the doc export leaves for pictures
    text = re.sub(r' ?Everything here is a first draft for your review\.', '', text)
    text = re.sub(r'\bAmon\b', 'DarthAmun', text)   # public name
    parts = re.split(r'^## (.+)$', text, flags=re.M)
    intro = []
    for para in re.split(r'\n\s*\n', parts[0]):
        p = para.strip()
        if not p or p.startswith('# ') or re.match(r'^\w{3,9} \d{1,2}, \d{4}', p):
            continue
        m = CUT.search(p)
        if m:
            p = p[:m.start()].strip()
        if p:
            intro.append(p)
    secs = [('Overview', '\n\n'.join(intro))] if intro else []
    dropped = []
    for title, body in zip(parts[1::2], parts[2::2]):
        title = title.strip()
        if drop and re.match(drop, title, re.I):
            dropped.append(title)
        else:
            secs.append((title, body.strip()))
    return secs, dropped


def file_kind(p):
    if p.suffix.lower() == '.pdf':
        return 'pdf', 'PDF'
    if p.suffix.lower() == '.json':
        d = json.loads(p.read_text(encoding='utf-8'))
        if isinstance(d, dict) and d.get('app') == 'startome':
            return 'startome', 'StarTome import'
        if isinstance(d, dict) and 'customPackID' in d:
            return 'pathbuilder', 'Pathbuilder 2e pack'
    return 'other', p.stem.replace('_', ' ')


def picture(src, dst, box):
    from PIL import Image
    im = Image.open(src)
    cut = 'A' in im.getbands() and im.convert('RGBA').getchannel('A').getextrema()[0] < 250
    im = im.convert('RGBA' if cut else 'RGB')
    im.thumbnail(box)
    im.save(dst, quality=82)
    return cut, im.size


def is_cutout(p):
    from PIL import Image
    im = Image.open(p)
    return 'A' in im.getbands() and im.getchannel('A').getextrema()[0] < 250


def find_trees(h):
    """Chapters with a feat tree (Level | branches | Root) or a feat list (Feat, Level): the site draws them as a planner."""
    text = (LIB / h['id'] / 'doc.md').read_text(encoding='utf-8')
    out = []
    for i, b in enumerate(re.split(r'^## .+$', text, flags=re.M)[1:]):
        for m in re.finditer(r'^\|(.+)\|\n\|[\s|:-]+\|$', b, re.M):
            head = [c.strip() for c in m.group(1).split('|')]
            if (head[0] == 'Level' and head[-1].startswith('Root')) or {'Feat', 'Level'} <= set(head):
                out.append([i, re.sub(r'( domain| path)? tree$', '', h['sections'][i][1])])
                break
    h['trees'] = out
    # pictures of trees are not needed any more
    drawn = {h['sections'][i][1] for i, _ in out}
    for x in [x for x in h.get('images', []) if x['at'] in drawn and not x['cut']]:
        (LIB / h['id'] / x['name']).unlink(missing_ok=True)
        h['images'].remove(x)
        print('left out the picture of a tree, the site draws it itself:', x['at'])


def find_features(h, secs):
    """Work out which chapter each featured part is in. Without --feature, domains and paths with art are used."""
    text = (LIB / h['id'] / 'doc.md').read_text(encoding='utf-8')
    bodies = re.split(r'^## .+$', text, flags=re.M)[1:]
    titles = [s[1] for s in h['sections']]
    spec = h.get('featureSpec')
    if not spec:
        arts = {x['at'] for x in h.get('images', [])}
        spec = [[t, m.group(1) or m.group(2)] for t in titles if t in arts and (m := re.match(r'^(?:Path: (.+)|(.+) (?:domain|path))$', t))]
        if spec:
            h['featureTitle'] = 'Domains' if spec[0][0].endswith('domain') else 'Paths'
    out = []
    for at, label in spec:
        label, _, focus = label.partition('@')
        extra = {'focus': [int(n) for n in focus.split(',')]} if focus else {}
        if at in titles:
            out.append({'at': at, 'label': label, 'section': titles.index(at), **extra})
            continue
        for i, b in enumerate(bodies):
            if re.search(r'^(### ' + re.escape(at) + r'$|\*\*' + re.escape(at) + r'\*\* · )', b, re.M):
                out.append({'at': at, 'label': label, 'section': i, 'anchor': slug(at), **extra})
                break
        else:
            print('WARNING: featured part not found in the text:', at)
    h['features'] = out


def wide(src):
    from PIL import Image
    w, h = Image.open(src).size
    return w > 1.3 * h


def load():
    return json.loads(CAT.read_text(encoding='utf-8')) if CAT.exists() else {'homebrews': []}


def rebuild(cat):
    index = []
    for h in cat['homebrews']:
        doc = LIB / h['id'] / 'doc.md'
        if not doc.exists():
            continue
        for x in h.get('images', []):
            if 'cut' not in x:
                x['cut'] = is_cutout(LIB / h['id'] / x['name'])
        find_features(h, h['sections'])
        find_trees(h)
        sec = -1
        for line in doc.read_text(encoding='utf-8').split('\n'):
            if line.startswith('## '):
                sec += 1
            m = STAT.match(line)
            if m:
                index.append([h['id'], sec, m.group(1), m.group(2).strip()])
    ij = LIB / 'index.json'
    ij.write_text(json.dumps(index, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    cat['index'] = digest(ij)
    cat['homebrews'].sort(key=lambda h: h['updated'], reverse=True)
    CAT.write_text(json.dumps(cat, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    # the service worker precaches the app shell; a new hash makes browsers pick up a new site build
    shell = ['index.html', 'manifest.webmanifest'] + sorted(
        str(p.relative_to(ROOT)) for p in (ROOT / 'assets').rglob('*') if p.is_file())
    h = hashlib.sha256(b''.join((ROOT / s).read_bytes() for s in shell)).hexdigest()[:10]
    sw = ROOT / 'sw.js'
    s = sw.read_text(encoding='utf-8')
    s = re.sub(r"const BUILD = '.*?';", f"const BUILD = '{h}';", s)
    s = re.sub(r'const SHELL = \[.*?\];', 'const SHELL = ' + json.dumps(['./'] + shell) + ';', s, flags=re.S)
    sw.write_text(s, encoding='utf-8')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('id', nargs='?')
    ap.add_argument('--rebuild', action='store_true')
    ap.add_argument('--unpublish', action='store_true')
    for f in ('title', 'system', 'type', 'version', 'tagline', 'summary', 'changes', 'doc', 'art', 'emblem', 'ground', 'accent'):
        ap.add_argument('--' + f)
    ap.add_argument('--status', choices=['draft', 'playtest', 'final', 'retired'])
    ap.add_argument('--fact', action='append', default=[])
    ap.add_argument('--file', action='append', default=[])
    ap.add_argument('--chapter-art', action='append', default=[], metavar='FILE=HEADING')
    ap.add_argument('--feature', action='append', default=[], metavar='HEADING=LABEL@X,Y', help='parts shown as art gems; replaces the list')
    ap.add_argument('--feature-title', help='heading above the gems, e.g. Rites')
    ap.add_argument('--drop', default=DROP, help='regex of ## sections to leave out ("" keeps all)')
    a = ap.parse_args()
    cat = load()
    if a.rebuild:
        rebuild(cat); print('rebuilt'); return
    if not a.id or a.id != slug(a.id):
        sys.exit('ID must be a lower-case slug, e.g. "conduit"')
    if a.unpublish:
        cat['homebrews'] = [h for h in cat['homebrews'] if h['id'] != a.id]
        shutil.rmtree(LIB / a.id, ignore_errors=True)
        rebuild(cat); print('unpublished', a.id); return

    h = next((x for x in cat['homebrews'] if x['id'] == a.id), None)
    new = h is None
    if new:
        h = {'id': a.id, 'system': 'Pathfinder 2e', 'type': 'Class', 'files': [], 'history': [], 'sections': []}
        missing = [f for f in ('title', 'version', 'tagline', 'summary', 'ground', 'accent', 'emblem', 'doc') if not getattr(a, f)]
        if missing:
            sys.exit('a new homebrew also needs: ' + ', '.join('--' + m for m in missing))
    release = new or a.doc or a.file or a.art or a.chapter_art or a.changes or a.version
    if release and not a.version:
        sys.exit('--version is required')
    for p in [a.doc, a.art, a.emblem] + a.file:
        if p and not Path(p).is_file():
            sys.exit(f'file not found: {p}')
        if p and Path(p).stat().st_size > 95 * 2**20:
            sys.exit(f'{p} is over GitHub\'s 100 MB file limit; make it smaller first')
    out = LIB / a.id
    out.mkdir(parents=True, exist_ok=True)
    today = datetime.date.today().isoformat()
    for f in ('title', 'system', 'type', 'version', 'tagline', 'summary', 'ground', 'accent'):
        if getattr(a, f):
            h[f] = getattr(a, f)
    if release:
        h['updated'] = today
    h['status'] = a.status or h.get('status', 'playtest')
    if a.fact:
        h['facts'] = dict(x.split('=', 1) for x in a.fact)
    if a.feature:
        h['featureSpec'] = [[x.strip() for x in f.rsplit('=', 1)] if '=' in f else [f.split('@')[0], f] for f in a.feature]
    if a.feature_title:
        h['featureTitle'] = a.feature_title
    if a.emblem:
        h['emblem'] = re.sub(r'\s+', ' ', Path(a.emblem).read_text(encoding='utf-8')).strip()
    if a.doc:
        secs, dropped = clean_doc(Path(a.doc).read_text(encoding='utf-8'), a.drop)
        if not secs:
            sys.exit('the doc has no readable sections')
        (out / 'doc.md').write_text('\n\n'.join(f'## {t}\n\n{b}' for t, b in secs) + '\n', encoding='utf-8')
        h['doc'] = digest(out / 'doc.md')
        seen = {}
        h['sections'] = []
        for t, _ in secs:
            s = slug(t); seen[s] = seen.get(s, 0) + 1
            h['sections'].append([s if seen[s] == 1 else f'{s}-{seen[s]}', t])
        print(len(secs), 'sections; left out:', ', '.join(dropped) or 'none')
    if a.art:
        cut, _ = picture(a.art, out / 'art.webp', (1400, 2000))
        h['artKind'] = 'cutout' if cut else 'scene'
        h['art'] = digest(out / 'art.webp')
    doc_text = (out / 'doc.md').read_text(encoding='utf-8')
    heads = {m.group(1).strip() for m in re.finditer(r'^##+ (.+)$', doc_text, re.M)}
    heads |= {STAT.match(l).group(1).strip() for l in doc_text.split('\n') if STAT.match(l)}
    # "Name · Label" ("Stoneskin Totem · Totem 1") puts the picture inside that one stat block:
    # a tall or square picture (a token) stands beside its text, a wide one under its header
    blocks = {f'{m.group(1)} · {m.group(2).strip()}' for m in map(STAT.match, doc_text.split('\n')) if m}
    heads |= blocks
    for spec in a.chapter_art:
        f, _, at = spec.partition('=')
        at = at.strip()
        if not Path(f).is_file():
            sys.exit(f'file not found: {f}')
        if at not in heads:
            sys.exit(f'no heading "{at}" in the published text')
        name = 'img-' + slug(at) + '.webp'
        _, (w, hh) = picture(f, out / name, (480, 480) if at in blocks and not wide(f) else (1200, 1200))
        h['images'] = [x for x in h.get('images', []) if x['at'] != at]
        h['images'].append({'at': at, 'name': name, 'w': w, 'h': hh, 'hash': digest(out / name)})
        print('art:', name, '->', at)
    lost = [x['at'] for x in h.get('images', []) if x['at'] not in heads]
    if lost:
        print('WARNING: these pictures no longer match a heading and are hidden:', ', '.join(lost))
    for f in a.file:
        src = Path(f)
        kind, label = file_kind(src)
        name = {'pdf': f'{a.id}.pdf', 'startome': f'{a.id}-startome.json', 'pathbuilder': f'{a.id}-pathbuilder.json'}.get(
            kind, slug(src.stem) + src.suffix.lower())
        if src.resolve() != (out / name).resolve():
            shutil.copyfile(src, out / name)
        h['files'] = [x for x in h['files'] if x['name'] != name]
        h['files'].append({'kind': kind, 'label': label, 'name': name, 'version': h['version'],
                           'size': (out / name).stat().st_size, 'hash': digest(out / name)})
        print('file:', label, name)
    order = ['pdf', 'pathbuilder', 'startome', 'other']
    h['files'].sort(key=lambda x: order.index(x['kind']))
    if a.changes or new:
        h['history'] = [x for x in h['history'] if x['version'] != h['version']]
        h['history'].insert(0, {'version': h['version'], 'date': today, 'text': a.changes or 'First release on this site.'})
    if release:  # newest release first
        cat['homebrews'] = [h] + [x for x in cat['homebrews'] if x is not h]
    rebuild(cat)
    print(f"{'added' if new else 'updated'} {h['title']} v{h['version']}")
    if f"  {a.id}: {{ hp:" in (ROOT / 'assets/sim.js').read_text():
        print('SIMULATOR: if proficiency levels, Hit Points or damage scaling changed in this version, update CLASSES in assets/sim.js')


main()
