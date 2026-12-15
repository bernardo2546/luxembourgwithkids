"""Compare a sweep's results with the source registry and write a coverage report.

    python3 tools/sweep_report.py data/sweep-runs/2026-12-16.json [--update-registry]

Keep run files in the project files (/mnt/project-files/data/sweep-runs/<date>.json), not in the
repo: they hold every item found and are large. Only the report is committed.

The run file (written by whoever does the sweep, before merging into site/data/) is:

    {
      "date": "2026-12-16",
      "cadence": "daily" | "monthly" | "quarterly",
      "note": "optional line shown at the top of the report",
      "sources": {
        "<registry source id>": {"status": "ok" | "failed" | "skipped",
                                  "route": "pc-browser" | "cloud-webfetch" | ...,
                                  "found": 12,      # optional: overrides the item count (e.g. playground layer)
                                  "note": "..."}
      },
      "items": [ ...every item the sweep found, in site/data/listings.json shape, old and new... ]
    }

The report goes to data/sweep-reports/<date>.md. It lists, per source: status, route,
items found, new items (ids not on the live site), last count and change, and flags a source
that was not checked, failed, returned 0, or dropped by more than its drop_alert share.
It also flags blocked ids, items no source claims, and likely duplicates.

--update-registry writes found counts, route and date back into data/sources-registry.json
for every source with status ok, and leaves the report alone. Run it after the merge.
"""
import argparse, collections, datetime, json, os, re, sys, unicodedata

ROOT = os.path.normpath(os.path.join(os.path.dirname(__file__), '..'))
REG = os.path.join(ROOT, 'data', 'sources-registry.json')
LIVE = os.path.join(ROOT, 'site', 'data', 'listings.json')
OUT = os.path.join(ROOT, 'data', 'sweep-reports')

# Which registry sources a sweep of each cadence must check.
DUE = {
    'daily': lambda s: s['status'] == 'active' and s['cadence'] == 'daily',
    'monthly': lambda s: s['status'] == 'active' and s['cadence'] in ('daily', 'monthly'),
    'quarterly': lambda s: s['status'] in ('active', 'checked-unused'),
}


def norm(t):
    t = unicodedata.normalize('NFKD', t or '').encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', ' ', t).strip()


def source_of(item, sources):
    """Registry source id for an item: exact src or id first, then the longest matching id prefix."""
    for s in sources:
        if item.get('src') in s['src_values'] or item.get('id') in s['ids']:
            return s['id']
    best = None
    for s in sources:
        for p in s['id_prefixes']:
            if str(item.get('id', '')).startswith(p + '-') and (best is None or len(p) > best[0]):
                best = (len(p), s['id'])
    return best and best[1]


