(async()=>{try{
const T='type{name kind ofType{name kind ofType{name kind ofType{name}}}}',nm=t=>t.name||nm(t.ofType);
const I=await gq(`{q:__type(name:"Query"){fields{name description args{name ${T}} ${T}}} s:__type(name:"Station"){fields{name description args{name ${T}}}} c:__type(name:"Counts"){fields{name}} d:__type(name:"InputDuration"){inputFields{name description}}}`);
if(I.errors)out.push('INTRO '+JSON.stringify(I.errors).slice(0,300));else{
for(const f of I.data.q.fields)if(/count|detections|topSpecies/i.test(f.name))out.push('Q.'+f.name+' ['+(f.description||'')+'] ('+f.args.map(a=>a.name+':'+nm(a.type)).join(', ')+') '+nm(f.type));
for(const f of I.data.s.fields)if(/count|detections|topSpecies/i.test(f.name))out.push('S.'+f.name+' ['+(f.description||'')+'] ('+f.args.map(a=>a.name+':'+nm(a.type)).join(', ')+')');
out.push('Counts '+(I.data.c?I.data.c.fields.map(f=>f.name).join(','):'-')+' Dur '+I.data.d.inputFields.map(f=>f.name+'['+(f.description||'')+']').join(', '))}
for(const [id,d] of [['19501','2026-12-14T07:00Z'],['17734','2026-12-14T13:00Z'],['30209','2026-12-14T05:00Z']]){const t0=Date.parse(d),h=i=>new Date(t0+i*36e5).toISOString().slice(0,19)+'Z';
const A=performance.now(),r=await gq('{'+[...Array(24)].map((_,i)=>`h${i}:counts(stationIds:["${id}"],period:{from:"${h(i)}",to:"${h(i+1)}"}){detections species}`).join(' ')+` a:counts(stationIds:["${id}"],period:{from:"${h(0)}",to:"${h(24)}"}){detections species}}`);
if(r.errors)out.push(id+' ERR '+JSON.stringify(r.errors).slice(0,300));else{const c=[...Array(24)].map((_,i)=>r.data['h'+i].detections);out.push(id+' hourly '+c.join(' ')+' sum '+c.reduce((a,b)=>a+b,0)+' all '+r.data.a.detections+' ms '+Math.round(performance.now()-A))}}
}catch(e){out.push('ERR '+e.message)}
o.textContent=out.join('\n')+'\nALLDONE'})()
