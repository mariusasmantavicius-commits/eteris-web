# ETERIS · Open Urban Ecological Observatory

[Open ETERIS in your browser](https://eteris-kaunas-observatory.tautcoral2048.chatgpt.site/) · [Exhibition plan](ROADMAP.md) · [Research notes](ETERIS-field-audit.md)

**Which birds and insects can you hear in a city, and what changes around them?**

ETERIS brings wildlife detections and environmental data onto one map and timeline. Choose a place and an hour, then compare what a microphone picked up with noise, weather or other conditions. Did birds call less often, or did traffic make them harder to detect? Seeing both signals together helps you decide what to investigate next.

We are designing a global observatory of the **urban air biome**, starting with birds and insects. Anyone should be able to explore public records from any participating station, build a station independently or work with someone on the other side of the world.

## Try the prototype

| Start here | What you can do today |
| --- | --- |
| [Atlas](https://eteris-kaunas-observatory.tautcoral2048.chatgpt.site/#atlas) | Find Kaunas and explore three simulated stations. Compare noise and bird detections over a day. |
| [Radio](https://eteris-kaunas-observatory.tautcoral2048.chatgpt.site/#radio) | Choose a demo station and listen to a reference call. These clips were recorded separately. |
| [Library](https://eteris-kaunas-observatory.tautcoral2048.chatgpt.site/#library) | Filter sample detections by place or species and download a CSV. |
| [Build](https://eteris-kaunas-observatory.tautcoral2048.chatgpt.site/#build) | Inspect the enclosure files and compare electronics options. Electronics are purchased separately. |

**Prototype status.** No permanent ETERIS station is broadcasting. Public weather and air quality services provide regional estimates where available. A worldwide archive, automatic publishing, live station audio and private messaging are planned.

**Continuing the project?** [Start with the handoff](AGENTS.md) for design direction, source files and the first test. [See the five workstreams](ROADMAP.md) for the full exhibition checklist. Use GitHub **Code → Download ZIP** for the whole project. The website’s offline download is a separate demo snapshot.

## The network we want to build

### One observation, a worldwide conversation

You install a station on your balcony in Kaunas. Someone in Peru notices an unexpected winter call in the Library. With your permission, they ask what changed nearby. You share a photograph showing that the microphone moved. Now you can investigate whether the recording conditions explain the pattern. Either of you could be a student, a researcher or simply curious.

### Open tools for building your own station

Our aim is to make the hardware designs, software, methods and shareable data as open as possible. The planned path for an individual builder is simple.

1. **Download and adapt.** Start with the [prototype station kit](ETERIS-NODE.zip). It includes printable STL parts, editable STEP models and software. Print the enclosure and mount yourself or use a nearby fabrication service.
2. **Source the electronics.** Sensors, a controller and power components must be bought or obtained separately. The build guide should list compatible parts, estimated costs and alternatives available in different countries.
3. **Install and contribute.** The planned guide will cover assembly, placement, test readings, connectivity and automatic sharing preferences. Receiving questions from other participants is optional.

The current kit is a design mock-up. Outdoor operation and end-to-end publishing still need testing. Each release should state which files and datasets can be reused and under what terms. Private details, sensitive species locations and third-party material require their own safeguards.

### A shared record across the Atlas, Radio and Library

A detection should carry its place, time, source and uncertainty wherever it appears. In the Atlas, compare it with sound levels, radio-frequency measurements, particles, artificial light and weather. In Radio, listen when authorised audio exists. In the Library, review the evidence and compare records across seasons or cities. A radio-frequency reading describes the electromagnetic environment. It cannot tell us what an animal sounded like or establish harm.

### Radio · Listen to wildlife around the world

**What was that sound? Is it usually heard here at this time of year?**

Switch from Tokyo to New York on the proposed Radio map. Each station shows its local time. As you listen, tap a detection to see a suggested species name, hear a permitted replay and learn where else the network has recorded it. A separate range map shows where specialists expect the species. If there are too few observations to judge whether a call is unusual, the interface should say so.

Live listening would require a station approved for public audio. The [current player](https://eteris-kaunas-observatory.tautcoral2048.chatgpt.site/#live) accepts a permitted external stream. The [reference recordings](wildlife/CREDITS.txt) have separate sources and licences.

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

- **Individuals and schools** can [plan an observation](https://eteris-kaunas-observatory.tautcoral2048.chatgpt.site/#network) and identify someone who can maintain a fixed station.
- **Researchers** can review the [evidence](ETERIS-scientific-evidence.md) and suggest how to record missing data, observation effort or identification uncertainty.
- **Makers and Fab Labs** can inspect the [station kit](ETERIS-NODE.zip) and test how a removable mount fits different surfaces. Electronics are sourced separately. The enclosure is a design mock-up.
- **Municipalities and building managers** can identify a local trend to investigate, a comparison site and a team that could use the findings.

To propose a study or report an issue, [open a GitHub issue](https://github.com/mariusasmantavicius-commits/eteris-web/issues). Use a broad location. Keep private contact details, unreviewed audio and sensitive species locations out of public posts.

## Run locally for editing

Clone or extract the repository. In the folder containing `index.html`, run `python3 -m http.server 8000 --bind 127.0.0.1`. Open `http://127.0.0.1:8000/` on that computer while the server is running. For visitors, share the [public preview](https://eteris-kaunas-observatory.tautcoral2048.chatgpt.site/).

See [START.txt](START.txt) for offline use and [STATION.txt](STATION.txt) for the optional local recorder. Public feeds and street maps require internet access.

**Marius A. & Mindaugas N.**<br>
KTU Design Workshop · Design for Sustainable Future · Master’s Programme<br>
Kaunas, Lithuania
