# Changelog

Versions follow [semantic versioning](https://semver.org/). Each release has a matching Git tag, such as `v0.2.0`.

## Unreleased · branch `atlas-observatory`, for review

A preview of 0.5.0. It is not on the public website. [How the Atlas is built](docs/ATLAS.md).

### Added
- Atlas (`#atlas`) for wide screens: an interactive globe, a flat map and a data workspace over the same place, time and layers. Five scales from the world to the street, search for cities, countries, stations and species, one timeline with playback.
- Layers in six groups, with a second one as an outline. New: one species by month (GBIF), one night of migration from 64 weather radars with a height profile (Aloft), PM10, NO₂, humidity and wind arrows (Open-Meteo), all listening stations and the land without any.
- Listening as a tuning dial: recordings of the last three hours ordered from west to east, with volume, previous and next.
- Species panel with distribution by month and a way back to the same recording.
- Two globes when compared cities lie on opposite sides of the Earth. Equal areas A and B with their stations and limits.
- "What is known here" for any place, with three outcomes: usable data, uncertain, or a gap that the visitor has checked.
- Tables of hours and species with CSV, and a list of sources with the kind of evidence.
- Host a station (`#host`) and a button for it in the header.
- The wheel moves scale by scale towards the place under the pointer: world, continent, country, city, street. The filters and the panel follow the scale.
- Birds over the 64 radars at the measured height and in the measured direction, columns at stations and posts for stations, in both map engines. The radar data and its CSV now hold the mean flight height.
- The globe travels from Home to the Atlas, unrolls into the flat map, and panels and lists move to their place.
- The globe for computers without a graphics card zooms from the world to a street.
- Migration routes of 49 tagged birds of 16 species: where each one flew day by day, where it stopped and for how long, dates of leaving and arriving, distance, and a chart of latitude through the year. One bird in two years or two species side by side. CSV.
- Two dates side by side in every layer that has time, with the biggest changes in the panel and two columns on the map.
- 59 radar nights of April and October 2026 beside the hourly night.
- Relief, built-up land, woods and municipal borders on the map, the outline of 109 cities, and buildings seen from the side in both engines.
- City view seen straight from above. Animals in the air and what surrounds them (light, noise estimate, greenery, water, stations) can be shown together in any number, with a sentence on what goes with what, places worth a look, the year by month, and how it was counted.
- Every town with 5,000 people and more opens, from the map, the wheel or the search.
- At the other scales a second layer joins the first with one click.
- Settings: less motion, save data, simpler picture. Reset for the next visitor, and `?expo=1` for exhibitions.

### Changed
- Land squares are rebuilt from repaired country shapes: no false squares between 65 and 72 degrees north, a complete Antarctica, and Europe ends at the Urals. Small countries are counted in their own continent.
- Temperature, humidity, wind, dust, nitrogen dioxide, records of a species and the distance to the closest station are continuous colour in place of squares. Weather comes from the full 13 km grid, air quality from 11 km in Europe and 44 km elsewhere.
- Two layers can be compared on one map with a line that can be dragged, and bird calls stand above the colours with both numbers.
- Land is drawn as land on every globe and map.
- Country names and borders on the globe at continent scale, and night shading only for layers read by the hour.
- Data and methods lists every source of the Atlas. About says what works today. Both use the full width.
- Home has one real bird's year, day by day.
- The menu, the globe, the search and the timeline share one middle line, with more room around the globe.
- Listening stations are told by country, a column with a number, in place of the green squares that covered the map.
- Home opens with a globe of live stations and both main actions. It shows one real recording and one real pair of signals.
- Menu: Home, Atlas, Field guide, Take part, Data & methods. Map, Listen and Patterns live inside the Atlas and their old addresses still work.
- Every recording says whether it is recent or historical, and where an answer goes before it is given.

### Fixed
- The Atlas opens in windows from 861 px wide, such as half a screen or the side pane of another program. Before, such a window got the earlier map and kept it after it was widened.
- One lost connection no longer removes the street map for the whole visit. The land stays drawn and the map comes back. Lost questions to GBIF and NASA are asked again.
- Turning the wheel on a town from far away and then once more stays in that town. Before, the second turn could land twenty kilometres away.
- A request to a slow service ends after 12 seconds instead of waiting without a message.
- Places over Africa and the Pacific near 17° south were named Fiji, and places in the far north Russia, because of borders that cross the date line.
- The height profile of a radar said "above the ground". The source gives heights above sea level.

## 0.4.0 · 2026-12-29

The website now starts from real public stations.

### Added
- Map: live BirdWeather stations near 36 cities in the same interface as the demonstration. Search for any place, open a station, read 24 hours of birds, bats, insects, sound, light, temperature and weather, hear a recording with its sound picture, compare two stations and download the hours. Cities without a station are named as gaps.
- Listen (`#listen`): one recording from a live station, a question and a place for your answer. Answers stay in the browser until the visitor sends them as a public GitHub issue.
- Patterns with real stations over 1, 7 or 14 whole days. Each answer has a 95% range from 500 draws of whole days. A shared link always opens the same days.
- `ETERIS-patterns.py` repeats the result from the downloaded CSV. In five test cases it matched the website to four decimals.
- Worked example (`#example`): do louder hours have fewer bird calls? Six stations on six continents, all results shown.
- Species pages for any species that a real station names, with recordings from that station.
- "How far can you trust this?" on every real station: device, working hours, confidence threshold, position accuracy.
- Bats as a twelfth demonstration signal, with three explained links in Patterns.
- Home: a stop button for the moving map, a live recording and a short text on what is real and what is not.

### Fixed
- Patterns used values that had been scaled and cut for the drawing. They now use the values that are written in the CSV.
- Past days used today's UTC offset. Every hour now uses the offset of its own date, summer time included.
- Patterns saved only the first place when two were compared. Both are now in the file.
- Home showed links from 72 hours but opened 7 days. Both use the same period now.
- Yearly charts skipped hours. They now use every hour.
- Hourly bird counts are checked against repeated days, and days before a station was moved are left out. We found both problems while preparing the worked example.
- Patterns: the explanation fits the link on the screen and says so when a link turns around after day and night are set aside.
- The site always opens in the light theme. The dark theme appears only after a visitor chooses it.

### Changed
- "All life together" is no longer a sum. Birds, bats and insects are three separate bars, because their counts cannot be added.
- Orange no longer means three different things. Birds, bats and insects have their own colours, tested for colour blindness. The demonstration mark is neutral.
- The menu has six places on a wide screen: Map, Listen, Patterns, Field guide, Take part, Data.
- The earlier real-data map with satellite, radar and species layers moved to `#layers`. Links shared before still open it.
- Map: one signal picker with three groups. Names appear only where they fit.
- Shorter texts on Home, Patterns, Field guide and Take part. Patterns gives the answer before the chart.
- Phones: one rule for button rows, more space above headings than below, compact tables.
- English and Lithuanian texts rewritten in plainer language. 16 Lithuanian bird names added from the BirdWeather species list.

## 0.3.0 · 2026-12-28

### Added
- The files of the 0.2.0 website are kept in `old-version-0.2.0/`. Its addresses open the current website.
- One worldwide demonstration network: 36 stations, 11 signals in three groups (life, waves, particles and weather), regional species, realistic gaps. Always labelled, also in downloads.
- Map: demonstration and real public data behind one switch. Choose a signal, move through 24 hours, open a station. On phones the map and the list switch.
- Patterns: compare any two signals at any station, with the daily rhythm taken away, a second place or an earlier period, and CSV.
- Field guide: chapters on life, waves and particles, 28 species, a sound masking exercise and a real recording from today.
- Take part: six starting points and a 45-minute lesson in English and Lithuanian.
- Full Lithuanian version. The language button keeps the page.

### Changed
- New visual system: Host Grotesk, one green, stripes whose thickness is always a value. Leaflet, the typeface and the world outline are now served from this repository.
- Kaunas is one station among many and part of the history on About. The real map opens on the whole world.
- Going back from a station keeps the map position. Recordings come before weather estimates.
- `#day`, `#city`, `#insights` and `#study` open Patterns. `#wildlife` opens the Field guide. `#review` opens `#actions`. `#detections` opens `#library`.
- The 2023 Kaunas noise model is labelled as a model, not as simulated data.

### Not updated
- `ETERIS-offline.zip` is a snapshot of 0.3.0. Real stations, their recordings and street maps need a connection.
- README, ROADMAP and AGENTS still describe Kaunas as the demonstration city.

## Earlier changes on main

### Changed
- Explain the prototype, distinguish sample data, and link to a Lithuanian classroom exercise, printable plan, privacy notes and public feedback.
- Add a country filter, keyboard-friendly directory, a 50 km BirdWeather check against loaded reports and time zone information in exports.
- Add audio loading feedback, accessible mobile navigation, responsive source tables and an owner demo with a fictional address.
- Refresh the offline snapshot. Network sources and the large NODE kit require internet access.
- Home starts with one action and two signals. Light, radio, air dust and insects open on request.
- Atlas opens on Kaunas and its neighbours. One button shows the whole world. Time range, reload and layers moved to More data.
- Atlas says when no public bird station reports from Kaunas and names the nearest one.
- Radio opens with one recent station recording and a Listen button. Other ways to listen moved below.

## 0.2.0 · 2026-12-28

### Added
- About: the history of Kaunas radio and the Sitkūnai station, with sources.
- Atlas and Radio: station history, species maps and daily comparisons.
- A version number in the footer that links to this file.

### Not updated
- `ETERIS-offline.zip` does not include the new About section or the version number.

## 0.1

Earlier prototype, kept as `ETERIS-open-observatory-v0.1.zip`.

## How to release
1. Add the changes to this file and update the version in the `index.html` footer.
2. Raise every `?v=` number in `index.html`, so browsers load the new files.
3. Merge to `main`. GitHub Pages publishes it.
4. Create a GitHub release with the tag `vX.Y.Z` and check the public site.
