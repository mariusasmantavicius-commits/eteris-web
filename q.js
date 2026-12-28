(async()=>{try{
for(const [id,step] of [['17734',1],['3749',5],['19501',5],['30209',5],['17427',5],['14739',5]]){const D=[];for(let i=0;i<15;i+=step)D.push(i);const L=[];
for(let j=0;j<D.length;j+=3){const q=D.slice(j,j+3).map(i=>{const a=new Date(Date.UTC(2026,11,13+i,12)).toISOString(),b=new Date(Date.UTC(2026,11,14+i,12)).toISOString();return `d${i}:detections(first:1,stationIds:["${id}"],period:{from:"${a}",to:"${b}"}){nodes{timestamp coords{lat lon}}}`}).join(' ');
const r=await gq(`{${q}}`);if(r.errors){L.push('ERR '+JSON.stringify(r.errors).slice(0,200));break}
Object.values(r.data).forEach(x=>L.push(x.nodes[0]?x.nodes[0].timestamp+' '+(+x.nodes[0].coords.lat).toFixed(2)+' '+(+x.nodes[0].coords.lon).toFixed(2):'-'));await new Promise(z=>setTimeout(z,300))}
out.push(id+'\n'+L.join('\n'))}
}catch(e){out.push('ERR '+e.message)}
o.textContent=out.join('\n')+'\nALLDONE'})()
