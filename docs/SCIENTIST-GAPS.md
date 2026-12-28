# What scientists are missing in the urban air biome

A desk review for ETERIS, written on 27 December 2026. It asks one question: **if you study birds, insects, noise, light or air in a city, what tool do you miss?**

This is a working note, not a finished study. It is built from about 20 web searches and from reading the Atlas code. The search results were mostly abstracts and excerpts, not full papers. Check a number in the original source before you quote it.

## Summary

- We did not find one open platform that joins birds, insects, noise, light and air for any city. Each field has a strong platform of its own, but each covers one factor or one city.
- "We did not find it" is not "it does not exist". A systematic search and a few interviews are still needed before anyone says "first in the world".
- Scientists complain about three things, and a map layer fixes none of them alone:
  1. They cannot check whether they can trust the data.
  2. Factors are measured one at a time, but animals meet them all at once.
  3. There are no shared standards or metadata, so sources cannot be compared fairly.
- The Atlas is honest about real and simulated data. But a scientist could not yet cite it or repeat a view. This note lists what we changed and what is still open.

## Who we looked at

Five profiles, built from the literature. They are not interviews.

| Profile | Question | Needs from the Atlas | Would reject |
| --- | --- | --- | --- |
| Urban bird and bioacoustics researcher | Is this detection real? Are stations compared fairly? | Confidence threshold, audio clip, station listening time, export | A count without effort, a name without confidence |
| Air quality scientist | Is the sensor calibrated? How much does humidity disturb it? | Sensor model, units, link to the nearest reference station | A model value shown as a measurement |
| Noise and light ecologist | What does the same bird hear and see at that place and hour? | Noise, light and detections on one time axis | Satellite light shown as sky brightness |
| Aeroecologist (radar, insects, night migration) | What happens high above the city? | Radar layer with height, linked to ground stations | A ground-only view |
| Urban planner and public health researcher | Where and for whom is this mix worst? | Comparable noise maps, a warning about observer bias | A map that is silent about empty places |

## What is measured and what is not

