// ETERIS · Atlas. One globe, one flat map and one data workspace over the same state.
// This file holds the state, the composition, the place names, the timeline and the MapLibre engine.
// atlas-zoom.js moves the camera between the five scales, atlas-air.js draws what stands above the ground, atlas-lite.js is the
// engine without a graphics card, atlas-layers.js decides what is drawn and atlas-panels.js what is said beside it.
const AT={on:false,v:'globe',lay:'',lay2:'',lvl:0,cam:null,gz:0,h:null,span:24,utc:false,sp:null,mon:null,rh:4,rf:null,dd:1,s:'',s2:'',at:null,ws:'',ws2:'',wj:'',wj2:'',wd:null,rs:'',rn:null,pin:null,panel:'',cat:'',back:[],gaps:false,fill:false,left:true,right:true,play:0,where:{},area:null,run:0}
const ASET=(()=>{const d={still:false,low:false,plain:false,seen:false,full:false};try{return {...d,...JSON.parse(localStorage.getItem('eteris-atlas'))}}catch(e){return d}})()
const asetSave=()=>{try{localStorage.setItem('eteris-atlas',JSON.stringify(ASET))}catch(e){}}
const LEVELS=[['World','Pasaulis'],['Continent','Žemynas'],['Country','Šalis'],['City','Miestas'],['Street','Gatvė']]
let EN=null // the engine that draws: MapLibre, or the light canvas when WebGL is missing
const $a=q=>document.querySelector('#at '+q)
const atMode=()=>APP.mode==='demo'?'demo':'real'

// ---------- address ----------
function atRead(p){
 AT.v=['globe','2d','data'].includes(p.v)?p.v:Object.keys(p).length?'globe':AT.v
 if(!Object.keys(p).length)return // back from another page: everything stays as it was left
 const id=x=>/^bw\d+$/.test(x||'')||NET.some(s=>s.id===x)?x:''
 if(p.a||p.b)WK.on=0
 AT.s=id(p.s);AT.s2=AT.s&&(id(p.s2)!==AT.s)?id(p.s2):'';if(AT.s){APP.s=AT.s;APP.mode=/^bw/.test(AT.s)?'real':'demo'}else APP.mode=p.m==='demo'?'demo':'real'
 AT.lay=LAYS[p.l]?p.l:'';AT.lay2=AT.lay&&LAYS[p.l2]&&p.l2!==p.l?p.l2:'';if(AT.lay)AT.cat=LAYS[AT.lay].c
 AT.h=/^\d{6}$/.test(p.h||'')&&+p.h<=hourNow()?+p.h:null;AT.mon=/^([1-9]|1[0-2])$/.test(p.mon||'')?p.mon-1:null
 AT.panel=['listen','species','place','help','area'].includes(p.p)?p.p:'';AT.utc=p.tz==='utc'
 if(p.o!=null)CY.org=p.o.split('.').filter(k=>CYG[k]).slice(0,3);if(p.f!=null)CY.fac=p.f.split('.').filter(k=>CYF[k]||k==='st');
 AT.sp=p.sp?{sci:clean(p.sp)}:null;if(AT.sp&&!AT.lay&&p.p!=='species')AT.lay='one'
 const int=(v,m)=>/^\d+$/.test(v||'')&&+v<=m?+v:null;Object.assign(AT,{ws:waySci(p.w||''),ws2:waySci(p.w2||''),wj:clean(p.wb||''),wj2:clean(p.wb2||''),wd:int(p.day,364),rs:p.nights!=null?'s':'',rn:int(p.nights,58),pin:int(p.pin,1e6)})
 const c=(p.c||'').split(',').map(Number);AT.cam=c.length===3&&c.every(isFinite)?{lon:clamp(c[0],-180,180),lat:clamp(c[1],-80,82),gz:clamp(c[2],0,18)}:null
 AT.at=p.at?(([a,b,...n])=>isFinite(a)&&isFinite(b)?{lat:clamp(+a,-85,85),lon:clamp(+b,-180,180),name:clean(n.join(','))}:null)(p.at.split(',')):null
 if(AT.at&&!AT.panel)AT.panel='place'
}
function atSave(){
 if(!AT.on||curRoute().n!=='atlas')return
 const c=EN?.view(),far=c&&(AT.lvl>0||Math.abs(c.lon-HOMEV.lon)+Math.abs(c.lat-HOMEV.lat)>25)
 keepUrl('atlas',{v:AT.v==='globe'?null:AT.v,m:!AT.s&&atMode()==='demo'?'demo':null,l:CY.on?null:AT.lay,l2:AT.lay2,...(CY.on?{o:CY.org.join('.')||'-',f:CY.fac.join('.')||'-'}:{}),s:AT.s,s2:AT.s2,sp:AT.sp&&(AT.lay==='one'||AT.panel==='species')?AT.sp.sci:null,mon:AT.mon==null?null:AT.mon+1,h:AT.h,...(AT.lay==='way'?{w:AT.ws||null,w2:AT.ws2||null,wb:AT.wj||null,wb2:AT.wj2||null,day:AT.wd}:{}),nights:AT.lay==='move'&&AT.rs==='s'?AT.rn??45:null,pin:AT.pin,p:AT.panel==='station'?null:AT.panel,tz:AT.utc?'utc':null,at:AT.at&&AT.panel==='place'?[AT.at.lat.toFixed(2),AT.at.lon.toFixed(2),AT.at.name||''].join():null,c:far?[c.lon.toFixed(2),c.lat.toFixed(2),c.gz.toFixed(1)].join():null,...(AT.v==='data'?{a:PT.a,b:PT.b,d:PT.d,with:PT.s2||null,e:PT.end||null}:{})})
}

// ---------- page ----------
const HOMEV={lon:18,lat:26}
function atlasView(p){
 atRead(p);AT.on=true;AT.lvl=0;AT.run++
 main.innerHTML=`<h1 class="sr">${T('Atlas','Atlasas')}</h1><div class="at wait${GHO?' arr':''}" id="at" data-v="${AT.v}">
 <div class="atMap" id="atMap"></div><canvas class="atAir" id="atAir" aria-hidden="true"></canvas><div class="atFr"></div><canvas class="atTwin" id="atTwin" hidden></canvas><svg class="atLead" aria-hidden="true"><path/></svg>
 <div class="atT"><nav class="atC" id="atC" aria-label="${T('Scale','Mastelis')}"></nav>
 <div class="atF" role="search"><label class="sr" for="atQ">${T('Find a city, country, station or species','Rasti miestą, šalį, stotį ar rūšį')}</label>${ico('find')}<input id="atQ" type="search" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="atS" aria-autocomplete="list" placeholder="${T('City, country, station or species','Miestas, šalis, stotis ar rūšis')}"><div class="atS" id="atS" role="listbox" hidden></div></div>
 <div class="atV"><div class="atSeg" role="group" aria-label="${T('View','Vaizdas')}">${[['globe',T('Globe','Gaublys')],['2d',T('2D map','2D žemėlapis')],['data',T('Data','Duomenys')]].map(([k,t])=>`<button type="button" data-view="${k}" aria-pressed="${AT.v===k}">${t}</button>`).join('')}</div><button type="button" class="atI" id="atH" aria-label="${T('Help and settings','Pagalba ir nuostatos')}">?</button></div></div>
 <div class="atG" id="atG" role="group" aria-label="${T('Scale','Mastelis')}"></div><aside class="atL" id="atL" aria-label="${T('Layers','Sluoksniai')}"></aside>
 <aside class="atR" id="atR" aria-label="${T('Details','Informacija')}"></aside>
 <div class="atK" id="atK" role="status"></div><p class="atO" id="atO" role="status" hidden></p>
 <p class="atA">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> · <a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> · <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md" target="_blank" rel="noopener">${T('Relief: Terrain Tiles','Reljefas: Terrain Tiles')}</a><span class="gb"> · <a href="https://www.geoboundaries.org" target="_blank" rel="noopener">${T('City borders: geoBoundaries','Miestų ribos: geoBoundaries')}</a></span><span class="gn"> · <a href="https://www.geonames.org" target="_blank" rel="noopener">${T('Towns: GeoNames','Miestai: GeoNames')}</a></span></p>
 <section class="atB" id="atB" aria-label="${T('Time','Laikas')}"></section>
 <div class="atN" id="atN" hidden></div><div class="atTip" id="atTip" hidden></div>
 <div class="atD" id="atD" hidden></div></div>`
 $('#at').querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>atView(b.dataset.view))
 $('#atMap').addEventListener('wheel',atWheel,{passive:false});$('#atMap').addEventListener('dblclick',e=>{const b=$('#at').getBoundingClientRect();camStep(e.shiftKey?-1:1,EN?.at(e.clientX-b.left,e.clientY-b.top))})
 $('#atMap').addEventListener('keydown',e=>{const d={'+':1,'=':1,'-':-1,'_':-1}[e.key];if(d&&!e.ctrlKey&&!e.metaKey){e.preventDefault();e.stopPropagation();camStep(d)}},true)
 $('#atH').onclick=()=>{AT.panel=AT.panel==='help'?'':'help';AT.right=true;atPanel();$('#atR h2')?.focus()}
 airInit();atSearch();atScale();atLeft();atTime();atLegend();atCrumbs()
 if(AT.v==='data')atData()
 if(AT.panel==='listen'&&!LS.all.length)LS.state='wait';atPanel(1);atStart()
}
async function atStart(){
 const run=AT.run,lite=location.protocol==='file:'||(!ASET.full&&!hasGL())
 AT.lite=lite;AT.fill=null;atSizeVars();if(AT.cam?.world)AT.cam={lon:AT.cam.lon,lat:AT.cam.lat,gz:fitGZ(),pitch:0};ghostIn();requestAnimationFrame(()=>requestAnimationFrame(()=>$('#at')?.classList.remove('arr')))
 try{EN=lite?liteEngine():await glEngine()}catch(e){console.warn('Atlas: light map',e);AT.lite=true;EN=liteEngine()}
 if(run!==AT.run||!$('#atMap')){return}
 AT.lite=EN.lite;$('#at').classList.toggle('lite',!!EN.lite);if(!ASET.low)setTimeout(()=>{if(run===AT.run)wayLoad()},1800)
 atSize(1);setTimeout(()=>$('#at')?.classList.remove('wait'),GHO&&!GHO.still?Math.max(0,GHO.t-performance.now()-80):0);ghostOff();atNeed();atDraw();atHint();if(EN.lite)atPanel();if(AT.panel==='listen')atListen();else if(!AT.cam){if(AT.lay==='way'&&AT.ws)wayLoad().then(()=>run===AT.run&&AT.lay==='way'&&wayFit());else atFocus()}
 loadGeo().then(()=>{if(run!==AT.run)return;atMoved();const d=AT.dive;AT.dive=null;if(d)setTimeout(()=>{if(run===AT.run)camStep(1,d)},Math.max(0,(GHO?.t||0)-performance.now())+120)})
 if(atMode()==='real')loadCities().catch(()=>{}).finally(()=>{if(run!==AT.run)return;atNeed();atDraw();atLegend();if(!AT.s&&!AT.panel)atPanel();else if(P().dataset.kind==='station'&&netBy(AT.s)?.lat!=null){P().querySelector('h2').textContent=cityName(netBy(AT.s));stTime()}})
}
// An address without a camera position: look at what it names.
async function atFocus(){
 const run=AT.run;try{for(const i of [AT.s,AT.s2])if(/^bw/.test(i))await realMeta(i)}catch(e){}
 if(run!==AT.run||!EN||AT.v==='data')return
 const s=netBy(AT.s);if(AT.s2)atPairView();else if(s?.lat!=null)EN.go({lon:s.lon,lat:s.lat,gz:AT.v==='2d'?6:Math.min(CONT.eu[2][2],atSteps()[1]-.3)});else if(AT.at)EN.go({lon:AT.at.lon,lat:AT.at.lat,gz:11.3})
}
function atDispose(){AT.on=false;CY.on=false;CY.pk='';CY.pt=null;AT.run++;atStop();CAM.p=null;AT.fly=0;AIM.key='';AIM.at=null;ghostOff(1);if(EN){try{EN.kill()}catch(e){}EN=null}atTwinOff();main.style.removeProperty('--p')}
// Is there a graphics card behind WebGL? Drawn by the processor alone the full globe runs at a few frames a second, so such computers get the light one.
const hasGL=()=>{try{const g=document.createElement('canvas').getContext('webgl2');if(!g)return false;const x=g.getExtension('WEBGL_debug_renderer_info'),n=String(x?g.getParameter(x.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER));AT.gpu=n;g.getExtension('WEBGL_lose_context')?.loseContext();return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(n)}catch(e){return false}}

