# Changelog

Versions follow [semantic versioning](https://semver.org/). Each release has a matching Git tag, such as `v0.2.0`.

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
