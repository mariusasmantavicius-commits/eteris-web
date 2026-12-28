(async()=>{try{
for(const id of ['17734','3749','17427']){const r=await gq(`{s:station(id:"${id}"){name location timezone coords{lat lon} state country} x:detections(first:3,stationIds:["${id}"],period:{count:2,unit:"day"}){nodes{timestamp coords{lat lon} species{commonName}}} t:topSpecies(limit:8,stationIds:["${id}"],period:{count:14,unit:"day"}){count species{commonName}}}`);out.push(id+' '+(r.errors?JSON.stringify(r.errors).slice(0,300):JSON.stringify(r.data)))}
}catch(e){out.push('ERR '+e.message)}
o.textContent=out.join('\n')+'\nALLDONE'})()
