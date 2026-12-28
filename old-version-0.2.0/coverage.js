// ETERIS · coverage check prototype. Simulated scenarios only. No network request, no account.
// The catalogue entries below are labelled examples. They are not verified station inventories.
const covResults={
 covered:['✓','Covered','Open the comparison or connect an authorised existing feed. No equipment list.'],
 context:['≈','Context only','Explain the mismatch, keep the layer as context and look for a better match.'],
 unverified:['?','Unverified','Show the last check. Retry or ask the provider.'],
 gap:['✕','Confirmed gap','Name the missing observation. Check existing, shared or repairable equipment before any module.']
}
const covWeather={
 name:'Wind & temperature',result:'context',
 why:'Regional weather comes from a model point several kilometres away. It can show a windy day but not the wind in a courtyard.',
 next:'Keep it as context. A local wind reading would be a better match.',
 ev:{Provider:'Open-Meteo (regional model)',Type:'Modelled',Footprint:'One grid point near Kaunas',Observed:'Hourly model time steps',Retrieved:'Shown separately from the observed time',['Time zone']:'Europe/Vilnius, UTC+3 in September',Interval:'Hourly',Unit:'°C · km/h',Gaps:'None expected for a model',Uncertainty:'Does not describe a street or courtyard',['Reuse terms']:'Provider terms apply. Check them before reuse.'}
}
const covCases=[
 {
 tab:'Complete data',place:'Santaka, Kaunas',
 goal:'Do bird calls drop when the street gets louder at dawn?',
 where:'Santaka · 3 simulated stations in Kaunas',when:'05:00–09:00 local · 14 Sep 2026',
 needs:[['Variables','Sound level and bird call detections, with wind as context'],['Place','One street point, not a whole district'],['Interval','Hourly or finer, the same hours for both layers'],['Quality','A reviewed sample of detections']],
 verdict:{tone:'covered',head:'Covered. You can start the comparison.',usable:'Sound level and bird calls at Santaka.',unknown:'Wind in the courtyard, and whether the detections match what a reviewer hears.',buy:'No. You do not need equipment.'},
 layers:[
 {name:'Noise',result:'covered',why:'A simulated station at Santaka reports hourly sound level for the whole window.',next:'Open the comparison. No equipment list.',
 ev:{Provider:'ETERIS demo station 01 (simulated)',Type:'Simulated',Footprint:'One point at Santaka',Observed:'05:00–09:00 local, 14 Sep 2026',Retrieved:'Stored with the demo, not live',['Time zone']:'Europe/Vilnius, UTC+3',Interval:'Hourly',Unit:'dB(A)',Gaps:'None in this window',Uncertainty:'Example values. A real microphone needs calibration.',['Reuse terms']:'Part of the open prototype'}},
 {name:'Bird calls',result:'covered',why:'Simulated detections for the same station and hours. Counts are calls per recorded hour, not animals.',next:'Open the comparison. Review a sample of detections before you read a change.',
 ev:{Provider:'ETERIS demo station 01 (simulated)',Type:'Simulated',Footprint:'One point at Santaka',Observed:'05:00–09:00 local, 14 Sep 2026',Retrieved:'Stored with the demo, not live',['Time zone']:'Europe/Vilnius, UTC+3',Interval:'Hourly',Unit:'calls per recorded hour',Gaps:'None in this window',Uncertainty:'One animal can be counted more than once. Noise can hide calls.',['Reuse terms']:'Part of the open prototype'}},
 covWeather],
 plan:null
 },
 {
 tab:'Temporary outage',place:'Centras, Kaunas',
 goal:'Do bird calls drop when the street gets louder at dawn?',
 where:'Centras · simulated outage in Kaunas',when:'05:00–09:00 local · 14 Sep 2026',
 needs:[['Variables','Sound level and bird call detections, with wind as context'],['Place','One street point, not a whole district'],['Interval','Hourly or finer, the same hours for both layers'],['Quality','Readings no older than 24 hours in the current view']],
 verdict:{tone:'unverified',head:'Check first. Do not buy anything yet.',usable:'Bird calls, and older noise readings as history.',unknown:'Noise during this window, because the sound sensor has gone quiet.',buy:'Not yet. The sensor may only be offline.'},
 layers:[
 {name:'Noise',result:'unverified',why:'The Centras sound sensor last reported 31 hours ago. That is older than the 24-hour limit for a current view.',next:'Retry the feed. Then ask the operator whether the sensor is offline. Keep the older readings as history.',
 ev:{Provider:'ETERIS demo station 02 (simulated outage)',Type:'Simulated',Footprint:'One point at Centras',Observed:'Last report 12 Sep 2026, 22:00 local',Retrieved:'Checked 14 Sep 2026, 05:00 local',['Time zone']:'Europe/Vilnius, UTC+3',Interval:'Hourly when online',Unit:'dB(A)',Gaps:'Missing since 12 Sep 22:00. Missing is not zero.',Uncertainty:'Cause unknown: power, network or sensor',['Reuse terms']:'Part of the open prototype'}},
 {name:'Bird calls',result:'covered',why:'Detections from the same station continue for the whole window.',next:'Keep them. Wait for the noise check before you compare.',
 ev:{Provider:'ETERIS demo station 02 (simulated)',Type:'Simulated',Footprint:'One point at Centras',Observed:'05:00–09:00 local, 14 Sep 2026',Retrieved:'Stored with the demo, not live',['Time zone']:'Europe/Vilnius, UTC+3',Interval:'Hourly',Unit:'calls per recorded hour',Gaps:'None in this window',Uncertainty:'One animal can be counted more than once. Noise can hide calls.',['Reuse terms']:'Part of the open prototype'}},
 covWeather],
 plan:null
 },
 {
 tab:'Confirmed gap',place:'Žaliakalnis, Kaunas',
 goal:'Can our class compare bird calls in the schoolyard with a nearby park?',
 where:'A schoolyard and a park in Žaliakalnis · example sites',when:'One term · mornings, 06:00–09:00 local',
 needs:[['Variables','Bird call detections at both places, with sound level and weather as context'],['Place','The schoolyard and one park point'],['Interval','Per recorded hour, with the same hours at both places'],['Quality','Same microphone settings, valid listening time logged, a reviewed sample of detections']],
 verdict:{tone:'gap',head:'One confirmed gap. Check what exists before you buy.',usable:'Weather and a city noise map, as context only.',unknown:'Bird calls in the schoolyard, and the sound level there.',buy:'Maybe one module, and only after the steps below.'},
 layers:[
 {name:'Bird calls',result:'gap',why:'The check found no recording source for this schoolyard, and the example operators confirmed there is none. A missing catalogue entry alone would not prove this.',next:'Look for existing, shared or repairable equipment first. Then use the short list below.',
 ev:{Provider:'None found in the example catalogue',Type:'Not available',Footprint:'The schoolyard and the park point',Observed:'No observations',Retrieved:'Catalogue and operators checked in the example',['Time zone']:'Europe/Vilnius, UTC+3 in September',Interval:'Not applicable',Unit:'calls per recorded hour',Gaps:'Whole window missing. Missing is not zero.',Uncertainty:'Absence in a catalogue is not proof of absence in the world. Confirm locally.',['Reuse terms']:'Not applicable'}},
 {name:'Noise',result:'context',why:'The city noise map is modelled for the night period. It does not give daytime sound at a schoolyard.',next:'Keep it as context. A sound level reading at the schoolyard would match better.',
 ev:{Provider:'Kaunas city night-noise map, 2023',Type:'Modelled',Footprint:'City-wide map, modelled values at map points',Observed:'Modelled night period, not measured at the schoolyard',Retrieved:'Shown separately from the observed time',['Time zone']:'Not applicable to a model',Interval:'Not time-resolved',Unit:'dB',Gaps:'No daytime values',Uncertainty:'Model values, not microphone readings',['Reuse terms']:'Municipal open data. Check the terms before reuse.'}},
 covWeather],
 plan:{
 first:['Ask the school, a Fab Lab or a naturalist group whether a microphone and a computer can be borrowed.','Check whether a recorder nearby can be moved to the schoolyard for the term.','Ask a local ornithologist to review a sample of detections and tell you what could be missed.'],
 modules:[['Microphone with wind protection, and a computer running BirdNET-Go','This fills the confirmed gap: no recording source covers the schoolyard. Review uncertain detections and keep speech private.']],
 skip:'Noise and weather stay as context. Nothing is suggested for them.'
 }
 }
]
let covCase=0
function covPill(r){const [g,t]=covResults[r];return '<span class="covPill cov-'+r+'"><span aria-hidden="true">'+g+'</span> '+t+'</span>'}
function covEvidence(ev){return '<dl class="covEv">'+Object.entries(ev).map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+'</dl>'}
function covRender(k){
 const c=covCases[k],v=c.verdict
 return `<section class="covQuestion" aria-label="The question">
 <small>Your question · simulated scenario</small>
 <h2>${c.goal}</h2>
 <p class="covWhere"><span>${c.where}</span><span>${c.when}</span></p>
 <details><summary>What this question needs</summary><dl class="covEv">${c.needs.map(([a,b])=>'<div><dt>'+a+'</dt><dd>'+b+'</dd></div>').join('')}</dl><p class="covFine">The checks below use these needs. A specialist could adjust them. This prototype does not yet let you change them.</p></details>
 </section>
 <section class="covVerdict cov-${v.tone}" aria-live="polite"><small>Result</small><h2>${v.head}</h2>
 <dl><div><dt>Which data can you use?</dt><dd>${v.usable}</dd></div><div><dt>What is still unknown?</dt><dd>${v.unknown}</dd></div><div><dt>Do you need to buy anything?</dt><dd>${v.buy}</dd></div></dl></section>
 <section class="covLayers" aria-label="Result for each layer"><h2>Result for each layer</h2>
 ${c.layers.map(l=>`<article class="covRow cov-${l.result}"><div class="covHead"><h3>${l.name}</h3>${covPill(l.result)}</div>
 <p><b>Why</b> ${l.why}</p><p><b>Next step</b> ${l.next}</p>
 <details><summary>Evidence for ${l.name.toLowerCase()}</summary>${covEvidence(l.ev)}</details></article>`).join('')}</section>
 ${c.plan?`<section class="covPlan"><h2>Before you buy anything</h2><ol>${c.plan.first.map(x=>'<li>'+x+'</li>').join('')}</ol>
 <h3>If nothing can be reused, the shortest list</h3><ul>${c.plan.modules.map(([m,why])=>'<li><b>'+m+'</b><span>'+why+'</span></li>').join('')}</ul>
 <p class="covFine">${c.plan.skip}</p><div class="row wrap"><button type="button" class="btn" onclick="nodeSchoolGap=true;location.hash='build'">Open the bird call checklist</button>${link('Check an existing station','#station','outline')}</div></section>`
 :`<section class="covPlan"><h2>What next</h2><div class="row wrap">${v.tone==='covered'?link('Open the Atlas','#map','btn'):link('Check an existing station','#station','btn')}${link('Plan a study','#network','outline')}</div></section>`}`
}
function coverageView(){
 main.innerHTML=hero('Contribute / Coverage examples','Do we already have the data?','Choose an example. ETERIS checks each layer before it suggests any equipment. The examples are labelled scenarios, not verified inventories.')+
 `<div class="covET"><div class="covNote" role="note"><b>Simulated scenarios.</b> Station names and times are examples. A missing feed in a catalogue does not show that no station exists.</div>
 <div class="covPick" role="group" aria-label="Choose an example">${covCases.map((c,k)=>`<button type="button" aria-pressed="${k===covCase}" onclick="covSet(${k})"><small>Example ${k+1}</small><b>${c.tab}</b><span>${c.place}</span></button>`).join('')}</div>
 <div id="covOut">${covRender(covCase)}</div>
 <details class="covLegend"><summary>What the four results mean</summary><dl class="covEv">${Object.entries(covResults).map(([r,[,t,d]])=>'<div><dt>'+covPill(r)+'</dt><dd>'+d+'</dd></div>').join('')}</dl>
 <p class="covFine">Time observed and time retrieved are shown apart. Readings older than 24 hours are history, not a current view. Missing is never shown as zero.</p></details></div>`
}
function covSet(k){
 covCase=k
 document.querySelectorAll('.covPick button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===k)))
 document.getElementById('covOut').innerHTML=covRender(k)
}
