// ETERIS · Radio demo cities (Kaunas, Tokyo, New York) and the contact prototype.
// In #tune every station, detection and owner reply here is fictional. Nothing is sent or stored.
const radioKaunas=radio
let radioCity=0
const demoInstant=Date.UTC(2026,8,14,4,0,0)
const wCities=[
 {name:'Kaunas',country:'Lithuania',tz:'Europe/Vilnius',lat:54.8985,lon:23.9036},
 {
 name:'Tokyo',country:'Japan',tz:'Asia/Tokyo',lat:35.6762,lon:139.6503,id:'TYO-01',
 conn:{state:'delayed',label:'Delayed example',note:'Audio would arrive about 30 seconds after the call. Markers are shifted by the same delay.',delay:30},
 baseHours:26,range:[1.2,2.6],rate:3,
 detections:[
 {t:'12:07',date:'14 Sep',name:'Large-billed crow',latin:'Corvus macrorhynchos',group:'Bird',score:.93,status:'auto',about:'A large black crow with a heavy bill.',sound:'Loud, hoarse caws.'},
 {t:'12:26',date:'14 Sep',name:'Eurasian tree sparrow',latin:'Passer montanus',group:'Bird',score:.84,status:'reviewed',about:'A small brown sparrow with a chestnut cap.',sound:'Short, repeated chirps.'},
 {t:'12:44',date:'14 Sep',name:'Brown-eared bulbul',latin:'Hypsipetes amaurotis',group:'Bird',score:.72,status:'auto',about:'A grey-brown songbird with a shaggy crest.',sound:'Loud, sharp, repeated notes.'}
 ]
 },
 {
 name:'New York',country:'United States',tz:'America/New_York',lat:40.7128,lon:-74.006,id:'NYC-01',
 conn:{state:'offline',label:'Offline example',note:'The last upload was 3 hours ago, at 21:00 on 13 Sep. Detections after that are not shown. Missing is not zero.',delay:0},
 baseHours:6,range:[0.5,1.5],rate:3,
 detections:[
 {t:'20:08',date:'13 Sep',name:'Swainson’s thrush',latin:'Catharus ustulatus',group:'Bird',score:.69,status:'auto',about:'A shy, olive-brown thrush that migrates at night.',sound:'Short, whistled notes in flight.'},
 {t:'20:31',date:'13 Sep',name:'Northern mockingbird',latin:'Mimus polyglottos',group:'Bird',score:.77,status:'auto',about:'A grey songbird that mixes many phrases into long songs.',sound:'Long runs of repeated, varied phrases.'},
 {t:'20:47',date:'13 Sep',name:'Fall field cricket',latin:'Gryllus pennsylvanicus',group:'Insect',score:.88,status:'reviewed',about:'A black cricket of fields and lawns.',sound:'Steady chirping on warm late-summer nights.'}
 ]
 }
]
function wSun(lat,lon,y,m,d){
 const r=Math.PI/180,day=Math.round((Date.UTC(y,m,d)-Date.UTC(y,0,0))/864e5),g=2*Math.PI/365*(day-1)
 const eqt=229.18*(7.5e-5+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g))
 const dec=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g)
 const ha=Math.acos(Math.cos(90.833*r)/(Math.cos(lat*r)*Math.cos(dec))-Math.tan(lat*r)*Math.tan(dec))/r
 return [Date.UTC(y,m,d)+(720-4*(lon+ha)-eqt)*6e4,Date.UTC(y,m,d)+(720-4*(lon-ha)-eqt)*6e4]
}
function wClock(ms,tz){return new Intl.DateTimeFormat('en-GB',{timeZone:tz,hour:'2-digit',minute:'2-digit',hour12:false}).format(ms)}
function wOffset(ms,tz){
 const p=new Intl.DateTimeFormat('en-GB',{timeZone:tz,timeZoneName:'shortOffset'}).formatToParts(ms).find(x=>x.type==='timeZoneName')
 return p?p.value.replace('GMT','UTC'):''
}
function wState(c){
 const day=new Intl.DateTimeFormat('en-CA',{timeZone:c.tz,year:'numeric',month:'2-digit',day:'2-digit'}).format(demoInstant).split('-').map(Number)
 // sunrise and sunset for the local calendar day that contains the demo instant
 const [rise,set]=wSun(c.lat,c.lon,day[0],day[1]-1,day[2])
 const night=demoInstant<rise||demoInstant>set
 return {time:wClock(demoInstant,c.tz),offset:wOffset(demoInstant,c.tz),night,rise:wClock(rise,c.tz),set:wClock(set,c.tz)}
}
function wTypical(c){
 if(c.baseHours<20)return ['Insufficient evidence','Only '+c.baseHours+' monitored hours match this hour and season, and at least 20 are needed. Counts alone cannot show abundance.','gap']
 const [lo,hi]=c.range
 if(c.rate<lo)return ['Lower than usual','This hour has '+c.rate.toFixed(1)+' detections per monitored hour. The usual range is '+lo.toFixed(1)+'–'+hi.toFixed(1)+'. Noise or a recorder fault could explain a drop. Ask a specialist to review before calling it unusual.','context']
 if(c.rate>hi)return ['Higher than usual','This hour has '+c.rate.toFixed(1)+' detections per monitored hour. The usual range is '+lo.toFixed(1)+'–'+hi.toFixed(1)+'. Ask a specialist to review before calling it unusual.','context']
 return ['Within the usual range','This hour has '+c.rate.toFixed(1)+' detections per monitored hour. The usual range for this hour and season is '+lo.toFixed(1)+'–'+hi.toFixed(1)+', from '+c.baseHours+' monitored hours.','covered']
}
const wStatusText={auto:['Automated suggestion','A model suggested this name. No person has checked it.'],reviewed:['Expert reviewed','A specialist checked this record (fictional example).']}
function wSwitch(){
 return '<div class="wrSwitch" role="group" aria-label="Demo city"><small>Demo city</small>'+wCities.map((c,k)=>'<button type="button" aria-pressed="'+(k===radioCity)+'" onclick="wSetCity('+k+')"><b>'+c.name+'</b><span>'+wState(c).time+' local</span></button>').join('')+'</div>'
}
function wSetCity(k){
 silence();stopRecording()
 radioCity=k
 radio()
 const first=document.querySelector('.wrSwitch button[aria-pressed="true"]')
 if(first)first.focus()
}
function radioDemo(){
 if(radioCity===0){
 radioKaunas()
 const st=wState(wCities[0])
 main.querySelector('.subnav').insertAdjacentHTML('afterend',wSwitch()+'<p class="wrKaunas"><b>Kaunas</b> · Local time '+st.time+' ('+st.offset+') · '+(st.night?'Night':'Daylight')+' · Simulated stations, no live feed</p>')
 return
 }
 const c=wCities[radioCity],st=wState(c),ty=wTypical(c)
 main.innerHTML=hero('Radio / '+c.name+' · Station demo','Listen to urban wildlife','Switch between demo cities. Each station shows its own local time. Detections are simulated.')+radioET()+wSwitch()+
 `<div class="worldRadio">
 <aside class="wrSide">
 <section class="wrStation"><small>Simulated station · ${c.id}</small><h2>${c.name}, ${c.country}</h2>
 <dl class="wrFacts"><div><dt>Local time</dt><dd>${st.time} (${st.offset}), 14 Sep 2026</dd></div>
 <div><dt>Day or night</dt><dd>${st.night?'Night':'Daylight'} · sunrise ${st.rise} · sunset ${st.set}</dd></div>
 <div><dt>Connection</dt><dd><span class="covPill cov-${c.conn.state==='offline'?'unverified':'context'}"><span aria-hidden="true">${c.conn.state==='offline'?'?':'≈'}</span> ${c.conn.label}</span><br>${c.conn.note}</dd></div></dl>
 <details><summary>About audio on this page</summary><p>Live is reserved for an active, approved stream. No ETERIS station is live. A detection with no cleared recording stays silent. The prototype never swaps in another clip without saying so.</p></details></section>
 <section class="wrList"><h3>${c.conn.state==='offline'?'Last recorded hour':'Detections in the last hour'} <span class="pill">Simulated</span></h3>
 <div id="wrRows">${c.detections.map((d,i)=>'<button type="button" class="wrRow" aria-pressed="false" onclick="wPick('+i+')"><span>'+d.date+' '+d.t+'</span><strong>'+d.name+'</strong><span>'+wStatusText[d.status][0]+'</span></button>').join('')}</div>
 ${c.conn.state==='offline'?'<p class="wrFine">Nothing is shown after the last upload. This is a gap, not zero detections.</p>':''}</section>
 <section class="wrTypical"><small>Is it typical here?</small><h3><span class="covPill cov-${ty[2]}">${ty[0]}</span></h3><p>${ty[1]}</p><p class="wrFine">Detections per monitored hour, same hour of day and season, from this station only.</p></section></aside>
 <section class="wrCard" id="wrCard" aria-live="polite"></section></div><div id="radioOwner"></div>`
 wPick(0)
}
function wPick(i){
 const c=wCities[radioCity],d=c.detections[i],[sl,sd]=wStatusText[d.status]
 document.querySelectorAll('#wrRows .wrRow').forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)))
 document.getElementById('radioOwner').innerHTML=wContact(c.id,c.name,d.name,d.date+' 2026 · '+d.t+' '+wOffset(demoInstant,c.tz))
 const delay=c.conn.delay
 document.getElementById('wrCard').innerHTML=`<div class="wrDet"><small>Detection · ${sl}</small>
 <p>${sd} Model confidence ${Math.round(d.score*100)}%.</p>
 <p><b>Detected</b> ${d.date} ${d.t} local${delay?'. Audio reaches the listener about '+delay+' seconds later, so the marker sits '+delay+' seconds after the detection time.':'.'}</p>
 <p><b>Replay</b> No cleared recording exists for this detection, so nothing plays.</p></div>${speciesBlock(d.name,c.name)}`
}
function wRecordContact(r){
 const [id,place]=r.station.split(' · ')
 return wContact(id,place||r.city,r.name,r.date+' · '+r.time)
}
function wContact(id,place,what,time){
 return `<section class="contactET" id="contactET" data-station="${escET(id)}" data-event="${escET(what+' · '+time)}"><small>Ask the station owner</small><h2>Contact the owner of ${escET(id)} · ${escET(place)}</h2>
 <p>Simulated detection · <b>${escET(what)}</b> · ${escET(time)}. This demo stays on this page. Nothing is sent or saved.</p>
 <button type="button" class="outline" onclick="wContactOpen()" aria-expanded="false" aria-controls="contactForm">Contact station owner</button>
 <form id="contactForm" hidden onsubmit="return wContactSend(event)"><label>What would you like to ask?<select id="contactAsk"><option>Can you share a photo of the microphone position?</option><option>Can you add a short field note about the site?</option><option>Can you clarify what changed nearby?</option></select></label>
 <label>Optional note (fictional, up to 200 characters)<textarea id="contactNote" maxlength="200" rows="2" placeholder="No personal details"></textarea></label>
 <label>Prototype only: the owner’s setting<select id="contactState"><option value="reply">Owner replies with a note and a photo</option><option value="decline">Owner declines</option><option value="off">Contact is switched off for this station</option></select></label>
 <button class="btn">Send request (simulated)</button></form><div id="contactThread" role="status" aria-live="polite"></div></section>`
}
function wContactOpen(){
 const f=document.getElementById('contactForm'),b=document.querySelector('#contactET button.outline')
 f.hidden=!f.hidden;b.setAttribute('aria-expanded',String(!f.hidden))
 if(!f.hidden)document.getElementById('contactAsk').focus()
}
function wContactSend(e){
 e.preventDefault()
 const root=document.getElementById('contactET'),id=escET(root.dataset.station),ask=document.getElementById('contactAsk').value,note=document.getElementById('contactNote').value.trim(),st=document.getElementById('contactState').value
 const out=document.getElementById('contactThread')
 if(st==='off'){out.innerHTML='<div class="wrMsg"><b>Not sent</b><p>The owner of '+id+' has switched contact off. Nothing was sent. You can still read the public record.</p></div>';return false}
 let h='<div class="wrMsg"><b>You · request for '+id+'</b><p>'+escET(ask)+(note?'<br>'+escET(note):'')+'</p><small>'+escET(root.dataset.event)+'</small></div>'
 h+=st==='decline'?'<div class="wrMsg owner"><b>Owner · reply (simulated)</b><p>Thank you for asking. I prefer not to share more about this site.</p></div>':'<div class="wrMsg owner"><b>Owner · reply (simulated)</b><p>The microphone sits on a balcony rail, about 2 m above the street. It was moved last week. Photo attached below.</p><div class="wrPhoto" role="img" aria-label="Placeholder for a fictional photo of a microphone on a balcony rail">Fictional photo placeholder</div></div>'
 out.innerHTML=h+'<p class="wrFine">Fictional messages. A live messaging service is outside this prototype.</p>'
 return false
}

