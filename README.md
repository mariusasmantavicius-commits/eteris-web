# ETERIS · Open Urban Ecological Observatory

An open, decentralised observation network exploring how human-generated radio frequencies, noise and artificial light affect urban wildlife.

Static exhibition prototype by Marius and Mindaugas. Snapshot of the public v37 frontend. No build step.

## Preview

[Open ETERIS in your browser](https://eteris-kaunas-observatory.tautcoral2048.chatgpt.site/)

No installation or account required. The Kaunas stations are simulated. The audio clips are reference recordings.

## Run locally for editing

Extract or clone the repository. In the folder containing `index.html`, run `python3 -m http.server 8000 --bind 127.0.0.1`. Open `http://127.0.0.1:8000/` on the same computer while the server is running. Share the public preview link above with others. Public feeds need internet access.

## Editing together
Pull main before starting. Use one branch per change, then open a pull request and ask the other teammate to review it. Check #home, #atlas, #radio, #library and #build on desktop and phone before merging.

- index.html loads the scripts in order. Keep this order.
- style.css contains the visual rules. welcome.js and app.js contain page content and navigation.
- explorer.js, city.js, streets.js, periods.js and world.js handle geographic and time views.
- node-radio.js and library.js cover listening and wildlife views. Keep wildlife/CREDITS.txt with the media.
- ETERIS-offline.zip is a separate downloadable snapshot. Editing the site does not rebuild that ZIP.

GitHub changes do not automatically update the existing ChatGPT Site. Coordinate publication separately. Do not commit credentials, private recordings or user data.

