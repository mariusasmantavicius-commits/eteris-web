(async()=>{
const t=async(n,u,f)=>{const a=performance.now();try{const r=await fetch(u);const b=await r.arrayBuffer();const ms=Math.round(performance.now()-a);out.push(n+' '+r.status+' '+(r.headers.get('content-type')||'')+' '+b.byteLength+'B '+ms+'ms '+(f?f(new TextDecoder().decode(b)):''))}catch(e){out.push(n+' ERR '+e.message)}o.textContent=out.join('\n')};
const cut=n=>s=>s.slice(0,n).replace(/\s+/g,' ');
await t('ofm tilejson','https://tiles.openfreemap.org/planet',s=>{const j=JSON.parse(s);return j.tiles+' max '+j.maxzoom+' '+j.vector_layers.map(l=>l.id).join()+' attr '+j.attribution});
await t('ofm glyph','https://tiles.openfreemap.org/fonts/Noto%20Sans%20Regular/0-255.pbf');
await t('match','https://api.gbif.org/v1/species/match?name=Cuculus%20canorus',cut(200));
const K=2496287;
await t('gbif density mvt','https://api.gbif.org/v2/map/occurrence/density/1/1/0.mvt?taxonKey=5231918&bin=square&squareSize=64&srs=EPSG:3857');
await t('gbif adhoc month mvt','https://api.gbif.org/v2/map/occurrence/adhoc/1/1/0.mvt?taxonKey=5231918&month=6&bin=square&squareSize=64&srs=EPSG:3857');
await t('gbif adhoc month mvt z3','https://api.gbif.org/v2/map/occurrence/adhoc/3/4/2.mvt?taxonKey=5231918&month=1&bin=square&squareSize=32&srs=EPSG:3857');
await t('gbif adhoc error?','https://api.gbif.org/v2/map/occurrence/adhoc/0/0/0.mvt?taxonKey=5231918&month=1&year=2015,2026&bin=square&squareSize=64&srs=EPSG:3857',s=>/[<{]/.test(s.slice(0,2))?s.slice(0,150):'');
await t('aloft cov','https://aloftdata.s3-eu-west-1.amazonaws.com/coverage.csv',cut(200));
await t('aloft ltvil day','https://aloftdata.s3-eu-west-1.amazonaws.com/baltrad/daily/ltvil/2026/ltvil_vpts_20261001.csv',cut(500));
await t('aloft radars','https://aloftdata.eu/data/OPERA_RADARS_DB.json',cut(300));
await t('aloft radars2','https://raw.githubusercontent.com/enram/aloftdata.eu/main/_data/OPERA_RADARS_DB.json',cut(600));
await t('zenodo','https://zenodo.org/api/records/14711024',s=>{const j=JSON.parse(s);return JSON.stringify(j.metadata.license)});
await t('rainviewer','https://api.rainviewer.com/public/weather-maps.json',s=>{const j=JSON.parse(s);return j.radar.past.length+' '+j.radar.past[0].path+' '+j.host});
await t('gibs','https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_Black_Marble/default/2016-01-01/GoogleMapsCompatible_Level8/1/0/1.png');
await t('sc','https://data.sensor.community/airrohr/v1/filter/area=54.9,23.9,12',s=>{const j=JSON.parse(s);return j.length+' '+JSON.stringify(j[0]||{}).slice(0,300)});
await t('sck','https://api.smartcitizen.me/v0/devices/world_map',s=>JSON.parse(s).length+'');
await t('om air','https://air-quality-api.open-meteo.com/v1/air-quality?latitude=54.9&longitude=23.9&current=pm2_5,pm10,nitrogen_dioxide',cut(200));
for(const [n,q] of [['stations q','{q:stations(query:"kaunas",first:5){nodes{id name country}} c:stations(first:1,period:{count:1,unit:"day"}){totalCount}}'],['species q','{q:searchSpecies(query:"cuckoo",limit:4){nodes{id commonName}}}'],['type','{q:__type(name:"Query"){fields{name args{name}}} s:__type(name:"Station"){fields{name}} sp:__type(name:"Species"){fields{name}} se:__type(name:"StationSensors"){fields{name}}}']]){try{const r=await gq(q);out.push(n+' '+(r.errors?JSON.stringify(r.errors).slice(0,200):n==='type'?r.data.q.fields.map(f=>f.name+'('+f.args.map(a=>a.name)+')').join(' ')+' || '+r.data.s.fields.map(f=>f.name)+' || '+r.data.sp.fields.map(f=>f.name)+' || '+r.data.se?.fields.map(f=>f.name):JSON.stringify(r.data).slice(0,500)))}catch(e){out.push(n+' ERR '+e.message)}}
const c=document.createElement('canvas').getContext('webgl2');out.push('webgl2 '+!!c+' '+(c?c.getParameter(c.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL||c.RENDERER):''));
o.textContent=out.join('\n')+'\nALLDONE'})()
