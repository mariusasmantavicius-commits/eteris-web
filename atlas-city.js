// ETERIS · Atlas: the city. Seen from above, with the animals that people recorded there, what surrounds them street by street,
// and which of the two go together. Everything is worked out in the browser from open sources:
// animals: GBIF records with an exact place. Streets, green places and water: OpenStreetMap through OpenFreeMap.
// Light: the NASA picture of 2016, and in Paris the city's own list of lamps. Weather and air of past hours: Open-Meteo and CAMS.
// Nothing here is simulated. Traffic noise is an estimate from the class of the streets, and the page says so.

// ---------- what can be chosen ----------
// Animals: the GBIF keys, the facet that counts them, the name, the name as the object of a sentence, and b: whom they are compared with.
// People who note butterflies also note bees, so insects are compared with other insects and not with the ducks of a park.
const CYG={
 birds:{t:[212],f:'CLASS_KEY',b:'insects',n:['Birds','Paukščiai'],a:['Birds','Paukščius']},
 swifts:{t:[2993,5248],f:'FAMILY_KEY',b:'birds',n:['Swifts and swallows','Čiurliai ir kregždės'],a:['Swifts and swallows','Čiurlius ir kregždes']},
 bats:{t:[734],f:'ORDER_KEY',b:'all',n:['Bats','Šikšnosparniai'],a:['Bats','Šikšnosparnius']},
 butterflies:{t:[7017,5481,5473,9417,6953],f:'FAMILY_KEY',b:'insects',n:['Butterflies','Dieniniai drugiai'],a:['Butterflies','Dieninius drugius']},
 moths:{t:[7015,6950,4532185,8841,8868],f:'FAMILY_KEY',b:'insects',n:['Moths','Naktiniai drugiai'],a:['Moths','Naktinius drugius']},
 bees:{t:[4334,7911,7908,7901,7905],f:'FAMILY_KEY',b:'insects',n:['Bees','Bitės ir kamanės'],a:['Bees','Bites ir kamanes']},
 hoverflies:{t:[6920],f:'FAMILY_KEY',b:'insects',n:['Hoverflies','Žiedmusės'],a:['Hoverflies','Žiedmuses']},
 dragonflies:{t:[789],f:'ORDER_KEY',b:'insects',n:['Dragonflies','Žirgeliai'],a:['Dragonflies','Žirgelius']}
}
const CYB={insects:{t:216,n:['other insects','kitus vabzdžius'],w:['insects','vabzdžius'],g:['other insects','kitų vabzdžių']},birds:{t:212,n:['other birds','kitus paukščius'],g:['other birds','kitų paukščių']},all:{t:1,n:['other animals','kitus gyvūnus'],g:['other animals','kitų gyvūnų']}}
const cyThan=k=>{const b=CYB[CYG[k].b];return T(...(k==='birds'?b.w:b.n))}
// What changes from street to street. rgb: the colour of the gradient. lo, hi: the words when there is less or more of it.
const CYF={
 light:{n:['Light at night','Šviesa naktį'],rgb:[238,150,16],a:.7,lo:['it is darker at night','naktį tamsiau'],hi:['it is brighter at night','naktį šviesiau'],ends:[['dark','tamsu'],['bright','šviesu']]},
 noise:{n:['Noise, estimate','Triukšmas, įvertis'],s:['Noise','Triukšmas'],rgb:[116,80,200],lo:['it is quieter','tyliau'],hi:['it is louder','triukšmingiau'],ends:[['quiet','tylu'],['loud','triukšminga']]},
 green:{n:['Green places','Žaluma'],rgb:[46,138,72],a:.62,lo:['there is less green','mažiau žalumos'],hi:['there is more green','daugiau žalumos'],ends:[['little','mažai'],['much','daug']]},
 water:{n:['Water nearby','Vanduo netoli'],rgb:[24,116,190],lo:['water is farther away','toliau nuo vandens'],hi:['water is closer','arčiau vandens'],ends:[['far','toli'],['close','arti']]}
}
// What changes from hour to hour, for the whole city at once.
const CYT={
 temp:{n:['Warmth','Šiluma'],lo:['it is colder','vėsiau'],hi:['it is warmer','šilčiau'],v:'temperature_2m'},
 hum:{n:['Humidity','Drėgmė'],lo:['it is drier','sausiau'],hi:['it is more humid','drėgniau'],v:'relative_humidity_2m'},
 wind:{n:['Wind','Vėjas'],lo:['it is calmer','ramiau'],hi:['it is windier','vėjuočiau'],v:'wind_speed_10m'},
 pm:{n:['Dust, PM2.5','Dulkės, PM2.5'],lo:['there is less dust','mažiau dulkių'],hi:['there is more dust','daugiau dulkių'],v:'pm2_5',q:1},
 no2:{n:['NO₂','NO₂'],lo:['there is less NO₂','mažiau NO₂'],hi:['there is more NO₂','daugiau NO₂'],v:'nitrogen_dioxide',q:1},
 o3:{n:['Ozone','Ozonas'],lo:['there is less ozone','mažiau ozono'],hi:['there is more ozone','daugiau ozono'],v:'ozone',q:1}
}
const CYP=[['alder_pollen','alder','alksnis'],['birch_pollen','birch','beržas'],['grass_pollen','grasses','žolės'],['mugwort_pollen','mugwort','kietis'],['olive_pollen','olive','alyvmedis'],['ragweed_pollen','ragweed','ambrozija']]
const CYC=['ink','life','cy3'],CYR=8 // colours of up to three animals, and the radius of a city in kilometres
const CY={on:false,keep:null,d:null,D:new Map(),org:[],fac:['green','noise','st'],mon:null,pt:null,up:false,names:[],was:'',pk:''}
const cyOn=()=>AT.v!=='data'&&AT.lvl>2&&atMode()==='real'
const cyYear=()=>{const d=new Date;return d.getUTCFullYear()-(d.getUTCMonth()<3?1:0)} // the last year that is mostly complete

