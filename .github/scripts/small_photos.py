#!/usr/bin/env python3
"""Find a smaller version of heavy photos on the photo's own site, so cards and pins load fast.

Photos are linked, not copied. app.js already knows the address pattern of the sites with an image resizer;
this covers the rest: WordPress keeps smaller cuts of each upload, and ECHO keeps several sizes. Finds are added
to data/small-photos.json as {photo: [address]}. Entries already there are kept. Results are cached between runs.
Photos of visitluxembourg.com get [card size, pin size]: resize paths signed by that site, read from the place's own page.

Usage: small_photos.py <site dir> [--cache file] [--check]   (--check only reports)
"""
import argparse, base64, io, json, os, re, unicodedata, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

HEAVY = 200_000     # bytes; lighter photos are left alone
HUGE = 3_000_000    # reported, so someone can pick another photo
RESIZED = re.compile(r'https://(medias\.supermiro\.com|upload\.wikimedia\.org|images\.squarespace-cdn\.com|static\.wixstatic\.com|'
                     r'www\.visitluxembourg\.com/images|imxplatform-cust-lux[^/]*|assets\.app\.luxembourg-city\.com)/')


VLUX = 'https://www.visitluxembourg.com'
CARD = '650:441 740:493 689:458 768:432 633:650 600:526 600:0 528:543 839:444 900:0 768:1024 1000:677 928:400'.split()
PIN = '360:202 293:349 322:384 414:161 414:232 414:280 420:500'.split()


def source(u):
    """The photo behind a visitluxembourg.com address (the last part names it), else the address itself."""
    if not u.startswith(VLUX + '/images/'):
        return u
    p = u.rsplit('/', 1)[1]
    try:
        return base64.urlsafe_b64decode(p + '=' * (-len(p) % 4)).decode()
    except ValueError:
        return u


def page_sizes(path):
    """{photo: {size: resize path}} from one visitluxembourg.com page; None when it can't be read."""
    try:
        q = urllib.request.Request(VLUX + path, headers={'User-Agent': 'Mozilla/5.0 (photo check)'})
        with urllib.request.urlopen(q, timeout=20) as r:
            h = r.read().decode('utf-8', 'replace')
    except Exception:
        return None
    out = {}
    for ops, src in re.findall(r'/images/([\w-]+/rs:fill:[^"\'\s,)&]+)/([\w-]+)', h):
        size = re.search(r'rs:fill:(\d+:\d+)', ops).group(1)
        if 'dpr:' not in ops:
            out.setdefault(source(VLUX + '/images/x/' + src), {})[size] = ops
    return out


def visitlux(items, photos, small):
    """Resize paths for visitluxembourg.com photos that have none yet."""
    def slug(s):
        s = re.sub(r'[\u0300-\u036f]', '', unicodedata.normalize('NFD', s.lower()))
        return re.sub(r'[^a-z0-9]+', '-', s).strip('-')
    missing, paths = set(), {}
    for x in items:
        ph = {source(u) for u in photos(x) if 'imxplatform-cust-lux' in u or u.startswith(VLUX + '/images/')} - small.keys()
        if ph:
            missing |= ph
            own = re.match(re.escape(VLUX) + r'(/[^?#]+)', x.get('url') or '')
            if own:
                paths[own.group(1)] = 1
            if x['id'].startswith('vl-'):
                paths['/place/' + x['id'][3:]] = 1
            for n in (x.get('t'), x.get('venue')):
                if n and slug(n):
                    paths['/place/' + slug(n)] = 1
    with ThreadPoolExecutor(4) as t:
        pages = [p for p in t.map(page_sizes, paths) if p]
    found = {}
    for p in pages:
        for u in missing & p.keys():
            card = [p[u][k] for k in CARD if k in p[u]]
            pin = [p[u][k] for k in PIN if k in p[u]]
            if card and u not in found:
                found[u] = card[:1] + pin[:1]
    print(f'visitluxembourg.com: {len(missing)} photos without a small version, {len(pages)} of {len(paths)} pages read, {len(found)} found')
    return found


