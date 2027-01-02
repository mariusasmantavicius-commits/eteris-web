# Atlas data sources

Checked on 27 and 29 December 2026 from the live site in a real browser. Data load straight into the visitor's browser. Kept in this repository: the six rows of the worked example in `example-data.js`, the number of BirdWeather stations per 2° cell on 28 December 2026 (counts only) and hourly summaries of one radar night in `atlas-data.js`, 59 radar nights in `atlas-nights.js`, daily positions of 49 tagged birds in `tracks-birdmap.js` and `tracks-inbo.js`, and 109 city borders in `city-outlines.js`. The last three files name their own licences at the top. The MIT licence of the code does not cover them.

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
| Species by month | [GBIF](https://www.gbif.org) map tiles and counts | Documented records in the cells of a fixed grid of longitude and latitude (geohash), all years together | Days | More observers give more records. Not a range and not a route. |
| Animals in a city | [GBIF](https://www.gbif.org/developer/occurrence) occurrence search | Single records with an exact place (100 m or better) within 8 km of the centre, last five years | Days | At most 750 records of a group and 1,200 to compare with, taken at even steps. Shows where people record, so ETERIS only compares groups with each other. Each dataset has its own licence and is listed by GBIF. Nothing is stored in this repository. |
| Street noise in a city | Worked out from OpenStreetMap streets | Our estimate | Weekly | Typical level for the class of street, falling with distance. No traffic counts, no buildings. Not decibels to rely on. |
| Greenery and water in a city | OpenStreetMap through OpenFreeMap | Drawn by volunteers | Weekly | Single street trees are missing. |
| Street lamps, Paris | [Ville de Paris, éclairage public](https://opendata.paris.fr/explore/dataset/eclairage-public/), ODbL | 163,293 lamps with lumens | As published | Public lamps only. No shop windows, no cars. |
| Weather and air of past years in a city | [Open-Meteo archive](https://open-meteo.com/en/docs/historical-weather-api) and air quality history, CC BY 4.0 | Model | Hourly, five years, air from August 2022 | One value for the whole city. |
| Towns | [GeoNames](https://www.geonames.org), CC BY 4.0 | 58,661 places with 5,000 people and more | Static, in `data/towns` | City districts removed, 2 Lithuanian names corrected by hand. |
| Night migration, 1 to 2 October 2026 | [Aloft](https://aloftdata.eu), CC0 | Vertical profiles of 64 weather radars made with vol2bird. Mean animals per km and hour between 200 and 4000 m, direction, and mean height above sea level weighed by traffic | Historical | Species unknown, bats and insects included, radars not calibrated with each other. The height profile is read live from the archive. |
| Night migration, 1 to 29 April and 1 to 30 October 2026 | Aloft monthly files, CC0 | The same radars. One value a night: mean of 17 to 05 UTC, at least seven usable hours | Historical | Recalculated from the source on 30 December 2026. The hourly night above came out the same in all 832 values. Very high values in Romania may include rain or insects. |
| Migration routes: cranes, eagles, storks, osprey, bittern | [BirdMap Data](https://doi.org/10.15468/vnwmrx), CC BY-NC 4.0, read through GBIF | GPS positions of 30 tagged birds, 2006 to 2022 | Historical | **Non-commercial use only.** Reduced to one real position a day and rounded to 0.1°. For most eagles, storks and ospreys the source has no positions from the nesting months, so those journeys have an open beginning and end. |
| Migration routes: gulls, harriers, curlew, spoonbill, turtle dove, corn crake, short-eared owl | [INBO](https://ipt.inbo.be) bird tracking datasets, CC0, read through GBIF | GPS positions of 19 tagged birds, 2013 to 2025. DOIs are in `tracks-inbo.js` | Historical | Reduced and rounded in the same way. |
| Relief | [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) in the Terrarium format | Heights, drawn as shading | Static | Made from [many surveys](https://github.com/tilezen/joerd/blob/master/docs/attribution.md), each with its own credit: ArcticDEM, EU-DEM (Copernicus), Kartverket, Environment Agency, Geoscience Australia, offene Daten Österreichs, Open Government Licence Canada, LINZ, INEGI, ETOPO1 (NOAA), 3DEP, GMTED2010 and SRTM (USGS). Shading is exaggerated. |
| City borders | [geoBoundaries](https://www.geoboundaries.org) gbOpen, CC BY 4.0 | 109 municipal borders, simplified | Static | The original source of each country is listed in `city-outlines.js`. Other cities show the municipal lines of the base map. |
| Temperature, humidity and wind on the map | [Open-Meteo open data](https://github.com/open-meteo/open-data), CC BY 4.0, model [NOAA GFS](https://www.ncei.noaa.gov/products/weather-climate-models/global-forecast) | Model estimate | Hourly, a new run every six hours | One value every 13 km, the whole Earth. The files are read in the browser, in pieces, and ETERIS stores none of them. Files are kept for seven days. Colour between two values is interpolated. |
| PM2.5, PM10 and NO₂ on the map | The same open data, models Copernicus CAMS Global and CAMS Europe | Model estimate | Hourly, outside Europe NO₂ every three hours, a new run every twelve hours | 11 km in Europe, 44 km elsewhere, blended at the edge. Colours follow the bands of the [European Air Quality Index](https://airindex.eea.europa.eu/AQI). If the files cannot be read, the free Open-Meteo service gives fewer points and the legend says how far apart they are. |
| Distance to the closest station | Worked out from the BirdWeather count of 28 December 2026 in squares of two degrees | Our calculation | Static | Rounded to about 100 km. |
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
