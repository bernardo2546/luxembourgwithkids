# LuxembourgWithKids data (crawl of 14 Dec 2026)

## kids-listings.json
`{meta, listings[]}` with 396 events and places, covering 14 Dec 2026 to about 20 Mar 2027 plus permanent places.

Fields on each listing:
- id, kind (`event` | `place`), cat, sub (finer type, e.g. playground, farm, cinema, baby-swimming, carnival)
- title, organiser, description, lang (session languages, Eltereforum only)
- venue, address, town, country (LU/DE/FR/BE), lat, lon
- sessions: [{from, to, time, dow?, except?}] (dates are ISO; places get one session spanning the period with opening hours in `time`)
- ageMonths: [min, max]; io: `in` | `out`
- price (raw text), priceBand: `free` | `under €10` | `€10 to €20` | `€20 to €40` | `€40 and over` | `unknown` (band uses the cheapest € amount)
- url (official page), photos (0-2 image URLs, hotlinked from the official page or Supermiro / Luxembourg City Tourist Office), logoUrl (site favicon or logo), source

Categories: parents, play, museum, music (shows/theatre/concerts/cinema), swim, animals (outdoors: parks, farms, zoos), xmas, fair, party (carnival), plus two new ones: **library** and **sport**.

Mapping to the mock-up's data.js: t=title, d=description, s=sessions, a=ageMonths, src=source, logo=logoUrl.

## playgrounds.json
1,598 public playgrounds (1,268 in Luxembourg, rest in the border region) from Overture Maps land use (OpenStreetMap). Same core fields (cat `animals`, sub `playground`), town = nearest locality, no photos or hours.

## Sources
Eltereforum agenda (all 10 forums + partner organisers), Luxembourg City Tourist Office what's-on (kids/family/young audiences), Sitraka family calendar (Christmas markets, Kannerfuesbal balls, carnival, border events), Supermiro kids events and good-spots, Overture Maps places and land use, and official venue/commune/theatre pages for photos and details.

## Caveats
- 74 listings have no photo yet (mostly carnival balls on commune pages, libraries, some pools).
- 123 listings have price band `unknown` (organiser does not publish a price, or "check website").
- Baby facility info is not included. Dates were correct on the source pages on 14 Dec 2026 but should be rechecked before launch.