// ---------- entering and leaving ----------
// Between a country and a city the left column changes, so the layer that was chosen outside waits until the visitor comes back.
function cyHand(){
 const on=cyOn();if(on===CY.on)return;CY.on=on;$('#at')?.toggleAttribute('data-city',on)
 if(on){CY.keep={lay:AT.lay,lay2:AT.lay2,cat:AT.cat,auto:AT.auto};AT.lay='stations';AT.lay2='';AT.auto=1;AT.hand=null;AT.pin=null;CY.was=AT.panel==='place'?'place':'';if(AT.panel==='place'&&!AT.area){AT.panel='';CY.named=AT.at?.name?{...AT.at}:CY.named;AT.at=null}AT.right=true}
 else{const k=CY.keep;CY.pt=null;if(innerWidth<1060)AT.left=true;if(k&&k.lay&&!k.auto){AT.lay=k.lay;AT.lay2=k.lay2;AT.cat=k.cat;AT.auto=0}cyClear()}
 atLeft();atPanel();atTime();atOver();atNeed();atLegend();if(on)cyOpen();atDraw();atSize()
}
// The camera has stopped: is this still the same city?
function cyMoved(){
 cyHand();if(!CY.on)return
 const v=EN.view(),d=CY.d;if(!d||obsHaversine(v.lat,v.lon,d.c.lat,d.c.lon)>CYR*.8)cyOpen();else cyShow()
}
// The town a point belongs to: one that was searched for, one from the list of cities, or one named on the map.
function cyTown(p){
 if(CY.on&&CY.d?.c.name&&obsHaversine(p.lat,p.lon,CY.d.c.lat,CY.d.c.lon)<CYR*.8)return CY.d.c
 let b=null,m=1e9;const put=(n,lat,lon,w,max)=>{const k=obsHaversine(p.lat,p.lon,lat,lon);if(k<max&&k*w<m){m=k*w;b={name:n,lat,lon}}}
 if(CY.named)put(CY.named.name,CY.named.lat,CY.named.lon,.3,CYR)
 for(const c of cities)if(Math.abs(c[2]-p.lat)<.2&&Math.abs(c[3]-p.lon)<.5)put(cityLabel(c),c[2],c[3],.55,13)
 for(const l of TWN.m.values())for(const t of l)if(Math.abs(t[2]-p.lat)<.12&&Math.abs(t[3]-p.lon)<.3)put(cityLabel(t),t[2],t[3],clamp(1.05-.2*Math.log10(t[4]+1),.55,1),11)
 for(const q of mapTowns())if(q.c!=='village')put(q.n,q.lat,q.lon,q.c==='city'?.6:1,11)
 if(!b)for(const q of mapTowns())put(q.n,q.lat,q.lon,1,6)
 return b
}
// Cities, towns and villages that the map itself names here. Both engines read them from the same tiles.
function mapTowns(){
 if(EN?.lite)return (EN.names?.()||[]).filter(x=>/^(city|town|village)$/.test(x[1])).map(x=>({n:x[0],c:x[1],rk:x[2],lon:x[3],lat:x[4]}))
 const m=EN?.map;if(!m?.getSource?.('map'))return []
 try{const s=new Set();return m.querySourceFeatures('map',{sourceLayer:'place'}).filter(f=>/^(city|town|village)$/.test(f.properties.class)).map(f=>({n:f.properties['name:'+LANG.now]||f.properties['name:latin']||f.properties.name,c:f.properties.class,rk:f.properties.rank||20,lon:f.geometry.coordinates[0],lat:f.geometry.coordinates[1]})).filter(x=>x.n&&!s.has(x.n+x.c)&&s.add(x.n+x.c))}catch(e){return []}
}
// Every town with 5,000 people and more, read country by country (GeoNames). The names fill the gaps between those the map has.
const TWN={m:new Map(),on:[]}
function townsNeed(){
 if(!EN||!GEO||AT.v==='data'||AT.lvl<2)return;const b=EN.bounds(),C=new Set();for(let i=0;i<=6;i++)for(let j=0;j<=4;j++){const f=countryAt(b[0]+(b[2]-b[0])*i/6,b[1]+(b[3]-b[1])*j/4);if(f&&/^[A-Z]{2}$/.test(f.c))C.add(f.c)}
 for(const c of C)if(!TWN.m.has(c)){TWN.m.set(c,[]);getJ(`data/towns/${c}.json?v=235`).then(l=>{TWN.m.set(c,l.map(x=>[x[0],c,x[1],x[2],x[3]]));if(AT.on&&AT.lvl===2)atDraw();const d=CY.d;if(CY.on&&d&&!d.c.name){const t=cyTown(d.c);if(t){d.c.name=t.name;AT.where=atWhere(EN.view());cyAll()}}}).catch(()=>{})}
}
// The largest towns in the frame that the map does not name itself, a few dozen at most and not on top of each other.
function townMarks(mark){
 TWN.on=[];if(AT.lvl!==2||!EN||fSides().length)return;townsNeed();const b=EN.bounds(),has=mapTowns().filter(t=>t.c!=='village'),l=[];for(const a of TWN.m.values())for(const t of a){if(t[4]<20&&l.length>160)break;if(t[2]>b[1]&&t[2]<b[3]&&t[3]>b[0]&&t[3]<b[2])l.push(t)}
 const used=has.map(t=>EN.xy(t.lon,t.lat)).filter(Boolean),f=atPads();for(const t of l.sort((x,y)=>y[4]-x[4])){if(TWN.on.length>44)break;const q=EN.xy(t[3],t[2]);if(!q||q[0]<f.fl||q[0]>f.W-f.fr||q[1]<f.top||q[1]>f.H-f.bottom||used.some(u=>Math.abs(u[0]-q[0])<74&&Math.abs(u[1]-q[1])<26))continue;used.push(q);TWN.on.push(t);const n=cityLabel(t);mark({q:'ct'+(TWN.on.length-1),lon:t[3],lat:t[2],w:5,c:'soft',sh:'dot',k:-20+Math.log10(t[4]+1),t:n,h:`<b>${n}</b><span>${T('Open this town','Atidaryti šį miestą')}</span>`})}
}
// The name on the map that somebody is pointing at.
function townAt(p,px=30){
 const a=EN.xy(p.lon,p.lat);if(!a)return null;let b=null,m=px
 for(const t of [...mapTowns(),...TWN.on.map(t=>({n:cityLabel(t),c:'town',lat:t[2],lon:t[3]}))]){if(t.c==='village'&&AT.lvl<3)continue;const q=EN.xy(t.lon,t.lat);if(!q)continue;const d=Math.hypot((q[0]-a[0])*.6,q[1]-a[1]);if(d<m){m=d;b=t}}
 return b&&[b.n,countryAt(b.lon,b.lat)?.c||'',b.lat,b.lon,b.n]
}
function cyGo(p){ // opens a place as a city, from the search or a name
 CY.named={name:p.name,lat:+p.lat,lon:+p.lon};if(CY.d&&obsHaversine(CY.d.c.lat,CY.d.c.lon,+p.lat,+p.lon)>.8)CY.d=null;Object.assign(AT,{s:'',s2:'',at:null,area:null,right:true});if(AT.panel!=='help')AT.panel='';atTwinOff();APP.mode='real'
 if(AT.v==='data')atView('globe');atGo({lon:+p.lon,lat:+p.lat,gz:Math.max(11.4,atSteps()[2]+.4)})
}

// ---------- one city: its frame, its tiles and its numbers ----------
const cyPx=(d,lon,lat)=>[((lon+180)/360*4096-d.x0)*128,((1-Math.asinh(Math.tan(lat*RAD))/Math.PI)/2*4096-d.y0)*128]
const cyLL=(d,x,y)=>[(d.x0+x/128)/4096*360-180,Math.atan(Math.sinh(Math.PI*(1-2*(d.y0+y/128)/4096)))/RAD]
function cyOpen(){
 townsNeed();const v=EN.view(),t=cyTown(v),c=t||{name:'',lat:v.lat,lon:v.lon},key=c.lat.toFixed(2)+','+c.lon.toFixed(2)
 if(CY.d?.key===key){cyShow();return}
 CY.pt=null;CY.mon=null;let d=CY.D.get(key)
 if(!d){
  const dy=CYR/111.2,dx=dy/Math.cos(c.lat*RAD),T=(lon,lat)=>[(lon+180)/360*4096,(1-Math.asinh(Math.tan(lat*RAD))/Math.PI)/2*4096],a=T(c.lon-dx,c.lat+dy),b=T(c.lon+dx,c.lat-dy)
  d={key,c,x0:Math.floor(a[0]),y0:Math.floor(a[1]),x1:Math.floor(b[0]),y1:Math.floor(b[1]),F:{},names:[],G:{},bg:null,n:null,st:{},err:{},S:{},bb:[c.lon-dx,c.lat-dy,c.lon+dx,c.lat+dy]}
  d.W=(d.x1-d.x0+1)*128;d.H=(d.y1-d.y0+1)*128;d.m=40075016*Math.cos(c.lat*RAD)/(4096*128);CY.D.set(key,d);if(CY.D.size>6)CY.D.delete(CY.D.keys().next().value)
  cyGround(d);cyLight(d);cyCount(d);cyNow(d)
 }
 CY.d=d;if(d.n)cyPick(d);cyAll()
}
const cyHere=d=>CY.on&&CY.d===d
function cyAll(){if(!CY.on)return;atCrumbs();atLeft();atPanel();atLegend();cyShow();atDraw();atSave()}
const cySoon=(()=>{let t=0;return()=>{clearTimeout(t);t=setTimeout(cyAll,60)}})()