// Radio receives a public station from the Atlas. #tune keeps the separate simulations.
const radioStationStyle=`<style>
.etAir{padding:24px 0 42px;overflow-wrap:anywhere}
.etAir .airTools,.etAir .airStats{display:flex;align-items:end;gap:12px;flex-wrap:wrap;margin-bottom:16px}
.etAir .airStats{align-items:center;justify-content:space-between}
.etAir .airTools label{display:grid;gap:5px;font:13px var(--mono);max-width:100%;min-width:0}
.etAir select{width:100%;max-width:22rem;padding:10px 32px 10px 10px;min-height:44px}
.etAir .airGrid{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);gap:clamp(16px,4vw,70px)}
.etAir .airSamples{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:10px 24px}
.etAir .airList{max-height:65vh;overflow:auto;overscroll-behavior:contain}
.etAir .airPick{border-top:1px solid var(--line);display:grid;gap:6px;width:100%;text-align:left;padding:14px;min-height:48px}
.etAir .airPick:focus-visible{outline-offset:-3px}
.etAir .airPick[aria-pressed=true]{background:#123e32;color:white}
.etAir .airPick b{font-size:18px}
.etAir small{font:12px/1.5 var(--mono);text-transform:none;letter-spacing:0}
.etAir .airCard{min-width:0;border-top:3px solid var(--green);padding-top:16px}
.etAir .airCard h2{margin:8px 0 2px;font-size:clamp(25px,3vw,40px);line-height:1.13}
.etAir .airCard audio{width:100%;display:block;margin:10px 0 16px}
.etAir .airCard figure{margin:18px 0}
.etAir .airCard figure img{object-fit:contain;max-height:280px;width:100%;background:#102e24}
.etAir .airMap{position:relative;width:min(100%,480px);aspect-ratio:1;overflow:hidden;margin:12px 0}
.etAir .airMap img{position:absolute;inset:0;width:100%;height:100%}
.etAir .airMap img:first-child{filter:grayscale(1)}
.etAir .airMap img+img{opacity:.9}
.etAir .airGeo{height:275px;isolation:isolate;margin:10px 0}
.etAir .airWhere,.etAir .airRecords{border-top:1px solid var(--line);margin-top:16px;padding-top:12px}
.etAir .airWhere label{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;margin:12px 0}
.etAir .airSites button{display:block;width:100%;text-align:left;border-bottom:1px solid var(--line);font-size:14px}
.etAir .airSummary{line-height:1.55}
.etAir [hidden]{display:none}
@media(max-width:720px){.etAir .airGrid{grid-template-columns:1fr}.etAir .airList{max-height:32vh}.etAir .airTools label{flex:1 1 135px}.etAir select{max-width:100%}}
</style>`
function airURL(s){
 try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}
}
function airStamp(s){
 if(!s||!Number.isFinite(Date.parse(s)))return 'Time unavailable'
 return new Date(s).toISOString().slice(0,16).replace('T',' ')+' UTC'
}
function airOpen(p){
 window.radioStation=p
 radio()
 scrollTo(0,0)
}
radio=function(){
 main.querySelectorAll('audio').forEach(el=>el.pause())
 if(location.hash==='#tune')return radioDemo()
 silence()
 const p=window.radioStation?.kind==='bw'&&window.radioStation.id!=null?window.radioStation:null
 let mapHref='#map'
 if(p&&Number.isFinite(p.lat)&&Number.isFinite(p.lon)){
  const params=new URLSearchParams({ov:[p.lat,p.lon,9].join(','),ol:'bw',os:['bw',p.id,p.lat,p.lon,String(p.name||'Station').replace(/\|/g,' ')].join('|'),of:Date.now()-Date.parse(p.latest)>864e5?'168':'24'})
  mapHref='?'+params+'#map'
 }
 main.innerHTML=`<section class="obsHero"><div><span class="tag">Radio / BirdWeather</span><h1>${p?escET(p.name||'Station '+p.id):'Listen to a station'}</h1></div><p>${p?
 'Choose a recorded call to meet the species. Audio availability varies.':
 'Listen to recent recordings from around the world. Species names are automatic and unverified.'}</p></section>`+
 (p?radioET():'')+radioStationStyle+`<section class="etAir">${p?'':'<div id="airNow"></div>'}<div class="airTools"><a class="btn" href="${escET(mapHref)}">${p?'View in Atlas':'Choose on world map'}</a>${p?'<button class="outline" id="airReset">Browse stations</button>':''}${link('Try simulated cities','#tune','outline')}</div>
 <div id="airBody"></div></section>`+(p?'':'<h2 class="airMoreH">More ways to listen</h2>'+radioET())
 const root=document.getElementById('airBody')
 if(p){
 document.getElementById('airReset').onclick=()=>airOpen(null)
 airHistory(root,p)
 }else{airNow(document.getElementById('airNow'));airBrowse(root)}
}
// One recording, one button. Stations near Kaunas come first, then the rest of the world.
async function airNow(root){
 root.innerHTML='<article class="airNow" aria-busy="true"><p role="status">Finding a bird to play…</p></article>'
 const fields='id timestamp confidence species{id commonName scientificName imageUrl imageCredit imageLicense} soundscape{url duration} station{id name country coords{lat lon}}'
 const km=s=>s?.coords?obsHaversine(54.8985,23.9036,s.coords.lat,s.coords.lon):Infinity
 const good=d=>Date.parse(d.timestamp)<=Date.now()&&Date.parse(d.timestamp)>=Date.now()-864e5&&airURL(d.soundscape?.url)&&d.species?.scientificName&&d.station?.id!=null&&d.confidence>=.7
 let queue=[]
 try{
 const [near,world]=await Promise.allSettled([
  bwQ('{stations(first:200,ne:{lat:58.5,lon:29},sw:{lat:51.5,lon:18.5},period:{count:1,unit:"day"}){nodes{id coords{lat lon}}}}').then(r=>{
   const ids=r.stations.nodes.filter(s=>s.coords).sort((a,b)=>km(a)-km(b)).slice(0,12).map(s=>JSON.stringify(String(s.id)))
   return ids.length?bwQ(`{detections(stationIds:[${ids}],first:100,period:{count:1,unit:"day"}){nodes{${fields}}}}`):{detections:{nodes:[]}}
  }),
  bwQ(`{detections(first:100,period:{count:1,unit:"day"}){nodes{${fields}}}}`)])
 const rows=r=>r.status==='fulfilled'?r.value.detections.nodes.filter(good):[]
 const seen=new Set()
 queue=[...rows(near).sort((a,b)=>km(a.station)-km(b.station)||b.confidence-a.confidence),...rows(world).sort((a,b)=>b.confidence-a.confidence)].filter(d=>!seen.has(d.species.scientificName)&&seen.add(d.species.scientificName))
 }catch{/* The empty queue below explains what to do. */}
 if(!root.isConnected)return
 let at=0
 function show(play){
 const d=queue[at]
 if(!d){
  root.innerHTML=`<article class="airNow"><h2>No recordings available now</h2><p>No playable clip returned for the past 24 hours. Try again, or use a reference recording.</p><div class="row wrap"><button class="btn" id="airAgain">Try again</button>${link('Reference recordings','#wildlife','outline')}</div></article>`
  root.querySelector('#airAgain').onclick=()=>airNow(root)
  return
 }
 const s=d.station,name=d.species.commonName||d.species.scientificName,far=km(s),pic=airURL(d.species.imageUrl)
 root.innerHTML=`<article class="airNow${pic?' hasPic':''}">${pic?`<figure><img src="${escET(pic)}" alt="${escET(name)}"><figcaption>${escET(['Photo: '+(obsText(d.species.imageCredit)||'credit not supplied'),obsText(d.species.imageLicense)].filter(Boolean).join(' · '))}</figcaption></figure>`:''}
 <div><small>${escET(s.country||'Station')}${Number.isFinite(far)&&far<1500?' · '+Math.round(far)+' km from Kaunas':''} · ${agoET(d.timestamp)}</small>
 <h2>${escET(name)}</h2><em class="latinName">${escET(d.species.scientificName)}</em>
 <div class="airGo"><button class="btn airPlay" id="airPlay"><span aria-hidden="true">▶</span> <b>Listen</b></button><button class="outline" id="airNext">Another bird</button></div>
 <p class="airSay" role="status">Press Listen to load the recording.</p>
 <p class="airFine">A computer named this bird from sound, so it may be wrong. <button class="inputLink" id="airOpenS">More from this station</button></p>
 <audio preload="none" src="${escET(airURL(d.soundscape.url))}"></audio></div></article>`
 const a=root.querySelector('audio'),b=root.querySelector('#airPlay'),say=root.querySelector('.airSay')
 const label=on=>{b.innerHTML='<span aria-hidden="true">'+(on?'■':'▶')+'</span> <b>'+(on?'Stop':'Listen')+'</b>';b.setAttribute('aria-pressed',String(on))}
 const start=()=>{say.textContent='Loading the recording…';a.play().catch(()=>{label(false);if(!a.error)say.textContent='Press Listen to start.'})}
 a.onplaying=()=>{label(true);say.textContent='Playing a station recording.'}
 a.onended=()=>{label(false);say.textContent='Finished. Play it again or try another bird.'}
 a.onerror=()=>{label(false);say.textContent='This recording did not load. Try another bird.'}
 b.onclick=()=>{if(a.paused)start();else{a.pause();a.currentTime=0;label(false);say.textContent=''}}
 root.querySelector('#airNext').onclick=()=>{a.pause();at=(at+1)%queue.length;show(true)}
 root.querySelector('#airOpenS').onclick=()=>airOpen({kind:'bw',id:s.id,name:s.name,lat:s.coords?.lat,lon:s.coords?.lon,country:s.country,latest:d.timestamp})
 const img=root.querySelector('img');if(img)img.onerror=()=>{img.closest('figure').remove();root.querySelector('.airNow').classList.remove('hasPic')}
 if(play){start();root.querySelector('#airNext').focus()}
 }
 show(false)
}
async function airBrowse(root){
 root.innerHTML='<h2>Recent reports</h2><p role="status">Finding listening stations…</p>'
 try{
 const data=await bwQ('{stations(first:500,ne:{lat:85,lon:180},sw:{lat:-85,lon:-180},period:{count:1,unit:"day"}){nodes{id name country coords{lat lon} latestDetectionAt}}}')
 if(!root.isConnected)return
 const now=Date.now()
 const pool=data.stations.nodes.filter(s=>s.id!=null&&s.coords&&Date.parse(s.latestDetectionAt)<=now&&Date.parse(s.latestDetectionAt)>=now-864e5).sort((a,b)=>Date.parse(b.latestDetectionAt)-Date.parse(a.latestDetectionAt))
 root.innerHTML=`<h2>Choose a station</h2><p>BirdWeather · Last 24 hours · Sample of up to 500 stations</p>
 <label class="countryET">Filter by country<select id="airCountry">${countryOptions(pool,'')}</select></label>
 <p id="airMatches" role="status"></p><div class="airSamples"></div><button class="outline" id="airMore">Show more stations</button>
 <p class="noticeET"><a href="?ov=54.8985,23.9036,8&amp;ol=bw#map">Check bird stations within 50 km of Kaunas</a> · <a href="#network">Plan a study</a></p>`
 const country=root.querySelector('#airCountry'),more=root.querySelector('#airMore'),samples=root.querySelector('.airSamples')
 function render(append=false){
 if(!append)samples.replaceChildren()
 const rows=pool.filter(s=>!country.value||s.country===country.value)
 const from=samples.children.length
 for(const s of rows.slice(from,from+6)){
 const b=document.createElement('button')
 b.className='airPick'
 b.innerHTML=`<small>${escET(s.country||'Country unknown')} · ${agoET(s.latestDetectionAt)}</small><b>${escET(s.name||'Station '+s.id)}</b><span>Explore recordings →</span>`
 b.onclick=()=>airOpen({kind:'bw',id:s.id,name:s.name,lat:s.coords.lat,lon:s.coords.lon,country:s.country,latest:s.latestDetectionAt})
 samples.append(b)
 }
 more.hidden=samples.children.length>=rows.length
 root.querySelector('#airMatches').textContent=rows.length?samples.children.length+' of '+rows.length+' stations shown. For wider coverage, open Atlas.':'No recent reports in this sample. Try Atlas.'
 if(append)samples.children[from]?.focus()
 }
 country.onchange=()=>render();more.onclick=()=>render(true);render()
 }catch{
 if(!root.isConnected)return
 root.innerHTML='<p role="status">Recent reports unavailable. Try the map or the simulation.</p><button class="outline">Retry</button>'
 root.querySelector('button').onclick=()=>airBrowse(root)
 }
}
function airHistory(root,p){
 root.innerHTML=`<small>BirdWeather · ${escET(p.country||'Station')} / ${escET(p.id)}${p.latest?' · Last reported '+airStamp(p.latest):''}</small>
 <div class="airTools"><label>Period<select id="airDays"><option value="1">Last 24 hours</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option></select></label>
 <label>Species<select id="airSpecies"><option value="">All species</option></select></label>
 <label><span id="airZone">Time (UTC)</span><select id="airHour"><option value="">All hours</option>${[0,6,12,18].map(h=>'<option value="'+h+'">'+String(h).padStart(2,'0')+':00 to '+String(h+6).padStart(2,'0')+':00</option>').join('')}</select></label>
 <button class="outline" id="airRefresh">Refresh</button></div>
 <div class="airStats"><p role="status" id="airStatus"></p><button id="airOlder" class="outline" hidden>Load earlier events</button></div><div class="airGrid"><div class="airList"></div><article class="airCard" aria-live="polite"></article></div>
 <p>Automatic IDs may be wrong. Repeated calls can come from one bird.</p>`
 const days=root.querySelector('#airDays'),species=root.querySelector('#airSpecies'),hour=root.querySelector('#airHour'),status=root.querySelector('#airStatus'),list=root.querySelector('.airList'),card=root.querySelector('.airCard')
 const older=root.querySelector('#airOlder')
 let generation=0,rows=[],total=null,cursor=null,zone=null
 const stamp=t=>zone?new Intl.DateTimeFormat('sv-SE',{timeZone:zone,dateStyle:'short',timeStyle:'short'}).format(new Date(t))+' local · '+airStamp(t):airStamp(t)
 const hourOf=t=>zone?Number(wClock(Date.parse(t),zone).slice(0,2)):new Date(t).getUTCHours()
 if(Number.isFinite(p.lat)&&Number.isFinite(p.lon))obsAir(p.lat,p.lon).then(a=>{
 if(!root.isConnected||hour.value)return
 zone=a.zone
 root.querySelector('#airZone').textContent='Local time · '+zone
 if(rows.length&&!hour.disabled)list.querySelectorAll('button').forEach((el,i)=>{const d=rows.filter(x=>!species.value||species.value===x.species.scientificName)[i];if(d)el.querySelector('small').textContent=stamp(d.timestamp)})
 }).catch(()=>{})
 function clear(){card.querySelector('audio')?.pause();card.replaceChildren();list.replaceChildren();card.hidden=true}
 function filter(){
 clear()
 const shown=rows.filter(d=>(!species.value||species.value===d.species.scientificName)&&(!hour.value||Math.floor(hourOf(d.timestamp)/6)===Number(hour.value)/6))
 status.textContent=shown.length+' shown · '+rows.length+' loaded'+(total==null?' · Total unknown':' of '+total)+' · Filters apply only to loaded records.'
 if(!shown.length){status.textContent+=rows.length?' Try a different species or time.':' No records returned for this period. Try a longer window.';return}
 card.hidden=false
 function choose(i){
 list.querySelectorAll('button').forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)))
 card.querySelector('audio')?.pause()
 airDetail(card,shown[i],shown.filter(r=>r.species.scientificName===shown[i].species.scientificName).length)
 }
 shown.forEach((d,i)=>{
 const b=document.createElement('button')
 b.className='airPick';b.innerHTML=`<small>${stamp(d.timestamp)}</small><b>${escET(d.species.commonName||d.species.scientificName)}</b><small>${airURL(d.soundscape?.url)?'Station recording':'No station audio'}</small>`
 b.onclick=()=>{choose(i);if(innerWidth<=720)card.scrollIntoView({block:'start'})}
 list.append(b)
 })
 list.scrollTop=0
 choose(0)
 }
 async function load(append=false){
 const seq=++generation,id=JSON.stringify(String(p.id)),period=Number(days.value)
 if(!append){clear();rows=[];cursor=null}
 older.hidden=true;species.disabled=hour.disabled=true;status.textContent='Loading station history…'
 try{
 const query=`{detections(stationIds:[${id}],first:100,${cursor?"after:"+JSON.stringify(cursor)+",":""}period:{count:${period},unit:"day"}){pageInfo{hasNextPage endCursor} nodes{id timestamp confidence species{id commonName scientificName imageUrl imageCredit imageLicense} soundscape{url duration}}} counts(stationIds:[${id}],period:{count:${period},unit:"day"}){detections}}`
 const data=await bwQ(query).catch(err=>{if(append)throw err;return bwQ(query.replace('pageInfo{hasNextPage endCursor}',''))})
 if(seq!==generation||!root.isConnected)return
 const page=data.detections.pageInfo
 cursor=page?.hasNextPage&&page.endCursor!==cursor?page.endCursor:null
 older.hidden=!cursor
 rows=[...new Map([...rows,...data.detections.nodes].filter(d=>d.species?.scientificName).map(d=>[d.id,d])).values()].sort((a,b)=>Date.parse(b.timestamp)-Date.parse(a.timestamp))
 total=data.counts?.detections??null
 const old=species.value
 species.innerHTML='<option value="">All species</option>'
 for(const [s,n] of new Map(rows.map(d=>[d.species.scientificName,d.species.commonName])))species.add(new Option(n||s,s))
 if(rows.some(d=>d.species.scientificName===old))species.value=old
 species.disabled=hour.disabled=false;filter()
 }catch{
 if(seq===generation&&root.isConnected){
 status.textContent=append?'Earlier events unavailable. Try again.':'Station history unavailable. Refresh or try another station.'
 if(append){older.hidden=false;species.disabled=hour.disabled=false}
 }
 }
 }
 older.onclick=()=>load(true)
 species.onchange=hour.onchange=filter;days.onchange=root.querySelector('#airRefresh').onclick=()=>load();load()
}
async function airDetail(card,d,count){
 const sp=d.species,sci=sp.scientificName,name=sp.commonName||sci
 const ref=soundsET.findIndex(s=>s[2]===sci),clip=airURL(d.soundscape?.url)
 const text=Object.values(speciesInfo).find(x=>x.latin===sci)
 card.innerHTML=`<small>${airStamp(d.timestamp)} · Unverified ID · ${d.confidence==null?'No model score':'Model score '+Math.round(d.confidence*100)+'%'}</small>
 <h2>${escET(name)}</h2><em class="latinName">${escET(sci)}</em> · ${count} in this selection
 <div class="airPlayback"></div>
 <details><summary>Question this identification</summary><p>The score describes a model match. A specialist has not verified it here. To flag a possible error, include BirdWeather record ${escET(d.id)} and a reason. Do not post private audio.</p><a href="${aboutRepo}/issues/new?title=Check%20BirdWeather%20record%20${encodeURIComponent(d.id)}">Report to ETERIS on GitHub (public)</a></details>
 <div class="airPicture">${airURL(sp.imageUrl)?obsPhoto(sp):''}</div>
 <div class="airSummary">${text?'<p>'+escET(text.sound+' '+text.where)+'</p>':''}</div>
 <div class="airDistribution"></div><div class="airRecords">${link('Find occurrence records','https://www.gbif.org/species/search?q='+encodeURIComponent(sci))}</div>`
 const playback=card.querySelector('.airPlayback'),summary=card.querySelector('.airSummary'),picture=card.querySelector('.airPicture'),records=card.querySelector('.airRecords')
 airDistribution(card.querySelector('.airDistribution'),sp)
 function fallback(reason){
 playback.innerHTML='<p>'+reason+'</p>'
 if(ref<0)return
 const [id,,,group,place,who]=soundsET[ref]
 playback.insertAdjacentHTML('beforeend',`<small>Reference only · ${escET(who)} · ${escET(place)} · Independent of this station</small><audio controls preload="none" src="wildlife/${id}.mp3"></audio><a href="#wildlife">Recording credits and licence</a>`)
 playback.querySelector('a').onclick=()=>{clipET=ref}
 audioFeedback(playback.querySelector('audio'));playback.querySelector('audio').onerror=()=>{playback.querySelector('small').textContent='Reference recording unavailable.'}
 }
 if(clip){
 playback.innerHTML=`<p>Station recording · BirdWeather</p><audio controls preload="none" src="${escET(clip)}"></audio>`
 audioFeedback(playback.querySelector('audio'));playback.querySelector('audio').onerror=()=>fallback('The station recording could not be played.')
 }else fallback('No public station recording for this event.')
 try{
 const o=await obsSpecies(sci)
 if(!records.isConnected)return
 if(!picture.firstChild&&airURL(o.bw?.imageUrl))picture.innerHTML=obsPhoto(o.bw)
 const wiki=airURL(o.wiki?.content_urls?.desktop?.page)
 if(!text&&wiki&&o.wiki?.extract&&o.inat?.name===sci)summary.innerHTML='<p>'+escET(o.wiki.extract.split(/(?<=\.)\s/)[0])+'</p><small>'+link('Wikipedia · CC BY-SA',wiki)+'</small>'
 const key=Number(o.gbif?.usageKey)
 if(!Number.isSafeInteger(key)||key<=0||o.gbif?.matchType!=='EXACT')return
 records.innerHTML=`<details><summary>Worldwide observations · GBIF</summary>
 <p>All years. Reports reflect observation effort. Station filters do not apply.</p>
 <div class="airMap" role="img" aria-label="GBIF occurrence density for ${escET(sci)}">
 <img loading="lazy" alt="" src="https://tile.openstreetmap.org/0/0/0.png">
 <img loading="lazy" alt="" src="https://api.gbif.org/v2/map/occurrence/density/0/0/0@1x.png?taxonKey=${key}&amp;style=purpleYellow.poly&amp;bin=hex&amp;hexPerTile=100&amp;srs=EPSG:3857"></div>
 <small>${link('© OpenStreetMap contributors','https://www.openstreetmap.org/copyright')} · ${link('GBIF records','https://www.gbif.org/species/'+key)}</small></details>`
 records.querySelectorAll('img').forEach(img=>img.onerror=()=>{records.querySelector('.airMap')?.replaceWith(document.createTextNode('Map unavailable. '))})
 }catch{/* Species metadata is optional. */}
}
function airDistribution(root,sp){
 if(!/^\d+$/.test(String(sp.id)))return
 root.innerHTML=`<details class="airWhere"><summary>Where else was it detected?</summary>
 <label>BirdWeather reports <select><option value="1">Last 24 hours</option><option value="7">7 days</option><option value="30">30 days</option></select></label>
 <div role="status"></div><div class="airGeo" hidden></div><div class="airSites"></div>
 <small>Up to 500 recent events. Coverage depends on listening effort. Dots show reporting sites, not migration paths.</small></details>`
 const details=root.querySelector('details'),sel=root.querySelector('select'),status=root.querySelector('[role=status]'),el=root.querySelector('.airGeo'),list=root.querySelector('.airSites')
 let seq=0,map
 async function load(){
  const n=++seq,days=Number(sel.value)
  if(map){map.remove();map=null}
  el.hidden=true;list.replaceChildren();status.textContent='Looking for reports…'
  try{
   const data=await bwQ(`{detections(speciesId:${+sp.id},first:500,period:{count:${days},unit:"day"}){nodes{timestamp station{id name country coords{lat lon}}}}}`)
   if(n!==seq||!root.isConnected)return
   const stations=new Map(),now=Date.now()
   for(const d of data.detections.nodes){
    const t=Date.parse(d.timestamp),s=d.station
    if(!s?.coords||!Number.isFinite(t)||t>now||t<now-days*864e5)continue
    if(!stations.has(s.id)||t>stations.get(s.id).time)stations.set(s.id,{kind:'bw',id:s.id,name:s.name,country:s.country,lat:s.coords.lat,lon:s.coords.lon,time:t,latest:d.timestamp})
   }
   const rows=[...stations.values()].sort((a,b)=>b.time-a.time)
   status.textContent=rows.length?rows.length+' stations in this sample':'No locations returned for this period.'
   if(!rows.length)return
   for(const s of rows.slice(0,5)){
    const b=document.createElement('button');b.textContent=s.name+' · '+airStamp(s.latest);b.onclick=()=>airOpen(s);list.append(b)
   }
   await obsLeaflet()
   if(n!==seq||!root.isConnected||!details.open)return
   el.hidden=false
   map=L.map(el,{scrollWheelZoom:false,zoomSnap:.25,minZoom:0})
   L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{className:'obsBase',attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map)
   const points=rows.map(s=>[s.lat,s.lon])
   map.fitBounds(points,{maxZoom:7,padding:[18,18]})
   rows.forEach((s,i)=>L.circleMarker(points[i],{radius:6,color:'#fff',weight:1,fillColor:'#a5421e',fillOpacity:1}).bindTooltip(escET(s.name)).on('click',()=>airOpen(s)).addTo(map))
  }catch{if(n===seq)status.textContent=list.childElementCount?'Map unavailable. Select a station below.':'No recent location data available.'}
 }
 details.ontoggle=()=>{if(details.open)load();else{seq++;map?.remove();map=null}}
 sel.onchange=load
}
