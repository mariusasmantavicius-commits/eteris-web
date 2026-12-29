# ETERIS · The air is never empty

[Open ETERIS in your browser](https://mariusasmantavicius-commits.github.io/eteris-web/) · [Lietuviškai](https://mariusasmantavicius-commits.github.io/eteris-web/?lang=lt) · [Exhibition plan](ROADMAP.md) · [Research notes](ETERIS-field-audit.md) · [What scientists miss](docs/SCIENTIST-GAPS.md)

**What fills the air of a city, seen and unseen, and what moves together in it?**

ETERIS is a prototype of an open, worldwide observatory for city air. It puts three groups of signals on one clock:

- **Life.** Birds, bats and insects.
- **Waves.** Sound, light and radio waves.
- **Particles and weather.** Fine dust, temperature, wind and rain.

Things that seem unrelated often share a cause, an hour or a place. When daylight fades, low-band radio from far away grows stronger. When a street gets louder, a microphone may hear fewer birds. ETERIS helps anyone notice such a pattern, question it and test it somewhere else.

It is made for scientists, urban designers, schools, city teams and curious people. Nobody needs an account, an institution or equipment to begin.

**No ETERIS station is installed yet.** The Atlas opens with real public stations run by volunteers on the BirdWeather network. A second set, one choice away, shows 36 demonstration stations with every signal ETERIS hopes to measure. Their values are simulated and labelled.

## From broadcasting to listening

On [12 June 1926](https://kaunas.archyvai.lrv.lt/lt/naujienos/lietuvos-radijui-100-50P/), Lithuania’s first radio broadcast went out from Kaunas. Listeners abroad wrote back. A century later, ETERIS takes that exchange in a new direction. What could people discover if they listened to the air in one another’s cities?

The project celebrates the 2026 centenary of Lithuanian radio and draws on [interwar Kaunas modernism](https://whc.unesco.org/en/list/1661/). We interpret freedom in two ways. People can share knowledge across borders. Birds and insects need space to move through a city. The [NODE design brief](NODE.md) translates this idea into an adaptable object, drawing on the forms of period radios and architecture.

## Use what exists. Measure what’s missing.

**The first question is “What can we learn here with the data we already have?”** ETERIS aims to bring reliable open data and existing monitoring networks into a shared, near-real-time view of cities worldwide. Someone can contribute by connecting a source they already manage, sharing a method or checking a record. A useful contribution may require no new equipment at all.

A school investigating dawn activity might already have suitable weather data and a working recorder. If both cover the right place and hours, the class can start comparing. If the device logs only sound levels, it cannot identify a bird call. The next step is to look for compatible recordings or borrow a microphone before buying one.

The map requests records directly from [external providers](docs/DATA-SOURCES.md). Each layer has its own coverage, update schedule and terms. Weather and PM2.5 estimates describe a region. Satellite imagery can be days or years old. Our target for a current view is an observation within 24 hours, or sooner if the study requires it. Check the observation time before comparing layers.

## Try the prototype

| Start here | What you can do today | Data |
| --- | --- | --- |
| [Atlas](https://mariusasmantavicius-commits.github.io/eteris-web/#atlas) | Turn a globe of live public stations, zoom to a street, switch to a flat map or to data without losing your place. Birds, sound, light, air, weather, migration by radar and species by month. Open a station, run its last hours, hear what it recorded and compare it with a place on the other side of the Earth. Needs a wide screen; phones get the earlier map. | Real records, automatic names. Air and weather are model estimates |
| [Atlas, demonstration](https://mariusasmantavicius-commits.github.io/eteris-web/#atlas?l=eteris) | The same globe with 36 invented stations and 12 signals, radio waves included. | Simulated |
| [Listen](https://mariusasmantavicius-commits.github.io/eteris-web/#atlas?p=listen) | Tune through fresh recordings from west to east and say whether you hear the animal that the computer named. | Real records, automatic names |
| [Patterns](https://mariusasmantavicius-commits.github.io/eteris-web/#atlas?v=data) | Ask how two signals go together at a real station over 1, 7 or 14 days, or at a demonstration station over a year. See what is left after day and night are set aside, download the data and repeat the calculation with [a short script](ETERIS-patterns.py). | Real or simulated, always labelled |
| [Worked example](https://mariusasmantavicius-commits.github.io/eteris-web/#example) | Do louder hours have fewer bird calls? Six stations on six continents, 14 days, every step open to checking. | Real records, automatic names |
| [Field guide](https://mariusasmantavicius-commits.github.io/eteris-web/#learn) | Read short chapters on life, waves and particles, look up 28 species and hear traffic hide a blackbird. | Text and three reference recordings |
| [Earlier real-data map](https://mariusasmantavicius-commits.github.io/eteris-web/#layers) and [recordings](https://mariusasmantavicius-commits.github.io/eteris-web/#radio) | Satellite, radar and species layers, GeoJSON export, and an archive of recent BirdWeather clips. | Real records, automatic names |
| [Take part](https://mariusasmantavicius-commits.github.io/eteris-web/#join) | Listen for ten minutes, run a [45-minute lesson](https://mariusasmantavicius-commits.github.io/eteris-web/#lesson), [plan a study](https://mariusasmantavicius-commits.github.io/eteris-web/#network), [check whether data already exist](https://mariusasmantavicius-commits.github.io/eteris-web/#coverage), [host a station](https://mariusasmantavicius-commits.github.io/eteris-web/#host) or [build one](https://mariusasmantavicius-commits.github.io/eteris-web/#build). | Plans and examples. Coverage results are simulated |
| [Data and methods](https://mariusasmantavicius-commits.github.io/eteris-web/#research) | See sources, quality labels, methods, downloads, GIS files and how to cite. | |

The whole website works in English and Lithuanian. Links from earlier versions open the matching page.

**What the records mean.** BirdWeather identifications need review. Recent results may be limited to the latest 100 detections and listening time can be unknown. GBIF dots show reported occurrences. Gaps in either source cannot establish absence. Real and simulated stations are never shown together, and every row of a download says which it is.

**Bats** are part of the demonstration. A real station would need an ultrasonic microphone to notice them.

**What the patterns mean.** At a real station a link is a question worth testing, and it does not prove a cause. Hours when the station was not working are left out, and so are days before a station was moved. In the demonstration we built the links in from general knowledge, so finding one shows only how the tool works.

**Before using real data on a large scale**, ask BirdWeather (support@birdweather.com). Their [terms](https://www.birdweather.com/terms-of-service) limit copying and redistribution. ETERIS reads only what a visitor opens and keeps no copy.

**What remains a prototype.** No permanent ETERIS station is broadcasting. Owner accounts and contact requests are simulations. No messages are delivered. Automated coverage checks for arbitrary addresses, a shared worldwide archive and automatic station publishing remain goals.

**Continuing the project?** [Start with the handoff](AGENTS.md) for source files and working rules. [See the five workstreams](ROADMAP.md) for the full exhibition checklist and the [changelog](CHANGELOG.md) for what changed. Use GitHub **Code → Download ZIP** for the whole project. The website’s [offline package](ETERIS-offline.zip) is a separate snapshot.

## The network we want to build

### One observation, a worldwide conversation

You install a station on your balcony. Someone on another continent notices an unexpected winter call in the archive. With your permission, they ask what changed nearby. You share a photograph showing that the microphone moved. Now you can investigate whether the recording conditions explain the pattern. Either of you could be a student, a researcher or simply curious.

### One adaptable station, only where needed

The **Check coverage** walkthrough starts with a place, a time period and a question. ETERIS would explain what is already usable, where a source offers only regional context and which specific measurement is missing. If coverage is uncertain, it should help verify the source before suggesting a purchase.

When a gap is confirmed, the [ETERIS NODE design brief](NODE.md) offers a starting point. Use a compatible device you already own, share or repair idle equipment, or add only the module needed. Check calibration and recording quality before accepting reused hardware. Replaceable parts let a station adapt as needs change and reduce demand for materials, energy and maintenance.

[Download 3D parts only](https://raw.githubusercontent.com/mariusasmantavicius-commits/eteris-web/main/ETERIS-NODE-3D.zip) or [download the full prototype kit](https://raw.githubusercontent.com/mariusasmantavicius-commits/eteris-web/main/ETERIS-NODE.zip). Extract the ZIP before importing a STEP assembly into CAD or an STL part into a slicer. These are earlier fit studies. The exhibition model will be a 3D print without electronics. The proposed field station would use a power outlet, with solar power subject to a feasibility study. Print only the parts you need, at home or through a Fab Lab. The enclosure is a mock-up. Outdoor operation and automatic publishing still need testing.

We aim to publish reusable hardware designs, software, methods and data under explicit licences. Check each source’s terms before storing or redistributing observations. A publicly visible feed may have limits on reuse.

### A shared record across the map, patterns and recordings

A detection should carry its place, time, source and uncertainty wherever it appears. On the map, see it next to sound, light, radio waves, particles and weather. In Patterns, compare it across hours, seasons or cities. Listen when authorised audio exists, and review the evidence in the archive. A radio-frequency reading describes the electromagnetic environment. It cannot tell us what an animal sounded like or establish harm.

### Listen to wildlife around the world

**What was that sound? Is it usually heard here at this time of year?**

The field guide and the map are linked both ways. A species page shows at which stations it is heard, and a station shows whom it hears. The [station examples](https://mariusasmantavicius-commits.github.io/eteris-web/#tune) go further with fictional detections in Kaunas, Tokyo and New York: local time, delay, a suggested name and whether the call is typical there. If there are too few observations to judge, the interface says so. A future version needs dated, expert-sourced range maps alongside observed records.

Live listening would require a station approved for public audio. The [current player](https://mariusasmantavicius-commits.github.io/eteris-web/#live) accepts a permitted external stream. The [reference recordings](wildlife/CREDITS.txt) have separate sources and licences.

## Who could use the network?

| Participant | A question they could investigate |
| --- | --- |
| Individual station owner | Which birds and insects are detected near my home at dawn, and how does that change through the year? |
| Anyone exploring from home | Where else has this species been detected, and do the same patterns appear in cities in other countries? |
| School biology class | Can our class build a local species library and compare the schoolyard with a nearby park over a term? |
| Researcher working internationally | How do seasonal detections in Kaunas, Tokyo and New Orleans compare when we account for different recording schedules? |
| Universities and ornithological societies | Can teams agree on a listening schedule, review uncertain identifications and study seasonal movement across multiple cities? |
| Municipalities, environmental organisations and urban designers | Where are conditions changing most, and what happened to sound levels and wildlife detections after a street redesign? |

These are proposed studies. A detection alone cannot establish migration or abundance. A gap in recordings may reflect missing coverage. Two signals moving together can suggest a research question without establishing a cause.

## Take part

- **Individuals and schools** can [plan an observation](https://mariusasmantavicius-commits.github.io/eteris-web/#network) and identify someone who can maintain a fixed station.
- **Researchers** can review the [evidence](ETERIS-scientific-evidence.md) and suggest how to record missing data, observation effort or identification uncertainty.
- **Makers and Fab Labs** can inspect the [station kit and opening instructions](NODE.md) and test how a removable mount fits different surfaces. Electronics are sourced separately. The enclosure is a design mock-up.
- **Municipalities and building managers** can identify a local trend to investigate, a comparison site and a team that could use the findings.

To propose a study or report an issue, [open a GitHub issue](https://github.com/mariusasmantavicius-commits/eteris-web/issues). Use a broad location. Keep private contact details, unreviewed audio and sensitive species locations out of public posts.

[How to contribute](CONTRIBUTING.md) · [Community conduct](CODE_OF_CONDUCT.md) · [Accessibility](ACCESSIBILITY.md) · [Security](SECURITY.md)

## Licences

**Software** · [MIT](LICENSE) for original project code. **Documentation** · [CC BY 4.0](CC-BY-4.0.txt) for the original texts listed in the [reuse guide](LICENSING.md).

The ETERIS logo and identity artwork are excluded from these grants. Designs, recordings, datasets and third-party materials have separate terms. Check the [file-by-file scope](LICENSING.md) before reuse.

## Run locally for editing

Clone or extract the repository. In the folder containing `index.html`, run `python3 -m http.server 8000 --bind 127.0.0.1`. Open `http://127.0.0.1:8000/` on that computer while the server is running. For visitors, share the [public preview](https://mariusasmantavicius-commits.github.io/eteris-web/).

See [START.txt](START.txt) for offline use and [STATION.txt](STATION.txt) for the optional local recorder. Public feeds and street maps require internet access.

**Co-creators · Marius A. & Mindaugas N.**<br>
KTU Design Workshop · Design for Sustainable Future · Master’s Programme<br>
Kaunas, Lithuania