// Distance to the closest marked cell, in metres (Felzenszwalb and Huttenlocher, 2012).
function cyDist(mask,W,H,m){
 const f=new Float64Array(W*H),n=Math.max(W,H),v=new Int32Array(n),z=new Float64Array(n+1),g=new Float64Array(n)
 for(let i=0;i<W*H;i++)f[i]=mask[i]?0:1e12
 const line=(at,len)=>{let k=0;v[0]=0;z[0]=-1e20;z[1]=1e20;for(let q=0;q<len;q++)g[q]=f[at(q)];for(let q=1;q<len;q++){let s;do{const r=v[k];s=(g[q]+q*q-g[r]-r*r)/(2*q-2*r)}while(s<=z[k]&&--k>-1);k++;v[k]=q;z[k]=s;z[k+1]=1e20}k=0;for(let q=0;q<len;q++){while(z[k+1]<q)k++;f[at(q)]=(q-v[k])**2+g[v[k]]}}
 for(let x=0;x<W;x++)line(q=>q*W+x,H);for(let y=0;y<H;y++)line(q=>y*W+q,W)
 const o=new Float32Array(W*H);for(let i=0;i<W*H;i++)o[i]=Math.sqrt(f[i])*m;return o
}
function cyBlur(a,W,H,r){ // three passes of a box come close to a bell
 let s=Float32Array.from(a),t=new Float32Array(W*H);const k=1/(2*r+1)
 for(let p=0;p<3;p++){
  for(let y=0;y<H;y++){let u=0;for(let x=-r;x<=r;x++)u+=s[y*W+clamp(x,0,W-1)];for(let x=0;x<W;x++){t[y*W+x]=u*k;u+=s[y*W+Math.min(W-1,x+r+1)]-s[y*W+Math.max(0,x-r)]}}
  for(let x=0;x<W;x++){let u=0;for(let y=-r;y<=r;y++)u+=t[clamp(y,0,H-1)*W+x];for(let y=0;y<H;y++){s[y*W+x]=u*k;u+=t[Math.min(H-1,y+r+1)*W+x]-t[Math.max(0,y-r)*W+x]}}}
 return s
}
// Traffic noise falls with the distance from a street. Levels at ten metres, typical for each class, in decibels.
const CYL=[['motorway',77],['trunk',74],['primary',70],['secondary',66],['tertiary',61]]
async function cyGround(d){
 try{
  await tileScript();const url=(CY.ofm??=(await getJ(OFM)).tiles[0]),jobs=[];for(let x=d.x0;x<=d.x1;x++)for(let y=d.y0;y<=d.y1;y++)jobs.push([x,y])
  const {W,H}=d,sheet=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.lineCap=g.lineJoin='round';g.fillStyle=g.strokeStyle='#fff';return g},G={green:sheet(),water:sheet()};for(const [k] of CYL)G[k]=sheet()
  const one=async([x,y])=>{const r=await cyTwice(()=>fetch(url.replace('{z}',12).replace('{x}',x).replace('{y}',y)));if(!r.ok||r.status===204)return;const T=readTile(new Uint8Array(await r.arrayBuffer())),ox=(x-d.x0)*128,oy=(y-d.y0)*128
   const path=(g,q,e)=>{const s=128/e;g.beginPath();for(const r of q.g){g.moveTo(ox+r[0]*s,oy+r[1]*s);for(let i=2;i<r.length;i+=2)g.lineTo(ox+r[i]*s,oy+r[i+1]*s)}},clip=g=>{g.save();g.beginPath();g.rect(ox,oy,128,128);g.clip()}
   const area=(l,g,ok)=>{clip(g);T.each(l,(q,e)=>{if(q.type===3&&ok(q.p.class)){path(g,q,e);g.fill()}});g.restore()}
   area('landcover',G.green,c=>/^(grass|wood|wetland)$/.test(c));area('landuse',G.green,c=>/^(cemetery|zoo)$/.test(c));area('park',G.green,()=>true);area('water',G.water,()=>true)
   T.each('waterway',(q,e)=>{if(q.type!==2||!/^(river|canal)$/.test(q.p.class))return;clip(G.water);path(G.water,q,e);G.water.lineWidth=.8;G.water.stroke();G.water.restore()})
   T.each('transportation',(q,e)=>{const g=G[q.p.class];if(q.type!==2||!g||q.p.brunnel==='tunnel'||q.p.class==='green'||q.p.class==='water')return;clip(g);path(g,q,e);g.lineWidth=.9;g.stroke();g.restore()})
   const nm=p=>p['name:'+LANG.now]||p['name:latin']||p.name,at=(q,e)=>{const r=q.g[0];let a=0,b=0;const n=r.length/2;for(let i=0;i<r.length;i+=2){a+=r[i];b+=r[i+1]}return [ox+a/n*128/e,oy+b/n*128/e]}
   T.each('place',(q,e)=>{const n=nm(q.p);if(q.type===1&&n&&/^(suburb|quarter|neighbourhood|village|town|city|island)$/.test(q.p.class))d.names.push([n,...at(q,e),q.p.class==='city'?900:q.p.class==='town'?400:0])})
   T.each('park',(q,e)=>{const n=nm(q.p);if(n&&q.g[0])d.names.push([n,...at(q,e),-150])})
   T.each('water_name',(q,e)=>{const n=nm(q.p);if(n&&q.g[0]&&q.type===1)d.names.push([n,...at(q,e),0])})}
  let bad=0;await pool(jobs.map(j=>()=>one(j).catch(()=>{bad++})),()=>{});if(bad>jobs.length/2)throw Error('tiles')
  const bits=(g,cut)=>{const D=g.getImageData(0,0,W,H).data,o=new Uint8Array(W*H);for(let i=0;i<W*H;i++)o[i]=D[i*4+3]>cut?1:0;return o},has=a=>a.some(Boolean)
  const N=W*H,E=new Float32Array(N);let any=false
  for(const [k,L] of CYL){const b=bits(G[k],70);if(!has(b))continue;any=true;const q=cyDist(b,W,H,d.m);for(let i=0;i<N;i++){const r=Math.max(q[i],10);E[i]+=10**((L-11*Math.log10(r/10)-r*.012)/10)}}
  const noise=new Float32Array(N);if(any)for(let i=0;i<N;i++)noise[i]=clamp((10*Math.log10(E[i]+1e-9)-46)/32,0,1)
  const wb=bits(G.water,90),wd=has(wb)?cyDist(wb,W,H,d.m):null,water=new Float32Array(N);if(wd)for(let i=0;i<N;i++)water[i]=Math.exp(-wd[i]/260)
  const gb=bits(G.green,90),green=cyBlur(gb,W,H,Math.max(1,Math.round(70/d.m)))
  Object.assign(d.F,{noise:any?noise:null,water:wd?water:null,green:has(gb)?green:null});d.wet=wb;d.st.ground=1
 }catch(e){d.err.ground=1}
 cyReady(d)
}
// Light from above, half a kilometre fine. The brightest city centres are full white in this picture.
async function cyLight(d){
 try{
  const c=document.createElement('canvas');c.width=d.W;c.height=d.H;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
  const a=Math.floor((d.x0-1)/16),b=Math.floor((d.x1+1)/16),e=Math.floor((d.y0-1)/16),f=Math.floor((d.y1+1)/16),big=document.createElement('canvas');big.width=(b-a+1)*256;big.height=(f-e+1)*256;const q=big.getContext('2d')
  await Promise.all(Array.from({length:(b-a+1)*(f-e+1)},(_,i)=>[a+i%(b-a+1),e+Math.floor(i/(b-a+1))]).map(async([x,y])=>{const r=await cyTwice(()=>fetch(`https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_Black_Marble/default/2016-01-01/GoogleMapsCompatible_Level8/8/${y}/${x}.png`).then(r=>r.ok?r:Promise.reject(r.status)));q.drawImage(await createImageBitmap(await r.blob()),(x-a)*256,(y-e)*256)}))
  g.drawImage(big,(d.x0-a*16)*16,(d.y0-e*16)*16,(d.x1-d.x0+1)*16,(d.y1-d.y0+1)*16,0,0,d.W,d.H)
  const D=g.getImageData(0,0,d.W,d.H).data,o=new Float32Array(d.W*d.H);for(let i=0;i<o.length;i++)o[i]=clamp((Math.max(D[i*4],D[i*4+1])*D[i*4+3]/255-28)/227,0,1)**1.9
  d.F.light??=cyBlur(o,d.W,d.H,2);d.st.light='sat'
 }catch(e){d.err.light=1}
 cyReady(d)
 // Paris publishes every lamp with its output in lumens, which is far finer than any satellite.
 if(obsHaversine(d.c.lat,d.c.lon,48.8566,2.3522)<7)try{
  const r=await fetch('https://opendata.paris.fr/api/explore/v2.1/catalog/datasets/eclairage-public/exports/csv?select=y_wgs84,x_wgs84,lampe_flux&delimiter=%3B');if(!r.ok)throw Error(r.status)
  const o=new Float32Array(d.W*d.H);let n=0;for(const l of (await r.text()).split('\n').slice(1)){const [la,lo,fx]=l.split(';');if(!la)continue;const [x,y]=cyPx(d,+lo,+la),i=Math.floor(x),j=Math.floor(y);if(i<0||j<0||i>=d.W||j>=d.H)continue;o[j*d.W+i]+=Math.min(+fx||1500,3e4);n++}
  if(n<1000)throw Error('lamps');const b=cyBlur(o,d.W,d.H,1),top=Float32Array.from(b.filter(v=>v>0)).sort(),t=top[Math.floor(top.length*.97)];for(let i=0;i<b.length;i++)b[i]=clamp(b[i]/t,0,1)**.5
  // Lumens and a satellite picture cannot share one scale, so outside the list nothing is shown. The edge is the outline of all lamps, with holes up to a kilometre closed: parks without lamps are dark, not unknown.
  const near=cyDist(o.map(v=>v>0?1:0),d.W,d.H,d.m),out=cyDist(near.map(v=>v>600?1:0),d.W,d.H,d.m);for(let i=0;i<b.length;i++)if(out[i]<560)b[i]=NaN
  d.F.light=b;d.st.light='lamps';d.lamps=n;d.S={};cyReady(d)
 }catch(e){}
}
const cyAt=(d,k,lon,lat)=>{const a=d.F[k];if(!a)return null;const [x,y]=cyPx(d,lon,lat),i=Math.round(x-.5),j=Math.round(y-.5);if(i<0||j<0||i>=d.W||j>=d.H)return null;const v=a[j*d.W+i];return v===v?v:null}

