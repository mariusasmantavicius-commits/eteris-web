// Reproject the original atlas artwork into the street map's tile coordinates.
function overviewLayer(map){
 const Grid=L.GridLayer.extend({
 createTile(c){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 canvas.width=canvas.height=512
 const width=256*2**c.z,ox=c.x*256,oy=c.y*256
 function draw(){
 ctx.clearRect(0,0,512,512)
 for(let row=0;row<512;row++){
 const lat=180/Math.PI*Math.atan(Math.sinh(Math.PI*(1-2*(oy+(row+.5)/2)/width)))
 const y=(85-lat)*land.naturalHeight/160
 if(y>=0&&y<land.naturalHeight)ctx.drawImage(land,ox/width*land.naturalWidth,y,256/width*land.naturalWidth,1,0,row,512,1)
 }
 ctx.fillStyle='#153f34'
 for(const pt of overviewPoints){
 const x=pt.x*width-ox,y=pt.y*width-oy
 if(x< -3||x>259||y< -3||y>259)continue
 const size=c.z<3?5:7
 ctx.fillRect(Math.round(2*x-size/2),Math.round(2*y-size/2),size,size)
 }
 }
 if(land.naturalWidth)draw();else land.addEventListener('load',draw,{once:true})
 return canvas
 }
 })
 const overviewPoints=cities.map(c=>map.project([c[2],c[3]],0).divideBy(256))
 return new Grid({pane:'atlasArt',maxZoom:5,noWrap:true,updateWhenIdle:true})
}
function originalAtlas(){
 if(!streetMap)return
 const size=streetMap.getSize()
 streetMap.setView([19,0],Math.max(0,Math.floor(Math.log2(Math.min(size.x,size.y*1.98)/256)*10)/10),{animate:false})
}
function overviewPick(map,e){
 const pt=e.containerPoint
 let distance=12,selected=-1
 cities.forEach((v,i)=>{
 const p=map.latLngToContainerPoint([v[2],v[3]]),d=pt.distanceTo(p)
 if(d<distance){distance=d;selected=i}
 })
 if(selected<0)return false
 pickCity(selected);return true
}
let streetMap,streetView,streetObserver,libraryReady,cityMarkers,siteMarkers
const fieldPins=[null,null]
function atlasPlace(j){
 let i=both()[j],pin=fieldPins[j]
 return pin||{name:cities[i][0],lat:cities[i][2],lon:cities[i][3]}
}
function clearStreet(){
 streetObserver?.disconnect()
 if(streetMap){streetMap.remove();streetMap=null}
}
function setStreetView(lat,lon,z){
 streetView=[lat,lon,z]
 streetMap?.setView([lat,lon],z,{animate:false})
}
function openStreetCity(i){
 setStreetView(cities[i][2],cities[i][3],13)
}
function streetFocus(j){
 const p=atlasPlace(j)
 setStreetView(p.lat,p.lon,fieldPins[j]?16:13)
}
function planAt(j,t,paired=false){
 const p=atlasPlace(j)
 chapterCity=fieldPins[j]?'':p.name
 planSpot=p.lat.toFixed(5)+', '+p.lon.toFixed(5)
 const other=atlasPlace(1-j)
 planWindow='';planReference=paired?(fieldPins[1-j]?'':other.name+' · ')+other.lat.toFixed(5)+', '+other.lon.toFixed(5):''
 planTopic=t;location.hash='network'
}
function putSite(lat,lon){
 const j=slot
 fieldPins[j]={lat,lon,name:'Site '+ 'AB'[j]+' · '+lat.toFixed(4)+', '+lon.toFixed(4)}
 selectPoint()
}
function siteSymbols(){
 if(!streetMap)return
 siteMarkers.clearLayers()
 for(const j of visibleSlots()){
 const p=atlasPlace(j)
 const icon=L.divIcon({className:'studyMarker',html:'<span class="side'+j+'">'+(pairMode?'AB'[j]:'+')+'</span>',iconSize:[30,34],iconAnchor:[15,34]})
 L.marker([p.lat,p.lon],{icon,title:p.name,keyboard:true,alt:pairMode?'Site '+'AB'[j]:'Selected point',draggable:true}).addTo(siteMarkers)
 .on('dragend',e=>{const q=e.target.getLatLng().wrap();slot=j;putSite(q.lat,q.lng)})
 .on('click',()=>selectSlot(j))
 }
 streetHint()
}
function streetHint(){
 if(!streetMap)return
 const z=streetMap.getZoom()
 $('#atlasFocusLabel').textContent=z<10?'Select a city or zoom in to choose a point.':'Tap the map to place '+(pairMode?'AB'[slot]:'a point')+'. Drag the pin to adjust.'
}
function cityDots(){
 if(!streetMap)return
 cityMarkers.clearLayers()
 const z=streetMap.getZoom(),seen=new Set(),bounds=streetMap.getBounds().pad(.1)
 if(z>=11||z<5)return
 cities.forEach(([n,cc,lat,lon],i)=>{
 if(!bounds.contains([lat,lon]))return
 const p=streetMap.latLngToContainerPoint([lat,lon]),gap=z<4?17:10,key=Math.round(p.x/gap)+'/'+Math.round(p.y/gap)
 if(seen.has(key))return
 seen.add(key)
 L.marker([lat,lon],{icon:L.divIcon({className:'atlasSquare',iconSize:[8,8]}),keyboard:false,bubblingMouseEvents:false}).bindTooltip(nameOf(i)).on('click',()=>pickCity(i)).addTo(cityMarkers)
 })
}
function mountStreet(){
 const el=$('#streetMap')
 if(!el)return
 if(!window.L){
 if(!libraryReady){
 libraryReady=new Promise(resolve=>{
 const css=document.createElement('link');css.rel='stylesheet';css.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';document.head.append(css)
 const s=document.createElement('script');s.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';s.crossOrigin='anonymous';s.integrity='sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';s.onload=()=>resolve(true);s.onerror=()=>resolve(false);document.head.append(s)
 })
 }
 libraryReady.then(ok=>{if(!el.isConnected)return;if(ok)mountStreet();else $('#streetState').textContent='Street map unavailable. Showing the simplified city index.'})
 return
 }
 clearStreet()
 el.hidden=false;$('.earth').hidden=true
 const map=streetMap=L.map(el,{zoomControl:false,worldCopyJump:false,zoomSnap:.1,minZoom:0,maxBounds:[[-85,-180],[85,180]],maxBoundsViscosity:1,maxZoom:19,zoomAnimation:false,attributionControl:true})
 map.attributionControl.setPrefix(false)
 const artwork=map.createPane('atlasArt')
 artwork.style.zIndex=250;artwork.style.pointerEvents='none'
 overviewLayer(map).addTo(map)
 const adapt=()=>{
 const z=map.getZoom()
 const mix=Math.max(0,Math.min(1,(z-3.5)/1.5))
 artwork.style.opacity=1-mix
 map.getPane('tilePane').style.opacity=mix
 el.dataset.level=z<4?'world':z<11?'region':'street'
 }
 map.on('zoom viewreset',adapt)
 const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{minZoom:3,maxZoom:19,noWrap:true,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'}).addTo(map)
 let ok=0,bad=0
 tiles.on('loading',()=>{ok=bad=0}).on('tileload',()=>ok++).on('tileerror',()=>bad++).on('load',()=>{
 if(streetMap!==map)return
 $('#streetState').textContent=bad&&!ok?'Street tiles unavailable. Check your connection or retry.':''
 })
 cityMarkers=L.layerGroup().addTo(map);siteMarkers=L.layerGroup().addTo(map)
 map.on('moveend',()=>{const p=map.getCenter();streetView=[p.lat,p.lng,map.getZoom()];cityDots();streetHint()})
 map.on('click',e=>{const q=e.latlng.wrap();if(map.getZoom()<5&&overviewPick(map,e))return;if(map.getZoom()<10){map.setView(q,Math.min(12,map.getZoom()+3));return}putSite(q.lat,q.lng)})
 if(streetView)map.setView(streetView.slice(0,2),streetView[2])
 else originalAtlas()
 adapt()
 L.control.zoom({position:'topright'}).addTo(map)
 L.control.scale({imperial:false}).addTo(map)
 streetObserver=new ResizeObserver(()=>{const fit=map.getZoom()<3&&Math.abs(map.getCenter().lng)<1;map.invalidateSize({pan:false});if(fit)originalAtlas()})
 streetObserver.observe(el)
 siteSymbols();cityDots()
}
function showPair(){
 if(!streetMap)return
 const points=[0,1].map(j=>{const p=atlasPlace(j);return [p.lat,p.lon]})
 streetMap.fitBounds(points,{padding:[45,45],maxZoom:17})
}
function resetStreet(){pairMode=false;countryScope='';chosenCount=0;fieldPins.fill(null);slot=0;streetView=null;resetAtlas();originalAtlas();localData()}
function regionalDay(results){
 const out=$('#regionalDay');if(!out)return
 const [a,b]=results
 if(!a?.hours||!b?.hours){out.innerHTML='';return}
 const times=[...a.hours.keys()].filter(t=>b.hours.has(t)).sort((x,y)=>x-y).slice(-24)
 if(!times.length){out.innerHTML='';return}
 const max=Math.max(1,...times.flatMap(t=>[a.hours.get(t),b.hours.get(t)]))
 const stamp=t=>new Date(t).toISOString().slice(11,16)
 out.innerHTML=`<div class="row wrap"><strong>PM2.5 · ${times.length} of 24 hours matched</strong><small>Regional model · UTC · matched times only</small></div><div class="solar">${worldSky(times)}</div><div class="twinChart">${times.map((t,i)=>`<button title="${stamp(t)} UTC" aria-label="${stamp(t)} UTC">${results.map(r=>`<span style="height:${5+88*lineWidth(r.hours.get(t),0,max)}%"></span>`).join('')}</button>`).join('')}</div><div class="row"><small>${stamp(times[0])}</small><small>${stamp(times.at(-1))}</small></div><input type="range" min="0" max="${times.length-1}" aria-label="Regional model hour"><div id="airWhen"></div><p>A and B show estimated light phases at each location for the same UTC hours. Thicker lines indicate higher PM2.5. Nearby sites may share a model cell.</p>`
 const range=out.querySelector('input')
 range.oninput=()=>{let t=times[+range.value];out.querySelectorAll('.skyTrack').forEach(row=>Array.from(row.children).forEach((el,i)=>el.classList.toggle('sunPick',i===+range.value)));out.querySelectorAll('button').forEach((x,i)=>x.classList.toggle('picked',i===+range.value));$('#airWhen').textContent=stamp(t)+' UTC · A '+a.hours.get(t)+' / B '+b.hours.get(t)+' µg/m³'}
 out.querySelectorAll('button').forEach((x,i)=>x.onclick=()=>{range.value=i;range.oninput()})
 range.value=times.length-1;range.oninput();mapEvidence(out,times,results)
}
