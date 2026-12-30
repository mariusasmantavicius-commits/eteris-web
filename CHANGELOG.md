# Changelog

Versions follow [semantic versioning](https://semver.org/). Each release has a matching Git tag, such as `v0.2.0`.

## Unreleased

### Added
- Guided start (`#start`): five screens, one question and one large button on each. Listen to a recent recording, answer, see where the microphone stands, choose what to do next. If the stations do not answer, it says so and plays a reference recording.
- Home now explains the idea: what ETERIS is, one Kaunas day with four signals (demonstration), 1926 and 2026, and the station. The guide has a fifth screen about it.
- `#host` checks a Lithuanian town against the public stations that worked in the last 24 hours.
- Lithuania first: Home, Map and Listen start with the public stations in Lithuania and name the towns that have none within 50 km. "World" on the map opens all cities.

### Changed
- Small motions answer a touch: buttons press in, arrows move the way they lead, the guide slides forward or back, the listen button shows progress and sound bars, the 1926 to 2026 picture draws itself once. All are off for people who prefer less motion.
- The Kaunas day on Home and in the guide plays once by itself when it comes into view, stops at the first touch, has a handle with arrows, a time label, a sentence for each hour and a play button. No autoplay for people who prefer less motion.
- The website opens in Lithuanian. Use `?lang=en` for English. Older `?lang=lt` links still work.
- The main menu has three items: Listen, Map, Take part. Patterns, Field guide, Data and About are under More.
- Home is shorter. The moving demonstration map, the example day and the three example links are no longer there. The demonstration is still at `#map?m=demo`.
- Take part shows three choices first. The rest is under "More ways to help".

### Fixed
- Pictures are WebP: the station picture is 27 KB or 10 KB on a phone (was 93 KB), the three sound pictures 63 KB (were 466 KB), the Kaunas noise model layers far smaller.
- The demonstration dialog has a proper close button and a shorter text. The footer is dark, so it no longer merges with the section above.
- Patterns no longer says "clear link" when the link disappears once day and night are set aside.
- Pages say that sending an answer needs a GitHub account.
- The menu button has a name on phones.

### Added for the exhibition
- Exhibition screen (`?kiosk=1`, off for everyone else). It asks "Are you still here?" after 2 minutes without touch and then returns to the beginning, clearing the previous visitor's answers and settings. A bar says when live data is missing and offers the labelled demonstration. Links to other websites and downloads do not leave the page. Tested in Chromium with simulated touch and a cut connection. Not yet tested on a touch monitor, with live stations or with visitors.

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
