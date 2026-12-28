(async()=>{try{
for(const [id,tz,d,a,b] of [['19501','America/Denver','2026-12-14','2026-12-14T07:00:00Z','2026-12-15T07:00:00Z'],['17734','Australia/Sydney','2026-12-15','2026-12-14T13:00:00Z','2026-12-15T13:00:00Z'],['14739','Asia/Shanghai','2026-12-15','2026-12-14T16:00:00Z','2026-12-15T16:00:00Z'],['19501','America/Denver','2026-12-22','2026-12-22T07:00:00Z','2026-12-23T07:00:00Z']]){
let after='',N=[],tc=0;for(let i=0;i<6;i++){const r=await gq(`{x:detections(first:100,stationIds:["${id}"],period:{from:"${a}",to:"${b}"}${after?',after:'+JSON.stringify(after):''}){totalCount pageInfo{hasNextPage endCursor} nodes{id timestamp species{commonName}}}}`);if(r.errors){out.push('ERR '+JSON.stringify(r.errors).slice(0,200));break}
N.push(...r.data.x.nodes);tc=r.data.x.totalCount;if(!r.data.x.pageInfo.hasNextPage)break;after=r.data.x.pageInfo.endCursor}
const t=await gq(`{s:station(id:"${id}"){t:timeOfDayDetectionCounts(period:{from:"${d}",to:"${d}",timezone:"${tz}"}){count bins{key count}}} c:counts(stationIds:["${id}"],period:{from:"${d}",to:"${d}",timezone:"${tz}"}){detections}}`);
const hb={};t.data.s.t.forEach(x=>x.bins.forEach(y=>{const k=Math.floor(y.key);hb[k]=(hb[k]||0)+y.count}));
const hour=x=>+new Intl.DateTimeFormat('en-GB',{timeZone:tz,hour:'2-digit',hourCycle:'h23'}).format(new Date(x)),hn={};const S=N.filter(x=>Date.parse(x.timestamp)>=Date.parse(a)&&Date.parse(x.timestamp)<Date.parse(b));S.forEach(x=>{const k=hour(x.timestamp);hn[k]=(hn[k]||0)+1});
const ts=N.map(x=>x.timestamp).sort();
out.push(id+' '+d+' nodes '+N.length+' unique '+new Set(N.map(x=>x.id)).size+' inside '+S.length+' totalCount '+tc+' counts '+t.data.c.detections+' t '+Object.values(hb).reduce((a,b)=>a+b,0)+' first '+ts[0]+' last '+ts[ts.length-1]+'\n t  '+Array.from({length:24},(_,i)=>hb[i]||0).join(' ')+'\n n  '+Array.from({length:24},(_,i)=>hn[i]||0).join(' '))}
}catch(e){out.push('ERR '+e.message)}
o.textContent=out.join('\n')+'\nALLDONE'})()
