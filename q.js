(async()=>{const out=document.getElementById('o')||document.body;const log=(n,x)=>{const p=document.createElement('pre');p.textContent=n+': '+(typeof x==='string'?x:JSON.stringify(x)).slice(0,700);out.append(p)}
const gq=async q=>{const t=performance.now();const r=await fetch('https://app.birdweather.com/graphql',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({query:q})});const j=await r.json();return [Math.round(performance.now()-t)+'ms',j]}
const T=async(n,f)=>{try{log(n,await f())}catch(e){log(n+' ERR',String(e))}}
await T('searchSpecies',()=>gq('{searchSpecies(query:"crane",limit:4){nodes{id commonName scientificName}}}'))
await T('searchSpecies2',()=>gq('{searchSpecies(query:"gervė",limit:4){nodes{id commonName scientificName}}}'))
await T('stations q',()=>gq('{stations(query:"kaunas",first:5){totalCount nodes{id name country coords{lat lon} latestDetectionAt}}}'))
await T('tod species',()=>gq('{x:species(scientificName:"Grus grus"){id} t:timeOfDayDetectionCounts(speciesId:"80",period:{count:7,unit:"day"}){count bins{key count}}}'))
await T('sp fields',()=>gq('{__type(name:"Species"){fields{name}}}'))
const grid=[];for(let la=-54;la<=78;la+=12){const n=Math.round(30*Math.cos(la*Math.PI/180));for(let i=0;i<n;i++)grid.push([la,+(-180+(i+.5)*360/n).toFixed(1)])}
await T('grid n',async()=>grid.length)
const la=grid.map(g=>g[0]).join(),lo=grid.map(g=>g[1]).join()
await T('meteo',async()=>{const t=performance.now(),r=await fetch('https://api.open-meteo.com/v1/forecast?latitude='+la+'&longitude='+lo+'&hourly=temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m,precipitation&past_hours=24&forecast_hours=1&timeformat=unixtime');const x=await r.text();let j;try{j=JSON.parse(x)}catch(e){}return [r.status,Math.round(performance.now()-t),x.length,Array.isArray(j)?j.length:'',x.slice(0,500)]})
await T('air',async()=>{const t=performance.now(),r=await fetch('https://air-quality-api.open-meteo.com/v1/air-quality?latitude='+la+'&longitude='+lo+'&hourly=pm2_5,pm10,nitrogen_dioxide&past_hours=24&forecast_hours=1&timeformat=unixtime');const x=await r.text();return [r.status,Math.round(performance.now()-t),x.length,x.slice(0,400)]})
await T('gbif match',async()=>(await fetch('https://api.gbif.org/v1/species/match?name=Grus%20grus')).json())
await T('gbif months',async()=>(await fetch('https://api.gbif.org/v1/occurrence/search?taxonKey=2474953&facet=month&facetLimit=12&limit=0&hasCoordinate=true')).json())
await T('gbif near',async()=>(await fetch('https://api.gbif.org/v1/occurrence/search?geoDistance=54.9,23.9,20km&limit=0&classKey=212&year=2024,2026')).json())
await T('gbif near animals',async()=>(await fetch('https://api.gbif.org/v1/occurrence/search?geoDistance=-12.05,-77.04,20km&limit=0&taxonKey=1&year=2021,2026')).json())
await T('sensor',async()=>{const t=performance.now(),r=await fetch('https://data.sensor.community/airrohr/v1/filter/area=51.5,-0.12,15');const j=await r.json();return [r.status,Math.round(performance.now()-t),j.length,new Set(j.map(x=>x.location.id)).size,j[0]]})
await T('lite day',()=>gq('{'+['733','2843','8349'].map(i=>`s${i}:station(id:"${i}"){name timezone t:timeOfDayDetectionCounts(period:{from:"2026-12-28",to:"2026-12-28",timezone:"Europe/Vilnius"}){bins{key count} species{id commonName classification}}}`).join(' ')+'}'))
log('done','1')})()
