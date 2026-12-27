# Atlas data sources

Checked on 27 December 2026 from the live site in a real browser. Layers load from the visitor's browser. Nothing is stored by ETERIS.

## Real layers

| Layer | Source | What it is | Freshness | Limits |
| --- | --- | --- | --- | --- |
| Bird listening stations, detections, recordings, species photos | [BirdWeather](https://app.birdweather.com/api/) public GraphQL | Stations that name birds from sound with BirdNET | Minutes | Names are automatic and not verified. Stations cluster in Europe and North America. Check the BirdWeather terms before large or commercial use. |
| Species records and range dots | [GBIF](https://www.gbif.org/developer/maps) map tiles and species match | Occurrence records | Days | Shows where people and sensors reported a species, not its range. |
| Species names, photo fallback | [iNaturalist API](https://api.inaturalist.org/v1/docs/) | Taxon data with photo licences | Live | Photos carry their own licence. |
| Species text | [Wikipedia REST API](https://en.wikipedia.org/api/rest_v1/) | Short summaries | Live | CC BY-SA. Credit is shown. |
| Artificial light, cloud-free | NASA GIBS, Black Marble 2016 composite | Satellite radiance, one fixed image | Static (2016) | Lamps and buildings only. Not today, and not sky brightness. |
| Night lights, daily | [NASA GIBS](https://wiki.earthdata.nasa.gov/x/mgnXCw), VIIRS NOAA-20 day/night band | Satellite radiance | 1 to 2 days | 500 m pixels. Cannot show one lamp. Moonlight and clouds affect it. |
| Air haze | NASA GIBS, MODIS combined aerosol optical depth | Particles in the whole air column | 1 to 2 days | Not PM2.5 at street level. |
| Rain radar | [RainViewer](https://www.rainviewer.com/api.html) | Radar mosaic | 10 minutes | Zoom limited. Check terms for heavy use. |
| PM2.5, temperature, wind, rain at a place | [Open-Meteo](https://open-meteo.com/en/docs/air-quality-api) with CAMS | Model estimate | Hourly | About 10 km grid. An estimate, not a reading. |
| Open kits | [Smart Citizen](https://developer.smartcitizen.me/) | Kits for noise, light, air and weather | Minutes | Not calibrated like reference instruments. |
| Open dust sensors | [Sensor.Community](https://github.com/opendata-stuttgart/meta/wiki/EN-APIs) | Volunteer particle sensors | Minutes | Not calibrated. Loads at city zoom. |
| Place search | [Open-Meteo geocoding](https://open-meteo.com/en/docs/geocoding-api) | Place names | Live | |
| Base map | OpenStreetMap | Streets | Live | © OpenStreetMap contributors. |

## Simulated

ETERIS example nodes (36 dashed rings) and their curves and detections are invented. They show where a node would report and what it would add. They are never mixed with real values and they are labelled in the map, the layer list and the details panel.

## Gaps and why ETERIS sensors are needed

| Gap | What exists | What an ETERIS Node adds |
| --- | --- | --- |
| Noise | No open global map. Some single kits report it. | Calibrated A-weighted level beside every detection. |
| Radio, 2.4 GHz | No open global source. | A relative signal level with a fixed receiver set-up. |
| Street-level light | Satellites see 500 m pixels. | Light at the station after dark. |
| Insects | Few open stations name insects by sound. | Insect events with the same clock as bird calls. |
| Bird sound outside Europe and North America | Very few stations. | A way for any city to join. |
| Paired readings | Sources have different clocks, places and quality. | One clock, one place, one record per detection. |

Paired readings are the main reason to build a node. Where open data already answers a question, use it first.

## Not used

Xeno-canto API v2 is closed. v3 needs a key, so recordings come from stations only. No source here was verified to be free for commercial use. Check each licence before reuse.
