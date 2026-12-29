# Atlas: how it is built

The Atlas (`#atlas`) replaces the separate Map, Listen and Patterns pages on screens wider than 940 px. Narrower screens keep those pages for now. Everything runs in the browser from static files, without a build step.

## One state, three views

`AT` in `atlas.js` holds the place, station, second station, layers, hour, period, species and camera. Globe, 2D map and Data read the same object, so changing the view changes nothing else. The address bar carries the state (`#atlas?l=birds&s=bw3749&h=499573`). Older addresses (`#map`, `#patterns`, `#listen`) open the matching state.

| File | Does |
| --- | --- |
| `atlas.js` | State, address, layout, camera, five scales, timeline, first steps, both map engines |
| `atlas-layers.js` | Layer list, loading, drawing, legend |
| `atlas-panels.js` | Search, station, comparison, layer, radar profile, listening dial, species, place, area, help |
| `atlas-work.js` | Data workspace: Patterns, hours, species of the period, sources and method |
| `globe.js` | Light pixel globe on a 2D canvas: Home, second globe in comparisons, Data overview, fallback |
| `atlas-data.js` | Land pixels, station coverage counted on 28 December 2026, radar night of 1 to 2 October 2026 |
| `atlas-countries.json` | Country shapes, Natural Earth 1:110m |
| `home.js` | Home and Host a station |

## Five scales

World, region, country, city and surroundings follow the zoom. Each border has a margin of 0.25 zoom levels, so controls do not flicker when somebody stops on it. A layer that has nothing at the current scale stays selected and says where it can be seen.

## Two engines

[MapLibre GL JS](https://github.com/maplibre/maplibre-gl-js) 6.23.1 draws the globe and the flat map. It is stored in `vendor/maplibre` and loads only when the Atlas opens. If WebGL 2 is missing, if the browser draws without a graphics card, or if the files are opened from a disk, `globe.js` and Leaflet take over. All panels, the timeline, Patterns and exports work the same.

If frames take longer than 42 ms while the globe moves, the Atlas lowers the resolution first and simplifies the night shading second.

## Libraries looked at

| Library | Decision |
| --- | --- |
| MapLibre GL JS, BSD-3-Clause | Used. One engine for globe and flat map, vector tiles, labels from our own font |
| Leaflet, BSD-2-Clause | Kept for the fallback and the earlier tools |
| deck.gl, three.js | Not needed. MapLibre draws every layer we have |
| Turf | Not needed. Distance, circle and point in polygon already exist in a few lines |
| PMTiles | Not needed while OpenFreeMap serves the tiles. A good next step for an exhibition without internet |
| wavesurfer.js, D3 | Not needed. The sound picture and the signal lines were already ours |
| CROW | Studied for how it shows radar data. No code copied |

## Kinds of evidence

The panel of each layer names its kind: automatic detection, model estimate, satellite or radar measurement, documented records, movement, network, or simulated. Migration is shown only from weather radars (movement). GBIF squares by month show where a species was documented. No line ever joins two detections.

## Measured on 29 December 2026

Chrome in a cloud machine with 2 processor cores and no graphics card, 1440 × 900. Loading was limited to 10 Mbit/s with 40 ms delay and a processor slowed four times, median of three runs, external services replaced by test answers.

| | Own files, compressed | First content | Largest content |
| --- | --- | --- | --- |
| Home 0.4.0 | 607 kB | 0.3 s | 1.1 s |
| Home, this branch | 701 kB | 0.3 s | 0.9 s |
| Atlas, this branch | about 1.05 MB | 0.3 s | 0.9 s, globe after 1.6 s |

Home globe while dragging: 60 frames a second. The full globe drawn by the processor alone reached 3 to 8 frames a second in two runs, which is why such browsers get the light one. **Not measured:** the full globe on a real graphics card. External tiles, sounds and photos come on top of the sizes above.

## Not done yet

- Phones and tablets keep the earlier pages.
- `ETERIS-offline.zip` still holds version 0.4.0.
- No test on Safari, Firefox, a touch wall or with a screen reader.
