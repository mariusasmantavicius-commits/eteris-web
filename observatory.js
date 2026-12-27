// Atlas: one map for everything. Real open data first. Simulated ETERIS nodes are always labelled.
const OBS={map:null,defs:null,layers:{},items:{bw:[],sck:[],sc:[],sim:[]},state:{},sel:null,cmp:[null,null],gen:0,dets:[],range:1,tod:'all',q:'',audio:null,sp:null,spMap:null,hits:null,sel_ring:null,gbif:null,timer:0}
const obsDay=d=>new Date(Date.now()-d*864e5).toISOString().slice(0,10)
const obsText=s=>String(s??'').replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim()
const obsRasters={
 nightc:{name:'Artificial light, cloud-free',src:'NASA Black Marble, 2016 composite',layer:'VIIRS_Black_Marble',lvl:8,ext:'png',op:.75,color:'#c9a227',static:1,about:'Light from lamps and buildings seen from space. Clouds, moon and aurora are removed. One fixed image from 2016, so it shows where light was, not today. It is not sky brightness.'},
 night:{name:'Night lights, daily',src:'NASA VIIRS, NOAA-20, daily',layer:'VIIRS_NOAA20_DayNightBand_At_Sensor_Radiance',lvl:8,ext:'png',op:.6,color:'#e0a100',about:'Yesterday from space. Clouds and moonlight show too. Good for change, not for exact light levels.'},
 aod:{name:'Air haze (aerosol)',src:'NASA MODIS, daily',layer:'MODIS_Combined_Value_Added_AOD',lvl:6,ext:'png',op:.75,color:'#a0522d',about:'Particles in the whole air column. This is not the same as PM2.5 at street level.'}
}
const obsDefs=[
 ['Sensors',[
 ['bw','Bird listening stations','BirdWeather','real','#1a7f5a','Acoustic stations that name birds from sound. Solid dots reported in the last 24 hours, pale dots in the last 7 days.'],
 ['sck','Smart Citizen kits','Smart Citizen','real','#3b5bdb','Open kits for noise, light, air and weather. Reporting in the last 7 days.'],
 ['sc','Air sensors (zoom in)','Sensor.Community','real','#d9480f','Dust sensors built by volunteers. Loads at city zoom.'],
 ['sim','ETERIS example nodes','ETERIS','sim','#b74017','Simulated. Shows where a node would report. No real data.']]],
 ['Satellite and weather',[
 ['nightc','Artificial light, cloud-free','NASA Black Marble','real','#c9a227',obsRasters.nightc.about],
 ['night','Night lights, daily','NASA VIIRS','real','#e0a100',obsRasters.night.about],
 ['aod','Air haze (aerosol)','NASA MODIS','real','#a0522d',obsRasters.aod.about],
 ['rain','Rain radar','RainViewer','real','#2b6cb0','Rain and snow now. Weather affects calls and flights.']]]
]
const obsSimNames=[['Common blackbird','Turdus merula'],['Great tit','Parus major'],['House sparrow','Passer domesticus'],['Eurasian magpie','Pica pica'],['Rock pigeon','Columba livia'],['Eurasian tree sparrow','Passer montanus'],['Large-billed crow','Corvus macrorhynchos'],['Brown-eared bulbul','Hypsipetes amaurotis']]
const obsHaversine=(a,b,c,d)=>{const r=Math.PI/180,x=Math.sin((c-a)*r/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin((d-b)*r/2)**2;return 12742*Math.asin(Math.sqrt(x))}
const obsPM=v=>v==null?'#8a948d':v<=5?'#1a7f5a':v<=15?'#74b816':v<=35?'#f08c00':v<=75?'#d9480f':'#a61e4d'
const obsPMText=v=>v==null?'#4b564f':v<=5?'#0e5a3d':v<=15?'#3f7d0b':v<=35?'#8a5200':v<=75?'#b23c0a':'#a61e4d'
const obsRand=seed=>{let t=seed>>>0;return()=>{t+=0x6D2B79F5;let r=Math.imul(t^t>>>15,1|t);r^=r+Math.imul(r^r>>>7,61|r);return((r^r>>>14)>>>0)/4294967296}}
async function bwQ(query){
 const r=await fetch('https://app.birdweather.com/graphql',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({query})})
 if(!r.ok)throw new Error('BirdWeather '+r.status)
 const j=await r.json();if(!j.data&&j.errors)throw new Error(j.errors[0].message);return j.data
}
const getJ=async u=>{const r=await fetch(u);if(!r.ok)throw new Error(u.split('/')[2]+' '+r.status);return r.json()}
function obsLeaflet(){return new Promise((ok,no)=>{
 if(window.L)return ok()
 if(!document.querySelector('link[data-obs]')){const css=document.createElement('link');css.rel='stylesheet';css.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';css.dataset.obs=1;document.head.append(css)}
 const s=document.createElement('script');s.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';s.crossOrigin='anonymous';s.integrity='sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';s.onload=ok;s.onerror=()=>no(new Error('Map library did not load'));document.head.append(s)})}

function obsDispose(){
 clearTimeout(OBS.timer);OBS.gen++
 try{OBS.audio&&OBS.audio.pause()}catch(e){}
 try{OBS.spMap&&OBS.spMap.remove()}catch(e){};OBS.spMap=null
 try{OBS.map&&OBS.map.remove()}catch(e){};OBS.map=null;OBS.layers={};OBS.hits=null;OBS.sel_ring=null;OBS.gbif=null
 OBS.sel=null;OBS.sp=null
}
addEventListener('hashchange',()=>{if(location.hash!=='#map')obsDispose()})

function obsLayerRows(){
 const key=k=>k==='real'?'<span class="obsTag real">Real</span>':'<span class="obsTag sim">Simulated</span>'
 return obsDefs.map(([g,rows])=>`<fieldset class="obsGroup"><legend>${g}</legend>${rows.map(([id,name,src,kind,color,about])=>`<div class="obsLay"><label><input type="checkbox" data-lay="${id}" ${['bw','sck','sim'].includes(id)?'checked':''}><span class="obsSw ${kind}" style="--c:${color}"></span><span><b>${name}</b> ${key(kind)}<small>${src}</small></span></label><small class="obsHelp">${about}</small><small class="obsSt" id="obsSt-${id}" role="status"></small></div>`).join('')}</fieldset>`).join('')
}
function observatoryView(){
 obsDispose()
 main.innerHTML='<div class="obsTop"><span class="tag">Atlas</span><h1>Explore the air biome</h1><p>Live open data from satellites and listening stations. Simulated ETERIS nodes are marked.</p></div>'+
 `<div class="obs">
 <aside class="obsSide" aria-label="Layers">
 <form class="obsSearch" id="obsSearch" role="search"><label for="obsQ" class="obsLbl">Go to a place</label><div class="row"><input id="obsQ" type="search" placeholder="City or country" autocomplete="off"><button class="btn" type="submit">Go</button></div><div id="obsHits"></div></form>
 <details class="obsDetails" open><summary>Layers</summary>${obsLayerRows()}
 <label class="obsDate">Satellite date <input type="date" id="obsDate" value="${obsDay(1)}" min="${obsDay(60)}" max="${obsDay(0)}"></label>
 <small class="obsKey"><span class="obsTag real">Real</span> measured or observed · <span class="obsTag sim">Simulated</span> invented for the prototype</small></details>
 <details class="obsDetails"><summary>What this map cannot show yet</summary>
 <ul class="obsGaps"><li><b>Noise.</b> No open global noise map exists. Only single sensors report it.</li><li><b>Radio, 2.4 GHz.</b> No open global source. This is a gap an ETERIS Node would fill.</li><li><b>Street light.</b> Satellites see 500 m pixels, not lamps.</li><li><b>Insects.</b> Few open stations identify insects by sound.</li><li><b>Bias.</b> Listening stations cluster in Europe and North America. An empty area is not an empty habitat.</li></ul>
 ${link('Data sources and gaps','#research')}</details>
 </aside>
 <div class="obsMapWrap"><div id="obsMap" role="region" aria-label="Interactive map. The list of nearby stations in the details panel works without the map."></div><div id="obsMapMsg" class="obsMapMsg" role="status">Loading the map…</div></div>
 <aside class="obsPanel" id="obsPanel" aria-live="polite" aria-label="Details"></aside></div>`
 obsHome()
 if(innerWidth<800)all(".obsDetails").forEach(d=>{d.open=false})
 obsSetupUI()
 obsLeaflet().then(obsInit).catch(e=>{const m=$('#obsMapMsg');if(m)m.textContent='The map could not load: '+e.message+'. Check your connection and reload.'})
}
function obsSetupUI(){
 $('#obsSearch').onsubmit=async e=>{
  e.preventDefault();const q=$('#obsQ').value.trim();if(!q)return
  const box=$('#obsHits');box.textContent='Searching…'
  try{const j=await getJ('https://geocoding-api.open-meteo.com/v1/search?count=5&language=en&name='+encodeURIComponent(q))
   box.innerHTML=(j.results||[]).map((r,i)=>`<button type="button" data-i="${i}">${escET(r.name)}<small>${escET([r.admin1,r.country].filter(Boolean).join(', '))}</small></button>`).join('')||'No place found.'
   box.querySelectorAll('button').forEach(b=>b.onclick=()=>{const r=j.results[b.dataset.i];box.textContent='';obsPlace(r.latitude,r.longitude,r.name+(r.country?', '+r.country:''),10)})
  }catch(err){box.textContent='Search is unavailable now.'}
 }
 all('[data-lay]').forEach(c=>c.onchange=()=>obsToggle(c.dataset.lay,c.checked))
 $('#obsDate').onchange=()=>['night','aod'].forEach(k=>{if(OBS.layers[k]&&OBS.map.hasLayer(OBS.layers[k])){OBS.map.removeLayer(OBS.layers[k]);delete OBS.layers[k];obsToggle(k,true)}})
 $('#obsPanel').onclick=obsClick
 $('#obsPanel').onchange=obsChange
 $('#obsPanel').oninput=e=>{if(e.target.id==='obsFilterQ'){OBS.q=e.target.value;obsRenderDets()}}
}
const obsSt=(id,t)=>{const e=$('#obsSt-'+id);if(e)e.textContent=t}
function obsInit(){
 const el=$('#obsMap');if(!el)return
 const L=window.L,map=OBS.map=L.map(el,{preferCanvas:true,worldCopyJump:true,minZoom:2,maxZoom:18,zoomSnap:.5,zoomControl:true,attributionControl:true}).setView([30,12],innerWidth<700?1.5:2.3)
 L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map)
 map.createPane('obsSimPane').style.zIndex=640
 map.on('click',e=>obsPlace(e.latlng.lat,e.latlng.lng,'',Math.max(map.getZoom(),4),true))
 map.on('moveend',()=>{clearTimeout(OBS.timer);OBS.timer=setTimeout(obsMoved,500)})
 $('#obsMapMsg').textContent=''
 obsSimNodes()
 ;['bw','sck','sim'].forEach(k=>obsToggle(k,true))
}
function obsMoved(){if(OBS.map&&$('[data-lay="sc"]')?.checked)obsLoadSC()}
function obsGroup(id){if(!OBS.layers[id])OBS.layers[id]=L.layerGroup();return OBS.layers[id]}
function obsToggle(id,on){
 if(!OBS.map)return
 if(obsRasters[id])return obsRaster(id,on)
 if(id==='rain')return obsRain(on)
 if(!on){OBS.layers[id]&&OBS.map.removeLayer(OBS.layers[id]);return}
 const g=obsGroup(id);g.addTo(OBS.map)
 if(id==='bw'&&!OBS.state.bw)obsLoadBW()
 if(id==='sck'&&!OBS.state.sck)obsLoadSCK()
 if(id==='sc')obsLoadSC()
}
function obsRaster(id,on){
 const r=obsRasters[id]
 if(!on){OBS.layers[id]&&OBS.map.removeLayer(OBS.layers[id]);obsSt(id,'');return}
 const date=$('#obsDate')?.value||obsDay(1)
 const t=OBS.layers[id]=L.tileLayer(`https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/${r.layer}/default/${r.static?'':date+'/'}GoogleMapsCompatible_Level${r.lvl}/{z}/{y}/{x}.${r.ext}`,{maxNativeZoom:r.lvl,maxZoom:19,opacity:r.op,attribution:'NASA GIBS'})
 t.on('tileerror',()=>obsSt(id,'Some tiles are missing for '+date+'. Try an earlier date.'))
 t.addTo(OBS.map);obsSt(id,r.src+(r.static?'':' · '+date))
}
async function obsRain(on){
 if(!on){OBS.layers.rain&&OBS.map.removeLayer(OBS.layers.rain);obsSt('rain','');return}
 obsSt('rain','Loading…')
 try{
  const j=await getJ('https://api.rainviewer.com/public/weather-maps.json'),f=j.radar.past[j.radar.past.length-1]
  if(!OBS.map||!$('[data-lay="rain"]')?.checked)return
  OBS.layers.rain=L.tileLayer(j.host+f.path+'/256/{z}/{x}/{y}/2/1_1.png',{maxNativeZoom:7,maxZoom:19,opacity:.7,attribution:'RainViewer'}).addTo(OBS.map)
  obsSt('rain','RainViewer · '+new Date(f.time*1000).toISOString().slice(11,16)+' UTC')
 }catch(e){obsSt('rain','Unavailable now.')}
}
function obsDot(item,color,r=4){
 const fresh=!item.latest||Date.now()-Date.parse(item.latest)<864e5
 const m=L.circleMarker([item.lat,item.lon],{radius:r,color:'#fff',weight:1,fillColor:color,fillOpacity:fresh?.9:.4})
 m.bindTooltip(escET(item.name),{direction:'top'})
 m.on('click',ev=>{L.DomEvent.stopPropagation(ev);obsSelect(item)})
 return m
}
async function obsLoadBW(){
 OBS.state.bw='loading';obsSt('bw','Loading stations…')
 try{
  let after='',total=0,n=0
  for(let p=0;p<40;p++){
   const d=await bwQ(`{stations(first:500,${after?'after:'+JSON.stringify(after)+',':''}ne:{lat:85,lon:180},sw:{lat:-85,lon:-180},period:{count:7,unit:"day"}){totalCount pageInfo{hasNextPage endCursor} nodes{id name type country coords{lat lon} latestDetectionAt}}}`)
   const s=d.stations;total=s.totalCount
   s.nodes.forEach(x=>{if(!x.coords)return;const it={kind:'bw',id:x.id,name:x.name||'Station '+x.id,lat:x.coords.lat,lon:x.coords.lon,type:x.type,country:x.country,latest:x.latestDetectionAt};OBS.items.bw.push(it);if(OBS.map)obsGroup('bw').addLayer(obsDot(it,'#1a7f5a',4));n++})
   obsSt('bw',n.toLocaleString('en')+' of '+total.toLocaleString('en')+' stations')
   if(!s.pageInfo.hasNextPage)break;after=s.pageInfo.endCursor
  }
  OBS.state.bw='done'
 }catch(e){OBS.state.bw='';obsSt('bw','Unavailable now. Reload to try again.')}
}
async function obsLoadSCK(){
 OBS.state.sck='loading';obsSt('sck','Loading kits…')
 try{
  const a=await getJ('https://api.smartcitizen.me/v0/devices/world_map'),cut=Date.now()-7*864e5
  a.forEach(d=>{const l=d.location;if(!l||l.latitude==null||!d.last_reading_at||Date.parse(d.last_reading_at)<cut)return
   const it={kind:'sck',id:d.id,name:d.name||'Kit '+d.id,lat:l.latitude,lon:l.longitude,city:l.city,country:l.country,latest:d.last_reading_at};OBS.items.sck.push(it);if(OBS.map)obsGroup('sck').addLayer(obsDot(it,'#3b5bdb',4))})
  OBS.state.sck='done';obsSt('sck',OBS.items.sck.length.toLocaleString('en')+' kits reporting')
 }catch(e){OBS.state.sck='';obsSt('sck','Unavailable now. Reload to try again.')}
}
async function obsLoadSC(){
 const map=OBS.map,g=obsGroup('sc')
 if(map.getZoom()<10){g.clearLayers();obsSt('sc','Zoom in to city level to load sensors.');return}
 const b=map.getBounds();obsSt('sc','Loading…')
 try{
  const a=await getJ(`https://data.sensor.community/airrohr/v1/filter/box=${b.getNorth().toFixed(3)},${b.getWest().toFixed(3)},${b.getSouth().toFixed(3)},${b.getEast().toFixed(3)}`)
  const by={}
  a.forEach(r=>{const l=r.location;if(!l||l.indoor)return;const o=by[l.id]||(by[l.id]={kind:'sc',id:l.id,name:'Sensor '+l.id,lat:+l.latitude,lon:+l.longitude,ts:r.timestamp,v:{}});r.sensordatavalues.forEach(v=>{o.v[v.value_type]=+v.value})})
  g.clearLayers();OBS.items.sc=Object.values(by)
  OBS.items.sc.forEach(it=>{it.pm25=it.v.P2;it.name='Air sensor '+it.id;g.addLayer(obsDot(it,obsPM(it.pm25),5))})
  obsSt('sc',OBS.items.sc.length+' outdoor sensors in view')
 }catch(e){obsSt('sc','Unavailable now.')}
}
function obsSimNodes(){
 if(OBS.items.sim.length)return
 const list=(typeof cities!=='undefined'?cities:[]).slice(0,36)
 list.forEach((c,i)=>{const r=obsRand(i*977+13);OBS.items.sim.push({kind:'sim',id:'SIM-'+String(i+1).padStart(2,'0'),name:'Example node, '+c[0],city:c[0],country:c[1],lat:+(c[2]+(r()-.5)*.1).toFixed(3),lon:+(c[3]+(r()-.5)*.1).toFixed(3),seed:i*977+13})})
 const g=obsGroup('sim')
 OBS.items.sim.forEach(it=>{const m=L.circleMarker([it.lat,it.lon],{pane:'obsSimPane',radius:7,color:'#b74017',weight:2.5,dashArray:'3 3',fillColor:'#fff',fillOpacity:.6});m.bindTooltip(escET(it.name+' · simulated'),{direction:'top'});m.on('click',ev=>{L.DomEvent.stopPropagation(ev);obsSelect(it)});g.addLayer(m)})
 obsSt('sim',OBS.items.sim.length+' example nodes. Simulated.')
}

// ---------- panel ----------
const obsP=()=>$('#obsPanel')
const obsSet=h=>{const p=obsP();if(p){p.innerHTML=h}}
const obsSec=(id,title,body)=>`<section class="obsSec" id="obsSec-${id}"><h3>${title}</h3><div class="obsBody">${body}</div></section>`
const obsFill=(g,id,h)=>{if(g!==OBS.gen)return;const e=$('#obsSec-'+id+' .obsBody');if(e)e.innerHTML=h}
const obsLoad='<p class="obsLoading">Loading…</p>'
const obsPhoto=sp=>sp&&sp.imageUrl?`<figure class="obsPhoto"><img src="${escET(sp.imageUrl)}" alt="${escET(sp.commonName||'')}" loading="lazy"><figcaption>${escET(obsText(sp.imageCredit))} · ${escET(sp.imageLicense||'')}</figcaption></figure>`:''
async function obsHome(){
 const g=++OBS.gen
 obsSet(`<div class="obsIntro"><span class="tag">Details</span><h2>Pick a place</h2><p>Click a dot or anywhere on the map. Or search a place. Dots are listening stations, kits and simulated ETERIS nodes.</p></div>`+obsSec('world','Listening now, worldwide',obsLoad)+obsSec('how','How to read this','<ul class="obsList"><li><span class="obsTag real">Real</span> comes from a public source with a time stamp.</li><li><span class="obsTag sim">Simulated</span> is invented to show what ETERIS would add.</li><li>A model value is an estimate, not a reading.</li></ul>'))
 try{
  const d=await bwQ('{counts(period:{count:1,unit:"day"}){detections species stations} topSpecies(limit:6,period:{count:1,unit:"day"}){count species{id commonName scientificName imageUrl imageCredit imageLicense}}}')
  OBS.top=d.topSpecies
  obsFill(g,'world',`<p><b>${(+d.counts.detections).toLocaleString('en')}</b> detections of <b>${(+d.counts.species).toLocaleString('en')}</b> species from <b>${(+d.counts.stations).toLocaleString('en')}</b> stations in the last 24 hours.</p><ul class="obsSp">${d.topSpecies.map((t,i)=>`<li><button data-act="topsp" data-i="${i}">${t.species.imageUrl?`<img src="${escET(t.species.imageUrl)}" alt="" loading="lazy">`:''}<span><b>${escET(t.species.commonName)}</b><em>${escET(t.species.scientificName)}</em></span><small>${(+t.count).toLocaleString('en')}</small></button></li>`).join('')}</ul><small class="obsSrc">BirdWeather, automatic species names. Not verified.</small>`)
 }catch(e){obsFill(g,'world','<p>Live counts are unavailable now.</p>')}
}
function obsPlace(lat,lon,name,zoom,fromClick){
 const near=OBS.items.bw.concat(OBS.items.sck).map(i=>({i,d:obsHaversine(lat,lon,i.lat,i.lon)})).sort((a,b)=>a.d-b.d)[0]
 if(fromClick&&near&&near.d<.6*Math.pow(2,5-Math.min(OBS.map.getZoom(),9))){return obsSelect(near.i)}
 obsSelect({kind:'place',id:'p',name:name||'Selected place',lat:+lat.toFixed(4),lon:+lon.toFixed(4)},zoom)
}
function obsRing(p){
 if(!OBS.map)return
 OBS.sel_ring&&OBS.map.removeLayer(OBS.sel_ring)
 OBS.sel_ring=L.circleMarker([p.lat,p.lon],{radius:11,color:'#14251e',weight:2.5,fill:false,interactive:false}).addTo(OBS.map)
}
const obsKindLabel={bw:'Real · BirdWeather station',sck:'Real · Smart Citizen kit',sc:'Real · Sensor.Community',sim:'Simulated · ETERIS example node',place:'Place'}
function obsSelect(p,zoom){
 const g=++OBS.gen;OBS.sel=p;OBS.sp=null;OBS.dets=[];OBS.q='';OBS.tod='all'
 obsRing(p)
 if(OBS.map){const z=zoom||Math.max(OBS.map.getZoom(),6);OBS.map.setView([p.lat,p.lon],z,{animate:true})}
 const cmpOn=OBS.cmp[0]&&!OBS.cmp[1]&&(OBS.cmp[0].kind+OBS.cmp[0].id+OBS.cmp[0].lat.toFixed(4)+OBS.cmp[0].lon.toFixed(4))!==(p.kind+p.id+p.lat.toFixed(4)+p.lon.toFixed(4))
 obsSet(`<div class="obsHead"><button class="obsBack" data-act="home">← World</button><span class="obsKind ${p.kind==='sim'?'sim':p.kind==='place'?'':'real'}">${obsKindLabel[p.kind]}</span><h2>${escET(p.name)}</h2><small>${p.lat.toFixed(3)}, ${p.lon.toFixed(3)}${p.country?' · '+escET(p.country):''}${p.city&&p.kind!=='sim'?' · '+escET(p.city):''}</small><div class="row wrap"><button class="outline" data-act="cmp">${cmpOn?'Compare with '+escET(OBS.cmp[0].name):OBS.cmp[0]?'Compare':'Add to compare'}</button></div></div>`+obsCmpBar()+
  obsSec('air','Air and weather here (model)',obsLoad)+
  (p.kind==='bw'?obsSec('bw','Listening station',obsLoad):p.kind==='sck'?obsSec('sck','Latest readings',obsLoad):p.kind==='sc'?obsSec('sc','Latest readings',obsSimple(p)):p.kind==='sim'?obsSec('sim','Simulated example','<p>Simulated.</p>'):'')+
  obsSec('near','Nearby stations',obsNearby(p)))
 obsAirFill(g,p)
 if(p.kind==='bw')obsStationFill(g,p)
 if(p.kind==='sck')obsKitFill(g,p)
 if(p.kind==='sim')obsSimFill(g,p)
}
function obsSimple(p){return `<dl class="obsDl">${Object.entries(p.v||{}).map(([k,v])=>`<div><dt>${escET({P1:'PM10 µg/m³',P2:'PM2.5 µg/m³',temperature:'Temperature °C',humidity:'Humidity %',pressure:'Pressure Pa'}[k]||k)}</dt><dd>${escET(v)}</dd></div>`).join('')}</dl><small class="obsSrc">Sensor.Community · ${escET(p.ts||'')} UTC. Volunteer sensors are not calibrated.</small>`}
function obsNearby(p){
 const pool=OBS.items.bw.concat(OBS.items.sck,OBS.items.sim).filter(i=>!(i.kind===p.kind&&i.id===p.id)).map(i=>({i,d:obsHaversine(p.lat,p.lon,i.lat,i.lon)})).filter(x=>x.d<300).sort((a,b)=>a.d-b.d).slice(0,6)
 if(!pool.length)return '<p>No stations within 300 km in the data loaded so far.</p>'
 return `<ul class="obsList nearby">${pool.map((x,i)=>`<li><button data-act="goto" data-k="${x.i.kind}" data-id="${escET(x.i.id)}"><span>${escET(x.i.name)}</span><small>${x.d<10?x.d.toFixed(1):Math.round(x.d)} km · ${x.i.kind==='bw'?'Real, listening':x.i.kind==='sck'?'Real, kit':'Simulated'}</small></button></li>`).join('')}</ul>`
}
async function obsAir(lat,lon){
 const [a,w]=await Promise.all([getJ(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&hourly=pm2_5&past_days=2&forecast_days=1&timezone=auto`),getJ(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,precipitation,wind_speed_10m&past_days=2&forecast_days=1&timezone=auto`).catch(()=>null)])
 const off=a.utc_offset_seconds||0,nowL=new Date(Date.now()+off*1000).toISOString().slice(0,13)
 let i=a.hourly.time.findIndex(t=>t.slice(0,13)===nowL);if(i<0)i=a.hourly.time.length-25
 return {t:a.hourly.time,pm:a.hourly.pm2_5,temp:w?w.hourly.temperature_2m:[],rain:w?w.hourly.precipitation:[],wind:w?w.hourly.wind_speed_10m:[],noWx:!w,now:i}
}
function obsChart(series,nowI,unit,label){
 const W=320,H=110,P=14,n=series[0].v.length,vals=series.flatMap(s=>s.v.filter(x=>x!=null))
 if(!vals.length)return '<p>No values.</p>'
 const mx=Math.max(...vals,1),mn=Math.min(0,...vals),X=i=>P+i*(W-2*P)/(n-1),Y=v=>H-P-(v-mn)*(H-2*P)/(mx-mn||1)
 const path=s=>s.v.map((v,i)=>v==null?'':(i&&s.v[i-1]!=null?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1)).join('')
 return `<svg class="obsChart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escET(label)}"><line x1="${P}" y1="${Y(0)}" x2="${W-P}" y2="${Y(0)}" stroke="#aebdae"/>${nowI!=null?`<line x1="${X(nowI)}" y1="${P-4}" x2="${X(nowI)}" y2="${H-P}" stroke="#14251e" stroke-dasharray="3 3"/>`:''}${series.map(s=>`<path d="${path(s)}" fill="none" stroke="${s.color}" stroke-width="2"/>`).join('')}<text x="${P}" y="${H-2}" font-size="9" fill="currentColor">${escET(series[0].t0||'')}</text><text x="${W-P}" y="${H-2}" font-size="9" text-anchor="end" fill="currentColor">${escET(series[0].t1||'')}</text><text x="${P}" y="9" font-size="9" fill="currentColor">${Math.round(mx)} ${unit}</text></svg>`
}
const obsAirHtml=a=>{
 const now=a.now,pm=a.pm[now],tt=a.t
 return `<dl class="obsDl"><div><dt>PM2.5 now</dt><dd style="color:${obsPMText(pm)}">${pm==null?'–':pm.toFixed(1)} <small>µg/m³</small></dd></div><div><dt>Temperature</dt><dd>${a.temp[now]==null?'–':Math.round(a.temp[now])}<small> °C</small></dd></div><div><dt>Wind</dt><dd>${a.wind[now]==null?'–':Math.round(a.wind[now])}<small> km/h</small></dd></div><div><dt>Rain</dt><dd>${a.rain[now]==null?'–':a.rain[now]}<small> mm/h</small></dd></div></dl>`+obsChart([{v:a.pm,color:'#123e32',t0:tt[0].slice(5,10),t1:tt[tt.length-1].slice(5,10)}],now,'µg/m³','PM2.5 over three days, modelled')+'<small class="obsSrc">PM2.5: CAMS model via Open-Meteo, about 10 km grid. Weather: Open-Meteo. Past 2 days and today. These are estimates, not a street reading.</small>'+(a.noWx?'<small class="obsSrc">Weather is unavailable now.</small>':'')
}
async function obsAirFill(g,p){
 try{const a=await obsAir(p.lat,p.lon);p.air=a;obsFill(g,'air',obsAirHtml(a))}catch(e){obsFill(g,'air','<p>Air and weather are unavailable now.</p>')}
}
async function obsStationFill(g,p){
 try{
  const id=JSON.stringify(String(p.id))
  const d=await bwQ(`{station(id:${id}){id name type country latestDetectionAt} topSpecies(stationIds:[${id}],limit:8,period:{count:30,unit:"day"}){count species{id commonName scientificName imageUrl imageCredit imageLicense}} counts(stationIds:[${id}],period:{count:7,unit:"day"}){detections species}}`)
  p.top=d.topSpecies;p.counts=d.counts
  const latest=p.latest?new Date(p.latest).toISOString().replace('T',' ').slice(0,16)+' UTC':'unknown'
  obsFill(g,'bw',`<p><b>${(+d.counts.detections).toLocaleString('en')}</b> detections of <b>${d.counts.species}</b> species in 7 days. Latest: ${escET(latest)}. Type: ${escET(p.type||'')}.</p>
  ${d.topSpecies.length?`<h4>Most heard, 30 days</h4><ul class="obsSp">${d.topSpecies.map((t,i)=>`<li><button data-act="sp30" data-i="${i}">${t.species.imageUrl?`<img src="${escET(t.species.imageUrl)}" alt="" loading="lazy">`:''}<span><b>${escET(t.species.commonName)}</b><em>${escET(t.species.scientificName)}</em></span><small>${t.count}</small></button></li>`).join('')}</ul>`:''}
  <h4>Detections</h4><div class="obsFilters"><label>Period<select id="obsRange"><option value="1">Last 24 hours</option><option value="7">7 days</option><option value="30">30 days</option></select></label><label>Time of day<select id="obsTod"><option value="all">All day</option><option value="night">Night 21–05</option><option value="dawn">Dawn 04–09</option><option value="day">Day 09–17</option><option value="dusk">Dusk 17–21</option></select></label><label>Species<input type="search" id="obsFilterQ" placeholder="Name"></label></div><div id="obsDets" aria-live="polite"></div><small class="obsSrc">BirdWeather. Names come from an automatic model and are not verified. One detection is not one bird.</small>`)
  $('#obsRange').value=String(OBS.range);obsLoadDets(g)
 }catch(e){obsFill(g,'bw','<p>This station could not be loaded now.</p>')}
}
async function obsLoadDets(g){
 const box=$('#obsDets');if(!box)return;box.innerHTML=obsLoad
 try{
  const id=JSON.stringify(String(OBS.sel.id))
  const d=await bwQ(`{detections(stationIds:[${id}],first:100,period:{count:${OBS.range},unit:"day"}){nodes{id timestamp confidence species{id commonName scientificName imageUrl imageCredit imageLicense} soundscape{url duration}}}}`)
  if(g!==OBS.gen)return
  OBS.dets=d.detections.nodes;obsRenderDets()
 }catch(e){box.innerHTML='<p>Detections are unavailable now.</p>'}
}
const obsTodOk=(h,t)=>t==='all'||(t==='night'&&(h>=21||h<5))||(t==='dawn'&&h>=4&&h<9)||(t==='day'&&h>=9&&h<17)||(t==='dusk'&&h>=17&&h<21)
function obsRenderDets(){
 const box=$('#obsDets');if(!box)return
 const q=OBS.q.trim().toLowerCase()
 const rows=OBS.dets.map((d,i)=>({d,i})).filter(({d})=>obsTodOk(+d.timestamp.slice(11,13),OBS.tod)&&(!q||(d.species.commonName+' '+d.species.scientificName).toLowerCase().includes(q)))
 box.innerHTML=rows.length?`<p class="obsCount">${rows.length} of ${OBS.dets.length} shown${OBS.dets.length>=100?' (newest 100)':''}</p><ul class="obsDet">${rows.slice(0,60).map(({d,i})=>`<li><button data-act="det" data-i="${i}"><b>${escET(d.species.commonName)}</b><em>${escET(d.species.scientificName)}</em><small>${escET(d.timestamp.slice(0,10)+' '+d.timestamp.slice(11,16))} · ${Math.round(d.confidence*100)}%</small></button>${d.soundscape&&d.soundscape.url?`<button class="obsPlay" data-act="play" data-i="${i}" aria-label="Play recording of ${escET(d.species.commonName)}">▶</button>`:''}</li>`).join('')}</ul>`:'<p>No detections match. Try a longer period.</p>'
}
async function obsKitFill(g,p){
 try{
  const d=await getJ('https://api.smartcitizen.me/v0/devices/'+p.id)
  const s=(d.data&&d.data.sensors||[]).filter(x=>x.value!=null)
  obsFill(g,'sck',s.length?`<dl class="obsDl">${s.slice(0,8).map(x=>`<div><dt>${escET(x.description||x.name)}</dt><dd>${escET(typeof x.value==='number'?+x.value.toFixed(1):x.value)} <small>${escET(x.unit||'')}</small></dd></div>`).join('')}</dl><small class="obsSrc">Smart Citizen · last reading ${escET((p.latest||'').slice(0,16).replace('T',' '))} UTC. Kit readings are not calibrated like reference instruments.</small>`:'<p>No recent readings.</p>')
 }catch(e){obsFill(g,'sck','<p>Readings are unavailable now.</p>')}
}
function obsSimFill(g,p){
 const r=obsRand(p.seed),hrs=[...Array(24).keys()]
 const noise=hrs.map(h=>+(44+16*Math.max(0,Math.sin((h-5)/24*Math.PI*2))+r()*3).toFixed(1)),light=hrs.map(h=>h>6&&h<19?+(2000+r()*500).toFixed(0):+(8+r()*6).toFixed(0)),pm=hrs.map(h=>+(10+7*Math.sin((h-3)/24*Math.PI*2)+r()*2).toFixed(1))
 const dets=Array.from({length:8},(_,i)=>{const n=obsSimNames[Math.floor(r()*obsSimNames.length)];return {name:n[0],sci:n[1],h:4+Math.floor(r()*5)+i,conf:Math.round(70+r()*25)}})
 obsFill(g,'sim',`<p class="obsWarn">This node does not exist. Values are invented to show what an ETERIS Node would report.</p>${obsChart([{v:noise,color:'#123e32',t0:'00:00',t1:'23:00'}],null,'dB(A)','Simulated noise over 24 hours')}<small>Noise, dB(A), simulated</small>${obsChart([{v:pm,color:'#b74017',t0:'00:00',t1:'23:00'}],null,'µg/m³','Simulated PM2.5 over 24 hours')}<small>PM2.5, simulated</small><h4>Example detections</h4><ul class="obsDet">${dets.map(d=>`<li><button data-act="simsp" data-sci="${escET(d.sci)}" data-name="${escET(d.name)}"><b>${escET(d.name)}</b><em>${escET(d.sci)}</em><small>${String(d.h%24).padStart(2,'0')}:00 · ${d.conf}% · simulated</small></button></li>`).join('')}</ul>`)
}

// ---------- species ----------
const spCache={}
function obsSpecies(sci){
 return spCache[sci]||(spCache[sci]=(async()=>{
  const [bw,inat,gbif]=await Promise.allSettled([
   bwQ(`{species(scientificName:${JSON.stringify(sci)}){id commonName scientificName imageUrl imageCredit imageLicense}}`).then(d=>d.species),
   getJ('https://api.inaturalist.org/v1/taxa?rank=species&per_page=1&locale=en&q='+encodeURIComponent(sci)).then(j=>j.results[0]),
   getJ('https://api.gbif.org/v1/species/match?name='+encodeURIComponent(sci))])
  const o={sci,bw:bw.value,inat:inat.value,gbif:gbif.value&&gbif.value.usageKey?gbif.value:null}
  const wp=o.inat&&o.inat.wikipedia_url?decodeURIComponent(o.inat.wikipedia_url.split('/wiki/')[1]||''):''
  if(wp){try{o.wiki=await getJ('https://en.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(wp))}catch(e){}}
  return o
 })())
}
async function obsShowSpecies(sci,common,det){
 const g=++OBS.gen;OBS.sp={sci,common,det};const p=OBS.sel
 try{OBS.audio&&OBS.audio.pause()}catch(e){}
 obsSet(`<div class="obsHead"><button class="obsBack" data-act="backsel">← ${escET(p?p.name:'World')}</button><span class="obsKind">Species</span><h2>${escET(common||sci)}</h2><em class="latinName">${escET(sci)}</em></div><div id="obsSpBody">${obsLoad}</div>`)
 const o=await obsSpecies(sci);if(g!==OBS.gen)return
 const sp=o.bw||{},ph=sp.imageUrl?obsPhoto({...sp,commonName:common||sp.commonName}):o.inat&&o.inat.default_photo?`<figure class="obsPhoto"><img src="${escET(o.inat.default_photo.medium_url)}" alt="${escET(common||sci)}" loading="lazy"><figcaption>${escET(obsText(o.inat.default_photo.attribution))}</figcaption></figure>`:''
 const text=o.wiki&&o.wiki.extract?o.wiki.extract.split(/(?<=\.)\s/).slice(0,3).join(' '):''
 const aud=det&&det.soundscape&&det.soundscape.url?`<div class="obsAudio"><b>Recording from this station</b><audio controls preload="none" src="${escET(det.soundscape.url)}"></audio><small>${escET(det.timestamp.slice(0,16).replace('T',' '))} · model confidence ${Math.round(det.confidence*100)}%. Check the sound yourself.</small></div>`:'<p class="obsSrc">No recording for this view. Open a detection from a listening station to hear it.</p>'
 const key=o.gbif&&o.gbif.usageKey
 $('#obsSpBody').innerHTML=ph+(o.inat&&o.inat.preferred_common_name&&!common?`<p><b>${escET(o.inat.preferred_common_name)}</b></p>`:'')+`<p class="obsText">${text?escET(text):'No summary found.'}</p>${o.wiki&&o.wiki.content_urls?`<small class="obsSrc"><a href="${escET(o.wiki.content_urls.desktop.page)}" target="_blank" rel="noopener">Wikipedia</a> (CC BY-SA)</small>`:''}${aud}
  <h4>Where it has been recorded</h4>${key?`<div id="obsSpMap" class="obsSpMap" role="img" aria-label="World map of recorded occurrences of ${escET(sci)}"></div><small class="obsSrc">Dots show GBIF occurrence records. This is where people and sensors reported it. It is not an official range map and it reflects where observers live.</small><div class="row wrap"><button class="outline" data-act="gbifmain" data-key="${key}">Show on the main map</button><button class="outline" data-act="hits" data-sci="${escET(sci)}">Stations that heard it (7 days)</button></div><p id="obsHitsMsg" role="status"></p>`:'<p>No occurrence data found for this name.</p>'}`
 if(key&&window.L){
  const m=OBS.spMap=L.map('obsSpMap',{zoomControl:false,attributionControl:false,minZoom:.7,maxZoom:5,zoomSnap:.1,worldCopyJump:true}).setView([25,10],.7)
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19}).addTo(m)
  L.tileLayer(`https://api.gbif.org/v2/map/occurrence/density/{z}/{x}/{y}@1x.png?taxonKey=${key}&style=purpleYellow.poly&bin=hex&hexPerTile=40&srs=EPSG:3857`,{tileSize:512,zoomOffset:-1,maxNativeZoom:8,opacity:.9}).addTo(m)
  setTimeout(()=>m.invalidateSize(),50)
 }
}
async function obsHits(sci){
 const msg=$('#obsHitsMsg');msg.textContent='Looking…'
 try{
  const o=await obsSpecies(sci),id=o.bw&&o.bw.id;if(!id){msg.textContent='This species is not in the BirdWeather list.';return}
  let d
  try{d=await bwQ(`{detections(speciesId:${+id},uniqueStations:true,first:500,period:{count:7,unit:"day"}){nodes{timestamp station{id name coords{lat lon}}}}}`)}
  catch(e){d=await bwQ(`{detections(speciesId:${+id},first:500,period:{count:7,unit:"day"}){nodes{timestamp station{id name coords{lat lon}}}}}`)}
  const st={};d.detections.nodes.forEach(n=>{if(n.station&&n.station.coords)st[n.station.id]=n.station})
  const arr=Object.values(st)
  OBS.hits&&OBS.map.removeLayer(OBS.hits)
  OBS.hits=L.layerGroup(arr.map(s=>L.circleMarker([s.coords.lat,s.coords.lon],{pane:'obsSimPane',radius:7,color:'#7c2d12',weight:2,fillColor:'#fb923c',fillOpacity:.9}).bindTooltip(escET(s.name)))).addTo(OBS.map)
  msg.textContent=arr.length?arr.length+' stations heard it in the last 7 days (from the newest 500 detections). Orange rings on the map.':'No stations heard it in the last 7 days.'
  if(arr.length>1)OBS.map.fitBounds(L.latLngBounds(arr.map(s=>[s.coords.lat,s.coords.lon])).pad(.3),{maxZoom:6})
 }catch(e){msg.textContent='Could not load. Try again later.'}
}
function obsGbifMain(key){
 const msg=$('#obsHitsMsg');if(msg)msg.textContent='GBIF records on the map. Light hexagons: few records. Dark: many. It shows where people and sensors reported it.'
 OBS.gbif&&OBS.map.removeLayer(OBS.gbif)
 OBS.gbif=L.tileLayer(`https://api.gbif.org/v2/map/occurrence/density/{z}/{x}/{y}@1x.png?taxonKey=${key}&style=purpleYellow.poly&bin=hex&hexPerTile=60&srs=EPSG:3857`,{tileSize:512,zoomOffset:-1,maxNativeZoom:12,opacity:.8,attribution:'Occurrences: GBIF.org'}).addTo(OBS.map)
 OBS.map.setView([25,10],2)
}

// ---------- compare ----------
function obsCmpBar(){
 const [a,b]=OBS.cmp;if(!a)return ''
 return `<div class="obsCmpBar"><b>Compare</b> <span>A: ${escET(a.name)}</span> <span>${b?'B: '+escET(b.name):'B: pick another place'}</span>${b?'<button class="outline" data-act="cmpshow">Show</button>':''}<button class="outline" data-act="cmpclear">Clear</button></div>`
}
function obsCmpAdd(){
 const p=OBS.sel;if(!p)return
 const [a,b]=OBS.cmp
 if(!a||(a&&b)){OBS.cmp=[p,null];obsSelectKeep();return}
 if(a.kind===p.kind&&String(a.id)===String(p.id)&&Math.abs(a.lat-p.lat)<1e-4&&Math.abs(a.lon-p.lon)<1e-4)return
 OBS.cmp[1]=p;obsCmpShow()
}
function obsSelectKeep(){const p=OBS.sel;OBS.sel=null;obsSelect(p)}
async function obsCmpShow(){
 const [a,b]=OBS.cmp;if(!b)return
 const g=++OBS.gen
 obsSet(`<div class="obsHead"><button class="obsBack" data-act="backsel">← ${escET(b.name)}</button><span class="obsKind">Compare</span><h2>${escET(a.name)} and ${escET(b.name)}</h2><small>${obsHaversine(a.lat,a.lon,b.lat,b.lon).toFixed(0)} km apart</small></div>`+obsSec('cair','PM2.5, three days (model)',obsLoad)+obsSec('cnow','Right now',obsLoad)+obsSec('csp','Species heard, 30 days',obsLoad))
 const get=async p=>p.air||(p.air=await obsAir(p.lat,p.lon))
 try{
  const [x,y]=await Promise.all([get(a),get(b)])
  obsFill(g,'cair',obsChart([{v:x.pm,color:'#123e32',t0:x.t[0].slice(5,10),t1:x.t[x.t.length-1].slice(5,10)},{v:y.pm,color:'#b74017'}],x.now,'µg/m³','PM2.5 for both places, modelled')+`<p class="obsLegend"><i style="background:#123e32"></i>A ${escET(a.name)} <i style="background:#b74017"></i>B ${escET(b.name)}</p><small class="obsSrc">Nearby places can share one model cell. Identical lines mean the same cell, not the same street.</small>`)
  const f=(v,u)=>v==null?'–':(typeof v==='number'?Math.round(v*10)/10:v)+u
  obsFill(g,'cnow',`<div class="obsTable" role="region" tabindex="0" aria-label="Current values"><table><thead><tr><th></th><th>A</th><th>B</th></tr></thead><tbody><tr><th>Type</th><td>${escET(obsKindLabel[a.kind])}</td><td>${escET(obsKindLabel[b.kind])}</td></tr><tr><th>PM2.5</th><td>${f(x.pm[x.now],' µg/m³')}</td><td>${f(y.pm[y.now],' µg/m³')}</td></tr><tr><th>Temperature</th><td>${f(x.temp[x.now],' °C')}</td><td>${f(y.temp[y.now],' °C')}</td></tr><tr><th>Wind</th><td>${f(x.wind[x.now],' km/h')}</td><td>${f(y.wind[y.now],' km/h')}</td></tr></tbody></table></div>`)
 }catch(e){obsFill(g,'cair','<p>Air data is unavailable now.</p>');obsFill(g,'cnow','')}
 const sp=async p=>{if(p.kind!=='bw')return null;if(p.top)return p.top;const id=JSON.stringify(String(p.id));const d=await bwQ(`{topSpecies(stationIds:[${id}],limit:15,period:{count:30,unit:"day"}){count species{id commonName scientificName}}}`);return p.top=d.topSpecies}
 try{
  const [s1,s2]=await Promise.all([sp(a),sp(b)])
  const list=(s,p)=>s?`<ul class="obsList">${s.slice(0,6).map(t=>`<li>${escET(t.species.commonName)} <small>${t.count}</small></li>`).join('')}</ul>`:`<p>${p.kind==='sim'?'Simulated node. No real detections.':'This is not a listening station. No species data.'}</p>`
  let shared=''
  if(s1&&s2){const m=new Set(s1.map(t=>t.species.scientificName)),both=s2.filter(t=>m.has(t.species.scientificName)).map(t=>t.species.commonName);shared=`<p><b>${both.length}</b> species heard at both${both.length?': '+both.slice(0,8).map(escET).join(', '):''}.</p>`}
  obsFill(g,'csp',`<div class="obsTwo"><div><h4>A</h4>${list(s1,a)}</div><div><h4>B</h4>${list(s2,b)}</div></div>${shared}`)
 }catch(e){obsFill(g,'csp','<p>Species lists are unavailable now.</p>')}
}

// ---------- events ----------
function obsClick(e){
 const b=e.target.closest('[data-act]');if(!b)return
 const a=b.dataset.act,p=OBS.sel
 if(a==='home'){OBS.sel=null;OBS.sel_ring&&OBS.map&&OBS.map.removeLayer(OBS.sel_ring);OBS.sel_ring=null;return obsHome()}
 if(a==='backsel')return p?(OBS.cmp[1]&&b.textContent.includes(OBS.cmp[1].name)?obsSelectKeep():obsSelectKeep()):obsHome()
 if(a==='goto'){const it=OBS.items[b.dataset.k].find(x=>String(x.id)===b.dataset.id);return it&&obsSelect(it)}
 if(a==='cmp')return obsCmpAdd()
 if(a==='cmpshow')return obsCmpShow()
 if(a==='cmpclear'){OBS.cmp=[null,null];return p?obsSelectKeep():obsHome()}
 if(a==='topsp'){const t=OBS.top[+b.dataset.i];return obsShowSpecies(t.species.scientificName,t.species.commonName)}
 if(a==='sp30'){const t=p.top[+b.dataset.i];return obsShowSpecies(t.species.scientificName,t.species.commonName)}
 if(a==='det'){const d=OBS.dets[+b.dataset.i];return obsShowSpecies(d.species.scientificName,d.species.commonName,d)}
 if(a==='simsp')return obsShowSpecies(b.dataset.sci,b.dataset.name)
 if(a==='play'){const d=OBS.dets[+b.dataset.i];if(!OBS.audio)OBS.audio=new Audio();OBS.audio.pause();OBS.audio.src=d.soundscape.url;OBS.audio.play().catch(()=>{b.textContent='!'});return}
 if(a==='gbifmain')return obsGbifMain(b.dataset.key)
 if(a==='hits')return obsHits(b.dataset.sci)
}
function obsChange(e){
 const t=e.target
 if(t.id==='obsRange'){OBS.range=+t.value;obsLoadDets(OBS.gen)}
 if(t.id==='obsTod'){OBS.tod=t.value;obsRenderDets()}
}

if(location.hash==='#map')route()
