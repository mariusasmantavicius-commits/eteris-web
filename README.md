# ETERIS · Open Urban Ecological Observatory

[Open ETERIS in your browser](https://eteris-kaunas-observatory.tautcoral2048.chatgpt.site/) · [Exhibition plan](ROADMAP.md) · [Research notes](ETERIS-field-audit.md)

**What lives in the air above our cities, and what changes around it?**

ETERIS is a systems design project for a global, community-built observatory of the **urban air biome**. We use that term for life in urban airspace, starting with birds and insects. The aim is to bring species records, environmental measurements and local knowledge together so anyone can explore how a city changes across hours, seasons and years.

**Current stage:** [Explore the Kaunas prototype](https://eteris-kaunas-observatory.tautcoral2048.chatgpt.site/#atlas). Its three stations are simulated. The worldwide observation archive and collaboration tools described below are design goals.

## What connects the observations?

A school records a bird call in its courtyard. A local ornithologist recognises a species rarely reported there in winter. A researcher abroad wants to know whether the same call appeared elsewhere that week. **All three need to be able to follow the same observation back to its place, time and evidence.**

That connection is the central design choice in ETERIS. A single record should work as a point on a map, an entry in a species library and part of a dataset someone else can investigate. The system is designed to connect four activities.

1. **Observe.** Residents, schools and institutions host stations that contribute repeated observations automatically. Existing monitoring networks and public datasets can fill gaps where their coverage and methods fit.
2. **Explore.** Choose a place and time in the Atlas. Compare wildlife detections with sound, radio-frequency measurements, airborne particles, artificial light and weather. Each layer should show its source, units, coverage and uncertainty.
3. **Investigate together.** Follow a detection into the library, check identification confidence and recording effort, and ask a consenting host or local specialist for context. Shared methods and downloadable records let other teams test the same question elsewhere.
4. **Return to the evidence.** Look for seasonal patterns, unexpected appearances or persistent changes. If a city changes a street or a habitat, revisit the same sites and compare them with similar places that stayed unchanged. Record what the team learned and what still needs study.

## Who could use the network?

| Participant | A question they could investigate |
| --- | --- |
| Resident or station host | Which birds and insects are detected near my home at dawn, and how does that change through the year? |
| School biology class | Can our class build a local species library and compare the schoolyard with a nearby park over a term? |
| Researcher working internationally | Could a researcher in Peru verify an unexpected record in Kaunas with a local observer, then check comparable records from other cities? |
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

The prototype has no permanent ETERIS station broadcasting to it. Public viewing requires no account. Host messaging and researcher access to private observations are proposals in the [exhibition plan](ROADMAP.md).

## Take part

- **Residents and schools** can [plan a local observation](https://eteris-kaunas-observatory.tautcoral2048.chatgpt.site/#network) and identify someone who can maintain a fixed station.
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

Marius and Mindaugas · KTU Design Workshop · Kaunas, Lithuania
