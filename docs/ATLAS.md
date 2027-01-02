# Atlas: how it is built

The Atlas (`#atlas`) replaces the separate Map, Listen and Patterns pages on screens wider than 860 px. Narrower screens keep those pages for now, and a window that is widened opens the Atlas at the address it was given. Below 1060 px, from a country inwards, only one of the two side columns is open at a time. Everything runs in the browser from static files, without a build step.

## One state, three views

`AT` in `atlas.js` holds the place, station, second station, layers, hour, period, species and camera. Globe, 2D map and Data read the same object, so changing the view changes nothing else. The address bar carries the state (`#atlas?l=birds&s=bw3749&h=499573`). Older addresses (`#map`, `#patterns`, `#listen`) open the matching state.

| File | Does |
| --- | --- |
| `atlas.js` | State, address, layout, place names, timeline, first steps, the MapLibre engine |
| `atlas-zoom.js` | The camera: five scales, flights, wheel and trackpad, the outline of the next place, filters that follow the scale, the globe that travels from Home |
| `atlas-air.js` | Everything that stands above the ground: columns, station posts, birds over radars. One canvas over either engine |
| `atlas-lite.js` | The engine without a graphics card: a canvas globe that zooms and unrolls, with OpenStreetMap pictures from a country inwards |
| `atlas-layers.js` | Layer list, loading, drawing, legend |
| `atlas-city.js` | The city view: animals, surroundings, links between them, places worth a look, and the names of towns |
| `atlas-field.js` | Surfaces: reads the open weather and air grids, draws them as continuous colour in both engines, the line between two surfaces, numbers at cities |
| `vendor/omfile` | Reader for those files, [@openmeteo/file-reader](https://github.com/open-meteo/typescript-omfiles) 0.1.0-alpha.1 and its decoder, MIT |
| `atlas-panels.js` | Search, station, comparison, layer, radar profile, listening dial, species, place, area, help |
| `atlas-work.js` | Data workspace: Patterns, hours, species of the period, sources and method |
| `globe.js` | Small globe on a 2D canvas: Home, second globe in comparisons, Data overview |
| `atlas-data.js` | Land pixels, station coverage counted on 28 December 2026, radar night of 1 to 2 October 2026 |
| `atlas-countries.json` | Country shapes, Natural Earth 1:110m. `europe` holds the line between Europe and Asia (the Urals, the Ural river, the Caspian Sea, the Turkish straits) and `parts` the two halves of Russia, Kazakhstan and Turkey |
| `home.js` | Home and Host a station |

## Five scales

World, continent, country, city and street. One turn of the wheel moves one scale towards the place under the pointer, and the outline of that place shows before the wheel turns. While the pointer rests, it keeps meaning the same place, so four turns over Vilnius lead from the world to Vilnius. A trackpad swipe counts as one turn, a pinch zooms freely, `+` and `−` do the same as the wheel, and `0` returns to the world. Flights follow van Wijk and Nuij (2003).

The list of layers holds what says something at the present scale (`on` in `LAYS`). The rest is one click away. A layer that has nothing more to say hands over to its closest relative and comes back on the way out: radar migration to birds at stations, city lights to light sensors, haze to PM2.5, land without stations to stations, migration routes to stations. With no layer chosen, a continent shows migration routes over Europe and Africa and the listening stations elsewhere. From a country inwards it shows the stations.

The globe, the menu, the search and the timeline share one middle line. Opening a panel does not move the globe.

## The city view

From the city scale inwards the map is seen straight from above and the list on the left changes to two groups that can be switched on together in any number. **Animals in the air**: birds, swifts and swallows, bats, butterflies, moths, bees, hoverflies, dragonflies. **What surrounds them**: light at night, traffic noise, greenery, water, listening stations. Temperature, humidity, wind, dust, NO₂ and ozone are the same across a whole city in the open models, so they stand in one line under the map. The address keeps the choice (`o=` animals, `f=` surroundings). Layers chosen at other scales wait and come back on the way out.

Every town with 5,000 people and more opens: 58,661 places from GeoNames in `data/towns`, one small file per country. Names on the map, the wheel and the search all lead there. The search also asks the Open-Meteo place service, so smaller places can be found.

What the visitor sees and how it is made:

- **Records.** GBIF occurrences within 8 km of the centre with an exact place (100 m or better), the last five years. The service gives the newest first, so pages are read at even steps through all of them. The same species on one day in one place counts once.
- **Noise.** An estimate, not a measurement. Each class of street in OpenStreetMap has a typical level at ten metres (77 dB for a motorway, 61 dB for a tertiary street), and the level falls with distance. Traffic counts, buildings and hills are left out.
- **Greenery and water.** From OpenStreetMap: woods, grass, parks and wetland averaged over about 70 m, and the distance to rivers, lakes and the sea.
- **Light.** NASA Black Marble 2016, half a kilometre fine. Inside Paris the 163,293 lamps that the city publishes with their lumens replace it. The two are never mixed on one scale.
- **Links.** People record animals where people walk, so a map of records alone would show parks and paths. Each record is therefore ranked among other records of the same season in the same city: insects among other insects, swifts and swallows among other birds, birds as a whole among insects, bats among all animals. A weather value is first turned into its difference from what is usual in that month at that hour. The dot is the mean rank, 50 means "like the others". The band is 99% wide, counts records of one day and place as one, and includes the uncertainty of the comparison. Only a dot whose band leaves the middle reaches the sentence. In a test with invented records without any link, 4 of 800 answers claimed one. A link is not a cause.
- **Places worth a look.** Suitable surroundings where others are recorded and this animal is not, places with this animal although the surroundings are unusual for it, and suitable surroundings where nobody has looked.
- **Through the year.** Records by month. A change is named only when the share of this animal among all comparable records of a season differs clearly between last year and the four before.

GBIF answers about one question a second. Questions wait in a line, a lost one is asked again after 3, 6, 12 and 20 seconds, and answers stay in the browser for a week. If the street map is lost, the land stays drawn from Natural Earth and the map is asked for again until it answers.

## What stands above the ground

Temperature, humidity, wind, dust, nitrogen dioxide and the distance to the closest station are surfaces: continuous colour with a fixed scale, so the same colour means the same value in every place and hour. Numbers stand at the largest cities of the view and under the pointer. Records of one species are a density. Two surfaces, or one surface at two hours, or one species in two months, share the map with a line between them that can be dragged. Stations drawn over a surface say both numbers.

Columns stand on their station and grow with the value, in the same six steps as the flat squares. Stations are posts. Birds are drawn over the radar that counted them: one for up to 100 animals per kilometre and hour (up to 400 from the whole world), at most 24. The stem ends at the mean height above sea level, weighed by how many flew at each height, 0.05 pixels for a metre. They face the measured direction and their short movement only shows that direction. They stay over their radar, so nothing suggests a route between two radars. An hour without a usable profile has a dashed square and no birds. "Simpler picture" in the settings brings back flat marks and arrows, "Less motion" keeps the birds still.

## Migration routes

`atlas-tracks.js` reads 49 tagged birds of 16 species and turns every bird and year with at least 100 known days into a journey from July to June. Every point is a real position, one a day. A silence longer than four days leaves a gap in the line, and a bird without a signal shows a dashed square at its last known place. No two birds are ever joined.

A stay is three days or more within about 55 km. The summer place is where a bird spent most of May and June, the winter place where it spent most of December and January. When it wandered in winter, a wider circle of 420 km is used. The autumn journey runs from the last day at the summer place to the first day at the winter place, the spring journey the other way. If the source leaves out the nesting months, the end is open and the panel says "before" or "after". Distances add up daily steps, so the true way is longer. Four journeys were worked out again with a separate script from the unrounded positions and differed by less than 1%.

Stops of all shown birds within 140 km stand as one column, as high as the days spent there. A species with many years shows the fullest journey of each bird first. Two years of one bird, or two species, can be drawn in two colours. The CSV holds every daily position on the map with its source.

## Two dates

Every layer with time can hold a second date: days for the routes, months for one species, hours or nights for the radars, hours for stations and models. The second date is blue on the timeline, on the map and in the panel, and it can be dragged. Stations and radars show two columns side by side.

## The ground

From a country inwards both engines draw the same map from OpenFreeMap vector tiles: built-up land, woods, fields, parks, water, streets, municipal borders, relief and, in the station view, buildings with the height that OpenStreetMap gives. In the light engine `atlas-tiles.js` draws the tiles in a worker and `atlas-ground.js` places them, seen from the side at a fixed angle. The border of 109 cities is drawn over it and the land outside is a little paler.

Coverage is told by country: a column for the number of stations and small dots for the 2° cells where they are.

## Two engines

[MapLibre GL JS](https://github.com/maplibre/maplibre-gl-js) 6.23.1 draws the globe and the flat map. It is stored in `vendor/maplibre` and loads only when the Atlas opens. If WebGL 2 is missing, if the browser draws without a graphics card, or if the files are opened from a disk, `atlas-lite.js` takes over. Leaflet carries only pictures from other services there, such as rain radar. Both engines receive the same camera, marks and raised objects. All panels, the timeline, Patterns and exports work the same.

If frames take longer than 42 ms while the globe moves, the Atlas lowers the resolution first and simplifies the night shading second. The light engine leaves out borders and names during a flight when frames take longer than 38 ms.

## Libraries looked at

| Library | Decision |
| --- | --- |
| MapLibre GL JS, BSD-3-Clause | Used. One engine for globe and flat map, vector tiles, labels from our own font |
| Leaflet, BSD-2-Clause | Kept for picture layers in the light engine and the earlier tools |
| deck.gl, three.js | Not needed. MapLibre draws every layer we have |
| Turf | Not needed. Distance, circle and point in polygon already exist in a few lines |
| PMTiles | Not needed while OpenFreeMap serves the tiles. A good next step for an exhibition without internet |
| wavesurfer.js, D3 | Not needed. The sound picture and the signal lines were already ours |
| CROW | Studied for how it shows radar data. No code copied |

## Kinds of evidence

The panel of each layer names its kind: automatic detection, model estimate, satellite or radar measurement, documented records, movement, network, or simulated. Migration is shown from tracking devices on birds and from weather radars (movement). GBIF squares by month show where a species was documented. No line ever joins two detections or two birds.

## Measured on 29 December 2026

Chrome in a cloud machine with 2 processor cores and no graphics card, 1440 × 900. Loading was limited to 10 Mbit/s with 40 ms delay and a processor slowed four times, median of three runs, external services replaced by test answers.

| | Own files, compressed | First content | Largest content |
| --- | --- | --- | --- |
| Home 0.4.0 | 607 kB | 0.3 s | 1.1 s |
| Home, this branch (30 December) | 730 kB | 0.3 s | 1.1 s |
| Atlas, this branch (30 December) | about 1.05 MB | 0.3 s | 1.2 s, full globe after 2.1 s, a light one from the start |

Home globe while dragging: 60 frames a second. Light engine on 30 December 2026: 60 frames a second during flights, over streets with buildings, with birds over 64 radars and while the routes play, 15 to 30 on a processor slowed four times. The routes (about 37 kB), the radar nights (14 kB) and the city borders (40 kB) are read only when they are needed or when the page has been quiet for a while. They are not in the table. The full globe drawn by the processor alone reached 3 to 8 frames a second in two runs, which is why such browsers get the light one. **Not measured:** the full globe on a real graphics card. External tiles, sounds and photos come on top of the sizes above.

## Not done yet

- Phones and tablets keep the earlier pages.
- The city view has no real traffic counts, no measured noise and no radio field. Paris traffic by hour, the EEA noise contours and the French field strength measurements are open and could fill these.
- The city view has been used with a mouse and a keyboard only, in the light theme.
- `ETERIS-offline.zip` still holds version 0.4.0.
- No test on Safari, Firefox, a touch wall or with a screen reader.
