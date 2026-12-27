# ETERIS · Open Urban Ecological Observatory

[Open ETERIS in your browser](https://eteris-kaunas-observatory.tautcoral2048.chatgpt.site/) · [Exhibition plan](ROADMAP.md) · [Research notes](ETERIS-field-audit.md)

ETERIS is an open, decentralised observation network in development. It brings together observations of urban wildlife and the light, sound, radio signals and airborne particles that share its environment.

**What changes in a neighbourhood when a building switches off its decorative lighting at night?** A lighting schedule tells us when the lamps should turn off. A sensor can show whether the site actually got darker. Observations of insects and birds give us a different piece of the picture. To interpret them, we need to know where, when and how long someone was looking or listening.

ETERIS puts those records on a shared timeline. A resident can point out a pattern, a researcher can check alternative explanations and a building manager can test a change. Repeating the observation at a nearby comparison site helps separate a local change from a shift in weather or activity across the city.

## Try it in Kaunas

1. [Explore the atlas](https://eteris-kaunas-observatory.tautcoral2048.chatgpt.site/#atlas). Search for Kaunas, select a station and turn on noise and bird calls. Move through the day. Could traffic make a call harder to hear?
2. [Listen to a reference recording](https://eteris-kaunas-observatory.tautcoral2048.chatgpt.site/#radio) or [filter the detection library](https://eteris-kaunas-observatory.tautcoral2048.chatgpt.site/#library). Download a sample CSV to see which observations sit behind the display.
3. [Review a simulated lighting trial](https://eteris-kaunas-observatory.tautcoral2048.chatgpt.site/#trial). Decide what the site manager could change and what evidence you would still need.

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
- **Municipalities and building managers** can suggest a site, a reversible intervention and a person responsible for reviewing the result.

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
