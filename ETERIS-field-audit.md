# ETERIS — independent evidence and feasibility audit
19 December 2026 | KTU Design Workshop | Mindaugas + Marius | Monday 21 December 17:30

## Decision
Retain radio, Kaunas modernism and environmental listening. The contribution is a repeatable, openly documented way to turn local sensing and regional ecological context into a site-specific review decision. The system must not claim that RF causes bird collisions in Kaunas. The first ecological intervention to evaluate should be a building-lighting audit; RF remains an exploratory environmental layer, not a population-risk indicator.

## Actual desktop tests (not proposed work)
Study box 54.87–54.93 N, 23.83–24.00 E (about 11 × 7 km); rectangular exploratory scope, not a claimed flight corridor. Source queries made 19 December 2026.

| Source | Actual result | Interpretation ceiling |
|---|---|---|
| Kaunas ArcGIS night noise layer 16, 2023 | Basilica (54.9025, 23.9169): DB_LOW 42; Santaka (54.8964, 23.8804): DB_LOW 42. Each returns road traffic and all-source polygons. Exploratory nearby points (54.9019, 23.9145) and (54.897, 23.884) return 32. Outside-city point returns no features. | Database field values, not measurements on our chosen rooftops, not a biological threshold; legend and method must be confirmed. Neither site can yet be called the noisier site. |
| Aloft BALTRAD Vilnius (identifier ltvil) and Laukuva ltlau | 12 monthly keys for 2026 listed for each station; eight daily CSV files downloaded and parsed. Regional records exist. | No direct Kaunas flight paths; data are automatically processed and not quality-controlled by the provider. |
| Globe at Night 2023/2024/2025 | 21,973 / 14,373 / 13,402 CSV rows worldwide; zero rows in the study box in all three downloaded files. | Evidence of a gap in ONE citizen-science archive, not proof no light measurement exists in Kaunas. |
| GBIF occurrence search 2025–2026 | 11,837 Aves and 1,692 Insecta occurrence records returned with coordinates and no flagged geospatial issue, within the study box. | Records, not individuals, abundance, nocturnal migration or causal evidence. No exact sensitive locations distributed. Dynamic query counts may change. |
| SpecScape open RF platform | Documentation and hardware designs verified. The unauthenticated /api/sensor/list request returned HTTP 403. | Local sensor availability and local RF levels unverified. Authenticate through permitted means or measure locally with a calibrated existing instrument. |

### Sample radar extraction
18:00–04:00 UTC (21:00–07:00 LT summer time); height bin with lower bound 400 m above mean sea level (VPTS v1.0 convention: absent height_reference implies sea), valid finite density where gap=FALSE. Median across eligible rows, not independent animals or migration totals. Dates chosen for demonstration, not population inference.

| Night starting | Radar | eligible rows | median estimated animal density, animals/km³ | maximum |
|---|---|---:|---:|---:|
| 2026-09-15 | Vilnius | 119 | 0.56 | 0.89 |
| 2026-09-15 | Laukuva | 119 | 0.73 | 2.40 |
| 2026-10-01 | Vilnius | 120 | 0.49 | 1.06 |
| 2026-10-01 | Laukuva | 120 | 2.21 | 10.90 |

Two stations and two arbitrary nights cannot establish a trend or ecological risk. Profiles can contain non-bird biological targets and processing artifacts. Plot as archive examples only, separately from local sensor readings. Do not spatially interpolate them as Kaunas migration density.

## Evidence-to-action architecture
- Node: reversible proposal on a modernist building, passive sensing, calibrated data acquisition. Historic site and ground comparison. No drilling, roof access, or actual installation without consent and professional review.
- Atlas: separate local measurement, regional context, archived baseline, and unmeasured layers. Each value carries unit, time, provenance, method, coverage, uncertainty, quality state and license.
- Protocol: a recurring owner-facing review. Trigger is e.g. a verified lighting audit observation coincident with an independently reviewed migration window; not a combined pollution score. Recommend inspection of unnecessary lighting and shielding; owner approves an adjustment, documents it, re-measures. Record change and follow-up. RF anomaly → technical verification request only, not public health/ecological alarm.
- Public radio: physical tuning selects RF, light, sound, and life/context; each channel has separate scale and evidence labels. Radio is the interpretive interface. Sensors are observation infrastructure, not necessarily inside radio. Avoid audible outdoor noise/light added by the installation; use indoor/public foyer or headphones.

