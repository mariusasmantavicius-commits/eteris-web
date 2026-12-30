# Atlas data sources

Checked on 27 and 29 December 2026 from the live site in a real browser. Data load straight into the visitor's browser. ETERIS stores none of it. Results kept in this repository: the six rows of the worked example in `example-data.js`, and in `atlas-data.js` the number of BirdWeather stations per 2° cell on 28 December 2026 (counts only) and hourly summaries of one radar night.

The Atlas (`#atlas`) uses the sources below except where a row says otherwise. The earlier map (`#layers`) keeps Smart Citizen and Sensor.Community.

## Real layers

| Layer | Source | What it is | Freshness | Limits |
| --- | --- | --- | --- | --- |
| Bird listening stations, detections, recordings, species photos | [BirdWeather](https://app.birdweather.com/api/) public GraphQL | Stations that name birds from sound with BirdNET | Minutes | Names are automatic and not verified. Stations cluster in Europe and North America. The [terms](https://www.birdweather.com/terms-of-service) limit copying, storing and redistributing. Ask support@birdweather.com before large or commercial use. |
| Sound level, light and temperature at the same stations | BirdWeather PUC devices | Sensor readings about every 48 seconds | Minutes | Not calibrated. Good for comparing hours at one station, not decibels between stations. Home-made stations do not send them. |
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
| Base map | OpenStreetMap | Streets | Live | © OpenStreetMap contributors. Earlier map and fallback. |
| Base map of the Atlas | [OpenFreeMap](https://openfreemap.org) | Vector tiles from OpenStreetMap, OpenMapTiles schema | Weekly | Free, no key. © OpenStreetMap contributors. |
| Species by month | [GBIF](https://www.gbif.org) map tiles and counts | Documented records in squares, all years together | Days | More observers give more records. Not a range and not a route. |
| Night migration, 1 to 2 October 2026 | [Aloft](https://aloftdata.eu), CC0 | Vertical profiles of 64 weather radars made with vol2bird. Mean animals per km and hour between 200 and 4000 m, direction, and mean height above sea level weighed by traffic | Historical | Species unknown, bats and insects included, radars not calibrated with each other. The height profile is read live from the archive. |
| PM10, NO₂, humidity, wind direction | [Open-Meteo](https://open-meteo.com) and CAMS | Model estimate | Hourly | One value per grid point. The free service has a daily limit per connection. |
| Land pixels and countries | [Natural Earth](https://www.naturalearthdata.com), public domain | 1:50m and 1:110m shapes | Static | In `atlas-countries.json` Crimea belongs to Ukraine, northern Cyprus to Cyprus and Somaliland to Somalia. The source draws them differently. |

## Simulated

ETERIS demonstration stations (36 cities, 12 signals) and all their values are invented. They show what a full network would report. The map shows either real or demonstration stations, never both, and labels them.

## How we read BirdWeather

- Only what the visitor opens: the stations on the screen, one station, one period. At most three requests at a time.
- Hourly counts come from `station { timeOfDayDetectionCounts }`. In our check on 29 December they matched the single recordings hour by hour on four station days. The field with the same name at the top level ignored the dates, and `counts` was too high for older days outside UTC, so neither is used for hours.
- Two days that come back identical are refused.
- An hour counts as watched when at least half of the usual sensor readings arrived. Other hours are empty, not zero.
- Three recordings per period show where the station stood. If it was moved more than 2 km, the days up to the move are left out. One of the six stations in the worked example had been moved 736 km.
- If the service does not answer, the page says so. Demonstration values never fill the gap.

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
