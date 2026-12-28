# Changelog

Versions follow [semantic versioning](https://semver.org/). Each release has a matching Git tag, such as `v0.2.0`.

## Unreleased

### Fixed
- Patterns: the explanation now fits the link on the screen. It no longer explains why something falls when it rises, and it says so when a link turns around after the daily rhythm is taken away.
- The site always opens in the light theme. It no longer follows the system setting, and the dark theme appears only after a visitor chooses it.

### Added
- Map: compare two places side by side, day and night on the map, all life together (birds, bats and insects) as the first view.
- Bats as a twelfth demonstration signal, with three explained links in Patterns.

### Changed
- Map: one signal picker with three groups instead of a sliding strip. Marks have five sizes, names appear only where they fit, and the highest place is named under the map.
- Home leads to the map, with the network running through 24 hours. Shorter texts on Home, Patterns, Field guide and Take part.
- Patterns gives the answer before the chart.
- Phones: one rule for button rows, more space above headings than below, compact tables, one typeface in every table.
- English and Lithuanian texts rewritten in plainer language, with common Lithuanian words in place of rare ones. The Lithuanian name of the Field guide is now Žinynas.
- README and ROADMAP describe the current worldwide website.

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