// ---------- records ----------
// GBIF answers about one question a second from one visitor, so questions wait in a line.
// A busy GBIF either says 429 or drops the connection, and then the same question is asked again after a pause.
const GBQ={p:Promise.resolve(),t:0},cyWait=t=>new Promise(r=>setTimeout(r,t))
const cyTwice=(f,n=3,t=2500)=>f().catch(e=>n>1?cyWait(t).then(()=>cyTwice(f,n-1,t*2.5)):Promise.reject(e))
function gbAsk(u){
 const run=async(n=0)=>{const w=GBQ.t+650-Date.now();if(w>0)await cyWait(w);GBQ.t=Date.now();const r=await fetch('https://api.gbif.org/v1/occurrence/search?'+u,{signal:AbortSignal.timeout?.(25000)}).catch(()=>null)
  if((!r||r.status===429||r.status>499)&&n<4){await cyWait(1000*(+r?.headers.get('retry-after')||[3,6,12,20][n]));return run(n+1)}if(!r?.ok)throw Error(r?.status||'net');return r.json()}
 const q=GBQ.p.then(()=>run());GBQ.p=q.catch(()=>{});return q
}
const cyBox=d=>{const [a,b,c,e]=d.bb.map(v=>v.toFixed(3));return 'geometry='+encodeURIComponent(`POLYGON((${a} ${b},${c} ${b},${c} ${e},${a} ${e},${a} ${b}))`)+'&hasGeospatialIssue=false'}
const CYS=[[1,3],[4,5],[6,7],[8,9],[10,12]],cySe=m=>m<4?0:m<6?1:m<8?2:m<10?3:4 // seasons, so that July is compared with July
const cyRec=r=>{const t=r.eventDate||'',m=/T(\d\d):(\d\d)/.exec(t);return {lo:r.decimalLongitude,la:r.decimalLatitude,d:t.slice(0,10),m:r.month||+t.slice(5,7)||0,hr:m&&!(m[1]==='00'&&m[2]==='00')?+m[1]:null,sp:r.species||r.scientificName||'',k:r.key,g:[r.classKey,r.orderKey,r.familyKey]}}
// The same animal noted many times in one place on one day counts once.
const cyOnce=l=>{const s=new Set();return l.filter(o=>{const k=o.sp+o.d+o.la.toFixed(3)+o.lo.toFixed(3);return o.d&&o.m&&!s.has(k)&&s.add(k)})}
// What was read stays in this browser for a week, so a city that was open before comes back at once.
async function cyKept(key,make){
 const u='https://eteris.invalid/cy2/'+encodeURIComponent(key);let c=null;try{c=await caches.open('eteris-city');const r=await c.match(u);if(r){const j=await r.json();if(Date.now()-j.t<6048e5)return j.v}}catch(e){}
 const v=await make();try{await c?.put(u,new Response(JSON.stringify({t:Date.now(),v})))}catch(e){}return v
}
async function cyCount(d){
 const Y=cyYear()
 try{const j=await cyKept('n'+d.key,async()=>{const j=await gbAsk(`limit=0&taxonKey=1&year=${Y-4},${Y+1}&facet=familyKey&facet=orderKey&facet=classKey&facetLimit=700&${cyBox(d)}`),F={};j.facets.forEach(f=>{F[f.field]=new Map(f.counts.map(c=>[+c.name,c.count]))});const n={};for(const k in CYG)n[k]=CYG[k].t.reduce((a,t)=>a+(F[CYG[k].f]?.get(t)||0),0);return {all:j.count,n}})
  d.all=j.all;d.n=j.n;if(cyHere(d)){cyPick(d);cyAll()}
 }catch(e){d.err.count=1;cyReady(d);cyLater(d,()=>{delete d.err.count;cyCount(d)})}
}
// GBIF gives the newest records first. Pages are therefore taken at even steps through all of them, so that five years are heard and not one week.
const cySteps=(n,p,l)=>n<=p*l?Array.from({length:Math.ceil(n/l)},(_,i)=>i*l).slice(1):Array.from({length:p-1},(_,i)=>Math.floor((i+1)*(n-l)/(p-1)))
const CYE='coordinateUncertaintyInMeters=0,100&'
// The yardstick: what people record here in general, season by season.
function cyBase(d,b){
 const B=(d.B??={});if(B[b])return B[b];const o=B[b]={rec:null,y:[],at:0,all:5,st:'load'},Y=cyYear(),P=[1,2,4,3,2]
 ;(async()=>{
  try{const v=await cyKept(b+d.key,async()=>{
    const R=[],y=[],more=[];o.all=P.reduce((a,c)=>a+c,0)
    for(const [i,[m,n]] of CYS.entries()){const q=`limit=100&taxonKey=${CYB[b].t}&year=${Y-4},${Y}&month=${m},${n}&${CYE}${cyBox(d)}`,j=await gbAsk(q+'&facet=year&facetLimit=10');o.at++;R.push(...j.results.map(cyRec));y[i]=Object.fromEntries((j.facets[0]?.counts||[]).map(c=>[c.name,c.count]));const s=cySteps(j.count,P[i],100);o.all-=P[i]-1-s.length;s.forEach(f=>more.push(q+'&offset='+f));if(cyHere(d))cySay2(d)}
    for(const q of more){const j=await gbAsk(q).catch(()=>null);o.at++;if(j)R.push(...j.results.map(cyRec));if(cyHere(d))cySay2(d)}
    return {R:cyOnce(R),y}})
   o.rec=v.R;o.y=v.y;o.st='done'
  }catch(e){o.st='error';cyLater(d,()=>{delete d.B[b];cyBase(d,b)})}
  d.S={};cyReady(d)
 })();return o
}
// Without a choice the city opens with the flying insects that people noted most.
function cyPick(d){
 if(!CY.org.length){const l=['butterflies','bees','dragonflies','hoverflies','moths'].sort((a,b)=>d.n[b]-d.n[a]),k=d.n[l[0]]>=60?l[0]:d.n.birds?'birds':'';if(k){CY.org=[k];CY.auto=1}}
 CY.org.forEach(k=>cyGroup(d,k))
}
async function cyGroup(d,k){
 if(d.G[k]||!d.n)return;const g=d.G[k]={st:'load',rec:[],y:null,p:null},Y=cyYear(),q=CYG[k].t.map(t=>'taxonKey='+t).join('&')+'&'+CYE+cyBox(d)
 const months=j=>{const a=Array(12).fill(0);j.facets[0]?.counts.forEach(c=>{a[c.name-1]=c.count});return a}
 try{
  if(!d.n[k]){g.st='done';g.n=0;cyReady(d);return}
  const v=await cyKept(k+d.key,async()=>{
   const a=await gbAsk(`limit=150&${q}&year=${Y-4},${Y}&facet=month&facetLimit=12`);g.rec=cyOnce(a.results.map(cyRec));g.n=a.count;cyReady(d)
   const b=await gbAsk(`limit=0&${q}&year=${Y}&facet=month&facetLimit=12`),all=months(a),y=months(b),R=a.results.map(cyRec)
   for(const f of cySteps(a.count,5,150)){const c=await gbAsk(`limit=150&offset=${f}&${q}&year=${Y-4},${Y}`).catch(()=>null);if(c){R.push(...c.results.map(cyRec));g.rec=cyOnce(R);cyReady(d)}}
   return {R:cyOnce(R),n:a.count,y,p:all.map((x,i)=>x-y[i])}})
  g.rec=v.R;g.n=v.n;g.y=v.y;g.p=v.p;g.st='done'
 }catch(e){g.st='error';cyLater(d,()=>{if(d.G[k]===g&&CY.org.includes(k)){delete d.G[k];cyGroup(d,k)}})}
 delete d.S[k];cyReady(d);cyBase(d,CYG[k].b);if(!d.past){d.past=1;cyPast(d)}
}
// Weather and air of past years, hour by hour, in the local time of the city. Every value becomes a difference from what is usual in that month at that hour.
async function cyPast(d){
 const Y=cyYear(),end=new Date(Date.now()-6*864e5).toISOString().slice(0,10),to=`${Y}-12-31`<end?`${Y}-12-31`:end,P=`latitude=${d.c.lat.toFixed(2)}&longitude=${d.c.lon.toFixed(2)}&end_date=${to}&timezone=auto`
 const use=(j,ks)=>{if(!j)return;const t=j.hourly.time;for(const k of ks){const v=j.hourly[CYT[k].v];if(!v)continue;const s={},M=new Map();t.forEach((x,i)=>{if(v[i]==null)return;const c=x.slice(5,7)+x.slice(11,13),o=s[c]??=[0,0];o[0]+=v[i];o[1]++});t.forEach((x,i)=>{if(v[i]==null)return;const o=s[x.slice(5,7)+x.slice(11,13)];M.set(x.slice(0,13),v[i]-o[0]/o[1])});(d.T??={})[k]=M}}
 const one=async u=>{const r=await fetch(u,{signal:AbortSignal.timeout?.(40000)});if(!r.ok)throw Error(r.status);const j=await r.json();return {hourly:j.hourly}},get=u=>cyKept('w'+u,()=>one(u).catch(()=>new Promise(k=>setTimeout(k,15000)).then(()=>one(u))))
 await Promise.all([get(`https://archive-api.open-meteo.com/v1/archive?${P}&start_date=${Y-4}-01-01&hourly=temperature_2m,relative_humidity_2m,wind_speed_10m`).then(j=>{use(j,['temp','hum','wind']);d.S={};cyReady(d)}),
  get(`https://air-quality-api.open-meteo.com/v1/air-quality?${P}&start_date=${Math.max(Y-4,2022)}-${Y-4<=2022?'08-01':'01-01'}&hourly=pm2_5,nitrogen_dioxide,ozone`).then(j=>{use(j,['pm','no2','o3']);d.S={};cyReady(d)})].map(p=>p.catch(()=>{d.err.past=1})))
 d.S={};cyReady(d)
}
// The last day and the present hour.
async function cyNow(d){
 const P=`latitude=${d.c.lat.toFixed(2)}&longitude=${d.c.lon.toFixed(2)}&past_hours=24&forecast_hours=1&timeformat=unixtime`
 const u1=`https://api.open-meteo.com/v1/forecast?${P}&hourly=temperature_2m,relative_humidity_2m,wind_speed_10m`,[w,a]=await Promise.all([getJ(u1).catch(()=>new Promise(r=>setTimeout(r,6000)).then(()=>getJ(u1))).catch(()=>null),getJ(`https://air-quality-api.open-meteo.com/v1/air-quality?${P}&hourly=pm2_5,nitrogen_dioxide,ozone,${CYP.map(p=>p[0]).join()}`).catch(()=>null)])
 d.now={};for(const j of [w,a])if(j)for(const k in j.hourly)if(k!=='time')d.now[k]={from:j.hourly.time[0]/3600,v:j.hourly[k]};if(cyHere(d))atLegend()
}
// When the forecast service is silent, the same hour comes from the open grid that the surfaces use.
const CYO={temperature_2m:'temp',relative_humidity_2m:'hum',wind_speed_10m:'wind'}
function cyGrid(d,k,h){const f=CYO[k];if(!f||!d.now)return null;const v=fVal(f,d.c.lon,d.c.lat,h);if(v!=null)return v;const a=(d.asked??=new Set()),id=f+h;if(!a.has(id)){a.add(id);fLoad(f,h).then(()=>{if(cyHere(d))atLegend()}).catch(()=>{})}return null}
const cyNowAt=(d,k,h=atHour())=>{const q=d.now?.[k];if(!q)return cyGrid(d,k,h);return q.v[clamp(h-q.from,0,q.v.length-1)]??null}
// What did not arrive is asked for once more in a minute, while the city is still open.
const cyLater=(d,f)=>setTimeout(()=>{if(cyHere(d))f()},60000)
const cyReady=d=>{d.pic='';if(cyHere(d))cySoon()}

