"""Add or update a handful of items in site/data without touching the rest.

    python3 tools/add_site_items.py <items.json>

Unlike merge_site_data.py (which replaces the whole crawl), this upserts by id, so it is safe
to run while other crawls are being merged. Each item's first photo goes to photos.json, and
a logo key that is not in logos.json yet gets a favicon URL for that domain.
"""
import json, sys, os

D = os.path.join(os.path.dirname(__file__), '..', 'site', 'data')
rd = lambda p: json.load(open(p, encoding='utf-8'))
new = rd(sys.argv[1])
items, logos, photos = rd(f'{D}/listings.json'), rd(f'{D}/logos.json'), rd(f'{D}/photos.json')
idx = {x['id']: n for n, x in enumerate(items)}
added = 0
for x in new:
    if x['id'] in idx:
        items[idx[x['id']]] = x
    else:
        items.append(x); added += 1
    if x.get('photos'):
        photos[x['id']] = x['photos'][0]
    k = x.get('logo')
    if k and k not in logos and '.' in k:
        logos[k] = f'https://www.google.com/s2/favicons?sz=128&domain={k}'
w = lambda name, obj, **kw: json.dump(obj, open(f'{D}/{name}', 'w', encoding='utf-8'), ensure_ascii=False, **kw)
w('listings.json', items, indent=1)
w('logos.json', logos)
w('photos.json', photos)
print(len(items), 'items,', added, 'added,', len(new) - added, 'updated')
