# ETERIS · Open Urban Ecological Observatory

[Open ETERIS in your browser](https://eteris-kaunas-observatory.tautcoral2048.chatgpt.site/) · [Exhibition plan](ROADMAP.md) · [Research notes](ETERIS-field-audit.md)

**What lives in the air above our cities, and what changes around it?**

ETERIS is a systems design project for a global observatory of the **urban air biome**, starting with birds and insects. Its goal is to let **anyone, anywhere explore public observations from any participating station**, compare cities and contribute to research. You could follow a species across continents without owning a sensor, or build and run a station on your own without joining an organisation.

**Current stage:** [Explore the Kaunas prototype](https://eteris-kaunas-observatory.tautcoral2048.chatgpt.site/#atlas). Its three stations are simulated. The worldwide archive, live listening, automatic contributions and private messaging described below are design goals.

## One observation, a worldwide conversation

Imagine you install a station on your balcony in Kaunas. Someone in Peru browsing the species library notices a call at an unexpected time of year. They compare it with other public records and spot a pattern you missed. If you have enabled contact, they can ask what was happening near the microphone. You might share a photo, explain that the microphone moved or offer to repeat the observation. Together you can check the identification and share what you learned.

Either person could be a curious individual, a student or a professional researcher. What makes the exchange useful is that **the person who notices a pattern and the person who can explain the conditions around a sensor can work on the same record**, wherever they live.

## Open tools for building your own station

Our aim is to make the hardware designs, software, methods and shareable data as open as possible. The planned path for an individual builder is simple.

1. **Download and adapt.** Start with the [prototype station kit](ETERIS-NODE.zip). It includes printable STL parts, editable STEP models and software. Print the enclosure and mount yourself or use a nearby fabrication service.
2. **Source the electronics.** Sensors, a controller and power components must be bought or obtained separately. The build guide should list compatible parts, estimated costs and alternatives available in different countries.
3. **Install and contribute.** Follow the proposed setup guide to assemble the station, check placement and readings, connect it to the internet and choose what to share automatically. Receiving questions from other participants is optional.

The current kit is a design mock-up. Outdoor operation and end-to-end publishing still need testing. Each release should state which files and datasets can be reused and under what terms. Private details, sensitive species locations and third-party material require their own safeguards.

## How the observatory connects the data

A single record should work as a point on a map, an entry in a species library and part of a dataset someone else can investigate. The system is designed to connect four activities.

1. **Observe.** Individuals, schools and institutions host stations that contribute repeated observations automatically. Existing monitoring networks and public datasets can fill gaps where their coverage and methods fit.
2. **Explore.** Choose a place and time in the Atlas. Compare wildlife detections with sound, radio-frequency measurements, airborne particles, artificial light and weather. Each layer should show its source, units, coverage and uncertainty.
3. **Investigate together.** Follow a detection into the library, check identification confidence and recording effort, and ask a consenting station owner or another contributor for context. Shared methods and downloadable records let anyone test the same question elsewhere.
4. **Return to the evidence.** Look for seasonal patterns, unexpected appearances or persistent changes. If a city changes a street or a habitat, revisit the same sites and compare them with similar places that stayed unchanged. Record what the team learned and what still needs study.

## Radio · Listen to wildlife around the world

**What was that sound? Is it usually heard here at this time of year?**

Imagine opening the Radio map at dawn in Tokyo. You choose a station sharing live audio and hear a call. A marker on the listening timeline shows a possible bird identification. Tap it to learn the common and scientific names, hear the call again where replay is available and see which other stations have recorded that species. Switch to New York and check the local time there. What can you hear, and which sounds can the station identify?

The proposed Radio feature pairs live environmental sound with time-stamped detections of birds, insects and other wildlife where identification is supported. A species card would show seasonal patterns, a map of recorded detections and a separately sourced species range where available. Sparse coverage would be labelled **insufficient evidence**. An unexpected detection is a reason to check the recording.

[Try Radio in the prototype](https://eteris-kaunas-observatory.tautcoral2048.chatgpt.site/#radio). It plays credited reference recordings. The Tokyo and New York stations are examples of the intended experience. Live audio would be available only from participating stations approved for public listening.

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

## Try it in Kaunas

1. [Explore the Atlas](https://eteris-kaunas-observatory.tautcoral2048.chatgpt.site/#atlas). Search for Kaunas, select a station and turn on noise and bird calls. Move through the day. Could traffic make a call harder to hear?
2. [Filter the detection library](https://eteris-kaunas-observatory.tautcoral2048.chatgpt.site/#library). Download a sample CSV and inspect the records behind the display.
3. [Listen to a reference recording](https://eteris-kaunas-observatory.tautcoral2048.chatgpt.site/#radio). These clips illustrate species sounds. Radio-frequency readings are a separate environmental layer.

## What the prototype shows

| Source | How to read it |
| --- | --- |
| Three simulated Kaunas stations | Practice comparing hourly patterns. These values cannot establish conditions at a real site. |
| Public weather and air quality services | Regional model estimates where available. Nearby streets may share one estimate. |
| Wildlife audio | Reference recordings with [credits and licences](wildlife/CREDITS.txt). A detection is not a count of individual animals. |
| Radio measurements | An exploratory layer. A signal reading alone cannot establish harm to wildlife. |

The prototype has no permanent ETERIS station broadcasting to it. Public viewing requires no account. Opt-in messaging and voluntary evidence sharing are proposals in the [exhibition plan](ROADMAP.md).

## Take part

- **Individuals and schools** can [plan an observation](https://eteris-kaunas-observatory.tautcoral2048.chatgpt.site/#network) and identify someone who can maintain a fixed station.
- **Researchers** can review the [evidence](ETERIS-scientific-evidence.md) and suggest how to record missing data, observation effort or identification uncertainty.
- **Makers and Fab Labs** can inspect the [station kit](ETERIS-NODE.zip) and test how a removable mount fits different surfaces. Electronics are sourced separately. The enclosure is a design mock-up.
- **Municipalities and building managers** can identify a local trend to investigate, a comparison site and a team that could use the findings.

To propose a study or report an issue, [open a GitHub issue](https://github.com/mariusasmantavicius-commits/eteris-web/issues). Use a broad location. Keep private contact details, unreviewed audio and sensitive species locations out of public posts.

## Run locally for editing

Clone or extract the repository. In the folder containing `index.html`, run `python3 -m http.server 8000 --bind 127.0.0.1`. Open `http://127.0.0.1:8000/` on that computer while the server is running. For visitors, share the [public preview](https://eteris-kaunas-observatory.tautcoral2048.chatgpt.site/).

See [START.txt](START.txt) for offline use and [STATION.txt](STATION.txt) for the optional local recorder. Public feeds and street maps require internet access.

<details>
<summary>Working on the website together</summary>

Pull the latest main branch, create a branch for your change and request review before merging. Check Home, Atlas, Compare, Radio, Library and Build on a phone, tablet and desktop.

- Keep script order in `index.html`. Main styles are in `style.css`.
- Home and navigation use `welcome.js` and `app.js`.
- The atlas and comparisons use `explorer.js`, `city.js`, `streets.js`, `periods.js` and `world.js`.
- Audio and detection views use `node-radio.js` and `library.js`. Preserve the recording credits.

Publishing the hosted site and rebuilding the offline ZIP are separate steps. Never commit credentials or personal recordings.

</details>

**Marius A. & Mindaugas N.**<br>
KTU Design Workshop · Design for Sustainable Future · Master’s Programme<br>
Kaunas, Lithuania