// ---------- which of them go together ----------
// For every record: how high is this value among the records of other animals in the same season (and, for weather, at about the same hour)? 50 means the same.
// Records of one day within a kilometre are one observation. The band holds 99 of 100 repeated draws, and counts that the others are a sample too.
function cyStats(d,k){
 const g=d.G[k],b0=d.B?.[CYG[k].b];if(!g||g.st!=='done'||!b0?.rec||!d.st.ground&&!d.err.ground)return null;if(d.S[k])return d.S[k]
 const own=new Set(CYG[k].t),base=b0.rec.filter(o=>!o.g.some(x=>own.has(x)));for(const o of [...base,...g.rec])o.c={}
 const val=(o,f)=>{const c=o.c;if(f in c)return c[f];if(CYF[f])return c[f]=cyAt(d,f,o.lo,o.la);return c[f]=o.hr==null?null:d.T?.[f]?.get(o.d+'T'+pad2(o.hr))??null}
 const spot=o=>o.d+Math.round(o.la*100)+'.'+Math.round(o.lo*70),pools=new Map(),pl=(f,o)=>{const t=!!CYT[f],key=f+(t?o.m+'h'+o.hr:cySe(o.m));if(pools.has(key))return pools.get(key)
  const dh=b=>{const x=Math.abs(b.hr-o.hr);return Math.min(x,24-x)},dm=b=>{const x=Math.abs(b.m-o.m);return Math.min(x,12-x)};let a=base.filter(b=>val(b,f)!=null&&(t?dm(b)<=1:cySe(b.m)===cySe(o.m)));if(t){const n=a.filter(b=>dh(b)<=3);a=n.length>=30?n:a.filter(b=>dh(b)<=5)}
  const v=a.length<30?null:a.map(b=>val(b,f)).sort((x,y)=>x-y);if(v)v.n=new Set(a.map(t?b=>b.d:spot)).size;pools.set(key,v);return v}
 const cut=(v,x,up)=>{let l=0,h=v.length;while(l<h){const m=l+h>>1;(up?v[m]<=x:v[m]<x)?l=m+1:h=m}return l},R={}
 for(const f of [...Object.keys(CYF),...Object.keys(CYT)]){
  const C=new Map(),U=new Set();for(const o of g.rec){const x=val(o,f);if(x==null)continue;const v=pl(f,o);if(!v)continue;U.add(v);const q=50*(cut(v,x)+cut(v,x,1))/v.length,key=CYT[f]?o.d:spot(o),c=C.get(key);if(c)c.push(q);else C.set(key,[q])}
  const a=[...C.values()].map(c=>c.reduce((x,y)=>x+y)/c.length);if(a.length<25){R[f]={n:a.length};continue}
  // 833 is the variance of an even spread from 0 to 100. Independent samples of the others: their days, or their places and days.
  const me=a.reduce((x,y)=>x+y)/a.length,va=a.reduce((x,y)=>x+(y-me)**2,0)/(a.length-1),nb=CYT[f]?new Set(base.filter(o=>o.hr!=null).map(o=>o.d)).size:new Set(base.map(spot)).size,w=2.58*Math.sqrt(va/a.length+833/Math.max(20,nb*(CYT[f]?.5:1)))
  R[f]={n:a.length,v:me,lo:clamp(me-w,0,100),hi:clamp(me+w,0,100),on:Math.abs(me-50)>w&&Math.abs(me-50)>=4}
 }
 return d.S[k]={R,n:base.length,spots:cySpots(d,k,R,val,base),year:cyYearly(d,g,b0)}
}
// Places worth a look. Where do the surroundings fit this animal and nobody noted it, and where was it noted although they do not?
function cySpots(d,k,R,val,base){
 const fs=Object.keys(CYF).filter(f=>R[f]?.on&&d.F[f]),g=d.G[k];if(!fs.length||g.rec.length<40)return []
 const bins=fs.map(f=>{const v=base.map(o=>val(o,f)).filter(x=>x!=null).sort((a,b)=>a-b),q=[.2,.4,.6,.8].map(p=>v[Math.floor(p*v.length)]),b=x=>q.filter(c=>x>c).length,cnt=l=>{const n=[0,0,0,0,0];let s=0;for(const o of l){const x=val(o,f);if(x!=null){n[b(x)]++;s++}}return n.map(c=>(c+2)/(s+10))},G=cnt(g.rec),B=cnt(base);return {f,b,r:G.map((x,i)=>Math.log(x/B[i]))}})
 const S=5,w=Math.floor(d.W/S),h=Math.floor(d.H/S),sc=new Float32Array(w*h),near=Math.round(330/d.m/S),seen=new Map(),eff=new Map()
 const put=(M,o)=>{const [x,y]=cyPx(d,o.lo,o.la),i=Math.floor(x/S),j=Math.floor(y/S);for(let a=-near;a<=near;a++)for(let b=-near;b<=near;b++)if(a*a+b*b<=near*near+.5){const u=i+a,v=j+b;if(u>=0&&v>=0&&u<w&&v<h){const t=v*w+u;(M.get(t)||M.set(t,new Set()).get(t)).add(o.d+o.sp)}}}
 g.rec.forEach(o=>put(seen,o));base.forEach(o=>put(eff,o))
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const at=(j*S+2)*d.W+i*S+2;let s=0;for(const q of bins){const v=d.F[q.f][at];if(v===v)s+=q.r[q.b(v)]}sc[j*w+i]=d.wet?.[at]?-9:s}
 const ord=[...sc].filter(x=>x>-9).sort((a,b)=>a-b),top=ord[Math.floor(ord.length*.86)],low=ord[Math.floor(ord.length*.3)],A=[],B=[],C=[],cx=cyPx(d,d.c.lon,d.c.lat),R0=CYR*1000/d.m/S*.82
 for(let t=0;t<w*h;t++){if(sc[t]<=-9||Math.hypot(t%w-cx[0]/S,Math.floor(t/w)-cx[1]/S)>R0)continue;const n=seen.get(t)?.size||0,e=eff.get(t)?.size||0;if(sc[t]>=top&&!n){if(e>=5)A.push([sc[t]+Math.log(e)*.35,t,e]);else if(!e)C.push([sc[t],t,0])}else if(sc[t]<=low&&n>=3)B.push([n,t,n])}
 const out=[],far=1100/d.m/S,take=(l,ty,n)=>{for(const [,t,x] of l.sort((a,b)=>b[0]-a[0])){if(n<1)break;const i=t%w,j=Math.floor(t/w);if(out.some(o=>Math.hypot(o.i-i,o.j-j)<far))continue;const px=[i*S+2.5,j*S+2.5],[lon,lat]=cyLL(d,...px);out.push({ty,i,j,lon,lat,x,name:cyName(d,px),why:bins.filter(q=>d.F[q.f][Math.floor(px[1])*d.W+Math.floor(px[0])]>=0).map(q=>({f:q.f,v:d.F[q.f][Math.floor(px[1])*d.W+Math.floor(px[0])],r:q.r[q.b(d.F[q.f][Math.floor(px[1])*d.W+Math.floor(px[0])])]})).sort((a,b)=>Math.abs(b.r)-Math.abs(a.r))});n--}}
 take(A,'miss',2);take(B,'odd',2);take(C,'none',1);const l=out.map((o,i)=>({...o,no:i+1}));if(CY.ofm)cyClose(d,l);return l
}
const cyName=(d,[x,y])=>{let b='',m=2600/d.m;for(const [n,a,c,w] of d.names){const k=Math.hypot(a-x,c-y)+(w+(/arrondissement|apskritis|district|bezirk/i.test(n)?900:0))/d.m;if(k<m){m=k;b=n}}return b}
// A closer name from the finest tile: a park or a quarter within 250 m, or else the street.
async function cyClose(d,l){
 for(const q of l)try{
  const n=2**14,X=(q.lon+180)/360*n,Y=(1-Math.asinh(Math.tan(q.lat*RAD))/Math.PI)/2*n,x=Math.floor(X),y=Math.floor(Y),r=await fetch(CY.ofm.replace('{z}',14).replace('{x}',x).replace('{y}',y));if(!r.ok)continue
  const T=readTile(new Uint8Array(await r.arrayBuffer())),m=40075016*Math.cos(q.lat*RAD)/n,nm=p=>p['name:'+LANG.now]||p['name:latin']||p.name;let b='',k=1e9
  const see=(lay,max,w,ok)=>T.each(lay,(f,e)=>{const t=nm(f.p);if(!t||!ok(f.p))return;for(const g of f.g)for(let i=0;i<g.length;i+=2){const u=Math.hypot(g[i]/e-(X-x),g[i+1]/e-(Y-y))*m;if(u<max&&u+w<k){k=u+w;b=t}}})
  see('poi',260,0,p=>/^(park|cemetery|garden|zoo|stadium|playground)$/.test(p.class));see('park',260,0,()=>true);see('place',420,60,p=>/^(quarter|neighbourhood|suburb)$/.test(p.class)&&!/arrondissement|apskritis/i.test(nm(p)));see('transportation_name',320,190,p=>/^(primary|secondary|tertiary|minor)$/.test(p.class))
  if(b&&b!==q.name){q.near=q.name;q.name=b}
 }catch(e){}
 if(cyHere(d))cySoon()
}
// The last year against the four before it. The number of records of the whole class says how much people looked.
function cyYearly(d,g,b0){
 if(!g.y||!g.p||b0.y.filter(Boolean).length<5)return null;const Y=cyYear(),sum=(a,[x,y])=>a.slice(x-1,y).reduce((p,q)=>p+q,0);let b=null
 CYS.forEach((s,i)=>{const B=b0.y[i],by=B[Y]||0,bp=[1,2,3,4].reduce((a,k)=>a+(B[Y-k]||0),0),y=sum(g.y,s),p=sum(g.p,s);if(y+p<40||by<150||bp<400)return;const r=Math.log(((y+.5)/by)/((p+.5)/bp)),z=r/Math.sqrt(1/(y+.5)+1/(p+.5));if(Math.abs(z)>3.3&&Math.abs(r)>.35&&(!b||Math.abs(z)>Math.abs(b.z)))b={s,r:Math.exp(r),z}})
 return b
}

