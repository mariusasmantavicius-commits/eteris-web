// ETERIS · real public stations.
// Source: BirdWeather (https://www.birdweather.com), read directly by the visitor's browser. ETERIS stores nothing.
// Many of these stations also carry a sound level, temperature and light sensor, so birds and their surroundings
// are recorded at the same spot in the same hour. Wind, rain and fine dust are Open-Meteo model values for the area.
const REAL={st:{},list:[],gaps:[],near:[],state:'',at:0,wx:'',focus:null}
const RSIGS=['birds','species','bats','insects','sound_r','light_r','temp','wind','rain','pm']
const RMAP=['birds','sound_r','light_r','temp','wind','rain','pm']
const MODELLED=['wind','rain','pm']
// Names are written by station owners. Characters that could be read as markup are replaced.
const clean=x=>obsText(x).replace(/[<>`]/g,'').replace(/"/g,'”').replace(/'/g,'’').replace(/&/g,'and').slice(0,70)
const qt=x=>T('“'+x+'”','„'+x+'“')
const kmTo=(a,b)=>obsHaversine(a.lat,a.lon,b.lat,b.lon)
async function rq(q){
 const c=new AbortController(),t=setTimeout(()=>c.abort(),25000)
 try{
  const r=await fetch('https://app.birdweather.com/graphql',{method:'POST',signal:c.signal,headers:{'content-type':'application/json'},body:JSON.stringify({query:q})})
  if(!r.ok)throw new Error('BirdWeather '+r.status)
  const j=await r.json();if(!j.data)throw new Error(j.errors?.[0]?.message||'BirdWeather');return j.data
 }finally{clearTimeout(t)}
}
// Three requests at a time, so that one visitor does not load the public service.
async function pool(jobs,step){let i=0,done=0;await Promise.all([1,2,3].map(async()=>{while(i<jobs.length){const j=jobs[i++];await j();step?.(++done,jobs.length)}}))}

// Many owners leave the name of the software in front of the name of the station.
const stationName=n=>clean(n).replace(/^birdnet[-\s]?(pi|go)?\s*[-–:|]\s*(?=\S)/i,'')
function realAdd(n){
 const id='bw'+n.id,s=REAL.st[id]??={id,bw:String(n.id),real:true,H:new Map(),days:{},clips:{},now:null}
 const name=stationName(n.name)||'BirdWeather '+n.id,country=clean(n.country||'')
 Object.assign(s,{name,cen:country||s.cen||'',clt:(typeof LTC!=='undefined'&&LTC[n.country])||country||s.clt||'',tz:n.timezone||s.tz||'UTC',type:n.type||s.type,edition:n.edition||s.edition||''})
 if(n.coords){s.lat=+n.coords.lat;s.lon=+n.coords.lon}
 if(!s.rep){s.en=s.lt=name}
 s.latest=n.latestDetectionAt||s.latest
 if(n.sensors!==undefined||n.counts){
  const e=n.sensors?.environment,l=n.sensors?.light,fresh=x=>x&&Date.now()-Date.parse(x.timestamp)<72e5
  s.now={...s.now,birds:n.counts?n.counts.detections:s.now?.birds??null,species:n.counts?n.counts.species:null,sound_r:fresh(e)&&e.soundPressureLevel!=null?+e.soundPressureLevel:null,temp:fresh(e)&&e.temperature!=null?+e.temperature:null,light_r:fresh(l)&&l.clear!=null?+l.clear:null}
  s.sens=!!fresh(e);s.nowAt=fresh(e)?Date.parse(e.timestamp):Date.now()
 }
 return s
}
const NOWQ='counts(period:{count:1,unit:"hour"}){detections species} sensors{environment{timestamp soundPressureLevel temperature} light{timestamp clear}}'
const METAQ='id name type edition country timezone coords{lat lon} latestDetectionAt'
const boxQ=(lat,lon,r)=>{const w=Math.min(170,r/Math.max(.2,Math.cos(lat*Math.PI/180)));return `ne:{lat:${Math.min(85,lat+r).toFixed(3)},lon:${Math.min(180,lon+w).toFixed(3)}},sw:{lat:${Math.max(-85,lat-r).toFixed(3)},lon:${Math.max(-180,lon-w).toFixed(3)}}`}

// The nearest live station to each of the ETERIS cities. Cities without one are shown as gaps.
let citiesRun=null
function loadCities(force){
 if(!force&&REAL.list.length&&Date.now()-REAL.at<9e5)return Promise.resolve()
 if(citiesRun)return citiesRun
 REAL.state='loading'
 return citiesRun=(async()=>{
  const d=await rq('{'+NET.map(c=>`${c.id}:stations(first:140,${boxQ(c.lat,c.lon,.45)},period:{count:1,unit:"day"}){nodes{${METAQ}}}`).join(' ')+'}')
  const pick={}
  for(const c of NET){
   const n=(d[c.id]?.nodes||[]).filter(x=>x.coords&&Date.now()-Date.parse(x.latestDetectionAt)<864e5).map(x=>({x,km:kmTo(c,{lat:+x.coords.lat,lon:+x.coords.lon})})).sort((a,b)=>a.km-b.km)
   pick[c.id]=[...n.filter(q=>q.x.type==='puc').slice(0,3),...n.filter(q=>q.x.type!=='puc').slice(0,1)]
  }
  const all=Object.values(pick).flat()
  if(all.length){const v=await rq('{'+all.map(q=>`s${q.x.id}:station(id:"${q.x.id}"){${NOWQ}}`).join(' ')+'}');all.forEach(q=>Object.assign(q.x,v['s'+q.x.id]||{}))}
  Object.values(REAL.st).forEach(s=>{if(s.rep){s.rep=0;s.en=s.lt=s.name}})
  REAL.list=[];REAL.gaps=[]
  for(const c of NET){
   const q=pick[c.id].map(q=>({s:realAdd(q.x),km:q.km})),best=q.find(o=>o.s.sens)||q[0]
   if(best){Object.assign(best.s,{rep:1,city:c.id,km:best.km,en:c.en,lt:c.lt});REAL.list.push(best.s)}else REAL.gaps.push(c)
  }
  if(!REAL.list.length)throw new Error('No stations')
  REAL.at=Date.now();REAL.state='done'
 })().catch(e=>{REAL.state='error';throw e}).finally(()=>{citiesRun=null})
}
// Stations around one point, nearest first.
async function loadNear(p,r=.6){
 for(const k of [r,r*2.6]){
  const d=await rq(`{q:stations(first:120,${boxQ(p.lat,p.lon,k)},period:{count:1,unit:"day"}){nodes{${METAQ} ${NOWQ}}}}`)
  const l=d.q.nodes.filter(n=>n.coords).map(realAdd);l.forEach(s=>{s.away=kmTo(p,s)})
  REAL.near=l.sort((a,b)=>a.away-b.away);if(l.length)break
 }
 return REAL.near
}
async function realMeta(id){
 if(REAL.st[id]?.lat!=null&&REAL.st[id].now)return REAL.st[id]
 const d=await rq(`{s:station(id:${JSON.stringify(id.slice(2))}){${METAQ} minConfidence locationPrivacyRadius ${NOWQ}}}`)
 const s=realAdd(d.s);s.minConf=d.s.minConfidence;s.blur=d.s.locationPrivacyRadius;return s
}
// Wind, rain and fine dust now, for the stations on the map. Loaded only when somebody asks for them.
async function loadNowWx(){
 const l=realShown().filter(s=>s.lat!=null).slice(0,90);if(!l.length)return
 const q=`latitude=${l.map(s=>s.lat.toFixed(2)).join()}&longitude=${l.map(s=>s.lon.toFixed(2)).join()}`,arr=x=>Array.isArray(x)?x:[x]
 REAL.wx='loading'
 try{
  const [w,a]=await Promise.all([getJ('https://api.open-meteo.com/v1/forecast?'+q+'&current=wind_speed_10m,precipitation'),getJ('https://air-quality-api.open-meteo.com/v1/air-quality?'+q+'&current=pm2_5')])
  l.forEach((s,i)=>{s.now={...s.now,wind:arr(w)[i]?.current?.wind_speed_10m??null,rain:arr(w)[i]?.current?.precipitation??null,pm:arr(a)[i]?.current?.pm2_5??null}});REAL.wx='done'
 }catch(e){REAL.wx='error'}
}
const realShown=()=>{const m=new Map(REAL.list.map(s=>[s.id,s]));REAL.near.forEach(s=>m.set(s.id,s));for(const id of [APP.s,APP.s2]){const s=REAL.st[id];if(s?.lat!=null)m.set(id,s)}return [...m.values()]}

// ---------- hours of one station ----------
const dayName=(s,h)=>localDate(s,h).toISOString().slice(0,10)
const lastDays=(s,n,end)=>{const e=Date.parse((end||dayName(s,hourNow()))+'T00:00Z');return Array.from({length:n},(_,i)=>new Date(e-i*864e5).toISOString().slice(0,10))}
// UTC hour in which a local clock time falls.
function localToUtc(s,day,clock){const g=Date.parse(day+'T00:00Z')/HOUR+clock;const u=g-tzAt(s.tz,Math.floor(g));return g-tzAt(s.tz,Math.floor(u))}
const localToHour=(s,day,clock)=>Math.floor(localToUtc(s,day,clock)+1e-6)
async function loadDay(s,day){
 const today=day===dayName(s,Math.floor(Date.now()/HOUR))
 if(s.days[day]&&(!today||Date.now()-s.days[day]<6e5))return
 const P=`period:{from:"${day}",to:"${day}",timezone:${JSON.stringify(s.tz)}}`
 // The counts are asked for through the station. The same field at the top of the service ignores the dates.
 const d=await rq(`{c:counts(stationIds:["${s.bw}"],${P}){detections} s:station(id:"${s.bw}"){minConfidence locationPrivacyRadius t:timeOfDayDetectionCounts(${P}){bins{key count} species{id commonName scientificName classification translations(locale:"lt"){commonName}}} sensors{environmentHistory(first:2400,${P}){nodes{timestamp soundPressureLevel temperature}} lightHistory(first:2400,${P}){nodes{timestamp clear}}}}}`)
 s.minConf=d.s.minConfidence;s.blur=d.s.locationPrivacyRadius
 // Two safeguards. The service once answered every date with the same day, so repeated days are refused. The hourly counts are
 // also checked against its own total, which may be higher for older days because it is kept by UTC day, but never lower.
 const sum=d.s.t.reduce((a,x)=>a+x.bins.reduce((q,b)=>q+b.count,0),0),print=sum>20?d.s.t.map(x=>x.species.id+':'+x.bins.map(b=>b.key+'='+b.count)).sort().join('|'):''
 if(!today&&sum>d.c.detections*1.03+3)throw new Error('Counts for '+day+' are above the daily total')
 s.prints??={};if(!today&&print&&Object.entries(s.prints).some(([k,v])=>k!==day&&v===print))throw new Error('Two days came back identical')
 if(!today)s.prints[day]=print
 // Where clocks differ by half an hour, one UTC hour belongs to two local days, so each day adds its own part.
 const from=localToHour(s,day,0),next=new Date(Date.parse(day+'T00:00Z')+864e5).toISOString().slice(0,10),to=Math.min(Math.ceil(localToUtc(s,next,0)-1e-6)-1,hourNow()),R={}
 for(let h=from;h<=to;h++)R[h]={n:0,p:0,pn:0,t:0,tn:0,l:0,ln:0,sp:new Map()}
 const at=x=>R[Math.floor(Date.parse(x.timestamp)/HOUR)]
 for(const x of d.s.sensors?.environmentHistory?.nodes||[]){const r=at(x);if(!r)continue;r.n++;if(x.soundPressureLevel!=null){r.p+=10**(x.soundPressureLevel/10);r.pn++}if(x.temperature!=null){r.t+=x.temperature;r.tn++}}
 for(const x of d.s.sensors?.lightHistory?.nodes||[]){const r=at(x);if(r&&x.clear!=null){r.l+=x.clear;r.ln++}}
 for(const x of d.s.t)for(const b of x.bins){const r=R[localToHour(s,day,+b.key)];if(r){const k=x.species.id,q=r.sp.get(k)||{sp:x.species,n:0};q.n+=b.count;r.sp.set(k,q)}}
 for(const [h,r] of Object.entries(R)){
  const e=s.H.get(+h)||{part:{},day};e.part[day]=r;const P=Object.values(e.part)
  if(P.length===1)e.raw=r;else{e.raw={sp:new Map()};for(const k of ['n','p','pn','t','tn','l','ln'])e.raw[k]=P.reduce((a,x)=>a+x[k],0);P.forEach(x=>x.sp.forEach((q,k)=>{const o=e.raw.sp.get(k);e.raw.sp.set(k,{sp:q.sp,n:q.n+(o?.n||0)})}))}
  s.H.set(+h,e)
 }
 s.days[day]=Date.now();realHours(s)
}
// Turns raw readings into hourly values. An hour counts as watched when at least half of the usual sensor readings arrived.
function realHours(s){
 const E=[...s.H.values()],n=E.map(x=>x.raw.n).filter(Boolean).sort((a,b)=>a-b),usual=n.length?n[n.length>>1]:0
 const cls=(r,c)=>[...r.sp.values()].filter(x=>(x.sp.classification||'avian')===c).reduce((a,x)=>a+x.n,0)
 s.usual=usual;s.hasIns=E.some(x=>cls(x.raw,'insect')>0);s.hasBat=/bat/.test(s.edition||'')||E.some(x=>cls(x.raw,'bat')>0)
 const dayHas={};E.forEach(x=>{if(x.raw.sp.size)dayHas[x.day]=1})
 for(const x of E){
  const r=x.raw,away=!!s.moved&&x.day<=s.moved.day,on=!away&&(usual?r.n>=usual*.5:!!dayHas[x.day])
  x.on=on;x.readings=r.n
  x.birds=on?cls(r,'avian'):null;x.species=on?r.sp.size:null;x.bats=on&&s.hasBat?cls(r,'bat'):null;x.insects=on&&s.hasIns?cls(r,'insect'):null
  x.sound_r=on&&r.pn?+(10*Math.log10(r.p/r.pn)).toFixed(1):null
  x.temp=on&&r.tn?+(r.t/r.tn).toFixed(1):usual?null:x.mtemp??null
  x.light_r=on&&r.ln?+(r.l/r.ln).toFixed(1):null
  x.list=away?[]:[...r.sp.values()].sort((a,b)=>b.n-a.n)
 }
}
async function loadWx(s,days){
 const need=days.filter(d=>!s.wxDays?.[d]);if(!need.length)return
 const a=need[need.length-1],b=need[0],q=`latitude=${s.lat.toFixed(3)}&longitude=${s.lon.toFixed(3)}&start_date=${a}&end_date=${b}&timezone=${encodeURIComponent(s.tz)}&timeformat=unixtime`
 const put=(j,m)=>j.hourly.time.forEach((t,i)=>{const x=s.H.get(t/3600);if(x)for(const [k,f] of Object.entries(m))x[k]=j.hourly[f][i]??null})
 try{
  const [w,p]=await Promise.all([getJ('https://api.open-meteo.com/v1/forecast?'+q+'&hourly=wind_speed_10m,precipitation,temperature_2m'),getJ('https://air-quality-api.open-meteo.com/v1/air-quality?'+q+'&hourly=pm2_5').catch(()=>null)])
  put(w,{wind:'wind_speed_10m',rain:'precipitation',mtemp:'temperature_2m'});if(p){put(p,{pm:'pm2_5'});s.hasPm=true}
  s.wx=true;s.wxDays={...s.wxDays,...Object.fromEntries(need.map(d=>[d,1]))};realHours(s)
 }catch(e){s.wxFail=true}
}
// A station keeps its number when somebody moves it, so its older days can belong to another city. The position saved with a few
// recordings shows this. Days up to and including the day of the move are left out.
async function loadMoved(s,days){
 const D=[...days].sort(),P=s.placed??={},far=d=>P[d]>2
 const ask=async L=>{const N=[...new Set(L)].filter(d=>!(d in P)).slice(0,3);if(!N.length)return
  const d=await rq(`{${N.map((x,i)=>`d${i}:detections(first:1,stationIds:["${s.bw}"],period:{from:"${x}",to:"${x}",timezone:${JSON.stringify(s.tz)}}){nodes{coords{lat lon}}}`).join(' ')}}`)
  N.forEach((x,i)=>{const c=d['d'+i].nodes[0]?.coords;P[x]=c?kmTo({lat:+c.lat,lon:+c.lon},s):null})}
 await ask([D[0],D[D.length>>1],D[D.length-1]])
 for(let i=0;i<4&&D.some(far);i++){
  const a=D.findLastIndex(far),n=D.findIndex((d,j)=>j>a&&P[d]!=null),b=n<0?D.length:n,gap=D.slice(a+1,b).filter(d=>!(d in P))
  if(!gap.length){s.moved={day:D[Math.min(b,D.length-1)],km:Math.round(P[D[a]])};break}
  await ask([gap[0],gap[gap.length>>1],gap[gap.length-1]])
 }
}
const movedText=(s,days)=>s.moved&&days.some(d=>d<=s.moved.day)?T(`This station was moved about ${s.moved.km} km. Its recordings up to ${s.moved.day} come from another place, so they are left out.`,`Ši stotis buvo perkelta maždaug ${s.moved.km} km. Jos įrašai iki ${s.moved.day} imtinai yra iš kitos vietos, todėl jų neskaičiuojame.`):''
async function loadHours(s,days,step){await realMeta(s.id);await pool(days.map(d=>()=>loadDay(s,d)),step);await loadMoved(s,days);realHours(s)
 // The weather comes from another service. If it is slow, the station is shown without it and the weather is added when it arrives.
 const w=loadWx(s,days),late=await Promise.race([w.then(()=>false),new Promise(r=>setTimeout(()=>r(true),step?6000:3500))])
 if(late)w.then(()=>{if(s.wx)document.dispatchEvent(new CustomEvent('eteris-weather',{detail:s.id}))})}
// Which signals this station can really show.
const sigsOf=s=>!s?.real?SIGS:RSIGS.filter(k=>k==='birds'||k==='species'||(k==='bats'&&s.hasBat)||(k==='insects'&&s.hasIns)||(['sound_r','light_r'].includes(k)&&(s.usual||s.sens))||(k==='temp'&&(s.usual||s.sens||s.wx))||(MODELLED.includes(k)&&s.wx&&(k!=='pm'||s.hasPm)))
// Where a species has no Lithuanian name yet, the Latin name leads and the English one stands below it.
const sciName=x=>clean(x.scientificName),subName=x=>realName(x)===sciName(x)&&clean(x.commonName)&&clean(x.commonName)!==sciName(x)?T('','angl. ')+clean(x.commonName):sciName(x),realName=x=>T(clean(x.commonName)||sciName(x),clean(x.translations?.[0]?.commonName||'')||sciName(x))
const spLink=(x,s)=>{const id=Object.keys(SP).find(i=>SP[i].la===x.scientificName);return `#species?${id?'id='+id:'sci='+encodeURIComponent(x.scientificName)}${s?'&from='+s.id:''}`}
const bwPage=s=>'https://app.birdweather.com/stations/'+s.bw

// ---------- one recording: hear it, see it, judge it ----------
const CLIPQ='id timestamp confidence certainty species{id commonName scientificName classification translations(locale:"lt"){commonName}} soundscape{url startTime endTime duration} station{id name country timezone coords{lat lon}}'
const okClip=d=>airURL(d.soundscape?.url)&&d.species?.scientificName
async function clipsAt(s,h,spId){
 const key=h+'|'+(spId||'');if(s.clips[key])return s.clips[key]
 const d=await rq(`{detections(first:40,stationIds:["${s.bw}"]${spId?`,speciesId:"${spId}"`:''},validSoundscape:true,period:{from:"${new Date(h*HOUR).toISOString()}",to:"${new Date((h+1)*HOUR-1000).toISOString()}"}){nodes{${CLIPQ}}}}`)
 return s.clips[key]=d.detections.nodes.filter(okClip).sort((a,b)=>b.confidence-a.confidence)
}
const certain=c=>({almost_certain:T('almost certain','beveik tikras'),very_likely:T('very likely','labai tikėtina'),uncertain:T('uncertain','neaišku'),unlikely:T('unlikely','mažai tikėtina')})[c]||clean(String(c||'').replace(/_/g,' '))
let clipOn=null
function clipStop(){if(clipOn){try{clipOn.pause()}catch(e){}clipOn=null}}
// Small FFT for the picture of the sound.
function fft(re,im){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]]}}
 for(let l=2;l<=n;l<<=1){const a=-2*Math.PI/l,wr=Math.cos(a),wi=Math.sin(a);for(let i=0;i<n;i+=l){let r=1,m=0;for(let k=0;k<l/2;k++){const p=i+k,q=p+l/2,x=re[q]*r-im[q]*m,y=re[q]*m+im[q]*r;re[q]=re[p]-x;im[q]=im[p]-y;re[p]+=x;im[p]+=y;const t=r*wr-m*wi;m=r*wi+m*wr;r=t}}}}
