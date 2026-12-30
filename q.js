(async()=>{const o=document.getElementById('o'),out=[],W=ms=>new Promise(r=>setTimeout(r,ms));const M='https://www.movebank.org/movebank/service/public/json?';
const T=async(n,f)=>{try{out.push(n+': '+await f())}catch(e){out.push(n+' ERR '+String(e.message).slice(0,160))}};
let S=[];
await T('studies',async()=>{const r=await fetch(M+'entity_type=study&attributes=id,name,license_type,taxon_ids,number_of_individuals,number_of_deployed_locations,suspend_license_terms,sensor_type_ids,citation');const t=await r.text();out.push(r.status+' '+t.length+' '+t.slice(0,500));S=JSON.parse(t);const c={};S.forEach(s=>c[s.license_type]=(c[s.license_type]||0)+1);return S.length+' '+JSON.stringify(c)});
await T('one',async()=>{const r=await fetch(M+'entity_type=study&study_id=21231406&attributes=id,name,license_type,license_terms,citation,taxon_ids,number_of_individuals');return r.status+' '+(await r.text()).slice(0,900)});
await T('inds',async()=>{const r=await fetch(M+'entity_type=individual&study_id=21231406');const t=await r.text();return r.status+' '+t.length+' '+t.slice(0,600)});
await T('events',async()=>{const r=await fetch(M+'study_id=21231406&sensor_type=gps&max_events_per_individual=5');const t=await r.text();return r.status+' '+t.length+' '+t.slice(0,900)});
o.textContent=out.join('\n\n')+'\nALLDONE'})()