// ---------- words ----------
const cyList=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+T(' and ',' ir ')+a[a.length-1]
const cyWord=(f,r)=>T(...((CYF[f]||CYT[f])[r.v<50?'lo':'hi']))
function cySay(d,k){
 const g=d.G[k],A=T(...CYG[k].a),s=cyStats(d,k),b=d.B?.[CYG[k].b],low=A.toLowerCase(),than=cyThan(k)
 if(!g||g.st==='load')return T('Reading the records…','Skaitomi įrašai…')
 if(g.st==='error'&&!g.rec.length)return T('GBIF does not answer now. The question goes out again in a minute.','GBIF dabar neatsako. Po minutės paklausime dar kartą.')
 if(!g.n)return T(`Nobody has recorded ${low} here with an exact place.`,`${A} čia su tikslia vieta dar niekas neužrašė.`)
 if(g.rec.length<25)return T(`Only ${g.rec.length} exact records. Too few to say what ${low} go with. A station would help here.`,`Tikslių įrašų tik ${g.rec.length}. Per mažai, kad būtų matyti sąsajos. Čia padėtų stotis.`)
 if(!s)return b?.st==='error'?T('The records to compare with did not arrive. The question goes out again in a minute.','Palyginimo įrašų gauti nepavyko. Po minutės paklausime dar kartą.'):T(`Comparing with ${than}, ${Math.round((b?.at||0)/(b?.all||1)*100)}%…`,`Lyginama su kitais įrašais, ${Math.round((b?.at||0)/(b?.all||1)*100)} %…`)
 const on=o=>Object.keys(o).filter(f=>s.R[f]?.on).sort((a,b)=>Math.abs(s.R[b].v-50)-Math.abs(s.R[a].v-50)).slice(0,3).map(f=>cyWord(f,s.R[f])),p=on(CYF),t=on(CYT),any=[...Object.keys(CYF),...Object.keys(CYT)].some(f=>s.R[f]?.v!=null)
 if(!any)return T(`There are too few other records here to compare ${low} with.`,'Kitų įrašų čia per mažai, todėl palyginti nėra su kuo.')
 if(!p.length&&!t.length)return T(`No clear link here: ${low} are noted in the same places and hours as ${than}.`,`Aiškių sąsajų nėra: ${low} čia pastebi ten pat ir tada pat, kaip ir ${than}.`)
 return p.length?T(`${A} are noted here more often than ${than} where ${cyList(p)}${t.length?`, and when ${cyList(t)}`:''}.`,`${A} čia dažniau nei ${than} pastebi ten, kur ${cyList(p)}${t.length?`, ir tada, kai ${cyList(t)}`:''}.`):T(`${A} are noted here more often than ${than} when ${cyList(t)}.`,`${A} čia dažniau nei ${than} pastebi tada, kai ${cyList(t)}.`)
}
const cySay2=d=>{const e=$('#atR .cySay'),k=cySee();if(e&&k&&P().dataset.kind==='city')e.textContent=cySay(d,k)} // only the sentence moves while the pages arrive
const cySee=()=>CY.org.includes(CY.see)?CY.see:CY.org[CY.org.length-1]

// ---------- the left column ----------
function cyLeft(el){
 const d=CY.d,box=(on,c)=>`<i class="${on?'on':''}" style="--c:${c}"></i>`,f=k=>CYF[k],rgb=k=>`rgb(${f(k).rgb.join()})`
 const org=Object.keys(CYG).map(k=>{const i=CY.org.indexOf(k),n=d?.n?.[k];return `<li data-k="l-o${k}"${n===0?' class="far"':''}><button type="button" data-org="${k}" aria-pressed="${i>=0}">${box(i>=0,`var(--${CYC[Math.max(0,i)]})`)}<span>${T(...CYG[k].n)}</span><em>${n==null?'':fmtInt(n)}</em></button></li>`}).join('')
 const st=REAL.near.filter(s=>d&&s.lat!=null&&obsHaversine(s.lat,s.lon,d.c.lat,d.c.lon)<CYR*1.3).length
 const fac=Object.keys(CYF).map(k=>{const on=CY.fac.includes(k),no=d?.st.ground&&!d.F[k]&&(k!=='light'||d.err.light);return `<li data-k="l-f${k}"${no?' class="far"':''}><button type="button" data-fac="${k}" aria-pressed="${on}">${box(on,rgb(k))}<span>${T(...f(k).n)}</span><em>${no?T('no data','nėra'):`<u style="background:linear-gradient(90deg,transparent,${rgb(k)})"></u>`}</em></button></li>`}).join('')+`<li data-k="l-fst"><button type="button" data-fac="st" aria-pressed="${CY.fac.includes('st')}">${box(CY.fac.includes('st'),'var(--waves)')}<span>${T('Listening stations','Klausymosi stotys')}</span><em>${LV.state==='done'?fmtInt(st):''}</em></button></li>`
 flip(el,()=>{el.innerHTML=`<div class="cats cyL"><h3 data-k="c-o">${T('Animals in the air','Gyvūnai ore')}</h3><ul class="lays" role="group" aria-label="${T('Animals in the air','Gyvūnai ore')}">${org}</ul><h3 data-k="c-f">${T('What surrounds them','Kas juos supa')}</h3><ul class="lays" role="group" aria-label="${T('What surrounds them','Kas juos supa')}">${fac}</ul></div>
 <div class="lF" data-k="c-foot"><button type="button" class="cat${AT.panel==='listen'?' on':''}" id="lL">${T('Listen','Klausyk')} ${ico('ear')}</button><button type="button" class="lX" id="lX" aria-label="${T('Hide the layers','Slėpti sluoksnius')}">${ico('left')}</button>${CY.org.length||CY.fac.length?`<button type="button" class="txt" id="lC">${T('Clear all','Išvalyti viską')}</button>`:''}</div>`})
 el.querySelectorAll('[data-org]').forEach(b=>b.onclick=()=>cyOrg(b.dataset.org));el.querySelectorAll('[data-fac]').forEach(b=>b.onclick=()=>cyFac(b.dataset.fac))
 $('#lX').onclick=()=>{AT.left=false;atLeft();atSize();$('#lO').focus()};$('#lL').onclick=()=>atListen();const c=$('#lC');if(c)c.onclick=()=>{CY.org=[];CY.fac=[];CY.mon=null;CY.pt=null;cyAll();$('#atL [data-org]').focus()}
}
function cyOrg(k){
 atDid('look');const i=CY.org.indexOf(k);if(CY.auto&&i<0)CY.org=[];CY.auto=0
 if(i>=0)CY.org.splice(i,1);else{if(CY.org.length>2)CY.org.shift();CY.org.push(k);CY.see=k;if(CY.d)cyGroup(CY.d,k)}
 AT.right=!(atSlim()&&AT.left);if(AT.s||AT.panel){AT.s='';AT.panel=''}cyAll();$(`#atL [data-org="${k}"]`)?.focus()
}
function cyFac(k){atDid('look');const i=CY.fac.indexOf(k);i>=0?CY.fac.splice(i,1):CY.fac.push(k);CY.auto=CY.auto&&1;cyAll();$(`#atL [data-fac="${k}"]`)?.focus()}

