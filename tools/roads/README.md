# Road network for the car reach area

`site/data/roads.bin.gz` is the drivable road network that `site/reach-worker.js` routes over in the browser.
Built from Overture Maps transportation segments (release 2026-11-18.0, OpenStreetMap data):

    python3 tools/roads/fetch.py inner 5.6,49.35,6.65,50.25 motorway,trunk,primary,secondary,tertiary,unclassified,residential,living_street
    python3 tools/roads/fetch.py outer 4.8,48.55,7.5,50.85 motorway,trunk,primary,secondary
    python3 tools/roads/fetch.py mid 5.1,49.1,7.2,50.55 tertiary,unclassified
    python3 tools/roads/build.py ""                      # -> /tmp/iso/graph.npz (speeds: speed limit x 0.8, else road-type default)
    python3 tools/roads/clean.py /tmp/iso/graph.npz /tmp/iso/g2.npz 4   # keep the main connected network, 4 s per junction
    python3 tools/roads/pack.py /tmp/iso/g2.npz 1e4 site/data/roads.bin.gz

Needs pyarrow, shapely, numpy, scipy. Checked from Luxembourg City (no traffic): Ettelbruck 29 min, Esch 22, Mersch 21, Trier 44, Metz 57.
