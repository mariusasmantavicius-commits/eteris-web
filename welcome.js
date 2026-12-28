// ETERIS · local study builder. No account or external submission.
const paths=[
 ['Residents & schools','Find a place','Ask a local site manager to walk the site with you. No sensor is needed to start.','Could we walk the site together and choose a nearby comparison point?'],
 ['Makers & radio clubs','Host a sensor','Fit an existing instrument, check its readings and name someone who will maintain it.','Could we test two measurement points together and agree who checks power, time and calibration?'],
 ['Researchers','Check the evidence','Choose an ecological indicator and check how weather or noise affects detection.','Could you review the study design, detection errors and the evidence we would need before interpreting a change?'],
 ['Site managers & cities','Test a change','Check who uses the space, protect safety and access, and agree on a follow-up date.','Could we agree on a reversible trial, safety checks and the conditions for keeping or undoing it?']
]
const topics=[
 ['Street redesign','What changed in sound and bird calls after a street was redesigned?','Find the team that manages the street and ask when the change takes effect. Choose a similar street that stays the same.','Use identical microphones at both streets for matched hours before and after the change date. Compare sound levels, valid listening minutes and reviewed call detections. Record weather and missing days.','Share the result with the street manager and ask whether to keep, adjust or reverse the change. A difference between the streets does not prove the redesign caused it.'],
 ['Sound and bird calls','Could background noise make bird calls harder to detect?','Choose a noisy spot and a quieter reference. Obtain recording permission and avoid private conversations.','Use identical microphones and gain. Compare sound levels, valid listening minutes and reviewed call detections. Check a sample for missed calls.','Ask the operator about rescheduling a discretionary noise source. Repeat the survey. More detections can mean calls were easier to hear.'],
 ['Microwave signals','Is the 2.4 GHz signal repeatable?','Find a radio club or lab. Agree on a 2.4 GHz measurement window, antenna, receiver settings and a reference location.','Repeat identical scans. Check receiver self-noise and local electronics. Record bandwidth and gain. Keep wildlife observations separate.','Ask a specialist to reproduce the pattern. A signal alone provides no basis for a wildlife warning or transmitter changes.'],
 ['Insect events','Which insects are detected after dusk, and how does weather change that?','Ask an entomologist to define a visit and choose two comparable sites.','Use the same camera view and observation duration. Log weather and temperature. Repeated visits may involve the same individual.','Ask a specialist to review differences in detection. Repeat across several weeks before reading a pattern.'],
 ['Air pollution · PM2.5','When do fine particle levels rise?','Choose a roadside location and a reference away from traffic. Check both instruments side by side first.','Log particle concentrations, wind, humidity and traffic at matched times. Keep bird or insect observations separate.','Check likely sources with an air quality specialist. If appropriate, trial a no-idling period and repeat the survey.']
]
let planRole=0,planTopic=1,planSpot='',exampleView=1
// Home shows two signals first. The rest open on request.
const homeFirst=[0,3],homeExtra=[1,2,5,4]
let homeMore=false
let homeClock=null,firstVisit=true,planReference='',planWindow=''
const homeLabels=['Noise','Light','Radio · 2.4 GHz','Bird calls','Insect events','Particles · PM2.5']
const homeUnits=['dB(A)','lx','dBFS','calls/h','events/h','µg/m³']
function stopHome(){
 clearInterval(homeClock);homeClock=null
 if($("#runHome"))$("#runHome").textContent=matchMedia("(prefers-reduced-motion: reduce)").matches?"Next hour":"Play day"
}
function homeDay(){
 stopHome();demo=true
 if(firstVisit){hour=idx(7);firstVisit=false}
 const m=layers.find(k=>channels.includes(k))??0
 layers=[m,layers.find(k=>k===3||k===4)??(m===1?4:3)]
}
function welcome(){
 homeDay()
 main.innerHTML=`<section class="opening">
 <div class="aboutCity"><small>ETERIS &nbsp; / &nbsp; Open Urban Ecological Observatory</small>
 <h1>What can you hear in a city?</h1>
 <p>ETERIS is an open observatory where anyone can explore bird recordings worldwide and compare wildlife activity with noise and air quality.</p>
 <p class="homeTrust">Student prototype · Kaunas is our pilot city. No ETERIS station is live there yet. <a lang="lt" href="#lt">Lietuviškai</a></p>
 <div class="startHere">${link('Listen in Radio','#radio','btn')}${link('Open Atlas','#map')}</div>
 <p class="homeTrust"><b>No account needed.</b> <a href="#network">Plan a study</a> or try the <a href="#account">station owner demo</a>.</p>
 </div>
 <section class="daySheet" aria-label="Interactive example of one day in Kaunas">
 <div class="exampleET">Example data · Simulated</div><div class="dayTop"><h2>One day in Kaunas</h2></div>
 <div class="daySelect"><select aria-label="Example location" id="homeSite">${options(sites.map(s=>s[0]),site)}</select><button id="runHome">Play day</button><output id="homeTime" for="homeHour"></output></div>
 <p id="hourFinding"></p>
 <div id="homeSky"></div><div class="dayReadings" id="homeLines"></div>
 <div class="homeAxis"><input type="range" min="0" max="23" aria-label="Local time in Kaunas" id="homeHour"><div><span>00</span><span>06</span><span>12</span><span>18</span><span>23</span></div></div>
 <p class="homeHint">Drag to change the hour. A thicker line means a higher value.</p>
 <button type="button" class="inputLink homeMoreBtn" id="homeMoreBtn" aria-expanded="false" aria-controls="homeLines"></button>
 <details class="unitsHelp"><summary>What do these numbers mean?</summary>
 <p>The strip estimates daylight and civil twilight for an example date. It does not measure local brightness. Noise is sound level in decibels. Illuminance in lux includes daylight. The radio row shows the relative strength of a 2.4 GHz signal at a receiver. PM2.5 measures fine particles in the air.</p>
 <p>Bird calls and insect events are detections per recorded hour. One animal can be detected more than once. A gap means no reading. Compare changes along a row, since each row has its own scale.</p></details>
 <div class="dayBottom">${link('Explore this day','#day')}${link('Station sounds','#radio')}</div>
 </section></section>
 ${homeStart()}
 <details class="scope"><summary>What is urban airspace?</summary><p>It is the space between buildings, around trees and above rooftops. Sound travels through the air. Light and radio waves cross this space. Fine particles drift in it, and birds and insects move through it.</p><p>A sensor samples one position. A call or a camera detection tells us something was detected nearby. It cannot map a flight path or count individual animals.</p></details>
 <details class="scope"><summary>Where do the readings come from?</summary><p>The atlas combines public station reports, modelled weather and air quality, and satellite images. Each source covers different places and times. The Kaunas day above is simulated. Radio plays available station recordings. City demos use reference clips.</p><div class="row wrap">${link('Check a station','#station')}${link('Sources and limits','#research')}</div></details>`
 $('#homeMoreBtn').onclick=()=>{homeMore=!homeMore;homeShowMore()}
 $('#homeSite').onchange=e=>{site=+e.target.value;drawHome()}
 $('#homeHour').oninput=e=>{stopHome();homeMoment(+e.target.value)}
 $('#runHome').onclick=()=>{
 if(homeClock)return stopHome()
 $('#runHome').textContent='Pause'
 homeMoment(0)
 homeClock=setInterval(()=>{let next=idx(hour)+1;homeMoment(next);if(next===23)stopHome()},850)
 }
 drawHome()
}
function drawHome(){
 $('#homeSky').innerHTML=demoSky(site)
 $('#homeLines').innerHTML=[...homeFirst,...homeExtra].map(k=>{
 const lo=[30,0,-100,0,0,0][k],hi=[80,50,-40,30,30,40][k]
 return `<div class="homeReading ${k===3||k===4?'animal':''} ${homeExtra.includes(k)?'homeExtra':''}"><span>${homeLabels[k]}</span><div class="ribbon" data-channel="${k}">${Array.from({length:24},(_,i)=>{
 const v=val(k,site,idx(i))
 return `<b title="${clock(i)} · ${v===null?'No reading':v+' '+(v===1&&k===4?'event/h':v===1&&k===3?'call/h':homeUnits[k])}" style="height:${v===null?0:5+90*lineWidth(v,lo,hi)}%"></b>`
 }).join('')}</div><output id="instant${k}"></output></div>`
 }).join('')
 all('.ribbon').forEach(el=>el.onclick=e=>{
 stopHome()
 const r=el.getBoundingClientRect()
 homeMoment(Math.max(0,Math.min(23,Math.floor((e.clientX-r.left)*24/r.width))))
 })
 homeShowMore()
 homeMoment(idx(hour))
}
function homeShowMore(){
 all('.homeExtra').forEach(el=>{el.hidden=!homeMore})
 const b=$('#homeMoreBtn')
 b.textContent=homeMore?'Show fewer signals':'Show light, radio, air dust and insects'
 b.setAttribute('aria-expanded',String(homeMore))
}
function homeMoment(h){
 markSun('#homeSky',h)
 hour=idx(h)
 $('#homeTime').textContent=clock(h)
 const calls=val(3,site,hour), noise=val(0,site,hour)
 const diff=calls-val(3,site,idx(Math.max(0,h-1)))
 const quiet=noise-val(0,site,idx(Math.max(0,h-1)))
 const sound=quiet===0?'Same noise level':Math.abs(quiet)+' dB '+(quiet>0?'louder':'quieter')
 const birds=diff===0?'same number of bird calls':Math.abs(diff)+(diff>0?' more':' fewer')+' bird call'+(Math.abs(diff)===1?'':'s')
 $('#hourFinding').innerHTML=h===0?'<b>Midnight in Kaunas.</b><small>Move forward an hour to compare.</small>':'<b>'+sound+', '+birds+'.</b><small>Compared with '+clock(h-1)+'. One does not prove the other.</small>'
 $('#homeHour').value=h
 $('#homeHour').setAttribute('aria-valuetext',clock(h))
 $('#homeLines').style.setProperty('--pos',(h+.5)/24*100+'%')
 for(const k of measuresAll){
 const v=val(k,site,hour)
 $('#instant'+k).textContent=v===null?'No data':v+' '+(v===1&&k===4?'event/h':v===1&&k===3?'call/h':homeUnits[k])
 }
}

