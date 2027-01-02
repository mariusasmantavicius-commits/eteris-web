// ETERIS · Atlas panels: search, station, listening, species, place, comparison, help and the data workspace.
const P=()=>$('#atR')
const atClose=t=>`<button type="button" class="xB" id="rX" aria-label="${T('Close','Užverti')}">${ico('close')}</button>${t?`<p class="rK">${t}</p>`:''}`
const rowBtn=(id,t,s,c='')=>`<li><button type="button" class="rB ${c}" data-go="${id}"><span>${t}${s?`<small>${s}</small>`:''}</span>${goI()}</button></li>`
// Shows the panel that fits what is chosen. Nothing chosen: a few ways to begin.
function atPanel(first){
 const el=P();if(!el)return
 clipStop();const kind=AT.v==='data'?'':AT.panel==='help'?'help':AT.panel==='listen'?'listen':AT.panel==='species'?'species':AT.panel==='place'&&AT.at?'place':AT.s?(AT.s2?'pair':'station'):CY.on?'city':AT.lay?'layer':''
 const was=el.dataset.open||'';el.dataset.kind=kind;const at=$('#at')
 if(atSlim()&&AT.right&&AT.left&&kind){if(kind==='layer')AT.right=false;else{AT.left=false;atLeft()}}
 if(!AT.right&&kind){delete el.dataset.open;el.innerHTML=`<button type="button" class="opR" id="rO">${T('Details','Informacija')}</button>`;$('#rO').onclick=()=>{AT.right=true;atPanel();atSize()}}
 else if(kind){el.dataset.open=1;({help:pHelp,listen:pListen,species:pSpecies,place:pPlace,station:pStation,pair:pPair,layer:pLayer,city:pCity})[kind](el);const x=$('#rX');if(x)x.onclick=atShut}
 else{delete el.dataset.open;pStart(el)}
 if(!kind&&AT.v!=='data')at.dataset.start=1;else delete at.dataset.start
 if(!first&&was!==(el.dataset.open||'')||AT.twinWas!==AT.twin)atSize();AT.twinWas=AT.twin
 if(was!==(el.dataset.open||''))el.scrollTop=0
 const key=[kind,AT.lay,AT.s,AT.s2,AT.panel].join();if(key!==AT.pKey&&!first)panelIn(el);AT.pKey=key
 atLead()
}
function atShut(){
 const k=P().dataset.kind;clipStop()
 if(k==='listen'){AT.panel='';LS.on=false;atTime()}else if(k==='help'||k==='species'||k==='place'){AT.panel='';if(k==='place'){AT.at=null;AT.area=null}}
 else if(k==='pair'){AT.s2='';atTwinOff()}else if(k==='station'){AT.s='';AT.h=null;AT.span=24}else if(k==='city')AT.right=false;else if(k==='layer'){AT.right=false;if(AT.auto){AT.auto=0;AT.noAuto=1;AT.lay='';AT.cat='';AT.right=true}}
 atPanel();atTime();atDraw();atLegend();atLeft();atSave();$('#atQ')?.focus({preventScroll:true})
}
// Follows the needle without building the panel again.
function atPanelTime(){
 const k=P()?.dataset.kind;if(CY.on){atLegend();cyShow()}
 if(k==='station')stTime();else if(k==='pair')AT.card?.set(clamp(24-1-(hourNow()-(AT.h??hourNow())),0,23));else if(k==='layer'){if(AT.lay==='way'){wayTime();if(AT.pin!=null)cmpDraw()}else{pTop();if(AT.pin!=null)cmpDraw()}}else if(k==='species'){spSeason();if(AT.pin!=null)cmpDraw()}
}

// ---------- start ----------
function pStart(el){
 if(AT.v==='data'){el.innerHTML='';return}
 el.innerHTML=`<div class="start"><p class="rK">${T('Start with','Pradėk nuo')}</p><ul class="rL">${rowBtn('way',T('See where birds migrate and rest','Pažiūrėk, kur keliauja ir ilsisi paukščiai'))}${rowBtn('hear',T('Hear a bird recorded today','Išgirsk šiandien įrašytą paukštį'))}${rowBtn('night',T('Follow one night of migration','Pasek vieną migracijos naktį'))}${rowBtn('pair',T('Compare two cities','Palygink du miestus'))}${rowBtn('dark',T('See what changes after dark','Pamatyk, kas keičiasi sutemus'))}${rowBtn('near',T('Check what is missing near you','Pažiūrėk, ko trūksta prie tavęs'))}</ul></div>`
 el.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>({way:()=>atLay('way',{on:1}),hear:atListen,night:()=>atLay('move',{on:1}),pair:exPair,dark:exDark,near:atHere})[b.dataset.go]())
}
const waitStations=async()=>{if(!REAL.list.length){atSay(T('Asking public stations…','Klausiame viešų stočių…'));try{await loadCities()}catch(e){}}atSay('');return REAL.list}
function atSay(t){const el=$('#atO');if(!el)return;el.hidden=!t;el.textContent=t;if(!t)atOut()}
async function exPair(){
 const l=await waitStations(),good=l.filter(s=>s.sens&&s.now?.birds!=null),pick=c=>good.find(s=>s.city===c)
 const a=['london','berlin','madrid','helsinki','rome'].map(pick).find(Boolean)||good[0],b=['sydney','melbourne','auckland','perth','newyork','vancouver'].map(pick).find(x=>x&&x!==a)||good.find(x=>x!==a)
 if(!a||!b)return atSay(T('The public stations do not answer now. The planned ETERIS stations in Network work without them.','Viešos stotys dabar neatsako. Skiltyje „Tinklas“ planuojamos ETERIS stotys veikia ir be jų.'))
 AT.s=a.id;AT.s2=b.id;APP.s=a.id;if(!AT.lay)AT.lay='birds';AT.panel='';AT.right=true;atAll();atPairView()
}
async function exDark(){
 const l=await waitStations(),h=hourNow(),dark=s=>{for(let i=0;i<24;i++)if(sunHeight(s,h-i)<-1&&sunHeight(s,h-i-1)>=-1)return i;return 99}
 const s=l.filter(s=>s.sens&&s.now?.light_r!=null).map(s=>({s,d:dark(s)})).filter(x=>x.d>=3&&x.d<14).sort((a,b)=>(b.s.now?.birds||0)-(a.s.now?.birds||0))[0]
 if(!s)return atSay(T('No station with a light sensor has just had its evening. Try again in an hour.','Dabar nė viena stotis su šviesos jutikliu neseniai nesutemo. Pabandyk po valandos.'))
 AT.lay='light';AT.cat='waves';AT.lay2='birds';AT.h=h-s.d-1;atSel(s.s.id,{keepTime:1});atLeft();atLegend()
}
function atHere(){
 if(!navigator.geolocation){$('#atQ').focus();return}
 atSay(T('Your browser will ask for your location. It stays on this device, rounded to about a kilometre.','Naršyklė paprašys tavo vietos. Ji lieka šiame įrenginyje, suapvalinta maždaug iki kilometro.'))
 navigator.geolocation.getCurrentPosition(q=>{atSay('');const p={lat:+q.coords.latitude.toFixed(2),lon:+q.coords.longitude.toFixed(2)},c=nearCity(p,25);atSpot({...p,name:c?cityLabel(c):T('Around you','Aplink tave')})},()=>{atSay(T('Type a city or a village above.','Viršuje įrašyk miestą arba kaimą.'));$('#atQ').focus()},{timeout:9000,maximumAge:6e5})
}

