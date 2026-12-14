# Sources crawled (14 Dec 2026)

| Source | URL | What it covers | Entries | How it was read |
|---|---|---|---|---|
| Eltereforum (10 parents' forums + partner organisers) | https://eltereforum.lu/en/notre-agenda | Baby and parent groups, walks, talks | 119 | Agenda pages (?page=N) and activity detail pages; forum addresses from /en/nos-adresses |
| Sitraka family calendar | https://sitraka.lu/events/family | Christmas markets, carnival balls and parades, commune events, border region | 71 | ICS calendar feed (/calendars/family.ics), then each organiser's page |
| Supermiro guides (good spots) | https://www.supermiro.lu | Indoor play, parks and playgrounds, farms, pools, museums | 61 | Curated guide pages and spot pages |
| Luxembourg City Tourist Office | https://www.luxembourg-city.com/en/what-s-on | Shows, concerts, cinema, workshops in the capital | 56 | Event listing filtered to kids, family and young audiences; structured data (JSON-LD) on each event page |
| Supermiro kids events | https://www.supermiro.lu | Workshops, Santa visits, courses, exhibitions | 19 | Sitemap (sitemap.xml) filtered to the "kids and teens" section |
| Curated permanent places (official sites) | Each venue's own website | Pools, ice rinks, museums, castles, indoor play, libraries, animal parks | 70 | Opening hours and prices from official pages; coordinates from Overture Maps |
| Overture Maps places (OpenStreetMap, Meta, Microsoft and others) | https://overturemaps.org | Coordinates and addresses for places | used for coordinates | Open data files (Parquet), release 2026-11-18 |
| Overture Maps land use (OpenStreetMap) | https://overturemaps.org | Public playgrounds | 1,598 (separate file) | Open data files (Parquet), class "playground" |
| Official event and venue pages | about 40 sites, e.g. theatre.esch.lu, neimenster.lu, kinneksbond.lu, cape.lu, theater-trier.de, staatstheater.saarland, thionville.fr, saint-nicolas.nancy.fr | Photos, prices, times | used for detail and photos | Page images and og:image |

Total: 396 events and places plus 1,598 playgrounds. Dates and prices are copied from the organisers' pages and can change, so always check the official page before going.

## Added in the second sweep (14 Dec 2026, afternoon)

| Source | URL | What it covers | Entries added | How it was read |
|---|---|---|---|---|
| ECHO national events agenda (audience: kids) | https://www.echo.lu/en/experiences?audiences[]=kids | Commune, venue, museum and library events that organisers publish to the national agenda: Rotondes, Philharmonie, Kulturhaus Niederanven, Mierscher Theater, CAPE, Kinneksbond, Konschthal Esch, Kannermusée PLOMM, ErwuesseBildung, Diekirch museum, Cinema Paradiso and more | 47 (after removing duplicates) | Event listing pages and structured data (JSON-LD) on each event page |
| visitluxembourg.com (incl. Éislek, Mullerthal, Moselle, Minett and Guttland tourist offices) | https://www.visitluxembourg.com/experience-luxembourg/activities-with-children | Museums, farms, pools, nature centres, climbing, parks | 52 places + 8 events (after removing duplicates) | Listing pages and structured data on each place and event page |
| Initiativ Liewensufank | https://www.liewensufank.lu/de/our-courses/ | Baby massage, PEKiP, Pikler, toddler yoga, toddler groups | 6 | Course pages |
| d'Coque swimming lessons | https://coque.lu/en/le-centre-aquatique/swimming-lessons | Baby swimming from 8 weeks | 1 | Course page |
| Shopping centres | Overture Maps places + centres' own websites | 24 shopping centres (new category) | 24 | Open data + official pages |
| Indoor play sweep | luxtoday.lu, visitluxembourg.com, official sites | Play centres, trampoline parks, play cafés (LU + border) | 14 | Guide pages + official sites |

Not crawled: Facebook and Instagram (they need a login). Trifolion had no children's shows in this period. Kannerschlass and Natur&Ëmwelt do not publish an agenda that can be read automatically; their family events mostly appear in ECHO.