function courtyard(){
 main.innerHTML=hero('Example · Simulated data','Test a change','Compare a school courtyard with a nearby reference site. Choose one change and review the result.')+`<div class="casegrid"><section class="sample trial">
 <div class="switch4">${['Noise','Street','Microwaves','Air'].map((n,j)=>'<button onclick="studyExample='+j+';showTrial(1)">'+n+'</button>').join('')}</div><h2 id="exampleTitle"></h2>
 <div class="trialTabs"><button onclick="showTrial(0)">Before</button><button onclick="showTrial(1)">After</button></div>
 <div id="trialData" aria-live="polite"></div>
 <button class="btn" onclick="fromPair=false;practiceSite='School courtyard';kind=[2,0,1,4][studyExample];location.hash='actions'">Review this example<span aria-hidden="true" class="et-mark go"></span></button></section><div class="box"><h2>What would you check next?</h2><p>Repeat the measurements at both sites. Ask a researcher to review animal activity separately before claiming an ecological benefit.</p>${link('Plan a study','#network','btn')}</div></div>`
 showTrial(exampleView)
}
let studyExample=1
const trials=[
 ['Move deliveries away from the courtyard?',68,57,51,'dB(A)',30,80,'Deliveries at 07:00.','Deliveries moved to another entrance.','Lower noise may make calls easier to detect. Check the other entrance too before keeping this change.'],
 ['Would a lower speed limit change street noise?',66,62,65,'dB(A)',30,80,'Speed limit 50 km/h.','Speed limit 30 km/h.','Compare matching hours and traffic counts. Review bird calls only after the noise change is checked. A quieter street alone cannot show a wildlife benefit.'],
 ['Is the station picking up its own Wi-Fi?',-52,-71,-73,'dBFS',-100,-40,'2.4 GHz receiver with station Wi-Fi on.','Same receiver with station Wi-Fi off.','Repeat with fixed gain and bandwidth. This may be interference from the station itself. No harm to wildlife can be inferred.'],
 ['Would a no-idling trial change PM2.5?',26,17,14,'µg/m³',0,40,'Engines running at school pickup.','No-idling trial during pickup.','Check wind, humidity and nearby traffic across several days. One drop cannot establish the cause.']
]
function showTrial(i){
 exampleView=i
 const [title,a,b,ref,u,min,max,before,after,meaning]=trials[studyExample]
 $('#exampleTitle').textContent=title
 all('.switch4 button').forEach((el,j)=>el.setAttribute('aria-pressed',String(studyExample===j)))
 all('.trialTabs button').forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)))
 $('#trialData').innerHTML=`<p>${i?after:before}</p>`+[studyExample===1?'Study street':'Study site','Reference (unchanged)'].map((s,j)=>{
 let n=j?ref:i?b:a
 return `<div class="reading"><div class="row"><span>${s}</span><b>${n} ${u}</b></div>${levelLine(n,min,max,j)}</div>`
 }).join('')+`<small>Example · Before ${a} → After ${b} ${u} · Scale ${min} to ${max} ${u}</small><p class="verdict">${i?meaning:'Select After to compare the same time at both sites.'}</p>`
}
let airOrigin=null
let rigA='',rigB='',rigContext='',rigKey=''
function network(){
 const key=JSON.stringify([chapterCity,planSpot,planReference])
 if(key!==rigKey)rigA=rigB=rigContext=''
 if(roleChoice!==null){planRole=roleChoice;roleChoice=null}
 main.innerHTML=hero('Contribute / Any city','Plan a study','No account needed. Download your plan, share it with a site host and agree who will check the records. Nothing is submitted.')+
 `<p class="noticeET">Share a proposal via <a href="https://github.com/mariusasmantavicius-commits/eteris-web/issues/new">GitHub (public)</a>. Omit private details. Check public data first. Only add equipment for a confirmed gap. <a href="#lt" lang="lt">Pamoka ir tyrimo planas</a> · <a href="#guide">Privacy</a></p><div class="row wrap strip">${link('Reuse a station' ,'#station')}${link('Choose equipment','#build')}${link('Connect BirdNET-Go','#recorder')}</div><div class="casegrid planner"><section class="box"><small>01 / Your part</small>
 <label>Your role<select id="yourRole">${options(paths.map(x=>x[0]),planRole)}</select></label>
 <label>What do you want to study?<select id="topic">${options(topics.map(x=>x[0]),planTopic)}</select></label>
 <label>City or district (optional)<input id="planCity" maxlength="70" placeholder="Your area"></label>
 <label>Study site or coordinates<input id="spot" maxlength="70" placeholder="School courtyard, park or street"></label>
 <details id="moreSites"><summary>Comparison site and timing</summary><label>Reference site<input id="refSite" maxlength="100" placeholder="A similar spot with no planned change"></label><label>When to measure<input id="measureWhen" maxlength="120" placeholder="Same hours at both sites"></label></details>
 <div class="rig"><small>Sensor position · optional</small><p>Measure from local ground to each sensor, including the building height. Leave unknown heights blank.</p>
 <div class="risePair"><label>Site A · metres<input type="number" step="any" min="0" id="aHeight" placeholder="Study site"></label><label>Site B · metres<input type="number" step="any" min="0" id="bHeight" placeholder="Reference"></label></div>
 <div id="riseView" aria-hidden="true"></div><p id="heightNote" role="status"></p>
 <label>Conditions to record<input id="rigContext" maxlength="160" placeholder="Wind, rain, temperature, nearby walls"></label></div>
 <p id="firstTask"></p><small>No account needed · download before closing</small>
 </section><section id="paper" class="guide"><small>02 / Your field plan</small><div id="previewPlan"></div>
 <div class="row wrap"><button class="btn" id="downloadPlan">Download plan<span aria-hidden="true" class="et-mark get"></span></button><button class="outline" onclick="window.print()">Print</button></div><p id="planStatus" role="status"></p></section></div>
 <div class="row wrap strip"><p>Already running BirdNET-Go?</p><a class="outline" href="#recorder">Connect a wildlife station</a></div>
 <details><summary>Invite a local partner</summary><blockquote id="askHost"></blockquote><button class="outline" id="copyHost">Copy invitation</button> <span id="copyState" role="status"></span></details>
 <div class="row wrap strip">${link('Find a Fab Lab','https://www.fablabs.io/labs')}${link('Record a practice decision','#actions')}${link('Field record template','field-record.example.csv')}</div>`
 $('#planCity').value=chapterCity;$('#spot').value=planSpot;$('#refSite').value=planReference;$('#measureWhen').value=planWindow;$('#moreSites').open=!!(planReference||planWindow)
 $('#aHeight').value=rigA;$('#bHeight').value=rigB;$('#rigContext').value=rigContext
 let draft=''
 function redraw(){
 planRole=+$('#yourRole').value;planTopic=+$('#topic').value;chapterCity=$('#planCity').value;planSpot=$('#spot').value;planReference=$('#refSite').value;planWindow=$('#measureWhen').value
 rigKey=JSON.stringify([chapterCity,planSpot,planReference])
 rigA=$('#aHeight').value;rigB=$('#bHeight').value;rigContext=$('#rigContext').value
 let bad=['#aHeight','#bHeight'].some(id=>!$(id).validity.valid)
 $('#downloadPlan').disabled=bad
 const heights=[rigA,rigB].map(x=>x===''||+x<0?null:+x),max=Math.max(1,...heights)
 const positions=heights.map((v,j)=>'AB'[j]+' · '+(v===null?T('unknown','nežinoma'):v+' m')).join(' / ')
 $('#riseView').innerHTML=heights.map((v,j)=>'<div><span style="bottom:'+(v===null?0:70*v/max)+'%">'+ 'AB'[j]+' '+(v===null?'?':v+' m')+'</span></div>').join('')
 const note=bad?'Use zero or a positive height.':heights.includes(null)?'Sensor height is unknown. Do not infer flight altitude.':+rigA===+rigB?'Heights match. Check instrument settings, exposure and weather too.':'Different heights may explain part of the difference. For a vertical study, measure at the same location and time with matched instruments.'
 $('#heightNote').textContent=note
 const setup=T('Sensor height above ground: ','Jutiklio aukštis virš žemės: ')+positions+'\n'+note+'\n'+T('Conditions: ','Sąlygos: ')+(rigContext||T('Log weather, obstacles and valid observation time.','Užrašyk orus, kliūtis ir tinkamą stebėjimo laiką.'))
 practiceSite=null;kind=[0,2,1,3,4][planTopic]
 let [role,title,task,invite]=paths[planRole], [topic,q,first,measure,review]=topics[planTopic]
 if(airOrigin && (airOrigin.key!==JSON.stringify([chapterCity,planSpot,planReference,planWindow])||airOrigin.topic!==planTopic))airOrigin=null
 if(airOrigin){
 q=airOrigin.question
 measure=airOrigin.hint+' '+measure
 if(airOrigin.id===4)measure+=' Log both bird calls and insect visits alongside noise and weather for the same observation periods.'
 if(airOrigin.id===3)measure+=' Measure sound levels alongside PM2.5 for each interval.'
 }
 const quality=[
 'Log the change date, traffic counts if available and valid recording minutes. Keep microphone height and gain fixed. Review samples for missed calls before and after the change.',
 'Log valid recording minutes and detector settings. Review both quiet and noisy samples for missed calls. Keep speech private.',
 'Check antenna orientation, receiver gain, scan bandwidth and interference from the station itself. Report dBFS only as receiver level.',
 'Define one event and the repeat interval. Log valid camera minutes. Keep framing and sensitivity fixed and review false detections.',
 'Run sensors side by side before deployment. Log humidity, wind and drift. Use regional PM2.5 only as context.'
 ][planTopic]
 measure+=' '+quality
 let place=[planSpot.trim(),chapterCity.trim()].filter(Boolean).join(', ')||'Local site'
 $('#firstTask').textContent=task
 $('#previewPlan').innerHTML='<h2></h2><p class="location"></p>'+[first,measure,review].map((p,i)=>'<h3>'+['Agree on the site','Measure together','Decide and repeat'][i]+'</h3><p>'+p+'</p>').join('')
 $('#previewPlan h2').textContent=q;$('.location').textContent=[place+' · '+role,planReference&&'Reference site · '+planReference,planWindow&&'Timing · '+planWindow,setup].filter(Boolean).join('\n')
 let msg='I’d like to start a small study '+(place==='Local site'?'nearby':planSpot.trim()?'at '+place:'in '+place)+'. Our question is “'+q+'” '+invite
 $('#askHost').textContent=msg;$('#copyState').textContent='';$('#planStatus').textContent=''
 draft=[T('ETERIS, LOCAL STUDY DRAFT','ETERIS, TYRIMO PLANO JUODRAŠTIS'),place,q,role,task,'1. '+first,'2. '+measure,'3. '+review,T('Host: ____   Technical steward: ____   Reviewer: ____','Vietos šeimininkas: ____   Įrangos prižiūrėtojas: ____   Duomenų tikrintojas: ____'),T('Study site: ','Tyrimo vieta: ')+(place==='Local site'?'____':place),T('Reference: ','Palyginimo vieta: ')+(planReference||'____'),T('Time and time zone: ','Laikas ir laiko juosta: ')+(planWindow||'____'),setup,T('Instrument, exposure, settings: ____   Gaps: ____','Prietaisas, padėtis, nustatymai: ____   Trūksta duomenų: ____'),T('Approval: ____   Follow-up date: ____   Outcome and limits: ____','Leidimas: ____   Kito patikrinimo data: ____   Rezultatas ir ribos: ____'),T('Invitation','Kvietimas'),msg].join('\n\n')
 }
 all('.planner input,.planner select').forEach(el=>el.oninput=redraw);redraw()
 $('#downloadPlan').onclick=()=>{save('ETERIS-study.txt',draft);$('#planStatus').textContent='Download requested. No information was submitted.'}
 $('#copyHost').onclick=async()=>{try{await navigator.clipboard.writeText($('#askHost').textContent);$('#copyState').textContent='Copied.'}catch{$('#copyState').textContent='Select the invitation above to copy it.'}}
}
function homeStart(){
 const t=[
 ['Just curious','Listen in Radio','Hear a call and find other stations that detected the same species.','Listen in Radio','#radio'],
 ['Class or club','Plan a study','Choose a question and check which data already exist.','Plan a study','#network'],
 ['City team','Test a change','Compare a street before and after a change, and decide whether to keep it.','Test a change','#trial'],
 ['Researcher','Research','Check sources, uncertainty and reuse limits before exporting records.','Research','#research'],
 ['Station owner','Coverage examples','Check whether an existing station can answer your question before planning a build.','Coverage examples','#coverage']
 ]
 return `<section class="startTiles" aria-labelledby="startH"><h2 id="startH">Where to start</h2><div class="tileRow">${t.map(([who,h,p,a,href])=>'<a class="startTile" href="'+href+'"><small>'+who+'</small><strong>'+h+'</strong><span>'+p+'</span><em><i class="et-mark go" aria-hidden="true"></i></em></a>').join('')}</div></section>`
}