def check(small):
    """Fetch every address in small-photos.json the way app.js builds it, and report the ones that fail."""
    def size(e):
        u, v = e
        end = '/' + base64.urlsafe_b64encode(u.encode()).decode().rstrip('=')
        try:
            return [len(get(p if p.startswith('https://') else VLUX + '/images/' + p + end)) for p in v]
        except Exception as x:
            return f'{type(x).__name__} {x}'
    with ThreadPoolExecutor(6) as t:
        res = dict(zip(small, t.map(size, small.items())))
    ok = [r for r in res.values() if isinstance(r, list)]
    for i, n in enumerate(('card', 'pin')):
        b = sorted(r[i] for r in ok if len(r) > i)
        if b:
            print(f'small-photos.json, {n} size: {len(b)} load, middle {b[len(b) // 2] // 1000} KB, largest {b[-1] // 1000} KB')
    for u, r in res.items():
        if not isinstance(r, list):
            print(f'  fails: {r}  {u}')


def get(u):
    q = urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 (photo check)'})
    with urllib.request.urlopen(q, timeout=20) as r:
        if not r.headers.get('Content-Type', '').startswith('image/'):
            raise ValueError('not a photo')
        return r.read()


def candidates(u, w, h):
    base, dot, ext = u.rpartition('.')
    if '/wp-content/uploads/' in u and re.fullmatch(r'jpe?g|png|webp', ext, re.I):
        m = re.search(r'-(\d+)x(\d+)$', base)
        stem = base[:m.start()] if m else re.sub(r'-scaled(-\d+)?$', '', base)
        for x in (768, 1024):
            if x < w:
                y = x * h / w
                for z in dict.fromkeys((round(y), int(y), int(y) + 1)):
                    yield f'{stem}-{x}x{z}.{ext}'
    if u.startswith('https://storage.googleapis.com/lu-echo-prod-experiences/'):
        folder, _, name = u.rpartition('/')
        name = re.sub(r'^(share|media|detail|featured)_', '', name)
        for p in ('share_', 'featured_', 'detail_', 'card_'):
            yield folder + '/' + p + name


def measure(u):
    """[bytes, smaller address or None, its bytes]; None when the photo can't be fetched."""
    try:
        b = get(u)
        w, h = Image.open(io.BytesIO(b)).size
    except Exception:
        return None
    if len(b) > HEAVY:
        for c in candidates(u, w, h):
            if c == u:
                continue
            try:
                d = get(c)
                sw, sh = Image.open(io.BytesIO(d)).size
            except Exception:
                continue
            # ECHO's smallest cut (355 px wide) only stands in for really heavy photos.
            if len(d) < len(b) * .7 and abs(sw / sh / (w / h) - 1) < .2 and sw >= (350 if len(b) > 700_000 else 500):
                return [len(b), c, len(d)]
    return [len(b), None, 0]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('site')
    ap.add_argument('--cache')
    ap.add_argument('--check', action='store_true')
    o = ap.parse_args()
    load = lambda n: json.load(open(os.path.join(o.site, 'data', n + '.json'), encoding='utf-8'))
    items, cover, extra, small = load('listings'), load('photos'), load('more-photos')['photos'], load('small-photos')
    photos = lambda x: [u for u in [cover.get(x['id'])] + (x.get('photos') or []) + extra.get(x['id'], []) if u]
    vlux = visitlux(items, photos, small) if o.check else {}    # on pull requests only, not at every deploy
    if vlux:
        print('To add to small-photos.json:', json.dumps(vlux, ensure_ascii=False, separators=(',', ':')))
    small.update(vlux)
    if o.check:
        check(small)
    urls = {u for x in items for u in photos(x)}
    todo = sorted(u for u in urls if u.startswith('https://') and u not in small and not RESIZED.match(u))
    seen = json.load(open(o.cache)) if o.cache and os.path.exists(o.cache) else {}
    seen = {u: v for u, v in seen.items() if u in todo}
    new = [u for u in todo if u not in seen]
    with ThreadPoolExecutor(12) as t:
        seen.update({u: v for u, v in zip(new, t.map(measure, new)) if v})
    if o.cache:
        json.dump(seen, open(o.cache, 'w'))
    found = {u: [v[1]] for u, v in seen.items() if v[1]}
    print(f'{len(todo)} photos checked, {len(new)} new, {len(todo) - len(seen)} could not be fetched, {len(found)} have a smaller version')
    for u, v in sorted(seen.items(), key=lambda t: -t[1][0]):
        if v[1]:
            print(f'  {v[0] // 1000} KB -> {v[2] // 1000} KB  {v[1]}')
        elif v[0] > HEAVY:
            print(f'  {"HUGE " if v[0] > HUGE else ""}{v[0] // 1000} KB, no smaller version  {u}')
    if not o.check:
        with open(os.path.join(o.site, 'data', 'small-photos.json'), 'w', encoding='utf-8') as f:
            json.dump({**small, **found}, f, ensure_ascii=False, separators=(',', ':'))


main()
