# ETERIS exhibition plan

[Project overview](README.md) · [Public prototype](https://mariusasmantavicius-commits.github.io/eteris-web/)

[Handoff and design direction](AGENTS.md) · [First website task](AGENTS.md#first-website-task)

**Working exhibition date: 16 January 2027, subject to confirmation.** This is a preparation checklist. The people and organisations below are prospective consultees. No participation or site installation is confirmed.

**Can a visitor pick a place on the map, find two signals that move together, name one reason to doubt the link and explain how someone in another city could test it?**

**Design principle.** Start with reliable open data and existing infrastructure. Recommend new hardware only for a documented measurement gap. A completed study with no new equipment is a successful outcome.

Show a worldwide observatory of the urban air biome, seen and unseen. Kaunas is one station among many and the place where the story starts, with the broadcast of 1926. Show how station hosts, public data providers, researchers and city teams contribute to a shared record. Distinguish everyday monitoring, collaborative research and evaluation of urban interventions.

Marius A. and Mindaugas N. own the checklist. Section 1 describes what people should be able to do in the website prototype. Section 2 covers conversations the team will arrange. Unchecked items need implementation or verification. Some already have a partial prototype. Check the current behaviour before starting.

## Current prototype · 0.4.0, 29 December 2026

The [public website](https://mariusasmantavicius-commits.github.io/eteris-web/) follows `main`. Use this summary for the current scope, the [changelog](CHANGELOG.md) for what changed and the five workstreams below for acceptance criteria.

| Section | Address | State |
| --- | --- | --- |
| Home | `#home` | The world over 24 hours (demonstration, can be stopped), a live recording, one city in eight signals, three links worth a look |
| Atlas, in review on branch `atlas-observatory` | `#atlas` | Globe, flat map and data workspace over one state, see [how it is built](docs/ATLAS.md). Wide screens only. It takes over Map, Listen and Patterns |
| Map | `#map`, `#map?m=demo` | Live public stations near 36 cities and around any searched place, or 36 demonstration stations with 12 signals. One station card for both |
| Listen | `#listen` | One live recording at a time with a sound picture and a question |
| Patterns | `#patterns`, `#example` | Two signals at a real station over 1, 7 or 14 days with a 95% range, CSV and a script that repeats the result, or a demonstration station over up to a year. A worked example with six real stations |
| Field guide | `#learn`, `#species` | Chapters, 28 species, three reference recordings, traffic masking exercise |
| Earlier real-data map, recordings | `#layers`, `#radio` | Satellite, radar and species layers, exports, recent BirdWeather clips |
| Take part | `#join`, `#lesson`, `#network`, `#coverage`, `#station`, `#build` | Lesson, study plan, coverage examples, station check, equipment list |
| Data | `#research` | Sources, quality labels, methods, downloads, GIS |
| About | `#about`, `#guide` | Story, status, licences, privacy, accessibility |

Further tools open from Take part: the example archive (`#library`), station examples (`#tune`), test a change (`#trial`), record a decision (`#actions`), owner demo (`#account`), pilot guide (`#pilot`), recorder (`#recorder`) and stream player (`#live`). The 2023 Kaunas noise model (`#local`) opens from Data. Everything works in English and Lithuanian. Earlier addresses open the matching page.

**Names.** Notes written before 0.3.0 say Atlas for the Map, Compare for Patterns, Radio for Real recordings and the station examples, and Library for the example archive.

**Checked on 29 December 2026** in Chrome at 320, 390, 768 and 1440 px, in both languages and themes: no page errors, no sideways scroll, touch targets of at least 44 px in the main views. The whole path passed by script at 390, 820 and 1440 px: find a city, open a station, pick an hour, hear a recording, read about the species, compare two stations, find a pattern, save the CSV, turn a guess into a study plan, answer what you hear, change the language. The same steps were repeated against the live services. The website shows a clear message when a service does not answer. Map markers and the station card work from the keyboard. The offline package opens without a connection.

**Not checked yet**

- Real visitors, a real phone, Safari, a screen reader and print.
- An ornithologist and a city team have not yet looked at the real-data views or the worked example. We need their view on hours as the unit, on the confidence thresholds and on what a useful report looks like.
- BirdWeather has not been asked about regular use. Write to support@birdweather.com before the exhibition.
- The simulated links between signals were built in from general knowledge. An ecologist and a radio specialist have not reviewed them.
- Lithuanian texts and species names need a native proofread by a specialist.

**Known gaps**

- 11 of the 36 cities had no live station within 50 km on 29 December, Kaunas among them: Kaunas, Cairo, Lagos, Accra, Nairobi, Mexico City, Lima, Manaus, Santiago, Mumbai and Jakarta.
- Real stations do not measure radio waves. Sound and light sensors are not calibrated. Patterns with real data covers at most 14 days.
- Only 3 of 28 species in the guide have a reference recording of our own.
- Answers about recordings stay in one browser. There is no shared review system yet, only a prefilled public GitHub issue.
- The Lithuanian name of the field cricket differs between this website and BirdWeather. An entomologist should decide.
- The example archive, coverage scenarios and station examples still use fictional sites in Kaunas, Tokyo and New York.
- The earlier page that subtracted one hour from another has no exact replacement. Patterns compares whole periods, and the lowest with the highest hours.
- No permanent ETERIS station is broadcasting. Account and contact flows send no messages.

**Next verification.** Give a first-time visitor one question: “What is happening in the air of this city now, and can you trust it?” Check whether they can name the source, the time and one limitation, and tell a real station from the demonstration. Repeat on phone, tablet and desktop, including a failed feed. The [persona walkthrough](docs/PERSONAS.md) and [scientist review](docs/SCIENTIST-GAPS.md) are desk studies.

## Earlier website status log · 27 December 2026

Written before 0.3.0 and kept as a record. Some points below are already solved.

Automated checks only (syntax check, headless browser at 390, 768 and 1440 px: no page errors, no horizontal scroll). **No human test has been done**, so no checkbox below is ticked. Branch `site-polish-2026-12` was subsequently merged in `299c435`.

**Added or changed in this round**

- Lighting removed as a topic, use case and intervention. Study topics, trial, review pages, coverage scenarios and examples now use street change, sound, bird calls and weather. Light stays only as one measurement layer (lux), as the README lists it.
- Check coverage page with four outcomes (covered, context only, unverified, confirmed gap), three simulated scenarios and expandable evidence per layer.
- Atlas: “What changed together”, “What stays uncertain” and a source line (simulated, observed time, data age, gaps).
- Radio: demo cities Kaunas, Tokyo and New York with local time, day or night, connection status (delayed, offline), species card with common and scientific name, automated or expert-reviewed status, delay-aware markers, “Is it typical here?” with an insufficient-evidence rule. Detections are fictional. No audio is played where no cleared recording exists.
- Contact station owner: clickable prototype with reply, decline and contact-disabled states. Nothing is sent.
- About page and footer links: 1926 broadcast, modernism, prototype status, who could use the network, how to take part, release inventory, licences and credits.
- Library CSV: added data label, time zone, station type, sampling effort, calibration status, quality flags, score note and units.
- Home: three clear paths, no-account trust line.

**Open questions and limitations at that stage**

- Radio: real range data (observed versus published, with source and date), replay of a cleared recording, a typicality rule tested with an ecologist. Tokyo and New York are examples, not stations.
- Library: return to the same chart state, equal-effort week comparison, missing-day marking in charts.
- Build: carrying a confirmed gap from Check coverage into the equipment list.
- Municipal before and after: change date, who can approve a trial and a review date are only partly in the form.
- Dark mode: off by default. A button in the header turns it on and the choice is remembered in the browser. Checked at desktop for contrast and at 390 px for overflow. Not tested in real Safari or on phones. Maps from Leaflet are not darkened yet.
- Account: a simulated station owner area (email sign-in link, inbox, privacy and licence settings) is in the prototype. Whether real accounts are needed is still a decision. Public browsing must stay open.
- Species range map: country-level, compiled by hand for nine example species. Replace with sourced range data (BirdLife, IUCN, eBird) with a named source and date.
- Personas: a desk walkthrough is in `docs/PERSONAS.md`. It is not user research.
- Login decision, real messaging, accessibility audit of maps and charts, screen-reader chart descriptions.
- Map depends on one CDN (Leaflet from unpkg). The offline fallback is simplified.
- Hosting: the public prototype is now served by GitHub Pages from `main` and updates after each merge. The old chatgpt.site copy is outdated and should not be linked.
- All three-device tests with real people, printed A4 report, touch monitor and QR backup.

**Missing from this roadmap before, now added to section 1**

- [ ] Keep the About page, footer and README in step (mission, status, licences, credits).
- [ ] Verify that no example, label or tooltip makes lighting the subject of the project.
- [ ] Replace fictional Tokyo and New York detections with a real, cleared example or keep them clearly labelled.

## 1. Redesign and test the ETERIS website

### What each visitor should be able to do

- [ ] **First visit (Home).** Show that anyone worldwide can explore public records without owning equipment or belonging to an institution. Offer the map and a way to take part. Show how an individual can connect an existing source or host a station if needed. Show an example before asking anyone to configure filters.
- [ ] **Anyone worldwide (Map and Patterns).** Choose any city, select a station and read one signal immediately. Add a second signal optionally. Show noise and bird detections or artificial light and insect activity on aligned charts with separate units. Selecting an hour highlights both readings, local day or night, source, data age and gaps. Explain what changed together and what remains uncertain. For example, noise can mask calls and reduce detections even if the birds are still present.
- [ ] **School biology class (Lesson, Map and example archive).** Prototype a class following one station over a term. Filter by place, dates and species. Open a record from the map, check its evidence and return to the same chart. Compare weeks with equal recording effort and mark missing days.
- [ ] **Signals side by side (Map and Patterns).** Allow sound, radio-frequency readings, particles, light and weather to be inspected alongside wildlife activity where available. For radio data, show the measured band, unit and instrument. Keep reference audio separate. Show missing coverage explicitly.
- [ ] **Individual station owner (Build).** Carry confirmed gaps and available equipment over from the coverage check. Offer one configurable NODE with an itemised list of what to reuse, borrow, print or purchase. Explain why each component is included, compatible alternatives, supplier links, estimated costs, power, mounting, software, connectivity, a first-reading check, maintenance and sharing choices. Skip the build entirely when existing sources suffice.
- [ ] **Open-source release plan.** Inventory editable hardware designs, printable files, source code, installation instructions, data formats and sample records. Document versions, third-party restrictions and reuse licences before release. Ask an independent builder in another country to flag missing steps or hard-to-source parts.
- [ ] **Anyone comparing public records (Map with real data, and downloads).** Compare sites and time windows, inspect daily, weekly, monthly and yearly summaries where coverage allows, then download the selected records as CSV. Check the file against the selected sites, layers and dates. Include units, time zone, station type, sampling effort, calibration status, source, quality flags and detection confidence where applicable. Label measured, modelled and simulated records separately.
- [ ] **Municipalities, urban designers and environmental organisations (Patterns and Test a change).** Compare neighbourhoods, locate recurring peaks and inspect events. For a street redesign, mark the change date, compare matching hours before and after at the intervention and reference sites, and check weather and missing observations. Show who can approve a trial and when to review it. Avoid claiming causation from a chart.
- [ ] **International research partners.** Storyboard a joint study between a university and an ornithological society. Define a shared question, comparable observation periods, a species review process and how corrections reach the shared library. Show where incompatible methods prevent comparison.

### Check coverage before suggesting equipment

**Prototype a decision a first-time visitor can make without knowing sensor names.** Start from the Map or Take part. Use labelled scenarios until real feeds have been checked.

- [ ] **Ask a simple question.** Choose a place and time, then a goal such as “Which birds call here at dawn?” Offer a guided example for people unsure where to begin. Translate the goal into the variables, spatial scale, sampling interval and quality needed. Allow specialists to inspect and adjust these requirements.
- [ ] **Check each source.** Show the provider, reuse terms, measured or modelled status, footprint, observation time, time zone, update interval, units, gaps, uncertainty and relevant calibration or sampling effort. Distinguish the time observed from the time retrieved. Prefer live feeds. Allow readings up to 24 hours old in the current view only when the question permits. Keep older data accessible as history.
- [ ] **Explain the result per layer.** Use the four outcomes below. Display a reason and a next step in plain language. Keep the evidence expandable. A missing feed in our catalogue does not establish that no station exists.
- [ ] **Test three cases.** A complete dataset should lead straight to analysis. A temporary outage should prompt verification. A confirmed missing measurement should prompt a search for reusable equipment and only then a minimal parts list. Repeat with different locations using the same evidence criteria.
- [ ] **Check understanding.** Ask a first-time visitor which data are usable, what remains unknown and whether they need to buy anything. Record unnecessary purchase suggestions and missed quality limitations.

| Result | What the interface should offer |
| --- | --- |
| Covered | Open the comparison or connect an authorised existing feed. No equipment list. |
| Context only | Explain the mismatch, such as a regional estimate for a courtyard question. Keep it as context and seek a better match. |
| Unverified | For stale readings, outages, unclear permissions or incomplete inventories, show the last check and offer to retry or ask a provider. |
| Confirmed gap | State which observation is missing and why. Check existing, shared or repairable equipment before recommending a module. |

### Prototype a live wildlife listening map

**Exhibition deliverable:** a clickable listening experience using clearly labelled sample audio and simulated detections. Demonstrate the proposed live interface without broadcasting a microphone.

- [ ] **Choose a station.** Let anyone browse the world map without an account. Test switching between example stations in Tokyo and New York. Stop the previous audio and update the location, local time, day or night, connection status and recent detections together.
- [ ] **Follow what you hear.** Align detection markers with audio time, including processing delay. Show the common and scientific names, detection time and identification status for supported birds, insects and other wildlife. Allow unidentified sounds. Distinguish an automated suggestion from an expert-reviewed record.
- [ ] **Explore a species.** Tap a marker for a short description, identifying sounds and an optional replay of a cleared clip. Show other recording sites on a map, filtered by season and date. Label observed detections separately from a published range map, with source and date. Link to the filtered archive and preserve the station when returning.
- [ ] **Is it typical here?** Compare detections per monitored hour for the same area, season and time of day. Show observation effort and coverage. Use “insufficient evidence” when a comparison is unreliable. Ask a specialist to review the criteria before labelling a detection unusual. Counts alone cannot establish abundance or dominance.
- [ ] **Handle interruptions and privacy.** Reserve Live for an active, approved stream. Distinguish delayed audio, dated station clips, reference recordings and offline stations. Never substitute an archive clip silently. Before any public stream, require host opt-in, a site privacy review, safeguards against broadcasting conversations, protection of sensitive locations and a stop control.
- [ ] **Test with a first-time listener.** Ask them to change cities, identify what they heard, find another record of that species and explain whether the audio was live and how certain the identification was.

### Proposed worldwide contact between any participant and a station owner

- [ ] **Prototype a private exchange linked to a detection.** In the wildlife library, a visitor opens an unexpected species record from a city on another continent and selects Contact station owner. The request includes the station ID, time and detection. Any interested person can ask for a photo, a field note or clarification.
- [ ] **Show both sides in a clickable mock-up.** An opted-in owner receives the request, can reply with a note or photo, or decline. The sender sees the response in the same thread. Hide contact details and precise private locations. Show what happens when contact is disabled.
- [ ] **Decide what needs a login.** Compare a private email relay with verified accounts. Keep public browsing open. Test the request with an independent participant as well as a researcher. An institutional affiliation should never be required. Use fictional messages and attachments for the exhibition. A live messaging service is outside this test.

### Test the responsive website on three device types

- [ ] **Mobile phone.** In a narrow portrait browser, search for a city, tap a station, add a layer and inspect both values at one time. Check that controls, labels and charts fit without horizontal page scrolling or hover. Open and reply to a sample request.
- [ ] **Tablet.** Repeat the comparison in portrait and landscape using touch only. Rotate the device and verify that the station, time range and layers stay selected. Check that the open panel leaves the relevant map marker visible.
- [ ] **Desktop.** Use the map, charts and filters together. Check keyboard navigation, the CSV download and the municipal before and after comparison.
- [ ] **Check comprehension.** Ask first-time visitors to describe a pattern and its limits without coaching. Ask a researcher to find source and quality details without losing the comparison. Test an optional advanced view only if expandable details prove insufficient. Log failures by device, revise and retest.

## 2. Arrange consultations and send exhibition invitations

The team will contact prospective partners directly outside the website. Record whom we approached, their feedback and the design decision it informed.

- [ ] Ask the Lithuanian Ornithological Society and the Kaunas Tadas Ivanauskas Museum of Zoology about urban noise masking calls, seasonal sampling and the evidence needed to validate a rare detection.
- [ ] Ask a Kaunas municipal environmental specialist and an urban planner to identify a recent street or public space change, who holds the baseline data and what findings would influence their next decision. Ask a monitoring team about existing stations, update delays, reuse terms, calibration and outages. Ask which idle devices could be redeployed.
- [ ] Ask a school or resident host and a Fab Lab about installation cost, access to power and maintenance. Ask a public health specialist at LSMU whether shared concerns about night noise could motivate participation.
- [ ] Seek feedback from at least one decision-maker, one ecology specialist and one potential host. Record what each conversation changes in the proposal. Invite consultees to the exhibition once the venue and date are confirmed.

## 3. Make one adaptable station mock-up

Follow the [NODE design brief and file guide](NODE.md). The gallery model is a 1:1 unpowered print. Treat field performance as a separate research question.

- [ ] **Interpret Kaunas modernism.** Select an interwar radio receiver and a specific building. Show a sourced detail from each, its design principle and how that principle changes the object. Explain the 1926 to 2026 centenary and the shift from broadcasting to collective listening.
- [ ] **Study existing installations.** Compare real public-space station attachments, permitted access to power, maintenance and observed failures. Consult an installer. Record what can be reused.
- [ ] **Test mounting and finishes.** Use a bench rig for the flat facade, horizontal rail and post options. Explore a corner and roof parapet with scale sections. Compare interchangeable colour samples on different finishes. Photograph visibility, assembly and service access.
- [ ] **Test 3D printing before the final build.** Print a small sample of the cover joint and mount on the intended printer. Record material, nozzle size, layer height, orientation and clearances. Check for warping, tight joints and loose fits. Adjust the model and print the revised sample.
- [ ] **Check the full-size print.** Print one enclosure, cover and mounting set at 1:1 scale. Fit dummy components, route the cable and try each mount on the display rig. Check that covers can be removed and reattached without cracking or blocking the openings. Photograph the fit and save the tested files and settings. This checks assembly only. Outdoor durability and load capacity remain unverified.
- [ ] **Test circular use.** Choose one confirmed gap in the demonstration scenario. Fit a borrowed or reused module where feasible. Show how to remove, repair, replace and redeploy it without discarding the enclosure. Check compatibility, calibration, energy demand and maintenance. Consider renewable power where it can sustain the sampling schedule without adding unnecessary equipment. Compare the materials, cost and power needs of reusing, adapting and buying. Document assumptions before claiming any savings.
- [ ] **Field power study.** Start with a protected plug-in supply. Minimise components and quantify sensing, processing and transmission energy. Evaluate optional solar power against winter conditions, materials and data continuity before selecting it.
- [ ] **Exhibition sign-off.** Present printed parts without electronics or lights. Mark new concepts separately from existing CAD files. Show data on the separate gallery screen. No outdoor deployment is required.

## 4. Set up a hands-on exhibition station in the gallery

- [ ] **Arrange the equipment.** Confirm the date, venue, power and internet. Borrow or reserve a large touch monitor for visitors, a computer to run the ETERIS website, a stable stand and headphones. Confirm that the computer supports touch input from this monitor. Bring power, video and touch cables as required.
- [ ] **Install and test on site.** Place the screen beside the physical station, mounts and colour samples. Open the prototype full screen on the connected computer. Check touch accuracy, legibility, seated and standing reach, headphone playback and a reset to the starting view between visitors.
- [ ] **Give visitors one task.** Without a presenter or mouse, select a demonstration station anywhere in the world, compare two signals in Patterns, open one detection in the example archive and choose what evidence to request from the station owner. Clearly label reference audio. Use a simulated request with no external delivery. Show one case that needs no equipment beside one that needs a module. Let visitors attach the matching mock-up to the display rig.
- [ ] **Rehearse the fallback.** Disconnect the network and verify the local demo, sample charts and audio. If the touch monitor is unavailable, use a tablet. Prepare a printed comparison and a QR link for visitors using their phones if gallery power fails.
- [ ] **Run a trial with five people before opening.** Record who can complete the task unaided, distinguish simulated data from measurements and identify a next step. Fix the points where visitors get stuck and repeat the test.

## 5. Produce the printed report

- [ ] Prepare a portrait A4 publication of at least 20 pages with an abstract, contents and page numbers. Explain the link between Kaunas Radio Station, modernist design, biodiversity and the proposed observation network.
- [ ] Show existing tools, community projects and research findings with images, captions, limitations and source credits. Explain what ETERIS adapts from Smart Citizen, BirdNET-Go, Open-Meteo and the Open Farmer’s Kit. Make the argument readable without clicking links.
- [ ] Document stakeholder feedback, design iterations, the mounting system and the exhibition test. Illustrate how a school observation could become a shared species record, how an international team could verify it and how a city could use a series of records to assess change. Explain how each participant gets the results back. Include the coverage decision, rejected alternatives and evidence for any additional hardware. Separate actual findings from future work.
- [ ] Proofread, check image rights, print a test copy and prepare the final bound report.

**Start first** with stakeholder requests and equipment availability. Use the responses to shape the interface and mock-up. Document decisions as they happen so the report captures why the design changed.

- Research page rebuilt for scientists (sources table, quality labels, methods, data formats, evidence and citing). Pilot, Local, Study, Review, Trial and Actions moved to the Take part menu. Not tested with real researchers.

- GIS export added: GeoJSON (EPSG:4326) for the detection archive, latitude and longitude columns in the CSV, and two static layers in `data/` (demo stations, Kaunas night noise sites) with copy-link and download on the Research page. Demo locations are simulated or city level. Not tested in QGIS or ArcGIS yet.

## Atlas rebuild · 27 December 2026

- Atlas and Compare are now one page (`#map`). A world map shows real open data first: BirdWeather listening stations, Smart Citizen kits, Sensor.Community (city zoom), NASA night lights and air haze, and rain radar. Simulated ETERIS example nodes are dashed rings and labelled.
- Click a station for air and weather (model), detections with filters (period, time of day, species) and recordings. Click a species for photo, Wikipedia summary, recording, a GBIF occurrence map and a list of stations that heard it. Pin two places to compare.
- Sources, freshness and the gaps ETERIS sensors would fill are in `docs/DATA-SOURCES.md`.
- Checked in a real browser on the live site: BirdWeather, GBIF, iNaturalist, Wikipedia, NASA GIBS, Open-Meteo, Smart Citizen, Sensor.Community and RainViewer answer from the Pages origin. Interface logic was tested with mocked responses. No tests with real visitors.
- Not done: BirdWeather terms for heavy use are unchecked. Old Compare pages (`#city`, `#day`, `#insights`) remain reachable from Library but not in the menu. No noise or radio layer exists because no open global source was found.

### Atlas live check · 27 December 2026
- Checked on GitHub Pages with real network: world counts and top species, species card (photo, Wikipedia, GBIF map and main-map layer), place search, station panel (30-day top species, detections with period, time of day and species filters, play buttons), night lights, air haze and rain radar layers.
- Fixed: all active BirdWeather stations load (about 11,900), pale dots for 1 to 7 days old; PM2.5 shows even when the weather API is rate limited.
- Not checked live yet: audio playback, Sensor.Community at zoom 10+, compare, mobile, dark mode.

- Compare checked live (27 December 2026, v63): two searched places (Berlin, Vilnius) give distance, PM2.5 chart and table. Still not checked live: audio playback, Sensor.Community at city zoom, phone layout, dark mode.

### Scientist review and Atlas fixes · 27 December 2026
- Desk review of what scientists miss in the urban air biome, from the literature and a read of the Atlas code: [docs/SCIENTIST-GAPS.md](docs/SCIENTIST-GAPS.md). It is not an interview study. Numbers come from search excerpts and need checking in the original source.
- Added in the Atlas (v66): a link that keeps the map position, layers, date, selected place and detection filters. Download stations in the map window as CSV or GeoJSON, with source, time and a real or simulated label. Download the filtered detections of a station as CSV. A minimum confidence filter. A notice when only the newest 100 detections are loaded. A "same time axis" panel for listening stations: model PM2.5, model temperature and detections in one local time.
- Tested with mocked responses on desktop and phone widths, and in dark mode by screenshot. Not tested with real visitors. Compare state is not in the link yet.
- Still open: station listening time (unknown if BirdWeather gives it), noise and light on the same axis for most stations, EEA noise layer, radar layer for height, a data snapshot with a DOI.

## Atlas redesign · 27 December 2026

- Atlas adopted the paper background, deep green base and orange accents. The decorative signal-line band was subsequently removed from the Atlas hero in `392e2f0`.
- Map first. Layers, layer help and downloads moved into one Layers panel (bottom sheet on phones). A map key shows only the layers that are on.
- The details panel is calmer: one section per topic, accent line on top (orange for simulated nodes).
- Open: slot for project photos in the hero (waiting for images and credits), EEA noise layer, radar layer.

### Atlas and Radio update

The map filters last reports by 1 hour, 24 hours or the 7-day archive. A report timestamp does not guarantee uptime. Reload requests fresh reports. The hourly display uses local time. Historical comparisons use complete UTC days of model estimates with coverage in the CSV.

Radio opens public BirdWeather reports and available clips. Its species map samples up to 500 events. GBIF occurrences are separate. Check listening effort, source terms, seasonal interpretation and station consent before promising continuous live audio, a permanent archive or migration estimates.
