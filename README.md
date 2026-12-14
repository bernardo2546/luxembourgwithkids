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