// ---------- views ----------
function atView(v){
 if(v===AT.v)return
 const was=AT.v;AT.v=v;$('#at').dataset.v=v;$('#at').querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===v)))
 $('#atD').hidden=v!=='data'
 if(v==='data')atData();else{if(was==='data'){atFromData();$('#atD').innerHTML=''}EN?.mode(v)}
 cyHand()
 atSize();atTime();atPanel();atSave()
}

// ---------- composition ----------
// The globe stands in the middle of the page, under the menu and above the timeline, whatever is open beside it.
// The camera uses equal margins left and right. The frame of a map (fl, fr) may reach further on the side where nothing is open.
// Asked for many times in one frame, so the page is measured once per frame.
let padT=-1,padV=null
function atPads(){
 const now=performance.now(),key=[AT.left,AT.right,AT.fill,AT.twin].join();if(padV&&padV.key===key&&now-padT<12)return {...padV.p}
 const p=atPads1();padT=now;padV={key,p};return {...p}
}
function atPads1(){
 const b=$('#at').getBoundingClientRect(),W=b.width,H=b.height,fl=AT.left?276:72,fr=atRightOpen()?396:$('#at').dataset.start&&!AT.fill?276:72,side=AT.twin||atSlim()?0:Math.min(396,(W-400)/2)
 return {W,H,top:76,bottom:136,fl,fr:Math.max(fr,24),left:side||fl,right:side||fr}
}
// In a narrow window the map keeps its room: from a country inwards one of the two side columns is open, never both.
const atSlim=()=>innerWidth<1060&&AT.lvl>1
const atRightOpen=()=>AT.right&&!!$('#atR').dataset.open
function atFree(){const p=atPads(),tw=AT.twin;return {...p,w:(p.W-p.left-p.right)*(tw?.5:1),h:p.H-p.top-p.bottom}}
const fitR=()=>{const f=atFree();return Math.max(120,Math.min(f.w*.92,f.h*.87)/2)}
// The camera stands 1.5 screen heights away, so the edge of the globe looks smaller than its true radius.
const fitGZ=()=>{const r=fitR(),D=1.5*($('#at')?.clientHeight||800);return Math.log2((AT.lite?r:r*r/D+Math.hypot(r*r/D,r))*2*Math.PI/512)}
const gzOf=(z,lat)=>z-Math.log2(Math.cos(lat*RAD)),zOf=(gz,lat)=>gz+Math.log2(Math.cos(lat*RAD))
function atSizeVars(){const f=atPads(),st=$('#at').style;st.setProperty('--pl',f.fl+'px');st.setProperty('--pr',f.fr+'px');st.setProperty('--pt',f.top+'px');st.setProperty('--pb',f.bottom+'px')}
function atSize(first){
 if(!EN||!$('#at'))return
 atFill();atSizeVars();EN.pads(atFree(),first);fBar()
}
// What the camera sees, without the tilt: a tilted view reaches the horizon, which is too much to ask a service about.
function camBounds(v){const f=atFree(),s=360/(512*2**v.gz),h=f.h*s/2,w=(f.W-f.fl-f.fr)*s/2/Math.max(.2,Math.cos(v.lat*RAD));return AT.lvl===0?[-180,-85,180,85]:[v.lon-w,Math.max(-85,v.lat-h),v.lon+w,Math.min(85,v.lat+h)]}
// When the ground is larger than the frame, or the map is flat, the side columns become solid paper around it.
function atFill(){const el=$('#at'),o=AT.v==='2d'?1:clamp((AT.gz-fitGZ()-.12)/.5,0,1).toFixed(2);if(el.dataset.fo!==String(o)){el.dataset.fo=o;el.style.setProperty('--fo',o)}const f=AT.v==='2d'||AT.gz>fitGZ()+.35;if(f!==AT.fill||$('#at').dataset.fill!==String(+f)){AT.fill=f;$('#at').dataset.fill=+f}}
function atWorld(){AT.back=[];EN?.go({lon:EN.view().lon,lat:HOMEV.lat,gz:AT.v==='2d'?null:fitGZ(),world:1})}
// Flies somewhere and remembers where the visitor was.
function atGo(o){if(!EN)return;const v=EN.view();if(o.keep!==0){AT.back.push(v);if(AT.back.length>12)AT.back.shift()}EN.go(o)}

// ---------- five scales ----------
const atSteps=()=>{const f=fitGZ();return [f+.85,f+2.4,Math.max(f+4.6,7.4),12.7]}
function atLevel(gz){
 const s=atSteps();let l=AT.lvl
 while(l<4&&gz>s[l])l++
 while(l>0&&gz<s[l-1]-.2)l--
 return l
}
let atMoveT=0
function atMove(){ // runs on every frame of a camera move: keep it light
 const v=EN.view();AT.gz=v.gz;atFill();atLead()
 const l=atLevel(v.gz);if(l!==AT.lvl){AT.lvl=l;$('#at').dataset.lvl=l;atScale();atCrumbs();if(CAM.p?.stage===l){atHand();atDraw()}if(CY.on&&!cyOn())cyHand();atLeft();atOut();atLegend()}
}
function atMoved(){ // runs once, when the camera has stopped
 if(!EN||!$('#at'))return
 const v=EN.view(),fl=AT.fill;AT.cam=v;AT.gz=v.gz;atMove();if(AT.fillWas!==AT.fill){AT.fillWas=AT.fill;atSize()}
 if(AT.fly)return
 AT.where=atWhere(v);atCrumbs();cyMoved()
 if(AT.lvlWas!==undefined&&AT.lvlWas!==AT.lvl){if(AT.lvl>AT.lvlWas){ASET.wheel=Math.min(9,(ASET.wheel||0)+1);asetSave()}atHand()}AT.lvlWas=AT.lvl
 atNeed();atSave();if(!CY.on&&!AT.s&&!AT.panel&&AT.lay)atPanel();atTilt();atDraw();cityOutline()
}
// A layer that has nothing at this scale stays chosen and says where it can be seen.
function atOut(){
 const el=$('#atO');if(!el)return
 if(AT.said){el.hidden=AT.v==='data';el.textContent=AT.said;return}
 const L=LAYS[AT.lay],l=AT.lvl,t=AT.fly||!L?'':l<L.lv[0]?T(`Available at ${['','continent','country','city','street'][L.lv[0]]} level. Zoom in to see it.`,`Matoma priartinus iki ${['','žemyno','šalies','miesto','gatvės'][L.lv[0]]}.`):l>L.lv[1]?T('Too coarse for this scale. Zoom out to see it.','Šiam masteliui per stambu. Nutolink ir pamatysi.'):''
 el.hidden=!t||AT.v==='data';el.innerHTML=t?`<b>${T(L.n[0],L.n[1])}.</b> ${t} <button type="button" class="txt">${l<L.lv[0]?T('Take me there','Priartinti'):T('Zoom out','Nutolinti')}</button>`:''
 const b=el.querySelector('button');if(b)b.onclick=()=>{const s=atSteps(),v=EN.view();const town=()=>[...NET].sort((a,b)=>kmTo(v,a)-kmTo(v,b))[0],spot=l<L.lv[0]&&!AT.s&&!AT.at?L.spot||(L.lv[0]>2&&!AT.where?.city?town():v):v;atGo({lon:spot.lon,lat:spot.lat,gz:l<L.lv[0]?s[L.lv[0]-1]+.6:s[L.lv[1]]-.5})}
}

