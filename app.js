const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],main=$('main'),dlg=$('dialog')
const pages=['Atlas','Radio','Insights','Actions','Research','Build','Network','Pilot'],city='https://digital.kaunas.lt/arcgis/rest/services/',gis=city+'Aplinkos_apsauga/Aplinkos_apsaugos_atviri/MapServer/16'
function hero(k,t,p){return '<div class="heroO"><h1>'+t+'</h1><p>'+p+'</p></div>'}
function link(t,l,c='link'){return '<a class="'+c+'" href="'+l+'" '+(l.startsWith('http')?'target="_blank" rel="noopener"':l.startsWith('#')?'':'download')+'>'+t+'<span aria-hidden="true" class="et-mark '+(l.startsWith('#')?'go':l.startsWith('http')?'away':'get')+'"></span></a>'}
const box=(n,t,p,b='')=>'<section class="box"><small>'+n+'</small><h3>'+t+'</h3><p>'+p+'</p>'+b+'</section>'
function feature(t,p,b,img){return '<div class="feature'+(img?'':' textFeature')+'"><div class="pad"><small>ETERIS / FIELD NOTES</small><h2>'+t+'</h2><p>'+p+'</p>'+b+'</div>'+(img?'<img src="'+img+'" alt="Prototype mounting system">':'')+'</div>'}
const sites=[['Santaka',23.8804,54.8964,'River confluence'],['Centras',23.9002,54.8957,'City centre'],['Žaliakalnis',23.9169,54.9025,'Resurrection Basilica area']]
const labels=['Noise','Illuminance','Radio · 2.4 GHz','Bird calls','Insect events','PM2.5'],colors=['#73ad54','#e3b52c','#9c7ce1','#4898ce','#f57b4c','#56bcad'],units=['dB(A)','lx','dBFS','calls/h','events/h','µg/m³']
const info=['Hourly equivalent sound level. Loud streets can mask calls.','Illuminance at a fixed angle. Check artificial light after dark.','Relative receiver level at 2.4 GHz. This depends on gain and antenna. It cannot establish exposure or harm.','Call detections per recorded hour. One bird can call repeatedly.','Camera detections per hour. Light can alter both attraction and visibility.','Fine particle concentration. Check humidity, wind and local sources.']
let otherSite=1;let demo=false,site=0,layers=[0],hour=11,z=1,dx=0,dy=0,baseW,baseH
const series=[[58,61,60,62,69,71,65,58,56,52,54,49,45,43,41,40,44,55,61,67,70,65,61,59],[39,38,34,32,28,21,15,12,10,9,9,9,7,7,7,7,8,9,13,16,24,29,33,38],[-71,-79,-72,-66,-63,-66,-74,-61,-79,-80,-72,-76,-85,-82,-84,-85,-86,-80,-71,-71,-65,-68,-72,-74],[6,4,3,7,4,9,13,7,4,2,2,1,1,0,1,0,2,6,17,23,19,10,9,7],[1,1,2,1,3,5,7,12,17,18,14,10,7,6,4,4,2,1,2,1,0,1,1,2],[8,9,10,12,15,20,25,23,17,14,12,11,10,9,8,7,8,10,14,21,24,19,14,10]]
function val(m,s,h){let v=series[m][h];return [()=>v+[-6,6,0][s],()=>v+(h>=7&&h<=17?[-6,14,2]:[-3,5,0])[s],()=>s===2&&h===11?null:v+[-6,0,5][s],()=>Math.round(v*[1.2,.4,.8][s]),()=>Math.round(v*[.6,1.3,1][s]),()=>v+[-3,7,0][s]][m]()}
const time=h=>String((h+12)%24).padStart(2,'0')+':00',fmt=v=>v===null?'N/A':v
// Each reading occupies one time interval. Missing samples interrupt the line.
function lineWidth(v,min,max){
 return Math.max(0,Math.min(1,(v-min)/(max-min)))
}
function levelLine(v,min,max,j){
 const pct=v==null?0:100*lineWidth(v,min,max)
 return `<div aria-hidden="true" class="levelLine pen${j}${v==null?' gapLine':''}" style="--level:${pct}%"><span></span></div>`
}
function band(m,s,h){
 const lo=[30,0,-100,0,0,0][m],hi=[80,50,-40,30,30,40][m]
 return '<div class="band">'+series[m].map((_,j)=>{
 const v=val(m,s,j),height=v===null?0:4+88*lineWidth(v,lo,hi)
 return `<b class="${h===j?'hit':''} ${h===-1&&studyWindow&&Math.floor(idx(j)/6)!==studyWindow-1?'outsideHours':''}" style="height:${height}%" title="${time(j)} · ${fmt(v)} ${units[m]}"></b>`
 }).join('')+'</div>'
}
const coord=(a,b)=>'left:'+(50+(a-23.9)*1375)+'%;top:'+(50-(b-54.8985)*47800/13.2)+'%;'
function atlas(){
if(!demo&&site===1)site=0
main.innerHTML=hero('Pilot / Local map','Kaunas, LT','Explore where noise, artificial light, microwave signals and fine particles overlap with wildlife activity. Start with the city archive or try a simulated day.')+
'<div class="tools"><div class="tabs mode"></div><div class="tabs metrics"></div></div><div class="columns"><div class="mapwrap"><div class="map"><div class="plane"><div class="geo noise"></div><div class="geo streets"></div><div class="grain"></div><div class="places"></div><div class="pins"></div></div><div class="compass">↑ N</div><div class="zoom"><button aria-label="Zoom in">+</button><button aria-label="Zoom out">−</button><button aria-label="Reset map">⌖</button></div><div class="legend"></div></div><div class="timeline"></div></div><aside class="panel"></aside></div><div class="row strip"><small>Streets · '+link('Kaunas GIS',city+'Bendra/Bendri_duomenys/MapServer/3')+' &nbsp; Rivers · '+link('© OpenStreetMap','https://www.openstreetmap.org/copyright')+'</small>'+link('Methods & downloads','#research')+'</div>'+
feature('When the street gets louder, do we hear fewer birds?','Explore a paired observation and see what an acoustic survey could miss.','<button class="btn" onclick="demo=true;layers=[0,3];location.hash=\'study\'">Explore the question<span aria-hidden="true" class="et-mark go"></span></button>')
$('.places').innerHTML=[['VILIJAMPOLĖ',23.885,54.906],['OLD TOWN',23.89,54.896],['NEMUNAS',23.899,54.891],['NERIS',23.893,54.902],['CENTRE',23.91,54.896],['ŽALIAKALNIS',23.913,54.908]].map(([n,a,b])=>'<span class="maplabel" aria-hidden="true" style="'+coord(a,b)+'">'+n+'</span>').join('')
$('.mode').innerHTML=['Archive · 2023','Demo · 24 h'].map((t,j)=>'<button onclick="mode('+j+')">'+t+'</button>').join('')
$('.metrics').innerHTML=labels.map((n,j)=>'<button onclick="layer('+j+')"><i style="background:'+colors[j]+'"></i>'+n+'</button>').join('')
const area=$('.map');let start
area.onpointerdown=e=>{if(e.target.closest('button'))return;start=[e.clientX-dx,e.clientY-dy];area.setPointerCapture(e.pointerId)}
area.onpointermove=e=>{if(start){dx=e.clientX-start[0];dy=e.clientY-start[1];place()}}
area.onpointerup=area.onpointercancel=()=>start=null
all('.zoom button').forEach((b,j)=>b.onclick=()=>{let prev=z;z=j===2?1:Math.min(4,Math.max(1,z*(j?1/1.4:1.4)));dx=j===2?0:dx*z/prev;dy=j===2?0:dy*z/prev;place()})
refresh();place()
}
function place(){
if(!$('.plane'))return
let w=$('.map').clientWidth,h=$('.map').clientHeight
baseW=Math.max(w,h*1.515);baseH=baseW*.66
const cap=(v,l)=>Math.max(-l,Math.min(l,v))
dx=cap(dx,Math.max(0,(baseW*z-w)/2));dy=cap(dy,Math.max(0,(baseH*z-h)/2))
$('.plane').style.cssText='width:'+baseW+'px;height:'+baseH+'px;transform:translate('+((w-baseW*z)/2+dx)+'px,'+((h-baseH*z)/2+dy)+'px) scale('+z+');--inv:'+1/z
$('.map').style.touchAction=z>1?'none':'pan-y'
}
window.addEventListener('resize',place)
function mode(v){silence();demo=!!v;layers=demo?[layers[0],layers[0]===3?1:3]:[0];if(!demo&&site===1)site=0;z=1;dx=dy=0;refresh();place()}
function layer(j){silence();if(!demo)layers=[j];else if(layers.includes(j)){if(layers.length>1)layers=layers.filter(x=>x!==j)}else layers=[layers[0],j];refresh()}
function choose(j){silence();site=j;refresh();if(z>1||$('.map').clientWidth<430){dx=-(sites[j][1]-23.9)*13.75*baseW*z;dy=(sites[j][2]-54.8985)*47800/1320*baseH*z;place()}}
function refresh(){
if($(".inCity"))return renderCity()
all('.mode button').forEach((b,j)=>pressed(b,j===+demo));all('.metrics button').forEach((b,j)=>pressed(b,layers.includes(j)))
const m=layers[0],s=sites[site],archive=!demo&&m===0
$('.noise').hidden=!archive
$('.legend').innerHTML=archive?'2023 · Night noise / DB_LOW<div class="ramp"></div>32 &nbsp; · &nbsp; model class &nbsp; · &nbsp; 72':demo?'DEMO / '+layers.map(j=>labels[j]+' ('+units[j]+')').join(' + ')+'<br>'+time(hour)+' local · dash = missing':'Proposed sites · no local readings'
$('.pins').innerHTML=sites.map(([n,a,b],j)=>!demo&&j===1?'':'<button onclick="choose('+j+')" class="pin '+(site===j?'sel':'')+'" style="'+coord(a,b)+'"><b>'+(demo?layers.map(k=>'<i style="background:'+colors[k]+'"></i>'+fmt(val(k,j,hour))).join('<span class="sep">·</span>'):archive?'42':'N/A')+'</b><em>'+n+'</em></button>').join('')
let focusLocation=document.activeElement?.matches('.panel select');$('.panel').innerHTML='<div class="row"><span class="tag '+(demo?'demo':'')+'">'+(demo?'Simulated data':'Archive · proposed site')+'</span><small>'+(demo?time(hour):'2023')+'</small></div><div><h2>'+s[0]+'</h2><small>'+s[3]+' · '+s[2]+' N '+s[1]+' E</small></div><select aria-label="Location" onchange="choose(+this.value)">'+sites.map(([n],j)=>!demo&&j===1?'':'<option value="'+j+'" '+(j===site?'selected':'')+'>View '+n+'</option>').join('')+'</select>'+
(demo?layers.map(k=>'<div class="divider"><div class="row"><span><i style="background:'+colors[k]+'"></i> '+labels[k]+'</span><strong>'+ (val(k,site,hour)===null?'No data':val(k,site,hour)+' '+(k===3&&val(k,site,hour)===1?'call/h':units[k]))+'</strong></div>'+band(k,site,hour)+'<p>'+info[k]+'</p></div>').join('')+'<p>Choose up to two layers. Each strip has its own scale.</p>'+link(layers.length===2?'Investigate this pair':'Compare with another signal','#study','btn'):
archive?'<div class="divider"><small>Night noise · all sources</small><div class="num">42 <span>DB_LOW</span></div></div><p>The city model places both study sites in the same noise class. This is a map code, not a sensor reading.</p><div class="guide"><b>What can we check?</b><p>Measure both sites at the same hour. Do their sound levels and bird calls differ?</p></div><button class="btn" onclick="mode(1)">Try a 24-hour comparison<span aria-hidden="true" class="et-mark go"></span></button>':
'<h3>'+labels[m]+' · No local series</h3><p>'+['','Measure local light in lux at a fixed height and angle after dark.','A receiver, antenna, gain settings and local calibration are still needed.','Regional radar covers a larger area. It cannot locate a bird above this point.','A fixed camera and consistent observation time would let us compare detection rates.','Use a co-located PM2.5 sensor. A regional model cannot resolve this point.'][m]+'</p><p>Missing data does not mean zero activity.</p>'+link('See research gaps','#research')+'<button class="btn" onclick="mode(1);layers=['+m+', '+(m===1?4:1)+'];refresh()">Explore simulated data<span aria-hidden="true" class="et-mark go"></span></button>')
if(demo){
 if(site===otherSite)otherSite=(site+1)%3
 $('.panel').insertAdjacentHTML('beforeend',`<div class="divider"><small>Compare sites · ${time(hour)} · simulation</small><h3>${s[0]} vs.</h3><select aria-label="Comparison site" onchange="otherSite=+this.value;refresh()">${sites.map(([n],i)=>i===site?'':'<option value="'+i+'" '+(otherSite===i?'selected':'')+'>'+n+'</option>').join('')}</select>${layers.map(k=>{
 let a=val(k,site,hour),b=val(k,otherSite,hour)
 return '<p>'+labels[k]+' · '+fmt(a)+' vs '+fmt(b)+' '+units[k]+'<br><b>'+(a===null||b===null?'Missing reading':a===b?'Same value':s[0]+' is '+Math.abs(a-b)+' '+units[k]+(a>b?' higher':' lower'))+'</b></p>'
 }).join('')}<p>Detection counts can change with visibility or background noise. A difference alone cannot explain why.</p></div>`)
}
if(focusLocation)$('.panel select').focus({preventScroll:true});if(!demo){$('.timeline').innerHTML='';return}
if(!$('#hour'))$('.timeline').innerHTML='<div class="row"><small>Simulated day · Kaunas</small><strong id="hourText"></strong></div><div id="localSky"></div><input id="hour" aria-label="Hour of simulated day" type="range" min="0" max="23" oninput="silence();hour=+this.value;refresh()"><div class="row tick"><span>12:00</span><span>18:00</span><span>00:00</span><span>06:00</span><span>12:00</span></div><div class="row soundbar"><a class="outline" href="#radio">Station sounds</a><span id="hint" class="note"></span></div>'
$('#localSky').innerHTML=demoSky(site,-1,12);markSun('#localSky',idx(hour),12)
$('#hint').textContent=labels[m]+' · Simulated hourly readings';$('#hour').value=hour;$('#hourText').textContent=time(hour)+' – '+time(hour+1)
}
function pressed(b,v){b.classList.toggle('on',v);b.setAttribute('aria-pressed',v)}
let pair=[0,3],studyWindow=0
const windowsAir=['All day','00:00–06:00','06:00–12:00','12:00–18:00','18:00–24:00']
function studyRows(){return samples().sort((a,b)=>a[0].localeCompare(b[0])).filter(r=>!studyWindow||Math.floor(parseInt(r[0],10)/6)===studyWindow-1)}
function groupMean(g,k){
 const power=k===0||k===2
 const mean=g.reduce((s,r)=>s+(power?10**(r[2]/10):r[2]),0)/g.length
 return (power?10*Math.log10(mean):mean).toFixed(1)
}
function checkPair(pair){
 const notes=[
 'Background noise can hide calls. Check a sample of recordings from quiet and noisy hours for missed detections.',
 'Lux includes daylight. Check the sunset time before reading artificial light. Record sensor angle and shielding.',
 'dBFS is relative to the receiver. Match antenna, gain and bandwidth. A peak cannot establish exposure or wildlife harm.',
 'One bird can call repeatedly. Silence is not absence. Calls alone cannot establish flight height or migration.',
 'An event is a camera detection. Repeat visits and changing visibility can alter the count. Keep the field of view and valid minutes consistent.',
 'Wind and humidity matter. Check two particle sensors side by side before separating them. A regional model cannot identify a street source.'
 ]
 return '<details class="airChecks" open><summary>What could affect this comparison?</summary>'+pair.map(k=>'<p><b>'+labels[k]+'</b> · '+notes[k]+'</p>').join('')+'</details>'
}
function insights(){
pair=demo?(layers.length===2?[...layers]:[layers[0],layers[0]===3?0:3]):[0,3]
main.innerHTML=hero('Kaunas / Simulated day','Do two signals move together?','Choose a pair. A correlation describes a pattern in these hours. It cannot establish a cause.')+
'<div class="filters"><label>Location<select id="where" aria-label="Study location">'+sites.map(([n],j)=>'<option value="'+j+'">'+n+'</option>').join('')+'</select></label><div id="pair">'+pair.map((v,k)=>'<label>'+(k?'Compare with':'Group by')+'<select>'+labels.map((n,j)=>'<option value="'+j+'" '+(v===j?'selected':'')+'>'+n+'</option>').join('')+'</select></label>').join('<span aria-hidden="true">×</span>')+'</div><button class="outline" onclick="demo=true;layers=[...pair];location.hash=\'local\'">Pilot map<span aria-hidden="true" class="et-mark go"></span></button></div><div class="windowPick"><label>Local hours<select id="hourBlock">'+options(windowsAir,studyWindow)+'</select></label><p>Change the time window to check whether the pattern holds. Local clock hours are not sunrise or sunset times.</p></div><div id="result"></div>'
$('#hourBlock').onchange=e=>{studyWindow=+e.target.value;result()};$('#where').value=site;$('#where').onchange=e=>{site=+e.target.value;result()}
all('#pair select').forEach((el,k)=>el.onchange=()=>{let j=+el.value;if(j===pair[1-k])pair.reverse();else pair[k]=j;all('#pair select').forEach((b,i)=>b.value=pair[i]);result()});result()
}
function samples(){return series[0].map((_,h)=>[time(h),...pair.map(m=>val(m,site,h))])}
const measures=["Sound level","Illuminance","2.4 GHz receiver level","Bird calls","Insect detections","PM2.5 concentration"]
function result(){
demo=true;layers=[...pair];
let [a,b]=pair,selected=studyRows(),rows=selected.filter(r=>!r.includes(null)).sort((u,v)=>u[1]-v[1]),n=Math.max(1,Math.floor(rows.length/4))
const lo=rows.filter(r=>r[1]<=rows[n-1][1]),hi=rows.filter(r=>r[1]>=rows[rows.length-n][1])
const groups=lo.at(-1)[1]>=hi[0][1]?'<p>Matching values overlap both groups. Choose another period or grouping variable.</p>':'<div class="means">'+[lo,hi].map((g,j)=>'<div><span>'+(j?'Highest':'Lowest')+' readings · '+g.length+' h</span><strong>'+groupMean(g,b)+' <span>'+units[b]+'</span></strong><span>'+labels[a]+' · '+g[0][1]+(g[0][1]===g.at(-1)[1]?'':' to '+g.at(-1)[1])+' '+units[a]+'</span></div>').join('')+'</div><p>Lowest and highest quarters, rounded down to whole hours with ties included. '+(b===0?'Equal-hour energy average.':b===2?'Relative power averaged at fixed gain.':'Arithmetic mean.')+'</p>'
const is=k=>pair.includes(k),desc=is(2)?['Can the receiver be trusted?','Receiver settings can shift the signal. Repeat with a calibrated reference, a documented band and fixed gain. Do not infer a biological effect.','An RF specialist checks the antenna, bandwidth and instrument noise before any ecological comparison.']:is(5)?['Are particle peaks local?','Wind and humidity may affect both readings and activity. An overlap is not evidence of harm.','An air quality specialist compares a reference monitor and traffic times before proposing a trial.']:is(3)&&is(0)?['Are calls being masked?','Traffic may cover quiet calls. A change in detections can occur even if the birds stay.','An acoustician can add known calls to copies of quiet and noisy recordings offline, then compare how many the detector recovers.']:is(1)?['Does the pattern simply follow sunset?','Light and activity both follow sunset. Weather and the hour of night can explain the same pattern.','Compare matched hours on several nights and at a second site before reading a link. A match in timing does not show cause.']:['Does the pattern repeat?','Time of day, temperature and observation effort can shift both values.','Repeat the observations across multiple nights with equal recording effort and a second site.']
$('#result').innerHTML='<div class="grid"><div class="box"><small>01 / '+sites[site][0]+' · simulation</small><h2>Full day · two signals</h2>'+demoSky(site,-1,12)+pair.map(k=>'<div style="width:100%"><div class="row"><b>'+labels[k]+'</b><span class="scale">'+['30–80','0–50','−100…−40','0–30','0–30','0–40'][k]+' '+units[k]+'</span></div>'+band(k,site,-1)+'<div class="row tick"><span>Noon</span><span>Midnight</span><span>Noon</span></div></div>').join('')+'</div><div class="box"><small>02 / '+windowsAir[studyWindow]+' · simulated</small><h2>'+measures[b]+' by '+measures[a].toLowerCase()+'</h2>'+groups+'<button class="outline" id="csv">Download selected hours CSV<span aria-hidden="true" class="et-mark get"></span></button></div></div>'+checkPair(pair)+feature(desc[0],desc[1],'<button class="btn" onclick="caseFromPair()">Open a review<span aria-hidden="true" class="et-mark go"></span></button>')+'<details><summary>How to check this in the field</summary><p>'+desc[2]+'</p><p>Document the intervention, recording effort, weather, missing hours and uncertainty. Report changes in exposure separately from changes in wildlife detections.</p></details><details><summary>Inspect selected hours and gaps</summary><div class="table"><table><tr><th>Local</th>'+pair.map(k=>'<th>'+labels[k]+' · '+units[k]+'</th>').join('')+'</tr>'+selected.map(r=>'<tr>'+r.map(v=>'<td>'+fmt(v)+'</td>').join('')+'</tr>').join('')+'</table></div></details>'
$('#result .box').insertAdjacentHTML('beforeend',relationship(rows.map(r=>r.slice(1)),windowsAir[studyWindow]+' · '+(selected.length-rows.length)+' missing · simulated'))
$('#csv').onclick=()=>save('ETERIS-DEMO.csv','status,site,local_hour,'+pair.map(k=>labels[k]+' '+units[k]).join(',')+'\n'+selected.map(r=>'SIMULATED,'+sites[site][0]+','+r.join(',')).join('\n'))
}
function save(name,content){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
const pagesURL='https://mariusasmantavicius-commits.github.io/eteris-web/'
const gisFiles=[['Demo stations','Points, simulated','data/eteris-demo-stations.geojson'],['Kaunas night noise sites','Points, modelled','data/eteris-kaunas-noise-sites.geojson']]
// Every layer that the Atlas and the older tools draw, with its source. Keep it in step with docs/DATA-SOURCES.md.
function resSources(){
 const a=(u,t)=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`,R=[
 [T('Bird, bat and insect calls, sound, light','Paukščių, šikšnosparnių ir vabzdžių balsai, garsas, šviesa'),a('https://www.birdweather.com','BirdWeather'),T('Names given by a computer, sensors without calibration','Kompiuterio atpažinti vardai, nekalibruoti jutikliai'),T('11,184 public stations on 28 December 2026, most of them in North America and Europe','11 184 viešos stotys 2026 m. gruodžio 28 d., daugiausia Šiaurės Amerikoje ir Europoje'),T('Last hour, up to 14 days back','Paskutinė valanda, iki 14 dienų atgal')],
 [T('Migration routes','Migracijos keliai'),a('https://doi.org/10.15468/vnwmrx','BirdMap')+', CC BY-NC 4.0, '+a('https://ipt.inbo.be','INBO')+', CC0',T('Tracking devices on birds','Siųstuvai ant paukščių'),T('49 birds of 16 species, Europe and Africa','49 paukščiai, 16 rūšių, Europa ir Afrika'),T('2006 to 2025','2006–2025 m.')],
 [T('Night migration','Naktinė migracija'),a('https://aloftdata.eu','Aloft'),T('Estimate from weather radars. It cannot name a species','Orų radarų įvertis. Rūšies jis neatpažįsta'),T('64 radars in Europe','64 radarai Europoje'),T('59 nights of April and October 2026','59 naktys, 2026 m. balandis ir spalis')],
 [T('One species, by month','Viena rūšis pagal mėnesius'),a('https://www.gbif.org','GBIF'),T('Records of people and institutions','Žmonių ir institucijų įrašai'),T('Worldwide, uneven','Visas pasaulis, netolygiai'),T('All years together','Visi metai kartu')],
 [T('Animals in a city','Gyvūnai mieste'),a('https://www.gbif.org','GBIF'),T('Records of people with an exact place','Žmonių įrašai su tikslia vieta'),T('Where people record, 8 km around the centre','Ten, kur žmonės fiksuoja, 8 km aplink centrą'),T('Last five years','Paskutiniai penkeri metai')],
 [T('Street noise in a city','Gatvių triukšmas mieste'),T('This project, from ','Šis projektas pagal ')+a('https://www.openstreetmap.org/copyright','OpenStreetMap'),`<b>${T('Estimate','Įvertis')}</b>${T(' from the class of street and the distance',' pagal gatvės rūšį ir atstumą')}`,T('Worldwide','Visas pasaulis'),T('No traffic counts','Be eismo duomenų')],
 [T('Street lamps','Gatvių žibintai'),a('https://opendata.paris.fr/explore/dataset/eclairage-public/','Ville de Paris')+', ODbL',T('List of the city','Miesto sąrašas'),T('Paris','Paryžius'),T('As published','Kaip skelbiama')],
 [T('Dust and nitrogen dioxide','Dulkės ir azoto dioksidas'),a('https://open-meteo.com/en/docs/air-quality-api','Copernicus, Open-Meteo'),T('Model','Modelis'),T('Every 11 km in Europe, every 44 km elsewhere','Europoje kas 11 km, kitur kas 44 km'),T('Every hour','Kas valandą')],
 [T('Temperature, wind, humidity','Temperatūra, vėjas, drėgmė'),a('https://github.com/open-meteo/open-data','NOAA GFS, Open-Meteo'),T('Model','Modelis'),T('Worldwide, every 13 km','Visas pasaulis, kas 13 km'),T('Every hour','Kas valandą')],
 [T('Rain radar','Lietaus radaras'),a('https://www.rainviewer.com','RainViewer'),T('Weather radars','Orų radarai'),T('Where radars exist','Ten, kur yra radarų'),T('Two hours, every ten minutes','Dvi valandos, kas dešimt minučių')],
 [T('City lights and haze from space','Miestų šviesos ir migla iš kosmoso'),a('https://earthdata.nasa.gov','NASA Black Marble, MODIS'),T('Satellite','Palydovas'),T('Worldwide, 500 m to 10 km','Visas pasaulis, nuo 500 m iki 10 km'),T('Lights of 2016, haze of the last 14 days','Šviesos 2016 m., migla paskutinių 14 dienų')],
 [T('Streets, buildings, parks, water','Gatvės, pastatai, parkai, vanduo'),a('https://www.openstreetmap.org/copyright','OpenStreetMap')+', '+a('https://openfreemap.org','OpenFreeMap'),T('Map made by volunteers','Savanorių žemėlapis'),T('Worldwide','Visas pasaulis'),T('Updated often','Dažnai atnaujinama')],
 [T('Relief and city borders','Reljefas ir miestų ribos'),a('https://github.com/tilezen/joerd/blob/master/docs/attribution.md','Terrain Tiles')+', '+a('https://www.geoboundaries.org','geoBoundaries'),T('Survey and official borders','Matavimai ir oficialios ribos'),T('Relief worldwide, borders of 109 cities','Reljefas visur, 109 miestų ribos'),T('Fixed','Nekinta')],
 [T('Names of towns','Miestų pavadinimai'),a('https://www.geonames.org','GeoNames')+', CC BY 4.0',T('Register of places','Vietovių sąrašas'),T('58,661 places with 5,000 people and more','58 661 vietovė, kur gyvena bent 5 000 žmonių'),T('Fixed','Nekinta')],
 [T('Open sensors of volunteers','Atviri savanorių jutikliai'),'Smart Citizen, Sensor.Community',T('Measured, not calibrated','Išmatuota, nekalibruota'),T('Where volunteers keep them','Ten, kur juos prižiūri savanoriai'),T('Minutes','Minutės')],
 [T('Noise at night','Nakties triukšmas'),T('Kaunas municipality, 2023','Kauno savivaldybė, 2023 m.'),T('Model','Modelis'),T('Kaunas','Kaunas'),T('Fixed','Nekinta')],
 [T('Recordings in the field guide','Žinyno įrašai'),`<a href="wildlife/CREDITS.txt">${T('Authors by name','Nurodyti autoriai')}</a>`,T('Recorded elsewhere','Įrašyta kitur'),T('Three clips','Trys įrašai'),T('Not from a station','Ne iš stoties')],
 [T('ETERIS stations, radio waves','ETERIS stotys, radijo bangos'),T('This project','Šis projektas'),`<b>${T('Simulated','Simuliuota')}</b>`,T(`${NET.length} cities`,`${NET.length} miestai`),T('Not real','Netikra')]]
 return `<div class="aboutTable" role="region" aria-label="${T('Data sources','Duomenų šaltiniai')}" tabindex="0"><table class="resS"><thead><tr>${[T('Layer','Sluoksnis'),T('Source','Šaltinis'),T('What it is','Kas tai'),T('Where','Kur galioja'),T('When','Kada')].map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${R.map(r=>`<tr><th scope="row">${r[0]}</th>${r.slice(1).map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
}
function research(){
main.innerHTML=hero('Research / For scientists','What can this data support?','Sources, quality labels, methods and downloads. A regional estimate, a local sensor and a wildlife detection describe different things.')+
`<nav class="resNav" aria-label="On this page"><a href="#res-sources">Sources</a><a href="#res-quality">Quality labels</a><a href="#res-methods">Methods</a><a href="#res-data">Data and formats</a><a href="#res-gis">GIS</a><a href="#res-cite">Evidence and citing</a></nav>
<div class="resET">
<section id="res-sources" class="resBlock"><small>01 / Sources</small><h2>Where each layer comes from</h2>
${resSources()}
<div class="row wrap">${link('Check a station','#station')}${link('Check coverage','#coverage')}${link('Kaunas GIS',gis)}${link('Open-Meteo air quality','https://open-meteo.com/en/docs/air-quality-api')}</div></section>
<section id="res-quality" class="resBlock"><small>02 / Quality</small><h2>Labels used on every record</h2>
<dl class="resDl"><div><dt>Measured</dt><dd>A sensor took the reading at a known place and time.</dd></div><div><dt>Modelled</dt><dd>A computer model estimated it. It can miss a street or a courtyard.</dd></div><div><dt>Simulated</dt><dd>Invented for the prototype. Not evidence.</dd></div><div><dt>Reference</dt><dd>A recording made elsewhere to show what a species sounds like.</dd></div><div><dt>Automated or reviewed</dt><dd>A model suggested the name, or a person checked it. A score is not a probability.</dd></div><div><dt>Gap</dt><dd>No reading. Missing is never shown as zero.</dd></div></dl>
<p>A bird call or insect detection is an event, not a count of animals or a migration. A microphone cannot tell you how high a bird flew.</p></section>
<section id="res-methods" class="resBlock"><small>03 / Methods</small><h2>Comparing fairly</h2>
${effortPanel()}
<details><summary>How to test a correlation</summary><p>We use Pearson’s r for matched observations. It runs from −1 to +1 and describes linear association. A daily cycle, weather or sensor placement can affect both series. Check raw readings, missing hours and sampling effort. Repeat on comparable days and include an unchanged site.</p><p>Report environmental changes separately from wildlife responses. Give the site operator a proposed change, a named reviewer and a date to measure again.</p></details>
<details><summary>Radio receiver protocol</summary><p>Document location, antenna, calibration, frequency, bandwidth and gain. Receiver power and field strength are different measures. No live Kaunas radio-frequency station is linked.</p><div class="row wrap">${link('Experimental evidence','https://doi.org/10.1038/nature13290')}</div></details>
<details><summary>Regional radar archive</summary><div class="section"><p>Radar estimates of airborne animal density for two nights in 2026. Each row summarises available height–time cells from 18:00 to 04:00 UTC. Coverage varies. These are regional observations, not local bird counts.</p><div class="table"><table><tr><th>Radar</th><th>Night</th><th>Valid cells</th><th>Median animals/km³</th></tr>${[['Vilnius','15 Sep',325,'0.73'],['Vilnius','01 Oct',357,'0.70'],['Laukuva','15 Sep',171,'0.48'],['Laukuva','01 Oct',328,'2.43']].map(([n,t,v,d])=>'<tr><td>'+n+'</td><td>'+t+'</td><td>'+v+' / 360</td><td>'+d+'</td></tr>').join('')}</table></div><div class="tools wrap">${link('Radar summary CSV','ETERIS-regional-radar-summary.csv')}${link('Analysis script','ETERIS-radar-analysis.py')}${link('Aloft','https://aloftdata.eu/faq/')}</div></div></details></section>
<section id="res-data" class="resBlock"><small>04 / Data</small><h2>Download and share</h2>
<p>Each CSV row carries its time zone, units, station type, sampling effort, calibration status and quality flags. Share a record with a station ID, timestamp with time zone, instrument, method, units, quality flags, effort and reuse terms. Withhold sensitive species coordinates and identifiable recordings.</p>
<div class="row wrap">${link('Detection archive (CSV)','#library','btn')}${link('Field record template','field-record.example.csv','outline')}${link('Feed specification','feed.txt','outline')}</div></section>
<section id="res-gis" class="resBlock"><small>04b / GIS</small><h2>Use it in GIS</h2>
<p>Spatial files use GeoJSON in WGS 84 (EPSG:4326), longitude then latitude. Load the link directly or download the file. Demo layers are simulated or modelled and say so in their properties.</p>
<div class="aboutTable" role="region" aria-label="GIS files" tabindex="0"><table><thead><tr><th scope="col">Layer</th><th scope="col">Type</th><th scope="col">Link</th></tr></thead><tbody>${gisFiles.map(([n,t,f])=>`<tr><th scope="row">${n}</th><td>${t}</td><td><code class="gisUrl">${pagesURL+f}</code> <button class="outline gisCopy" data-u="${pagesURL+f}">Copy link</button> ${link('Download',f,'outline')}</td></tr>`).join('')}</tbody></table></div>
<details><summary>How to open in QGIS, ArcGIS, R or Python</summary><ul class="gisHow"><li><b>QGIS:</b> Layer, Add Layer, Add Vector Layer. Paste the link or pick the file. Set the project CRS to EPSG:4326.</li><li><b>ArcGIS Online or Pro:</b> Add, Add Layer from URL or from file, type GeoJSON.</li><li><b>R:</b> <code>sf::st_read("link")</code></li><li><b>Python:</b> <code>geopandas.read_file("link")</code></li><li><b>Web maps:</b> Leaflet <code>L.geoJSON</code> or MapLibre accept the same link.</li></ul></details>
<p>Detections from the Radio archive also download as GeoJSON or as CSV with <code>latitude</code> and <code>longitude</code>. Demo locations are city level. A real station should publish a coarse location unless the owner agrees to more.</p>
<div class="row wrap">${link('Open detection archive','#library','btn')}</div></section>
<section id="res-cite" class="resBlock"><small>05 / Evidence</small><h2>Evidence base and citing</h2>
<p>The evidence review lists the studies behind each design choice and what they cannot show. Credit for documentation: “ETERIS, Open Urban Ecological Observatory” by Marius A. and Mindaugas N., CC BY 4.0.</p>
<div class="row wrap">${link('Evidence review','ETERIS-scientific-evidence.md')}${link('Field audit','ETERIS-field-audit.md')}${link('Report a record or a problem','https://github.com/mariusasmantavicius-commits/eteris-web/issues/new','outline')}</div></section></div>`
all('.gisCopy').forEach(b=>b.onclick=()=>{const u=b.dataset.u,done=()=>{b.textContent='Copied'};try{navigator.clipboard.writeText(u).then(done,()=>{b.textContent='Select the link above'})}catch(e){b.textContent='Select the link above'}})
}
let stream,ac,timer,gen=0
function stopInput(){gen++;clearInterval(timer);stream?.getTracks().forEach(t=>t.stop());stream=null;ac?.close();ac=null}
dlg.onclose=stopInput;$('.close').onclick=()=>dlg.close()
function openDataInputs(){silence();stopDay();stopHome();
let trace=[];$('#modal').innerHTML='<small>Data inputs / This browser</small><h2>Check a sensor or microphone</h2><p>Measure relative microphone level on this device. No recordings are saved or sent. The result is not calibrated street noise.</p><div id="meter"></div><strong id="level" aria-live="off">Microphone off</strong><div class="row wrap"><button class="btn" id="mic">Start microphone</button><button class="outline" id="capture" disabled>Save levels<span aria-hidden="true" class="et-mark get"></span></button></div><p id="count">Local levels only · up to 60 seconds</p><div class="divider"><h3>Compare a station feed</h3><p>A public HTTPS feed refreshes every minute. Compare readings from the last 24 hours at matching timestamps. Nothing is added to the atlas.</p></div><form id="remote"><input aria-label="Public feed URL" type="url" required placeholder="https://…/observations.json"><button class="outline">Read feed</button> '+link('Format','feed.txt')+'</form><div id="readings" role="status"></div><button class="outline" id="disconnect">Stop inputs</button>'
dlg.showModal();$('#capture').onclick=()=>save('ETERIS-device.csv','timestamp_utc,rms_dbfs,instrument,status\n'+trace.map(r=>r.join(',')+',browser_microphone,uncalibrated').join('\n'))
$('#disconnect').onclick=()=>{$('#feedPairs')?.remove();feedChoice=0;stopInput();$('#level').textContent='Microphone off';$('#readings').textContent='Disconnected';$('#meter').innerHTML='';$('#mic').textContent='Start microphone'}
$('#mic').onclick=async()=>{
if(stream){$('#disconnect').click();return}
$('#disconnect').click();const k=gen
try{
let ctx=new AudioContext();ac=ctx;await ctx.resume()
let st=await navigator.mediaDevices.getUserMedia({audio:{autoGainControl:false,echoCancellation:false,noiseSuppression:false}})
if(gen!==k){st.getTracks().forEach(t=>t.stop());return}
trace=[];stream=st;let analyzer=ctx.createAnalyser();analyzer.fftSize=4096;ctx.createMediaStreamSource(stream).connect(analyzer)
let buf=new Float32Array(4096),a=Array(60).fill(null);$('#mic').textContent='Stop microphone';$('#readings').textContent=''
timer=setInterval(()=>{analyzer.getFloatTimeDomainData(buf);let db=10*Math.log10(Math.max(1e-9,buf.reduce((s,v)=>s+v*v,0)/4096));trace.push([new Date().toISOString(),db.toFixed(2)]);if(trace.length>600)trace.shift();$('#capture').disabled=false;$('#count').textContent=trace.length+' local samples · uncalibrated · up to 60 s';a.shift();a.push(db+90);$('#level').textContent=db.toFixed(1)+' dBFS · last 6 s';$('#meter').innerHTML=a.map(v=>'<b style="height:'+(v===null?0:2+v*.72)+'px"></b>').join('')},100)
}catch{if(gen===k){stopInput();$('#level').textContent='Microphone unavailable. Check site permissions or use the local listening kit in Build.'}}
}
$('#remote').onsubmit=e=>{
e.preventDefault();$('#disconnect').click();let url=new URL(e.target.elements[0].value),k=gen,out=$('#readings')
if(url.protocol!=='https:'||url.username||url.password){out.textContent='Use a public HTTPS address.';return}
async function poll(){if(gen!==k)return;out.textContent='Checking feed…';try{
let res=await fetch(url,{credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(12000)})
if(!res.ok)throw Error();let data=await res.json();if(gen!==k)return
$('#feedPairs')?.remove();let records=recent(data,Date.now());out.style.whiteSpace='pre-line';out.style.overflowWrap='anywhere';out.textContent=records.length?data.station+' · provider data, unverified\n'+records.map(r=>r.metric+' · '+r.value+' '+r.unit+' · '+r.method+' · '+new Date(r.time).toLocaleString()).join('\n'):'No valid readings within 24 hours.';if(records.length)compareFeed(out,data,Date.now())
}catch{if(gen===k)$('#feedPairs')?.remove();if(gen===k)out.textContent='Feed unavailable. Check the URL, JSON format and cross-origin access. Retrying in one minute.'}}
poll();timer=setInterval(poll,60000)
}
}
function recent(d,now){
if(typeof d.station!=='string'||!d.station.trim()||!Array.isArray(d.observations))throw Error()
return labels.map((n,j)=>d.observations.filter(r=>r&&(r.metric===['sound','light','microwaves','birds','insects','pm25'][j])&&r.unit===units[j]&&Number.isFinite(r.value)&&(j===0||j===2||r.value>=0)&&typeof r.method==='string'&&r.method.trim()&&/(Z|[+-]\d\d:\d\d)$/.test(r.time)&&Date.parse(r.time)<=now&&Date.parse(r.time)>=now-86400000).sort((a,b)=>Date.parse(b.time)-Date.parse(a.time))[0]).filter(Boolean)
}
function wait(){}
function silence(){document.querySelectorAll('audio').forEach(el=>el.pause())}
