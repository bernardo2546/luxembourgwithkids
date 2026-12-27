#!/usr/bin/env python3
"""Remove repeated photos from the site data, so no listing or place shows the same picture twice.

Photos are compared by what they show, not only by address: the same picture often comes under several
file names, sizes or crops. The first copy is kept. Small fingerprints are cached between runs, so only
new photos are fetched. A photo that can't be fetched is left alone.

Usage: dedupe_photos.py <site dir> [--cache file] [--check]   (--check only reports; exits 1 on repeats)
"""
import argparse, base64, io, json, os, re, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import unquote
from PIL import Image, ImageOps

N = 48      # fingerprint: the photo squeezed to N x N pixels, plus its real width and height
MAX = 5     # photos shown per listing (PHMAX in app.js)


def fetch(u):
    try:
        q = urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 (photo check)'})
        with urllib.request.urlopen(q, timeout=15) as r:
            im = Image.open(io.BytesIO(r.read()))
        w, h = im.size
        im.draft('RGB', (400, 400))
        im = ImageOps.exif_transpose(im)
        if (im.width > im.height) != (w > h):
            w, h = h, w
        if im.mode in ('RGBA', 'LA', 'P'):
            im = im.convert('RGBA')
            im = Image.alpha_composite(Image.new('RGBA', im.size, 'white'), im)
        im = im.convert('RGB').resize((N, N), Image.LANCZOS)
        return [w, h, base64.b64encode(im.tobytes()).decode()]
    except Exception:
        return None


def file_name(u):
    """Address without a file name prefix or ending that only marks a size or a crop."""
    folder, _, name = unquote(u).rpartition('/')
    return folder + '/' + re.sub(r'^(share|media)_|_main(?=\.\w+$)', '', name)


def pixels(fp, aspect):
    """Fingerprint pixels of the photo's middle, cut to the given width/height ratio."""
    w, h, b = fp
    im = Image.frombytes('RGB', (N, N), base64.b64decode(b))
    a = w / h
    if a < aspect:
        d = N * (1 - a / aspect) / 2
        box = (0, d, N, N - d)
    else:
        d = N * (1 - aspect / a) / 2
        box = (d, 0, N - d, N)
    return im.resize((24, 24), Image.BOX, box=box).tobytes()


def same(p, q, fps):
    if file_name(p) == file_name(q):
        return True
    a, b = fps.get(p), fps.get(q)
    if not a or not b:
        return False
    ra, rb = a[0] / a[1], b[0] / b[1]
    if max(ra, rb) / min(ra, rb) > 1.6:
        return False
    # Full frames, then the part both would share if one is a wider or a taller cut of the other.
    return any(alike(pixels(a, x), pixels(b, y)) for x, y in {(ra, rb), (max(ra, rb),) * 2, (min(ra, rb),) * 2})


def alike(x, y):
    n = len(x)
    mx, my = sum(x) / n, sum(y) / n
    sxy = sum((i - mx) * (j - my) for i, j in zip(x, y))
    sx, sy = sum((i - mx) ** 2 for i in x), sum((j - my) ** 2 for j in y)
    if min(sx, sy) < n * 9:     # (nearly) one flat colour
        return max(abs(i - j) for i, j in zip(x, y)) < 12
    return sxy / (sx * sy) ** .5 > .95


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('site')
    ap.add_argument('--cache')
    ap.add_argument('--check', action='store_true')
    o = ap.parse_args()
    path = lambda n: os.path.join(o.site, 'data', n + '.json')
    load = lambda n: json.load(open(path(n), encoding='utf-8'))
    items, cover, more = load('listings'), load('photos'), load('more-photos')
    extra = more['photos']

    def photos(x):
        a = [cover.get(x['id'])] + (x.get('photos') or []) + extra.get(x['id'], [])
        return list(dict.fromkeys(u for u in a if u))
    # Listings at one spot share a pin card, so their photos are compared together.
    spots = {}
    for x in items:
        spots.setdefault((round(x['lat'], 5), round(x['lon'], 5)) if x.get('lat') else x['id'], []).append(x)

    fps = {}
    if o.cache and os.path.exists(o.cache):
        fps = json.load(open(o.cache))
    need = {u for g in spots.values() for us in [{u for x in g for u in photos(x)}] if len(us) > 1
            for u in us if u.startswith('https://')}
    fps = {u: f for u, f in fps.items() if u in need}
    todo = sorted(need - fps.keys())
    with ThreadPoolExecutor(12) as t:
        fps.update({u: f for u, f in zip(todo, t.map(fetch, todo)) if f})
    print(f'{len(need)} photos to compare, {len(todo)} new, {len(need - fps.keys())} could not be fetched')
    if o.cache:
        json.dump(fps, open(o.cache, 'w'))

    found = 0
    for g in spots.values():
        use = {}     # photo -> the first copy of the same picture at this spot
        for x in g:
            for u in photos(x):
                if u not in use:
                    use[u] = next((first for k, first in use.items() if same(k, u, fps)), u)
        for x in g:
            old = photos(x)
            new = list(dict.fromkeys(use[u] for u in old))
            if new == old:
                continue
            if len(new) < len(old):
                found += 1
                print(f"{x['id']}: {len(old)} photos, {len(new)} different")
                if o.check:
                    for u in old:
                        if use[u] != u:
                            print('   repeat', unquote(u)[-70:], '\n       of', unquote(use[u])[-70:])
            if x.get('photos'):
                first = cover.get(x['id'])
                x['photos'] = [u for u in dict.fromkeys(use[p] for p in x['photos']) if u != first or not first]
            seen = {cover.get(x['id']), *(x.get('photos') or [])}
            if x['id'] in extra:
                extra[x['id']] = [u for u in dict.fromkeys(use[p] for p in extra[x['id']]) if u not in seen]
                if not extra[x['id']]:
                    del extra[x['id']]
    print(f'{found} listings had repeated photos')
    if o.check:
        sys.exit(1 if found else 0)
    for n, d, ind in (('listings', items, 1), ('more-photos', more, 0)):
        with open(path(n), 'w', encoding='utf-8') as f:
            json.dump(d, f, ensure_ascii=False, indent=ind)


if __name__ == '__main__':
    main()