// ---------- search ----------
function atSearch(){
 const q=$('#atQ'),box=$('#atS');let rows=[],cur=-1,t=0,n=0
 const close=()=>{box.hidden=true;q.setAttribute('aria-expanded','false');q.removeAttribute('aria-activedescendant');cur=-1}
 const paint=()=>{
  let last='';box.innerHTML=rows.map((r,i)=>`${r.g!==last?(last=r.g,`<p>${r.g}</p>`):''}<button type="button" role="option" id="so${i}" aria-selected="${i===cur}" data-i="${i}"><b>${r.t}</b><span>${r.s||''}</span></button>`).join('')||`<p class="no">${n?T('Searching…','Ieškoma…'):T('Nothing found. Try another spelling.','Nieko nerasta. Pabandyk parašyti kitaip.')}</p>`
  box.hidden=false;q.setAttribute('aria-expanded','true');box.querySelectorAll('[data-i]').forEach(b=>{b.onmousedown=e=>e.preventDefault();b.onclick=()=>take(+b.dataset.i)})
 }
 const take=i=>{const r=rows[i];if(!r)return;q.value='';close();q.blur();r.f()}
 const run=()=>{
  const v=norm(q.value.trim());clearTimeout(t);if(v.length<2){close();return}
  const G={c:T('Cities','Miestai'),l:T('Countries','Šalys'),s:T('Stations','Stotys'),x:T('Species','Rūšys'),y:T('Layers','Sluoksniai')},rank=x=>norm(x).startsWith(v)?0:norm(x).includes(' '+v)?1:2
  const lay=Object.keys(LAYS).filter(k=>norm(layName(k)).includes(v)).slice(0,2).map(k=>({g:G.y,t:layName(k),f:()=>atLay(k,{on:1})}))
  const land=(GEO||[]).map(f=>({f,n:landName(f.c,f.n)})).filter(x=>norm(x.n).startsWith(v)||norm(x.f.n).startsWith(v)).slice(0,3).map(x=>({g:G.l,t:x.n,f:()=>{AT.at=null;if(AT.panel==='place')AT.panel='';atBox(x.f.big,2);atPanel()}}))
  const net=NET.filter(s=>norm(s.lt).startsWith(v)&&!norm(s.en).startsWith(v)).map(s=>[s.en,'',s.lat,s.lon,s.en,s])
  const city=[...net,...cities.filter(c=>norm(c[0]).includes(v)||norm(c[4]).includes(v)).map((c,i)=>({c,r:rank(c[0]),i})).sort((a,b)=>a.r-b.r||a.i-b.i).slice(0,5).map(x=>x.c)].slice(0,5).map(c=>({g:G.c,t:c[5]?c[5].lt:cityLabel(c),s:c[5]?countryName(c[5]):landName(c[1]),at:[+c[2],+c[3]],f:()=>cyGo({lat:+c[2],lon:+c[3],name:c[5]?c[5].lt:cityLabel(c)})}))
  const st=realShown().filter(s=>s.name&&norm(s.name).includes(v)).slice(0,3).map(stRow),sp=Object.keys(SP).filter(k=>[SP[k].en,SP[k].lt,SP[k].la].some(x=>norm(x).includes(v))).slice(0,4).map(k=>({g:G.x,t:spName(k),s:SP[k].la,f:()=>atSpecies({sci:SP[k].la,name:spName(k)})}))
  function stRow(s){return {g:G.s,id:s.id,t:s.name,s:T(s.cen,s.clt),f:()=>atSel(s.id,{fly:1})}}
  const order=()=>{rows=[...city,...land,...st,...sp,...lay];paint()}
  cur=-1;const my=++n;order()
  t=setTimeout(async()=>{
   const raw=q.value.trim(),a=rq(`{a:stations(query:${JSON.stringify(raw)},first:5){nodes{${METAQ}}} b:searchSpecies(query:${JSON.stringify(raw)},limit:5){nodes{id commonName scientificName translations(locale:"lt"){commonName}}}}`).catch(()=>null)
   const lt=LANG.now==='lt'?getJ(`https://api.gbif.org/v1/species/search?q=${encodeURIComponent(raw)}&qField=VERNACULAR&rank=SPECIES&limit=6&datasetKey=d7dddbf4-2cf0-4f39-9b2a-bb099caae36c`).catch(()=>null):null
   // Any town or village in the world, from GeoNames.
   const geo=getJ(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(raw)}&count=8&language=${LANG.now}&format=json`).catch(()=>null)
   const [d,g,w]=await Promise.all([a,lt,geo]);if(my!==n||!$('#atQ'))return
   ;(w?.results||[]).filter(q=>/^PPL/.test(q.feature_code||'')).sort((a,b)=>(b.population||0)-(a.population||0)).forEach(q=>{if(city.length<7&&!city.some(c=>c.at&&obsHaversine(...c.at,q.latitude,q.longitude)<6))city.push({g:G.c,t:clean(q.name),s:[q.admin1&&!q.population?clean(q.admin1):'',landName(q.country_code)].filter(Boolean).join(', '),at:[q.latitude,q.longitude],f:()=>cyGo({lat:q.latitude,lon:q.longitude,name:clean(q.name)})})})
   d?.a.nodes.filter(x=>x.coords).map(realAdd).filter(s=>!st.some(z=>z.id===s.id)).forEach(s=>st.push(stRow(s)))
   const add=(sci,name)=>{sci=clean(sci);if(!sp.some(z=>z.sci===sci||norm(z.s)===norm(sci)))sp.push({g:G.x,sci,t:name,s:sci,f:()=>atSpecies({sci,name})})}
   g?.results.forEach(r=>{const w=r.vernacularNames.find(z=>z.language==='lit'&&norm(z.vernacularName).includes(v));if(w)add(r.canonicalName,clean(w.vernacularName))})
   if(LANG.now!=='lt'||norm(raw)===norm(raw).normalize())d?.b.nodes.forEach(x=>{const nm=realName(x);if(norm(nm+' '+x.commonName+' '+x.scientificName).includes(v))add(x.scientificName,nm)})
   sp.splice(6);n++;n=0;order()
  },380)
 }
 q.oninput=run;q.onfocus=()=>{if(q.value.trim().length>1)run()};q.onblur=()=>setTimeout(close,150)
 q.onkeydown=e=>{
  if(e.key==='Escape'){if(!box.hidden){e.stopPropagation();close()}else q.blur();return}
  if(box.hidden||!rows.length)return
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();cur=(cur+(e.key==='ArrowDown'?1:-1)+rows.length)%rows.length;box.querySelectorAll('[data-i]').forEach((b,i)=>b.setAttribute('aria-selected',String(i===cur)));q.setAttribute('aria-activedescendant','so'+cur);$('#so'+cur).scrollIntoView({block:'nearest'})}
  if(e.key==='Enter'){e.preventDefault();take(Math.max(0,cur))}
 }
}

// ---------- choosing on the ground ----------
function atPick(p,ll){
 atTip()
 if(AT.area?.pick)return areaPick(ll)
 if(p?.id){atDid('pick');if(AT.cmp){AT.cmp=false;if(p.id!==AT.s&&/^bw/.test(p.id)===/^bw/.test(AT.s))return atWith(p.id)}return atSel(p.id)}
 if(p?.q!=null){const q=String(p.q);if(CY.on&&/^c[ys]/.test(q))return cyPickUp(q);if(/^ct\d/.test(q)){const t=TWN.on[+q.slice(2)];return t&&cyGo({lat:t[2],lon:t[3],name:cityLabel(t)})}if(q.startsWith('ls'))return lsTo(+q.slice(2),true);if(AT.lay==='way')return wayPick(q);if(LAYS[AT.lay]?.k==='rad'){AT.rad=q;atDraw();return pRadar()}const [x,y]=q.split(',').map(Number);return camStep(1,{lon:x,lat:y})}
 if(!ll)return
 const at={lat:clamp(ll.lat,-85,85),lon:ll.lng}
 if(AT.lvl<2){if(landNear(at,3))camStep(1,at);return}
 if(AT.lvl<3){const c=cityFor(at,EN.view().gz);if(c)return cyGo({lat:c[2],lon:c[3],name:cityLabel(c)})}
 if(CY.on)return cyPut(at)
 const c=nearCity(at,AT.lvl>2?8:20);atSpot({...at,name:c?cityLabel(c):''},{stay:1})
}
function atSel(id,o={}){
 const s=netBy(id);atStop();if(!o.keepTime)AT.h=null;Object.assign(AT,{s:id,s2:'',panel:'',at:null,right:true,area:null});atTwinOff();APP.s=id;APP.mode=/^bw/.test(id)?'real':'demo';APP.all=false;APP.sp=0
 if(!AT.lay&&!o.quiet){}
 atPanel();atTime();atDraw();atLeft();atLegend();atSave()
 if(s?.lat!=null&&!o.still){const v=EN?.view(),st=atSteps();if(v)atGo({lon:s.lon,lat:s.lat,gz:o.fly?Math.max(v.gz,11.5):Math.max(v.gz,AT.v==='2d'?v.gz:st[0]+.5)})}
 P().querySelector('h2')?.focus({preventScroll:true})
}
function atWith(id){AT.s2=id;AT.cmp=false;atPanel();atTime();atDraw();atPairView();atSave();P().querySelector('h2')?.focus({preventScroll:true})}
// Two places on one globe when they fit, two globes when they lie on opposite sides.
function atPairView(){
 const a=netBy(AT.s),b=netBy(AT.s2);if(!EN||a?.lat==null||b?.lat==null)return
 const km=kmTo(a,b)
 if(AT.v==='globe'&&!EN.lite&&km>7800){AT.twin=true;atTwin();atSize();EN.go({lon:a.lon,lat:clamp(a.lat,-55,55),gz:fitGZ()});return}
 atTwinOff();const r=RAD,v=q=>[Math.cos(q.lat*r)*Math.cos(q.lon*r),Math.cos(q.lat*r)*Math.sin(q.lon*r),Math.sin(q.lat*r)],A=v(a),B=v(b),M=A.map((x,i)=>x+B[i]),lon=Math.atan2(M[1],M[0])/r,lat=Math.atan2(M[2],Math.hypot(M[0],M[1]))/r
 const need=km/111*1.35,f=atFree(),gz=Math.log2(Math.min(f.w,f.h)/need*360/512);atGo({lon,lat,gz:clamp(gz,AT.v==='2d'?0:fitGZ(),12)})
}
function atTwin(){
 const c=$('#atTwin'),b=netBy(AT.s2);if(!c||!b)return
 const f=atFree(),r=fitR();c.hidden=false;Object.assign(c.style,{left:f.left+f.w*1.5-r-8+'px',top:f.top+f.h/2-r-8+'px',width:r*2+16+'px',height:r*2+16+'px'})
 if(!TW)TW=pixGlobe(c,{lon:b.lon,lat:clamp(b.lat,-55,55),drag:true,hour:atHour()});else TW.go(b.lon,clamp(b.lat,-55,55))
 const g=laySig(AT.lay||'birds',!!b.real),v=AT.lay?atVal(b,AT.lay):null,st=v==null||!SIG[g]?1:stepOf(g,v,atTop(AT.lay,!!b.real));TW.marks([{id:b.id,lon:b.lon,lat:b.lat,w:Math.max(10,PXS[st]),on:true}])
}

// ---------- station ----------
const stDays=s=>lastDays(s,Math.round(AT.span/24)+1,dayName(s,hourNow()))
let stRun=0
async function pStation(el){
 let s=netBy(AT.s);const run=++stRun
 if(!s||s.real&&s.lat==null){
  el.innerHTML=atClose(T('Station','Stotis'))+`<h2 tabindex="-1">${T('Opening the station…','Atveriama stotis…')}</h2>`
  try{await realMeta(AT.s)}catch(e){if(run===stRun)el.innerHTML=atClose(T('Station','Stotis'))+`<h2 tabindex="-1">${T('This station could not be opened','Šios stoties atverti nepavyko')}</h2><p class="soft">${T('It may be gone, or BirdWeather does not answer now.','Galbūt jos nebėra arba „BirdWeather“ dabar neatsako.')}</p>`;$('#rX').onclick=atShut;return}
  if(run!==stRun||!P())return;atDraw();s=netBy(AT.s);if(!AT.cam||AT.lvl===0)EN?.go({lon:s.lon,lat:s.lat,gz:Math.max(EN.view().gz,fitGZ())});return atPanel()
 }
 const st=NETSTATE[s.id]
 el.innerHTML=atClose(s.real?`${T('Public station','Vieša stotis')} <a href="${bwPage(s)}" target="_blank" rel="noopener">BirdWeather ${s.bw}</a>`:demoTag(1))+`<h2 tabindex="-1">${cityName(s)}</h2><p class="soft rS" id="stW"></p>${st?`<p class="gapT">${st==='off'?T('No data for 9 hours. That is why the lines break off.','Jau 9 valandas nėra duomenų, todėl linijos nutrūksta.'):T('Reports one hour late.','Duomenys vėluoja valandą.')}</p>`:''}
 <div id="stV">${s.real?`<p class="soft" role="status">${T('Reading the last hours…','Skaitomos paskutinės valandos…')}</p>`:''}</div>
 <section><h3 id="stH"></h3><div id="stL"></div></section>
 <ul class="rL">${rowBtn('cmp',T('Compare with another place','Palyginti su kita vieta'))}${rowBtn('pat',T('What changes together here?','Kas čia keičiasi kartu?'))}${rowBtn('near',T('What is known around here?','Kas žinoma apie šią vietą?'))}</ul>
 <div class="rA"><button type="button" class="txt" data-go="zoom">${T('Zoom to the street','Priartinti iki gatvės')}</button><button type="button" class="txt" data-go="csv"${s.real?' disabled':''}>CSV</button><button type="button" class="txt" data-go="link">${T('Copy link','Kopijuoti nuorodą')}</button><span role="status" id="stM"></span></div><div id="stT">${s.real?'':`<details class="fold"><summary>${T('About these readings','Apie šiuos duomenis')}</summary><p>${T('These values are simulated to show what an ETERIS station would report, so do not use them as evidence.','Duomenys simuliuoti ir rodo, ką matuotų ETERIS stotis, todėl jais remtis negalima.')}</p></details>`}</div>`
 const act={cmp:()=>pChoose(),pat:()=>atView('data'),near:()=>atSpot({lat:s.lat,lon:s.lon,name:cityName(s)},{stay:1}),zoom:()=>atGo({lon:s.lon,lat:s.lat,gz:14.8}),
  csv:()=>{csvDown(s,s.real?sigsOf(s):SIGS,hourNow()-AT.span+1,hourNow());$('#stM').textContent=T('Saved.','Išsaugota.')},link:()=>atLink('#stM')}
 el.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>act[b.dataset.go]())
 stTime()
 if(s.real){
  try{await loadHours(s,stDays(s))}catch(e){if(run===stRun&&$('#stV'))$('#stV').innerHTML=`<p class="soft">${T('The hours of this station could not be read now.','Šios stoties valandų dabar perskaityti nepavyko.')}</p>`;return}
  if(run!==stRun||!$('#stV'))return
  el.querySelector('[data-go=csv]').disabled=false;const mv=movedText(s,stDays(s));$('#stT').innerHTML=(mv?`<p class="gapT">${mv}</p>`:'')+trustFold(s)
 }
 stWaves();stTime(1);atTime();atDraw();atLegend()
}
async function atLink(sel){atSave();try{await navigator.clipboard.writeText(location.href);$(sel).textContent=T('Link copied.','Nuoroda nukopijuota.')}catch(e){$(sel).textContent=location.href}}
document.addEventListener('eteris-weather',e=>{if(AT.on&&P()?.dataset.kind==='station'&&AT.s===e.detail)stWaves()})
const stEnd=()=>{const n=hourNow(),h=AT.h??n;return n-24*Math.floor((n-h)/24)}
function stWaves(){
 const s=netBy(AT.s),box=$('#stV');if(!s||!box)return
 const ok=sigsOf(s),pref=[AT.lay,AT.lay2].map(k=>LAYS[k]&&(LAYS[k].k==='mod'?LAYS[k].sig:laySig(k,!!s.real))).filter(k=>ok.includes(k)),base=s.real?['birds','sound_r','light_r','temp']:['birds','sound','light','rwifi','pm'],l=[...new Set([...pref,...base.filter(k=>ok.includes(k))])],show=APP.all?ok:l.slice(0,Math.max(4,pref.length)),to=stEnd()
 box.innerHTML='<div id="stX"></div>'+(ok.length>show.length||APP.all?`<button type="button" class="txt" id="stA">${APP.all?T('Fewer signals','Mažiau signalų'):T(`All ${ok.length} signals`,`Visi signalai (${ok.length})`)}</button>`:'')
 AT.stTo=to;AT.card=waves($('#stX'),{s,sigs:show,to,at:clamp(23-(to-(AT.h??to)),0,23),slider:false,sh:26,onmove:h=>{atStop();AT.h=h>=hourNow()?null:h;atTicked()}})
 const b=$('#stA');if(b)b.onclick=()=>{APP.all=!APP.all;stWaves();$('#stA')?.focus()}
}
function stTime(full){
 const s=netBy(AT.s),h=AT.h??hourNow(),w=$('#stW');if(!s||!w)return
 w.textContent=`${countryName(s)}. ${s.real?(s.rep?qt(s.name)+'. ':''):T(...SITES[s.site])+'. '}${localClock(s,h)}, ${dayWords(s,h).toLowerCase()}.`
 if(AT.card&&$('#stX')){if(stEnd()!==AT.stTo)stWaves();else AT.card.set(clamp(23-(AT.stTo-h),0,23),true)}
 if(AT.play&&!full){clearTimeout(AT.hv);AT.hv=setTimeout(stHeard,250)}else stHeard()
}
// Everything a station noticed in the hour under the needle. Every line can be heard.
function stHeard(){
 const s=netBy(AT.s),h=AT.h??hourNow(),box=$('#stL'),H=$('#stH');if(!s||!box)return
 H.textContent=T(`Noticed from ${localClock(s,h)} to ${localClock(s,h+1)}`,`Kas pastebėta ${localClock(s,h)}–${localClock(s,h+1)}`)
 if(!s.real){
  const r=heardAt(s,h),b=netVal(s,'bats',h),gap=netVal(s,'birds',h)==null
  box.innerHTML=r.length||b?`<ul class="spRow">${r.map(x=>`<li>${SP[x.id].rec!=null?playBtn(SP[x.id].rec):'<span></span>'}<button type="button" class="nm" data-sp="${x.id}"><b>${spName(x.id)}</b><em>${spSub(x.id)}</em></button><span class="soft">${x.n}</span></li>`).join('')}${b?`<li><span></span><span class="nm"><b>${sigName('bats')}</b></span><span class="soft">${b}</span></li>`:''}</ul>${r.some(x=>SP[x.id].rec!=null)?`<p class="soft">${T('Reference recordings, made elsewhere.','Pavyzdiniai įrašai, padaryti kitur.')}</p>`:''}`:`<p class="soft">${gap?T('No reading in this hour.','Šios valandos duomenų nėra.'):T('Nothing in this hour. Try dawn or dusk.','Šią valandą nieko. Pabandyk ankstyvą rytą arba vakarą.')}</p>`
  bindPlays(box);box.querySelectorAll('[data-sp]').forEach(b=>b.onclick=()=>atSpecies({sci:SP[b.dataset.sp].la,name:spName(b.dataset.sp)}));return
 }
 clipStop();const e=s.H.get(h);if(!e){box.innerHTML='';return}
 const l=e.list,best=[...s.H.entries()].filter(([x,v])=>x>hourNow()-AT.span&&x<=hourNow()&&v.list.length).sort((a,b)=>b[1].list.length-a[1].list.length)[0]
 box.innerHTML=l.length?`<ul class="spRow">${l.slice(0,APP.sp?99:4).map((x,i)=>`<li><button type="button" class="play" data-hear="${i}" aria-expanded="false" aria-label="${T('Hear the recording','Klausyti įrašo')}: ${realName(x.sp)}">${PLAY}</button><button type="button" class="nm" data-sp="${i}"><b>${realName(x.sp)}</b><em>${subName(x.sp)}</em></button><span class="soft">${x.n}</span></li>`).join('')}</ul>${l.length>4&&!APP.sp?`<button type="button" class="txt" id="cMo">${T(`All ${l.length} species`,`Visos rūšys (${l.length})`)}</button>`:''}`:`<p class="soft">${e.on?T('Nothing was named in this hour.','Šią valandą nieko neatpažinta.'):T('The station was not working in this hour.','Šią valandą stotis neveikė.')}</p>${best?`<button type="button" class="txt" id="cBest">${T(`Go to ${localClock(s,best[0])}, ${best[1].list.length} species`,`Pereiti į ${localClock(s,best[0])}, rūšių: ${best[1].list.length}`)}</button>`:''}`
 const m=$('#cMo');if(m)m.onclick=()=>{APP.sp=1;stHeard()}
 const b=$('#cBest');if(b)b.onclick=()=>{AT.h=best[0]===hourNow()?null:best[0];atTicked(1)}
 box.querySelectorAll('[data-sp]').forEach(q=>q.onclick=()=>{const x=l[q.dataset.sp].sp;atSpecies({sci:x.scientificName,name:realName(x),id:x.id,from:{s:s.id,h}})})
 box.querySelectorAll('[data-hear]').forEach(q=>q.onclick=async()=>{
  const li=q.closest('li'),was=li.nextElementSibling?.classList.contains('clipL');box.querySelectorAll('.clipL').forEach(x=>x.remove());box.querySelectorAll('[data-hear]').forEach(x=>{x.setAttribute('aria-expanded','false');x.innerHTML=PLAY});clipStop();if(was)return
  q.setAttribute('aria-expanded','true');q.innerHTML=ico('close');const x=l[q.dataset.hear],n=document.createElement('li');n.className='clipL';n.innerHTML=`<p class="soft" role="status">${T('Looking for the recording…','Ieškome įrašo…')}</p>`;li.after(n)
  let c=[];try{c=await clipsAt(s,h,x.sp.id)}catch(e){}
  if(!n.isConnected)return
  if(!c.length){n.innerHTML=`<p class="soft">${T('The owner did not share a recording of this one.','Šio balso įrašo savininkas nepasidalijo.')}</p>`;return}
  let i=0;const show=p=>{const k=clipCard(n,c[i],{atlas:1,count:c.length>1?[i+1,c.length]:null,prev:i?()=>{i--;show(1)}:null,next:i<c.length-1?()=>{i++;show(1)}:null});if(p)k.play()};show(1)
 })
}
async function atSpan(){ // a longer period needs more days of the chosen station
 const s=netBy(AT.s);if(s?.real){atSay(T(`Reading ${AT.span/24} days, hour by hour…`,`Skaitoma dienų: ${AT.span/24}, valanda po valandos…`));try{await loadHours(s,stDays(s))}catch(e){}atSay('');atTime()}else if(AT.s2)atPanel()
}

// ---------- comparison ----------
function pChoose(){
 const el=P(),s=netBy(AT.s),l=(s.real?realShown().filter(x=>x.lat!=null):[...NET]).filter(x=>x!==s),near=[...l].sort((a,b)=>kmTo(s,a)-kmTo(s,b)).slice(0,3),far=l.filter(x=>x.rep||!x.real).sort((a,b)=>cityName(a).localeCompare(cityName(b),LANG.now))
 AT.cmp=true
 el.innerHTML=atClose(T('Compare','Palyginti'))+`<h2 tabindex="-1">${cityName(s)} ${T('and…','ir…')}</h2><p class="soft">${T('Choose here, or click a second place on the globe.','Pasirink čia arba spustelėk antrą vietą gaublyje.')}</p><h3>${T('Closest','Arčiausiai')}</h3><ul class="rL">${near.map(x=>rowBtn(x.id,cityName(x),`${Math.round(kmTo(s,x))} km`)).join('')}</ul><h3>${T('Other cities','Kiti miestai')}</h3><ul class="rL two2">${far.filter(x=>!near.includes(x)).map(x=>rowBtn(x.id,cityName(x))).join('')}</ul>
 <h3>${T('Or the same place at another time','Arba ta pati vieta kitu metu')}</h3><ul class="rL">${rowBtn('time',T('This week and the week before','Ši savaitė ir ankstesnė'))}</ul>`
 el.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{if(b.dataset.go==='time'){AT.cmp=false;PT.d=7;PT.s2='before';return atView('data')}atWith(b.dataset.go)})
 $('#rX').onclick=()=>{AT.cmp=false;atPanel()};el.scrollTop=0;el.querySelector('h2').focus({preventScroll:true})
}
let prRun=0
async function pPair(el){
 const run=++prRun
 el.innerHTML=atClose(/^bw/.test(AT.s)?T('Two public stations','Dvi viešos stotys'):demoTag(1))+`<h2 tabindex="-1" class="pr">${[AT.s,AT.s2].map(i=>netBy(i)?cityName(netBy(i)):'…').join('<i>/</i>')}</h2><div id="prV"><p class="soft" role="status">${T('Reading both stations…','Skaitomos abi stotys…')}</p></div>`
 $('#rX').onclick=atShut
 try{for(const i of [AT.s,AT.s2])if(/^bw/.test(i)){await realMeta(i);const x=netBy(i);await loadHours(x,lastDays(x,2,dayName(x,hourNow())))}}catch(e){if(run===prRun&&$('#prV'))$('#prV').innerHTML=`<p class="soft">${T('One of the stations does not answer now.','Viena iš stočių dabar neatsako.')}</p>`;return}
 if(run!==prRun||!$('#prV'))return
 const s=netBy(AT.s),t=netBy(AT.s2),both=(s.real?sigsOf(s).filter(k=>sigsOf(t).includes(k)):SIGS),l=APP.all?both:both.filter(k=>['birds','species','sound','sound_r','light','light_r','temp','pm'].includes(k)).slice(0,6)
 el.querySelector('h2').innerHTML=`${cityName(s)}<i>/</i>${cityName(t)}`
 const row=(k,a,b)=>`<div><dt>${k}</dt><dd>${a}</dd><dd>${b}</dd></div>`,h=()=>AT.h??hourNow(),on=x=>x.real?Array.from({length:24},(_,i)=>x.H.get(hourNow()-i)).filter(e=>e?.on).length+' / 24':'24 / 24'
 $('#prV').innerHTML=`<div id="prX"></div><dl class="pf">${row(T('Local time','Vietos laikas'),`<span data-lt="0"></span>`,`<span data-lt="1"></span>`)}${row(T('Hours heard','Klausytasi valandų'),on(s),on(t))}${row(T('Distance','Atstumas'),fmtInt(Math.round(kmTo(s,t)))+' km','')}</dl>
 <p class="soft">${s.real?T('Different microphones and different surroundings. Compare how each place changes through the day before you compare numbers.','Mikrofonai ir aplinka skiriasi. Pirmiausia lygink, kaip kiekviena vieta keičiasi per parą, ir tik tada skaičius.'):T('Both places are simulated.','Abi vietos simuliuotos.')}</p>
 <ul class="rL">${rowBtn('pat',T('Look closer in Data','Išsamiau duomenyse'))}${rowBtn('swap',T('Choose another second place','Pasirinkti kitą antrą vietą'))}</ul><div class="rA">${both.length>l.length||APP.all?`<button type="button" class="txt" data-go="all">${APP.all?T('Fewer signals','Mažiau signalų'):T('All signals','Visi signalai')}</button>`:''}<button type="button" class="txt" data-go="csv">CSV</button><button type="button" class="txt" data-go="link">${T('Copy link','Kopijuoti nuorodą')}</button><span role="status" id="stM"></span></div>`
 const lt=()=>[s,t].forEach((x,i)=>{const e=el.querySelector(`[data-lt="${i}"]`);if(e)e.textContent=localClock(x,h())+', '+dayWords(x,h()).toLowerCase()})
 APP.back=hourNow()-h();const c=pairRows($('#prX'),s,t,l);AT.card={set:i=>{c.set(i);lt()}};lt()
 $('#prX').querySelectorAll('.stripe').forEach(x=>{x.style.cursor='pointer';x.onclick=e=>{const b=x.getBoundingClientRect(),i=clamp(Math.floor((e.clientX-b.left)/b.width*24),0,23);AT.h=i===23?null:hourNow()-23+i;atTicked()}})
 el.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>({pat:()=>{PT.s2=AT.s2;atView('data')},swap:()=>{AT.s2='';atTwinOff();atSize();pChoose()},all:()=>{APP.all=!APP.all;atPanel()},csv:()=>{csvDown([s,t],l,hourNow()-23,hourNow());$('#stM').textContent=T('Saved.','Išsaugota.')},link:()=>atLink('#stM')})[b.dataset.go]())
 if(AT.twin)atTwin()
}

// ---------- layer ----------
function pLayer(el){
 const L=LAYS[AT.lay],k=L.k;if(k==='way')return pWay(el);const evid={net:layReal(AT.lay)?T('Automatic detections and sensors','Automatiniai aptikimai ir jutikliai'):T('Simulated','Simuliuota'),mod:T('Model estimate','Modelio įvertis'),ras:AT.lay==='rain'?T('Weather radar','Orų radaras'):T('Satellite measurement','Palydovo matavimas'),gbif:T('Distribution: documented records','Paplitimas: užfiksuoti įrašai'),rad:T('Movement: radar measurement','Judėjimas: radaro matavimas'),cov:T('Network','Tinklas'),gap:T('Network','Tinklas'),base:T('Map, OpenStreetMap','Žemėlapis, „OpenStreetMap“')}[k]
 el.innerHTML=atClose(evid)+`<h2 tabindex="-1">${layName(AT.lay)}</h2><p class="soft">${T(...L.d)}</p>${L.demo&&AT.lay==='radio'?`<p class="gapT">${T('No open network publishes radio levels, so this layer is a demonstration.','Atviro tinklo, kuris skelbtų radijo bangų stiprumą, nėra, todėl šis sluoksnis demonstracinis.')}</p>`:''}<div id="ly"></div><div id="cmpB"></div><div id="lyA"></div>`
 pTop();cmpDraw();const A=[],box=$('#lyA')
 if(k==='net'){A.push(['pair',T('Compare two places','Palyginti dvi vietas')],['pat',T('Look for patterns','Ieškoti ryšių')])}
 if(k==='net'&&atMode()==='real'&&!L.demo&&REAL.state==='error'&&!REAL.list.length)A.splice(0,9,['again',T('Ask the stations again','Klausti stočių dar kartą')],['demo',T('Open the demonstration','Atverti demonstraciją')])
 if(k==='gap'||k==='cov')A.push([k==='gap'?'cov':'gap',k==='gap'?T('Show the stations instead','Rodyti stotis'):T('Show where nobody listens','Rodyti, kur niekas neklauso')],['near',T('Check the area near you','Patikrinti savo apylinkes')])
 if(k==='gbif')A.push(['sp',T('About this species','Apie šią rūšį')])
 if(k==='rad')A.push(['wind',T('Where does the wind blow now?','Kur vėjas pučia dabar?')])
 const W=['mod','ras'].includes(k)?['birds','temp','hum','wind','pm','no2','glow','haze'].filter(x=>x!==AT.lay&&(!EN?.lite||LAYS[x].k!=='ras')):k==='net'&&!L.demo?['temp','wind','hum','pm','no2','glow'].filter(x=>!EN?.lite||LAYS[x].k!=='ras'):[]
 box.innerHTML=(W.length?`<section class="cmW"><h3>${T('Compare on the map with','Palyginti žemėlapyje su')}</h3><div>${W.map(x=>`<button type="button" data-with="${x}" aria-pressed="${AT.lay2===x}">${T(...({birds:['Bird calls','Paukščių balsais'],temp:['Temperature','Temperatūra'],hum:['Humidity','Drėgme'],wind:['Wind','Vėju'],pm:['Fine dust','Smulkiomis dulkėmis'],no2:['Nitrogen dioxide','Azoto dioksidu'],glow:['City lights','Miestų šviesomis'],haze:['Haze','Migla']}[x]))}</button>`).join('')}</div></section>`:'')+`<ul class="rL">${A.map(a=>rowBtn(...a)).join('')}</ul>${['net','mod','rad','cov'].includes(k)?`<div class="rA"><button type="button" class="txt" data-go="csv">${T('Download CSV','Atsisiųsti CSV')}</button><span role="status" id="stM"></span></div>`:''}${layLimits(k)}`
 box.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>({again:()=>loadCities(true).catch(()=>{}).finally(()=>AT.on&&atAll()),demo:()=>atSource('demo'),pair:()=>{const l=topList();if(l[0]){AT.s=l[0].s.id;APP.s=AT.s;atPanel();pChoose()}},pat:()=>atView('data'),gap:()=>atLay('gaps',{on:1}),cov:()=>atLay('stations',{on:1}),near:atHere,net:()=>atLay2('birds'),sp:()=>{AT.panel='species';atPanel()},wind:()=>atLay('wind',{on:1}),csv:layCsv})[b.dataset.go]())
 box.querySelectorAll('[data-with]').forEach(b=>b.onclick=()=>{AT.pin=null;const w=b.dataset.with;AT.lay2=AT.lay2===w?'':w;atAll();$(`#lyA [data-with="${w}"]`)?.focus()})
}
const topList=()=>atPlaces().map(s=>({s,v:atVal(s,AT.lay)})).filter(x=>x.v!=null).sort((a,b)=>b.v-a.v)
function pTop(){
 const el=$('#ly'),L=LAYS[AT.lay];if(!el||!L)return
 if(L.k==='net'){let l=topList();const g=laySig(AT.lay,layReal(AT.lay)),open=el.querySelector('#lyM')?.dataset.open;if(!l.length){el.innerHTML='';return}
  // From a continent inwards the list holds only what the view holds.
  const near=AT.lvl>0&&EN?(b=>l.filter(({s})=>s.lat>=b[1]&&s.lat<=b[3]&&Math.abs(((s.lon-(b[0]+b[2])/2+540)%360)-180)<=(b[2]-b[0])/2))(EN.bounds()):l
  if(!near.length){const v=EN.view(),q=[...l].sort((a,b)=>kmTo(v,a.s)-kmTo(v,b.s))[0].s;el.innerHTML=`<p>${T('No station in this view has this reading.','Šiame vaizde nė viena stotis to nematuoja.')}</p><ul class="rL">${rowBtn('go',T(`Closest: ${cityName(q)}`,`Artimiausia: ${cityName(q)}`),fmtInt(Math.round(kmTo(v,q)))+' km')}</ul><a class="txt" href="#host">${T('Host the first one here','Priimk pirmąją stotį čia')} ${goI()}</a>`;el.querySelector('[data-go]').onclick=()=>atSel(q.id,{fly:1});return}
  l=near
  el.innerHTML=`<h3>${AT.lvl>0?(AT.h==null?T('Highest here in the latest hour','Daugiausia čia paskutinę valandą'):T('Highest here in this hour','Daugiausia čia šią valandą')):AT.h==null?T('Highest in the latest hour','Daugiausia paskutinę valandą'):T('Highest in this hour','Daugiausia šią valandą')}</h3><ul class="tp g-${L.g}">${l.slice(0,open?99:5).map(({s,v})=>`<li><button type="button" data-s="${s.id}"><span>${cityName(s)}</span><i style="--q:${Math.max(v>0?.03:0,scaled(g,v,Math.max(atTop(AT.lay,!!s.real),l[0].v))||0)}"></i><b>${fmtNum(g,v)}</b></button></li>`).join('')}</ul>${l.length>5&&!open?`<button type="button" class="txt" id="lyM">${T(`All ${l.length} places`,`Visos vietos (${l.length})`)}</button>`:open?'<span id="lyM" data-open="1" hidden></span>':''}`
  el.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>atSel(b.dataset.s));const m=$('#lyM');if(m&&!open)m.onclick=()=>{m.dataset.open=1;pTop()};return}
 if(L.k==='rad')return AT.rad&&AT.rs!=='s'?pRadar():AT.rs==='s'?nightTop(el):el.innerHTML=`<p class="soft">${T('Press play to run the night. Click the birds over a radar to see its whole night.','Paspausk paleidimo mygtuką ir pamatysi visą naktį. Spustelėk paukščius virš radaro ir pamatysi, kaip naktis atrodė jam.')}</p>`
 if(L.k==='cov')return pCov(el)
 if(L.k==='gap'){el.innerHTML=`<p class="big">${gapShare()}%</p><p class="soft">${T('of land outside Antarctica had no station of this network. A gap here does not prove that nothing is measured: national surveys and other networks are not counted.','sausumos be Antarktidos neturėjo nė vienos šio tinklo stoties. Tai dar nereiškia, kad ten niekas nematuojama: nacionaliniai stebėjimai ir kiti tinklai čia neįskaičiuoti.')}</p>`;return}
 if(L.k==='gbif')return spSeason()
 el.innerHTML=''
}
// Stations, told at the scale of the view: the world, one continent, one country, then every station by name.
function pCov(el){
 const all=COVLAND.split(' ').map(x=>[x.slice(0,2),+x.slice(2)]).sort((a,b)=>b[1]-a[1]),l=AT.lvl,w=AT.where||{},key=[l,w.cont,w.land?.c,LV.state,LV.key,LANG.now].join();if(el.dataset.key===key&&el.innerHTML)return;el.dataset.key=key
 const list=q=>{const m=q[0]?.[1]||1;return `<ul class="tp g-waves">${q.slice(0,5).map(([c,n])=>`<li><button type="button" data-c="${c}"><span>${landName(c)}</span><i style="--q:${Math.max(.02,n/m)}"></i><b>${fmtInt(n)}</b></button></li>`).join('')}</ul>`}
 if(l>1){
  const n=w.land?all.find(x=>x[0]===w.land.c)?.[1]||0:null,quiet=s=>Date.now()-Date.parse(s.latest)>108e5,near=l>2||LV.state==='done'?[...REAL.near].sort((a,b)=>quiet(a)-quiet(b)||a.away-b.away).slice(0,l>2?8:6):[]
  el.innerHTML=`${n!=null&&l<3?`<p class="big">${fmtInt(n)}</p><p class="soft">${T(`${n===1?'station':'stations'} in ${landName(w.land.c,w.land.n)} on 28 December 2026.`,`${landName(w.land.c,w.land.n)}: tiek stočių veikė 2026 m. gruodžio 28 d.`)}</p>`:''}${near.length?`<h3>${T('Closest to the middle of the view','Arčiausiai vaizdo vidurio')}</h3><ul class="rL">${near.map(s=>rowBtn(s.id,clean(s.name||cityName(s)),quiet(s)?T('Quiet for hours','Tyli jau kelias valandas'):`${Math.max(1,Math.round(s.away))} km`)).join('')}</ul>`:LV.state==='done'?`<p class="soft">${T('No public station here. This may be a place for the first one.','Čia nėra viešų stočių. Galbūt čia vieta pirmajai.')}</p><a class="txt" href="#host">${T('Host a station','Priimk stotį')} ${goI()}</a>`:''}`
  el.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>atSel(b.dataset.go,{fly:1}));return
 }
 const c=l===1&&w.cont?all.filter(x=>contOf(x[0])===w.cont):null,m=all[0][1],sum=c?.reduce((a,x)=>a+x[1],0)
 el.innerHTML=c?`<p class="big">${fmtInt(sum)}</p><p class="soft">${T(`stations in ${CONT[w.cont][0]} on 28 December 2026.`,`${CONT[w.cont][1]}: tiek stočių veikė 2026 m. gruodžio 28 d.`)}</p>${c.length?`<h3>${T('Most stations','Daugiausia stočių')}</h3>${list(c)}`:''}`:`<h3>${T('Most stations','Daugiausia stočių')}</h3>${list(all)}<p class="soft">${T(`${Math.round(m/COVALL*100)}% of all stations are in one country. The network says more about where people buy microphones than about where birds sing.`,`${Math.round(m/COVALL*100)} % visų stočių yra vienoje šalyje. Tinklas labiau parodo, kur žmonės perka mikrofonus, nei kur gieda paukščiai.`)}</p>`
 el.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const f=GEO?.find(f=>f.c===b.dataset.c);if(f)atBox(f.big,2)})
}
function layLimits(k){
 const t={net:layReal(AT.lay)?[T('What can mislead here','Kas čia gali klaidinti'),T('A computer names the species and nobody has checked it. One animal can call many times. Microphones differ, so a larger number can mean a better microphone. A dashed circle means no reading, a hollow one means zero.','Rūšis atpažįsta kompiuteris ir niekas to nepatikrino. Vienas gyvūnas gali atsiliepti daug kartų. Mikrofonai skiriasi, todėl didesnis skaičius gali reikšti geresnį mikrofoną. Punktyrinis apskritimas reiškia, kad duomenų nėra, tuščiaviduris reiškia nulį.')]:null,
  mod:[T('What can mislead here','Kas čia gali klaidinti'),T('The model gives one value every 11 to 44 kilometres, and the colour between them is blended. It does not describe a street or a courtyard. The last 24 hours come from the model too.','Modelis duoda vieną reikšmę kas 11–44 kilometrus, o spalva tarp jų yra sulieta. Jis neparodo, kas vyksta gatvėje ar kieme. Paskutinės 24 valandos taip pat yra iš modelio.')],
  rad:[T('How this was counted','Kaip tai suskaičiuota'),T('For each radar and hour we took the mean number of animals crossing one kilometre between 200 and 4000 m, from Aloft vertical profiles made with vol2bird (CC0). Most are birds, some are bats and insects. Radars are not calibrated with each other. For the 59 nights each value is the mean from 17 to 05 UTC, with at least seven usable hours. 65 more radars had too few usable hours. One drawn bird stands for up to 100 animals, and 24 birds for 2400 or more. The stem ends at the mean height above sea level, weighed by how many flew at each height. The drawn birds move only to show direction.','Kiekvienam radarui ir valandai paėmėme vidutinį gyvūnų, kertančių vieną kilometrą 200–4000 m aukštyje, skaičių. Šaltinis: „Aloft“ vertikalūs profiliai, sudaryti su „vol2bird“ (CC0). Dauguma jų yra paukščiai, dalis šikšnosparniai ir vabzdžiai. Radarai tarpusavyje nekalibruoti. 59 naktų reikšmės yra vidurkiai nuo 17 iki 05 UTC, kai tinkamos bent septynios valandos. Dar 65 radarai turėjo per mažai tinkamų valandų. Vienas nupieštas paukštis reiškia iki 100 gyvūnų, 24 paukščiai reiškia 2400 ir daugiau. Stiebas baigiasi vidutiniame aukštyje virš jūros lygio, atsižvelgiant į tai, kiek gyvūnų skrido kiekviename aukštyje. Nupiešti paukščiai juda tik tam, kad matytųsi kryptis.')+` <a href="ETERIS-regional-radar-summary.csv" download>${T('Our earlier check of Vilnius and Laukuva, CSV','Ankstesnė mūsų Vilniaus ir Laukuvos patikra, CSV')}</a>.`],
  gbif:[T('What can mislead here','Kas čia gali klaidinti'),T('Each record says that somebody noted the species at a place. Months with more observers have more records. Empty land can mean that nobody looked. These records do not show routes.','Kiekvienas įrašas reiškia, kad kažkas toje vietoje užfiksavo rūšį. Kai stebėtojų daugiau, įrašų irgi daugiau. Tuščia vieta gali reikšti, kad niekas neieškojo. Kelių, kuriais paukščiai skrido, šie įrašai nerodo.')],
  ras:[T('What can mislead here','Kas čia gali klaidinti'),T('A picture from above mixes everything between the satellite and the ground, and clouds leave holes.','Vaizde iš viršaus susilieja viskas, kas yra tarp palydovo ir žemės, o debesys palieka tuščias vietas.')]}[k]
 return t?`<details class="fold"><summary>${t[0]}</summary><p>${t[1]}</p></details>`:''
}
function layCsv(){
 const L=LAYS[AT.lay],now=new Date().toISOString(),say=()=>{$('#stM').textContent=T('Saved.','Išsaugota.')},out=(n,r)=>{save(n,r.map(x=>x.map(obsCsvCell).join(',')).join('\n'));say()}
 if(L.k==='net'){const h=AT.h??hourNow(),real=layReal(AT.lay),g=laySig(AT.lay,real);out(`eteris-${AT.lay}-${real?'real':'demonstration'}.csv`,[['station_id','station','place','country','lat','lon','hour_utc',`${AT.lay} [${SIG[g].unit[0]}]`,'data_status','source','retrieved_utc'],...atPlaces().map(s=>[s.real?'BirdWeather '+s.bw:'DEMO-'+pad2(s.n),s.name||'',s.en,s.cen,s.lat,s.lon,AT.h==null&&real?'latest hour':new Date(h*HOUR).toISOString(),atVal(s,AT.lay)??'',kindOf(s,g),s.real?'https://www.birdweather.com':'ETERIS simulation',now])])}
 if(L.k==='mod')out(`eteris-${AT.lay}-model.csv`,[['lat','lon','hour_utc',`${L.sig} [${SIG[L.sig].unit[0]}]`,...(L.f==='wind_speed_10m'?['wind_from_degrees']:[]),'data_status','source','retrieved_utc'],...GRD.pts.map(p=>[p.lat,p.lon,new Date((AT.h??hourNow()+1)*HOUR).toISOString(),gridVal(L,p,AT.h)??'',...(L.f==='wind_speed_10m'?[gridVal(L,p,AT.h,'wind_direction_10m')??'']:[]),'model estimate',L.api==='a'?'Open-Meteo, CAMS':'Open-Meteo',now])])
 if(L.k==='rad'&&AT.rs==='s')out('eteris-radar-nights-2026.csv',[['radar','name','country','lat','lon','night_starting','animals_per_km_per_hour','direction_to_degrees','mean_height_m_above_sea','source'],...RADARS.flatMap(r=>(r.N||[]).map((v,i)=>[r.id,r.name,r.cc,r.lat,r.lon,radNight(i).toISOString().slice(0,10),v?.n??'',v?.to??'',v?.z??'','Aloft, CC0, https://aloftdata.eu']))])
 else if(L.k==='rad')out('eteris-radar-night-2026-10-01.csv',[['radar','name','country','lat','lon','hour_utc','animals_per_km_per_hour','direction_to_degrees','mean_height_m_above_sea','source'],...RADARS.flatMap(r=>r.v.map((v,i)=>[r.id,r.name,r.cc,r.lat,r.lon,new Date((RADFROM+i)*HOUR).toISOString(),v?.n??'',v?.to??'',v?.z??'','Aloft, CC0, https://aloftdata.eu']))])
 if(L.k==='cov')out('eteris-station-coverage-2026-12-28.csv',[['cell_centre_lat','cell_centre_lon','cell_size_degrees','stations','stations_with_sound_sensor','counted_utc','source'],...CELLS().map(c=>[c.lat,c.lon,2,c.n,c.s,COVAT,'BirdWeather'])])
}
// How high the animals flew above one radar. The two day files are read from Aloft only when somebody asks.
const RPF={}
function pRadar(){
 const el=$('#ly'),r=RADARS.find(r=>r.id===AT.rad);if(!el||!r)return
 const v=r.v[AT.rh],Q=RPF[r.id]
 if(el.dataset.r===r.id&&Q&&el.querySelector('canvas')){el.querySelector('#raV').innerHTML=radSay(v);el.querySelector('.raN').style.left=(AT.rh+.5)/13*100+'%';return}
 el.dataset.r=r.id
 el.innerHTML=`<h3>${r.name}, ${landName(r.cc)}</h3><p id="raV">${radSay(v)}</p>${Q==='wait'?`<p class="soft" role="status">${T('Reading the night from Aloft…','Skaitoma naktis iš „Aloft“…')}</p>`:Q?.cells?`<div class="raP"><canvas width="312" height="190"></canvas><i class="raN" style="left:${(AT.rh+.5)/13*100}%"></i><span class="y1">4 km</span><span class="y2">2 km</span><span class="y0">0</span></div><p class="raX"><span>17:00</span><span>23:00</span><span>05:00 UTC</span></p><p class="soft">${T('Height above sea level. Darker means more animals in a cubic kilometre, at most ','Aukštis virš jūros lygio. Kuo tamsiau, tuo daugiau gyvūnų viename kubiniame kilometre, daugiausia ')}${Q.top}.</p>`:Q==='fail'?`<p class="soft">${T('Aloft does not answer now.','„Aloft“ dabar neatsako.')}</p>`:`<button type="button" class="ghost" id="raL">${T('Show how high they flew','Parodyti, kokiame aukštyje skrido')}</button><p class="soft">${T('Loads about 4 MB from the open Aloft archive.','Bus atsiųsta apie 4 MB iš atviro „Aloft“ archyvo.')}</p>`}`
 const b=$('#raL');if(b)b.onclick=()=>radLoad(r)
 if(Q?.cells)radPaint(el.querySelector('canvas'),Q)
}
const way=d=>d==null?'':T(['north','north-east','east','south-east','south','south-west','west','north-west'][Math.round(d/45)%8],['šiaurę','šiaurės rytus','rytus','pietryčius','pietus','pietvakarius','vakarus','šiaurės vakarus'][Math.round(d/45)%8])
const radSay=v=>v?T(`<b>${fmtInt(v.n)}</b> animals an hour crossed each kilometre${v.to==null?'':', most of them towards the '+way(v.to)}.${v.z&&v.n>4?` Their mean height was ${fmtInt(v.z)} m above sea level.`:''}`,`Per valandą vieną kilometrą kirto <b>${fmtInt(v.n)}</b> gyvūnų${v.to==null?'':', dauguma skrido į '+way(v.to)}.${v.z&&v.n>4?` Vidutinis jų aukštis buvo ${fmtInt(v.z)} m virš jūros lygio.`:''}`):T('No usable reading in this hour.','Šią valandą tinkamų duomenų nėra.')
async function radLoad(r){
 RPF[r.id]='wait';pRadar()
 try{
  const cells={},day=async(d,ok)=>{const q=await fetch(`https://aloftdata.s3-eu-west-1.amazonaws.com/baltrad/daily/${r.id}/2026/${r.id}_vpts_${d}.csv`);if(!q.ok)throw 0;const L=(await q.text()).trim().split('\n'),H=L[0].split(','),i=n=>H.indexOf(n),t=i('datetime'),z=i('height'),e=i('dens');for(const l of L.slice(1)){const c=l.split(','),h=Date.parse(c[t])/HOUR-RADFROM,y=+c[z];if(!(h>=0&&h<13)||y>=4000||c[e]===''||c[e]==='NA'||c[e]==='NaN')continue;const k=Math.floor(h*4)+'|'+Math.floor(y/200);(cells[k]??=[]).push(+c[e])}}
  await day('20261001');await day('20261002')
  const V=Object.values(cells).map(a=>mean(a)).sort((a,b)=>a-b);if(!V.length)throw 0
  RPF[r.id]={cells,top:Math.round(V[V.length-1]),hi:V[Math.floor(V.length*.98)]||1}
 }catch(e){RPF[r.id]='fail'}
 if(AT.rad===r.id){delete $('#ly')?.dataset.r;pRadar()}
}
function radPaint(cv,Q){const g=cv.getContext('2d'),w=cv.width/52,h=cv.height/20;g.fillStyle=css('--sea');g.fillRect(0,0,cv.width,cv.height);g.fillStyle=css('--life');for(const [k,a] of Object.entries(Q.cells)){const [x,y]=k.split('|').map(Number);g.globalAlpha=clamp(Math.sqrt(mean(a)/Q.hi),0,1);g.fillRect(x*w,cv.height-(y+1)*h,Math.ceil(w),h-1)}g.globalAlpha=1}

