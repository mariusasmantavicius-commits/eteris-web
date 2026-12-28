# ETERIS · Open Urban Ecological Observatory

[Open ETERIS in your browser](https://mariusasmantavicius-commits.github.io/eteris-web/) · [Exhibition plan](ROADMAP.md) · [Research notes](ETERIS-field-audit.md) · [What scientists miss](docs/SCIENTIST-GAPS.md) · [Old version 0.2.0](https://mariusasmantavicius-commits.github.io/eteris-web/old-version-0.2.0/)

**Which birds and insects can you hear in a city, and what changes around them?**

Open the Atlas to see where listening stations have detected birds. Pick a station and compare detections with estimated temperature and airborne particles over the same hours. A gap invites a question. Were fewer birds calling, did traffic mask their calls, or was the recorder offline? A [simulated day in Kaunas](https://mariusasmantavicius-commits.github.io/eteris-web/#day) lets you explore how background noise can complicate the interpretation.

We are designing a global observatory of the **urban air biome**, starting with birds and insects. Anyone should be able to explore public records from any participating station, build a station independently or work with someone on the other side of the world.

## From broadcasting to listening

On [12 June 1926](https://kaunas.archyvai.lrv.lt/lt/naujienos/lietuvos-radijui-100-50P/), Lithuania’s first radio broadcast went out from Kaunas. Listeners abroad wrote back. A century later, ETERIS takes that exchange in a new direction. What could people discover if they listened to the air in one another’s cities?

The project celebrates the 2026 centenary of Lithuanian radio and draws on [interwar Kaunas modernism](https://whc.unesco.org/en/list/1661/). We interpret freedom in two ways. People can share knowledge across borders. Birds and insects need space to move through a city. The [NODE design brief](NODE.md) translates this idea into an adaptable object, drawing on the forms of period radios and architecture.

## Use what exists. Measure what’s missing.

**The first question is “What can we learn here with the data we already have?”** ETERIS aims to bring reliable open data and existing monitoring networks into a shared, near-real-time view of cities worldwide. Someone can contribute by connecting a source they already manage, sharing a method or checking a record. A useful contribution may require no new equipment at all.

A school investigating dawn activity might already have suitable weather data and a working recorder. If both cover the right place and hours, the class can start comparing. If the device logs only sound levels, it cannot identify a bird call. The next step is to look for compatible recordings or borrow a microphone before buying one.

The Atlas requests data directly from [external providers](docs/DATA-SOURCES.md). Each layer has its own coverage, update schedule and terms. Weather and PM2.5 estimates describe a region. Satellite imagery can be days or years old. Our target for a current view is an observation within 24 hours, or sooner if the study requires it. Check the observation time before comparing layers.

## Try the prototype

| Start here | What you can do today |
| --- | --- |
| [Atlas](https://mariusasmantavicius-commits.github.io/eteris-web/#map) | Filter by latest report (1 hour, 24 hours or a 7-day archive). Scrub the local day. Compare daily PM2.5 and temperature estimates over past weeks, months, years or custom dates. Inspect automatic identifications, filter by confidence and export detections as CSV. Export stations in view as CSV or GeoJSON. Dashed ETERIS example nodes are simulated. |
| [Kaunas day](https://mariusasmantavicius-commits.github.io/eteris-web/#day) | Pick a study site and move the local hour slider to compare simulated signals over 24 hours. |
| [Radio](https://mariusasmantavicius-commits.github.io/eteris-web/#radio) | Choose a BirdWeather station, hear available recordings and inspect species cards. View other reports from the last day, week or month. The separate city demos use reference audio. |
| [Library](https://mariusasmantavicius-commits.github.io/eteris-web/#library) | Filter example detections by place or species and export CSV or GeoJSON. The public demo is separate from the Atlas feeds. |
| [Check coverage](https://mariusasmantavicius-commits.github.io/eteris-web/#coverage) | Try three example studies to see when to reuse data, investigate a gap or consider hardware. Results are simulated. |
| [Build](https://mariusasmantavicius-commits.github.io/eteris-web/#build) | Inspect the enclosure files and compare electronics options. Electronics are purchased separately. |

**What the records mean.** BirdWeather identifications need review. Recent results may be limited to the latest 100 detections and listening time can be unknown. GBIF dots show reported occurrences. Gaps in either source cannot establish absence. Check the source field before analysing exports that include example nodes.

**What remains a prototype.** No permanent ETERIS station is broadcasting. Owner accounts and contact requests are simulations. No messages are delivered. Automated coverage checks for arbitrary addresses, a shared worldwide archive and automatic station publishing remain goals.

**Continuing the project?** [Start with the handoff](AGENTS.md) for design direction, source files and the first test. [See the five workstreams](ROADMAP.md) for the full exhibition checklist. Use GitHub **Code → Download ZIP** for the whole project. The website’s offline download is a separate demo snapshot.

## The network we want to build

### One observation, a worldwide conversation

You install a station on your balcony in Kaunas. Someone in Peru notices an unexpected winter call in the Library. With your permission, they ask what changed nearby. You share a photograph showing that the microphone moved. Now you can investigate whether the recording conditions explain the pattern. Either of you could be a student, a researcher or simply curious.

### One adaptable station, only where needed

The **Check coverage** walkthrough starts with a place, a time period and a question. ETERIS would explain what is already usable, where a source offers only regional context and which specific measurement is missing. If coverage is uncertain, it should help verify the source before suggesting a purchase.

When a gap is confirmed, the [ETERIS NODE design brief](NODE.md) offers a starting point. Use a compatible device you already own, share or repair idle equipment, or add only the module needed. Check calibration and recording quality before accepting reused hardware. Replaceable parts let a station adapt as needs change and reduce demand for materials, energy and maintenance.

[Download 3D parts only](https://raw.githubusercontent.com/mariusasmantavicius-commits/eteris-web/main/ETERIS-NODE-3D.zip) or [download the full prototype kit](https://raw.githubusercontent.com/mariusasmantavicius-commits/eteris-web/main/ETERIS-NODE.zip). Extract the ZIP before importing a STEP assembly into CAD or an STL part into a slicer. These are earlier fit studies. The exhibition model will be a 3D print without electronics. The proposed field station would use a power outlet, with solar power subject to a feasibility study. Print only the parts you need, at home or through a Fab Lab. The enclosure is a mock-up. Outdoor operation and automatic publishing still need testing.

We aim to publish reusable hardware designs, software, methods and data under explicit licences. Check each source’s terms before storing or redistributing observations. A publicly visible feed may have limits on reuse.

### A shared record across the Atlas, Radio and Library

A detection should carry its place, time, source and uncertainty wherever it appears. In the Atlas, compare it with sound levels, radio-frequency measurements, particles, artificial light and weather. In Radio, listen when authorised audio exists. In the Library, review the evidence and compare records across seasons or cities. A radio-frequency reading describes the electromagnetic environment. It cannot tell us what an animal sounded like or establish harm.

### Radio · Listen to wildlife around the world

**What was that sound? Is it usually heard here at this time of year?**

In the Radio demo, switch from Tokyo to New York. Each station shows its local time. As you listen, tap a detection to see a suggested species name, hear a permitted replay and learn where else the network has recorded it. The illustrated range maps use hand-built examples. A future version needs dated, expert-sourced ranges alongside observed records. If there are too few observations to judge whether a call is unusual, the interface should say so.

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
