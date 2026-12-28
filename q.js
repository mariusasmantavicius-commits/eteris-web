(async()=>{try{
for(const id of ['17734','3749','19501','30209','17427','14739']){const q=[...Array(15)].map((_,i)=>{const a=new Date(Date.UTC(2026,11,13+i,12)).toISOString(),b=new Date(Date.UTC(2026,11,14+i,12)).toISOString();return `d${i}:detections(first:2,stationIds:["${id}"],period:{from:"${a}",to:"${b}"}){nodes{timestamp coords{lat lon}}}`}).join(' ');
const r=await gq(`{${q}}`);if(r.errors){out.push(id+' ERR '+JSON.stringify(r.errors).slice(0,300));continue}
out.push(id+'\n'+Object.values(r.data).map(x=>x.nodes[0]?x.nodes[0].timestamp+' '+(+x.nodes[0].coords.lat).toFixed(2)+' '+(+x.nodes[0].coords.lon).toFixed(2):'-').join('\n'))}
}catch(e){out.push('ERR '+e.message)}
o.textContent=out.join('\n')+'\nALLDONE'})()