// ---------- listening ----------
const LS={on:false,list:[],all:[],i:0,play:false,c:'',at:0,state:''}
async function atListen(){
 atStop();atTwinOff();Object.assign(AT,{panel:'listen',right:true,s2:'',cmp:false});LS.on=true;atPanel();atLeft();atTime();atLegend()
 if(!LS.all.length||Date.now()-LS.at>9e5){
  LS.state='wait';pListen(P());$('#rX').onclick=atShut
  try{const d=await rq(`{detections(first:120,validSoundscape:true,period:{count:3,unit:"hour"},confidenceGte:0.7){nodes{${CLIPQ}}}}`),seen={}
   // At most two recordings from one station, so that one busy garden does not fill the whole dial.
   LS.all=d.detections.nodes.filter(x=>okClip(x)&&x.station?.coords&&x.certainty!=='unlikely'&&(seen[x.station.id]=(seen[x.station.id]||0)+1)<3);LS.at=Date.now();LS.state=''
  }catch(e){LS.state='fail'}
  if(AT.panel!=='listen')return
 }
 lsFilter();const v=EN?.view();if(LS.list.length&&v){const d=x=>Math.abs(((+x.station.coords.lon-v.lon+540)%360)-180);LS.i=LS.list.indexOf([...LS.list].sort((a,b)=>d(a)-d(b))[0])}
 atPanel();atTime();atDraw();if(LS.list.length)lsTo(LS.i)
}
function lsFilter(){LS.list=LS.all.filter(d=>!LS.c||clean(d.station.country)===LS.c).sort((a,b)=>a.station.coords.lon-b.station.coords.lon);LS.i=clamp(LS.i,0,Math.max(0,LS.list.length-1))}
function lsTo(i,play){
 const n=LS.list.length;if(!n)return;LS.i=(i+n)%n;const d=LS.list[LS.i],c=d.station.coords
 if(play)LS.play=true
 atDial();atDraw();const v=EN?.view();if(v)EN.go({lon:+c.lon,lat:clamp(+c.lat,-55,60),gz:AT.v==='2d'?v.gz:fitGZ()})
 clearTimeout(LS.t);LS.t=setTimeout(()=>{const el=$('#lsC');if(!el||AT.panel!=='listen')return;const k=clipCard(el,d,{atlas:1,place:1,count:[LS.i+1,n],prev:()=>lsTo(LS.i-1),next:()=>lsTo(LS.i+1),onplay:()=>{LS.play=true}});if(LS.play)k.play()},play?60:280)
}
function pListen(el){
 const L=[...new Set(LS.all.map(d=>clean(d.station.country)))].filter(Boolean),nm=c=>T(c,(typeof LTC!=='undefined'&&LTC[c])||c)
 el.innerHTML=atClose(T('Recent recordings, last 3 hours','Nauji įrašai, paskutinės 3 valandos'))+`<h2 tabindex="-1">${T('Listen to the Earth','Klausyk Žemės')}</h2>${LS.state==='wait'?`<p class="soft" role="status">${T('Looking for fresh recordings…','Ieškome naujų įrašų…')}</p>`:LS.state==='fail'||!LS.all.length?recFallback():`<p class="soft">${T('Turn the dial below. Every orange mark is a sound that somebody’s microphone caught.','Suk skalę apačioje. Kiekvienas oranžinis ženklas yra garsas, kurį pagavo kažkieno mikrofonas.')}</p><div id="lsC"></div>${L.length>1?`<label class="fl" for="lsF"><span>${T('Only from','Tik iš')}</span><select id="lsF">${opt('',T('all countries','visų šalių'),LS.c)}${L.sort((a,b)=>nm(a).localeCompare(nm(b),LANG.now)).map(c=>opt(c,nm(c),LS.c)).join('')}</select></label>`:''}<ul class="rL">${rowBtn('arch',T('Search the archive by country and species','Ieškoti archyve pagal šalį ir rūšį'))}</ul>`}`
 bindPlays(el);const f=$('#lsF');if(f)f.onchange=()=>{LS.c=f.value;lsFilter();lsTo(LS.i)}
 el.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{location.hash='radio'})
}
// The dial of an old receiver, with longitudes in place of frequencies and stations where there are recordings.
function atDial(){
 let el=$('#atW');if(!el){el=document.createElement('section');el.className='atW';el.id='atW';el.setAttribute('aria-label',T('Tuning dial','Derinimo skalė'));$('#atB').after(el)}
 const n=LS.list.length,pos=d=>(+d.station.coords.lon+180)/360*100,cur=LS.list[LS.i]
 el.innerHTML=`<div class="wD"><div class="wT">${Array.from({length:73},(_,i)=>`<i class="${i%6?'':'b'}" style="left:${i/72*100}%">${i%12||i===72?'':`<span>${Math.abs(i*5-180)}°${i<36?T(' W',' V'):i>36?T(' E',' R'):''}</span>`}</i>`).join('')}</div>${LS.list.map((d,i)=>`<b class="${i===LS.i?'on':''}" style="left:${pos(d)}%"></b>`).join('')}${cur?`<div class="wN" style="left:${pos(cur)}%"></div>`:''}<input type="range" id="wR" min="0" max="${Math.max(0,n-1)}" value="${LS.i}" aria-label="${T('Tune from west to east','Derinti iš vakarų į rytus')}" aria-valuetext="${cur?clean(cur.station.name)+', '+realName(cur.species):''}"${n?'':' disabled'}></div>`
 const D=el.querySelector('.wD'),R=$('#wR'),near=e=>{const b=D.getBoundingClientRect(),x=clamp((e.clientX-b.left)/b.width*100,0,100);let m=0;LS.list.forEach((d,i)=>{if(Math.abs(pos(d)-x)<Math.abs(pos(LS.list[m])-x))m=i});return m}
 R.oninput=()=>{const i=+R.value;lsTo(i);$('#wR').focus()}
 // The pointer tunes to the closest recording under it, wherever it is on the scale.
 D.onpointerdown=e=>{if(!n)return;e.preventDefault();lsDrag(e,near)}
}
function lsDrag(e,near){let last=-1;const mv=x=>{const i=near(x);if(i!==last){last=i;lsTo(i)}},up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up)};addEventListener('pointermove',mv);addEventListener('pointerup',up);mv(e)}