// ---------- the panel ----------
function pCity(el){
 const d=CY.d,k=cySee(),g=d&&k&&d.G[k],s=d&&k?cyStats(d,k):null
 el.innerHTML=atClose(T('City','Miestas'))+`<h2 tabindex="-1">${d?.c.name||T('This place','Ši vieta')}</h2>${CY.pt?cyPoint(d):''}`+(!d?'':!k?`<p class="cySay">${d.n?d.all?T(`${fmtInt(d.all)} animal records in five years. Choose an animal on the left.`,`Per penkerius metus čia padaryta ${fmtInt(d.all)} gyvūnų įrašų. Kairėje pasirink gyvūną.`):T('No animal records here yet.','Gyvūnų įrašų čia dar nėra.'):d.err.count?T('GBIF does not answer now. The question goes out again in a minute.','GBIF dabar neatsako. Po minutės paklausime dar kartą.'):T('Counting the animals…','Skaičiuojami gyvūnai…')}</p>`
  :`${CY.org.length>1?`<div class="cyTabs" role="group" aria-label="${T('Animal','Gyvūnas')}">${CY.org.map((o,i)=>`<button type="button" data-see="${o}" aria-pressed="${o===k}"><i style="--c:var(--${CYC[i]})"></i>${T(...CYG[o].n)}</button>`).join('')}</div>`:''}
  <p class="cySay" role="status">${cySay(d,k)}</p>${s?cyRows(d,s):''}${s?.spots.length?cySpotL(s,k):''}${g?.y?cyMonths(d,g,s):''}
  ${g?.rec.length?`<details class="fold"><summary>${T('How this was worked out','Kaip tai suskaičiuota')}</summary><div><p>${T(`${fmtInt(g.rec.length)} exact records of this animal, spread over five years, were compared with ${fmtInt(s?.n||0)} records of ${cyThan(k)} from the same season, and for weather from about the same hour. The line in the middle means “the same as the others”. The band holds 99 of 100 repeated draws.`,`${fmtInt(g.rec.length)} tikslūs šio gyvūno įrašai iš penkerių metų palyginti su ${fmtInt(s?.n||0)} ${k==='birds'?'vabzdžių':CYB[CYG[k].b].g[1]} įrašų iš to paties sezono, o orams ir iš panašios valandos. Vidurinė linija reiškia „taip pat, kaip kitų“. Juosta apima 99 iš 100 pakartotinių skaičiavimų.`)}</p><p>${T('People make the records, so they also show where people walk. Two things that go together are not yet cause and effect.','Įrašus daro žmonės, todėl matyti ir tai, kur jie vaikšto. Jei du dalykai sutampa, tai dar nėra priežastis.')}</p><p>${cySrc(d)}</p></div></details>`:''}`)
  +`<ul class="rL cyE">${rowBtn('miss',T('Check what is missing here','Pažiūrėk, ko čia trūksta'))}</ul>`
 el.querySelectorAll('[data-see]').forEach(b=>b.onclick=()=>{CY.see=b.dataset.see;cyAll();$(`#atR [data-see="${CY.see}"]`)?.focus()})
 el.querySelectorAll('[data-fc]').forEach(b=>b.onclick=()=>{cyFac(b.dataset.fc);$(`#atR [data-fc="${b.dataset.fc}"]`)?.focus()})
 el.querySelectorAll('[data-sp]').forEach(b=>{const q=s.spots[b.dataset.sp];b.onclick=()=>{CY.hot=q.no;atGo({lon:q.lon,lat:q.lat,gz:Math.max(13.1,EN.view().gz)});atDraw()};b.onmouseenter=b.onfocus=()=>{CY.hot=q.no;atDraw()};b.onmouseleave=b.onblur=()=>{CY.hot=null;atDraw()}})
 el.querySelectorAll('[data-mo]').forEach(b=>b.onclick=()=>{const m=+b.dataset.mo;CY.mon=CY.mon===m?null:m;cyAll();$(`#atR [data-mo="${m}"]`)?.focus()})
 const x=el.querySelector('#cyPx');if(x)x.onclick=()=>{CY.pt=null;cyAll()}
 const q=el.querySelector('[data-go=miss]');if(q)q.onclick=()=>{Object.assign(AT,{at:{lat:+d.c.lat.toFixed(3),lon:+d.c.lon.toFixed(3),name:d.c.name},panel:'place'});atPanel();atDraw();atSave();P().querySelector('h2')?.focus({preventScroll:true})}
}
const cySrc=d=>`${T('Light:','Šviesa:')} ${d.st.light==='lamps'?T(`${fmtInt(d.lamps)} street lamps, City of Paris (ODbL), only inside the city`,`${fmtInt(d.lamps)} gatvių lempos, Paryžiaus miestas (ODbL), tik miesto ribose`):T('NASA picture from space, 2016','NASA nuotrauka iš kosmoso, 2016 m.')}. ${T('Traffic noise: an estimate from the class of the streets, not a measurement. Green places and water: OpenStreetMap. Records: GBIF. Weather and air: Open-Meteo, CAMS.','Eismo triukšmas: įvertis pagal gatvių dydį, ne matavimas. Žaluma ir vanduo: „OpenStreetMap“. Įrašai: GBIF. Orai ir oras: „Open-Meteo“, CAMS.')}`
function cyRows(d,s){
 const X=v=>clamp((v-20)/60*100,0,100),row=f=>{const r=s.R[f],F=CYF[f]||CYT[f],n=T(...(F.s||F.n)),w=r.v==null?T('too few records','per mažai įrašų'):r.on?cyWord(f,r):T('no clear difference','aiškaus skirtumo nėra')
  return `<li class="${r.on?'on':''}">${CYF[f]?`<button type="button" data-fc="${f}" aria-pressed="${CY.fac.includes(f)}" title="${T('Show on the map','Rodyti žemėlapyje')}"><i style="--c:rgb(${F.rgb.join()})"></i>${n}</button>`:`<span>${n}</span>`}<div class="cyT" role="img" aria-label="${n}: ${w}">${r.v==null?`<small>${w}</small>`:`<b style="left:${X(r.lo)}%;width:${X(r.hi)-X(r.lo)}%"></b><u style="left:${X(r.v)}%"></u>`}</div></li>`}
 const sort=o=>Object.keys(o).filter(f=>CYF[f]?d.F[f]:d.T?.[f]).sort((a,b)=>(s.R[b].on?100:0)+Math.abs((s.R[b].v??50)-50)-(s.R[a].on?100:0)-Math.abs((s.R[a].v??50)-50))
 return `<div class="cyP"><p class="cyH"><span></span><span><i>${T('less','mažiau')}</i><i>${T('like the others','kaip kitų')}</i><i>${T('more','daugiau')}</i></span></p><ul aria-label="${T('In which places','Kokiose vietose')}">${sort(CYF).map(row).join('')}</ul>${d.T?sort(CYT).some(f=>s.R[f].v!=null)?`<ul aria-label="${T('At which hours','Kokiomis valandomis')}">${sort(CYT).map(row).join('')}</ul>`:`<p class="soft cyW">${T('Too few records say the hour, so weather and air are not compared.','Per mažai įrašų nurodo valandą, todėl orai ir oras nelyginami.')}</p>`:''}${d.T&&Object.keys(d.T).length>5?'':`<p class="soft cyW">${d.err.past?T('The weather of past years did not arrive now, so it is not compared.','Ankstesnių metų orų dabar gauti nepavyko, todėl jie nelyginami.'):T('Reading the weather of past years…','Skaitomi ankstesnių metų orai…')}</p>`}</div>`
}
function cySpotL(s,k){
 const W=q=>cyList(q.why.slice(0,2).map(w=>T(...CYF[w.f].ends[w.v>.42?1:0]))),t=q=>q.ty==='miss'?T('The surroundings fit, others were noted, this animal was not','Sąlygos tinka, kitus čia pastebi, šių ne'):q.ty==='odd'?T(`Noted ${q.x} times although the surroundings are unusual for it`,`Pastebėti ${q.x} k., nors sąlygos jiems neįprastos`):T('The surroundings fit, but nobody has looked here','Sąlygos tinka, bet čia niekas neieškojo')
 return `<h3>${T('Places worth a look','Įdomios vietos')}</h3><ol class="cyS">${s.spots.map((q,i)=>`<li><button type="button" data-sp="${i}"><b class="${q.ty}">${q.no}</b><span>${q.name||T('Unnamed place','Vieta be pavadinimo')}<small>${t(q)}</small></span></button></li>`).join('')}</ol>`
}
function cyMonths(d,g,s){
 const a=g.y.map((v,i)=>v+(g.p?.[i]||0)),m=Math.max(1,...a),y=s?.year,Y=cyYear(),rng=y&&(y.s[1]-y.s[0]===1?`${monthName(y.s[0]-1).toLowerCase()}${T(' and ',' ir ')}${monthName(y.s[1]-1).toLowerCase()}`:`${monthName(y.s[0]-1).toLowerCase()}–${monthName(y.s[1]-1).toLowerCase()}`)
 return `<h3>${T('Through the year','Per metus')}</h3><div class="cyM" role="group" aria-label="${T('Records by month. Choose one to see only that month.','Įrašai pagal mėnesius. Pasirink mėnesį ir matysi tik jį.')}">${a.map((v,i)=>`<button type="button" data-mo="${i+1}" aria-pressed="${CY.mon===i+1}" aria-label="${monthName(i)}: ${fmtInt(v)}" title="${monthName(i)}: ${fmtInt(v)}"><i style="height:${v?Math.max(3,v/m*100):0}%"></i><span>${i%2?'':i+1}</span></button>`).join('')}</div>${y?`<p class="soft">${y.r>1?T(`In ${Y} (${rng}) they were noted ${y.r.toFixed(1)} times as often as in the four years before, counted against all records.`,`${Y} m. (${rng}) juos pastebėdavo ${y.r.toFixed(1).replace('.',',')} karto dažniau nei ketverius metus prieš tai, atsižvelgus į visų įrašų skaičių.`):T(`In ${Y} (${rng}) they were noted ${(1/y.r).toFixed(1)} times less often than in the four years before, counted against all records.`,`${Y} m. (${rng}) juos pastebėdavo ${(1/y.r).toFixed(1).replace('.',',')} karto rečiau nei ketverius metus prieš tai, atsižvelgus į visų įrašų skaičių.`)}</p>`:''}`
}
// What is known about one point that somebody clicked.
function cyPoint(d){
 const p=CY.pt;if(!d)return '';const rk=(f,v)=>{const a=(d.Q??={})[f]??=(()=>{const o=[],F=d.F[f];for(let i=0;i<F.length;i+=53)if(F[i]===F[i])o.push(F[i]);return Float32Array.from(o).sort()})();let n=0;for(const x of a)if(x<v)n++;return n/a.length*100}
 const R=Object.keys(CYF).map(f=>({f,v:d.F[f]&&cyAt(d,f,p.lon,p.lat)})).filter(x=>x.v!=null),L=CY.org.map(k=>[k,(d.G[k]?.rec||[]).filter(o=>obsHaversine(o.la,o.lo,p.lat,p.lon)<.3).length])
 return `<section class="cyB"><button type="button" class="xB" id="cyPx" aria-label="${T('Close this point','Užverti šį tašką')}">${ico('close')}</button><p class="rK">${T('This point','Šis taškas')}${p.name?', '+p.name:''}</p><ul>${R.map(({f,v})=>`<li><span>${T(...(CYF[f].s||CYF[f].n))}</span><div class="cyG"><i style="width:${rk(f,v).toFixed(0)}%;background:rgb(${CYF[f].rgb.join()})"></i></div></li>`).join('')}</ul>${L.length?`<p>${T('Within 300 m:','300 m spinduliu:')} ${L.map(([k,n])=>`${T(...CYG[k].n).toLowerCase()} ${n}`).join(', ')}</p>`:''}</section>`
}
function cyPut(ll){const d=CY.d;if(!d)return;CY.pt={lat:ll.lat,lon:ll.lon,name:cyName(d,cyPx(d,ll.lon,ll.lat))};AT.right=true;AT.s='';if(AT.panel)AT.panel='';atPanel();atDraw();atLeft()}