// ---------- where are we ----------
let GEO=null
async function loadGeo(){
 if(GEO)return GEO
 try{const j=await getJ('atlas-countries.json?v=226');GEO=j.features.map(f=>{const P=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;let big=null,m=0;P.forEach(p=>{const xs=p[0].map(q=>q[0]),ys=p[0].map(q=>q[1]),b=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)],a=(b[2]-b[0])*(b[3]-b[1]);if(a>m){m=a;big=b}});return {c:f.properties.c,n:f.properties.n,P,big}});GEO.raw=j;GEO.cut=j.europe;GEO.parts=j.parts.map(f=>({c:f.properties.c,k:f.properties.k,P:f.geometry.coordinates}))}catch(e){GEO=null}
 return GEO
}
// A country's name stands in the middle of its largest part, weighed by area, and shows when the part is about 44 pixels wide.
const landPts=()=>!GEO?null:GEO.pts??=GEO.map(f=>{const r=f.P.map(p=>p[0]).sort((a,b)=>{const w=q=>{const x=q.map(k=>k[0]),y=q.map(k=>k[1]);return (Math.max(...x)-Math.min(...x))*(Math.max(...y)-Math.min(...y))};return w(b)-w(a)})[0];let sx=0,sy=0,s=0;for(let i=0,j=r.length-1;i<r.length;j=i++){const k=r[j][0]*r[i][1]-r[i][0]*r[j][1];s+=k;sx+=(r[j][0]+r[i][0])*k;sy+=(r[j][1]+r[i][1])*k}const at=s?[sx/(3*s),sy/(3*s)]:[(f.big[0]+f.big[2])/2,(f.big[1]+f.big[3])/2];return {c:f.c,n:f.n,at,w:Math.min(120,f.big[2]-f.big[0])}})
const landNamesF=()=>FC((landPts()||[]).filter(p=>p.c!=='AQ').map(p=>({type:'Feature',properties:{t:landName(p.c,p.n),k:-Math.round(p.w*10),m:Math.log2(44*360/(512*p.w))},geometry:{type:'Point',coordinates:p.at}})))
const inRing=(r,x,y)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++)if((r[i][1]>y)!==(r[j][1]>y)&&x<(r[j][0]-r[i][0])*(y-r[i][1])/(r[j][1]-r[i][1])+r[i][0])c=!c;return c}
// A ring that crosses the date line would claim everything on its latitudes, so its western half is moved east by one turn.
const wideR=p=>p.w??=(()=>{const xs=p[0].map(q=>q[0]);return Math.max(...xs)-Math.min(...xs)>300&&Math.min(...p[0].map(q=>q[1]))>-60?p[0].map(([x,y])=>[x<0?x+360:x,y]):0})()
const boxR=r=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const [x,y] of r){if(x<a)a=x;if(x>c)c=x;if(y<b)b=y;if(y>d)d=y}return [a,b,c,d]}
const countryAt=(x,y)=>GEO?.find(f=>f.P.some(p=>{const w=wideR(p),b=p.bb??=boxR(p[0]);if(y<b[1]||y>b[3]||!w&&(x<b[0]||x>b[2]))return false;return (w?inRing(w,x,y)||inRing(w,x+360,y):inRing(p[0],x,y))&&!p.slice(1).some(h=>inRing(h,x,y))}))
const CONT={eu:['Europe','Europa',[14,52,3.55],'AL AT BA BE BG BY CH CZ DE DK EE ES FI FR GB GR HR HU IE IS IT LT LU LV MD ME MK NL NO PL PT RO RS RU SE SI SK UA XK AD AX FO GG GI IM JE LI MC MT SJ SM VA'],as:['Asia','Azija',[92,34,2.9],'AE AF AM AZ BD BN BT CN CY GE ID IL IN IQ IR JO JP KG KH KP KR KW KZ LA LB LK MM MN MY NP OM PH PK PS QA SA SY TH TJ TL TM TR TW UZ VN YE BH HK MO MV SG'],na:['North America','Šiaurės Amerika',[-98,42,3],'BS BZ CA CR CU DO GL GT HN HT JM MX NI PA PR SV TT US AG AI AW BB BL BM BQ CW DM GD GP KN KY LC MF MQ MS PM SX TC VC VG VI'],sa:['South America','Pietų Amerika',[-60,-20,3],'AR BO BR CL CO EC FK GY PE PY SR UY VE GF'],oc:['Oceania','Okeanija',[143,-24,3.1],'AU FJ NC NZ PG SB VU AS CK FM GU KI MH MP NF NR NU PF PW TK TO TV WF WS'],an:['Antarctica','Antarktida',[0,-78,3],'AQ TF']}
const contOf=c=>Object.entries(CONT).find(([,v])=>v[3].includes(c))?.[0]||'af';CONT.af=['Africa','Afrika',[19,3,2.95],'']
// Russia, Kazakhstan and Turkey lie on two continents. The line follows the Urals, the Ural river, the Caspian Sea and the Turkish straits.
const contAt=(c,x,y)=>GEO?.cut?.[c]?inRing(GEO.cut[c],x,y)?'eu':'as':contOf(c)
const contShapes=k=>(GEO||[]).filter(f=>!GEO.cut?.[f.c]&&contOf(f.c)===k).concat((GEO?.parts||[]).filter(p=>p.k===k))
const landNames={}
const landName=(c,n)=>{const l=LANG.now;if(!/^[A-Z]{2}$/.test(c||''))return n||'';try{return (landNames[l]??=new Intl.DisplayNames([l],{type:'region'})).of(c)}catch(e){return n||c}}
function nearCity(p,max=30){let b=null,m=max;for(const c of cities){if(Math.abs(c[2]-p.lat)>1||Math.abs(c[3]-p.lon)>2)continue;const d=obsHaversine(p.lat,p.lon,c[2],c[3]);if(d<m){m=d;b=c}}return b}
const cityLabel=c=>{const n=NET.find(s=>s.en===c[0]);return n?cityName(n):LANG.now==='lt'&&CLT[c[0]+c[1]]||c[0]}
// Lithuanian names of cities that have one. Other cities keep the name from the list.
const CLT=(()=>{const o={};`PragueCZ Praha|ViennaAT Viena|MunichDE Miunchenas|KölnDE Kelnas|HamburgDE Hamburgas|Frankfurt am MainDE Frankfurtas|StuttgartDE Štutgartas|DüsseldorfDE Diuseldorfas|DortmundDE Dortmundas|BremenDE Brėmenas|DresdenDE Dresdenas|LeipzigDE Leipcigas|HannoverDE Hanoveris|NurembergDE Niurnbergas|EssenDE Esenas|DuisburgDE Duisburgas|WarsawPL Varšuva|KrakówPL Krokuva|WrocławPL Vroclavas|PoznańPL Poznanė|GdańskPL Gdanskas|ŁódźPL Lodzė|SzczecinPL Ščecinas|LublinPL Liublinas|BiałystokPL Balstogė|ParisFR Paryžius|MarseilleFR Marselis|LyonFR Lionas|ToulouseFR Tulūza|NiceFR Nica|StrasbourgFR Strasbūras|BordeauxFR Bordo|LilleFR Lilis|NantesFR Nantas|RomeIT Roma|MilanIT Milanas|NaplesIT Neapolis|TurinIT Turinas|PalermoIT Palermas|GenoaIT Genuja|BolognaIT Bolonija|FlorenceIT Florencija|BrusselsBE Briuselis|AmsterdamNL Amsterdamas|RotterdamNL Roterdamas|The HagueNL Haga|UtrechtNL Utrechtas|CopenhagenDK Kopenhaga|StockholmSE Stokholmas|GothenburgSE Geteborgas|MalmöSE Malmė|OsloNO Oslas|BergenNO Bergenas|HelsinkiFI Helsinkis|MoscowRU Maskva|Saint PetersburgRU Sankt Peterburgas|KaliningradRU Karaliaučius|KyivUA Kyjivas|KharkivUA Charkivas|LvivUA Lvivas|DniproUA Dnipras|MinskBY Minskas|BrestBY Brestas|HrodnaBY Gardinas|RigaLV Ryga|TallinnEE Talinas|BudapestHU Budapeštas|BucharestRO Bukareštas|SofiaBG Sofija|BelgradeRS Belgradas|ZagrebHR Zagrebas|SarajevoBA Sarajevas|SkopjeMK Skopjė|AthensGR Atėnai|ThessaloníkiGR Salonikai|LisbonPT Lisabona|PortoPT Portas|MadridES Madridas|BarcelonaES Barselona|ValenciaES Valensija|SevillaES Sevilija|DublinIE Dublinas|EdinburghGB Edinburgas|GlasgowGB Glazgas|ManchesterGB Mančesteris|LiverpoolGB Liverpulis|BirminghamGB Birmingamas|ZürichCH Ciurichas|BernCH Bernas|BaselCH Bazelis|GenevaCH Ženeva|LausanneCH Lozana|FreiburgDE Freiburgas|DijonFR Dižonas|BergamoIT Bergamas|BresciaIT Breša|AntwerpBE Antverpenas|BratislavaSK Bratislava|LjubljanaSI Liubliana|ChisinauMD Kišiniovas|IstanbulTR Stambulas|ReykjavíkIS Reikjavikas|CairoEG Kairas|JerusalemIL Jeruzalė|TehranIR Teheranas|BeijingCN Pekinas|ShanghaiCN Šanchajus|TokyoJP Tokijas|SeoulKR Seulas|New York CityUS Niujorkas|Los AngelesUS Los Andželas|ChicagoUS Čikaga|WashingtonUS Vašingtonas|PhiladelphiaUS Filadelfija|San FranciscoUS San Fransiskas|Mexico CityMX Meksikas`.split('|').forEach(x=>{const i=x.search(/[A-Z]{2} /);o[x.slice(0,i+2)]=x.slice(i+3)});return o})()
// A harbour can lie just outside the simplified coast, so the country may also come from the city.
function atWhere(v){const t=AT.lvl>2&&EN?cyTown(v):null,c=t?[t.name,'',t.lat,t.lon,t.name]:nearCity(v),f=countryAt(v.lon,v.lat)||(AT.lvl>1&&c?GEO?.find(f=>f.c===c[1]):null);return {land:f,cont:f?contAt(f.c,v.lon,v.lat):null,city:c}}
const degT=(v,a,b)=>Math.abs(v).toFixed(AT.lvl>2?3:0)+'° '+(v<0?b:a)
function atCrumbs(){
 const el=$('#atC');if(!el)return
 const w=AT.where||{},l=AT.lvl,c=AT.cam,P=[['w',T('World','Pasaulis')]]
 if(l>0&&w.cont)P.push(['r',T(CONT[w.cont][0],CONT[w.cont][1])])
 if(l>1&&w.land)P.push(['c',landName(w.land.c,w.land.n)])
 if(l>2&&w.city)P.push(['t',cityLabel(w.city)])
 if(l>0&&P.length===1&&c)P.push(['x',degT(c.lat,'N','S')+', '+degT(c.lon,'E','W')])
 el.innerHTML=`${AT.back.length&&l>0?`<button type="button" class="bk" id="atBk" aria-label="${T('Back to the previous view','Grįžti į ankstesnį vaizdą')}">${ico('back')}</button>`:''}${P.map(([k,t],i)=>`${i?'<i>/</i>':''}<button type="button" data-cr="${k}"${i===P.length-1?' aria-current="true"':''}>${t}</button>`).join('')}`
 el.querySelectorAll('[data-cr]').forEach(b=>b.onclick=()=>{const k=b.dataset.cr,v=EN.view()
  if(k==='w')atWorld();else if(k==='r'){const [x,y,z]=CONT[w.cont][2];atGo({lon:x,lat:y,gz:Math.max(z,atSteps()[0]+.3)})}else if(k==='c')atBox(w.land.big,2);else if(k==='t')atGo({lon:w.city[3],lat:w.city[2],gz:Math.max(11,atSteps()[2]+.4)})})
 const bk=$('#atBk');if(bk)bk.onclick=()=>{const v=AT.back.pop();EN.go(v)}
}
function atBox(b,lvl){const f=atFree(),lat=(b[1]+b[3])/2,w=Math.max(1,(b[2]-b[0])*Math.cos(lat*RAD)),h=Math.max(1,b[3]-b[1]),s=atSteps();const gz=Math.log2(Math.min(f.w/w,f.h/h)*360/512)-.15;atGo({lon:(b[0]+b[2])/2,lat,gz:clamp(gz,s[lvl-1]+.15,s[lvl]-.1)})}

