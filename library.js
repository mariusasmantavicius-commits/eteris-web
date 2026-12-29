const soundsET=[
 ['blackbird','Common blackbird','Turdus merula','Bird','Rennes, France','Dan Stowell','Turdus_merula_-_Common_Blackbird_XC125792.ogg','3.0','20 s'],
 ['tit','Great tit','Parus major','Bird','Southern Finland','Oona Räisänen','Parus_major.ogg','','2.8 s'],
 ['cricket','Field cricket','Gryllus campestris','Insect','Field recording','Baudewijn Odé','Gryllus_campestris_-_sound.ogg','4.0','20 s']
]
let clipET=0,pollET,localET=[]
const escET=v=>String(v??'').replace(/[<>&"']/g,x=>'&#'+x.charCodeAt(0)+';')
function stopRecording(){
 const el=$('#soundCard audio')
 if(el)el.pause()
}
function soundET(i){
 stopRecording()
 clipET=i
 const [id,n,latin,g,place,who,file,license,duration]=soundsET[i]
 all('.soundList button').forEach((el,j)=>pressed(el,j===i))
 $('#soundCard').innerHTML=`<small>Reference audio / ${place}</small><h2>${n}</h2><em class="latinName">${latin}</em><span lang="lt">${ltNames[i]}</span>
 <div class="spectro"><img draggable="false" decoding="async" src="wildlife/${id}.webp" alt="${n}, ${duration}. Brighter marks show stronger sounds. Time runs left to right, frequency rises from 0 to 10 kHz."><b></b>
 <input id="soundSeek" aria-label="Seek through recording" type="range" min="0" max="1000" value="0" step="1"></div>
 <div class="specAxis"><span>0 s</span><span>0–10 kHz</span><span>${duration}</span></div>
 <audio preload="metadata" src="wildlife/${id}.mp3"></audio>
 <div class="transport"><button type="button" class="listenBtn" id="soundPlay" aria-label="Play ${n}">Play</button>
 <output id="soundTime">0:00</output><button type="button" id="loopSound" aria-pressed="false">Loop</button>
 <select aria-label="Playback speed" id="soundSpeed"><option value="0.5">0.5×</option><option value="1" selected>1×</option><option value="1.5">1.5×</option></select></div>
 <div id="audioStatus" role="status"></div>
 <div class="creditET">${who} · <a target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:${file}">Original recording</a> · ${license?`<a href="https://creativecommons.org/licenses/by-sa/${license}/" target="_blank" rel="noopener">CC BY-SA ${license}</a>`:'Public domain'}</div><small>Mono MP3 · ${i===1?'full recording':'first 20 seconds'}</small>`
 const a=$('#soundCard audio'),seek=$('#soundSeek'),play=$('#soundPlay'),loop=$('#loopSound'),out=$('#soundTime'),bar=$('.spectro b'),msg=$('#audioStatus')
 const stamp=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
 function update(){
 const pct=a.duration?a.currentTime/a.duration:0
 bar.style.left=(100*pct)+'%';seek.value=Math.round(pct*1000)
 out.textContent=stamp(a.currentTime)+' / '+stamp(Math.round(a.duration||parseFloat(duration)))
 seek.setAttribute('aria-valuetext',out.textContent)
 }
 function state(){
 const txt=a.ended?'Replay':a.paused?'Play':'Pause'
 play.textContent=txt;play.setAttribute('aria-label',txt+' '+n)
 play.classList.toggle('playing',!a.paused);update()
 }
 a.ontimeupdate=a.onloadedmetadata=a.onseeked=update
 a.onplay=a.onpause=a.onended=state
 a.onerror=()=>{msg.textContent='Audio unavailable. Open the original recording below.'}
 play.onclick=async()=>{if(!a.paused)return a.pause();msg.textContent='';try{if(a.ended)a.currentTime=0;await a.play()}catch{a.onerror()}}
 loop.onclick=()=>{a.loop=!a.loop;pressed(loop,a.loop)}
 $('#soundSpeed').onchange=e=>a.playbackRate=Number(e.target.value)
 seek.oninput=()=>{if(Number.isFinite(a.duration)){a.currentTime=+seek.value*a.duration/1000;update()}}
 update()
}
function soundView(){
 main.insertAdjacentHTML('beforeend',`<div class="libGrid playerET"><section><div class="soundList">${soundsET.map(([id,n,latin,g],i)=>`<button onclick="soundET(${i})"><small>0${i+1} / ${g}</small><strong>${n}</strong><em class="latinName">${latin}</em><span lang="lt">${ltNames[i]}</span></button>`).join('')}</div>
 <p>Brighter areas show stronger sound at that frequency. These recordings come from independent contributors. They were not recorded at the simulated Kaunas stations.</p>
 ${link('View detection records','#library')}</section><article id="soundCard"></article></div>`)
 soundET(clipET)
}
function wildlifeET(){
 main.innerHTML=hero('Radio / Wildlife','Species sounds','Learn a call by ear. Play a reference recording, slow it down or loop it. Tap the spectrogram to hear a particular moment.')+radioET()
 soundView()
}
function demoET(){
 return [[0,0,6,43,.93],[1,1,7,21,.78],[2,2,20,35,.89],[0,2,5,45,.84],[1,0,9,13,.91],[2,0,21,32,.73],[0,1,18,24,.81],[1,2,12,16,.86],[2,1,23,11,.96],[0,0,7,35,.76],[1,1,6,31,.82],[2,2,19,53,.86]].map(([k,j,h,m,score],i)=>{
 const s=soundsET[k]
 return {id:'EX-'+(100+i),name:s[1],latin:s[2],group:s[3],station:'ETR-0'+(j+1)+' · '+sites[j][0],date:'2026-09-14',time:clock(h).slice(0,3)+m+' +03:00',score,phase:sunNames[localSky(sunDate,j)[h][Math.floor(m/5)]],review:i%3===0?'Reviewed example':'Unreviewed',h,j,k,metrics:channels.map(a=>val(a,j,idx(h)))}
 }).sort((a,b)=>a.time.localeCompare(b.time))
}
function libraryET(){
 const demoMode=location.hash!=='#recorder'
 main.innerHTML=(demoMode?hero('Radio / Detection archive','Wildlife detections','Filter by place or species. Listen to a reference call or inspect the recorded time.'):hero('Radio / Private archive','Your recorder','Connect BirdNET-Go to keep a local archive of candidate detections.'))+radioET()
 main.insertAdjacentHTML('beforeend',(demoMode?'<p class="libNote"><b>Simulated · 14 Sep 2026</b> · Fictional detections. Only Kaunas has matching environmental data.</p>':`<section class="guide"><h2>Connect a recorder</h2><p>Run <a href="https://github.com/tphakala/birdnet-go" target="_blank" rel="noopener">BirdNET-Go</a> with your microphone. Download the offline kit and run the collector on that computer. It checks for new detections every 30 seconds. Audio stays at the station.</p><div class="row wrap">${link('Offline kit','ETERIS-offline.zip','btn')}${link('Setup instructions','STATION.txt')}</div>
 <p id="libSync" role="status">No station connected here. Open the local edition to see your own archive.</p></section>`)+ '<div id="libArea"></div>')
 if(demoMode){
 const rows=demoET().map(r=>({...r,city:'Kaunas',country:'Lithuania'}))
 ;[['Vilnius','Lithuania','VNO-01','+03:00'],['Berlin','Germany','BER-01','+02:00'],['Hamburg','Germany','HAM-01','+02:00']].forEach(([city,country,station,tz],i)=>{
 soundsET.slice(0,2).forEach((s,k)=>rows.push({id:station+'-'+k,city,country,station,name:s[1],latin:s[2],group:s[3],date:'2026-09-14',time:clock(10+i+k)+' '+tz,phase:'Daylight',review:'Unreviewed',metrics:[],k}))
 })
 return buildET(rows,true)
 }
 if(location.hostname==='127.0.0.1'&&location.port==='8765'){syncET();pollET=setInterval(syncET,30000)}
}
async function syncET(){
 const status=$('#libSync');if(!status)return
 try{
 const res=await fetch('/eteris-library.json',{cache:'no-store'});if(!res.ok)throw Error()
 const d=await res.json();if(!status.isConnected)return
 status.textContent=d.status+' · '+d.records.length+' records shown · last check '+new Date().toLocaleTimeString()
 if(JSON.stringify(localET)!==JSON.stringify(d.records)||!$('#libRows')){localET=d.records;buildET(localET,false)}
 }catch{if(status.isConnected)status.textContent='Collector unavailable. Existing results may be stale.'}
}
function buildET(rows,sim){
 const keys=sim?['country','city','station','group','phase','review']:['station','date','review']
 const prev=Object.fromEntries(all('#libForm [name]').map(e=>[e.name,e.value]))
 $('#libArea').innerHTML=`<form id="libForm"><label>Species<input type="search" name="term" placeholder="Name or Latin name"></label>
 ${keys.map(k=>'<label>'+k[0].toUpperCase()+k.slice(1)+'<select name="'+k+'"><option value="">All</option>'+[...new Set(rows.map(r=>r[k]))].sort().map(v=>'<option>'+escET(v)+'</option>').join('')+'</select></label>').join('')}
 ${sim?'<label>Max noise · dB(A)<input name="noise" type="number" placeholder="Any"></label>':''}
 <button type="reset" class="outline">Reset</button></form>
 <div class="row wrap strip"><strong id="libCount" role="status"></strong><button class="outline" id="libExport">Download results CSV</button><button class="outline" id="libGeo">Download GeoJSON</button></div>
 <div class="libGrid"><div id="libRows"></div><article id="libDetail"></article></div>`
 const form=$('#libForm')
 for(const e of form.elements)if(e.name in prev)e.value=prev[e.name]
 if(sim&&stationFilter){form.elements.station.value=stationFilter;stationFilter=''}
 function filter(){
 const q=Object.fromEntries(new FormData(form))
 if(sim){
 for(const [field,deps] of [['city',['country']],['station',['country','city']]]){
 const el=form.elements[field]
 for(const o of el.options)o.hidden=!!o.value&&!rows.some(r=>r[field]===o.value&&deps.every(d=>!q[d]||q[d]===r[d]))
 if(el.selectedOptions[0]?.hidden)el.value=q[field]=''
 }
 }
 const shown=rows.filter(r=>fold(r.name+' '+r.latin).includes(fold(q.term.trim()))&&keys.every(k=>!q[k]||r[k]===q[k])&&(!q.noise||r.metrics[0]<=Number(q.noise)))
 $('#libCount').textContent=shown.length+' detections · '+new Set(shown.map(r=>r.latin||r.name)).size+' species'
 $('#libExport').disabled=!shown.length;$('#libExport').onclick=()=>exportET(shown,sim);$('#libGeo').disabled=!shown.length;$('#libGeo').onclick=()=>exportGeoET(shown,sim)
 $('#libRows').innerHTML=shown.map(r=>`<button><small>${escET(r.date+' / '+r.time)}</small><strong>${escET(r.name)}</strong><span>${escET(sim?r.city+" · "+r.station:r.station)}</span></button>`).join('')||'<p>No matching detections. Check the filters and recording coverage.</p>'
 const buttons=all('#libRows button')
 function pick(i){buttons.forEach((b,k)=>pressed(b,i===k));cardET(shown[i],sim)}
 buttons.forEach((b,i)=>b.onclick=()=>{pick(i);if(innerWidth<760)$('#libDetail').scrollIntoView({block:'start'})})
 if(shown.length)pick(0);else $('#libDetail').innerHTML=''
 }
 form.oninput=filter;form.onreset=()=>queueMicrotask(filter);form.onsubmit=e=>e.preventDefault();filter()
}
function cardET(r,sim){
 const facts=[['Station',r.station],['Local time',r.date+' · '+r.time],['Review',r.review],['Model score',r.score==null?'Unknown':r.score.toFixed(2)]]
 if(sim)facts.unshift(['Location',r.city+', '+r.country])
 if(sim)facts.push(['Solar phase',r.phase],...r.metrics.map((v,i)=>[labels[channels[i]],v==null?'Missing':v+' '+units[channels[i]]]))
 $('#libDetail').innerHTML=`<small>${sim?'Simulation':'BirdNET-Go'} / ${escET(r.id)}</small><h2>${escET(r.name)}</h2><em class="latinName">${escET(r.latin)}</em>
 <dl>${facts.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+escET(v)+'</dd></div>').join('')}</dl>
 <p>One detection is not one individual. The model score is not a verified probability. Missing records cannot establish absence.</p>
 ${sim&&!r.metrics.length?`<p>No paired environmental readings.</p><a class="btn" href="#wildlife" onclick="clipET=${r.k}">Hear reference call</a>`:sim?`<div class="row wrap"><a class="btn" href="#wildlife" onclick="clipET=${r.k}">Hear reference call</a><button class="outline" onclick="libMap(${r.j},${r.h},${r.k},false)">24-hour map</button><button class="outline" onclick="libMap(${r.j},${r.h},${r.k},true)">Compare signals</button></div><p>Charts show hourly totals for the group. Insect camera events and sound detections are separate observations. Audio is a reference example.</p>`:'<p>Verify this event with the source recording in BirdNET-Go. No environmental readings are attached.</p>'}`
 if(sim)$('#libDetail').insertAdjacentHTML('beforeend',wRecordContact(r))
}
function libMap(j,h,k,compare){
 site=j;hour=idx(h);demo=true;layers=k===2?[1,4]:[0,3];studyWindow=1+Math.floor(h/6);location.hash=compare?'insights':'day'
}
const geoCity={Vilnius:[25.28,54.69],Berlin:[13.41,52.52],Hamburg:[9.99,53.55]}
function geoET(r){
 if(r.city==='Kaunas'){const j=Number((r.station||'').match(/ETR-0(\d)/)?.[1])-1,s=sites[j];return s?[s[1],s[2],'neighbourhood example']:null}
 const g=geoCity[r.city];return g?[g[0],g[1],'city level']:null
}
function exportGeoET(shown,sim){
 const features=shown.map(r=>{const g=sim?geoET(r):null;return{type:'Feature',geometry:g?{type:'Point',coordinates:[g[0],g[1]]}:null,properties:{id:r.id,name:r.name,scientific_name:r.latin,group:r.group,station:r.station,city:r.city||null,country:r.country||null,date:r.date,local_time:r.time,score:r.score??null,review:r.review||null,phase:r.phase||null,noise_dba:r.metrics?.[0]??null,light_lx:r.metrics?.[1]??null,radio_dbfs:r.metrics?.[2]??null,pm25_ug_m3:r.metrics?.[3]??null,data_label:sim?'simulated, not measured':'measured by a local recorder, not verified',location_precision:g?g[2]:'unknown, local recorder has no coordinates here'}}})
 save(sim?'ETERIS-example-detections.geojson':'ETERIS-local-detections.geojson',JSON.stringify({type:'FeatureCollection',name:'ETERIS detections',properties:{crs:'EPSG:4326 (WGS 84), longitude then latitude',licence:'CC BY 4.0, credit ETERIS',status:sim?'SIMULATED demo data. Not evidence.':'Local recorder export. Check before sharing.',units:'noise dB(A); light lx; radio dBFS; PM2.5 ug/m3',note:'One detection is not one animal. Model score is not a probability.'},features},null,1))
}
function exportET(shown,sim){
 const cell=x=>'"'+(/^[=+@\-\s]/.test(String(x))&&typeof x==='string'?"'":'')+String(x??'').replaceAll('"','""')+'"'
 save(sim?'ETERIS-example-detections.csv':'ETERIS-local-detections.csv',['source,latitude,longitude,location_precision,country,city,id,name,scientific_name,station,date,local_time,score,review,phase,noise_dba,light_lx,radio_dbfs,pm25_ug_m3,data_label,time_zone,station_type,sampling_effort,calibration_status,quality_flags,score_note,units',...shown.map(r=>{const g=sim?geoET(r):null;return [sim?'simulation':'BirdNET-Go',g?g[1]:'',g?g[0]:'',g?g[2]:'unknown',r.country,r.city,r.id,r.name,r.latin,r.station,r.date,r.time,r.score,r.review,r.phase,...(r.metrics?.length?r.metrics:[null,null,null,null]),sim?'simulated, not measured':'measured by a local recorder, not verified','Europe/Vilnius (UTC+3 in September)',sim?'simulated demo station':'local recorder','continuous, one record per detection; listening hours per day not logged',sim?'not applicable':'not calibrated',(r.review?'review: '+r.review:'not reviewed')+(r.metrics?.length?'':'; no paired readings')+'; missing is not zero','model score, not a verified probability','noise dB(A); light lx; radio dBFS; PM2.5 ug/m3'].map(cell).join(',')})].join('\n'))
}