// ---------- species ----------
function atSpecies(o){
 const same=AT.sp?.sci===o.sci;AT.sp=same?Object.assign(AT.sp,o):{...o};AT.panel='species';AT.right=true;AT.mon=same?AT.mon:null;if(o.from)AT.spBack=o.from
 if(AT.lay==='one'&&!same){EN&&(atTime())}
 atPanel();atLeft();atTime();atDraw();atNeed();atLegend();atSave();P().scrollTop=0;P().querySelector('h2')?.focus({preventScroll:true})
}
async function pSpecies(el){
 const q=AT.sp
 if(!q){el.innerHTML=atClose(T('One species','Viena rūšis'))+`<h2 tabindex="-1">${T('Which species?','Kuri rūšis?')}</h2><p class="soft">${T('Type a name in the search field, or start with one of these.','Įrašyk pavadinimą paieškos laukelyje arba pradėk nuo kurios nors iš šių.')}</p><ul class="rL">${[['Hirundo rustica','Barn swallow','Šelmeninė kregždė'],['Ciconia ciconia','White stork','Baltasis gandras'],['Grus grus','Common crane','Pilkoji gervė'],['Danaus plexippus','Monarch butterfly','Danaidė monarchė'],['Turdus merula','Common blackbird','Juodasis strazdas']].map(([s,e,l])=>`<li><button type="button" class="rB" data-sci="${s}" data-n="${T(e,l)}"><span>${T(e,l)}<small><em>${s}</em></small></span>${goI()}</button></li>`).join('')}</ul>`
  el.querySelectorAll('[data-sci]').forEach(b=>b.onclick=()=>{AT.lay='one';AT.cat='life';atSpecies({sci:b.dataset.sci,name:b.dataset.n});atWorld()});return}
 const loc=Object.keys(SP).find(k=>SP[k].la===q.sci),x=SP[loc],bk=AT.spBack,on=AT.lay==='one'
 if(x)q.name=spName(loc)
 el.innerHTML=atClose(T('Species','Rūšis'))+`${bk?`<button type="button" class="txt bkL" id="spB">${ico('back')} ${T('Back to the recording','Atgal į įrašą')}</button>`:''}<div id="spI"></div><h2 tabindex="-1" id="spN">${q.name||q.sci}</h2><p class="lat">${q.sci}</p>
 ${x?`<dl class="mini"><div><dt>${T('Looks','Išvaizda')}</dt><dd>${T(...x.look)}</dd></div><div><dt>${T('Sound','Garsas')}</dt><dd>${T(...x.sound)}</dd></div><div><dt>${T('Where','Kur gyvena')}</dt><dd>${T(...x.where)}</dd></div></dl>`:'<div id="spD"></div>'}
 <button type="button" class="btn" id="spG">${on?T('Hide the distribution','Slėpti paplitimą'):T('Show distribution','Rodyti paplitimą')}</button>${waySci(q.sci)?`<button type="button" class="ghost" id="spW">${T('Show migration routes','Rodyti migracijos kelius')}</button>`:''}<div id="ly"></div><div id="cmpB"></div>
 <section id="spA" hidden><h3>${T('When it is heard','Kada ji girdima')}</h3><div></div><p class="soft"></p></section>
 <section><h3>${T('Heard this week','Girdėta šią savaitę')}</h3><div id="spR"><p class="soft" role="status">${T('Looking for recordings…','Ieškome įrašų…')}</p></div></section>
 <div class="rA"><a class="txt" href="${loc?'#species?id='+loc:'#species?sci='+encodeURIComponent(q.sci)}">${T('Open in the field guide','Atverti žinyne')}</a><a class="txt" href="https://www.gbif.org/species/${q.key||'search?q='+encodeURIComponent(q.sci)}" target="_blank" rel="noopener">GBIF</a></div>`
 const B=$('#spB');if(B)B.onclick=()=>{const f=AT.spBack;AT.spBack=null;if(AT.lay==='one'){[AT.lay,AT.lay2]=AT.spLay||['',''];AT.cat=LAYS[AT.lay]?.c||''}AT.spLay=null;atSel(f.s,{keepTime:1});AT.h=f.h===hourNow()?null:f.h;atTicked(1);atLeft()}
 $('#spG').onclick=()=>{AT.mon=null;if(AT.lay==='one'){[AT.lay,AT.lay2]=AT.spLay||['',''];AT.spLay=null;atAll()}else{AT.spLay=[AT.lay,AT.lay2];AT.lay2='';AT.lay='one';AT.cat='life';atAll();atWorld()}}
 spSeason();if(on)cmpDraw();const wb=$('#spW');if(wb)wb.onclick=()=>{AT.panel='';AT.spLay=null;Object.assign(AT,{ws:waySci(q.sci),ws2:'',wj:'',wj2:''});atLay('way',{on:1})}
 obsSpecies(q.sci).then(o=>{const bx=$('#spI');if(!bx||AT.sp!==q)return;const i=o.inat&&o.inat.name===q.sci&&o.inat.default_photo,u=airURL(o.bw?.imageUrl||i?.medium_url);if(!u)return;const cr=o.bw?.imageUrl?[obsText(o.bw.imageCredit),o.bw.imageLicense].filter(Boolean).join(', '):obsText(i.attribution);bx.innerHTML=`<figure><img src="${escET(u)}" alt="${escET(q.name||q.sci)}"><figcaption>${escET(cr)}</figcaption></figure>`;bx.querySelector('img').onerror=()=>bx.replaceChildren()}).catch(()=>{})
 try{
  const d=(await rq(`{x:species(scientificName:${JSON.stringify(q.sci)}){id commonName scientificName wikipediaSummary wikipediaUrl stationCount translations(locale:"lt"){commonName wikipediaSummary wikipediaUrl}}}`)).x
  if(d&&AT.sp===q&&$('#spN')){q.id=d.id;if(!x){const t=d.translations?.[0],lt=LANG.now==='lt',own=lt&&t?.wikipediaSummary,sum=obsText(own?t.wikipediaSummary:d.wikipediaSummary),u=airURL(own?t.wikipediaUrl:d.wikipediaUrl)
    q.name=realName(d);$('#spN').textContent=q.name
    const cut=sum.length>260?sum.slice(0,sum.lastIndexOf('. ',300)>120?sum.lastIndexOf('. ',300)+1:260):sum
    $('#spD').innerHTML=sum?`<p${lt&&!own?' lang="en"':''}>${escET(cut)}</p>${sum.length>cut.length?`<details class="fold"><summary>${T('More','Daugiau')}</summary><p${lt&&!own?' lang="en"':''}>${escET(sum.slice(cut.length).trim())}</p></details>`:''}<p class="soft crd">${u?`<a href="${escET(u)}" target="_blank" rel="noopener">Wikipedia</a>`:'Wikipedia'}, CC BY-SA</p>`:''}
   const a=await rq(`{t:timeOfDayDetectionCounts(speciesId:"${d.id}",period:{count:7,unit:"day"}){bins{key count}} detections(first:60,speciesId:"${d.id}",validSoundscape:true,period:{count:7,unit:"day"}){nodes{${CLIPQ}}}}`)
   if(AT.sp!==q||!$('#spR'))return
   const H=Array(24).fill(0);a.t.forEach(z=>z.bins.forEach(b=>{H[Math.floor(b.key)%24]+=b.count}));const m=Math.max(...H),tot=H.reduce((p,c)=>p+c,0)
   if(tot>30){const s=$('#spA');s.hidden=false;s.querySelector('div').innerHTML=`<svg class="stripe g-life" viewBox="0 0 240 40" preserveAspectRatio="none" role="img" aria-label="${T('Detections by hour of the day','Aptikimai pagal paros valandą')}">${H.map((v,i)=>{const h=Math.max(1.5,v/m*40);return `<path d="M${i*10} ${20-h/2}h10.2v${h}h-10.2z"/>`}).join('')}</svg><p class="raX"><span>00:00</span><span>12:00</span><span>24:00</span></p>`;s.querySelector('p.soft').textContent=T(`${fmtInt(tot)} automatic detections worldwide in seven days, by local hour.`,`Automatinių aptikimų pasaulyje per septynias dienas: ${fmtInt(tot)}, pagal vietos laiką.`)}
   const seen=new Set();q.recs=a.detections.nodes.filter(z=>okClip(z)&&z.station?.id).sort((p,c)=>c.confidence-p.confidence).filter(z=>!seen.has(z.station.id)&&seen.add(z.station.id)).slice(0,6);spRecs();atDraw()
  }else if($('#spR')&&AT.sp===q)$('#spR').innerHTML=`<p class="soft">${T('Listening stations do not know this species.','Klausymosi stotys šios rūšies neatpažįsta.')}</p>`
 }catch(e){if(AT.sp===q&&$('#spR'))$('#spR').innerHTML=`<p class="soft">${T('The public stations do not answer now.','Viešos stotys dabar neatsako.')}</p>`}
}
function spRecs(){
 const l=AT.sp.recs,box=$('#spR');if(!box)return
 if(!l.length){box.innerHTML=`<p class="soft">${T('No public recordings in the last seven days.','Per paskutines septynias dienas viešų įrašų nėra.')}</p>`;return}
 box.innerHTML=`<ul class="spRow">${l.slice(0,4).map((d,i)=>{const s=realAdd(d.station);return `<li><button type="button" class="play" data-hear="${i}" aria-expanded="false" aria-label="${T('Hear the recording','Klausyti įrašo')}: ${s.name}">${PLAY}</button><button type="button" class="nm" data-st="${s.id}"><b>${s.name}</b><em>${T(s.cen,s.clt)}, ${dayName(s,Date.parse(d.timestamp)/HOUR)}</em></button><span></span></li>`}).join('')}</ul>`
 box.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{if(AT.lay==='one')AT.lay='';atSel(b.dataset.st,{fly:1})})
 box.querySelectorAll('[data-hear]').forEach(q=>q.onclick=()=>{const li=q.closest('li'),was=li.nextElementSibling?.classList.contains('clipL');box.querySelectorAll('.clipL').forEach(x=>x.remove());box.querySelectorAll('[data-hear]').forEach(x=>{x.setAttribute('aria-expanded','false');x.innerHTML=PLAY});clipStop();if(was)return;q.setAttribute('aria-expanded','true');q.innerHTML=ico('close');const n=document.createElement('li');n.className='clipL';li.after(n);clipCard(n,l[q.dataset.hear],{atlas:1,place:1}).play()})
}
// What the months say, in one sentence under the button.
function spSeason(){
 const el=$('#ly'),q=AT.sp;if(!el||!q)return
 if(AT.lay!=='one'){el.innerHTML='';return}
 if(!q.n){el.innerHTML=`<p class="soft" role="status">${q.none?T('GBIF does not know this name.','GBIF šio pavadinimo nežino.'):q.fail?T('GBIF does not answer now.','GBIF dabar neatsako.'):T('Reading documented records…','Skaitomi užfiksuoti įrašai…')}</p>`;return}
 const t=q.n.reduce((a,b)=>a+b,0),m=AT.mon
 el.innerHTML=`<p class="soft">${m==null?T(`${fmtInt(t)} documented records. Press play to go through the months.`,`Užfiksuotų įrašų: ${fmtInt(t)}. Paspausk paleidimo mygtuką ir pereik per mėnesius.`):T(`${monthName(m)}: ${fmtInt(q.n[m])} records, ${Math.round(q.n[m]/t*100)}% of the year.`,`${monthName(m)}: įrašų ${fmtInt(q.n[m])}, tai ${Math.round(q.n[m]/t*100)} % visų metų.`)} ${T('This is where the species was documented, not a route.','Matyti, kur rūšis užfiksuota, o ne kuriuo keliu ji skrido.')}</p>`
}