// ---------- the thin line from a chosen point to its panel ----------
function atLead(){
 const p=$a('.atLead path');if(!p)return
 const s=AT.panel===''||AT.panel==='station'?netBy(AT.s):AT.panel==='place'?AT.at:null,xy=s?.lat!=null&&AT.v!=='data'&&atRightOpen()?EN?.xy(s.lon,s.lat):null
 if(!xy){p.setAttribute('d','');return}
 const b=$('#at').getBoundingClientRect(),x2=b.width-atPads().fr+18,y2=100
 p.setAttribute('d',xy[0]>x2-30||xy[1]<y2+24?'':`M${xy[0]} ${xy[1]-21}V${y2}H${x2}`)
}
let TW=null
function atTwinOff(){if(TW){TW.dispose();TW=null}AT.twin=false;const c=$('#atTwin');if(c)c.hidden=true}

// ---------- engine 1: MapLibre, globe and flat map in one ----------
let MLB=null
async function mlLoad(){
 if(MLB)return MLB
 if(!document.getElementById('mlcss'))document.head.insertAdjacentHTML('beforeend','<link rel="stylesheet" id="mlcss" href="vendor/maplibre/maplibre-gl.css">')
 const m=await import('./vendor/maplibre/maplibre-gl.js');m.setWorkerUrl(new URL('vendor/maplibre/maplibre-gl-worker.js',document.baseURI).href);m.addProtocol('recs',async p=>({data:await recTile(p.url)}));m.addProtocol('fld',async p=>({data:await createImageBitmap(fTile(p.url))}));return MLB=m
}
const FC=f=>({type:'FeatureCollection',features:f})
const boxF=(x,y,w,h,p)=>({type:'Feature',properties:p||{},geometry:{type:'Polygon',coordinates:[[[x-w,y-h],[x+w,y-h],[x+w,y+h],[x-w,y+h],[x-w,y-h]]]}})
const gratF=(()=>{let g=null;return()=>g??=FC([...Array.from({length:12},(_,i)=>({type:'Feature',properties:{},geometry:{type:'LineString',coordinates:Array.from({length:57},(_,j)=>[i*30-180,-84+j*3])}})),...[-60,-30,0,30,60].map(y=>({type:'Feature',properties:{},geometry:{type:'LineString',coordinates:Array.from({length:121},(_,j)=>[-180+j*3,y])}}))])})()
// Night in soft steps, from sunset to the sun 15 degrees below the horizon. Only hours have a night: days, months and the coverage have none.
const nightHour=()=>{const k=LAYS[AT.lay]?.k,c=AT.c;if(k==='cov'||k==='gap'||k==='way'||k==='gbif'||fSides().length)return null;if(k==='rad')return AT.rs==='s'?null:Math.floor(Date.UTC(2026,9,1,17+(AT.rh??4))/HOUR);return atHour()}
function nightF(h){
 if(h==null)return FC([])
 const s=sunAt(h),out=[],d=s.dec*RAD,la0=-s.dec*RAD,lo0=s.lon+180
 for(const a of ASET.plain||AT.slow>1?[-3]:[0,-3,-6,-9,-12,-15]){
  if(-Math.abs(s.dec)<a||a===0){ // the dark cap covers a pole: one latitude for every meridian
   const A=Math.sin(a*RAD),pole=s.dec>0?-89.9:89.9,ring=[]
   for(let x=-180;x<=180;x+=2){const p=Math.sin(d),q=Math.cos(d)*Math.cos((x-s.lon)*RAD),k=A/Math.hypot(p,q),psi=Math.atan2(q,p);let la
    if(Math.abs(k)>=1)la=k>0?-pole:pole
    else{la=((pole<0?Math.asin(k)-psi:Math.PI-Math.asin(k)-psi)/RAD+540)%360-180;if(la>180)la-=360}
    ring.push([x,clamp(la,-89.9,89.9)])}
   out.push({type:'Feature',properties:{},geometry:{type:'Polygon',coordinates:[[...ring,[180,pole],[-180,pole],ring[0]]]}})
  }else{ // a closed circle around the point opposite to the sun
   const r=(90+a)*RAD,ring=[];for(let b=0;b<=360;b+=4){const B=b*RAD,la=Math.asin(Math.sin(la0)*Math.cos(r)+Math.cos(la0)*Math.sin(r)*Math.cos(B)),lo=lo0+Math.atan2(Math.sin(B)*Math.sin(r)*Math.cos(la0),Math.cos(r)-Math.sin(la0)*Math.sin(la))/RAD;ring.push([lo,la/RAD])}
   out.push({type:'Feature',properties:{},geometry:{type:'Polygon',coordinates:[ring]}})
  }
 }
 return FC(out)
}
// The street map is loaded only when it is wanted: not in the simple picture, and with "save data" only for the city layers.
const atTiles=()=>!ASET.plain&&!AT.noTiles&&(!ASET.low||LAYS[AT.lay]?.k==='base')
// From the whole globe to the map: names appear when the view is clearly closer than the whole globe, on every screen at the same moment.
const mixC=(a,b,t)=>{const x=parseCol(a),y=parseCol(b);return `rgb(${x.map((v,i)=>Math.round(v+(y[i]-v)*t)).join()})`}
const lookOf=gz=>AT.v==='2d'&&gz>2?{t:1,u:clamp((gz-2.4)/.3,0,1)}:{t:1,u:clamp((gz-fitGZ()-.3)/.25,0,1)}
function lookSet(k){
 const c=n=>css('--'+n),v=atTiles(),f=a=>['interpolate',['linear'],['zoom'],...a],t=k.t,end=t>=1,wat=AT.lay==='water'||AT.lay2==='water'?c('air'):c('water'),quiet=AT.lay&&LAYS[AT.lay].k!=='base',cov=LAYS[AT.lay]?.k==='cov'
 return [['bg','background-color',end?v?f([3,c(GEO?'water':'ground'),3.6,c('ground')]):c('water'):mixC(c('sea'),c(v&&!GEO?'ground':'water'),t)],
  ['lands','fill-opacity',t],['landsL','line-opacity',end&&v?f([3,1,3.4,0]):t],['lname','text-opacity',fSides().length?0:cov?f([4,0,4.5,k.u]):k.u],
  ['hill','hillshade-exaggeration',f([1.6,.14,3.4,.3,7,.34,11,.34,14,.3])],['water','fill-opacity',t],['water','fill-color',wat],['bord','line-opacity',end?f([3,0,3.3,1]):0]]
}
function atStyle(){
 const c=n=>css('--'+n),dark=document.documentElement.dataset.theme==='dark',S='map',quiet=AT.lay&&LAYS[AT.lay].k!=='base',on=k=>AT.lay===k||AT.lay2===k
 const v=atTiles(),f=a=>['interpolate',['linear'],['zoom'],...a],lab=['coalesce',['get','name:'+LANG.now],['get','name:latin'],['get','name']]
 const fld=fSides(),sky=fld.length===1&&fld[0].k==='glow',tx=sky?'#dfe9e2':c('soft'),th=sky?'#10171c':c('ground'),bo=sky?'#5f746c':fld.length?c('soft'):c('bord')
 const LK=lookSet(AT.lk??=lookOf((EN?.view?.()||AT.cam||{gz:fitGZ()}).gz)),lk=(l,p)=>LK.find(x=>x[0]===l&&x[1]===p)[2]
 const src=(l,id,type,extra)=>({id,type,source:S,'source-layer':l,...extra}),park=on('parks')?c('waves'):c('park'),wat=on('water')?c('air'):c('water')
 const road=(id,cls,z,w)=>src('transportation',id,'line',{minzoom:z,filter:['match',['get','class'],cls,true,false],layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':on('roads')?c('ink'):c('road'),'line-width':f(w),'line-opacity':on('roads')?.75:1}})
 const edge=(id,cls,z,w)=>src('transportation',id,'line',{minzoom:z,filter:['match',['get','class'],cls,true,false],layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':c('edge'),'line-width':f(w),'line-opacity':on('roads')?0:1}})
 return {version:8,projection:{type:AT.v==='2d'?'mercator':'globe'},transition:{duration:0},
 sources:{grat:{type:'geojson',data:gratF()},night:{type:'geojson',data:nightF(nightHour()),tolerance:.1},
  ...(GEO?{lands:{type:'geojson',data:GEO.raw,tolerance:.2},lname:{type:'geojson',data:landNamesF()}}:{}),...(v?{map:{type:'vector',url:'https://tiles.openfreemap.org/planet'}}:{}),
  ...(ASET.plain||ASET.low?{}:{dem:{type:'raster-dem',tiles:[DEMURL],tileSize:256,maxzoom:13,encoding:'terrarium'}}),city:{type:'geojson',data:FC([]),tolerance:.3},cells:{type:'geojson',data:FC([]),tolerance:0},aim:{type:'geojson',data:FC([]),tolerance:.2},marks:{type:'geojson',data:FC([])},area:{type:'geojson',data:FC([])}},
 layers:[
  {id:'bg',type:'background',paint:{'background-color':lk('bg','background-color')}},
  ...(GEO?[{id:'lands',type:'fill',source:'lands',maxzoom:v?4:24,paint:{'fill-color':c('ground'),'fill-opacity':lk('lands','fill-opacity')}}]:[]),
  ...(v?[
  src('landcover','grass','fill',{minzoom:5,paint:{'fill-color':on('parks')?['match',['get','class'],['grass','wood'],park,c('farm')]:['match',['get','class'],'grass',c('park'),'wood',c('wood'),'farmland',c('farm'),'wetland',c('wet'),'sand',c('sand'),'ice',c('ice'),c('ground')],'fill-antialias':false,'fill-opacity':f([5,0,6.5,.85])}}),
  src('landuse','town','fill',{minzoom:5,filter:['match',['get','class'],['residential','suburb','quarter','neighbourhood','commercial','industrial','retail','railway'],true,false],paint:{'fill-color':['match',['get','class'],['commercial','industrial','retail','railway'],c('work'),c('town')],'fill-antialias':false,'fill-opacity':f([5,0,6.5,1])}}),
  src('park','park','fill',{minzoom:9,filter:['!=',['get','class'],'national_park'],paint:{'fill-color':park,'fill-opacity':on('parks')?.5:.55}}),
  ]:[]),
  ...(ASET.plain||ASET.low?[]:[{id:'hill',type:'hillshade',source:'dem',paint:{'hillshade-exaggeration':lk('hill','hillshade-exaggeration'),'hillshade-shadow-color':c('hill'),'hillshade-highlight-color':dark?'#7d9a90':'#ffffff','hillshade-accent-color':c('hill'),'hillshade-illumination-anchor':'map'}}]),
  ...(v?[
  src('water','water','fill',{minzoom:2,paint:{'fill-color':wat,'fill-opacity':lk('water','fill-opacity')}}),
  src('waterway','river','line',{minzoom:8,paint:{'line-color':wat,'line-width':f([8,.6,14,3])}}),
  src('building','house','fill',{minzoom:13,maxzoom:14,paint:{'fill-color':on('built')?c('ink'):c('built'),'fill-opacity':on('built')?.75:f([13,0,14,.9])}}),
  edge('e3',['minor','service'],13,[13,1.8,16,7]),edge('e2',['secondary','tertiary'],11,[11,1.6,16,11]),edge('e1',['motorway','trunk','primary'],6,[6,.7,10,2.4,16,15]),road('r3',['minor','service','track'],12.4,[12,.5,16,5]),road('r2',['secondary','tertiary'],9.5,[9,.5,16,9]),road('r1',['motorway','trunk','primary'],9,[9,.6,10,1.3,16,13])
  ]:[]),
  // the sea above a surface is a little paler, so that the coast can be read through the colours
  ...(v?[src('water','seaV','fill',{minzoom:2,paint:{'fill-color':c('water'),'fill-antialias':false,'fill-opacity':fld.some(s=>!s.ras)?.34:0}})]:[{id:'seaV',type:'background',paint:{'background-opacity':0}}]),
  ...(GEO?[{id:'landsL',type:'line',source:'lands',maxzoom:v?3.5:24,paint:{'line-color':bo,'line-width':.8,'line-opacity':lk('landsL','line-opacity')}}]:[]),
  {id:'grat',type:'line',source:'grat',maxzoom:8,paint:{'line-color':c('grid'),'line-width':1,'line-opacity':f([5,1,8,0])}},
  ...(v?[src('boundary','bord','line',{minzoom:3,filter:['all',['<=',['coalesce',['get','admin_level'],99],2],['!=',['get','maritime'],1],['!=',['get','disputed'],1]],paint:{'line-color':bo,'line-width':f([3,.7,8,1.4]),'line-opacity':lk('bord','line-opacity')}}),
   src('boundary','bord2','line',{minzoom:5.5,filter:['all',['any',['all',['>',['coalesce',['get','admin_level'],0],2],['<=',['coalesce',['get','admin_level'],99],4]],['==',['get','disputed'],1]],['!=',['get','maritime'],1]],paint:{'line-color':bo,'line-width':.7,'line-dasharray':[3,3]}}),
   src('boundary','bord3','line',{minzoom:9.5,maxzoom:13.5,filter:['all',['>',['coalesce',['get','admin_level'],0],4],['<=',['coalesce',['get','admin_level'],99],8],['!=',['get','maritime'],1]],paint:{'line-color':bo,'line-width':1,'line-opacity':.75,'line-dasharray':[2,2.6]}})]:[]),
  ...(v?[src('building','house3','fill-extrusion',{minzoom:14,paint:{'fill-extrusion-color':on('built')?c('soft'):c('roof'),'fill-extrusion-height':f([14,0,14.6,['coalesce',['to-number',['get','render_height']],6]]),'fill-extrusion-base':f([14,0,14.6,['coalesce',['to-number',['get','render_min_height']],0]]),'fill-extrusion-opacity':.92}})]:[]),
  {id:'night',type:'fill',source:'night',paint:{'fill-color':dark?'#000':c('ink'),'fill-opacity':f([2.6,dark?.055:AT.v==='2d'?.011:.015,3.6,dark?.035:.007,9,0]),'fill-antialias':false}},
  {id:'cells',type:'fill',source:'cells',paint:{'fill-color':['get','c'],'fill-opacity':f([3.5,['get','o'],4.6,['*',['get','o'],['coalesce',['get','zf'],1]]]),'fill-antialias':true}},
  {id:'cityV',type:'fill',source:'city',filter:['has','o'],minzoom:7.5,paint:{'fill-color':c('ground'),'fill-antialias':false,'fill-opacity':f([7.6,0,8.6,.34,12,.34,13.4,0])}},{id:'cityG',type:'line',source:'city',filter:['has','l'],minzoom:7.5,layout:{'line-join':'round'},paint:{'line-color':c('ink'),'line-width':9,'line-opacity':f([7.6,0,8.6,.09,12,.09,13.4,0])}},{id:'cityL',type:'line',source:'city',filter:['has','l'],minzoom:7.5,layout:{'line-join':'round'},paint:{'line-color':c('ink'),'line-width':1.5,'line-opacity':f([7.6,0,8.6,.62,12,.62,13.4,0])}},
  {id:'aim',type:'fill',source:'aim',paint:{'fill-color':c('ink'),'fill-opacity':.085,'fill-antialias':false}},{id:'aimL',type:'line',source:'aim',filter:['==',['get','l'],1],paint:{'line-color':c('ink'),'line-width':1.4,'line-opacity':.75}},
  {id:'area',type:'fill',source:'area',paint:{'fill-color':c('ink'),'fill-opacity':.06}},{id:'areaL',type:'line',source:'area',paint:{'line-color':c('ink'),'line-width':1.6}},
  ...(v?[src('transportation_name','street','symbol',{minzoom:14,filter:['match',['get','class'],['motorway','trunk','primary','secondary','tertiary','minor'],true,false],layout:{'symbol-placement':'line','text-field':lab,'text-font':['Host'],'text-size':12},paint:{'text-color':c('soft'),'text-halo-color':c('ground'),'text-halo-width':1.4}}),
  src('place','subs','symbol',{minzoom:11.5,filter:['match',['get','class'],['suburb','quarter','neighbourhood','village'],true,false],layout:{'text-field':lab,'text-font':['Host'],'text-size':f([11,12,16,15]),'symbol-sort-key':['get','rank'],'text-padding':14,'text-max-width':8},paint:{'text-color':tx,'text-halo-color':th,'text-halo-width':1.6}}),
  src('place','towns','symbol',{minzoom:3.9,maxzoom:14,filter:['match',['get','class'],['city','town'],true,false],layout:{'text-field':lab,'text-font':['Host'],'text-size':f([5,12,12,16]),'symbol-sort-key':['get','rank'],'text-padding':12,'text-max-width':8,'text-variable-anchor':['top','bottom','left','right'],'text-radial-offset':.6},paint:{'text-color':tx,'text-halo-color':th,'text-halo-width':1.6,'text-opacity':fld.some(s=>!s.ras)?f([8.6,0,9.2,1]):1}}),
]:[]),
  ...(GEO?[{id:'lname',type:'symbol',source:'lname',maxzoom:6.2,filter:['<=',['get','m'],['+',['zoom'],.7]],layout:{'text-field':['get','t'],'text-font':['Host'],'text-size':f([2.5,13,6,15]),'symbol-sort-key':['get','k'],'text-padding':10,'text-max-width':8},paint:{'text-color':tx,'text-halo-color':th,'text-halo-width':1.6,'text-opacity':lk('lname','text-opacity')}}]:[]),
  {id:'arrows',type:'symbol',source:'marks',filter:['has','a'],layout:{'icon-image':['get','i'],'icon-size':['get','z'],'icon-rotate':['get','r'],'icon-rotation-alignment':'map','icon-pitch-alignment':'viewport','icon-allow-overlap':true,'icon-ignore-placement':true,'symbol-sort-key':['get','k']},paint:{'icon-opacity':['get','o']}},
  {id:'marks',type:'symbol',source:'marks',filter:['!',['has','a']],layout:{'icon-image':['get','i'],'icon-size':['get','z'],'icon-rotation-alignment':'viewport','icon-pitch-alignment':'viewport','icon-allow-overlap':true,'icon-ignore-placement':true,'symbol-sort-key':['get','k']},paint:{'icon-opacity':['get','o']}},
  {id:'names',type:'symbol',source:'marks',filter:['has','t'],layout:{'text-field':['get','t'],'text-font':['Host'],'text-size':14,'text-variable-anchor':['left','right','top','bottom'],'text-radial-offset':['get','d'],'text-justify':'auto','text-optional':true,'symbol-sort-key':['-',0,['get','k']],'text-padding':4},paint:{'text-color':c('ink'),'text-halo-color':c('sea'),'text-halo-width':1.8}},
  {id:'vals',type:'symbol',source:'marks',filter:['has','v'],layout:{'text-field':['format',['get','v'],{'font-scale':1.34},'\n',{},['get','m'],{'font-scale':.92}],'text-font':['Host'],'text-size':13,'text-line-height':1.12,'text-anchor':'bottom','text-offset':[0,-.35],'text-allow-overlap':true,'text-max-width':9},paint:{'text-color':c('ink'),'text-halo-color':c('ground'),'text-halo-width':1.7}}
 ]}
}
// Marks are drawn as flat images, one for each shape and colour.
function markImage(id){
 const [shape,col]=id.split('|'),n=48,cv=document.createElement('canvas');cv.width=cv.height=n;const g=cv.getContext('2d'),c=css('--'+col)||col
 const disc=(r,f)=>{g.beginPath();g.arc(n/2,n/2,r,0,7);f?g.fill():g.stroke()}
 if(shape==='sq'){g.fillStyle=css('--sea');disc(n/2,1);g.fillStyle=c;disc(n/2-3,1)}
 if(shape==='dot'){g.fillStyle=c;disc(n/2-1,1)}
 if(shape==='ring'){g.strokeStyle=c;g.lineWidth=5;disc(n/2-4)}
 if(shape==='dash'){g.strokeStyle=c;g.lineWidth=5;g.setLineDash([9,7]);disc(n/2-4)}
 if(shape==='pick'){g.strokeStyle=c;g.lineWidth=4;const a=14;for(const [x,y,u,v] of [[2,2,1,1],[n-2,2,-1,1],[2,n-2,1,-1],[n-2,n-2,-1,-1]]){g.beginPath();g.moveTo(x+u*a,y);g.lineTo(x,y);g.lineTo(x,y+v*a);g.stroke()}}
 if(shape==='arr'){g.fillStyle=c;g.beginPath();g.moveTo(n/2,1);g.lineTo(n/2+9,17);g.lineTo(n/2+2.6,17);g.lineTo(n/2+2.6,n-2);g.lineTo(n/2-2.6,n-2);g.lineTo(n/2-2.6,17);g.lineTo(n/2-9,17);g.closePath();g.fill()}
 return g.getImageData(0,0,n,n)
}
async function glEngine(){
 AT.noTiles=false
 const [M]=await Promise.all([mlLoad(),loadGeo()]),box=$('#atMap')
 const spot=LAYS[AT.lay]?.spot,start=AT.cam||(spot&&!AT.s?spotCam(LAYS[AT.lay]):{...HOMEV,gz:fitGZ()})
 const m=new M.Map({container:box,style:atStyle(),center:[start.lon,start.lat],zoom:Math.max(0,zOf(start.gz,start.lat)),minZoom:-1,maxZoom:17.5,attributionControl:false,dragRotate:false,pitchWithRotate:false,touchPitch:false,maxPitch:60,pitch:start.pitch??0,scrollZoom:false,doubleClickZoom:false,fadeDuration:atCalm()?0:200,reduceMotion:atCalm(),canvasContextAttributes:{antialias:!ASET.low,preserveDrawingBuffer:false},pixelRatio:ASET.low||ASET.plain?1:Math.min(2,devicePixelRatio||1,Math.max(1,Math.sqrt(5e6/(box.clientWidth*box.clientHeight||1)))),localIdeographFontFamily:'Host, sans-serif'})
 m.touchZoomRotate.disableRotation?.();m.keyboard.disableRotation?.()
 m.getCanvas().setAttribute('aria-label',T('Globe. Arrow keys turn it, plus and minus zoom.','Gaublys. Rodyklės jį suka, pliusas ir minusas keičia mastelį.'))
 m.setMissingStyleImageResolver(id=>{if(/^(sq|dot|ring|dash|pick|arr)\|/.test(id)&&!m.hasImage(id))m.addImage(id,markImage(id),{pixelRatio:2})})
 let early=null,lost=e=>{early??=e};m.on('error',e=>{if(e.sourceId==='map')lost(e)})
 await new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error('map start')),20000);m.once('style.load',()=>{clearTimeout(t);ok()});m.once('error',e=>{if(!m.isStyleLoaded()&&/webgl/i.test(e.error?.message||'')){clearTimeout(t);no(e.error)}})})
 // The matrices of every frame, so that the canvas above the map can place things in the same view.
 let mx=null;const air={id:'air',type:'custom',renderingMode:'3d',render(gl,o){const d=o.defaultProjectionData;mx={g:d.mainMatrix,f:d.fallbackMatrix,t:d.projectionTransition,p:d.clippingPlane}}},addAir=()=>{if(!m.getLayer('air'))m.addLayer(air)}
 const tf=(M,x,y,z)=>{const w=M[3]*x+M[7]*y+M[11]*z+M[15];return w<=0?null:[((M[0]*x+M[4]*y+M[8]*z+M[12])/w*.5+.5)*box.clientWidth,(.5-(M[1]*x+M[5]*y+M[9]*z+M[13])/w*.5)*box.clientHeight]}
 const lift=(lon,lat,u=0)=>{
  if(!mx)return null;const t=mx.t??0,gz=AT.fly||m.isMoving()?api.view().gz:AT.gz;let a=null,b=null,on=true
  if(t>0){const c=Math.cos(lat*RAD),x=c*Math.sin(lon*RAD),y=Math.sin(lat*RAD),z=c*Math.cos(lon*RAD),k=1+u*2*Math.PI/(512*2**gz);on=x*mx.p[0]+y*mx.p[1]+z*mx.p[2]+mx.p[3]>0;a=tf(mx.g,x*k,y*k,z*k);if(!on&&!u||!a)return null}
  if(t<1){const cl=m.getCenter().lng,lo=cl+(((lon-cl+540)%360+360)%360-180),X=(lo+180)/360,Y=(1-Math.log(Math.tan(Math.PI/4+lat*RAD/2))/Math.PI)/2;b=tf(mx.f,X,Y,u/(512*2**zOf(gz,lat)));if(!b)return a?[...a,on]:null}
  return a&&b?[b[0]+(a[0]-b[0])*t,b[1]+(a[1]-b[1])*t,on]:a?[...a,on]:[...b,true]}
 // Two surfaces share the map: each one is drawn only on its own side of the line.
 let cutX=null;const cutL=(id,f)=>({id,type:'custom',renderingMode:'2d',render(gl){if(cutX==null||!f){gl.disable(gl.SCISSOR_TEST);return}const W=gl.drawingBufferWidth,H=gl.drawingBufferHeight,x=Math.round(cutX*W/(box.clientWidth||1));gl.enable(gl.SCISSOR_TEST);f==='l'?gl.scissor(0,0,x,H):gl.scissor(x,0,W-x,H)}})
 addAir();m.on('render',()=>{if(EN===api)airDraw()})
 let queued=0;const look=()=>{const n=lookOf(api.view().gz),o=AT.lk;if(o&&(Math.abs(n.t-o.t)>.015||Math.abs(n.u-o.u)>.03||(n.t!==o.t||n.u!==o.u)&&[0,1].some(e=>n.t===e||n.u===e))){const was=new Map(lookSet(o).map(x=>[x[0]+x[1],JSON.stringify(x[2])]));AT.lk=n;for(const [l,p,v] of lookSet(n))if(was.get(l+p)!==JSON.stringify(v)&&m.getLayer(l))m.setPaintProperty(l,p,v)}}
 const move=()=>{if(!queued){queued=1;requestAnimationFrame(()=>{queued=0;if(EN===api&&$('#at')){look();atMove()}})}}
 const rest=()=>{clearTimeout(atMoveT);atMoveT=setTimeout(()=>{if(EN===api){look();atMoved()}},120)};m.on('move',move);m.on('moveend',rest);m.on('mousedown',camStop);m.on('touchstart',camStop);m.on('dragstart',()=>{atDid('move');atTip();atAimOff()})
 const hit=pt=>{const up=airHit(pt.x,pt.y);if(up)return up;const r=9,q=m.queryRenderedFeatures([[pt.x-r,pt.y-r],[pt.x+r,pt.y+r]],{layers:['marks','arrows','names','cells'].filter(l=>m.getLayer(l))});const f=q.filter(f=>f.properties.id).sort((a,b)=>dist(a,pt)-dist(b,pt))[0]||q.find(f=>f.properties.q!=null);return f?.properties}
 const dist=(f,pt)=>{const g=f.geometry;if(g.type!=='Point')return 99;const p=m.project(g.coordinates);return Math.hypot(p.x-pt.x,p.y-pt.y)}
 let hv=0;m.on('mousemove',e=>{if(AT.area?.drag)return;if(hv)return;hv=requestAnimationFrame(()=>{hv=0;if(EN!==api)return;const p=hit(e.point);m.getCanvas().style.cursor=AT.area?.pick?'crosshair':p?.id||p?.q!=null?'pointer':'';if(p)atAimOff();atTip(p||{h:m.isMoving()&&!AT.fly?'':atOn(at_(e.point.x,e.point.y),e.point.x)},e.point)})})
 // A slow graphics card gets fewer pixels first, then a simpler night. Measured only while the visitor moves the globe.
 let dt=[],lt=0;m.on('render',()=>{const n=performance.now();if(!m.isMoving()&&!AT.fly||n-lt>900){lt=n;return}dt.push(n-lt);lt=n;if(dt.length<30)return;const md=dt.sort((a,b)=>a-b)[15];dt=[];if(md>42&&!AT.slow){AT.slow=1;m.setPixelRatio(1)}else if(md>42&&AT.slow===1){AT.slow=2;api.night(nightHour())}})
 m.on('mouseout',()=>{atTip();if(!AT.fly)atAimOff()});m.on('click',e=>{const p=AT.area?.pick?null:hit(e.point);atPick(p,e.lngLat.wrap())})
 let pads={left:0,right:0,top:0,bottom:0}
 const api={map:m,lite:false,cutL,
  view(){const c=m.getCenter().wrap();return {lon:c.lng,lat:c.lat,gz:gzOf(m.getZoom(),c.lat),pitch:m.getPitch()}},
  jump(c){m.jumpTo({center:[c.lon,c.lat],zoom:zOf(c.gz,c.lat),pitch:c.pitch||0,padding:pads})},rest,at:(x,y)=>at_(x,y),lift,get flat(){return AT.v==='2d'?1:0},
  xy(lon,lat){const c=m.getCenter();if(AT.v!=='2d'&&AT.gz<11&&obsHaversine(c.lat,c.lng,lat,lon)>9000)return null;const q=lift(lon,lat);if(q)return [q[0],q[1]];if(mx&&AT.v!=='2d')return null;const p=m.project([lon,lat]);return isFinite(p.x)?[p.x,p.y]:null},
  bounds(){return camBounds(api.view())},
  pads(f,first){
   const n={left:f.left,right:f.right+(AT.twin?f.w:0),top:f.top,bottom:f.bottom},same=Object.keys(n).every(k=>n[k]===pads[k]);if(same&&!first)return
   const v=api.view(),was=api.fit,now=fitGZ(),glob=AT.v!=='2d'&&(was==null||Math.abs(v.gz-was)<.35);pads=n;api.fit=now
   if(first){const w=AT.v==='2d'&&!AT.cam?worldFlat():null;api.jump(w||{...v,gz:glob&&!AT.cam&&!(LAYS[AT.lay]?.spot&&!AT.s)?now:v.gz});rest();return}
   if(CAM.p)return
   camStop();m.easeTo({center:[v.lon,v.lat],zoom:glob?zOf(now,v.lat):m.getZoom(),pitch:v.pitch,padding:n,duration:atCalm()?0:650,easing:t=>1-(1-t)**4})
  },
  go:camGo,
  mode(){
   const to=AT.v==='2d'?1:0,v=api.view();morph(to)
   if(to){if(AT.lvl===0)camGo({world:1,lat:24,lon:10});else camGo({...v,pitch:0})}else camGo(AT.lvl===0||v.gz<fitGZ()+.4?{lon:v.lon,lat:clamp(v.lat,-40,45),gz:fitGZ()}:{...v,pitch:tiltOf(AT.lvl)});atMove()},
  look,paint(){api.tiles=atTiles();AT.lk=lookOf(api.view().gz);const st=atStyle();for(const k of ['marks','cells','area','aim','city'])st.sources[k].data=api.last?.[k]||FC([]);extraLayers(st);m.setStyle(st,{diff:true});try{addAir()}catch(e){}},
  data(k,f){(api.last??={})[k]=f;m.getSource(k)?.setData(f)},
  night(h){m.getSource('night')?.setData(nightF(h))},aim(){},cut(x){cutX=x;m.triggerRepaint()},
  images(){m.listImages().filter(i=>i.includes('|')).forEach(i=>m.removeImage(i))},
  size(){m.resize()},kill(){ro.disconnect();m.remove()}
 }
 // A lost connection must not cost the street map for the whole visit: single tiles are asked for again, and after a longer silence the whole source.
 let bad=[],wait=5000,again=0
 const back=()=>{wait=Math.min(wait*2,80000);setTimeout(()=>{if(EN!==api)return;fetch(OFM,{cache:'no-store'}).then(r=>{if(!r.ok)throw 0;AT.noTiles=false;bad=[];api.paint()}).catch(back)},wait)}
 lost=e=>{
  if(AT.noTiles)return;const n=performance.now()
  if(e.tile){bad=bad.filter(t=>n-t<20000);bad.push(n);if(bad.length<12){clearTimeout(again);again=setTimeout(()=>{if(EN===api&&!AT.noTiles&&m.getSource('map'))m.refreshTiles('map')},4000);return}}
  AT.noTiles=true;setTimeout(()=>{if(EN===api)api.paint()},50);back()
 }
 if(early)lost(early)
 api.tiles=atTiles()
 let mt=AT.v==='2d'?1:0,mr=0
 const morph=to=>{cancelAnimationFrame(mr);const set=()=>{try{m.setProjection({type:mt<=0?'globe':mt>=1?'mercator':['vertical-perspective','mercator',mt*mt*(3-2*mt)]})}catch(e){mt=to;m.setProjection({type:to?'mercator':'globe'})}};if(atCalm()){mt=to;set();return}
  let l=performance.now();const step=n=>{const d=(n-l)/620;l=n;mt=to?Math.min(1,mt+d):Math.max(0,mt-d);set();if(mt!==to)mr=requestAnimationFrame(step)};mr=requestAnimationFrame(step)}
 // Where on the Earth a point of the screen is. Outside the globe: nowhere.
 const at_=(x,y)=>{const l=m.unproject([x,y]),p=m.project(l);return isFinite(l.lng)&&Math.hypot(p.x-x,p.y-y)<6&&Math.abs(l.lat)<85?{lon:l.wrap().lng,lat:l.lat}:null}
 const ro=new ResizeObserver(()=>{if(EN===api){m.resize();atSize();atPlace()}});ro.observe(box)
 window.atMap=m
 return api
}
const atCalm=()=>calm()||ASET.still

