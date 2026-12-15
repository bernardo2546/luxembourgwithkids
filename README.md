# LuxembourgWithKids

A map-first finder of things to do with babies and young children in Luxembourg.

The site is static and is deployed to GitHub Pages from the `site/` folder by `.github/workflows/pages.yml` on every push to `main`.

## Layout

| Path | What it is |
| --- | --- |
| `site/index.html`, `site/app.js` | The page and its logic (filters, map, cards, EN/FR/DE/LB text) |
| `site/data/listings.json` | Events and places shown on the site (array of items, see below) |
| `site/data/logos.json` | Organiser logos: `{key: data URL or image URL}`, referenced by an item's `logo` |
| `site/data/photos.json` | Card photos: `{item id: data URL or image URL}` (`ef` is the fallback for every `ef*` id) |
| `site/tiles/*.pmtiles` | Basemap vector tiles (Overture Maps / OpenStreetMap), read with HTTP range requests |
| `site/fonts/` | Map label glyphs |
| `site/lib/` | MapLibre GL and PMTiles libraries |
| `data/sources-registry.json` | Every source a sweep must check: URLs, fetch route and fallbacks, cadence, `src` values and id prefixes, last item count |
| `data/sweep-reports/` | One coverage report per sweep (`<date>.md`), made by `tools/sweep_report.py` |
| `data/crawl/` | Raw crawl of 14 Dec 2026 (396 events and places, 1,598 playgrounds), not yet shown on the site |

## Listing item shape (`site/data/listings.json`)

```
{id, cat, t, kind: "event"|"place", venue, town, lat, lon,
 a: [minMonths, maxMonths], io: "in"|"out",
 s: [{from: "YYYY-MM-DD", to, time}], price, d, src, url, lang, logo}
```

`cat` is one of parents, play, museum, music, swim, animals, xmas, fair, party.

A scraper only needs to rewrite the JSON files in `site/data/` and push to `main`; the site redeploys by itself.

## Run locally

The map tiles need a server that supports range requests, for example:

```
npx http-server site -p 8080
```

## Tools

- `tools/merge_site_data.py <export dir> [keep ids...]` merges a crawl export (listings.json, photos-add.json, logos-add.json) into `site/data/`.
- `tools/port_mockup_app.py <mock-up app.js> site/app.js` converts the design mock-up's app.js to the live site's (PMTiles loading, Sources link, extra categories, image fallbacks).

## Source sweeps

Every sweep checks every source in `data/sources-registry.json` that is due for its cadence
(daily: event agendas; monthly: all active sources; quarterly: also parks, the playground layer
and the checked-but-unused sources). After crawling, write a run file (format in the docstring of
`tools/sweep_report.py`), then:

```
python3 tools/sweep_report.py /mnt/project-files/data/sweep-runs/<date>.json        # report, before merging
python3 tools/add_site_items.py <new items.json>                                    # merge new items
python3 tools/sweep_report.py /mnt/project-files/data/sweep-runs/<date>.json --update-registry
```

The report flags any source that was not checked, failed, returned 0 or dropped by more than half,
plus blocked ids, unclaimed items and likely duplicates. New items take their source's id prefix.
