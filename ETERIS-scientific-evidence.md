> Historical research notes. The current prototype uses four environmental layers: sound, local illuminance, a 2.4 GHz receiver example and PM2.5. Earlier RF bands and sky studies are background only.

# ETERIS — scientific evidence and measurement decisions
19 December 2026 | KTU Design Workshop | Evidence audit, not a local field experiment

## Finding
The scientifically defensible proposition of ETERIS is coordinated monitoring of atmospheric exposures and ecological observations, with clear provenance and uncertainty. This is a research capability, not a proven conservation intervention. Prioritise established light/noise evidence; retain RF as an explicit research layer, never a universal hazard score.

## Research evidence and design decisions
| Source | Finding | Implication for ETERIS | Limitation |
|---|---|---|---|
| Petiteau et al. (2026), Biodiversity and Conservation, 10.1007/s10531-026-03517-3 | Meta-analysis identified 30 papers explicitly testing light/noise interactions, of which 16 supplied 151 effect sizes for quantitative synthesis. Non-additive effects differed across taxa. | Collect light and noise with aligned time/site metadata; keep separate scales. | Co-location makes analysis possible but does not experimentally isolate interaction or imply that more stressors always mean greater harm. |
| Systematic review (2021), 10.3389/fevo.2021.765950 | 28 studies examined both noise and artificial light; only 15 specifically tested interactions. | Establish a joint exposure archive suitable for study design. | Review is historical; the 2026 meta-analysis is newer. |
| Engels et al. (2014), Nature, 10.1038/nature13290 | Controlled experiments found loss of magnetic compass orientation in European robins under urban electromagnetic noise; screening reduced 50 kHz–5 MHz noise. | Investigate a locally measured, calibrated low-frequency RF baseline. | Experimental response, not evidence of wild bird collision or population change in Kaunas. |
| Leberecht et al. (2022), J Comp Physiol A, 10.1007/s00359-021-01537-8 | Broadband 75–85 MHz exposure disrupted magnetic orientation in night-migrating songbirds in experimental conditions. | Include this as a candidate band subject to appropriate instrument and antenna choice, with no universal threshold. | Experimental exposure conditions matter; broadband field strength and receiver power are not interchangeable. |
| RF wildlife workshop report (2023), PMC9722376 | Evidence of adverse effects above 100 MHz at realistic low environmental exposures was not established in the workshop assessment. | Do not prioritise arbitrary Wi-Fi/5G measurements as a proven wildlife hazard. | Scope above 100 MHz; not a conclusion about all frequency bands or all biological responses. |
| Van Doren et al. (2021), PNAS, 10.1073/pnas.2101666118 | Long-term study linked lighting, nocturnal migration and bird collisions at one Chicago building. | Lighting schedule review and matched before/after exposure monitoring are viable intervention candidates. | Effect size cannot be generalized to a Kaunas building. |
| Boyes et al. (2021), Science Advances, 10.1126/sciadv.abi8322 | Matched UK sites showed lower moth caterpillar abundance near street lighting: 47% in hedgerows and 33% in grass margins. | Measure ground-level habitat exposure and compare insect responses at standardized sites. | Caterpillar numbers in specific habitat types are not a measure of citywide insect abundance. |
| Pease & Gilbert (2025), Science, 10.1126/science.adv9472 | Analysis of acoustic records found longer daily vocal activity associated with light pollution, with an average duration difference of 50 minutes. | Consistent acoustic detections can support timing questions on birds' daily activity, in conjunction with light observations. | Vocal activity is not bird abundance, breeding success or survival; observational patterns do not establish causal fitness effects. |
| La Manna et al. (2025), 10.1016/j.nexres.2025.101016 | Review noted 61% of studies relied on noise proxies rather than direct sound measures. | Prefer directly measured time- and frequency-resolved acoustic levels over GIS model values for local research. | Proxies may be useful at regional scale and remain separate data products. |