new MutationObserver(()=>{if(AT.on&&EN){airPaint();EN.images();EN.paint();atDraw()}}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})
const atPlace=()=>{atLead();if(AT.twin)atTwin()}

// ---------- a few words beside the pointer ----------
function atTip(p,pt){
 const el=$('#atTip');if(!el)return
 const t=p?.h||''
 if(!t||!pt){el.hidden=true;return}
 el.hidden=false;if(el.innerHTML!==t)el.innerHTML=t;const W=$('#at').clientWidth-Math.max(12,atRightOpen()?380:12),w=el.offsetWidth,left=pt.x+16+w>W;el.style.transform=`translate(${left?pt.x-w-16:pt.x+16}px,${Math.max(4,pt.y-el.offsetHeight-10)}px)`
}

// ---------- time ----------
const atHour=()=>AT.h??Math.floor(Date.now()/HOUR)
const atNow=()=>hourNow()
// Every layer has its own kind of time. One dial shows them all: hours, months, days or the frames of a radar.
function atClock(){
 const L=LAYS[AT.lay],s=netBy(AT.s)
 if(L?.k==='way')return wayClock()
 if(L?.t==='radar'&&AT.rs==='s')return nightClock()
 if(L?.t==='month')return {k:'month',name:i=>monthName(i),jump:6,n:12,i:AT.mon??-1,set:i=>{AT.mon=i},reset:()=>{AT.mon=null},is:AT.mon==null,big:AT.mon==null?T('All months','Visi mėnesiai'):monthName(AT.mon),sub:AT.sp?.n?T(`${fmtInt(AT.sp.n[AT.mon]??AT.sp.n.reduce((a,b)=>a+b,0))} records`,`Įrašų: ${fmtInt(AT.sp.n[AT.mon]??AT.sp.n.reduce((a,b)=>a+b,0))}`):T('All years together','Visi metai kartu'),tick:i=>monthName(i,1),every:1,vals:AT.sp?.n?.map(v=>v/Math.max(1,...AT.sp.n)),spans:[['y',T('Year','Metai')]],span:'y',ms:900,rl:T('All months','Visi mėnesiai')}
 if(L?.t==='radar')return {k:'radar',name:i=>pad2((17+i)%24)+':00 UTC',jump:5,pick:radSpan,n:13,i:AT.rh,set:i=>{AT.rh=i},reset:()=>{AT.rh=4},is:false,big:pad2((17+AT.rh)%24)+':00 UTC',sub:T('Night of 1 to 2 October 2026','2026 m. spalio 1–2 d. naktis'),tick:i=>pad2((17+i)%24)+':00',every:2,vals:radTotals(),spans:[['n',T('One night','Viena naktis')],['s',T('59 nights','59 naktys')]],span:'n',ms:700,hist:1}
 if(L?.t==='rain'&&RAINF?.length)return {k:'rain',n:RAINF.length,i:AT.rf??RAINF.length-1,set:i=>{AT.rf=i},reset:()=>{AT.rf=null},is:AT.rf==null,big:new Date(RAINF[AT.rf??RAINF.length-1].time*1000).toISOString().slice(11,16)+' UTC',sub:T('Every ten minutes','Kas dešimt minučių'),tick:i=>new Date(RAINF[i].time*1000).toISOString().slice(11,16),every:3,spans:[['2',T('Two hours','Dvi valandos')]],span:'2',ms:450}
 if(L?.t==='day')return {k:'day',n:14,i:14-AT.dd,set:i=>{AT.dd=14-i},reset:()=>{AT.dd=1},is:AT.dd===1,big:dayTxt(new Date(Date.now()-AT.dd*864e5)),sub:T('One picture a day','Viena nuotrauka per dieną'),tick:i=>dayTxt(new Date(Date.now()-(14-i)*864e5)),every:3,spans:[['14',T('14 days','14 dienų')]],span:'14',ms:1200}
 // hours
 const real=s?.real,long=s&&(real?[24,168,336]:[24,168,720]),sp=s?[...long]:atMode()==='demo'&&L?.k==='net'?[24,168]:[24];if(!sp.includes(AT.span))AT.span=24
 const n=AT.span>336?AT.span/6:AT.span,st=AT.span>336?6:1,to=atNow(),from=to-AT.span+1,h=AT.h??to,i=clamp(Math.floor((h-from)/st),0,n-1)
 const zone=!AT.utc&&(s||AT.panel==='place'&&AT.at?.tz)?(s||AT.at):null,clock=x=>zone?localClock(zone,x):pad2(((x%24)+24)%24)+':00',date=(x,wd)=>dayTxt(zone?localDate(zone,x):new Date(x*HOUR),wd)
 const nm=x=>({24:T('24 hours','24 val.'),168:T('7 days','7 dienos'),336:T('14 days','14 dienų'),720:T('30 days','30 dienų')})[x]
 return {k:'hour',name:j=>`${clock(from+Math.round(j)*st)}${zone?'':' UTC'}, ${date(from+Math.round(j)*st)}`,jump:12,n,i,st,from,to,h,set:j=>{AT.h=j>=n-1?null:from+j*st},reset:()=>{AT.h=null},is:AT.h==null,big:clock(h)+(zone?'':' UTC'),sub:`${date(h,1)}${s?', '+dayWords(s,h).toLowerCase():''}`,tick:j=>n<=24?clock(from+j):date(from+j*st),every:n<=24?3:Math.round(24/st)*(AT.span>168?AT.span>336?5:2:1),vals:hourVals(from,n,st),what:hourWhat(),g:AT.s?SIG[LAYS[AT.lay]?.k==='net'?laySig(AT.lay,!!s?.real):'birds']?.g||'life':'',place:s||(AT.panel==='place'?AT.at:null),spans:sp.map(x=>[x,nm(x)]),span:AT.span,ms:n<=24?650:n<=168?130:70,zone,rl:T('Latest hour','Naujausia valanda')}
}
// Short dates that read well in both languages.
const LTM=['saus.','vas.','kovo','bal.','geg.','birž.','liep.','rugp.','rugs.','spal.','lapkr.','gruod.'],LTW=['sk','pr','an','tr','kt','pn','št']
const dayTxt=(d,wd)=>LANG.now==='lt'?`${wd?LTW[d.getUTCDay()]+', ':''}${LTM[d.getUTCMonth()]} ${d.getUTCDate()}`:d.toLocaleDateString('en-GB',{...(wd?{weekday:'short'}:{}),day:'numeric',month:'short',timeZone:'UTC'})
const monthName=(i,short)=>{const t=LANG.now==='lt'&&short?LTM[i]:new Date(Date.UTC(2026,i,15)).toLocaleDateString(LANG.now==='lt'?'lt-LT':'en-GB',{month:short?'short':'long',timeZone:'UTC'});return t[0].toUpperCase()+t.slice(1)}
const fmtInt=n=>(+n).toLocaleString(LANG.now==='lt'?'lt-LT':'en-US')
function atTime(){
 const el=$('#atB');if(!el)return
 el.hidden=AT.v==='data'||AT.panel==='listen';if(el.hidden){if(AT.panel==='listen'&&AT.v!=='data')atDial();else if(AT.v==='data')$('#atW')?.remove();return}
 $('#atW')?.remove()
 const c=atClock();AT.c=c
 const W=c.n,ticks=[...(c.ticks||[])];if(!c.ticks)for(let i=0;i<W;i+=c.every)ticks.push([i,c.tick(i)])
 if(AT.pin!=null&&!(LAYS[AT.lay]?.k==='gbif'&&AT.sp&&!AT.sp.n&&!AT.sp.none)&&(!canPin()||pinI(c)<0||pinI(c)>=W))AT.pin=null
 const pn=pinI(c),pct=i=>(i+.5)/W*100
 // Night, twilight and day of the chosen place lie under the dial.
 let sky='';if(c.k==='hour'&&c.place){const p=[];for(let j=0;j<W;j++){const e=sunHeight(c.place,c.from+j*c.st),k=c.st>1?'transparent':e<-12?'var(--sky3)':e<-6?'var(--sky2)':e<0?'var(--sky1)':'transparent';p.push(`${k} ${j/W*100}% ${(j+1)/W*100}%`)}sky=`linear-gradient(90deg,${p.join(',')})`}
 const bars=c.vals?(()=>{let d='';c.vals.forEach((q,j)=>{if(q==null)return;const t=Math.max(4,Math.round(q*12)/12*100);d+=`M${(j*1000/W).toFixed(2)} ${(100-t)/2}h${(1000/W+.5).toFixed(2)}v${t}h-${(1000/W+.5).toFixed(2)}z`});return `<svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg>`})():''
 const g=LAYS[AT.lay]?.g||'';el.dataset.k=c.k
 el.innerHTML=`<div class="tl"><button type="button" class="tp" id="tP" aria-label="${AT.play?T('Pause','Sustabdyti'):T('Play','Paleisti')}" aria-pressed="${!!AT.play}">${AT.play?PAUSE:PLAY}</button><button type="button" class="ts" data-st="-1" aria-label="${T('One step back','Žingsnis atgal')}">${ico('left')}</button><button type="button" class="ts" data-st="1" aria-label="${T('One step forward','Žingsnis pirmyn')}">${ico('right')}</button>${c.what?`<span class="tw">${c.what}</span>`:''}</div>
 <div class="td g-${c.g||g}" style="--n:${W};--at:${((c.i<0?0:c.i)+.5)/W*100}%"><div class="sky" style="background:${sky}"></div>${bars}<div class="rl">${ticks.map(([i,t])=>`<i style="left:${(i+.5)/W*100}%"><span>${t}</span></i>`).join('')}</div>${c.brk?`<div class="bk2" style="left:${c.brk/W*100}%"></div>`:''}<div class="nd"${c.i<0?' hidden':''}></div><input type="range" id="tR" min="0" max="${W-1}" value="${Math.max(0,c.i)}" aria-label="${T('Time','Laikas')}" aria-valuetext="${c.big}, ${c.sub}">${pn==null?'':`<div class="pn" id="tPn" role="slider" tabindex="0" aria-label="${T('Second date','Antra data')}" aria-valuemin="0" aria-valuemax="${W-1}" aria-valuenow="${Math.round(pn)}" aria-valuetext="${c.name(pn)}" style="left:${pct(pn)}%"></div>`}</div>
 <div class="tr"><div class="tc"><b id="tB">${c.big}</b><span id="tS">${c.sub}</span>${canPin()?`<button type="button" class="txt pB${pn==null?'':' on'}" id="tPb">${pn==null?T('Compare two dates','Palyginti dvi datas'):`<i></i>${T('and','ir')} ${c.name(pn)}`}</button>`:''}</div><div class="to">${c.spans.length>1?`<select id="tN" aria-label="${T('Period','Laikotarpis')}">${c.spans.map(([k,t])=>opt(k,t,c.span)).join('')}</select>`:`<span>${c.spans[0][1]}</span>`}<div>${c.k==='hour'&&(c.zone||AT.utc)?`<button type="button" class="txt" id="tU">${AT.utc?T('Show local time','Rodyti vietos laiką'):'UTC'}</button>`:''}${c.is||!c.rl?'':`<button type="button" class="txt" id="tL">${c.rl}</button>`}</div></div></div>`
 $('#tR').oninput=e=>{atStop();atSet(+e.target.value)}
 el.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{atStop();atSet(clamp((AT.c.i<0?(+b.dataset.st>0?-1:W):AT.c.i)+ +b.dataset.st,0,W-1))})
 $('#tP').onclick=()=>AT.play?atStop(1):atPlay()
 const N=$('#tN');if(N)N.onchange=e=>{if(c.pick)return c.pick(e.target.value);AT.pin=null;AT.span=+e.target.value;AT.h=null;atStop();atTime();atSpan()}
 const U=$('#tU');if(U)U.onclick=()=>{AT.utc=!AT.utc;atTime();atSave()}
 const Pb=$('#tPb');if(Pb)Pb.onclick=()=>{if(AT.pin==null)return atPin();AT.right=true;atPanel();$('#cmpB')?.scrollIntoView({block:'nearest'})}
 const Pn=$('#tPn');if(Pn){const go=i=>{pinSet(clamp(Math.round(i),0,W-1));const k=pinI(AT.c);Pn.style.left=pct(k)+'%';Pn.setAttribute('aria-valuenow',k);Pn.setAttribute('aria-valuetext',c.name(k));$('#tPb').innerHTML=`<i></i>${T('and','ir')} ${c.name(k)}`;atDraw();atOver();atPanelTime();clearTimeout(AT.sv);AT.sv=setTimeout(atSave,300)}
  Pn.onpointerdown=e=>{e.preventDefault();Pn.setPointerCapture(e.pointerId);Pn.onpointermove=q=>{const b=$a('.td').getBoundingClientRect();go((q.clientX-b.left)/b.width*W-.5)}};Pn.onpointerup=()=>{Pn.onpointermove=null}
  Pn.onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1,ArrowDown:-1,ArrowUp:1,PageDown:-10,PageUp:10}[e.key];if(d){e.preventDefault();go(pinI(AT.c)+d)}else if(e.key==='Delete'||e.key==='Backspace')atPin()}}
 const X=$('#tL');if(X)X.onclick=()=>{atStop();AT.c.reset();atTicked(1)}
}
const PAUSE='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 3h4v14H4zM12 3h4v14h-4z"/></svg>'
// Moves the cursor without drawing the whole bar again.
function atSet(i){AT.c.set(i);atTicked()}
function atTicked(full){
 const c=AT.c=atClock(),el=$a('.td')
 if(full||!el||+el.style.getPropertyValue('--n')!==c.n)atTime()
 else{el.style.setProperty('--at',((c.i<0?0:c.i)+.5)/c.n*100+'%');$a('.nd').hidden=c.i<0;$('#tR').value=Math.max(0,c.i);$('#tR').setAttribute('aria-valuetext',c.big+', '+c.sub);$('#tB').textContent=c.big;$('#tS').textContent=c.sub;const l=$('#tL');if(!!l===c.is&&c.rl)atTime()}
 if(c.k==='hour'||c.k==='radar')EN?.night(nightHour());if(c.k==='hour')TW?.hour(atHour())
 atNeedTime();atDraw();atPanelTime();if(c.k!=='cal')atLegend();clearTimeout(AT.sv);AT.sv=setTimeout(atSave,300)
}
async function atPlay(){
 atDid('look');const c=atClock();AT.c=c;if(c.k==='hour'&&LAYS[AT.lay]?.k==='mod')return fPlay();if(c.k==='hour'&&!(await atReady()))return
 if(AT.c.i>=AT.c.n-1||AT.c.i<0)atSet(0)
 AT.play=setInterval(()=>{if(!$('#atB'))return atStop();if(document.hidden)return;if(AT.c.i>=AT.c.n-1)return atStop(1);atSet(AT.c.i+1)},c.ms);const b=$('#tP');if(b){b.innerHTML=PAUSE;b.setAttribute('aria-label',T('Pause','Sustabdyti'));b.setAttribute('aria-pressed','true')}
}
function atStop(){if(AT.play){if(typeof AT.play!=='object')clearInterval(AT.play);AT.play=0;const b=$('#tP');if(b){b.innerHTML=PLAY;b.setAttribute('aria-label',T('Play','Paleisti'));b.setAttribute('aria-pressed','false')}}}