// ---------- a place: what is known, what is missing, what a person could do ----------
const PC={}
function atSpot(p,o={}){
 atStop();atTwinOff();atDid('move');Object.assign(AT,{at:{lat:+(+p.lat).toFixed(3),lon:+(+p.lon).toFixed(3),name:p.name||''},panel:'place',right:true,s:'',s2:'',area:null,h:null,cmp:false});APP.mode='real'
 atPanel();atTime();atLeft();atDraw();if(!o.stay)atGo({lon:p.lon,lat:p.lat,gz:Math.max(11.3,atSteps()[2]+.4)});atSave();P().querySelector('h2')?.focus({preventScroll:true})
}
async function pPlace(el){
 const p=AT.at,key=p.lat+','+p.lon,f=countryAt(p.lon,p.lat)
 const c=PC[key]??={};if(AT.area)return pArea(el)
 const draw=()=>{if(AT.at!==p||!$('#plV'))return;$('#plV').innerHTML=plRows(c);$('#plT').textContent=plTime(p);bindPl(c)}
 el.innerHTML=atClose(T('Place','Vieta'))+`<h2 tabindex="-1">${p.name||`${p.lat.toFixed(2)}, ${p.lon.toFixed(2)}`}</h2><p class="soft rS" id="plT">${plTime(p)}</p><div id="plV">${plRows(c)}</div>
 <ul class="rL">${rowBtn('area',T('Measure an area around it','Pamatuoti plotą aplink'))}</ul>
 <section class="help"><h3>${T('Help complete the picture','Padėk papildyti vaizdą')}</h3><div class="rA"><a class="txt" href="#coverage">${T('Check coverage','Patikrinti, kas jau yra')}</a><a class="txt" href="#recorder">${T('Connect an existing sensor','Prijungti turimą jutiklį')}</a><a class="txt" href="#host">${T('Host a station','Priimti stotį')}</a><a class="txt" href="#build">${T('Build a station','Pasigaminti stotį')}</a></div></section>`
 el.querySelector('[data-go=area]').onclick=()=>{AT.area={r:AT.lvl>2?2:20,a:{lat:p.lat,lon:p.lon}};atPanel();atDraw()};bindPl(c)
 if(c.done)return
 const J=[
  loadNear(p,.35).then(l=>{c.st=l.filter(s=>s.away<60).slice(0,40);p.tz??=c.st[0]?.tz;atDraw()}).catch(()=>{c.stF=1}),
  getJ(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${p.lat}&longitude=${p.lon}&current=pm2_5,pm10,nitrogen_dioxide&timezone=auto`).then(j=>{c.air=j.current;p.tz=j.timezone}).catch(()=>{c.airF=1}),
  getJ(`https://api.gbif.org/v1/occurrence/search?geoDistance=${p.lat},${p.lon},10km&year=2021,2026&limit=0&taxonKey=1&facet=basisOfRecord`).then(j=>{c.rec=j.count}).catch(()=>{c.recF=1})]
 J.forEach(j=>j.then(draw));await Promise.all(J);c.done=!c.stF&&!c.airF&&!c.recF;draw();atTime()
}
const plTime=p=>{const f=countryAt(p.lon,p.lat),h=atHour(),t=p.tz?`${localClock(p,Date.now()/HOUR)}, `:'';return `${f?landName(f.c,f.n)+'. ':''}${t}${dayWords(p,h).toLowerCase()}.`}
// Five questions people bring to a place. Each one gets an outcome: enough data, uncertain, or a gap that somebody has confirmed.
function plTopics(c){
 const W=T('Asking…','Klausiama…'),near=c.st||[],k3=near.filter(s=>s.away<3),k10=near.filter(s=>s.away<10),k25=near.filter(s=>s.away<25),sens=k3.filter(s=>s.sens),d=s=>s.away<1?T('less than 1 km','mažiau nei 1 km'):Math.round(s.away)+' km',one=k25[0]
 return [
  {id:'life',n:T('Birds and wildlife','Paukščiai ir gyvūnai'),r:!c.st&&!c.stF?'':k3.length||k10.length>2?'a':'b',t:c.stF?T('The stations do not answer now.','Stotys dabar neatsako.'):!c.st?W:k3.length?T(`${k3.length} live ${k3.length>1?'stations':'station'} within 3 km.`,`Veikiančių stočių 3 km spinduliu: ${k3.length}.`):k10.length>2?T(`${k10.length} live stations within 10 km, the closest ${d(k10[0])} away. Good for the city, too far for one street.`,`Veikiančių stočių 10 km spinduliu: ${k10.length}, artimiausia už ${d(k10[0])}. Miestui tinka, vienai gatvei per toli.`):one?T(`The closest live station is ${d(one)} away. Too far for this street.`,`Artimiausia veikianti stotis už ${d(one)}. Šiai gatvei per toli.`):T('No live BirdWeather station within 25 km. Other networks may work here.','25 km spinduliu veikiančios „BirdWeather“ stoties nėra. Čia gali veikti kiti tinklai.'),x:c.rec!=null?T(`People documented ${fmtInt(c.rec)} animals within 10 km since 2021 (GBIF).`,`Nuo 2021 m. 10 km spinduliu žmonės užfiksavo gyvūnų: ${fmtInt(c.rec)} (GBIF).`):''},
  {id:'sound',n:T('Noise','Triukšmas'),r:!c.st&&!c.stF?'':'b',t:!c.st&&!c.stF?W:sens.length?T(`${sens.length} uncalibrated sound ${sens.length>1?'sensors':'sensor'} within 3 km. Good for rhythm, not for decibel limits.`,`Nekalibruotų garso jutiklių 3 km spinduliu: ${sens.length}. Tinka ritmui, bet ne decibelų riboms.`):T('No open sound sensor found here. The city may have a noise map or its own meters.','Atviro garso jutiklio čia neradome. Miestas gali turėti triukšmo žemėlapį arba savo matuoklius.')},
  {id:'light',n:T('Light at night','Šviesa naktį'),r:'b',t:T('ETERIS sees it only from space. The city may keep a register of its street lamps.','ETERIS ją mato tik iš kosmoso. Miestas gali turėti savo gatvių žibintų registrą.')},
  {id:'air',n:T('Air quality','Oro kokybė'),r:c.air||c.airF?'b':'',t:c.airF?T('The model does not answer now.','Modelis dabar neatsako.'):c.air?T(`Model: PM2.5 ${fmtNum('pm',c.air.pm2_5)} µg/m³, NO₂ ${fmtNum('no2',c.air.nitrogen_dioxide)} µg/m³ for the whole district.`,`Modelis: PM2.5 ${fmtNum('pm',c.air.pm2_5)} µg/m³, NO₂ ${fmtNum('no2',c.air.nitrogen_dioxide)} µg/m³ visam rajonui.`):W},
  {id:'radio',n:T('Radio waves','Radijo bangos'),r:'b',t:T('No open network publishes radio levels. Ask the national regulator first.','Atviro tinklo, kuris skelbtų radijo bangų stiprumą, nėra. Pirmiausia klausk ryšių tarnybos.')}]
}
const RES={a:['Usable data','Tinkami duomenys'],b:['Uncertain','Neaišku'],c:['Confirmed gap','Patvirtinta spraga']}
function plRows(c){
 const G=c.gap||{};return `<ul class="kn">${plTopics(c).map(t=>{const r=G[t.id]?'c':t.r;return `<li><details name="kn"${c.open===t.id?' open':''} data-t="${t.id}"><summary><span>${t.n}</span>${r?`<em class="o${r}">${T(...RES[r])}</em>`:''}</summary><div><p>${t.t}</p>${t.x?`<p>${t.x}</p>`:''}${plActs(t,r,c)}</div></details></li>`}).join('')}</ul>`
}
const OTHER={life:[['GBIF','https://www.gbif.org/occurrence/search'],['xeno-canto','https://xeno-canto.org'],['eBird','https://ebird.org/explore']],sound:[['Smart Citizen','https://smartcitizen.me/kits'],['openSenseMap','https://opensensemap.org']],light:[['Globe at Night','https://globeatnight.org'],['My Sky at Night','https://www.myskyatnight.com']],air:[['OpenAQ','https://explore.openaq.org'],['Sensor.Community','https://maps.sensor.community'],['openSenseMap','https://opensensemap.org']],radio:[['OpenCelliD','https://opencellid.org'],['KiwiSDR','http://kiwisdr.com/.public/']]}
function plActs(t,r,c){
 const B=(g,x)=>`<button type="button" class="txt" data-pl="${g}" data-t="${t.id}">${x}</button>`,A=(h,x)=>`<a class="txt" href="${h}"${h[0]==='#'?'':' target="_blank" rel="noopener"'}>${x}</a>`
 if(r==='a')return `<div class="rA">${B('open',T('Open the closest station','Atverti artimiausią stotį'))}${A('#network',T('Plan a study with it','Suplanuoti tyrimą'))}${A('#lesson',T('Use it in class','Panaudoti pamokoje'))}</div>`
 if(r==='c')return `<p>${T('Existing equipment comes first. New parts only for what is still missing.','Pirmiausia panaudok tai, kas jau yra. Naujų dalių reikia tik tam, ko vis dar trūksta.')}</p><div class="rA">${A('#recorder',T('Connect what you have','Prijungti turimą įrangą'))}${A(ISSUE,T('Ask to borrow','Paprašyti pasiskolinti'))}${A('#build',T('Build the missing module','Pasigaminti trūkstamą modulį'))}${A('#host',T('Host a station','Priimti stotį'))}${B('undo',T('Not sure any more','Nebesu tikras'))}</div>`
 return `<p class="soft">${T('Look here before buying anything:','Prieš ką nors pirkdamas, pažiūrėk čia:')} ${(OTHER[t.id]||[]).map(([n,u])=>`<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join(', ')}.</p><div class="rA">${t.id==='light'?B('glow',T('See it from space','Pamatyti iš kosmoso')):t.id==='air'?B('pm',T('See the model','Pamatyti modelį')):t.id==='life'&&c.st?.length?B('open',T('Open the closest station','Atverti artimiausią stotį')):''}${B('gap',T('I checked, nothing is there','Patikrinau, nieko nėra'))}</div>`
}
function bindPl(c){
 $('#plV').querySelectorAll('details').forEach(d=>d.ontoggle=()=>{if(d.open)c.open=d.dataset.t;else if(c.open===d.dataset.t)c.open=''})
 $('#plV').querySelectorAll('[data-pl]').forEach(b=>b.onclick=()=>{const t=b.dataset.t,g=b.dataset.pl;if(g==='open')return atSel(c.st[0].id,{fly:1});if(g==='glow'||g==='pm'){atLay(g,{on:1});AT.panel='place';atPanel();return}
  c.gap={...c.gap,[t]:g==='gap'};$('#plV').innerHTML=plRows(c);bindPl(c);$(`#plV [data-t="${t}"] summary`).focus()})
}

// ---------- an area, and a second one of the same size ----------
const circle=(c,r)=>Array.from({length:65},(_,i)=>{const a=i/64*2*Math.PI;return [c.lon+r/111.32/Math.cos(c.lat*RAD)*Math.sin(a),c.lat+r/110.57*Math.cos(a)]})
const areaF=()=>AT.area?[AT.area.a,AT.area.b].filter(Boolean).map(c=>({type:'Feature',properties:{},geometry:{type:'Polygon',coordinates:[circle(c,AT.area.r)]}})):[]
const areaIn=c=>Object.values(REAL.st).filter(s=>s.lat!=null&&s.now&&kmTo(c,s)<=AT.area.r)
function areaPick(ll){AT.area.pick=false;AT.area.b={lat:ll.lat,lon:ll.lng};atPanel();atDraw();areaLoad(AT.area.b)}
async function areaLoad(c){const A=AT.area;A.w=(A.w||0)+1;try{const r=A.r/111*1.05,d=await rq(`{q:stations(first:120,${boxQ(c.lat,c.lon,r)},period:{count:1,unit:"day"}){nodes{${METAQ} ${NOWQ}}}}`);d.q.nodes.filter(n=>n.coords).map(realAdd)}catch(e){A.f=1}A.w--;if(AT.area===A){atPanel();atDraw()}}
function pArea(el){
 const A=AT.area,cs=[A.a,A.b].filter(Boolean),S=cs.map(areaIn),av=(l,k)=>{const v=l.map(s=>s.now?.[k]).filter(x=>x!=null);return v.length?{v:mean(v),n:v.length}:null},cell=(l,k)=>{const q=av(l,k);return q?`${fmtVal(k,q.v)}<small>${T(`${q.n} st.`,`${q.n} st.`)}</small>`:'<span class="soft">–</span>'}
 const row=(t,f)=>`<div><dt>${t}</dt>${cs.map((c,i)=>`<dd>${f(S[i],c)}</dd>`).join('')}</div>`
 const few=S.some(l=>l.length<3),over=A.b&&kmTo(A.a,A.b)<A.r*2
 el.innerHTML=atClose(T('Area','Plotas'))+`<h2 tabindex="-1">${A.b?T('Two equal areas','Du vienodi plotai'):AT.at.name||T('An area','Plotas')}</h2>
 <label class="fl" for="arR"><span>${T('Radius','Spindulys')} <b>${String(A.r).replace('.',T('.',','))} km</b></span><input class="rng" type="range" id="arR" min="0" max="8" value="${[.5,1,2,5,10,20,30,50,80].indexOf(A.r)}"></label>
 <dl class="pf c${cs.length}">${cs.length>1?`<div class="hh"><dt></dt><dd><b>A</b></dd><dd><b>B</b></dd></div>`:''}${row(T('Size','Dydis'),()=>fmtInt(Math.round(Math.PI*A.r**2))+' km²')}${row(T('Live stations','Veikiančios stotys'),l=>l.length)}${row(T('Bird calls, last hour','Paukščių balsai, paskutinė valanda'),l=>cell(l,'birds'))}${row(T('Species, last hour','Rūšys, paskutinė valanda'),l=>cell(l,'species'))}${row(T('Sound level','Garso lygis'),l=>cell(l,'sound_r'))}${row(T('Temperature','Temperatūra'),l=>cell(l,'temp'))}</dl>
 ${A.w?`<p class="soft" role="status">${T('Asking for the stations here…','Ieškome čia veikiančių stočių…')}</p>`:few?`<p class="gapT">${A.b?T('At least one area has fewer than three stations. Do not compare the numbers, compare what is missing.','Bent viename plote mažiau nei trys stotys. Nelygink skaičių, lygink, ko trūksta.'):T('Fewer than three stations. This says something about the stations, not about the whole area.','Mažiau nei trys stotys. Tai pasako apie stotis, bet ne apie visą plotą.')}</p>`:`<p class="soft">${T('Means of stations with different microphones. Similar size does not make two areas comparable: check the land use, too.','Skirtingų mikrofonų vidurkiai. Vien vienodas dydis nereiškia, kad plotus galima lyginti: pažiūrėk ir kas juose yra.')}</p>`}
 ${over?`<p class="gapT">${T('The two circles overlap, so some stations count twice.','Apskritimai persidengia, todėl kai kurios stotys įskaičiuotos du kartus.')}</p>`:''}<ul class="rL">${rowBtn('b',A.pick?T('Click the centre of the second area','Spustelėk antro ploto centrą'):A.b?T('Move the second area','Perkelti antrą plotą'):T('Compare with a second area','Palyginti su antru plotu'),'',A.pick?'on':'')}${rowBtn('back',T('Back to the place','Atgal į vietą'))}</ul><div class="rA"><button type="button" class="txt" data-go="csv"${S[0].length?'':' disabled'}>CSV</button><span role="status" id="stM"></span></div>`
 $('#arR').onchange=e=>{A.r=[.5,1,2,5,10,20,30,50,80][+e.target.value];atPanel();atDraw();$('#arR').focus();cs.forEach(areaLoad);const v=EN.view();EN.go({lon:A.a.lon,lat:A.a.lat,gz:Math.log2(atFree().h/(A.r*2.6/111)*360/512)})}
 el.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>({b:()=>{A.pick=!A.pick;pArea(el);$('#rX').onclick=atShut},back:()=>{AT.area=null;atPanel();atDraw()},csv:()=>{const now=new Date().toISOString();save('eteris-area.csv',[['area','centre_lat','centre_lon','radius_km','station_id','station','lat','lon','km_from_centre','bird_calls_last_hour','species_last_hour','sound_dB_uncalibrated','temperature_C','retrieved_utc','source'],...S.flatMap((l,i)=>l.map(s=>['AB'[i],cs[i].lat,cs[i].lon,A.r,'BirdWeather '+s.bw,s.name,s.lat,s.lon,kmTo(cs[i],s).toFixed(2),s.now.birds??'',s.now.species??'',s.now.sound_r??'',s.now.temp??'',now,'https://www.birdweather.com']))].map(r=>r.map(obsCsvCell).join(',')).join('\n'));$('#stM').textContent=T('Saved.','Išsaugota.')}})[b.dataset.go]())
 if(!A.once){A.once=1;areaLoad(A.a);EN.go({lon:A.a.lon,lat:A.a.lat,gz:Math.log2(atFree().h/(A.r*2.6/111)*360/512)})}
}