function paintSound(cv,data,rate){
 const W=cv.width=720,H=cv.height=200,N=1024,g=cv.getContext('2d'),im=g.createImageData(W,H),top=Math.min(12000,rate/2),win=Float32Array.from({length:N},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/N)),col=[]
 for(let x=0;x<W;x++){const a=Math.floor(x/W*Math.max(1,data.length-N)),re=new Float32Array(N),q=new Float32Array(N);for(let i=0;i<N;i++)re[i]=(data[a+i]||0)*win[i];fft(re,q);const c=new Float32Array(H);for(let y=0;y<H;y++){const k=Math.min(N/2-1,Math.round((1-y/H)*top/rate*N));c[y]=10*Math.log10(re[k]*re[k]+q[k]*q[k]+1e-9)}col.push(c)}
 const all=col.flatMap(c=>[...c.filter((_,i)=>i%7===0)]).sort((a,b)=>a-b),lo=all[Math.floor(all.length*.45)],hi=all[Math.floor(all.length*.998)]||lo+1
 for(let x=0;x<W;x++)for(let y=0;y<H;y++){const v=Math.max(0,Math.min(1,(col[x][y]-lo)/(hi-lo))),p=(y*W+x)*4;im.data[p]=12+v*230;im.data[p+1]=31+v*212;im.data[p+2]=26+v*205;im.data[p+3]=255}
 g.putImageData(im,0,0)
}
const CHK='eteris-checks'
const checks=()=>{try{return JSON.parse(localStorage.getItem(CHK))||[]}catch(e){return []}}
const saveChecks=l=>{try{localStorage.setItem(CHK,JSON.stringify(l.slice(-200)));return true}catch(e){return false}}
const ANS={yes:['Yes','Taip'],no:['No','Ne'],unsure:['Not sure','Nesu tikras']}
const checkText=c=>[`Recording: ${c.url}`,`Computer's name: ${c.name} (${c.sci}), ${c.certainty}`,`My answer: ${ANS[c.answer][0]}`,`Station: ${c.stationName}, BirdWeather ${c.station}, https://app.birdweather.com/stations/${c.station}`,`Time: ${c.when}`,`Detection id: ${c.id}`].join('\n')
const checkIssue=l=>ISSUE+'?title='+encodeURIComponent(l.length===1?'Recording check: '+l[0].name:l.length+' recording checks')+'&body='+encodeURIComponent(l.slice(-12).map(checkText).join('\n\n')+'\n\nWhat I noticed:\n')
// What kind of recording this is. Nothing here is a live stream: every sound was recorded earlier.
const clipKind=d=>Date.now()-Date.parse(d.timestamp)<864e5?T('Recent recording','Naujas įrašas'):T('Historical recording','Ankstesnis įrašas')
const clipVol=()=>{try{const v=+localStorage.getItem('eteris-vol');return v>0&&v<=1?v:1}catch(e){return 1}}
// Draws one recording into el. o.next and o.prev add neighbours, o.place shows where it was recorded, o.atlas keeps links inside the Atlas.
function clipCard(el,d,o={}){
 clipStop();const S=realAdd(d.station),x=d.species,sc=d.soundscape,h=Date.parse(d.timestamp)/HOUR,done=checks().find(c=>c.id===d.id),A=o.atlas&&typeof AT!=='undefined'&&AT.on
 el.innerHTML=`<div class="clip${A?' inA':''}"><div class="clipH"><div><span class="ck">${clipKind(d)}</span><b class="h3">${realName(x)}</b><em class="lat">${subName(x)}</em></div><button type="button" class="btn" data-play>${T('Listen','Klausyti')}</button></div>
 <button type="button" class="spec" data-spec aria-label="${T('Picture of the sound. Tap to hear that moment.','Garso vaizdas. Paliesk ir išgirsk tą vietą.')}"><canvas width="720" height="200"></canvas><span class="mkW" hidden></span><i></i></button>
 <div class="clipB"><p class="soft" data-say role="status">${T('Loading the recording…','Įrašas kraunamas…')}</p>${A?'':`<label class="cv" title="${T('Volume','Garsumas')}">${ico('vol')}<input type="range" min="0" max="1" step="0.05" value="${clipVol()}" data-vol aria-label="${T('Volume','Garsumas')}"></label>`}</div>
 <p class="soft">${o.place?`${S.name}, ${T(S.cen,S.clt)}. `:''}${localClock(S,h)}, ${dayName(S,h)}. ${T('A computer named it','Atpažino kompiuteris')}: ${certain(d.certainty)}.</p>
 ${A?`<div class="clipN"><button type="button" class="ts" data-prev${o.prev?'':' disabled'} aria-label="${T('Previous recording','Ankstesnis įrašas')}">${ico('left')}</button><span>${o.count?o.count.join(' / '):''}</span><button type="button" class="ts" data-next${o.next?'':' disabled'} aria-label="${T('Next recording','Kitas įrašas')}">${ico('right')}</button><label class="cv" title="${T('Volume','Garsumas')}">${ico('vol')}<input type="range" min="0" max="1" step="0.05" value="${clipVol()}" data-vol aria-label="${T('Volume','Garsumas')}"></label></div>`:''}
 <div class="ask3"><p><b>${T('Does the name fit what you hear?','Ar pavadinimas tinka tam, ką girdi?')}</b></p><div class="acts">${Object.entries(ANS).map(([k,t])=>`<button type="button" class="ghost" data-ans="${k}" aria-pressed="${done?.answer===k}">${T(...t)}</button>`).join('')}</div><div data-after></div></div>
 <div class="acts">${A?`${o.place?`<button type="button" class="txt" data-ost>${T('Open this station','Atverti šią stotį')} ${goI()}</button>`:''}<button type="button" class="txt" data-osp>${T('About this species','Apie šią rūšį')} ${goI()}</button>`:`${o.next?`<button type="button" class="ghost" data-next>${T('Another bird','Kitas paukštis')}</button>`:''}${o.place?`<a class="txt" href="#map?s=${S.id}">${T('Open this station','Atverti šią stotį')} ${goI()}</a>`:''}<a class="txt" href="${spLink(x,S)}">${T('About this species','Apie šią rūšį')} ${goI()}</a>`}</div></div>`
 const b=el.querySelector('[data-play]'),say=el.querySelector('[data-say]'),sp=el.querySelector('[data-spec]'),mk=el.querySelector('.mkW'),a=new Audio(),dur=()=>a.duration&&isFinite(a.duration)?a.duration:sc.duration||9
 a.preload='none';a.volume=clipVol();let ready=false,want=false
 el.querySelector('[data-vol]').oninput=e=>{a.volume=+e.target.value;try{localStorage.setItem('eteris-vol',e.target.value)}catch(e){}}
 const lab=()=>{b.textContent=a.paused?T('Listen','Klausyti'):T('Stop','Sustabdyti')}
 const go=t=>{if(clipOn&&clipOn!==a)clipStop();stopClip();clipOn=a;want=!ready;if(t!=null)try{a.currentTime=t}catch(e){}a.play().catch(e=>{if(e.name==='AbortError')return;say.textContent=e.name==='NotAllowedError'?T('Ready. Press Listen.','Paruošta. Paspausk „Klausyti“.'):T('This recording did not start. Try another one.','Įrašas neprasidėjo. Pabandyk kitą.')})}
 a.onplay=a.onpause=a.onended=lab;a.ontimeupdate=()=>sp.style.setProperty('--p',a.currentTime/dur()*100+'%')
 b.onclick=()=>{o.onplay?.();a.paused?go(ready?Math.max(0,(sc.startTime||0)-.4):null):a.pause()}
 sp.onclick=e=>{const r=sp.getBoundingClientRect();go(e.clientX?clamp((e.clientX-r.left)/r.width,0,1)*dur():0)}
 ;(async()=>{
  const u=airURL(sc.url)
  try{
   const r=await fetch(u);if(!r.ok)throw 0
   const buf=await r.arrayBuffer();a.src=URL.createObjectURL(new Blob([buf],{type:r.headers.get('content-type')||'audio/flac'}));a.preload='auto';ready=true;if(want&&a.paused&&clipOn===a)go(null)
   const C=window.OfflineAudioContext||window.webkitOfflineAudioContext,w=await new C(1,44100,44100).decodeAudioData(buf.slice(0))
   if(!el.isConnected)return
   paintSound(sp.querySelector('canvas'),w.getChannelData(0),w.sampleRate)
   if(sc.endTime>sc.startTime){mk.hidden=false;mk.style.left=sc.startTime/w.duration*100+'%';mk.style.width=(sc.endTime-sc.startTime)/w.duration*100+'%'}
   const how=T('Time runs left to right, high notes are at the top. The frame shows what the computer listened to.','Laikas eina iš kairės į dešinę, aukšti garsai viršuje. Rėmelis rodo, ko klausėsi kompiuteris.');say.textContent=A?'':how;sp.title=how
  }catch(e){if(!ready)a.src=u;if(el.isConnected)say.textContent=T('The picture of the sound is not available, but you can try to listen.','Garso vaizdo parodyti nepavyko, bet gali pabandyti paklausyti.')}
 })()
 const after=()=>{const c=checks().find(c=>c.id===d.id),box=el.querySelector('[data-after]');if(!c){box.innerHTML=`<p class="soft">${T('Your answer stays on this device until you choose to send it.','Atsakymas lieka šiame įrenginyje, kol pats nenuspręsi jo išsiųsti.')}</p>`;return}
  box.innerHTML=`<p class="soft">${T('Saved on this device.','Išsaugota šiame įrenginyje.')} ${c.answer==='yes'?T('One more pair of ears agrees with the computer.','Dar vienas žmogus sutinka su kompiuteriu.'):T('Such answers show where the computer makes mistakes.','Tokie atsakymai parodo, kur kompiuteris klysta.')}</p><div class="acts"><a class="txt" href="${checkIssue([c])}" target="_blank" rel="noopener">${T('Send as a public GitHub issue','Siųsti kaip viešą „GitHub“ pranešimą')} ${goI()}</a><a class="txt" href="#join?to=mine">${T('All my answers','Visi mano atsakymai')} (${checks().length})</a></div>`}
 el.querySelectorAll('[data-ans]').forEach(q=>q.onclick=()=>{
  const l=checks().filter(c=>c.id!==d.id);l.push({id:d.id,url:airURL(sc.url),station:S.bw,stationName:S.name,when:d.timestamp,sci:x.scientificName,name:clean(x.commonName)||sciName(x),certainty:String(d.certainty||''),answer:q.dataset.ans,at:new Date().toISOString()})
  saveChecks(l);el.querySelectorAll('[data-ans]').forEach(z=>z.setAttribute('aria-pressed',String(z===q)));after()
 })
 after();const n=el.querySelector('[data-next]'),pv=el.querySelector('[data-prev]');if(n)n.onclick=o.next;if(pv)pv.onclick=o.prev
 if(A){const q=el.querySelector('[data-ost]');if(q)q.onclick=()=>atSel(S.id,{fly:1});el.querySelector('[data-osp]').onclick=()=>atSpecies({sci:x.scientificName,name:realName(x),id:x.id,from:{s:S.id,h:Math.floor(h)}})}
 return {play:go}
}
// A recent recording from anywhere in the world, one species at a time.
async function clipNow(root,o={}){
 root.innerHTML=`<p class="soft" role="status">${T('Looking for a fresh recording…','Ieškome naujo įrašo…')}</p>`
 let q=[]
 try{
  const d=await rq(`{detections(first:120,validSoundscape:true,period:{count:3,unit:"hour"},confidenceGte:0.7){nodes{${CLIPQ}}}}`),seen=new Set()
  q=d.detections.nodes.filter(x=>okClip(x)&&x.station?.id&&x.certainty!=='unlikely').sort((a,b)=>b.confidence-a.confidence).filter(x=>!seen.has(x.species.scientificName)&&seen.add(x.species.scientificName))
 }catch(e){}
 if(!root.isConnected)return
 if(!q.length){o.none?.();root.innerHTML=o.fallback||`<div class="stack"><p>${T('No live recording is available right now.','Šiuo metu gyvų įrašų gauti nepavyko.')}</p><button type="button" class="ghost" data-again>${T('Try again','Bandyti dar kartą')}</button></div>`;const b=root.querySelector('[data-again]');if(b)b.onclick=()=>clipNow(root,o);bindPlays(root);return}
 let i=0;const show=()=>clipCard(root,q[i],{place:1,next:()=>{i=(i+1)%q.length;show();root.querySelector('[data-next]').focus()}});show()
}
