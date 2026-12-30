(async()=>{const o=document.getElementById('o'),out=[],W=ms=>new Promise(r=>setTimeout(r,ms));const J=async u=>{for(let k=0;k<6;k++){const r=await fetch(u);if(r.status===429){await W(2500*(k+1));continue}if(!r.ok)throw Error(r.status);return r.json()}throw Error('429')};const G='https://api.gbif.org/v1/';
const T=async(n,f)=>{try{out.push(n+': '+await f())}catch(e){out.push(n+' ERR '+String(e.message).slice(0,120))}};
const B='712dba38-74cc-4704-87c0-63d1bf8484bc';
await T('birdmap meta',async()=>{const m=await J(G+'dataset/'+B);return JSON.stringify([m.title,m.license,m.citation?.text,(m.description||'').slice(0,1500),m.samplingDescription?.sampling?.slice(0,600),m.geographicCoverages?.[0]?.description,m.pubDate])});
await T('birdmap facets',async()=>{const f=await J(G+'occurrence/search?datasetKey='+B+'&limit=0&facet=scientificName&facet=year&facet=organismId&facet=country&facetLimit=40');return f.count+' '+f.facets.map(x=>x.field+' '+x.counts.length+': '+x.counts.slice(0,30).map(c=>c.name+'='+c.count).join(', ')).join(' || ')});
await T('birdmap sample',async()=>{const f=await J(G+'occurrence/search?datasetKey='+B+'&limit=2');return JSON.stringify(f.results.map(r=>Object.fromEntries(Object.entries(r).filter(([k,v])=>typeof v!=='object'))))});
await T('inbo sample',async()=>{const f=await J(G+'occurrence/search?datasetKey=e2fb42ca-e408-4aa2-a7bd-a9bb4ddcc83a&taxonKey=2480487&limit=1');return JSON.stringify(f.results.map(r=>Object.fromEntries(Object.entries(r).filter(([k,v])=>typeof v!=='object'))))});
const H=async(n,u,h)=>T(n,async()=>{const r=await fetch(u,h);const b=await r.arrayBuffer();return r.status+' '+(r.headers.get('content-type')||'')+' '+b.byteLength+' '+new TextDecoder().decode(b.slice(0,160)).replace(/[^\x20-\x7e]/g,'.')});
await H('terrarium','https://s3.amazonaws.com/elevation-tiles-prod/terrarium/9/292/163.png');
await H('ofm json','https://tiles.openfreemap.org/planet');
await H('nominatim','https://nominatim.openstreetmap.org/search?city=Vilnius&country=Lithuania&format=jsonv2&polygon_geojson=1&polygon_threshold=0.003&limit=1');
await H('zenodo api','https://zenodo.org/api/records/10055494');
await H('movebank json','https://www.movebank.org/movebank/service/public/json?entity_type=study&study_id=21231406');
await H('movebank repo','https://datarepository.movebank.org/server/api/discover/search/objects?query=white%20stork&size=2');
await H('ipt inbo','https://ipt.inbo.be/archive.do?r=mh_waterland');
await H('eurobirdportal','https://eurobirdportal.org/');
o.textContent=out.join('\n\n')+'\nALLDONE'})()
