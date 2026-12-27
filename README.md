# ETERIS · Open Urban Ecological Observatory

An open, decentralised observation network exploring how human-generated radio frequencies, noise and artificial light affect urban wildlife.

Static exhibition prototype by Marius and Mindaugas. Snapshot of the public v37 frontend. No build step.

## Preview
From the repository root run `python3 -m http.server 8000 --bind 127.0.0.1` and open http://127.0.0.1:8000/ in a browser. Public feeds need internet access. Example detections and reference audio do not establish local wildlife presence.

## Editing together
Pull main before starting. Use one branch per change, then open a pull request and ask the other teammate to review it. Check #home, #atlas, #radio, #library and #build on desktop and phone before merging.

- index.html loads the scripts in order. Keep this order.
- style.css contains the visual rules. welcome.js and app.js contain page content and navigation.
- explorer.js, city.js, streets.js, periods.js and world.js handle geographic and time views.
- node-radio.js and library.js cover listening and wildlife views. Keep wildlife/CREDITS.txt with the media.
- ETERIS-offline.zip is a separate downloadable snapshot. Editing the site does not rebuild that ZIP.

GitHub changes do not automatically update the existing ChatGPT Site. Coordinate publication separately. Do not commit credentials, private recordings or user data.