| Part | Open today | Gap for a scientist | Sources |
| --- | --- | --- | --- |
| Birds (sound) | BirdWeather, about 11,900 stations in our own check on 27 December. Names come from BirdNET | False detections. One earlier estimate said 15 to 20 percent. Accuracy changes by species and place, so thresholds per species are needed | [Sethi et al. 2024](https://doi.org/10.1073/pnas.2315933121), [Singer et al. 2024](https://doaj.org/article/92ea99c20e354944837bc917826e4deb), [arXiv 2108.09203](https://arxiv.org/pdf/2108.09203) |
| Flying insects | Weather radar shows density at continental scale, without species. Lidar only in single studies | No open insect observation at city scale. Very few open stations identify insects by sound (our check) | [Bauer et al. 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11070259), [Genoud et al. 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8601533) |
| Animals at height | Radar gives intensity, time and height, but not species | In some world regions radar data is not available to ecologists. In Europe, new data-exchange rules for weather services may make the data less usable for ecology. Height changes with distance from the radar | [Bauer et al. 2024](https://par.nsf.gov/biblio/10560268) |
| Light | Satellites (VIIRS) show light on the ground. Sky brightness is modelled or collected by citizens | The sensor is broad-band, has no colour information and is coarse. Citizen data suggests the sky glow grows faster than satellites show. No standard measure, and no light by flight height | [Kalinkat et al. 2021](https://www.frontiersin.org/journals/ecology-and-evolution/articles/10.3389/fevo.2021.767177/full), [VIIRS limits](https://doi.org/10.3390/rs13122294), [Degen et al. 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9754910), [Globe at Night, NSF](https://www.nsf.gov/news/stars-disappear-our-eyes-light-pollution-citizen-scientists) |
| Noise | EU noise maps (EEA, every five years, modelled). Local networks, for example 55 nodes in New York | We know of no open global noise map (our check). Country maps use different parameters, so they compare badly. No noise measured next to bird stations | [EEA data](https://www.eea.europa.eu/data-and-maps/data/data-on-noise-exposure-2), [Staab et al. 2025](https://pubmed.ncbi.nlm.nih.gov/40328125/), [SONYC](https://www.mdpi.com/1424-8220/19/6/1415) |
| Air quality | OpenAQ is the largest open database | In 2024 about one third of countries had no government monitoring, about 1 billion people. Low-cost sensors fill the gap, but humidity disturbs them | [OpenAQ, WEF](https://www.weforum.org/stories/climate-action/why-open-air-quality-data-is-a-global-health-imperative/), [AMT 2024](https://amt.copernicus.org/articles/17/1051/2024/amt-17-1051-2024.pdf) |
| Pollen and spores | About 400 traditional networks worldwide. Automatic real-time devices exist but are scattered | Traditional data arrives days late. No shared open real-time city coverage | [PMC8872361](https://pmc.ncbi.nlm.nih.gov/articles/PMC8872361), [Augsburg](https://opus.bibliothek.uni-augsburg.de/opus4/files/82172/82172.pdf) |
| Airborne eDNA | Air quality stations can already collect filters with DNA. The signal is local (up to about 80 km). Analysis takes about two days | No open continuous network. A future layer | [Tournayre et al.](https://eprintspublications.npl.co.uk/10382/1/eid10382.pdf), [QMUL](https://www.qmul.ac.uk/media/news/2023/se/scientists-discover-air-quality-monitoring-stations-are-collecting-urgently-needed-biodiversity-data-.html), [USGS](https://www.usgs.gov/publications/shotgun-sequencing-airborne-edna-achieves-rapid-assessment-whole-biomes-population) |
| Radio, 2.4 GHz | We found no open data (our check) | Empty. An ETERIS node would be first here | [DATA-SOURCES](DATA-SOURCES.md) |

## Is it already somewhere else?

| Platform | What it does | Coverage | What it does not join |
| --- | --- | --- | --- |
| [Arbimon](https://news.mongabay.com/2023/05/bioacoustic-analysis-made-easier-qa-with-rainforest-connection-ceo-bourhan-yassin/) | Free platform to upload and analyse sound | Worldwide, but only what users upload | No live city map, no noise, light or air |
| [Australian Acoustic Observatory](https://acousticobservatory.org/) | 360 permanent listening stations, open recordings | Australian ecoregions, not cities | Sound only |
| [BirdWeather](https://www.birdweather.com/about) | Bird names from BirdNET | Worldwide, mostly Europe and North America | Birds only |
| [UK Urban Observatories](https://assets.publishing.service.gov.uk/media/62ba0adf8fa8f57214d717a1/urban-observatories-sensor-report.pdf) | 2,246 sensors in three cities (2022 report), a few biology values such as hive weight | Birmingham, Manchester, Newcastle | No bird or insect detections, three cities only |
| [Array of Things](https://news.uchicago.edu/story/chicago-becomes-first-city-launch-array-things) | City instrument for weather, climate and traffic, 500 nodes planned | Chicago | No biology, one city |
| [SONYC](https://www.mdpi.com/1424-8220/19/6/1415) | Noise sensors with sound classification, linked to the citizen complaint service | New York, 55 nodes (2019) | Noise only |
| [OpenAQ](https://www.weforum.org/stories/climate-action/why-open-air-quality-data-is-a-global-health-imperative/) | Largest open air quality database | Worldwide | Air quality only |
| [Globe at Night](https://www.nature.com/articles/srep01835/) | Citizen sky brightness since 2006 | Worldwide | Light only, and it needs a bias correction ([arXiv 2209.04193](https://web3.arxiv.org/pdf/2209.04193)) |

A review of city digital twins (2025) also says that cities must move from adding sensors to integrating data ([Cowell et al. 2025](https://www.frontiersin.org/articles/10.3389/frsc.2024.1500516/full)). Our view: a pile of layers would not help. What helps is the same place and the same time, with trust labels.

## Seven complaints that repeat

| Complaint | What is behind it | Sources |
| --- | --- | --- |
| "Data is scattered" | Sound work needs separate tools for storage, metadata, detection, checking, display and reports. Light knowledge is spread over astronomy, physics, ecology and other fields | [PAM tools review](https://orbi.uliege.be/bitstream/2268/343086/1/ssrn-6450980.pdf), [Kalinkat et al. 2021](https://www.frontiersin.org/journals/ecology-and-evolution/articles/10.3389/fevo.2021.767177/full) |
| "I cannot compare" | No sufficient metadata scheme for ecoacoustics. Noise maps differ in parameters. City monitoring standards are not settled. Recorders of different models distort acoustic indices differently | [Vella et al. 2022](https://www.frontiersin.org/articles/10.3389/fevo.2021.809576/pdf), [Staab et al. 2025](https://pubmed.ncbi.nlm.nih.gov/40328125/), [EGU26](https://meetingorganizer.copernicus.org/EGU26/EGU26-18782.html), [Sensors 2024](https://doi.org/10.3390/s24144642) |
| "I cannot trust it" | False detections. Humidity distorts cheap dust sensors. Acoustic indices do not always match the real species picture | [Sethi et al. 2024](https://doi.org/10.1073/pnas.2315933121), [AMT 2024](https://amt.copernicus.org/articles/17/1051/2024/amt-17-1051-2024.pdf), [PLOS ONE 2023](https://doi.org/10.1371/journal.pone.0289001) |
| "I only see where people look" | iNaturalist and eBird have more records in cities and at weekends. Observation volume differs by income and by the history of neighbourhood segregation. The strength of the bias changes over time | [DivShift](https://arxiv.org/pdf/2410.19816v2), [eBird and iNaturalist in cities](https://par.nsf.gov/servlets/purl/10546009), [Bowler et al. 2022](https://opendata.uni-halle.de/bitstream/1981185920/88316/1/Ecography%20-%202022%20-%20Bowler%20-%20Temporal%20trends%20in%20the%20spatial%20bias%20of%20species%20occurrence%20records.pdf) |
| "One factor at a time" | In one systematic review only 28 studies assessed noise and light together, and 15 tested the interaction. Blackbirds in city centres start to sing up to 5 hours earlier, mostly because of noise, but light could not be fully separated | [Halfwerk and Jerem 2021](https://www.frontiersin.org/articles/10.3389/fevo.2021.765950/full), [Nordt and Klenke 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC3737108) |
| "Data closes" | The PurpleAir history API was restricted because of heavy use and users had to ask for access. Queries now limit the time span. In Europe, new weather data rules may put radar data at risk | [PurpleAir forum 1](https://community.purpleair.com/t/historical-api-endpoints-are-now-restricted/1557), [forum 2](https://community.purpleair.com/t/date-limits/2985), [limits](https://community.purpleair.com/t/sensor-history-limited-by-time-intervals/2930), [Bauer et al. 2024](https://par.nsf.gov/biblio/10560268) |
| "I cannot see height" | Most sensors sit on the ground, but flying animals change height, so the effect of light depends on flight height. Radar shows height, not species | [Degen et al. 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9754910), [Bauer et al. 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11070259) |

There is a second stream of complaints, from residents. New York's 311 line logged more than 3 million noise complaints, but the health department found they do not reflect all exposure, so SONYC combines them with sensor data ([SONYC](https://ar5iv.labs.arxiv.org/html/1903.03195)). Our idea, not from a source: show resident complaints as a separate, labelled layer next to measurements.

## The Atlas through a scientist's eyes

Checked in `observatory.js` and on the live site.

| Topic | Already good | Was missing | Status |
| --- | --- | --- | --- |
| Trust | "Real" and "Simulated" tags, source name, a warning that names are automatic | Sensor model, calibration, units and licence per record | Partly done on 29 December: device, threshold and position accuracy on each station, units and data status in each CSV. Calibration is still missing at the source |
| Bird detections | Period, time of day, species. Confidence shown per detection | Filter by confidence. The list loads only the newest 100 and did not say so. No station listening time | Confidence filter and a "newest 100 of N" notice added. Listening time solved for BirdWeather PUC stations on 29 December: their sensors report about every 48 seconds, so hours without readings are treated as not watched |
| Compare | Two places, a 3-day PM2.5 chart (model, labelled), current values, species lists | Birds, light and air were not on one time axis. PM2.5 is a model, not a sensor | Solved for BirdWeather PUC stations on 29 December: birds, sound, light and temperature from the same device on one time axis, in the map and in Patterns. PM2.5, wind and rain are still model values and labelled |
| Layers | Satellite light with and without clouds, aerosol, rain radar, Smart Citizen, Sensor.Community | Every satellite layer shows one date. No noise layer. Satellite light is not sky brightness | Open. The Atlas already says it is not sky brightness |
| Export and citing | GeoJSON and CSV for the Radio archive and Research page | The Atlas could not download anything. The URL did not store layers or filters | Shareable link, stations CSV and GeoJSON, detections CSV added |
| Height | A two-night radar archive on the Research page | No radar on the map | Open |
| Stability | Works without a server, uses open APIs | Open-Meteo weather calls from our shared server hit a rate limit. Scientists need stable, versioned data with time stamps | Open. A DOI snapshot (for example Zenodo) would help |

## What to do next

| # | Step | Complaint it answers | Size | Risk |
| --- | --- | --- | --- | --- |
| 1 | Save the view: link with layers, filters and date. CSV and GeoJSON of what is visible, with source, time and licence | I cannot repeat or cite | S | Done on 27 December. Compare state is not in the link yet |
| 2 | Confidence and effort controls: threshold, station listening hours, notice about the 100 cap | I cannot trust it | M | Done on 29 December through the sensor readings |
| 3 | Same place, same time axis: detections by hour, PM2.5, weather and, where present, Smart Citizen noise and light. Write "no data" where there is none | One factor at a time | M | Done on 29 December for stations with sensors. Sound and light are measured but not calibrated |
| 4 | Noise layer for Europe: EEA noise contours, clearly marked as a model | No noise, no comparison | M | Access from a browser not tested (CORS, tiles) |
| 5 | Radar layer for height: night radar values on the map, linked to ground stations | I cannot see height | M to L | Live access not tested |

Later: pointers to airborne eDNA and pollen data, a calibration note next to dust sensor values, a data snapshot with a DOI, and 3 to 5 interviews with scientists.

**What an ETERIS node should measure.** The complaints show what is missing. A node should measure noise, light, and dust with humidity at the same place as the sound recording. It should record the instrument model, calibration and an uptime log. Then a scientist can trust the data and compare it.

## What we did not check

- Whether EEA noise services work from a browser, and whether a live radar feed exists.
- Whether the microphone itself was recording in every hour with sensor readings. We only know that the device was on.
- Whether the 15 to 20 percent false detection figure applies to the current BirdNET version. It comes from an earlier estimate.
- Whether the PurpleAir limits still apply. The forum posts are from 2022 and 2023.
- BirdWeather's "About" page mentions about 2,000 active stations, our own query returned 11,930. The page may be old, or "active" may be defined differently. Not confirmed.
- The profiles are built from literature, not from interviews.
- "We did not find it" is not the same as "it does not exist".

## How to make this stronger

1. Run a systematic search (Scopus or Elicit) with these keys: urban biodiversity, acoustic, noise, light, air quality, open platform.
2. Interview 3 to 5 scientists, including mentor contacts.
3. Check Wildlabs and GBIF project lists for platforms we missed.
