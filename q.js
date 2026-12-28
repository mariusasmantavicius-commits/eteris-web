(async()=>{try{
for(const [id,tz,d,n,o] of [['19501','America/Denver','2026-12-14','2026-12-15','-07:00'],['17734','Australia/Sydney','2026-12-15','2026-12-16','+11:00']]){
const per={tz:`{from:"${d}",to:"${d}",timezone:"${tz}"}`,iso:`{from:"${d}T00:00:00${o}",to:"${n}T00:00:00${o}"}`,utc:`{from:"${d}",to:"${d}"}`,isotz:`{from:"${d}T00:00:00${o}",to:"${n}T00:00:00${o}",timezone:"${tz}"}`};
for(const [k,p] of Object.entries(per)){const r=await gq(`{c:counts(stationIds:["${id}"],period:${p}){detections species} s:station(id:"${id}"){c2:counts(period:${p}){detections species} t:timeOfDayDetectionCounts(period:${p}){count bins{key count} species{commonName}}} x:detections(first:1,stationIds:["${id}"],period:${p}){totalCount speciesCount}}`);
if(r.errors){out.push(id+' '+k+' ERR '+JSON.stringify(r.errors).slice(0,250));continue}
const t=r.data.s.t,b={};let s=0;t.forEach(x=>x.bins.forEach(y=>{b[y.key]=(b[y.key]||0)+y.count;s+=y.count}));
out.push(id+' '+k+' c '+r.data.c.detections+'/'+r.data.c.species+' c2 '+r.data.s.c2.detections+' tc '+r.data.x.totalCount+' t.sp '+t.length+' bins '+s+' cnt '+t.reduce((a,x)=>a+x.count,0)+' '+t.map(x=>x.species.commonName+':'+x.count+'/'+x.bins.reduce((a,y)=>a+y.count,0)).join(', ')+' keys '+Object.keys(b).sort((a,b)=>a-b).map(k=>k+':'+b[k]).join(' '))}}
}catch(e){out.push('ERR '+e.message)}
o.textContent=out.join('\n')+'\nALLDONE'})()
