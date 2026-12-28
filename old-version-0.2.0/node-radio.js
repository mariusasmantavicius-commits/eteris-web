const nodeParts=[
 ['Sound, light & particles','Smart Citizen Kit 2.3','US$149','Measure how loud, bright and dusty a site is. One kit includes all three sensors.','Sound level in dB(A), light in lx and PM2.5 in µg/m³','Includes SEN50. Add USB power, Wi-Fi and a suitable protective enclosure. Keep the inlet clear. Sound levels cannot be replayed as audio.',[['Seeed Studio · $149','https://www.seeedstudio.com/Smart-Citizen2-3-p-6327.html'],['Enclosure files','https://enclosures.smartcitizen.me/']],0,149],
 ['Bird calls','Microphone + USB interface','€56.30','Listen for calls and check whether background noise masks them.','Candidate species, time and model score','ECM8000 + UMC22. Add XLR cable, wind protection and a computer running BirdNET-Go. Use phantom power. Review uncertain events and keep speech private.',[['Thomann · mic €20.30','https://www.thomann.de/de/behringer_ecm_8000.htm'],['Interface €36','https://www.thomann.de/de/behringer_u_phoria_umc22.htm'],['BirdNET-Go','https://github.com/tphakala/birdnet-go']],56.30,0],
 ['Radio activity','Nordic nRF52840 USB dongle','€9.48','Check whether a 2.4 GHz peak comes from the station’s own Wi-Fi.','2.4 GHz received signal strength in dBm','Use a compatible USB computer with RSSI Viewer. Repeat with Wi-Fi off and on. Keep readings separate from simulated SDR dBFS. Automated upload is pending.',[['Mouser · €9.48','https://www.mouser.lu/en/ProductDetail/Nordic-Semiconductor/nRF52840-Dongle?qs=sGAEpiMZZMuCJYvI3n3wuSooq4a6fSK0mZ63PWcS9ujebCNC5s22Mg%3D%3D'],['Nordic setup','https://docs.nordicsemi.com/r/bundle/nrf-connect-for-desktop/page/app/pc-nrfconnect-rssi/index.html/supported-devices']],9.48,0],
 ['Insect visits','Insect Detect camera system','≈ €187 lab','Count visits to a fixed target, including insects that make no audible call.','Visible visits per observation hour','Separate camera system with its own support. Keep the view and observation time fixed. Check low-light visibility. A basic lab test needs external power. For a low-cost pilot, use timed visual counts instead.',[['Insect Detect · parts and suppliers','https://maxsitt.github.io/insect-detect-docs/hardware/components/'],['Software','https://github.com/maxsitt/insect-detect']],187,0]
]
let nodeSchoolGap=false
function build(){
 const schoolGap=nodeSchoolGap
 nodeSchoolGap=false
 main.innerHTML=hero('Build / Open hardware prototype','Build a station','ETERIS Node · Print the frame locally. Borrow, reuse or buy the electronics for your study.')+
 `<section class="nodeLead"><img src="dock.jpg" alt="Example assembly with separately sourced instrument on a post"><div><small>01 / What you get</small><h2>Free design files</h2>
 <p><b>Download</b> · CAD and STL files, assembly notes and recorder software.</p><p><b>Print</b> · The frame and one mount for a post, rail or flat surface. Check dimensions first.</p><p><b>Source separately</b> · Sensors, fasteners, power and outdoor protection. The printed frame alone collects no data.</p>
 <div class="row wrap">${link('Download files · ZIP','../ETERIS-NODE.zip','btn')}<button class="outline" onclick="document.querySelector('.nodePlan').scrollIntoView()">Estimate cost</button></div>
 <p class="tinyNode">Prototype shown with electronics. No physical parts included.</p>${link('Use an existing station','#station')}</div></section>
 <section class="nodePlan"><small>02 / Choose equipment</small><h2>What do you want to measure?</h2><p>${schoolGap?'Žaliakalnis schoolyard demo · Only bird calls lack a recording source. Check for a borrowed microphone and a computer running BirdNET-Go first. Weather and noise remain context.':'Coverage examples before choosing equipment. Select only missing measurements.'} Mark anything you already have or can borrow. ${link('Coverage examples','#coverage')}</p>
 <div class="priceGrid"><div>${nodeParts.map(([name,model,price,why,data,notes,links],i)=>`<article class="module36"><label><input type="checkbox" class="modulePick" ${schoolGap&&i===1?'checked':''}><strong>${name}</strong><b>${price}</b></label><div><small>${model}</small><p>${why}</p>
 ${i===3?'<select id="cameraTier" aria-label="Insect Detect hardware"><option value="187">Lab test · ≈ €187</option><option value="530">Basic field setup · ≈ €530</option><option value="700">Full field setup · ≈ €700</option></select>':''}
 <div class="partSources">${links.map(([label,url])=>link(label,url)).join('')}</div>
 <details><summary>Requirements & limits</summary><p>${notes}</p></details>
 <label class="reuse36"><input class="moduleReuse" type="checkbox">Already available / borrowed</label></div></article>`).join('')}</div>
 <aside class="budget36"><small>Equipment estimate / 1 site</small><div id="nodeResults" aria-live="polite"></div><button class="outline" onclick="saveNodePlan()">Save my equipment list</button><p class="tinyNode">Indicative prices · 21 Dec 2026. Currencies shown separately. Allow extra for printing, mounting, cables, power, a host computer where needed, protection, calibration, shipping and applicable taxes.</p><p class="tinyNode">Independent supplier examples. No partnerships confirmed. Check local availability and fit before ordering.</p></aside></div>
 <details><summary>How do I keep measurements comparable?</summary><p>Keep station ID, coordinates, height, timestamp with time zone, units, instrument and quality flags. Record valid observation time. Leave gaps for unavailable measurements. Keep regional weather and air estimates separate from station readings.</p></details>
 <div class="row wrap">${link('Connect a recorder','#recorder','outline')}${link('Plan a study','#network')}${link('Offline ZIP','../ETERIS-offline.zip')}</div></section>
 <section class="section"><small>03 / Set up and verify</small>${stationGuide()}
 <details><summary>What is inside the kit?</summary><p>Field 03 is the instrument frame. Dock 04 is its optional mounting plate. These names identify parts in the drawings. Use Standard for the assembled NODE. External microphones, cameras and antennas need their own supports.</p>
 <p>Prototype for supervised testing at ground level. No certified load or weather rating. Never mount above people or draw power from street cabinets.</p>${link('Frame guide · LT','../ETERIS-Field-LT.pdf')}${link('Mounting guide · LT','../ETERIS-Dock-LT.pdf')}</details>
 ${equipmentET()}
 <details><summary>Check an existing data source</summary><p>Confirm the licence, sensor height, units, time coverage and location with the operator. Local measurements and regional models answer different questions.</p>${link('Check Smart Citizen','#station')}${link('Feed specification','feed.txt')}${link('Listening test','../ETERIS-live.zip')}</details></section>`
 all('.modulePick,.moduleReuse,#cameraTier').forEach(el=>el.onchange=nodePreview);nodePreview()
}
function nodeEstimate(){
 let eur=0,usd=0,items=[],missing=[]
 all('.module36').forEach((el,i)=>{
 const [name,model,price,why,data,notes,links,e,d]=nodeParts[i]
 const borrow=el.querySelector('.moduleReuse'),selected=el.querySelector('.modulePick').checked
 const tier=Number($('#cameraTier').value)
 if(i===3)el.querySelector('b').textContent='≈ €'+tier+(tier===187?' lab':' field')
 borrow.closest('label').hidden=!selected
 if(!selected){missing.push(name);return}
 const reuse=borrow.checked
 if(!reuse){eur+=i===3?tier:e;usd+=d}
 items.push({name,model,why,data,notes,links,cost:reuse?'Borrow / reuse':el.querySelector('b').textContent})
 })
 return {items,missing,total:[usd?'US$'+usd:'',eur?'€'+eur.toFixed(2):''].filter(Boolean).join(' + ')||'€0'}
}
function nodePreview(){
 const {items,missing,total}=nodeEstimate()
 $('#nodeResults').innerHTML='<h3>'+total+'</h3>'+items.map(x=>'<div><span>'+x.name+'</span><b>'+x.cost+'</b></div>').join('')+(items.length?'<h4>Planned measurements</h4><ul>'+items.map(x=>'<li>'+x.data+'</li>').join('')+'</ul>':'<p>No instruments selected. The frame cannot record on its own.</p>')+(missing.length?'<p class="tinyNode"><b>Not measured locally</b> · '+missing.join(', ')+'</p>':'')
}
function saveNodePlan(){
 const {items,missing,total}=nodeEstimate()
 save('ETERIS-equipment.txt',['ETERIS Node / One site / 21 Dec 2026','Indicative equipment subtotal '+total,'Files only. Source physical parts separately. Independent suppliers. Allow for printing, mounts, power, extra computer, cables, protection, shipping and taxes.',...items.map(x=>[x.name+' / '+x.model+' / '+x.cost,x.why,x.data,x.notes,...x.links.map(a=>a.join('  '))].join('\n')),'Excluded: '+(missing.join(', ')||'None')].join('\n\n'))
}
function radioET(){
 const key=location.hash.slice(1),active=key==='detections'?'library':key==='tune'?'radio':key
 return '<div class="subnav">'+[['radio','Stations'],['live','Stream player'],['library','Demo archive'],['wildlife','Species sounds'],['recorder','Your recorder']].map(([id,n])=>'<a href="#'+id+'" '+(active===id?'aria-current="page"':'')+'>'+n+'</a>').join('')+'</div>'
}
let stationFilter=''
function radio(){
 main.innerHTML=hero('Radio / Kaunas · Station demo','Listen to urban wildlife','Choose a station to explore its simulated detections. Play a matching species recording from the reference collection.')+radioET()+
 `<div class="stationRadio playerET"><section><div class="etBase">${sites.map(([n,x,y],k)=>'<button aria-label="0'+(k+1)+' '+n+'" class="kPin" style="'+coord(x,y)+'" onclick="selectRadio('+k+',true)">0'+(k+1)+'</button>').join('')}</div>
 <div class="pinGrid">${sites.map(([n],k)=>'<button class="pinChoice" onclick="selectRadio('+k+',true)">'+n+'</button>').join('')}</div>
 <small>Map © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> · No live feed</small><div id="radioContext"></div></section><section><article id="soundCard"></article><div id="radioEvents"></div></section></div><div id="radioOwner"></div>`
 selectRadio(site,false)
}
function selectRadio(j,play){
 site=j
 all('.stationRadio .kPin').forEach((el,k)=>pressed(el,j===k));all('.stationRadio .pinChoice').forEach((el,k)=>pressed(el,j===k))
 const rows=demoET().filter(r=>r.j===j)
 const nearest=rows.slice().sort((a,b)=>Math.abs(a.h-idx(hour))-Math.abs(b.h-idx(hour)))[0]
 $('#radioEvents').innerHTML='<small>Simulated events · '+sites[j][0]+' · 14 Sep 2026</small>'+rows.map(r=>'<button class="eventRow"><span>'+r.time.slice(0,5)+'</span><strong>'+r.name+'</strong><span>'+r.group+'</span></button>').join('')+'<a class="link" href="#library" onclick="stationFilter=\'ETR-0'+(j+1)+' · '+sites[j][0]+'\'">Station archive →</a>'
 const buttons=all('.eventRow')
 function select(r,start){
 hour=idx(r.h);demo=true;layers=r.k===2?[1,4]:[0,3]
 buttons.forEach((b,k)=>pressed(b,rows[k]===r))
 $('#radioContext').innerHTML='<p><b>'+sites[j][0]+' · '+clock(r.h)+'–'+clock((r.h+1)%24)+'</b><br>Simulated hourly readings · local time</p><div class="signalValues">'+channels.map(m=>'<div>'+labels[m]+'<strong>'+fmt(val(m,j,hour))+' '+units[m]+'</strong></div>').join('')+'</div>'+link('View this hour on the map','#day')
 $('#radioOwner').innerHTML=wRecordContact(r)
 soundET(r.k)
 $('#soundCard').insertAdjacentHTML('beforeend','<p class="tinyNode">Independent recording · not captured at this station.</p>')
 if(start)$('#soundPlay').click()
 }
 buttons.forEach((b,k)=>b.onclick=()=>select(rows[k],true))
 select(nearest,play)
}
function liveRadio(){
 main.innerHTML=hero('Radio / Stream player','Live listening','No ETERIS stations are broadcasting yet. Listen to a reference recording or open a public stream you have permission to use.')+radioET()+
 `<section class="guide"><h2>Connect a stream</h2><form id="streamForm"><label>Direct HTTPS audio URL<input type="url" required placeholder="https://…" id="streamURL"></label><button class="btn">Listen</button></form>
 <audio id="liveAudio" controls hidden preload="none"></audio><p id="liveState" role="status">Playback stays in this tab. The stream provider receives a request from your browser.</p>
 <p>Use a browser-compatible audio stream with permission. Avoid speech and sensitive wildlife locations.</p>${link('Play bird and insect recordings','#wildlife')}</section>`
 $('#streamForm').onsubmit=e=>{
 e.preventDefault()
 const audio=$('#liveAudio'),msg=$('#liveState')
 let url
 try{url=new URL($('#streamURL').value);if(url.protocol!=='https:'||url.username||url.password)throw Error()}catch{msg.textContent='Use a direct HTTPS audio link without credentials.';return}
 audio.hidden=false;msg.textContent='Connecting…'
 audio.onplaying=()=>msg.textContent='External stream · '+url.hostname
 audio.onerror=()=>msg.textContent='Unable to play this stream. Check the URL and audio format.'
 audio.src=url.href;audio.play().catch(()=>audio.onerror?.())
 }
}