// ---------- help and settings ----------
function pHelp(el){
 const tg=(k,t,s)=>`<label class="tg"><input type="checkbox" data-set="${k}"${ASET[k]?' checked':''}><span>${t}<small>${s}</small></span></label>`
 el.innerHTML=atClose()+`<h2 tabindex="-1">${T('Help and settings','Pagalba ir nuostatos')}</h2>${tg('still',T('Less motion','Mažiau judesio'),T('The globe jumps instead of gliding and the birds stand still.','Gaublys peršoka iškart, o paukščiai stovi vietoje.'))}${tg('low',T('Save data','Taupyti duomenis'),T('Lower resolution, no street map until you choose one.','Mažesnė raiška, gatvių žemėlapis nekraunamas.'))}${tg('plain',T('Simpler picture','Paprastesnis vaizdas'),T('Flat marks and outlines only. Helps older computers.','Tik plokšti ženklai ir kontūrai. Padeda senesniems kompiuteriams.'))}${AT.gpu&&EN?.lite&&location.protocol!=='file:'||ASET.full?tg('full',T('Full globe anyway','Vis tiek rodyti visą gaublį'),T('This browser draws without a graphics card, so the light globe is shown. The full one may be slow.','Ši naršyklė piešia be vaizdo plokštės, todėl rodomas lengvas gaublys. Visas gaublys gali veikti lėtai.')):''}
 <h3>${T('Source of the stations','Kokias stotis rodyti')}</h3><div class="atSeg wide" role="group">${[['real',T('Public stations','Viešos stotys')],['demo',T('ETERIS demonstration','ETERIS demonstracija')]].map(([k,t])=>`<button type="button" data-src="${k}" aria-pressed="${atMode()===k}">${t}</button>`).join('')}</div>
 <h3>${T('Mouse and keyboard','Pelė ir klaviatūra')}</h3><dl class="keys"><div><dt>${T('Wheel','Ratukas')}</dt><dd>${T('World, continent, country, city, station','Pasaulis, žemynas, šalis, miestas, stotis')}</dd></div><div><dt>${T('Drag','Tempimas')}</dt><dd>${T('Turn the globe','Sukti gaublį')}</dd></div><div><dt>/</dt><dd>${T('Search','Paieška')}</dd></div><div><dt>← ↑ → ↓</dt><dd>${T('Turn the globe','Sukti gaublį')}</dd></div><div><dt>+ −</dt><dd>${T('One scale in or out','Keisti po vieną mastelį')}</dd></div><div><dt>0</dt><dd>${T('Whole world','Visas pasaulis')}</dd></div><div><dt>Esc</dt><dd>${T('Close the panel','Užverti skydelį')}</dd></div></dl>
 <ul class="rL">${rowBtn('intro',T('Show the first steps again','Vėl parodyti pirmus žingsnius'))}${rowBtn('expo',T('Reset for the next visitor','Atstatyti kitam lankytojui'),T('For exhibitions. Clears choices and stops sound.','Parodoms. Išvalo pasirinkimus ir sustabdo garsą.'))}</ul>
 <p class="soft">${T('Satellite maps by country, your own stream and other older tools:','Palydovų žemėlapiai, tavo transliacija ir kiti ankstesni įrankiai:')} <a href="#layers">${T('sensor map','jutiklių žemėlapis')}</a>, <a href="#radio">${T('stations by country','stotys pagal šalį')}</a>, <a href="#live">${T('your stream','tavo transliacija')}</a>.</p><p class="soft crd">${T('Map','Žemėlapis')}: <a href="https://maplibre.org" target="_blank" rel="noopener">MapLibre</a>, <a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a>, © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>, Natural Earth</p>`
 el.querySelectorAll('[data-set]').forEach(c=>c.onchange=()=>{ASET[c.dataset.set]=c.checked;asetSave();if(c.dataset.set==='full')return route(true);if(EN)loadGeo().then(()=>{EN?.paint();atDraw();atLegend();atTilt();atMove()})})
 el.querySelectorAll('[data-src]').forEach(b=>b.onclick=()=>{atSource(b.dataset.src);AT.panel='help';atPanel()})
 el.querySelector('[data-go=intro]').onclick=()=>{AT.panel='';atPanel();atHint(1)}
 el.querySelector('[data-go=expo]').onclick=atReset
}
function atReset(){clipStop();stopClip();atClear();LS.play=false;LS.c='';AT.v!=='globe'&&atView('globe');AT.left=AT.right=true;AT.back=[];ASET.seen=false;hintN=0;AT.cam=null;atAll();EN?.go({...HOMEV,gz:fitGZ()});atHint()}
document.addEventListener('keydown',e=>{
 if(!AT.on||e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)&&e.key!=='Escape')return
 if(e.key==='/'){e.preventDefault();$('#atQ').focus()}
 else if(e.key==='0'&&AT.v!=='data')atWorld()
 else if(e.key==='Escape'){if(!ASET.seen&&!$('#atN').hidden){ASET.seen=true;asetSave();atHint()}else if(AT.cmp){AT.cmp=false;atPanel()}else if(P()?.dataset.open)atShut()}
})
// In a gallery the screen returns to its first state after a quiet while. Open the page with ?expo=1.
let expoT=0;const EXPO=new URLSearchParams(location.search).has('expo')
if(EXPO)for(const n of ['pointerdown','keydown','wheel'])addEventListener(n,()=>{clearTimeout(expoT);expoT=setTimeout(()=>{if(AT.on)atReset();else location.hash='home'},12e4)},{passive:true})
