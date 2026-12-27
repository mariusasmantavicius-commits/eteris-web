const book=()=>link("Print fieldbook · A4","ETERIS-fieldbook.pdf","outline")
const options=(a,n)=>a.map((v,i)=>`<option value="${i}" ${i===n?'selected':''}>${v}</option>`).join('')
const cases=[
 ['Street redesign','Street manager','Review the planned change with the street manager. Check the change date, traffic counts, the comparison street and permissions.','Measure at the same microphone position in matched hours before and after the change. Include an unchanged reference street. Log weather, traffic and missing days.'],
 ['Microwave receiver check','RF specialist','For 2.4 GHz, verify the antenna, gain, bandwidth and instrument self-noise. Repeat the same measurement away from nearby electronics.','Document repeatability with a reference receiver. A repeatable RF feature warrants further study. No wildlife warning or transmitter change follows.'],
 ['Acoustic survey','Acoustic ecologist','Check whether traffic masks calls. Review equal recording periods with the same microphone and detection settings.','Compare detector recovery on matched audio samples with known calls added offline. Record weather and effort. Keep recordings private.'],
 ['Insect survey','Entomologist','Review field of view, camera settings, observation duration and any effect of the camera on insect behaviour.','Match nights, temperature, wind and sampling effort. Count repeated visits separately from identified individuals.'],
 ['Air pollution · PM2.5','Air quality specialist','Check the particle sensor against a reference monitor and inspect intake placement. Review humidity, traffic and wind.','Repeat a matched survey at both sites. Ask site managers to trial a no-idling period only after checking likely sources.']
]
let practiceSite=null,kind=0,fromPair=false
function caseFromPair(){kind=pair.includes(2)?1:pair.includes(5)?4:pair.includes(0)&&pair.includes(3)?2:pair.includes(4)?3:pair.includes(3)?2:0;fromPair=true;demo=true;layers=[...pair];location.hash='review'}
const decisions=['Inspect first','Request more evidence','Plan a supervised trial','Decline with reason']
function actions(){
 let globalReview=location.hash==='#actions';let source=globalReview?'Local planning exercise':fromPair?pair.map(i=>labels[i]).join(' × '):'Tabletop exercise'
 main.innerHTML=hero('Decision record / Simulation only','Who can act?','Choose who will check the finding and when to measure again. This practice record stays on your device.')+`
 <div class="filters actionFilters">${globalReview?'<label>Practice site<input id="actionCity" maxlength="70" placeholder="School courtyard"></label>':`<label>Proposed site<select id="actionSite">${options(sites.map(s=>s[0]),site)}</select></label>`}<label>Review<select id="what">${options(cases.map(s=>s[0]),kind)}</select></label><span class="pill">${source}</span></div>
 <div class="casegrid"><div class="box"><small>01 / Decision owner</small><h2>${cases[kind][1]}</h2><p>${cases[kind][2]}</p><h3>How to verify</h3><p>${cases[kind][3]}</p>${kind===0?`<div class="guide"><small>Separate example · only if approved</small><p>Compare the same street before and after the change. In the example, the reference street stays at 65 dB(A). Edit the two readings to try another outcome.</p><div class="inputs"><label>Before · dB(A)<input type="number" id="before" min="0" max="140" step="any" value="68"></label><label>After · dB(A)<input type="number" id="after" min="0" max="140" step="any" value="62"></label></div><strong id="delta" aria-live="polite"></strong><p>Next, compare bird call detections at both streets over equal listening time. Record weather and review a sample of recordings for missed calls. A quieter street alone cannot tell us whether birds benefited.</p></div>`:''}${link('Check the evidence','#research')}<button class="outline" style="margin-top:12px" onclick="planTopic=[0,2,1,3,4][kind];location.hash='network'">Plan this study<span aria-hidden="true" class="et-mark go"></span></button></div>
 <form id="record" class="box"><small>02 / Host response</small><h2>Record a decision</h2>
 <label>Next step<select id="decision">${options(decisions,0)}</select></label>
 <label>Reason or evidence needed<textarea required maxlength="600" id="reason" placeholder="What needs to be checked first?"></textarea></label>
 <label>Follow-up date<input type="date" id="due" required></label>
 <button class="btn">Save on this device<span aria-hidden="true" class="et-mark get"></span></button><p id="saved" role="status">No names or sensitive details. Saved records stay in this browser.</p></form></div>
 <div class="section"><h2>Local review log</h2><div id="log"></div></div>`
 if(globalReview){$('#actionCity').value=practiceSite??[planSpot,chapterCity].filter(Boolean).join(', ');$('#actionCity').oninput=e=>practiceSite=e.target.value}else $('#actionSite').onchange=e=>{site=+e.target.value;fromPair=false;actions()}
 $('#what').onchange=e=>{kind=+e.target.value;fromPair=false;actions()}
 if(kind===0){$('#before').oninput=$('#after').oninput=delta;delta()}
 $('#record').onsubmit=e=>{
 e.preventDefault();let why=$('#reason').value.trim()
 if(!why){$('#saved').textContent='Enter a reason.';return}
 let r={status:'Simulation only',source,site:globalReview?($('#actionCity').value.trim()||'School courtyard'):sites[site][0],topic:cases[kind][0],owner:cases[kind][1],decision:decisions[$('#decision').value],reason:why,review:$('#due').value,verify:cases[kind][3],created:new Date().toISOString()}
 if(kind===0&&$('#decision').value==='2'){if(!delta()){ $('#saved').textContent='Check the example readings.';return }r.exampleOnly=[$('#before').value+' dB(A)',$('#after').value+' dB(A)',$('#delta').textContent,'No biological finding']}
 records.unshift(r);$('#saved').textContent=persist()?'Saved below. No message was sent.':'Session only. Download your record below.'
 $('#reason').value='';showLog()
 };showLog()
}
function delta(){
 let a=$('#before').valueAsNumber,b=$('#after').valueAsNumber,q=$('#delta'),ok=a>=0&&b>=0&&a<=140&&b<=140&&Number.isFinite(a+b)
 q.textContent=!ok?'Enter two readings between 0 and 140 dB(A).':a===b?'No change':Math.abs(b-a).toFixed(1)+' dB '+(a>b?'lower':'higher')+' after the change. Decibels are logarithmic: 3 dB is about half the sound energy.'
 return ok
}
let records=[]
try{let l=JSON.parse(localStorage.getItem('eteris-reviews')||'[]');if(Array.isArray(l))records=l.filter(r=>r&&typeof r==='object')}catch{}
function persist(){try{localStorage.setItem('eteris-reviews',JSON.stringify(records));return true}catch{return false}}
function showLog(){
 let log=$('#log');log.textContent=records.length?'':'No practice decisions saved yet.'
 records.forEach((r,j)=>{
 let d=document.createElement('details');d.innerHTML='<summary></summary><p></p><p></p><button class="outline">Download record<span aria-hidden="true" class="et-mark get"></span></button> <button>Remove</button>'
 d.firstChild.textContent=[r.site,r.topic,r.decision].join(' · ')
 d.children[1].textContent=r.reason
 d.children[2].textContent='Review by '+r.review+' · '+r.owner+' · Simulation'
 d.children[3].onclick=()=>save('ETERIS-review.json',JSON.stringify(r,null,2))
 d.children[4].onclick=()=>{if(confirm('Remove this practice record from this browser?')){records.splice(j,1);persist();showLog()}}
 log.append(d)
 })
}
function pilot(){
 main.innerHTML=hero('Kaunas / Proposed pilot','From a signal to a decision','Could a street change make bird calls easier to detect, and how would we know?')+trialET()+`
 <div class="feature"><div class="pad"><small>Separate proposal / Žaliakalnis</small><h2>Could height matter?</h2><p>For a separate vertical survey, study an elevated position near the Resurrection Basilica and a fixed point at ground level. Check access, antenna clearance, nearby transmitters and a safe service route. Santaka is a separate setting.</p><p>Concept section only. The site has not been surveyed or approved.</p><button class="btn" onclick="site=2;demo=true;layers=[0,3];hour=11;location.hash='local'">Try the Žaliakalnis station<span aria-hidden="true" class="et-mark go"></span></button></div><img class="product" src="section.png" alt="Proposed elevated and street positions on a conceptual building section"></div>
 <div class="section"><h2>Who keeps it running?</h2><p>Our working hypothesis is that nobody owns the handover from a graph to a building decision. Test it with a site manager before installing a sensor. All roles below are proposed.</p></div>
 <div class="grid">${box('01 / Site host','Approve the location','A facilities manager checks permissions, electricity, connectivity, reversible fixing and access. A qualified installer handles work at height.')+box('02 / Technical steward','Keep readings comparable','A university lab or radio club checks calibration, time sync and receiver settings. Review missing data daily and check mounts after severe weather.')+box('03 / Data coordinator','Publish with context','A university team would run ingestion, flag stale stations, manage permissions and publish aggregates. Agree who covers hosting, maintenance and replacement before deployment.')+box('04 / Ecology reviewer','Challenge the explanation','An ornithologist or entomologist chooses a study period and comparison site. Ask the Lithuanian Ornithological Society about field methods.',link('Potential contact · LOD','https://birdlife.lt/'))+box('05 / Decision owner','Test a safe change','The host can decline, request evidence or arrange a supervised trial of a street change. Route municipal equipment to its operator. RF anomalies go to technical review.',link('Practice the decision','#review'))+box('06 / Local participants','Follow the result','Schools and makers can host a workshop and test a printed mount. Visitors can listen without submitting data. Share the review outcome with the host and repeat the measurements.',link('Plan a workshop','#network'))}</div>
 <div class="guide"><small>Exhibit / Three minutes</small><h2>Try it with a visitor</h2><p>Choose a station in Radio. Play a reference call and compare the simulated conditions on the map. Ask the host for a decision. Show how a second observation could change it.</p><div class="row wrap">${book()} ${link('Start the radio','#tune','btn')} ${link('Offline project','ETERIS-offline.zip','outline')}</div></div>
 <div class="section"><h2>Test the design without coaching</h2><p>Use page six of the fieldbook with consenting visitors before the guided demonstration. Check whether they distinguish a missing signal from zero, identify a responsible person and avoid a false ecological conclusion. No participant results have been collected.</p></div>`
}

function radioKit(){return '<div class="section"><h2>Make a listening console</h2><p>Print one 180 × 110 mm panel and three dials. Use paper fasteners for card or M3 hardware for the 3D version. Bench model only. The files include the mesh check and assembly notes.</p><div class="row wrap">'+link('Radio files','ETERIS-radio.zip','outline')+book()+link('Open radio','#tune','btn')+'</div></div>'}