def first_date(item):
    return min((x.get('from') or '' for x in item.get('s') or [{}]), default='')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('run')
    ap.add_argument('--registry', default=REG)
    ap.add_argument('--live', default=LIVE)
    ap.add_argument('--out', default=OUT)
    ap.add_argument('--update-registry', action='store_true')
    a = ap.parse_args()

    reg = json.load(open(a.registry, encoding='utf-8'))
    run = json.load(open(a.run, encoding='utf-8'))
    live = json.load(open(a.live, encoding='utf-8'))
    sources = reg['sources']
    date = run.get('date') or datetime.date.today().isoformat()
    cadence = run.get('cadence', 'monthly')
    log = run.get('sources', {})
    items = run.get('items', [])
    live_ids = {i['id'] for i in live}
    live_titles = collections.defaultdict(set)
    for i in live:
        live_titles[(norm(i.get('t')), norm(i.get('town')))].add(i['id'])

    by_src = collections.defaultdict(list)
    unclaimed = []
    for it in items:
        sid = source_of(it, sources)
        (by_src[sid] if sid else unclaimed).append(it)

    due = [s for s in sources if DUE.get(cadence, DUE['monthly'])(s)]
    due_ids = {s['id'] for s in due}
    extra = [s for s in sources if s['id'] in log and s['id'] not in due_ids]

    rows, flags = [], []
    for s in due + extra:
        e = log.get(s['id'])
        found = len(by_src.get(s['id'], []))
        if e and e.get('found') is not None:
            found = e['found']
        new = [i for i in by_src.get(s['id'], []) if i['id'] not in live_ids]
        last = s.get('last_count')
        status = e.get('status', 'ok') if e else 'not checked'
        change = '' if last is None or status != 'ok' else '%+d' % (found - last)
        flag = ''
        if not e:
            flag = 'NOT CHECKED'
        elif status == 'failed':
            flag = 'FAILED'
        elif status == 'ok' and s['status'] == 'active' and s.get('drop_alert', 0.5):
            if found == 0:
                flag = 'RETURNED 0'
            elif last and found < last * (1 - s.get('drop_alert', 0.5)):
                flag = 'DROPPED %d%%' % round(100 * (last - found) / last)
        if flag:
            flags.append((s, flag, (e or {}).get('note', '')))
        rows.append((s, status, (e or {}).get('route') or '', found, len(new), last, change, flag, (e or {}).get('note', '')))

    blocked = [i['id'] for i in items if i['id'] in set(reg.get('blocked_ids', []))]
    ids = collections.Counter(i['id'] for i in items)
    dup_ids = [k for k, v in ids.items() if v > 1]
    likely_dups = []
    seen_new = {}
    for it in items:
        if it['id'] in live_ids:
            continue
        key = (norm(it.get('t')), norm(it.get('town')))
        others = live_titles.get(key, set()) - {it['id']}
        if others:
            likely_dups.append((it['id'], sorted(others)[0], 'same title and town as a live item'))
        elif key in seen_new:
            likely_dups.append((it['id'], seen_new[key], 'same title and town as another new item'))
        seen_new.setdefault(key, it['id'])

    new_total = sum(r[4] for r in rows) + sum(1 for i in unclaimed if i['id'] not in live_ids)
    L = ['# Sweep coverage report, %s' % date, '',
         '- Cadence: **%s** (%d sources due)' % (cadence, len(due)),
         '- Items found: **%d**, new (not on the live site): **%d**, live site before merge: %d' % (len(items), new_total, len(live)),
         '- Sources checked OK: %d of %d due; failed: %d; not checked: %d' % (
             sum(1 for r in rows if r[1] == 'ok' and r[0]['id'] in due_ids), len(due),
             sum(1 for r in rows if r[1] == 'failed'), sum(1 for r in rows if r[1] == 'not checked')),
         '- Flags: **%d**' % len(flags), '']
    if run.get('note'):
        L[1:1] = ['', run['note']]
    L += ['## Flags', '']
    if flags:
        L += ['- **%s**: %s%s' % (s['name'], f, ' (%s)' % n if n else '') for s, f, n in flags]
    else:
        L += ['None. Every due source was checked and none returned 0 or dropped sharply.']
    L += ['', '## Sources', '',
          '| Source | Cadence | Status | Route | Found | New | Last count | Change | Flag |',
          '|---|---|---|---|---|---|---|---|---|']
    for s, status, route, found, n, last, change, flag, note in rows:
        L.append('| %s | %s | %s | %s | %s | %d | %s | %s | %s |' % (
            s['name'], s['cadence'], status, route, found if status == 'ok' else '', n,
            '' if last is None else last, change, flag))
    L += ['', '## New items', '']
    new_items = [i for i in items if i['id'] not in live_ids]
    if new_items:
        L += ['| Id | Title | Town | First date | Source |', '|---|---|---|---|---|']
        for i in sorted(new_items, key=lambda i: (source_of(i, sources) or '', first_date(i))):
            L.append('| %s | %s | %s | %s | %s |' % (i['id'], (i.get('t') or '').replace('|', '/'),
                                                 i.get('town', ''), first_date(i), source_of(i, sources) or 'unclaimed'))
    else:
        L.append('None.')
    L += ['', '## Checks', '',
          '- Blocked ids in the results (merged duplicates, never re-add): %s' % (', '.join(blocked) or 'none'),
          '- Ids that appear twice in the results: %s' % (', '.join(dup_ids) or 'none'),
          '- Items no registry source claims (give them a source id prefix, or add the source to the registry): %s'
          % (', '.join(i['id'] for i in unclaimed) or 'none'),
          '- Likely duplicates to merge before publishing: %s' % ('none' if not likely_dups else ''), ]
    L += ['  - %s looks like %s (%s)' % d for d in likely_dups]
    L += ['', 'Made by tools/sweep_report.py from %s against data/sources-registry.json.' % os.path.basename(a.run), '']

    if not a.update_registry:  # after the merge every item looks old, so keep the pre-merge report
        os.makedirs(a.out, exist_ok=True)
        path = os.path.join(a.out, '%s.md' % date)
        open(path, 'w', encoding='utf-8').write('\n'.join(L))
        print('Wrote %s: %d items, %d new, %d flags' % (path, len(items), new_total, len(flags)))
    for s, f, n in flags:
        print('  FLAG %s: %s' % (s['id'], f))

    if a.update_registry:
        for s, status, route, found, *_ in rows:
            if status == 'ok':
                s['last_checked'] = date
                if route:
                    s['last_route'] = route
                if s['status'] == 'active':
                    s['last_count'] = found
        reg['updated'] = date
        json.dump(reg, open(a.registry, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
        open(a.registry, 'a').write('\n')
        print('Updated counts in %s' % os.path.relpath(a.registry, ROOT))
    return 1 if flags or blocked or dup_ids else 0


if __name__ == '__main__':
    sys.exit(main())
