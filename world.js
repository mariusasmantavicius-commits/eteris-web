let primary=cities.findIndex(x=>x[0]==='Barcelona'&&x[1]==='ES'),zoom=1,panX=0,panY=0,chapterCity='',roleChoice=null,focusMetric=3
function joinAs(j){roleChoice=j;location.hash='network'}
const nameOf=i=>cities[i][0]+' · '+cities[i][1]
const channels=[0,1,2,5]
const purpose=[
 ['Noise','dB(A)','When does traffic mask bird calls?','Measure sound over equal intervals. Check call detections separately with the same microphone settings.','Acoustic survey',1],
 ['Artificial light','lx','How bright is it at the station after dark?','Measure after dark at the same height and angle. Compare with an unchanged location.','Light readings',0],
 ['Radio · 2.4 GHz','dBFS','Does a 2.4 GHz signal repeat?','A separate receiver measures relative signal level in a defined band. Keep the antenna, gain and bandwidth fixed. This is not a harm rating.','Receiver study',2],
 ['PM2.5','µg/m³','When does fine particle pollution rise?','Check the hourly pattern against wind, humidity and nearby traffic. Use a local sensor to investigate a particular street.','Air quality study',4],
 ['Bird calls','calls/h','When are calls detected?','Record valid listening minutes and check background noise. Calls cannot establish migration or abundance.','Acoustics',1],
 ['Insect events','events/h','How do detections change after dark?','Use the same camera view and observation time. Log temperature and weather.','Insect study',3]
]
const chips=()=>'<div class="channels">'+purpose.map(([n,u],i)=>'<button aria-pressed="'+(chosenMetrics.includes(i))+'" onclick="setLayer('+i+')">'+n+' <small>'+u+'</small></button>').join('')+'</div>'
function openExample(hash){
 demo=true;layers=focusMetric===5?[1,4]:focusMetric===4?[0,3]:[channels[focusMetric],focusMetric===1?4:3];location.hash=hash==='local'?'city':hash
}
function world(){
 clearStreet()
 let ids=cities.map((_,i)=>i)
 main.innerHTML=hero('World atlas','Explore urban airspace','Search a city for regional estimates or compare six layers at three simulated stations in Kaunas.')+
 `<div id="layerSelect"></div><div class="globeGrid"><div class="leftWorld">
 <div class="ab"></div>
 <div class="streetToolbar"><button onclick="showPair()">Fit A + B</button><button onclick="originalAtlas()">World</button><button onclick="resetStreet()">Reset</button></div><div id="kaunasMap" hidden></div><div id="streetMap" hidden></div><div id="streetState" role="status"></div><div class="earth"><canvas aria-label="World map. Search for a location using the city search field."></canvas><div class="zoom"><button aria-label="Zoom in" onclick="magnify(1.7)">+</button><button aria-label="Zoom out" onclick="magnify(1/1.7)">−</button><button aria-label="Reset world map" onclick="resetAtlas()">⌖</button></div></div>
 <div id="atlasFocusLabel" role="status"></div><div class="key"><span><i></i> City centre</span><span id="pinKey"><i style="background:#b74017"></i> Selected place</span><span>Locations © <a href="https://www.geonames.org/" target="_blank" rel="noopener">GeoNames</a> · CC BY 4.0</span></div><div id="regionalDay"></div></div>
 <aside class="panel"><label class="picker"><span id="slotName"></span><input type="search" placeholder="City or country…" id="searchCities" autocomplete="off"></label><div id="found"></div><div id="localData"></div></aside></div>
 <div class="row wrap strip">${link('Detection archive','#library')+link('Compare simulated wildlife data','#insights')}${link('Data sources','#research')}${link('Check coverage','#coverage')}</div>`
 setupSearch()
 let drag=null,canvas=$('.earth canvas')
 canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,panX,panY];canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(!drag||zoom===1)return;atlasTarget=null;panX=drag[2]+e.clientX-drag[0];panY=drag[3]+e.clientY-drag[1];paint()}
 canvas.onpointercancel=()=>drag=null
 canvas.onpointerup=e=>{if(!drag)return;let [x,y]=drag;drag=null;if(Math.hypot(e.clientX-x,e.clientY-y)>6)return;let r=canvas.getBoundingClientRect(),best=20,id=-1;ids.forEach(i=>{let [a,b]=project(i,r.width,r.height),d=Math.hypot(a-e.clientX+r.x,b-e.clientY+r.y);if(d<best){best=d;id=i}});if(id!==-1)pickCity(id,true)}
 localData();paint();mountStreet()
}
let names;try{names=new Intl.DisplayNames(['en'],{type:'region'})}catch{}
function region(cc){try{return names?.of(cc)||cc}catch{return cc}}
const fold=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
let second=cities.findIndex(x=>x[0]==='Tokyo'&&x[1]==='JP'),slot=0
const both=()=>[primary,second]
let pairMode=false,chosenCount=0,countryScope=''
function setLayer(i){
 if(chosenMetrics.includes(i)){
 if(chosenMetrics.length===1)return
 chosenMetrics=chosenMetrics.filter(m=>m!==i)
 }else chosenMetrics.push(i)
 focusMetric=chosenMetrics[0]
 all('.channels button').forEach((el,k)=>pressed(el,chosenMetrics.includes(k)))
 atlasMode();atlasStation(site)
 $('.channels button:nth-child('+(i+1)+')').focus({preventScroll:true})
}
function visibleSlots(){return Array.from({length:chosenCount},(_,i)=>i)}
function atlasCompare(enable){
 pairMode=enable;slot=enable?1:0;chosenCount=1;fieldPins[1]=null;countryScope=''
 $('#searchCities').value='';$('#found').textContent=''
 if(enable){resetAtlas();originalAtlas()}else flyBack()
 localData();paint()
 if(enable)$('#searchCities').focus()
}
function flyBack(){
 const p=atlasPlace(0)
 streetFocus(0);atlasFocus(p.lat,p.lon,24,p.name,fieldPins[0]?null:primary)
}
function selectSlot(j){
 slot=j;countryScope='';$('#searchCities').value='';$('#found').textContent=''
 if(j<chosenCount){streetFocus(j);if(!streetMap)flyCity(both()[j])}
 localData();$('#searchCities').focus({preventScroll:true})
}
function selectPoint(){
 chosenCount=Math.max(chosenCount,slot+1);countryScope=''
 $('#found').textContent='';$('#searchCities').value=''
 localData();paint()
}
function pickCity(i,center=true){
 showModel=false
 if(pairMode&&1-slot<chosenCount&&!fieldPins[1-slot]&&i===both()[1-slot]){$('#found').textContent='Already selected. Choose a different location.';return}
 fieldPins[slot]=null;if(slot)second=i;else primary=i
 if(center)flyCity(i)
 selectPoint()
 if(chosenCount===2)fitSelected()
}
function showCountry(cc){
 countryScope=cc
 flyRegion(cc)
 if(!pairMode){chosenCount=0;fieldPins.fill(null)}
 localData();paint()
}
function localData(){
 airRequest++
 siteSymbols();$('#regionalDay').innerHTML=''
 const [n,u,q,p,action,t]=purpose[focusMetric]
 const paired=chosenCount===2,waiting=pairMode&&!paired
 const display=j=>fieldPins[j]?fieldPins[j].name.slice(9):nameOf(both()[j])
 const place=countryScope?region(countryScope):chosenCount?display(0):'World overview'
 $('.ab').className='ab '+(pairMode?'duo':'solo')
 $('.ab').innerHTML=pairMode?[0,1].map(j=>`<button aria-pressed="${slot===j}" onclick="selectSlot(${j})"><b>${'AB'[j]}</b>${j<chosenCount?display(j):'Choose a place'}</button>`).join(''):`<strong>${place}</strong>`+(chosenCount?'<button onclick="atlasCompare(true)">Compare regional PM2.5 +</button>':'')
 $('.streetToolbar').innerHTML=(pairMode?'<button onclick="atlasCompare(false)">Exit comparison</button>':'')+(paired?'<button onclick="fitSelected()">Fit both</button>':'')+(chosenCount||countryScope?'<button onclick="resetStreet()">Back to world</button>':'')
 $('#slotName').textContent=pairMode?'Choose location '+ 'AB'[slot]:'Find a city or country'
 $('#pinKey').hidden=!chosenCount
 $('#pinKey').lastChild.textContent=pairMode?' Selected places · not sensors':' Selected place · not a sensor'
 const block=$('#localData')
 atlasMode()
 if(isPilot())return stationPanel()

 if(countryScope||!chosenCount||waiting){
 const country=countryScope&&atlasRegions.get(countryScope)
 block.innerHTML=`<small>Regional data</small><h3>${country?region(countryScope):waiting?'Choose a second place':'Explore a city'}</h3>`+
 (country?`<label class="picker">Cities in ${region(countryScope)}<select id="regionCity"><option value="">Select a city</option>${[...country.ids].sort((a,b)=>cities[a][0].localeCompare(cities[b][0])).map(i=>'<option value="'+i+'">'+cities[i][0]+'</option>').join('')}</select></label><p>PM2.5 · Sample cities</p><div id="samplesET"></div><small>CAMS / <a href="https://open-meteo.com/">Open-Meteo</a> · Regional estimates</small>`:'<p>Search or tap the map for hourly air quality and current weather.</p>')+
 (!pairMode&&(countryScope==='LT')?'<button class="btn" onclick="enterPilot()">Explore Kaunas stations</button>':'')
 if(country)regionSamples(country.ids)
 if(country)$('#regionCity').onchange=e=>{if(e.target.value!=='')pickCity(+e.target.value)}
 return
 }
 block.innerHTML=`<div id="areaValue" aria-live="polite"></div><div id="conditionsET"></div><small>Weather model · <a href="https://open-meteo.com/">Open-Meteo</a></small>
 <details><summary>Local sensor coverage</summary><p>No connected noise, light, radio or wildlife stations at this selection. Missing data does not mean zero.</p>${link('Check a Smart Citizen station','#station')}<button class="outline" onclick="planAt(0,4,${paired})">Plan a study</button></details>`
 loadAir();cityConditions()
}
const kaunasId=cities.findIndex(x=>x[0]==='Kaunas'&&x[1]==='LT')
function fitSelected(){
 if(streetMap)return showPair()
 const [a,b]=visibleSlots().map(atlasPlace)
 atlasFocus((a.lat+b.lat)/2,(a.lon+b.lon)/2,Math.max(1,Math.min(36,260/Math.abs(a.lon-b.lon),110/Math.abs(a.lat-b.lat))),'Selected places',null)
}
let airRequest=0
async function loadAir(){
 const request=++airRequest
 const el=$('#areaValue'),ids=visibleSlots().map(atlasPlace)
 el.innerHTML='<small>Checking regional PM2.5…</small>'
 const results=await Promise.all(ids.map(async i=>{
 try{
 const {lat,lon}=i
 const r=await fetch('https://air-quality-api.open-meteo.com/v1/air-quality?latitude='+lat+'&longitude='+lon+'&current=pm2_5&hourly=pm2_5&past_hours=23&forecast_hours=1&timezone=GMT&timeformat=unixtime',{signal:AbortSignal.timeout(10000),credentials:'omit'})
 if(!r.ok)throw Error()
 const d=await r.json(),ms=d.current.time*1000,v=d.current.pm2_5
 if(!Number.isFinite(v)||v<0||!Number.isFinite(ms)||ms>Date.now()||Date.now()-ms>86400000)throw Error()
 const hours=new Map()
 d.hourly?.time?.forEach((t,k)=>{const a=d.hourly.pm2_5[k];if(t*1000<=ms&&ms-t*1000<86400000&&Number.isFinite(a)&&a>=0)hours.set(t*1000,a)})
 return {ms,v,hours}
 }catch{return null}
 }))
 if(!el.isConnected||request!==airRequest)return
 if(ids.length===1){
 const a=results[0]
 el.innerHTML='<small>Regional model · PM2.5</small><h3>'+ids[0].name+'</h3>'+(a?'<div class="soloValue">'+a.v+' <small>µg/m³</small></div><small>'+new Date(a.ms).toISOString().slice(0,16).replace('T',' ')+' UTC</small>':'<p>No current estimate available.</p><button class="outline" onclick="loadAir()">Retry</button>')+
 '<p>CAMS via <a href="https://open-meteo.com/en/docs/air-quality-api">Open-Meteo</a>. A regional estimate, not a local sensor reading.</p>'
 if(a?.hours.size)singleDay(a,ids[0])
 return
 }
 const [a,b]=results,ok=a&&b&&a.ms===b.ms,max=Math.max(...results.map(x=>x?.v||0),1)
 const delta=ok?+(b.v-a.v).toFixed(2):0
 el.innerHTML='<small>Regional model · PM2.5 · µg/m³</small>'+results.map((x,j)=>`<div class="reading"><span>${'AB'[j]} · ${ids[j].name}</span><strong>${x?x.v:'N/A'}</strong></div>${levelLine(x?.v,0,max,j)}`).join('')+
 (ok?`<small>${new Date(a.ms).toISOString().slice(0,16).replace('T',' ')} UTC</small><h3>${delta===0?'Same modelled concentration':(delta>0?'B':'A')+' is '+Math.abs(delta)+' µg/m³ higher'}</h3><p>Compare the estimates over the past day.</p>`:'<p>Comparison unavailable. Both estimates must be under 24 hours old and share a timestamp.</p><button class="outline" onclick="loadAir()">Retry both</button>')+
 '<p>CAMS / Copernicus via <a href="https://open-meteo.com/en/docs/air-quality-api">Open-Meteo</a>. Regional estimates cannot resolve street conditions.</p>'
 regionalDay(results)
}
function project(i,w,h){return [w/2+cities[i][3]*w*zoom/360+panX,h/2+(5-cities[i][2])*h*zoom/160+panY]}
const land=new Image();land.onload=()=>paint();land.src='land.png'
function centreWorld(i=primary){let c=$('.earth canvas');panX=-cities[i][3]*c.clientWidth*zoom/360;panY=-(5-cities[i][2])*c.clientHeight*zoom/160}
function magnify(m){let old=zoom;zoom=Math.max(1,Math.min(40,zoom*m));if(old===1)centreWorld();else{panX*=zoom/old;panY*=zoom/old}paint()}
function paint(){
 let c=$('.earth canvas');if(!c||streetMap)return
 let w=c.clientWidth,h=c.clientHeight,ctx=c.getContext('2d')
 if(lastSize&&lastSize[0]&&lastSize[1]){panX*=w/lastSize[0];panY*=h/lastSize[1]}
 lastSize=[w,h]
 if(streetMap)streetHint();else $('#atlasFocusLabel').textContent=atlasTarget?.label||''
 c.width=w*2;c.height=h*2;c.style.touchAction=zoom>1?'none':'pan-y';ctx.scale(2,2)
 let dx=w*(zoom-1)/2,dy=h*(zoom-1)/2
 panX=Math.max(-dx,Math.min(dx,panX));panY=Math.max(-dy,Math.min(dy,panY))
 if(land.naturalWidth)ctx.drawImage(land,panX-dx,panY-dy,w*zoom,h*zoom)
 ctx.fillStyle='#153f34'
 cities.forEach((v,i)=>{let [x,y]=project(i,w,h),a=Math.min(6,2.4*Math.sqrt(zoom));ctx.fillRect(x-a/2,y-a/2,a,a)})
 if(atlasTarget?.point!=null){
 const [x,y]=project(atlasTarget.point,w,h)
 ctx.strokeStyle='#b74017';ctx.lineWidth=2;ctx.strokeRect(x-8,y-8,16,16)
 }
 visibleSlots().forEach(j=>{let i=both()[j];
 let [x,y]=project(i,w,h),a=Math.max(0,Math.min(w-22,x+(j?2:-24))),b=Math.max(0,Math.min(h-22,y-24))
 if(x<0||x>w||y<0||y>h)return
 ctx.fillStyle='#b74017';ctx.fillRect(x-3,y-3,6,6);ctx.fillRect(a,b,22,22)
 ctx.fillStyle='white';ctx.font='bold 15px monospace';ctx.fillText(pairMode?'AB'[j]:'+',a+6,b+16)
 })
}
window.addEventListener('resize',paint)
const atlasRegions=new Map(),atlasCities=cities.map(([n,cc,,,alias],i)=>{
 if(!atlasRegions.has(cc)){
 let list=[cc,region(cc)]
 for(const lang of new Set(['lt',navigator.language]))try{list.push(new Intl.DisplayNames([lang],{type:'region'}).of(cc))}catch{}
 list.push(...({GB:['UK','Britain'],US:['USA','United States of America']}[cc]||[]))
 atlasRegions.set(cc,{cc,keys:list.filter(Boolean).map(fold),ids:[]})
 }
 atlasRegions.get(cc).ids.push(i)
 return [fold(n),fold(alias||n)]
})
let atlasTarget=null,lastSize=null
function atlasFocus(lat,lon,m,label,point){
 const c=$('.earth canvas')
 zoom=m;panX=-lon*c.clientWidth*m/360;panY=-(5-lat)*c.clientHeight*m/160
 atlasTarget={label,point};lastSize=[c.clientWidth,c.clientHeight];paint()
}
function flyCity(i){openStreetCity(i);atlasFocus(cities[i][2],cities[i][3],24,nameOf(i),i)}
function flyRegion(cc){
 const ids=atlasRegions.get(cc).ids,lat=ids.map(i=>cities[i][2]),lon=ids.map(i=>cities[i][3])
 const l=Math.min(...lon),r=Math.max(...lon),b=Math.min(...lat),t=Math.max(...lat)
 if(streetMap)streetMap.fitBounds([[b,l],[t,r]],{padding:[30,30],maxZoom:9});else streetView=[(b+t)/2,(l+r)/2,6]
 atlasFocus((b+t)/2,(l+r)/2,Math.min(16,246/(r-l),102/(t-b)),region(cc)+' · Choose a city',null)
}
function resetAtlas(){zoom=1;panX=panY=0;atlasTarget=null;$('#found').textContent='';$('#searchCities').value='';paint()}
function setupSearch(){
 const input=$('#searchCities'),out=$('#found')
 const item=i=>`<button onclick="pickCity(${i})">${nameOf(i)}</button>`
 function country(cc){
 input.value=region(cc);out.textContent='';showCountry(cc)
 }
 input.oninput=()=>{
 const q=fold(input.value.trim())
 if(!q){out.textContent='';if(countryScope){countryScope='';localData()}return}
 const countries=[...atlasRegions.values()].filter(r=>r.keys.some(n=>n.startsWith(q))).sort((a,b)=>+b.keys.includes(q)- +a.keys.includes(q))
 const match=countries.find(r=>r.keys.includes(q))
 let ids=match?match.ids:atlasCities.map((v,i)=>i).filter(i=>atlasCities[i].some(n=>n.includes(q))).sort((a,b)=>rank(b)-rank(a))
 function rank(i){return atlasCities[i].includes(q)?2:atlasCities[i].some(n=>n.startsWith(q))?1:0}
 const entry=r=>`<button data-cc="${r.cc}">${region(r.cc)} · Country</button>`
 const exact=!match&&ids.length&&rank(ids[0])===2
 out.innerHTML=(exact?item(ids[0]):'')+(match?[match]:countries.slice(0,2)).map(entry).join('')+ids.slice(exact?1:0,6).map(item).join('')||'Location not indexed. <a href="#network">Start a local study</a>'
 if(out.querySelector('a'))out.querySelector('a').onclick=()=>{chapterCity=input.value.slice(0,70);planReference=planWindow=planSpot=''}
 out.querySelectorAll('[data-cc]').forEach(b=>b.onclick=()=>country(b.dataset.cc))
 if(match){showCountry(match.cc);out.textContent=''}
 else if(exact){flyCity(ids[0]);if(!pairMode){const typed=input.value,found=out.innerHTML;pickCity(ids[0],false);input.value=typed;if(ids.length>1||countries.length){out.innerHTML=found;out.querySelectorAll('[data-cc]').forEach(b=>b.onclick=()=>country(b.dataset.cc))}}}
 }
 input.onkeydown=e=>{
 if(e.key==='Escape'){input.value='';out.textContent='';countryScope='';localData()}
 if(e.key==='Enter'&&!e.isComposing){e.preventDefault();out.querySelector('button')?.click();input.blur()}
 }
}