// ---------- first steps ----------
const HINT=[['Explore','Tyrinėk','Turn the mouse wheel over a place to go there.','Pasuk pelės ratuką virš vietos ir priartėk.'],['Discover','Atrask','Choose a layer to see what is happening.','Pasirink sluoksnį ir pamatysi, kas vyksta.'],['Investigate','Gilinkis','Select a station, listen or compare.','Pasirink stotį, klausyk arba lygink.']]
let hintN=0
function atHint(replay){
 const el=$('#atN');if(!el)return
 if(replay){ASET.seen=false;hintN=0}
 el.hidden=ASET.seen||AT.v==='data'||hintN>2||(!hintN&&!replay&&!!(AT.s||AT.at||AT.panel));if(el.hidden)return
 const [e,l,te,tl]=HINT[hintN];el.innerHTML=`<span class="hn">${hintN+1}/3</span><p><b>${T(e,l)}.</b> ${T(te,tl)}</p><button type="button" class="txt" id="hX">${T('Skip','Praleisti')}</button>`
 $('#hX').onclick=()=>{ASET.seen=true;asetSave();atHint()}
}
// The steps move on when the visitor does what they describe.
function atDid(what){const n={move:0,look:1,pick:2}[what];if(ASET.seen||n<hintN)return;hintN=n+1;if(hintN>2){ASET.seen=true;asetSave()}atHint()}
