# Sweep coverage report, YYYY-MM-DD

<!-- Made by tools/sweep_report.py. Don't fill this in by hand: write a run file and run the script.
     This file only shows the layout every report follows. -->

Optional note from the run file (e.g. "Daily run, PC browser offline so PC sources skipped").

- Cadence: **daily | monthly | quarterly** (N sources due)
- Items found: **N**, new (not on the live site): **N**, live site before merge: N
- Sources checked OK: N of N due; failed: N; not checked: N
- Flags: **N**

## Flags

- **Source name**: NOT CHECKED | FAILED | RETURNED 0 | DROPPED 60% (note from the run file)

## Sources

| Source | Cadence | Status | Route | Found | New | Last count | Change | Flag |
|---|---|---|---|---|---|---|---|---|
| Eltereforum (...) | daily | ok | pc-browser | 120 | 4 | 118 | +2 |  |

## New items

| Id | Title | Town | First date | Source |
|---|---|---|---|---|
| ef-1234abcd | Play group | Hesperange | 2027-01-08 | eltereforum |

## Checks

- Blocked ids in the results (merged duplicates, never re-add): none
- Ids that appear twice in the results: none
- Items no registry source claims: none
- Likely duplicates to merge before publishing: none

Made by tools/sweep_report.py from YYYY-MM-DD.json against data/sources-registry.json.