## Practical self-run tests before Monday
1. Compare two publicly accessible ground-level positions near Basilica and Santaka; repeat 3 times, same handset/settings, 5 minutes per position; log UTC and position, cloud, weather, traffic, nearby lights, direction, obstructions. Photograph light sources with fixed camera exposure. Phone data is exploratory, not calibrated dB/lux; use existing calibrated meter if available. No climb onto roof. December isn't autumn migration.
2. Run a small public interface test with 3–5 volunteers who have not been briefed. Ask what is measured, what is uncertain, which action they would request, and who should take it. Record anonymous responses; consent; don't coach. Success target proposed: 4/5 identify that RF is exploratory, can distinguish archival/model data from live local data, and find a meaningful next action.
3. Build a full-scale mock-up of radio knob + three independent scales, not electronics. Simulate query with archived numeric data, RF display labelled "no Kaunas reading yet". Test reachability, legibility, mechanism, and whether the user understands the absence of data.
4. Create site mock-up on image/section showing sensor zone, access route, power/data route, reversible attachment concept. Roof access/structural decisions remain hypothetical; don't claim feasibility before owner and safety review.
5. Email (team sends) a building manager and KTU EMC; ask about reversible mount, maintenance ownership, power, available instruments, calibration, measuring 50 kHz–5 MHz and 75–85 MHz, and permission. Ask ornithologists whether regional radar context has practical value; ask city GIS what DB_LOW represents and whether street lighting inventory is available. Do not claim responses unless received.

## Minimum open-source package
Repository structure: /hardware (existing designs, own adapter CAD, BOM, licenses), /firmware (links + patches), /atlas (code and schemas), /protocol (installation, calibration, sampling, QA, privacy, stewardship), /data (metadata + permitted derived datasets), /design (source files, assembly). Proposed licensing CERN-OHL for original hardware, MIT for original code, CC BY for original docs; verify dependency and third-party data licenses first. Publish aggregated power spectra rather than radio content; avoid raw conversation audio and sensitive species coordinates. A node has a named host and technical steward, calibration date, data quality flag, decommissioning plan.

## Explicit gates not yet closed
- G1: site consent, heritage constraints, mounting load/wind/water, antenna/cable and maintenance access; building owner/qualified engineer.
- G2: Kaunas RF baseline, antenna/frequency choice, receiver self-noise, known emissions vs broadband noise, calibration; EMC partner and instrument comparison.
- G3: local light baseline: calibrated horizontal/vertical illuminance, upward radiance/sky brightness, colour/spectral characteristics where feasible; measure separately. Satellite radiance is not local lux. Existing municipal lighting inventory and lamp ownership unverified.
- G4: radar ecological appropriateness, migration season/weather, validation with independent observations; ornithologist. No direct birds-over-Kaunas inference from regional radar.
- G5: motivation / barriers / action authority; interviews with actual maintainers, building managers, city and citizen groups. Not confirmed by desktop research.
- G6: actual conservation outcomes require pre/post evaluation against suitable comparison and adequate time; weekend prototype cannot prove them.
- G7: site-specific total costs, access and funding/repair responsibilities. No fabricated BOM or partner commitment.
- G8: public understanding of uncertainty, accessibility, interaction and use; perform user test.
- G9: rights to redistribute sources and derived data, consent and privacy; check source policies prior to public release.

## Core sources
- Kaunas GIS night noise layer: https://digital.kaunas.lt/arcgis/rest/services/Aplinkos_apsauga/Aplinkos_apsaugos_atviri/MapServer/16
- Aloft changelog: https://aloftdata.eu/changelog/ ; FAQ/data quality: https://aloftdata.eu/faq/ ; schema: https://aloftdata.eu/vpts-csv/
- Globe at Night, CC BY 4.0: https://globeatnight.org/maps-data/
- GBIF API: https://api.gbif.org/v1/occurrence/search ; queries and downloaded-derived numbers in audit-results.json
- SpecScape: https://specscape.org/open-source ; https://specscape.org/api-spec
- NoiseCapture: https://noise-planet.org/noisecapture.html
- TESS photometers: https://guaix.fis.ucm.es/tess/models
- BirdWeather/BirdNET-Pi: https://www.birdweather.com/birdnetpi
- VIIRS: https://eogdata.mines.edu/products/vnl/
- Engels et al. (2014), controlled magnetic-compass disruption: https://doi.org/10.1038/nature13290
- Leberecht et al. (2022), 75–85 MHz laboratory effects: https://doi.org/10.1007/s00359-021-01537-8
- Van Doren et al. (2021), building light, migration and collision risk at a Chicago site: https://doi.org/10.1073/pnas.2101666118
- Basilica coordinate: https://parapijos.lt/en/church/kauno/Kauno-Kristaus-Prisik%C4%97limo-bazilika
- Santaka coordinate: https://countryside.lt/en/sightseeing-places/confluence-park-santakos-parkas/

No fieldwork or stakeholder interview is claimed in this audit. Findings are exploratory and date-specific. The attached script reproduces the public data queries; network availability and records may change.