// ---------- the line above the clock: the whole city at this hour ----------
function cyLegend(el){
 const d=CY.d;if(!d?.now||AT.panel==='listen'){el.innerHTML='';return}
 const f=(k,s,u,n=0)=>{const v=cyNowAt(d,k);return v==null?'':`<span>${s} <b>${(n?v.toFixed(n):String(Math.round(v))).replace('-','−').replace('.',T('.',','))}</b>${u}</span>`},pol=CYP.map(([k,e,l])=>[cyNowAt(d,k),T(e,l)]).filter(x=>x[0]>=1).sort((a,b)=>b[0]-a[0])[0]
 const q=[f('temperature_2m','','°C'),f('relative_humidity_2m',T('humidity','drėgmė'),' %'),f('wind_speed_10m',T('wind','vėjas'),' km/h'),f('pm2_5','PM2.5',''),f('nitrogen_dioxide','NO₂',''),f('ozone',T('ozone','ozonas'),''),pol?`<span>${T('pollen','žiedadulkės')}: ${pol[1]} <b>${Math.round(pol[0])}</b></span>`:''].filter(Boolean)
 el.innerHTML=q.length?`<p class="kT">${T('Whole city','Visame mieste')}</p><p class="cyN">${q.join('')}</p><p class="kT"><a href="https://open-meteo.com/en/licence" target="_blank" rel="noopener">Open-Meteo</a></p>`:''
}

// ---------- on the map ----------
// Chosen surroundings lie over each other. Where two meet, the stronger one gives the colour, so the map shows what rules each street.
const cyNight=d=>clamp((1-sunHeight(d.c,atHour()))/7,0,1)
function cyPic(d){
 const fs=CY.fac.filter(f=>d.F[f]);if(!fs.length)return null;const nt=cyNight(d),key=fs.map(f=>f+(f==='light'?nt.toFixed(1)+d.st.light:'')).join();if(d.pic===key)return d.cv
 const cv=d.cv??=document.createElement('canvas');cv.width=d.W;cv.height=d.H;const g=cv.getContext('2d'),I=g.createImageData(d.W,d.H),D=I.data,A=fs.map(f=>d.F[f]),C=fs.map(f=>CYF[f].rgb),K=fs.map(f=>(CYF[f].a||.8)*(f==='light'?.3+.7*nt:1)),n=fs.length,cx=cyPx(d,d.c.lon,d.c.lat),R=CYR*1000/d.m
 for(let y=0,i=0;y<d.H;y++)for(let x=0;x<d.W;x++,i++){let r=0,gg=0,b=0,w=0,t=1;for(let j=0;j<n;j++){const v=clamp(((A[j][i]||0)-.1)/.8,0,1),a=v*v*(3-2*v)*K[j],q=a*a*a+1e-9;r+=C[j][0]*q;gg+=C[j][1]*q;b+=C[j][2]*q;w+=q;t*=1-a}
  const e=clamp((R-Math.hypot(x-cx[0],y-cx[1]))/(R*.14),0,1),o=i*4;D[o]=r/w;D[o+1]=gg/w;D[o+2]=b/w;D[o+3]=(1-t)*e*255}
 g.putImageData(I,0,0);d.pic=key;d.url=null;return cv
}
const cyCorner=d=>{const a=cyLL(d,0,0),b=cyLL(d,d.W,d.H);return [[a[0],a[1]],[b[0],a[1]],[b[0],b[1]],[a[0],b[1]]]}
function cyShow(){
 if(!EN||!CY.on)return;const d=CY.d,cv=d&&cyPic(d)
 if(EN.lite){EN.pic(cv?{cv,q:cyCorner(d)}:null);return}
 const m=EN.map,key=cv?d.key+d.pic:'';if(key===CY.pk&&(!cv||m.getLayer('cyG')))return;CY.pk=key
 if(!cv){if(m.getLayer('cyG'))m.setPaintProperty('cyG','raster-opacity',0);return}
 const url=d.url??=cv.toDataURL(),s=m.getSource('cyG'),q=cyCorner(d)
 if(s)s.updateImage({url,coordinates:q});else{m.addSource('cyG',{type:'image',url,coordinates:q});m.addLayer(CYLAY(),m.getLayer('e3')?'e3':'seaV')}
 m.setPaintProperty('cyG','raster-opacity',1)
}
const CYLAY=()=>({id:'cyG',type:'raster',source:'cyG',paint:{'raster-opacity':1,'raster-fade-duration':0,'raster-resampling':'linear'}})
// The style is built again after a change of theme: the picture comes back with it.
function cyStyle(st){const d=CY.d;if(!CY.on||!d?.url||!CY.pk)return;st.sources.cyG={type:'image',url:d.url,coordinates:cyCorner(d)};const i=st.layers.findIndex(x=>x.id==='e3');st.layers.splice(i<0?st.layers.findIndex(x=>x.id==='seaV'):i,0,CYLAY())}
function cyClear(){CY.pk='';if(!EN)return;if(EN.lite)EN.pic(null);else{const m=EN.map;try{if(m.getLayer('cyG'))m.removeLayer('cyG');if(m.getSource('cyG'))m.removeSource('cyG')}catch(e){}}}
// Records and the numbered places, for the canvas above the map.
function cyMarks(mark,air){
 const d=CY.d;if(!d)return
 CY.org.forEach((k,i)=>{const g=d.G[k];if(!g)return;for(const o of g.rec){if(CY.mon&&o.m!==CY.mon)continue;air.push({t:'dot',key:'y'+k+o.k,q:'cy'+o.k,lon:o.lo,lat:o.la,c:CYC[i],tip:`<b>${o.sp}</b><span>${o.d}${o.hr==null?'':', '+pad2(o.hr)+':00'}</span>`})}})
 const k=cySee(),s=k&&d.S[k];if(s)for(const q of s.spots)air.push({t:'spot',key:'z'+k+q.no,q:'cs'+(q.no-1),lon:q.lon,lat:q.lat,no:q.no,ty:q.ty,hot:CY.hot===q.no,tip:`<b>${q.name||q.no}</b>`})
 if(CY.pt)mark({lon:CY.pt.lon,lat:CY.pt.lat,w:30,c:'ink',sh:'pick',k:96})
}
function airDot(g,o,z){const r=clamp(1.7+(z-10.5)*.9,1.9,6),[x,y]=o.b;o.at=[[x,y],[x,y],Math.max(6,r+2)];g.beginPath();g.arc(x,y,r+.9,0,7);g.fillStyle=AIR.c.paper;g.globalAlpha=.85;g.fill();g.globalAlpha=1;g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=AIR.c[o.c]||css('--'+o.c);g.fill()}
function airSpot(g,o){const [x,y]=o.b,r=o.hot?17:13;o.at=[[x,y],[x,y],r+3];g.lineWidth=o.hot?3.4:2.4;g.strokeStyle=AIR.c.paper;g.beginPath();g.arc(x,y,r+1.6,0,7);g.stroke();g.beginPath();g.arc(x,y,r,0,7);if(o.ty==='odd'){g.fillStyle=AIR.c.ink;g.fill()}else{g.fillStyle=AIR.c.paper;g.fill();g.strokeStyle=AIR.c.ink;if(o.ty==='none')g.setLineDash([4,3]);g.lineWidth=2;g.stroke();g.setLineDash([])}g.fillStyle=o.ty==='odd'?AIR.c.paper:AIR.c.ink;g.font='600 14px Host, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(o.no,x,y+.5);g.textAlign='start'}
function cyPickUp(q){ // a click on a record or a numbered place
 const d=CY.d;if(!d)return false
 if(q.startsWith('cs')){const k=cySee(),s=d.S[k]?.spots[+q.slice(2)];if(s){CY.hot=s.no;cyPut(s)}return true}
 if(q.startsWith('cy')){for(const k of CY.org){const o=d.G[k]?.rec.find(o=>String(o.k)===q.slice(2));if(o){window.open('https://www.gbif.org/occurrence/'+o.k,'_blank','noopener');return true}}return true}
 return false
}
