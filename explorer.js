const atlasOrder=[0,1,2,5,3,4]
let chosenMetrics=[0,4],atlasHour=7,showModel=false
function isPilot(){return chosenCount===1&&!pairMode&&!countryScope&&!fieldPins[0]&&primary===kaunasId&&!showModel}
function enterPilot(){
 showModel=false;pairMode=false;slot=0;fieldPins.fill(null);pickCity(kaunasId)
}
function atlasBars(m,j){
 const values=Array.from({length:24},(_,h)=>val(m,j,idx(h)))
 const low=[30,0,-100,0,0,0][m],high=[80,50,-40,30,30,40][m]
 return '<div class="etBars" aria-hidden="true">'+values.map((v,h)=>'<i class="'+(atlasHour===h?'now':'')+'" style="height:'+(v==null?0:4+96*lineWidth(v,low,high))+'%" title="'+clock(h)+' · '+fmt(v)+'"></i>').join('')+'</div>'
}
function atlasStation(j){
 site=j;hour=idx(atlasHour);demo=true
 layers=chosenMetrics.map(i=>atlasOrder[i])
 const output=$('#etReadings')
 if(!output)return
 output.innerHTML='<small>14 Sep 2026 · Kaunas · local time</small><div class="row wrap"><strong>'+sites[j][0]+'</strong><b>'+clock(atlasHour)+' · '+sunNames[localSky(sunDate,j)[atlasHour][6]]+'</b></div>'+
 chosenMetrics.map(i=>{
 const m=atlasOrder[i],v=val(m,j,hour)
 return '<div class="etTrace '+(i>=4?'animal':'')+'"><div class="row wrap"><span>'+purpose[i][0]+'</span><b>'+(v==null?'Missing':v+' '+units[m])+'</b></div>'+atlasBars(m,j)+'</div>'
 }).join('')+'<div class="row"><small>00</small><small>06</small><small>12</small><small>18</small><small>24</small></div>'
 $('#stationMatrix').innerHTML='<div class="row wrap"><strong>Compare stations</strong><small>'+clock(atlasHour)+' · Simulated</small></div><div class="etCells"><b>Layer</b>'+sites.map(([n],k)=>'<button aria-pressed="'+(j===k)+'" onclick="atlasStation('+k+')">'+n+'</button>').join('')+chosenMetrics.map(i=>'<span>'+purpose[i][0]+'<small>'+purpose[i][1]+'</small></span>'+sites.map((_,k)=>'<b>'+fmt(val(atlasOrder[i],k,hour))+'</b>').join('')).join('')+'</div>'
 all('.pinChoice').forEach((el,k)=>pressed(el,j===k))
 all('.kPin').forEach((el,k)=>{pressed(el,j===k);el.innerHTML='0'+(k+1)+'<span>'+fmt(val(layers[0],k,hour))+'</span>'})
 all('.etBars').forEach(b=>b.onclick=e=>{const box=b.getBoundingClientRect();$('#atTime').value=Math.min(23,Math.floor(24*(e.clientX-box.x)/box.width));$('#atTime').oninput()})
}
function stationPanel(){
 $('#localData').innerHTML='<small>Simulated · 3 stations</small><div class="pinGrid">'+sites.map((s,j)=>'<button class="pinChoice" onclick="atlasStation('+j+')">0'+(j+1)+' '+s[0]+'</button>').join('')+'</div><div id="etReadings" aria-live="polite"></div><input id="atTime" aria-label="Local hour" type="range" min="0" max="23" value="'+atlasHour+'"><p class="etFine">Each row has its own scale. Select layers above to compare hourly patterns.</p><div class="row wrap">'+link('Station sounds','#radio','outline')+link('24-hour map','#day')+'</div><button class="outline" onclick="showModel=true;localData()">Switch to regional estimates</button>'
 $('#atTime').oninput=e=>{atlasHour=+e.target.value;atlasStation(site)}
 atlasStation(site)
}
function atlasMode(){
 const pilot=isPilot()
 $('.leftWorld').classList.toggle('pilotView',pilot)
 $('#kaunasMap').hidden=!pilot
 if(pilot){
 const i=chosenMetrics[0]
 $('#kaunasMap').innerHTML='<div class="etBase">'+sites.map(([n,x,y],k)=>'<button aria-label="'+n+' simulated station" class="kPin" style="'+coord(x,y)+'" onclick="atlasStation('+k+')"></button>').join('')+'</div><small>Simulation · '+purpose[i][0]+' / '+purpose[i][1]+' · <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a></small><div id="stationMatrix"></div>'
 }else streetMap?.invalidateSize({pan:false})
 $('#layerSelect').innerHTML=pilot?chips():'<div class="etModes"><button onclick="enterPilot()">Kaunas · 3 simulated stations</button><span>Regional estimates · PM2.5, wind & temperature</span></div>'
}
async function cityConditions(){
 const target=$('#conditionsET')
 await Promise.all(visibleSlots().map(async j=>{
 const {lat,lon,name}=atlasPlace(j)
 const item=document.createElement('div');target.append(item)
 item.textContent='Checking weather…'
 try{
 const r=await fetch('https://api.open-meteo.com/v1/forecast?latitude='+lat+'&longitude='+lon+'&current=temperature_2m,wind_speed_10m&timeformat=unixtime',{signal:AbortSignal.timeout(9000)})
 if(!r.ok)throw Error()
 const a=(await r.json()).current,delta=Date.now()-a.time*1000
 if(![delta,a.temperature_2m,a.wind_speed_10m].every(Number.isFinite)||delta<0||delta>86400000)throw Error()
 item.innerHTML='<small>'+name+' · '+new Date(a.time*1000).toISOString().slice(11,16)+' UTC</small><div class="row wrap"><b>'+a.temperature_2m+' °C</b><b>Wind '+a.wind_speed_10m+' km/h</b></div>'
 }catch{item.textContent=name+' · Weather unavailable'}
 }))
}
async function regionSamples(ids){
 const out=$('#samplesET')
 for(const i of ids.slice(0,3)){
 const [name,,lat,lon]=cities[i],b=document.createElement('button')
 b.textContent=name+' · …';b.onclick=()=>pickCity(i);out.append(b)
 fetch('https://air-quality-api.open-meteo.com/v1/air-quality?latitude='+lat+'&longitude='+lon+'&current=pm2_5&timeformat=unixtime',{signal:AbortSignal.timeout(9000)}).then(r=>r.json()).then(({current:a})=>{
 const d=Date.now()-a.time*1000
 if(!Number.isFinite(a.pm2_5)||a.pm2_5<0||!(d>=0&&d<=86400000))throw Error()
 b.textContent=name+' · '+a.pm2_5+' µg/m³ · '+new Date(a.time*1000).toISOString().slice(11,16)+' UTC'
 }).catch(()=>b.textContent=name+' · No estimate')
 }
}
