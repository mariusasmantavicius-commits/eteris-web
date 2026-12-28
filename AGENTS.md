# ETERIS project handoff

For the next designer, developer or AI assistant working from a copy of this repository. Read [README.md](README.md) for the public vision and [ROADMAP.md](ROADMAP.md) for the five exhibition workstreams. The checklist describes intended outcomes. Check the running prototype to see what already works.

The [public preview](https://mariusasmantavicius-commits.github.io/eteris-web/) is GitHub Pages from main. The old chatgpt.site preview is retired. Verify Pages after deployment and rebuild the offline ZIP separately when shipping a new snapshot.

## What to preserve

The design connects a person hearing a call, someone who can interpret it and a person who knows the site. They might live in three different countries. Anyone can explore public records without owning equipment or representing an institution. A single person can choose to build and host a station.

The core interaction follows **one observation across views**. Keep the station, local time, selected interval, layers and detection ID together. Make it possible to return to the same comparison. Kaunas is the demonstration city. The broader design supports any participating city. A lighting intervention is one possible use case.

## Physical design and historical context

Read [NODE.md](NODE.md) before changing the object, Build copy or exhibition plan. Interpret Kaunas modernism through a specific interwar receiver and building. Use proportion, grille rhythm, transitions and restrained finishes. Avoid replicas. Lithuania’s radio centenary commemorates the broadcast from Kaunas on 12 June 1926. Freedom of knowledge exchange and movement for urban wildlife are the designers’ interpretation.

Keep one modular NODE. Separate existing flat, rail and post studies from proposed corner and roof parapet options. The gallery object is a 1:1 print with interchangeable finishes, no electronics and no blinking indicator. Only the separate screen runs the demo. For later field designs, prioritise a nearby power connection and minimal energy demand. Solar is conditional on measured feasibility. Do not present early files as the final enclosure or certified mounting hardware.

## Data and infrastructure first

Start with the question, place and time. Prefer reliable open data, then authorised feeds from existing stations and partner networks. Use open-source tools to integrate them. Check reuse rights separately for the code and the data. Preserve provenance and avoid counting the same source twice.

**Build is conditional.** Follow the [coverage decision in the roadmap](ROADMAP.md#check-coverage-before-suggesting-equipment). Use spatial fit, observation time, sampling, quality and permissions to decide per layer. Never infer coverage from a country or assume a missing API response means missing hardware. For the proposed interface, show what was checked, what is uncertain and what to do next. Label simulated coverage checks. Never claim access to an unverified network.

Test three outcomes before suggesting purchases. Adequate data should let the visitor proceed without a device. Uncertain coverage should trigger verification. A confirmed gap should lead to a compatible existing, shared or repaired instrument first. Recommend only missing modules, with a reason for each. Verify performance after reuse. Keep components replaceable and document repair and end-of-use options.

## First website task

When asked to continue the website without a narrower brief, start with a walkthrough of the existing Home and Atlas. For an audit, report findings only. For implementation, work on one task at a time.

1. Run the website from the repository root using the command in the README. Record the branch or snapshot, browser and viewport. Capture Home and Atlas before editing.
2. Enter through Home as a first-time visitor. Can you explain the purpose and find both Explore the Atlas and Check coverage? Record which controls already exist and where they lead.
3. In `#map`, search for a place. Inspect a BirdWeather station where available. Check detection filters, observation time, modelled weather and PM2.5, sharing and CSV export. Compare with a dashed simulated node. If the feed fails, record the failure and check the unavailable state. Never substitute demo detections.
4. Open `#day` separately. Choose a Kaunas study site and compare simulated noise and bird detections at one local hour. Check whether a visitor can identify both units, time, source and simulation status. Note the first point of confusion.
5. If implementation is requested, address the first confirmed obstacle in this path. Preserve the map and analytical controls. Test again on a phone, tablet and desktop. Record what changed and what remains unresolved.

**Pass condition:** A new visitor can choose a station without comparing anything, then add a second signal and describe one pattern and one uncertainty. The interface makes simulation labels visible before interpretation. Verify visitor comprehension with a person and label any automated checks separately.

## Proposed sequence after the first task

| Order | Work | Evidence of completion |
| --- | --- | --- |
| 1 | Atlas, Compare and Library | Follow a detection into the filtered archive and back without losing the selection. Check the exported CSV against the visible filters. |
| 2 | Radio | Switch between two clearly labelled demo locations. Previous playback stops. The species card distinguishes reference audio, recorded detections and published species range. |
| 3 | Contact prototype | From a detection, simulate an opt-in request and an owner reply, decline or disabled state. Use fictional content and send nothing externally. |
| 4 | Build | Start with the coverage result. Test both a no-purchase path and a gap-specific list of what to reuse, print, buy, connect and maintain. Show one adaptable ETERIS NODE. Dock and Field are earlier design explorations. |
| 5 | Exhibition rehearsal | Test touch interaction, keyboard navigation, audio, downloads, offline fallback and reset. Attach test evidence to the relevant roadmap items. |

This sequence is a suggestion for website work. In parallel, the team needs to arrange consultations and exhibition equipment early, test physical prints and document decisions for the report. Record actual responses, bookings, print trials and visitor feedback only when the team supplies evidence. The date in the roadmap is provisional.

## Visual and interaction direction

- Use the existing ETERIS wordmark and signal-line graphics. Start from the current palette in `style.css` (paper #f9faf5, ink #14251e, green #123e32, lime #cef481). Preserve the geometric lettering, flat controls and spacious layout. Avoid simulated 3D radio dials. Use grain or pixels sparingly outside labels and charts.
- Use sentence case and short English labels. Give scientific names enough horizontal space. Keep time, units and status readable at every width. Use text as well as colour to signal missing, simulated or uncertain data.
- Home should explain the benefit in one example. Atlas starts with a single place and optional comparison. Keep methods and advanced filters available on demand. A separate advanced mode is undecided.
- Suggested checks: phone 390 × 844, tablet 768 × 1024 and landscape, desktop 1440 × 900. On phones, keep the map visible above a compact detail panel. On larger screens, keep map and detail visible together where space allows. Test touch without hover, visible keyboard focus and no clipped or overlapping labels.
- Treat `eteris.svg`, the current interface and CSS as implementation references. Confirm any proposed rebrand with the team. The repository does not establish a final approved set of layouts for every screen.

## Code and evidence

**Redesign, 0.3.0.** `shell.js` holds the routes, menus and language. `air.js` is Home and Map, `air-tools.js` is Patterns, Field guide, Take part and the lesson. `net.js` generates the demonstration network and `species-data.js` its species. `air.css` is the design system. Earlier tools keep `style.css` in a lower cascade layer, restyled by `legacy.css` and translated by `lt.js`.

| Area | Inspect first |
| --- | --- |
| Script order and routes | `index.html`, `app.js`, `evidence.js`. Later scripts can replace earlier functions. Trace the active handler before editing. |
| Home, About and styling | `welcome.js`, `about.js`, `theme.js`, `style.css`, `eteris.svg` |
| Atlas and public sources | `observatory.js` handles `#map`. The old `#atlas` redirects there. Read [source limits](docs/DATA-SOURCES.md). |
| Coverage and owner simulations | `coverage.js`, `account.js` |
| Earlier maps, Kaunas demo and comparisons | `explorer.js`, `world.js`, `streets.js`, `city.js`, `periods.js`, `sunlight.js` |
| Radio, Library and Build | `radio-world.js`, `species.js`, `node-radio.js`, `library.js`, `wildlife/CREDITS.txt`, `ETERIS-NODE.zip` |
| Optional private recorder | `STATION.txt`, `station.py`. Keep the recorder private. It is separate from the public demo. |

Keep working routes including `#home`, `#map`, `#coverage`, `#about`, `#account`, `#station`, `#recorder`, `#atlas`, `#city`, `#day`, `#insights`, `#radio`, `#live`, `#library`, `#wildlife`, `#network` and `#build`. Check the browser console, media and download links. Public feeds and street maps may require connectivity. Show a clear unavailable state if a source fails.

**Current limits.** Atlas requests external data in the browser. BirdWeather names are automatic, recent lists may be capped at 100 and sampling effort may be unknown. GBIF provides occurrences. Radio uses BirdWeather recordings when supplied. Separate #tune examples use fictional detections and independent audio. Species maps sample up to 500 events. history.js compares daily model estimates. Library sample exports are separate from Atlas. Coverage scenarios, owner accounts and messages are demonstrations. The [persona walkthrough](docs/PERSONAS.md) and [scientist review](docs/SCIENTIST-GAPS.md) are desk research.

**Data rules.** Identify source, timestamp, time zone, units, sampling effort and gaps. Prefer live readings. Apply the tighter of the study freshness requirement and 24 hours to current readings, based on observation time. Mark older data as stale or historical. Keep sample, measured, modelled and reference data distinct. Never invent stations, timestamps or results to fill gaps. Detections do not count individuals or prove migration. Signal correlation does not establish causation.

**Scope.** The exhibition uses an interaction prototype and a physical mock-up. Live public streams, automated global ingestion, real accounts and messaging need separate technical and privacy decisions. Read [LICENSING.md](LICENSING.md) before reusing material. MIT covers original software and CC BY 4.0 covers specified original documentation. Preserve credits and confirm reuse terms before distributing third-party material.

## Public release boundary

Treat every branch, issue, pull request, asset and download here as public. Keep unreleased or confidential work in a separate private workspace outside this repository. A branch here is not a private workspace. Files sent to a browser can be inspected. Keep private logic and credentials off the public client.

Before committing, inspect staged files and archive contents, check permissions against LICENSING.md and exclude owner details, precise sensitive locations, raw private audio and unreleased designs. Do not copy entire working directories into downloads. Build archives from a reviewed list of public files. An ignore rule does not protect tracked files, forced additions or archive contents. Do not change licences, collaborator permissions or visibility as part of routine edits.

## Hand back the work

Use a branch for edits and review the diff. Report changed files, tested paths and devices, remaining gaps and the next task. Keep the source tree, hosted preview and offline ZIP distinct. Updating one does not automatically update the others. Historical PDFs, research notes and nested archives describe earlier stages. Use the current brief and roadmap for direction.

If your AI tool does not read project instructions automatically, paste this request with the extracted repository attached.

> Read AGENTS.md, README.md and ROADMAP.md. Inspect the active Home and Atlas implementation. Tell me what already works, what is simulated, what is missing and which single improvement you would make first. Give file names and a test for that change. Do not edit or publish anything yet.
