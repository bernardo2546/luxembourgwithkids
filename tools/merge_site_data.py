"""Merge a crawl export (site format) into site/data/*.json.

    python3 tools/merge_site_data.py <export dir with listings.json, photos-add.json, logos-add.json> [keep ids...]

The export's listings replace the current ones, except ids passed as "keep", which stay
(for hand-made items the crawl does not cover). Logos whose domain matches an existing
logo key (e.g. zigzag.lu -> zigzag) reuse the stored image instead of a remote favicon.
"""
import json, sys, os

src, keep = sys.argv[1], set(sys.argv[2:])
D = os.path.join(os.path.dirname(__file__), '..', 'site', 'data')
rd = lambda p: json.load(open(p, encoding='utf-8'))
old_items, old_logos, old_photos = rd(f'{D}/listings.json'), rd(f'{D}/logos.json'), rd(f'{D}/photos.json')
new_items = rd(f'{src}/listings.json')
new_ids = {x['id'] for x in new_items}
kept = [x for x in old_items if x['id'] in keep and x['id'] not in new_ids]
items = new_items + kept

logos, alias = {}, {}
for k, v in rd(f'{src}/logos-add.json').items():
    base = k.split('.')[0]
    if base in old_logos:
        alias[k] = base
    else:
        logos[k] = v
for x in items:
    if x.get('logo') in alias:
        x['logo'] = alias[x['logo']]
used = {x.get('logo') for x in items}
logos.update({k: v for k, v in old_logos.items() if k in used})

photos = {k: v for k, v in old_photos.items() if k in {x['id'] for x in kept} or k == 'ef'}
photos.update(rd(f'{src}/photos-add.json'))

w = lambda name, obj, **kw: json.dump(obj, open(f'{D}/{name}', 'w', encoding='utf-8'), ensure_ascii=False, **kw)
w('listings.json', items, indent=1)
w('logos.json', logos)
w('photos.json', photos)
print(len(items), 'items,', len(kept), 'kept from before;', len(logos), 'logos;', len(photos), 'photos')
