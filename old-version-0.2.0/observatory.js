// Atlas: one map for everything. Real open data first. Simulated ETERIS nodes are always labelled.
const OBS={map:null,defs:null,layers:{},items:{bw:[],sck:[],sc:[],sim:[]},state:{},sel:null,cmp:[null,null],gen:0,dets:[],range:1,tod:'all',conf:0,q:'',detTotal:null,detsReady:false,detFailed:false,detRequest:0,restoring:false,audio:null,sp:null,spMap:null,hits:null,sel_ring:null,gbif:null,timer:0}
const obsDay=d=>new Date(Date.now()-d*864e5).toISOString().slice(0,10)
const obsText=s=>String(s??'').replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim()
const obsRasters={
 nightc:{name:'Artificial light, cloud-free',src:'NASA Black Marble, 2016 composite',layer:'VIIRS_Black_Marble',lvl:8,ext:'png',op:.75,color:'#c9a227',static:1,about:'Light from lamps and buildings seen from space. Clouds, moon and aurora are removed. One fixed image from 2016, so it shows where light was, not today. It is not sky brightness.'},
 night:{name:'Night lights, daily',src:'NASA VIIRS, NOAA-20, daily',layer:'VIIRS_NOAA20_DayNightBand_At_Sensor_Radiance',lvl:8,ext:'png',op:.6,color:'#e0a100',about:'Yesterday from space. Clouds and moonlight show too. Good for change, not for exact light levels.'},
 aod:{name:'Air haze (aerosol)',src:'NASA MODIS, daily',layer:'MODIS_Combined_Value_Added_AOD',lvl:6,ext:'png',op:.75,color:'#a0522d',about:'Particles in the whole air column. This is not the same as PM2.5 at street level.'}
}
const obsDefs=[
 ['Sensors',[
 ['bw','Bird listening stations','BirdWeather','real','#1a7f5a','Acoustic stations that name birds from sound. Filter by last report. Pale dots in the archive are more than a day old.'],
 ['sck','Smart Citizen kits','Smart Citizen','real','#3b5bdb','Open kits for noise, light, air and weather. The filter uses the kit’s last report.'],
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


// ---------- shareable view and export ----------
const obsParamKeys=['ov','ol','od','os','or','ot','oc','oq','of','country']
function obsParams(){
 const P=new URLSearchParams(location.search);obsParamKeys.forEach(k=>P.delete(k))
 const m=OBS.map;if(!m)return P
 const c=m.getCenter()
 P.set('ov',c.lat.toFixed(3)+','+c.lng.toFixed(3)+','+m.getZoom())
 if(OBS.country)P.set('country',OBS.country)
 P.set('of',String(obsHours()))
 P.set('ol',all('[data-lay]').filter(x=>x.checked).map(x=>x.dataset.lay).join('.')||'-')
 const dt=$('#obsDate')&&$('#obsDate').value;if(dt)P.set('od',dt)
 const s=OBS.sel||OBS.pending?.sel
 if(s){P.set('os',[s.kind,s.id,(+s.lat).toFixed(4),(+s.lon).toFixed(4),String(s.name||'').replace(/\|/g,' ')].join('|'))
  if(s.kind==='bw'){if(OBS.range!==1)P.set('or',OBS.range);if(OBS.tod!=='all')P.set('ot',OBS.tod);if(OBS.conf)P.set('oc',OBS.conf);if(OBS.q.trim())P.set('oq',OBS.q.trim().slice(0,60))}}
 return P
}
const obsLink=()=>location.href.split(/[?#]/)[0]+'?'+obsParams()+'#map'
function obsSave(){
 if(OBS.restoring||!OBS.map||location.hash!=='#map')return
 try{const q=obsParams().toString();history.replaceState(null,'',location.pathname+(q?'?'+q:'')+'#map')}catch(e){}
}
function obsRestore(){
 const P=new URLSearchParams(location.search),out={}
 OBS.country=(P.get('country')||'').slice(0,100)
 $('#obsFresh').value=['1','24','168'].includes(P.get('of'))?P.get('of'):'24'
 const l=P.get('ol');if(l!==null){const on=l==='-'?[]:l.split('.');all('[data-lay]').forEach(c=>{c.checked=on.includes(c.dataset.lay)})}
 const dt=P.get('od'),de=$('#obsDate');if(dt&&de&&/^\d{4}-\d\d-\d\d$/.test(dt)&&dt>=de.min&&dt<=de.max)de.value=dt
 const v=(P.get('ov')||'').split(',').map(Number)
 if(v.length===3&&v.every(Number.isFinite)&&Math.abs(v[0])<=85&&Math.abs(v[1])<=180&&v[2]>=0&&v[2]<=18)out.view={c:[v[0],v[1]],z:v[2]}
 const sp=(P.get('os')||'').split('|')
 if(sp.length>=5&&obsKindLabel[sp[0]]&&Number.isFinite(+sp[2])&&Number.isFinite(+sp[3])&&Math.abs(+sp[2])<=90&&Math.abs(+sp[3])<=180){
  const [kind,id,lat,lon]=sp,name=sp.slice(4).join(' ').slice(0,120)
  let p=kind==='sim'?OBS.items.sim.find(x=>x.id===id):null
  if(!p)p={kind:kind==='sim'?'place':kind,id:kind==='sim'?'p':id,name:name||'Selected place',lat:+lat,lon:+lon}
  out.sel=p
  const r=+P.get('or');if([1,7,30].includes(r))OBS.range=r
  out.tod=['night','dawn','day','dusk'].includes(P.get('ot'))?P.get('ot'):'all'
  const c=+P.get('oc');out.conf=[.5,.7,.9].includes(c)?c:0
  out.q=(P.get('oq')||'').slice(0,60)
 }
 return out
}
const obsCsvCell=v=>{let s=String(v==null?'':v);if(/^[=+\-@\t\r]/.test(s)&&isNaN(+s))s="'"+s;return /[",\n\r]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s}
const obsCsv=(rows,cols)=>'\ufeff'+cols.join(',')+'\n'+rows.map(r=>cols.map(c=>obsCsvCell(r[c])).join(',')).join('\n')+'\n'
function obsDownload(name,text,type){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.append(a);a.click()
 setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},800)
}
const obsIso=x=>{const t=Date.parse(x);return Number.isFinite(t)?new Date(t).toISOString():String(x||'')}
const obsSrcMeta={bw:['BirdWeather','real','https://www.birdweather.com','7 days'],sck:['Smart Citizen','real','https://smartcitizen.me','7 days'],sc:['Sensor.Community','real','https://sensor.community','latest reading'],sim:['ETERIS example node','simulated','','']}
function obsInView(){
 const b=OBS.map.getBounds(),stamp=Date.now(),now=new Date(stamp).toISOString()
 return ['bw','sck','sc','sim'].filter(k=>$('[data-lay="'+k+'"]')&&$('[data-lay="'+k+'"]').checked).flatMap(k=>OBS.items[k].filter(i=>b.contains([i.lat,i.lon])&&(k==='sim'||obsRecent(i,stamp))).map(i=>({
  layer:k,data_status:obsSrcMeta[k][1],source:obsSrcMeta[k][0],source_url:obsSrcMeta[k][2],id:i.id,name:i.name,lat:i.lat,lon:i.lon,country:i.country||'',
  latest_report_utc:i.latest?obsIso(i.latest):'',
  reporting_window:k==='sim'?'':obsWindow(),pm25_ugm3:k==='sc'&&i.pm25!=null?i.pm25:'',
  note:k==='sim'?'Simulated. Not a real station. No real data.':k==='sc'?'Volunteer sensor, not calibrated.':k==='sck'?'Open kit, not calibrated like a reference instrument.':'Station list only. Species names are automatic and not verified.',
  exported_utc:now})))
}
const obsStCols=['layer','data_status','source','source_url','id','name','lat','lon','country','latest_report_utc','reporting_window','pm25_ugm3','note','exported_utc']
function obsExportStations(kind){
 if(!OBS.map)return 'The map is not ready.'
 const rows=obsInView();if(!rows.length)return 'No stations in this map window. Zoom out or switch a layer on.'
 const d=new Date().toISOString().slice(0,10)
 if(kind==='csv')obsDownload(`eteris-atlas-stations-${d}.csv`,obsCsv(rows,obsStCols),'text/csv;charset=utf-8')
 else{
  const b=OBS.map.getBounds()
  obsDownload(`eteris-atlas-stations-${d}.geojson`,JSON.stringify({type:'FeatureCollection',metadata:{exported_utc:new Date().toISOString(),bounds:[b.getWest(),b.getSouth(),b.getEast(),b.getNorth()],note:'Stations in the map window. Check each source for reuse terms. Simulated rows are marked in data_status.'},features:rows.map(r=>{const {lat,lon,...pr}=r;return {type:'Feature',geometry:{type:'Point',coordinates:[lon,lat]},properties:pr}})},null,1),'application/geo+json')
 }
 return rows.length.toLocaleString('en')+' stations saved.'
}
const obsDetCols=['station_id','station_name','timestamp','timestamp_utc','species_common','species_scientific','confidence','recording_url','filter_period_days','filter_time_of_day','filter_zone','filter_min_confidence','filter_species_text','loaded_detections','detections_in_period','source','note','exported_utc']
function obsExportDets(){
 const p=OBS.sel;if(!p||p.kind!=='bw')return 'Select a listening station first.'
 if(!OBS.detsReady)return "No current detections available for export."
 const rows=obsFilteredDets().map(({d})=>({station_id:p.id,station_name:p.name,timestamp:d.timestamp,timestamp_utc:obsIso(d.timestamp),species_common:d.species.commonName,species_scientific:d.species.scientificName,confidence:d.confidence,recording_url:d.soundscape&&d.soundscape.url||'',filter_period_days:OBS.range,filter_time_of_day:OBS.tod,filter_zone:p.air?.zone||"UTC",filter_min_confidence:OBS.conf,filter_species_text:OBS.q.trim(),loaded_detections:OBS.dets.length,detections_in_period:OBS.detTotal==null?'':OBS.detTotal,source:'BirdWeather (BirdNET)',note:'Automatic species names, not verified. One detection is not one bird. Check BirdWeather terms before reuse.',exported_utc:new Date().toISOString()}))
 if(!rows.length)return 'No detections match the filters.'
 obsDownload(`eteris-atlas-detections-${String(p.id).replace(/[^\w-]/g,'')}-${new Date().toISOString().slice(0,10)}.csv`,obsCsv(rows,obsDetCols),'text/csv;charset=utf-8')
 return rows.length+' detections saved. Same rows as the filters show.'
}

function obsDispose(){
 clearTimeout(OBS.timer);clearInterval(OBS.ageTimer);OBS.gen++
 OBS.directoryLimit=6;OBS.country="";OBS.countryHTML=null;OBS.updated={};OBS.requests={};OBS.raw={bw:[],sck:[],sc:[]};OBS.state={};OBS.items={bw:[],sck:[],sc:[],sim:[]}
 OBS.pending=null;OBS.missingStation=false;OBS.cmp=[null,null]
 try{OBS.audio&&OBS.audio.pause()}catch(e){}
 try{OBS.spMap&&OBS.spMap.remove()}catch(e){};OBS.spMap=null
 try{OBS.map&&OBS.map.remove()}catch(e){};OBS.map=null;OBS.layers={};OBS.hits=null;OBS.sel_ring=null;OBS.gbif=null
 OBS.sel=null;OBS.sp=null
}
addEventListener('hashchange',()=>{if(location.hash!=='#map')obsDispose()})

const obsShort={bw:'Listening stations',sck:'Smart Citizen kits',sc:'Air sensors',sim:'ETERIS example nodes',nightc:'Artificial light, 2016',night:'Night lights, daily',aod:'Air haze',rain:'Rain radar'}
function obsLayerRows(){
 const key=(k,id)=>obsRasters[id]?'<span class="obsTag real">Satellite</span>':id==='rain'?'<span class="obsTag real">Radar</span>':k==='real'?'<span class="obsTag real">Measured</span>':'<span class="obsTag sim">Example</span>'
 return obsDefs.map(([g,rows])=>`<fieldset class="obsGroup"><legend>${g}</legend>${rows.map(([id,name,src,kind,color,about])=>`<div class="obsLay"><label><input type="checkbox" data-lay="${id}" ${['bw','sck'].includes(id)?'checked':''}><span class="obsSw ${kind}" style="--c:${color}"></span><span class="obsName"><b>${name}</b>${key(kind,id)}</span></label><button type="button" class="obsI" data-info="${id}" aria-expanded="false" aria-label="About ${escET(name)}">i</button><small class="obsHelp" id="obsHelp-${id}" hidden>${src}. ${about}</small><small class="obsSt" id="obsSt-${id}" role="status"></small></div>`).join('')}</fieldset>`).join('')
}
// Signal lines in the ETERIS style: thick blocks and thin lines that thin out downward. Fixed seed, so it never changes.
function observatoryView(){
 obsDispose()
 main.innerHTML=`<section class="obsHero"><div><span class="tag">Atlas / Public stations</span><h1>Atlas</h1></div><p>Choose a station to explore its reports. Select any point for air estimates. Student prototype · No live ETERIS station in Kaunas.</p></section>
 <div class="obsBar" role="group" aria-label="Map tools">
  <form class="obsSearch" id="obsSearch" role="search"><label for="obsQ" class="obsSr">Go to a place</label><input id="obsQ" type="search" placeholder="City or country" autocomplete="off"><button class="btn" type="submit">Go</button><div id="obsHits"></div></form>
  <button type="button" class="outline" id="obsWorld">See the whole world</button>
  <button type="button" class="outline" id="obsLayersBtn" aria-expanded="false" aria-controls="obsSide" data-top="layers">More data <span id="obsLayerN" hidden></span></button>
 </div>
 <div class="obs">
  <div class="obsMapWrap">
   <div id="obsMap" role="region" aria-label="Interactive map. The list of nearby stations in the details panel works without the map."></div>
   <div id="obsMapMsg" class="obsMapMsg" role="status">Loading the map…</div>
   <div class="obsSide" id="obsSide" role="region" aria-label="More data: layers, time and downloads" hidden>
    <div class="obsSideHead"><b>More data</b><button type="button" class="obsClose" data-top="close">Close</button></div>
    <div class="obsTime"><label for="obsFresh">Stations that reported in the last</label><select id="obsFresh"><option value="1">1 hour</option><option value="24" selected>24 hours</option><option value="168">7 days (archive)</option></select><button type="button" class="outline" id="obsReload" aria-label="Reload station reports">Reload</button></div>
    <label class="countryET">Public stations by country<select id="obsCountry"><option value="">All countries</option></select></label>
    <small>Only stations with a matching country are included when filtered. The map stays in place.</small>
    ${obsLayerRows()}
    <label class="obsDate">Satellite date only <input type="date" id="obsDate" value="${obsDay(1)}" min="${obsDay(60)}" max="${obsDay(0)}"></label>
    <details class="obsDetails"><summary>What this map cannot show yet</summary>
    <ul class="obsGaps"><li><b>Noise.</b> No open global noise map exists. Only single sensors report it.</li><li><b>Radio, 2.4 GHz.</b> No open global source. This is a gap an ETERIS Node would fill.</li><li><b>Street light.</b> Satellites see 500 m pixels, not single lamps. The cloud-free layer is a 2016 picture.</li><li><b>Height.</b> Weather radar shows animals at height, but it is not on this map yet.</li><li><b>Insects.</b> Few open stations identify insects by sound.</li><li><b>Bias.</b> Listening stations cluster in Europe and North America. An empty area is not an empty habitat.</li></ul>
    ${link('Data sources and gaps','#research')}</details>
    <details class="obsDetails" id="obsShare"><summary>Share and download</summary><div class="obsActions"><div class="row wrap"><button type="button" class="outline" data-top="link">Copy link</button><button type="button" class="outline" data-top="csv">Stations, CSV</button><button type="button" class="outline" data-top="geo">Stations, GeoJSON</button></div><input id="obsLinkBox" class="obsLinkBox" readonly hidden aria-label="Link to this view"><small id="obsActMsg" role="status"></small><small class="obsHelpText">The link keeps the map position, layers, date, selected place and filters. Downloads hold the stations in the map window, with source, time and a source label and simulation status.</small></div></details>
   </div>
   <div class="obsKeyMap" id="obsKeyMap" aria-label="Map key"></div>
  </div>
  <aside class="obsPanel" id="obsPanel" aria-live="polite" aria-label="Details"></aside>
 </div>`
 obsHome()
 obsSetupUI()
 obsLegend()
 const host=$('#obsMap')
 obsLeaflet().then(()=>{if(host.isConnected)obsInit()}).catch(e=>{if(!host.isConnected)return;const dir=$('#obsDirectory');if(dir)dir.innerHTML='<a href="#radio">Browse stations in Radio</a>';const note=$('#obsFreshSummary');if(note)note.textContent='Map service unavailable.';const m=$('#obsMapMsg');if(m)m.innerHTML='Map unavailable. Check your connection or <a href="#day">explore a simulated day in Kaunas</a>.'})
}
function obsLegend(){
 const k=$('#obsKeyMap');if(!k)return
 const on=all('[data-lay]').filter(c=>c.checked).map(c=>c.dataset.lay)
 const def={};obsDefs.forEach(([g,rows])=>rows.forEach(r=>{def[r[0]]=r}))
 k.innerHTML=on.map(id=>{const d=def[id];return `<span><i class="${d[3]==='sim'?'sim':''}${obsRasters[id]?' sq':''}" style="--c:${d[4]}"></i>${obsShort[id]}${d[3]==='sim'?' (simulated)':''}</span>`}).join('')
 k.hidden=!on.length
 const n=$('#obsLayerN');if(n)n.textContent=on.length?'('+on.length+')':''
}
function obsSide(open){
 const s=$('#obsSide'),b=$('#obsLayersBtn');if(!s)return
 s.hidden=!open;b.setAttribute('aria-expanded',String(open))
 if(open){const f=s.querySelector('input');f&&f.focus()}else b.focus()
}
function obsSetupUI(){
 $('#obsCountry').onchange=e=>{OBS.country=e.target.value;OBS.directoryLimit=6;obsRefilter();obsSave()}
 $('#obsFresh').onchange=()=>{obsRefilter();obsSave()}
 $('#obsReload').onclick=obsReloadStations
 $('#obsWorld').onclick=()=>{
  if(!OBS.map)return
  const wide=OBS.map.getZoom()<4
  if(OBS.sel){OBS.sel=null;OBS.sel_ring&&OBS.map.removeLayer(OBS.sel_ring);OBS.sel_ring=null;obsHome()}
  if(wide)OBS.map.setView(obsStart.c,obsStart.z);else OBS.map.setView([23,0],obsWorldZoom())
 }
 let queryId=0
 $('#obsQ').oninput=()=>{queryId++;$('#obsHits').textContent=''}
 $('#obsSearch').onsubmit=async e=>{
  e.preventDefault();const q=$('#obsQ').value.trim();if(!q)return
  const box=$('#obsHits'),request=++queryId
  box.textContent='Searching…'
  const local=()=>cities.filter(c=>c[0].toLowerCase().startsWith(q.toLowerCase())).slice(0,5).map(c=>({name:c[0],country:c[1],latitude:c[2],longitude:c[3]}))
  const show=(results,empty)=>{
   if(request!==queryId||!box.isConnected)return
   const j={results}
   box.innerHTML=(j.results||[]).map((r,i)=>`<button type="button" data-i="${i}">${escET(r.name)}<small>${escET([r.admin1,r.country].filter(Boolean).join(', '))}</small></button>`).join('')||empty
   box.querySelectorAll('button').forEach(b=>b.onclick=()=>{const r=j.results[b.dataset.i];box.textContent='';obsPlace(r.latitude,r.longitude,r.name+(r.country?', '+r.country:''),r.feature_code?.startsWith('PCL')?5:10)})
  }
  try{
   const j=await getJ('https://geocoding-api.open-meteo.com/v1/search?count=5&language=en&name='+encodeURIComponent(q))
   show(j.results?.length?j.results:local(),'No place found. Try a nearby city.')
  }catch(err){show(local(),'Online search unavailable. Try a major city or select the map.')}
 }
 all('[data-lay]').forEach(c=>c.onchange=()=>{obsToggle(c.dataset.lay,c.checked);obsLegend()})
 $('#obsDate').onchange=()=>{['night','aod'].forEach(k=>{if(OBS.layers[k]&&OBS.map.hasLayer(OBS.layers[k])){OBS.map.removeLayer(OBS.layers[k]);delete OBS.layers[k];obsToggle(k,true)}});obsSave()}
 $('#obsPanel').onclick=obsClick
 $('#obsPanel').onchange=obsChange
 $('#obsPanel').oninput=e=>{if(e.target.id==='obsFilterQ'){OBS.q=e.target.value;obsRenderDets();obsSave()}}
 const side=$('#obsSide')
 side.onkeydown=e=>{if(e.key==='Escape')obsSide(false)}
 const top=async e=>{
  const b=e.target.closest('[data-top],[data-info]');if(!b)return
  if(b.dataset.info){const h=$('#obsHelp-'+b.dataset.info),o=h.hidden;h.hidden=!o;b.setAttribute('aria-expanded',String(o));return}
  const msg=$('#obsActMsg'),t=b.dataset.top
  if(t==='layers')return obsSide($('#obsSide').hidden)
  if(t==='close')return obsSide(false)
  if(t==='link'){const u=obsLink(),box=$('#obsLinkBox');box.hidden=false;box.value=u;box.select();try{await navigator.clipboard.writeText(u);msg.textContent='Link copied.'}catch(err){msg.textContent='Copy the link from the box.'}}
  else if(t==='csv'||t==='geo')msg.textContent=obsExportStations(t)
 }
 side.onclick=top;$('#obsLayersBtn').onclick=top
}
// First view: Kaunas and its neighbours. The whole world is one button away.
const obsStart={c:[54.9,23.9],z:6.5}
const obsWorldZoom=()=>Math.max(0,Math.log2($('#obsMap').clientWidth/256))
function obsWorldLabel(){const b=$('#obsWorld');if(b&&OBS.map)b.textContent=OBS.map.getZoom()<4?'Back to Kaunas':'See the whole world'}
// A small direct request, so visitors do not wait for the worldwide station list.
function birdGap(rows,lat,lon,period,atlas=true){
 let nearest=null,d=Infinity
 for(const x of rows){
  const km=obsHaversine(lat,lon,x.lat,x.lon)
  if(km<d){nearest=x;d=km}
 }
 if(d<=50)return ''
 const next=nearest?(' Nearest in these results: '+Math.round(d)+' km. '+(atlas?'<button data-act="goto" data-k="bw" data-id="'+escET(nearest.id)+'">'+escET(nearest.name)+'</button>':'')):''
 return 'No BirdWeather report within 50 km of '+(atlas?'this point':'Kaunas')+' in the loaded results ('+period+').'+next+' <a href="#network">Plan a study</a>'
}
function obsGapText(p){
 if(!obsOn('bw'))return 'Bird stations are off. Enable them in More data.'
 if(OBS.state.bw==='error')return 'BirdWeather unavailable. Reload in More data to check coverage.'
 if(OBS.state.bw!=='done')return 'Checking bird stations…'
 return birdGap(OBS.items.bw,p.lat,p.lon,obsWindow())
}
function obsShowGap(){
 const el=$('#obsGap');if(!el||!OBS.map)return
 const c=OBS.map.getCenter(),msg=OBS.map.getZoom()>=5?obsGapText({lat:c.lat,lon:c.lng}):''
 el.hidden=!msg
 if(el.innerHTML!==msg)el.innerHTML=msg
}
function countryOptions(rows,value){
 const opts=[...new Set(rows.map(i=>i.country).filter(Boolean).concat(value?[value]:[]))].sort()
 return '<option value="">All countries</option>'+opts.map(x=>'<option '+(x===value?'selected':'')+'>'+escET(x)+'</option>').join('')
}
function obsCountries(){
 const select=$('#obsCountry');if(!select)return
 const html=countryOptions(obsFeeds.filter(obsOn).flatMap(k=>OBS.raw[k]||[]),OBS.country)
 if(html!==OBS.countryHTML){select.innerHTML=html;OBS.countryHTML=html}
}
function agoET(s){
 const m=Math.round((Date.now()-Date.parse(s))/6e4)
 return !Number.isFinite(m)||m<0?'Time unknown':m<1?'Just now':m<60?m+' min ago':m<1440?Math.round(m/60)+' h ago':Math.round(m/1440)+' d ago'
}
const obsSt=(id,t)=>{const e=$('#obsSt-'+id);if(e)e.textContent=t}
function obsInit(){
 const el=$('#obsMap');if(!el)return
 const L=window.L,map=OBS.map=L.map(el,{preferCanvas:true,worldCopyJump:true,minZoom:0,maxZoom:18,zoomSnap:.5,zoomControl:true,attributionControl:true}).setView(obsStart.c,obsStart.z)
 L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,noWrap:true,className:'obsBase',attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map)
 map.createPane('obsSimPane').style.zIndex=640
 map.on('click',e=>obsPlace(e.latlng.lat,e.latlng.lng,'',Math.max(map.getZoom(),4),true))
 map.on('zoomend',obsWorldLabel)
 map.on('moveend',()=>{clearTimeout(OBS.timer);OBS.timer=setTimeout(()=>{obsMoved();obsSave()},500)})
 $('#obsMapMsg').textContent=''
 OBS.restoring=true
 obsSimNodes()
 const R=obsRestore()
 if(R.view)map.setView(R.view.c,R.view.z,{animate:false})
 all('[data-lay]').filter(c=>c.checked).forEach(c=>obsToggle(c.dataset.lay,true))
 OBS.ageTimer=setInterval(obsRefilter,60000)
 if(R.sel&&obsFeeds.includes(R.sel.kind)){
  OBS.pending=R;OBS.tod=R.tod;OBS.conf=R.conf;OBS.q=R.q
 }else if(R.sel){
  obsSelect(R.sel,R.view?R.view.z:undefined);OBS.tod=R.tod;OBS.conf=R.conf;OBS.q=R.q
  if(R.view)map.setView(R.view.c,R.view.z,{animate:false})
 }
 obsLegend();obsUpdateStations()
 OBS.restoring=false;obsSave()
}
function obsMoved(){if(!OBS.map)return;if(obsOn('sc'))obsLoadSC();obsUpdateStations()}
function obsGroup(id){if(!OBS.layers[id])OBS.layers[id]=L.layerGroup();return OBS.layers[id]}
function obsToggle(id,on){
 if(!OBS.map)return
 setTimeout(obsSave,0)
 if(obsRasters[id])return obsRaster(id,on)
 if(id==='rain')return obsRain(on)
 if(!on){
  OBS.layers[id]&&OBS.map.removeLayer(OBS.layers[id])
  if(obsFeeds.includes(id)){obsResetFeed(id);obsSt(id,'')}
  obsUpdateStations();return
 }
 const g=obsGroup(id);g.addTo(OBS.map)
 if(id==='bw'&&!OBS.state.bw)obsLoadBW()
 if(id==='sck'&&!OBS.state.sck)obsLoadSCK()
 if(id==='sc')obsLoadSC()
 obsUpdateStations()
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
 const m=L.circleMarker([item.lat,item.lon],{radius:r,color:item.kind==='bw'?'#fff':'#17241e',weight:item.kind==='bw'?1:2,dashArray:item.kind==='sc'?'3 2':null,fillColor:color,fillOpacity:fresh?.9:.4})
 m.bindTooltip(escET(item.name+" · "+obsIso(item.latest).slice(0,16).replace("T"," ")+" UTC"),{direction:'top'})
 m.on('click',ev=>{L.DomEvent.stopPropagation(ev);obsSelect(item)})
 return m
}
// Filter by the last observation, not the response time.
const obsFeeds=['bw','sck','sc']
const obsOn=k=>!!$('[data-lay="'+k+'"]')?.checked
const obsHours=()=>Number($('#obsFresh')?.value)||24
const obsWindow=()=>obsHours()===168?'7 days (archive)':obsHours()+' h'
const obsRecent=(i,now=Date.now(),hours=obsHours())=>{
 const age=now-i.reported
 return Number.isFinite(age)&&age>=0&&age<=hours*36e5
}
const obsVisible=()=>[...obsFeeds,'sim'].filter(obsOn).flatMap(k=>OBS.items[k])
function obsFreshSummary(){
 if(!OBS.map)return 'Waiting for station data.'
 const keys=obsFeeds.filter(obsOn),bounds=OBS.map.getBounds()
 if(!keys.length)return 'Public station layers are off.'
 const n=keys.reduce((sum,k)=>sum+OBS.items[k].filter(i=>bounds.contains([i.lat,i.lon])).length,0)
 const status=OBS.country?[OBS.country]:[]
 if(keys.some(k=>OBS.state[k]==='loading'))status.push('Loading')
 if(keys.some(k=>OBS.state[k]==='error'))status.push('Some feeds unavailable')
 if(keys.includes('sc')&&OBS.map.getZoom()<10)status.push('Zoom in for air sensors')
 const checked=keys.map(k=>OBS.updated[k]).filter(Boolean)
 if(checked.length)status.push('Last feed check: '+agoET(new Date(Math.max(...checked)).toISOString()))
 if(OBS.missingStation)status.push('Selected station unavailable in this view')
 const total=keys.reduce((v,k)=>v+OBS.items[k].length,0)
 return [n.toLocaleString('en')+' of '+total.toLocaleString('en')+' loaded public stations in view',obsWindow(),...status].join(' · ')
}
function obsUpdateStations(){
 if(!OBS.map)return
 const p=OBS.sel||OBS.pending?.sel
 if(p&&obsFeeds.includes(p.kind)){
  const found=OBS.items[p.kind].find(i=>String(i.id)===String(p.id))
  if(OBS.pending&&found){
   const R=OBS.pending
   OBS.pending=null;obsSelect(found,R.view?.z)
   OBS.tod=R.tod;OBS.conf=R.conf;OBS.q=R.q
   if(R.view)OBS.map.setView(R.view.c,R.view.z,{animate:false})
   obsSave()
  }else if(!found&&OBS.state[p.kind]!=='loading'){
   OBS.pending=null;OBS.missingStation=true
   if(OBS.sel){OBS.sel=null;OBS.sel_ring&&OBS.map.removeLayer(OBS.sel_ring);OBS.sel_ring=null;obsHome()}
   obsSave()
  }
 }
 obsCountries();obsDirectory()
 const el=$('#obsFreshSummary');if(el)el.textContent=obsFreshSummary()
 obsShowGap()
 const near=$('#obsSec-near .obsBody');if(near&&OBS.sel)near.innerHTML=obsNearby(OBS.sel)
}
function obsResetFeed(k){
 OBS.requests[k]={};OBS.raw[k]=[];OBS.items[k]=[];OBS.state[k]=''
 OBS.layers[k]?.clearLayers()
}
function obsBegin(k){
 obsResetFeed(k)
 OBS.state[k]='loading';obsSt(k,'Loading…')
 const token=OBS.requests[k]
 return ()=>OBS.requests[k]===token&&obsOn(k)&&!!OBS.map
}
function obsRenderFeed(k,rows){
 const now=Date.now(),hours=obsHours(),g=obsGroup(k)
 if(!rows){g.clearLayers();OBS.items[k]=[];rows=OBS.raw[k]}
 for(const i of rows){
  if((OBS.country&&i.country!==OBS.country)||!obsRecent(i,now,hours))continue
  OBS.items[k].push(i)
  g.addLayer(obsDot(i,k==='bw'?'#1a7f5a':k==='sck'?'#3b5bdb':obsPM(i.pm25),k==='sc'?5:4))
 }
 const tail={loading:' · Loading…',error:' · Feed unavailable. Reload to retry.',zoom:' · Zoom to city level.'}
 obsSt(k,OBS.items[k].length.toLocaleString('en')+' loaded across all views · '+obsWindow()+(tail[OBS.state[k]]||''))
}
function obsAppend(k,rows,done=true){
 const now=Date.now(),accepted=[]
 for(const i of rows){
  if(i.lat==null||i.lon==null||!i.latest)continue
  i.lat=+i.lat;i.lon=+i.lon
  if(!(Math.abs(i.lat)<=90&&Math.abs(i.lon)<=180))continue
  i.reported=Date.parse(i.latest)
  if(obsRecent(i,now,168))accepted.push(i)
 }
 OBS.raw[k].push(...accepted)
 if(done){OBS.state[k]='done';OBS.updated[k]=Date.now()}
 obsRenderFeed(k,accepted);obsUpdateStations()
}
function obsFeedError(k,current){
 if(!current())return
 OBS.state[k]='error';obsRenderFeed(k,[]);obsUpdateStations()
}
function obsRefilter(){
 if(!OBS.map)return
 for(const k of obsFeeds)if(obsOn(k))obsRenderFeed(k)
 obsUpdateStations()
}
function obsReloadStations(){
 if(!OBS.map)return
 if(OBS.sel&&obsFeeds.includes(OBS.sel.kind))OBS.pending={sel:OBS.sel,tod:OBS.tod,conf:OBS.conf,q:OBS.q}
 OBS.missingStation=false
 for(const k of obsFeeds)if(obsOn(k))({bw:obsLoadBW,sck:obsLoadSCK,sc:obsLoadSC})[k]()
 obsUpdateStations()
}
async function obsLoadBW(){
 const current=obsBegin('bw')
 try{
  let after=''
  for(let p=0;p<40;p++){
   const d=await bwQ(`{stations(first:500,${after?'after:'+JSON.stringify(after)+',':''}ne:{lat:85,lon:180},sw:{lat:-85,lon:-180},period:{count:7,unit:"day"}){totalCount pageInfo{hasNextPage endCursor} nodes{id name type country coords{lat lon} latestDetectionAt}}}`)
   if(!current())return
   const s=d.stations
   obsAppend('bw',s.nodes.filter(x=>x.coords).map(x=>({kind:'bw',id:x.id,name:x.name||'Station '+x.id,lat:x.coords.lat,lon:x.coords.lon,type:x.type,country:x.country,latest:x.latestDetectionAt})),!s.pageInfo.hasNextPage||p===39)
   if(!s.pageInfo.hasNextPage)break
   after=s.pageInfo.endCursor
  }
 }catch(e){obsFeedError('bw',current)}
}
async function obsLoadSCK(){
 const current=obsBegin('sck')
 try{
  const a=await getJ('https://api.smartcitizen.me/v0/devices/world_map')
  if(!current())return
  obsAppend('sck',a.filter(d=>d.location).map(d=>({kind:'sck',id:d.id,name:d.name||'Kit '+d.id,lat:d.location.latitude,lon:d.location.longitude,city:d.location.city,country:d.location.country,latest:d.last_reading_at})))
 }catch(e){obsFeedError('sck',current)}
}
async function obsLoadSC(){
 const map=OBS.map,current=obsBegin('sc')
 if(map.getZoom()<10){OBS.state.sc='zoom';obsSt('sc','Zoom in to city level to load sensors.');return}
 const b=map.getBounds()
 try{
  const a=await getJ(`https://data.sensor.community/airrohr/v1/filter/box=${b.getNorth().toFixed(3)},${b.getWest().toFixed(3)},${b.getSouth().toFixed(3)},${b.getEast().toFixed(3)}`)
  if(!current())return
  const by=new Map(),now=Date.now()
  for(const r of a){
   const l=r.location
   if(!l||l.indoor||!r.timestamp)continue
   const latest=r.timestamp.replace(' ','T').replace(/^(.*T[0-9:]+(?:[.][0-9]+)?)$/,'$1Z')
   const t=Date.parse(latest)
   if(!Number.isFinite(t)||t>now)continue
   const prev=by.get(l.id)
   if(prev&&prev.t>t)continue
   const o=prev?.t===t?prev:{kind:'sc',id:l.id,name:'Air sensor '+l.id,lat:l.latitude,lon:l.longitude,latest,ts:obsIso(latest).slice(0,19).replace('T',' '),t,v:{}}
   for(const v of r.sensordatavalues||[])if(v.value!=null&&v.value!==''&&Number.isFinite(+v.value))o.v[v.value_type]=+v.value
   o.pm25=o.v.P2
   by.set(l.id,o)
  }
  obsAppend('sc',[...by.values()].filter(i=>Object.keys(i.v).length))
 }catch(e){obsFeedError('sc',current)}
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
const obsSet=h=>{const p=obsP();if(p){p.innerHTML=h;p.scrollTop=0}}
const obsSec=(id,title,body)=>`<section class="obsSec" id="obsSec-${id}"><h3>${title}</h3><div class="obsBody">${body}</div></section>`
const obsFill=(g,id,h)=>{if(g!==OBS.gen)return;const e=$('#obsSec-'+id+' .obsBody');if(e)e.innerHTML=h}
const obsLoad='<p class="obsLoading">Loading…</p>'
const obsPhoto=sp=>sp&&sp.imageUrl?`<figure class="obsPhoto"><img src="${escET(sp.imageUrl)}" alt="${escET(sp.commonName||'')}" loading="lazy"><figcaption>${escET(obsText(sp.imageCredit))} · ${escET(sp.imageLicense||'')}</figcaption></figure>`:''
async function obsHome(){
 const g=++OBS.gen
 obsSet(`<div class="obsIntro"><span class="tag">Public stations</span><h2>Stations in view</h2><small id="obsFreshSummary" role="status">${obsFreshSummary()}</small><p id="obsGap" class="obsGap" hidden></p></div><div id="obsDirectory"></div><details class="obsFold"><summary>BirdWeather worldwide · 24 h</summary>${obsSec('world','Automatic detections',obsLoad)}</details><div class="obsGuide">${link('Try a simulated day','#day')}${link('Data sources','#research')}</div>`)
 obsDirectory()
 try{
  const d=await bwQ('{counts(period:{count:1,unit:"day"}){detections species stations} topSpecies(limit:6,period:{count:1,unit:"day"}){count species{id commonName scientificName imageUrl imageCredit imageLicense}}}')
  OBS.top=d.topSpecies
  obsFill(g,'world',`<p><b>${(+d.counts.detections).toLocaleString('en')}</b> detections of <b>${(+d.counts.species).toLocaleString('en')}</b> species from <b>${(+d.counts.stations).toLocaleString('en')}</b> stations in the last 24 hours.</p><ul class="obsSp">${d.topSpecies.map((t,i)=>`<li><button data-act="topsp" data-i="${i}">${t.species.imageUrl?`<img src="${escET(t.species.imageUrl)}" alt="" loading="lazy">`:''}<span><b>${escET(t.species.commonName)}</b><em>${escET(t.species.scientificName)}</em></span><small>${(+t.count).toLocaleString('en')}</small></button></li>`).join('')}</ul><small class="obsSrc">BirdWeather, automatic species names. Not verified.</small>`)
 }catch(e){obsFill(g,'world','<p>Live counts are unavailable now.</p>')}
}
// Zoomed in: nearest to the map centre first. Zoomed out: latest report first.
function obsListOrder(){
 if(OBS.map.getZoom()<5)return (a,b)=>b.latest_report_utc.localeCompare(a.latest_report_utc)
 const c=OBS.sel?OBS.sel:{lat:OBS.map.getCenter().lat,lon:OBS.map.getCenter().lng},d=r=>obsHaversine(c.lat,c.lon,r.lat,r.lon)
 return (a,b)=>d(a)-d(b)
}
function obsDirectory(){
 const el=$('#obsDirectory')
 if(!el)return
 if(!OBS.map){el.textContent='Loading map…';return}
 const items=obsInView().filter(r=>r.layer!=='sim').sort(obsListOrder())
 const lead=items.find(r=>r.layer==='bw')
 const limit=OBS.directoryLimit||6
 const rows=(lead?[lead,...items.filter(r=>r!==lead)]:items).slice(0,limit)
 el.innerHTML=rows.length?`<ul class="obsList nearby">${rows.map(r=>`<li><button data-act="goto" data-k="${r.layer}" data-id="${escET(r.id)}"><span>${escET(r.name)}<small>${escET(r.source)}${r.country?' · '+escET(r.country):''}</small></span><time datetime="${r.latest_report_utc}" title="${r.latest_report_utc.slice(0,16).replace('T',' ')} UTC">${agoET(r.latest_report_utc)}</time></button></li>`).join('')}</ul>`+(items.length>limit?'<button data-act="moreStations">Show more stations</button>':''):'<p>No reports loaded here yet. Zoom out, or check source status in More data.</p>'
}
function obsPlace(lat,lon,name,zoom,fromClick){
 const near=obsVisible().filter(i=>i.kind!=='sim').map(i=>({i,d:obsHaversine(lat,lon,i.lat,i.lon)})).sort((a,b)=>a.d-b.d)[0]
 if(fromClick&&near&&near.d<.6*Math.pow(2,5-Math.min(OBS.map.getZoom(),9))){return obsSelect(near.i)}
 obsSelect({kind:'place',id:'p',name:name||'Selected place',lat:+lat.toFixed(4),lon:+lon.toFixed(4)},zoom)
}
function obsRing(p){
 if(!OBS.map)return
 OBS.sel_ring&&OBS.map.removeLayer(OBS.sel_ring)
 OBS.sel_ring=L.circleMarker([p.lat,p.lon],{radius:11,color:'#14251e',weight:2.5,fill:false,interactive:false}).addTo(OBS.map)
}
const obsKindLabel={bw:'Measured audio · BirdWeather · Automatic ID',sck:'Measured · Smart Citizen kit',sc:'Measured · Sensor.Community',sim:'Example · Simulated ETERIS station',place:'Place'}
function obsSelect(p,zoom){
 OBS.pending=null;OBS.missingStation=false
 const g=++OBS.gen;OBS.sel=p;OBS.sp=null;OBS.dets=[];OBS.q='';OBS.tod='all';OBS.conf=0;OBS.detTotal=null;OBS.detsReady=false;OBS.detFailed=false
 obsRing(p)
 if(OBS.map){const z=zoom||Math.max(OBS.map.getZoom(),6);OBS.map.setView([p.lat,p.lon],z,{animate:true})}
 const cmpOn=OBS.cmp[0]&&!OBS.cmp[1]&&(OBS.cmp[0].kind+OBS.cmp[0].id+OBS.cmp[0].lat.toFixed(4)+OBS.cmp[0].lon.toFixed(4))!==(p.kind+p.id+p.lat.toFixed(4)+p.lon.toFixed(4))
 obsSet(`<div class="obsHead"><button class="obsBack" data-act="home">← All stations</button><span class="obsKind ${p.kind==='sim'?'sim':p.kind==='place'?'':'real'}">${obsKindLabel[p.kind]}</span><h2>${escET(p.name)}</h2><small>${p.lat.toFixed(3)}, ${p.lon.toFixed(3)}${p.country?' · '+escET(p.country):''}${p.city&&p.kind!=='sim'?' · '+escET(p.city):''}</small><div class="row wrap">${p.kind==='bw'?'<button type="button" class="btn" data-act="radio">Open in Radio</button>':''}<button class="outline" data-act="cmp">${cmpOn?'Compare with '+escET(OBS.cmp[0].name):OBS.cmp[0]?'Compare':'Add to compare'}</button></div></div>`+obsCmpBar()+
  obsSec('air','24 hours · estimated conditions',obsLoad)+historyPanel(p)+
  (p.kind==='bw'?obsSec('bw','Listening station',obsLoad):p.kind==='sck'?obsSec('sck','Latest readings',obsLoad):p.kind==='sc'?obsSec('sc','Latest readings',obsSimple(p)):p.kind==='sim'?obsSec('sim','Simulated example','<p>Simulated.</p>'):'')+
  obsSec('near','Nearby stations',obsNearby(p)))
 historyBind()
 if(!OBS.restoring&&matchMedia('(max-width:900px)').matches)obsP().scrollIntoView({block:'start'})
 obsSave()
 obsAirFill(g,p)
 if(p.kind==='bw')obsStationFill(g,p)
 if(p.kind==='sck')obsKitFill(g,p)
 if(p.kind==='sim')obsSimFill(g,p)
}
function obsSimple(p){return `<dl class="obsDl">${Object.entries(p.v||{}).map(([k,v])=>`<div><dt>${escET({P1:'PM10 µg/m³',P2:'PM2.5 µg/m³',temperature:'Temperature °C',humidity:'Humidity %',pressure:'Pressure Pa'}[k]||k)}</dt><dd>${escET(v)}</dd></div>`).join('')}</dl><small class="obsSrc">Sensor.Community · ${escET(p.ts||'')} UTC. Volunteer sensors are not calibrated.</small>`}
function obsNearby(p){
 const gap=p.kind==='place'?obsGapText(p):''
 const note=gap?'<p class="obsGap">'+gap+'</p>':''
 const pool=obsVisible().filter(i=>!(i.kind===p.kind&&i.id===p.id)).map(i=>({i,d:obsHaversine(p.lat,p.lon,i.lat,i.lon)})).filter(x=>x.d<300).sort((a,b)=>a.d-b.d).slice(0,6)
 if(!pool.length)return note+'<p>No stations within 300 km in the data loaded so far.</p>'
 return note+`<ul class="obsList nearby">${pool.map((x,i)=>`<li><button data-act="goto" data-k="${x.i.kind}" data-id="${escET(x.i.id)}"><span>${escET(x.i.name)}</span><small>${x.d<10?x.d.toFixed(1):Math.round(x.d)} km · ${escET(obsKindLabel[x.i.kind])+' · '+escET(x.i.country||'Country unknown')}</small></button></li>`).join('')}</ul>`
}
async function obsAir(lat,lon){
 const [a,w]=await Promise.all([getJ(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&hourly=pm2_5&past_days=2&forecast_days=1&timezone=auto&timeformat=unixtime`),getJ(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,precipitation,wind_speed_10m&past_days=2&forecast_days=1&timezone=auto&timeformat=unixtime`).catch(()=>null)])
 const ep=a.hourly.time.map(t=>t*1000),now=Date.now()
 const i=ep.findIndex(e=>e<=now&&now<e+3600000)
 if(i<0)throw new Error('Current model hour unavailable')
 const fmt=new Intl.DateTimeFormat('sv-SE',{timeZone:a.timezone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
 const t=ep.map(e=>fmt.format(e).replace(' ','T'))
 const wx=new Map((w?.hourly?.time||[]).map((e,j)=>[e*1000,j]))
 const weather=k=>ep.map(e=>wx.has(e)?w.hourly[k]?.[wx.get(e)]??null:null)
 return {t,ep,zone:a.timezone,pm:a.hourly.pm2_5,temp:weather('temperature_2m'),rain:weather('precipitation'),wind:weather('wind_speed_10m'),noWx:!wx.size,now:i}
}
// Align exact UTC hours, keeping gaps so missing samples do not shift either curve.
function obsSharedPm(x,y,now=Date.now()){
 const from=Math.max(x.ep[0],y.ep[0]),to=Math.min(now,x.ep[x.ep.length-1],y.ep[y.ep.length-1])
 const values=a=>new Map(a.ep.map((e,i)=>[e,a.pm[i]]))
 const a=values(x),b=values(y),ep=[],left=[],right=[]
 for(let e=from;e<=to;e+=3600000){
  ep.push(e);left.push(a.get(e)??null);right.push(b.get(e)??null)
 }
 if(ep.filter((e,i)=>left[i]!=null&&right[i]!=null).length<2)return '<p>Too few matching model hours to compare.</p>'
 const stamp=e=>new Date(e).toISOString().slice(5,16).replace('T',' ')
 return obsChart([{v:left,color:'#123e32',t0:stamp(from),t1:stamp(ep[ep.length-1])},{v:right,color:'#b74017'}],null,'µg/m³','Modelled PM2.5 at matching UTC hours')
}
function obsChart(series,nowI,unit,label){
 const W=320,H=110,P=14,n=series[0].v.length,vals=series.flatMap(s=>s.v.filter(x=>x!=null))
 if(!vals.length)return '<p>No values.</p>'
 const mx=Math.max(...vals,1),mn=Math.min(0,...vals),X=i=>P+i*(W-2*P)/(n-1),Y=v=>H-P-(v-mn)*(H-2*P)/(mx-mn||1)
 const path=s=>s.v.map((v,i)=>v==null?'':(i&&s.v[i-1]!=null?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1)).join('')
 return `<svg class="obsChart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escET(label)}"><line x1="${P}" y1="${Y(0)}" x2="${W-P}" y2="${Y(0)}" stroke="#aebdae"/>${nowI!=null?`<line x1="${X(nowI)}" y1="${P-4}" x2="${X(nowI)}" y2="${H-P}" stroke="currentColor" stroke-dasharray="3 3"/>`:''}${series.map(s=>`<path d="${path(s)}" fill="none" stroke="${s.color}" stroke-width="2"/>`).join('')}<text x="${P}" y="${H-2}" font-size="9" fill="currentColor">${escET(series[0].t0||'')}</text><text x="${W-P}" y="${H-2}" font-size="9" text-anchor="end" fill="currentColor">${escET(series[0].t1||'')}</text><text x="${P}" y="9" font-size="9" fill="currentColor">${Math.round(mx)} ${unit}</text></svg>`
}
async function obsAirFill(g,p){
 try{
  const a=await obsAir(p.lat,p.lon)
  if(g!==OBS.gen||p!==OBS.sel)return
  p.air=a;obsAxisUpdate(g)
  if(p.kind==='bw'){
   const label=$('#obsZone');if(label)label.textContent='Time · '+a.zone
   if(OBS.detsReady)obsRenderDets()
  }
 }catch(e){obsFill(g,'air','<p>Hourly estimates unavailable. Try historical periods below.</p>')}
}
async function obsStationFill(g,p){
 try{
  const id=JSON.stringify(String(p.id))
  const d=await bwQ(`{station(id:${id}){id name type country latestDetectionAt} topSpecies(stationIds:[${id}],limit:8,period:{count:30,unit:"day"}){count species{id commonName scientificName imageUrl imageCredit imageLicense}} counts(stationIds:[${id}],period:{count:7,unit:"day"}){detections species}}`)
  if(g!==OBS.gen||p!==OBS.sel)return
  p.top=d.topSpecies;p.counts=d.counts;if(!p.type&&d.station)p.type=d.station.type
  const lat0=p.latest||(d.station&&d.station.latestDetectionAt);const latest=lat0?new Date(lat0).toISOString().replace('T',' ').slice(0,16)+' UTC':'unknown'
  obsFill(g,'bw',`<p><b>${(+d.counts.detections).toLocaleString('en')}</b> detections of <b>${d.counts.species}</b> species in 7 days. Latest: ${escET(latest)}. Type: ${escET(p.type||'')}.</p>
  ${d.topSpecies.length?`<details class="obsFold"><summary>Most detected · 30 days</summary><ul class="obsSp">${d.topSpecies.map((t,i)=>`<li><button data-act="sp30" data-i="${i}">${t.species.imageUrl?`<img src="${escET(t.species.imageUrl)}" alt="" loading="lazy">`:''}<span><b>${escET(t.species.commonName)}</b><em>${escET(t.species.scientificName)}</em></span><small>${t.count}</small></button></li>`).join('')}</ul></details>`:''}
  <h4>Detections</h4><div class="obsFilters"><label>Period<select id="obsRange"><option value="1">Last 24 hours</option><option value="7">7 days</option><option value="30">30 days</option></select></label><label><span id="obsZone">Time · ${escET(p.air?.zone||"UTC")}</span><select id="obsTod"><option value="all">All day</option><option value="night">21:00 to 04:00</option><option value="dawn">04:00 to 09:00</option><option value="day">09:00 to 17:00</option><option value="dusk">17:00 to 21:00</option></select></label><label>Min. confidence<select id="obsConf"><option value="0">Any</option><option value="0.5">50% or more</option><option value="0.7">70% or more</option><option value="0.9">90% or more</option></select></label><label>Species<input type="search" id="obsFilterQ" placeholder="Name"></label></div><div id="obsDets" aria-live="polite"></div><div class="row wrap"><button type="button" class="outline" data-act="dldet" disabled>Download these detections, CSV</button></div><small id="obsDlMsg" class="obsSrc" role="status"></small><small class="obsSrc">Unverified · Automatic IDs may be wrong. Calls can repeat and listening hours are unknown.</small>`)
  $('#obsRange').value=String(OBS.range);$('#obsTod').value=OBS.tod;$('#obsConf').value=String(OBS.conf);$('#obsFilterQ').value=OBS.q;obsLoadDets(g)
 }catch(e){obsFill(g,'bw','<p>This station could not be loaded now.</p>')}
}
async function obsLoadDets(g){
 const box=$('#obsDets'),p=OBS.sel,range=OBS.range
 if(!box||g!==OBS.gen||!p)return
 const request=++OBS.detRequest
 const current=()=>request===OBS.detRequest&&g===OBS.gen&&p===OBS.sel&&range===OBS.range
 const button=$('[data-act="dldet"]'),msg=$('#obsDlMsg')
 if(button)button.disabled=true
 if(msg)msg.textContent=''
 OBS.dets=[];OBS.detTotal=null;OBS.detsReady=false;OBS.detFailed=false
 box.innerHTML=obsLoad;obsAxisUpdate(g)
 try{
  const id=JSON.stringify(String(p.id))
  const d=await bwQ(`{detections(stationIds:[${id}],first:100,period:{count:${range},unit:"day"}){nodes{id timestamp confidence species{id commonName scientificName imageUrl imageCredit imageLicense} soundscape{url duration}}} counts(stationIds:[${id}],period:{count:${range},unit:"day"}){detections}}`)
  if(!current())return
  OBS.dets=d.detections.nodes;OBS.detTotal=d.counts&&Number.isFinite(+d.counts.detections)?+d.counts.detections:null;OBS.detsReady=true;obsRenderDets();obsSave()
  if(button)button.disabled=false
 }catch(e){
  if(!current())return
  OBS.detsReady=false;OBS.detFailed=true
  box.innerHTML='<p>Detections are unavailable now.</p>';obsAxisUpdate(g)
 }
}
const obsTodOk=(h,t)=>t==='all'||(t==='night'&&(h>=21||h<4))||(t==='dawn'&&h>=4&&h<9)||(t==='day'&&h>=9&&h<17)||(t==='dusk'&&h>=17&&h<21)
function stationTime(t){
 const z=OBS.sel?.air?.zone
 return z?wClock(Date.parse(t),z)+' local · '+airStamp(t):airStamp(t)
}
function obsFilteredDets(){
 const q=OBS.q.trim().toLowerCase()
 return OBS.dets.map((d,i)=>({d,i})).filter(({d})=>obsTodOk(OBS.sel?.air?.zone?+wClock(Date.parse(d.timestamp),OBS.sel.air.zone).slice(0,2):new Date(d.timestamp).getUTCHours(),OBS.tod)&&d.confidence>=OBS.conf&&(!q||(d.species.commonName+' '+d.species.scientificName).toLowerCase().includes(q)))
}
function obsRenderDets(){
 if(!OBS.detsReady)return
 const box=$('#obsDets');if(!box)return
 const rows=obsFilteredDets(),cap=OBS.detTotal!=null&&OBS.detTotal>OBS.dets.length
 box.innerHTML=(cap?`<p class="obsNote">Loaded the newest ${OBS.dets.length} of ${OBS.detTotal.toLocaleString('en')} detections in this period. Filters work on these only. Earlier detections may be missing.</p>`:'')+(rows.length?`<p class="obsCount">${rows.length} of ${OBS.dets.length} loaded shown${rows.length>60?'. The list shows 60. The download has all '+rows.length:''}</p><ul class="obsDet">${rows.slice(0,60).map(({d,i})=>`<li><button data-act="det" data-i="${i}"><b>${escET(d.species.commonName)}</b><em>${escET(d.species.scientificName)}</em><small>${stationTime(d.timestamp)} · ${Math.round(d.confidence*100)}%</small></button>${d.soundscape&&d.soundscape.url?`<button class="obsPlay" data-act="play" data-i="${i}" aria-label="Play recording of ${escET(d.species.commonName)}">▶</button>`:''}</li>`).join('')}</ul>`:'<p>No detections match. Try a longer period or a lower confidence.</p>')
 obsAxisUpdate(OBS.gen)
}
// ---------- one time axis: model air and weather with detections ----------
function obsAxisUpdate(g){
 const p=OBS.sel,a=p?.air
 if(g!==OBS.gen||!a||!$('#obsSec-air'))return
 const offset=Math.max(0,a.now-23),epochs=a.ep.slice(offset,a.now+1)
 const vals=k=>a[k].slice(offset,a.now+1)
 const rows=[['PM2.5 (est.)',vals('pm'),' µg/m³'],['Temp.',vals('temp'),' °C'],['Wind',vals('wind'),' km/h'],['Rain',vals('rain'),' mm']]
 const birds=p.kind==='bw',capped=OBS.detTotal==null||OBS.detTotal>OBS.dets.length
 if(birds){
  const events=obsFilteredDets().map(({d})=>Date.parse(d.timestamp))
  const earliest=capped?Math.min(...OBS.dets.map(d=>Date.parse(d.timestamp))):0
  rows.push(['Calls',epochs.map(t=>{const n=events.filter(e=>e>=t&&e<t+36e5).length;return !OBS.detsReady||(!n&&t<earliest)?null:n}),''])
 }
 const prev=$('#obsSlider')?.value
 const markup=rows.map(([name,values,unit],k)=>{
  const raw=values.filter(Number.isFinite),min=Math.min(0,...raw),max=Math.max(1,...raw)
  return `<div class="homeReading ${k===4?'animal':''}"><span>${name}</span><div class="ribbon">${values.map((v,i)=>`<b style="height:${v==null?0:6+90*(v-min)/(max-min)}%"></b>`).join('')}</div><output></output></div>`
 }).join('')
 obsFill(g,'air',`<div id="obsSignals"><div class="obsStamp"><span>${escET(a.zone)}</span><output id="obsAt"></output></div>${markup}<div class="homeAxis"><input type="range" id="obsSlider" aria-label="Local hour" min="0" max="${epochs.length-1}" value="${prev??epochs.length-1}"><div>${[0,epochs.length-1].map(i=>'<span>'+a.t[offset+i].slice(11,16)+'</span>').join('')}</div></div></div>
 <small class="obsSrc">Estimated · <a href="https://open-meteo.com/en/docs/air-quality-api">CAMS PM2.5</a> and <a href="https://open-meteo.com/en/docs">Open-Meteo weather</a> · local time. Each row has its own scale. Gaps mean no data.${birds?' Calls are automatic BirdWeather detections, unverified. '+(OBS.detFailed?'No detection feed.':!OBS.detsReady?'Loading calls…':capped?'Only recent records loaded.':'Current hour incomplete.'):''}</small>`)
 const input=$('#obsSlider')
 const draw=()=>{
  const i=+input.value
  $('#obsAt').textContent=a.t[offset+i].replace('T',' ')+' / '+new Date(epochs[i]).toISOString().slice(11,16)+' UTC'
  input.setAttribute('aria-valuetext',$('#obsAt').textContent)
  $('#obsSignals').style.setProperty('--pos',100*(i+.5)/epochs.length+'%')
  all('#obsSignals .homeReading output').forEach((el,k)=>{const v=rows[k][1][i];el.textContent=v==null?(k===4?'No coverage':'No estimate'):Math.round(v*10)/10+rows[k][2]})
 }
 input.oninput=draw
 all('#obsSignals .ribbon').forEach(r=>r.onclick=e=>{const b=r.getBoundingClientRect();input.value=Math.floor((e.clientX-b.left)/b.width*epochs.length);draw()})
 draw()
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
 obsSet(`<div class="obsHead"><button class="obsBack" data-act="backsel">← ${escET(b.name)}</button><span class="obsKind">Compare</span><h2>${escET(a.name)} and ${escET(b.name)}</h2><small>${obsHaversine(a.lat,a.lon,b.lat,b.lon).toFixed(0)} km apart</small></div>`+historyPanel(a,b)+obsSec('cair','PM2.5 · shared hours (UTC)',obsLoad)+obsSec('cnow','Right now',obsLoad)+obsSec('csp','Top 8 species per station, 30 days',obsLoad))
 historyBind()
 const get=async p=>(p.air&&Date.now()-p.air.ep[p.air.now]<3600000?p.air:null)||(p.air=await obsAir(p.lat,p.lon))
 try{
  const [x,y]=await Promise.all([get(a),get(b)])
  obsFill(g,'cair',obsSharedPm(x,y)+`<p class="obsLegend"><i style="background:#123e32"></i>A ${escET(a.name)} <i style="background:#b74017"></i>B ${escET(b.name)}</p><small class="obsSrc">Nearby places can share one model cell. Matching model values do not establish equal street conditions.</small>`)
  const f=(v,u)=>v==null?'–':(typeof v==='number'?Math.round(v*10)/10:v)+u
  obsFill(g,'cnow',`<div class="obsTable" role="region" tabindex="0" aria-label="Current values"><table><thead><tr><th></th><th>A</th><th>B</th></tr></thead><tbody><tr><th>Local model hour</th><td>${escET(x.t[x.now].replace('T',' '))}</td><td>${escET(y.t[y.now].replace('T',' '))}</td></tr><tr><th>Type</th><td>${escET(obsKindLabel[a.kind])}</td><td>${escET(obsKindLabel[b.kind])}</td></tr><tr><th>PM2.5</th><td>${f(x.pm[x.now],' µg/m³')}</td><td>${f(y.pm[y.now],' µg/m³')}</td></tr><tr><th>Temperature</th><td>${f(x.temp[x.now],' °C')}</td><td>${f(y.temp[y.now],' °C')}</td></tr><tr><th>Wind</th><td>${f(x.wind[x.now],' km/h')}</td><td>${f(y.wind[y.now],' km/h')}</td></tr></tbody></table></div>`)
 }catch(e){obsFill(g,'cair','<p>Air data is unavailable now.</p>');obsFill(g,'cnow','')}
 const sp=async p=>{if(p.kind!=='bw')return null;if(p.top)return p.top.slice(0,8);const id=JSON.stringify(String(p.id));const d=await bwQ(`{topSpecies(stationIds:[${id}],limit:8,period:{count:30,unit:"day"}){count species{id commonName scientificName}}}`);return p.top=d.topSpecies}
 try{
  const [s1,s2]=await Promise.all([sp(a),sp(b)])
  const list=(s,p)=>s?`<ul class="obsList">${s.slice(0,8).map(t=>`<li>${escET(t.species.commonName)} <small>${t.count}</small></li>`).join('')}</ul>`:`<p>${p.kind==='sim'?'Simulated node. No real detections.':'This is not a listening station. No species data.'}</p>`
  let shared=''
  if(s1&&s2){const m=new Set(s1.map(t=>t.species.scientificName)),both=s2.filter(t=>m.has(t.species.scientificName)).map(t=>t.species.commonName);shared=`<p><b>${both.length}</b> species in both top lists${both.length?': '+both.slice(0,8).map(escET).join(', '):''}.</p>`}
  obsFill(g,'csp',`<div class="obsTwo"><div><h4>A</h4>${list(s1,a)}</div><div><h4>B</h4>${list(s2,b)}</div></div>${shared}<small class="obsSrc">Only the top eight automatic identifications per station are compared. Other species may overlap. Identifications are unverified and counts depend on listening time.</small>`)
 }catch(e){obsFill(g,'csp','<p>Species lists are unavailable now.</p>')}
}

// ---------- events ----------
function obsClick(e){
 const b=e.target.closest('[data-act]');if(!b)return
 const a=b.dataset.act,p=OBS.sel
 if(a==='radio'&&p?.kind==='bw'){window.radioStation={...p};location.hash='radio';return}
 if(a==='home'){OBS.pending=null;OBS.missingStation=false;OBS.sel=null;OBS.cmp=[null,null];OBS.map?.setView([23,0],Math.max(0,Math.log2($('#obsMap').clientWidth/256)));if(innerWidth<=900)$('#obsSearch').scrollIntoView();OBS.sel_ring&&OBS.map&&OBS.map.removeLayer(OBS.sel_ring);OBS.sel_ring=null;obsSave();return obsHome()}
 if(a==='backsel')return p?(OBS.cmp[1]&&b.textContent.includes(OBS.cmp[1].name)?obsSelectKeep():obsSelectKeep()):obsHome()
 if(a==='moreStations'){const n=OBS.directoryLimit||6;OBS.directoryLimit=n+30;obsDirectory();$('#obsDirectory').querySelectorAll('li button')[n]?.focus();return}
 if(a==='goto'){const it=OBS.items[b.dataset.k].find(x=>String(x.id)===b.dataset.id);return it&&obsSelect(it)}
 if(a==='cmp')return obsCmpAdd()
 if(a==='cmpshow')return obsCmpShow()
 if(a==='cmpclear'){OBS.cmp=[null,null];return p?obsSelectKeep():obsHome()}
 if(a==='topsp'){const t=OBS.top[+b.dataset.i];return obsShowSpecies(t.species.scientificName,t.species.commonName)}
 if(a==='sp30'){const t=p.top[+b.dataset.i];return obsShowSpecies(t.species.scientificName,t.species.commonName)}
 if(a==='det'){const d=OBS.dets[+b.dataset.i];return obsShowSpecies(d.species.scientificName,d.species.commonName,d)}
 if(a==='simsp')return obsShowSpecies(b.dataset.sci,b.dataset.name)
 if(a==='play'){const d=OBS.dets[+b.dataset.i];if(!OBS.audio)OBS.audio=new Audio();OBS.audio.pause();OBS.audio.src=d.soundscape.url;OBS.audio.play().catch(()=>{b.textContent='!'});return}
 if(a==='dldet'){const m=$('#obsDlMsg');if(m)m.textContent=obsExportDets();return}
 if(a==='gbifmain')return obsGbifMain(b.dataset.key)
 if(a==='hits')return obsHits(b.dataset.sci)
}
function obsChange(e){
 const t=e.target
 if(t.id==='obsRange'){OBS.range=+t.value;obsLoadDets(OBS.gen);obsSave()}
 if(t.id==='obsTod'){OBS.tod=t.value;obsRenderDets();obsSave()}
 if(t.id==='obsConf'){OBS.conf=+t.value;obsRenderDets();obsSave()}
}

route()
