# Changelog

Versions follow [semantic versioning](https://semver.org/). Each release has a matching Git tag, such as `v0.2.0`.

## Unreleased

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