function singleDay(a,place){
 const times=[...a.hours.keys()].sort((a,b)=>a-b).slice(-24)
 const out=$('#regionalDay'),max=Math.max(1,...times.map(t=>a.hours.get(t)))
 const stamp=t=>new Date(t).toISOString().slice(11,16)
 out.innerHTML=`<section class="singleAir"><div class="row wrap"><strong>PM2.5 · ${place.name}</strong><small>${times.length} of 24 hours · UTC</small></div>${worldSky(times,true)}<div class="ribbon">${times.map(t=>'<b style="height:'+(5+90*a.hours.get(t)/max)+'%" title="'+stamp(t)+' UTC · '+a.hours.get(t)+' µg/m³"></b>').join('')}</div><input type="range" min="0" max="${times.length-1}" value="${times.length-1}" aria-label="Inspect regional air quality"><div class="row"><small>${stamp(times[0])}</small><small>${stamp(times.at(-1))}</small></div><output></output></section>`
 const slider=out.querySelector('input'),trace=out.querySelector('.ribbon')
 slider.oninput=()=>{const i=+slider.value,t=times[i];trace.style.setProperty('--pos',(i+.5)*100/times.length+'%');out.querySelector('output').textContent=new Date(t).toISOString().slice(0,16).replace('T',' ')+' UTC · '+a.hours.get(t)+' µg/m³';Array.from(out.querySelector('.skyTrack').children).forEach((b,j)=>b.classList.toggle('sunPick',j===i))}
 trace.onclick=e=>{const box=trace.getBoundingClientRect();slider.value=Math.floor((e.clientX-box.left)*times.length/box.width);slider.oninput()}
 slider.oninput()
}
function worldActions(){fromPair=false;actions()}
route()
