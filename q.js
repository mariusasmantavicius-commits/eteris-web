(async()=>{const o=document.getElementById('o')||document.body,out=[];const J=async u=>{const r=await fetch(u);if(!r.ok)throw Error(r.status+' '+u);return r.json()};const G='https://api.gbif.org/v1/';
try{
 const seen=new Map();
 for(const q of ['movebank','bird tracking GPS','GPS tracking birds','movepub','birdmap GPS tracking','satellite tracking bird migration','telemetry bird migration','LifeTrack']){const j=await J(G+'dataset/search?type=OCCURRENCE&limit=100&q='+encodeURIComponent(q));for(const d of j.results)seen.set(d.key,d)}
 out.push('datasets '+seen.size);
 let i=0;const K=[...seen.values()],rows=[];
 await Promise.all([1,2,3,4,5].map(async()=>{while(i<K.length){const d=K[i++];try{
  const f=await J(G+'occurrence/search?datasetKey='+d.key+'&classKey=212&hasCoordinate=true&limit=0&facet=speciesKey&facet=year&facetLimit=14');if(f.count<3000)continue;
  const sp=f.facets.find(x=>x.field==='SPECIES_KEY').counts,yr=f.facets.find(x=>x.field==='YEAR').counts.map(c=>c.name).sort();
  const n=[];for(const s of sp.slice(0,9)){try{n.push((await J(G+'species/'+s.name)).canonicalName+':'+s.count)}catch(e){}}
  const m=await J(G+'dataset/'+d.key);rows.push([d.key,(d.title||'').slice(0,110),(m.license||'').replace('http://creativecommons.org/',''),f.count,yr[0]+'-'+yr.at(-1),n.join(', ')].join(' | '))}catch(e){rows.push(d.key+' ERR '+e.message)}}}));
 out.push(...rows.sort((a,b)=>+b.split(' | ')[3]-+a.split(' | ')[3]));
}catch(e){out.push('ERR '+e.message)}
o.textContent=out.join('\n')+'\nALLDONE'})()