## Selected measurement design (prototype specification)
- **Core channels:** RF spectrum (candidate bands 50 kHz–5 MHz and 75–85 MHz), light (calibrated local lux at documented orientation; optional separate sky brightness and spectrum), acoustic environment (calibrated equivalent sound levels and frequency-band levels; A-weighted dB alone is inappropriate as an animal-hearing metric), weather context. Proposed common reporting interval 15 minutes; raw acquisition resolution appropriate to each instrument. RF instrument sensitivity, antenna, bandwidth, calibration and detection limits must be defined with EMC specialists. Do not equate receiver dBm with electric/magnetic field strength. Store no communications payload or conversation audio.
- **Biological context:** automatically ingest permitted radar archive data; separate regional scale and local scale. Add standardized local surveys or validated automated detections only if needed for a chosen ecological question. Insect monitoring belongs at representative habitats; the roof is not a universal biological observation site. Do not use attraction lamps as a passive measure of natural insect activity.
- **Data quality:** record site, height above ground/sea as appropriate, device, units, calibration, acquisition period, weather, coverage, uncertainty, source/license and provenance. Missing values are explicitly missing, never zero or green status. No single combined environmental risk score.
- **Design decision:** multiple instruments distributed by purpose, not one universal rooftop box. A reference station plus compatible satellite/community nodes. Core data ingest runs regardless of website traffic.
- **Evaluation:** exposure characterization is a research output; change after an authorized intervention is an environmental output; actual wildlife response requires independent observations and an appropriate comparative design. These outcomes are not interchangeable.

## Actual data analysis: regional radar
Eight daily CSV files previously downloaded from Aloft/BALTRAD were reprocessed today. Two example nights (15 September and 1 October 2026, 18:00–04:00 UTC), two radar stations (Vilnius, Laukuva), 15-minute slots, nine 200-m height intervals with lower bounds from 200 to 1800 m ASL. Finite, nonnegative density with gap=FALSE; all other cells remain missing. All values are automatically processed biological-target estimates, not ground-verified birds. The figure uses a common scale capped at 23.01 animals/km³ (largest panel 99th percentile); values above are saturated.

| Radar | Night | Available cells / 360 | Coverage of selected grid | Median available density (animals/km³) |
|---|---|---:|---:|---:|
| Vilnius | 15 Sep | 325 | 90.3% | 0.73 |
| Vilnius | 1 Oct | 357 | 99.2% | 0.70 |
| Laukuva | 15 Sep | 171 | 47.5% | 0.48 |
| Laukuva | 1 Oct | 328 | 91.1% | 2.43 |

Coverage refers only to the selected 15-minute/height grid, not geographical coverage or radar accuracy. These arbitrary example nights, with different missingness, are not suitable for inference about a trend, impacts, causal relationships, counts of birds, or migration routes over Kaunas. A useful atlas must show missingness; the source itself warns data are not quality-controlled.

**Actual gap finding: prior desktop audit**: Kaunas noise GIS model exists; no Globe at Night observations in the project's chosen rectangle within the 2023–25 downloaded files; no local RF baseline verified. These are bounded source-specific findings, not proof Kaunas has no monitoring.

**Scientific questions approved for design, not results:** (1) What is the spatial and temporal variability of local RF exposure in selected frequency bands? (2) How do directly measured light and noise exposures co-vary at selected urban sites and periods? (3) What changes following a documented, authorized lighting adjustment? (4) Which biological observations would allow subsequent assessment of a specific response? (5) Can the system produce usable, comparable data? A later research design must address sampling, weather, habitat, species, confounding and controls.

## Sources
- https://link.springer.com/article/10.1007/s10531-026-03517-3
- https://www.frontiersin.org/journals/ecology-and-evolution/articles/10.3389/fevo.2021.765950/full
- https://pubmed.ncbi.nlm.nih.gov/24805233/
- https://pubmed.ncbi.nlm.nih.gov/35019998/
- https://pmc.ncbi.nlm.nih.gov/articles/PMC9722376/
- https://doi.org/10.1073/pnas.2101666118
- https://pmc.ncbi.nlm.nih.gov/articles/PMC8386932/
- https://pubmed.ncbi.nlm.nih.gov/40839731/
- https://doi.org/10.1016/j.nexres.2025.101016
- https://aloftdata.eu/faq/ (regional data and quality)
- https://specscape.org/open-source (candidate passive RF technology; standard SDR band is insufficient for low-frequency experiment band without suitable expansion/alternative and antenna)
- https://globeatnight.org/maps-data/ (prior archive audit)
