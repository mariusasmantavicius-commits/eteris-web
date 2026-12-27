// ETERIS · Radio demo cities (Kaunas, Tokyo, New York) and the contact prototype.
// Every station, detection and owner reply here is fictional. Nothing is sent or stored.
const radioKaunas=radio
let radioCity=0
const demoInstant=Date.UTC(2026,8,14,4,0,0)
const wCities=[
 {name:'Kaunas',country:'Lithuania',tz:'Europe/Vilnius',lat:54.8985,lon:23.9036},
 {
 name:'Tokyo',country:'Japan',tz:'Asia/Tokyo',lat:35.6762,lon:139.6503,id:'TYO-01',
 conn:{state:'delayed',label:'Delayed example',note:'Audio would arrive about 30 seconds after the call. Markers are shifted by the same delay.',delay:30},
 baseHours:26,range:[1.2,2.6],rate:2,
 detections:[
 {t:'12:07',date:'14 Sep',name:'Large-billed crow',latin:'Corvus macrorhynchos',group:'Bird',score:.93,status:'auto',about:'A large black crow with a heavy bill.',sound:'Loud, hoarse caws.'},
 {t:'12:26',date:'14 Sep',name:'Eurasian tree sparrow',latin:'Passer montanus',group:'Bird',score:.84,status:'reviewed',about:'A small brown sparrow with a chestnut cap.',sound:'Short, repeated chirps.'},
 {t:'12:44',date:'14 Sep',name:'Brown-eared bulbul',latin:'Hypsipetes amaurotis',group:'Bird',score:.72,status:'auto',about:'A grey-brown songbird with a shaggy crest.',sound:'Loud, sharp, repeated notes.'}
 ]
 },
 {
 name:'New York',country:'United States',tz:'America/New_York',lat:40.7128,lon:-74.006,id:'NYC-01',
 conn:{state:'offline',label:'Offline example',note:'The last upload was 3 hours ago. Detections after that are not shown. Missing is not zero.',delay:0},
 baseHours:6,range:[0.5,1.5],rate:3,
 detections:[
 {t:'23:08',date:'13 Sep',name:'Swainson’s thrush',latin:'Catharus ustulatus',group:'Bird',score:.69,status:'auto',about:'A shy, olive-brown thrush that migrates at night.',sound:'Short, whistled notes in flight.'},
 {t:'23:31',date:'13 Sep',name:'Northern mockingbird',latin:'Mimus polyglottos',group:'Bird',score:.77,status:'auto',about:'A grey songbird that mixes many phrases into long songs.',sound:'Long runs of repeated, varied phrases.'},
 {t:'23:47',date:'13 Sep',name:'Fall field cricket',latin:'Gryllus pennsylvanicus',group:'Insect',score:.88,status:'reviewed',about:'A black cricket of fields and lawns.',sound:'Steady chirping on warm late-summer nights.'}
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
radio=function(){
 if(radioCity===0){
 radioKaunas()
 const st=wState(wCities[0])
 main.querySelector('.subnav').insertAdjacentHTML('afterend',wSwitch()+'<p class="wrKaunas"><b>Kaunas</b> · Local time '+st.time+' ('+st.offset+') · '+(st.night?'Night':'Daylight')+' · Simulated stations, no live feed</p>')
 main.insertAdjacentHTML('beforeend',wContact('ETR-0'+(site+1),sites[site][0],'a simulated detection at this station'))
 return
 }
 const c=wCities[radioCity],st=wState(c),ty=wTypical(c)
 main.innerHTML=hero('Radio / '+c.name+' · Station demo','Listen to urban wildlife','Switch between demo cities. Each station shows its own local time. Detections are simulated.')+radioET()+wSwitch()+
 `<div class="worldRadio">
 <section class="wrStation"><small>Simulated station · ${c.id}</small><h2>${c.name}, ${c.country}</h2>
 <dl class="wrFacts"><div><dt>Local time</dt><dd>${st.time} (${st.offset}), 14 Sep 2026</dd></div>
 <div><dt>Day or night</dt><dd>${st.night?'Night':'Daylight'} · sunrise ${st.rise} · sunset ${st.set}</dd></div>
 <div><dt>Connection</dt><dd><span class="covPill cov-${c.conn.state==='offline'?'unverified':'context'}"><span aria-hidden="true">${c.conn.state==='offline'?'?':'≈'}</span> ${c.conn.label}</span><br>${c.conn.note}</dd></div>
 <div><dt>Audio</dt><dd>Live is reserved for an active, approved stream. No ETERIS station is live. A detection with no cleared recording stays silent. The prototype never swaps in another clip without saying so.</dd></div></dl></section>
 <section class="wrList"><h3>Detections in the last hour <span class="pill">Simulated</span></h3>
 <div id="wrRows">${c.detections.map((d,i)=>'<button type="button" class="wrRow" aria-pressed="false" onclick="wPick('+i+')"><span>'+d.date+' '+d.t+'</span><strong>'+d.name+'</strong><span>'+wStatusText[d.status][0]+'</span></button>').join('')}</div>
 ${c.conn.state==='offline'?'<p class="wrFine">Nothing is shown after the last upload. This is a gap, not zero detections.</p>':''}</section>
 <section class="wrCard" id="wrCard" aria-live="polite"></section>
 <section class="wrTypical"><small>Is it typical here?</small><h3><span class="covPill cov-${ty[2]}">${ty[0]}</span></h3><p>${ty[1]}</p><p class="wrFine">Detections per monitored hour, same hour of day and season, from this station only.</p></section></div>`+wContact(c.id,c.name,'a simulated detection at this station')
 wPick(0)
}
function wPick(i){
 const c=wCities[radioCity],d=c.detections[i],[sl,sd]=wStatusText[d.status]
 document.querySelectorAll('#wrRows .wrRow').forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)))
 const delay=c.conn.delay
 document.getElementById('wrCard').innerHTML=`<small>${d.group} · ${sl}</small><h2>${d.name}</h2><p class="wrLatin">${d.latin}</p>
 <p><b>Status</b> ${sd} Confidence ${Math.round(d.score*100)}%.</p>
 <p><b>Detected</b> ${d.date} ${d.t} local${delay?'. The audio reaches the listener about '+delay+' seconds later, so the marker is placed '+delay+' seconds after the detection time.':'.'}</p>
 <p><b>What it is</b> ${d.about}</p><p><b>What it sounds like</b> ${d.sound}</p>
 <p><b>Replay</b> No cleared recording exists for this detection. The prototype has three credited reference recordings from other places, so it plays nothing here.</p>
 <details><summary>Where else is it recorded?</summary><p>Observed detections come from stations. A published range map shows where specialists expect a species. They are different things and stay apart.</p><p>Other recording sites for this species are simulated in this prototype and are not shown. A range map from a named source and date is planned.</p></details>`
}
function wContact(id,place,what){
 return `<section class="contactET" id="contactET" data-station="${id}"><small>Ask the station owner</small><h2>Contact the owner of ${id} · ${place}</h2>
 <p>Ask about ${what}. Your request carries the station ID and the detection time. It does not reveal your contact details or the owner’s. This is a prototype: nothing is sent.</p>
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
 const root=document.getElementById('contactET'),id=root.dataset.station,ask=document.getElementById('contactAsk').value,note=document.getElementById('contactNote').value.trim(),st=document.getElementById('contactState').value
 const out=document.getElementById('contactThread')
 if(st==='off'){out.innerHTML='<div class="wrMsg"><b>Not sent</b><p>The owner of '+id+' has switched contact off. Nothing was sent. You can still read the public record.</p></div>';return false}
 let h='<div class="wrMsg"><b>You · request for '+id+'</b><p>'+escET(ask)+(note?'<br>'+escET(note):'')+'</p><small>Includes the station ID and the detection time. No contact details.</small></div>'
 h+=st==='decline'?'<div class="wrMsg owner"><b>Owner · reply (simulated)</b><p>Thank you for asking. I prefer not to share more about this site.</p></div>':'<div class="wrMsg owner"><b>Owner · reply (simulated)</b><p>The microphone sits on a balcony rail, about 2 m above the street. It was moved last week. Photo attached below.</p><div class="wrPhoto" role="img" aria-label="Placeholder for a fictional photo of a microphone on a balcony rail">Fictional photo placeholder</div></div>'
 out.innerHTML=h+'<p class="wrFine">Fictional messages. A live messaging service is outside this prototype.</p>'
 return false
}
