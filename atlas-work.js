// ETERIS · the data workspace of the Atlas: the question in one sentence, the hours, the species and the method, over the same place and time.
const WK={tab:'link',auto:false,a:'',b:'',s:''}
const layOfSig=k=>({birds:'birds',species:'species',bats:'bats',insects:'insects',sound:'sound',sound_r:'sound',light:'light',light_r:'light',rwifi:'radio',pm:'pm',temp:'temp',wind:'wind'})[k]||''
const sigOfLay=k=>{const L=LAYS[k];return !L?'':L.k==='mod'?(['pm','temp','wind'].includes(L.sig)?L.sig:''):L.k==='net'?(layReal(k)?L.sig:L.dsig||L.sig):k==='rain'?'rain':''}
// Opens with what the globe was showing: the same station, layers and hour.
function atData(){
 const D=$('#atD');D.hidden=false;const q=curRoute().p,v=[AT.lay,AT.lay2].map(sigOfLay).filter(Boolean),life=v.find(k=>SIG[k].g==='life'),other=v.find(k=>k!==life)
 if(q.a&&SIG[q.a]&&!WK.on){PT.a=q.a;if(SIG[q.b])PT.b=q.b;if([1,7,14,30,365].includes(+q.d))PT.d=+q.d;PT.end=/^\d{4}-\d\d-\d\d$/.test(q.e||'')?q.e:'';if(q.with!=null)PT.s2=q.with}
 else{if(life)PT.b=life;if(other)PT.a=other;if(life&&!other&&PT.a===life)PT.a='sound';if(AT.span>24)PT.d=AT.span/24;if(AT.s2)PT.s2=AT.s2;else if(PT.s2!=='before')PT.s2=''}
 WK.on=1;WK.auto=!AT.s;WK.d0=PT.d;WK.sp0=AT.span;if(AT.s)APP.s=AT.s
 D.innerHTML=`<div class="dM"><div class="atSeg tabs" role="tablist">${[['link',T('Patterns','Ryšiai')],['hours',T('Hours','Valandos')],['who',T('Species','Rūšys')],['how',T('Sources and method','Šaltiniai ir metodas')]].map(([k,t])=>`<button type="button" role="tab" data-tab="${k}" aria-selected="${WK.tab===k}">${t}</button>`).join('')}</div><div id="dV" role="tabpanel"></div></div>
 <aside class="dG"><button type="button" class="gB" id="dB" aria-label="${T('Back to the globe','Atgal į gaublį')}"><canvas id="dC"></canvas></button><div id="dI"></div></aside>`
 D.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{WK.tab=b.dataset.tab;D.querySelectorAll('[data-tab]').forEach(x=>x.setAttribute('aria-selected',String(x===b)));dataTab()})
 $('#dB').onclick=()=>atView('globe')
 const v0=EN?.view()||AT.cam||HOMEV;WK.g?.dispose();WK.g=pixGlobe($('#dC'),{lon:v0.lon,lat:clamp(v0.lat,-50,60),hour:atHour()})
 dataTab(1)
}
async function dataTab(first){
 const box=$('#dV');if(!box)return;D_scroll();clipStop()
 if(WK.tab==='link'||first&&!AT.s){const go=patternsView({s:AT.s||undefined,m:atMode()==='demo'?'demo':undefined,a:PT.a,b:PT.b,d:PT.d,s2:PT.s2||undefined,e:PT.end},box);await go;if(WK.tab==='link')return}
 if(!$('#dV')||!PT.s)return
 const s=netBy(PT.s);box.innerHTML=`<p class="soft" role="status">${T('Reading the hours…','Skaitomos valandos…')}</p>`
 try{if(s?.real||/^bw/.test(PT.s)){await realMeta(PT.s);await loadHours(netBy(PT.s),windowOf(netBy(PT.s)).days)}}catch(e){box.innerHTML=`<p>${T('The station does not answer now.','Stotis dabar neatsako.')}</p>`;return}
 if(!box.isConnected)return;({hours:dHours,who:dWho,how:dHow})[WK.tab]?.(box,netBy(PT.s));dataSide()
}
const D_scroll=()=>{const d=$('#atD');if(d)d.scrollTop=0}
document.addEventListener('eteris-pattern',()=>{if(!AT.on||AT.v!=='data')return
 // The cursor of the figure and the hour of the globe are the same moment.
 const s=netBy(PT.s),{from,to}=windowOf(s);if(AT.h!=null&&AT.h>=from&&AT.h<=to&&stepH()===1&&!PT.avg&&WK.seen!==AT.h){WK.seen=AT.h;const r=$('#pT');if(r){r.value=AT.h-from;r.dispatchEvent(new Event('input'))}}
 dataSide()})
document.addEventListener('input',e=>{if(e.target.id==='pT'&&AT.on&&AT.v==='data')dataMoment(+e.target.value)})
document.addEventListener('pointermove',e=>{if(AT.on&&AT.v==='data'&&e.target.closest?.('#pFig .stripe')&&ptAt!=null)dataMoment(ptAt)},{passive:true})
function dataMoment(i){const s=netBy(PT.s);if(!s||PT.avg||PT.d>14)return;AT.h=Math.min(windowOf(s).from+i,hourNow());WK.seen=AT.h;WK.g?.hour(AT.h);const t=$('#dT');if(t)t.textContent=dataWhen(s)}
const dataWhen=s=>{const h=AT.h??(WK.tab==='link'&&ptAt!=null&&PT.d<=14&&!PT.avg?Math.min(windowOf(s).from+ptAt,hourNow()):hourNow());return `${dayName(s,h)}, ${localClock(s,h)}, ${dayWords(s,h).toLowerCase()}`}
function dataSide(){
 const el=$('#dI'),s=netBy(PT.s);if(!el||!s)return
 const t=PT.s2&&PT.s2!=='before'?netBy(PT.s2):null
 WK.g?.marks([s,t].filter(x=>x?.lat!=null).map((x,i)=>({lon:x.lon,lat:x.lat,w:11,on:!i})));if(s.lat!=null&&WK.s!==PT.s){WK.s=PT.s;WK.g?.go(s.lon,clamp(s.lat,-50,60))}
 el.innerHTML=`<h2 class="h3">${cityName(s)}</h2><p class="soft">${s.real?`${T('Public station','Vieša stotis')} ${qt(s.name)}, ${countryName(s)}.`:`${countryName(s)}. ${T('Demonstration.','Demonstracija.')}`}</p><p class="soft" id="dT">${dataWhen(s)}</p>${t?`<p class="soft">${T('Compared with','Palyginta su')} <b>${cityName(t)}</b>.</p>`:''}<div class="rA"><button type="button" class="txt" id="dO">${T('Open on the globe','Atverti gaublyje')}</button><a class="txt" href="#example">${T('A worked example','Išsamus pavyzdys')}</a></div>`
 $('#dO').onclick=()=>{AT.s=PT.s;WK.auto=false;atView('globe')}
}
// Back to the map with everything that was chosen here.
function atFromData(){
 const s=PT.s;WK.g?.dispose();WK.g=null
 if(s&&(!WK.auto||s!==WK.s0)){if(!(WK.auto&&!AT.s)){AT.s=s;APP.mode=/^bw/.test(s)?'real':'demo'}}
 if(AT.s){AT.s2=PT.s2&&PT.s2!=='before'?PT.s2:'';AT.panel=AT.panel==='place'?'':AT.panel;const l=layOfSig(PT.b),m=layOfSig(PT.a);if(l&&(AT.lay||AT.lay2||PT.b!=='birds')){AT.lay=l;AT.lay2=m!==l&&outlineOk(m)&&outlineOk(l)?m:'';AT.cat=LAYS[l].c}
  if(PT.d!==WK.d0)AT.span={7:168,14:336,30:720}[PT.d]||24;if(AT.h!=null&&AT.h<hourNow()-AT.span+1)AT.h=null}
 atLeft();atDraw();atNeed();atLegend();if(AT.s&&!AT.s2&&netBy(AT.s)?.lat!=null)setTimeout(()=>{const x=netBy(AT.s);if(AT.v!=='data'&&x)EN?.go({lon:x.lon,lat:x.lat,gz:Math.max(EN.view().gz,AT.v==='2d'?0:fitGZ())})},60)
 if(AT.s2)setTimeout(atPairView,60)
}

// ---------- hours: every signal and every number ----------
function dHours(box,s){
 const {from,to}=windowOf(s),l=s.real?sigsOf(s):SIGS,n=to-from+1
 box.innerHTML=`<div class="dH"><h2 class="h3">${T('Every hour, every signal','Kiekviena valanda, kiekvienas signalas')}</h2>${s.real?realTag():demoTag(1)}<button type="button" class="ghost" id="dCsv">${T('Download CSV','Atsisiųsti CSV')}</button><span role="status" id="dS"></span></div><div id="dX"></div>
 <div class="tbW" tabindex="0" role="region" aria-label="${T('Hourly values','Valandinės reikšmės')}"><table class="tb"><thead><tr><th scope="col">${T('Local time','Vietos laikas')}</th>${l.map(k=>`<th scope="col">${sigName(k)}<small>${T(...SIG[k].unit)||'&nbsp;'}</small></th>`).join('')}</tr></thead><tbody>${Array.from({length:Math.min(n,336)},(_,i)=>{const h=to-i,d=localDate(s,h);return `<tr${h===AT.h?' class="on"':''} data-h="${h}"><th scope="row">${dayTxt(d,1)} ${localClock(s,h)}</th>${l.map(k=>{const v=netVal(s,k,h);return `<td${v==null?' class="nn"':''}>${v==null?'·':fmtNum(k,v)}</td>`}).join('')}</tr>`}).join('')}</tbody></table></div><p class="soft">${T('A dot means no reading. Times are local to the station; the file holds UTC as well.','Taškas reiškia, kad duomenų nėra. Laikas vietinis, o faile yra ir UTC.')} ${s.real?movedText(s,windowOf(s).days):''}</p>`
 waves($('#dX'),{s,sigs:l,to,hours:n,at:AT.h!=null&&AT.h>=from&&AT.h<=to?AT.h-from:n-1,groups:true,sh:26,onmove:h=>{AT.h=h;WK.g?.hour(h);const t=$('#dT');if(t)t.textContent=dataWhen(s);box.querySelector('tr.on')?.classList.remove('on');const r=box.querySelector(`tr[data-h="${h}"]`);if(r){r.classList.add('on');const w=box.querySelector('.tbW');w.scrollTop=r.offsetTop-w.clientHeight/2}}})
 $('#dCsv').onclick=()=>{csvDown(s,l,from,to);$('#dS').textContent=T('Saved.','Išsaugota.')}
}
// ---------- species of the period ----------
function dWho(box,s){
 const {from,to}=windowOf(s),M=new Map();let hrs=0
 for(let h=from;h<=to;h++){if(s.real){const e=s.H.get(h);if(!e?.on)continue;hrs++;for(const x of e.list){const q=M.get(x.sp.scientificName)||{sp:x.sp,n:0,h:0,d:new Set(),by:Array(24).fill(0)};q.n+=x.n;q.h++;q.d.add(dayName(s,h));q.by[Math.floor(localHour(s,h))]+=x.n;M.set(x.sp.scientificName,q)}}else{if(netVal(s,'birds',h)==null)continue;hrs++;for(const x of heardAt(s,h)){const k=SP[x.id].la,q=M.get(k)||{id:x.id,n:0,h:0,d:new Set(),by:Array(24).fill(0)};q.n+=x.n;q.h++;q.d.add(dayName(s,h));q.by[Math.floor(localHour(s,h))]+=x.n;M.set(k,q)}}}
 const l=[...M.entries()].sort((a,b)=>b[1].d.size-a[1].d.size||b[1].n-a[1].n),nm=q=>q.sp?realName(q.sp):spName(q.id)
 box.innerHTML=`<div class="dH"><h2 class="h3">${T(`${l.length} species in ${hrs} working hours`,`Rūšių: ${l.length}, veikta valandų: ${hrs}`)}</h2>${s.real?realTag():demoTag(1)}<button type="button" class="ghost" id="dCsv">${T('Download CSV','Atsisiųsti CSV')}</button><span role="status" id="dS"></span></div><p class="soft">${T('Sorted by the number of days, because one restless bird can fill an hour. Names seen on one day only deserve a second look.','Surikiuota pagal dienų skaičių, nes vienas neramus paukštis gali užpildyti visą valandą. Vieną dieną pasirodžiusius pavadinimus verta patikrinti.')}</p>
 <div class="tbW" tabindex="0" role="region" aria-label="${T('Species','Rūšys')}"><table class="tb who"><thead><tr><th scope="col">${T('Species','Rūšis')}</th><th scope="col">${T('Days','Dienos')}</th><th scope="col">${T('Hours','Valandos')}</th><th scope="col">${T('Detections','Aptikimai')}</th><th scope="col">${T('Midnight to midnight','Nuo vidurnakčio iki vidurnakčio')}</th></tr></thead><tbody>${l.map(([sci,q])=>{const m=Math.max(...q.by);return `<tr><th scope="row"><button type="button" class="nm" data-sci="${escET(sci)}" data-n="${escET(nm(q))}"><b>${nm(q)}</b> <em>${clean(sci)}</em></button></th><td>${q.d.size}</td><td>${q.h}</td><td>${fmtInt(q.n)}</td><td><svg class="stripe g-life" viewBox="0 0 240 20" preserveAspectRatio="none" aria-hidden="true">${q.by.map((v,i)=>v?`<path d="M${i*10} ${10-Math.max(1,v/m*10)}h10.2v${Math.max(2,v/m*20)}h-10.2z"/>`:'').join('')}</svg></td></tr>`}).join('')}</tbody></table></div>`
 box.querySelectorAll('[data-sci]').forEach(b=>b.onclick=()=>{const o={sci:b.dataset.sci,name:b.dataset.n};atView('globe');atSpecies(o)})
 $('#dCsv').onclick=()=>{save(`eteris-species-${PT.s}.csv`,[['station','source','data_status','scientific_name','common_name','days','hours','detections','period_from_utc','period_to_utc','working_hours'],...l.map(([sci,q])=>[s.real?'BirdWeather '+s.bw:'DEMO-'+pad2(s.n),s.real?'BirdWeather':'ETERIS demonstration',s.real?'automatic names by BirdNET, unverified':'simulated',sci,nm(q),q.d.size,q.h,q.n,new Date(from*HOUR).toISOString(),new Date((to+1)*HOUR).toISOString(),hrs])].map(r=>r.map(obsCsvCell).join(',')).join('\n'));$('#dS').textContent=T('Saved.','Išsaugota.')}
}
// ---------- sources and method ----------
function dHow(box,s){
 const row=(a,b,c,d)=>`<tr><th scope="row">${a}</th><td>${b}</td><td>${c}</td><td>${d}</td></tr>`,A=(u,t)=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`
 box.innerHTML=`<div class="dH"><h2 class="h3">${T('Where the numbers come from','Iš kur skaičiai')}</h2></div>${s.real?trustFold(s).replace('<details','<details open'):`<p>${T('This place is part of the demonstration. Every value is simulated.','Ši vieta yra demonstracijos dalis. Visos reikšmės simuliuotos.')}</p>`}
 <h3>${T('How a pattern is calculated','Kaip apskaičiuojamas ryšys')}</h3><p>${T('For every hour with both readings we calculate the Pearson correlation. Counts stay as they are, light goes in as a logarithm. Then we take away the mean of each clock hour and calculate again, to see what is left without day and night. The range next to r comes from drawing whole days at random.','Kiekvienai valandai, kai yra abu matavimai, skaičiuojame Pirsono koreliaciją. Aptikimų skaičių nekeičiame, šviesą logaritmuojame. Tada atimame kiekvienos paros valandos vidurkį ir skaičiuojame dar kartą, kad pamatytume, kas lieka be dienos ir nakties. Intervalas prie r gaunamas atsitiktinai parenkant ištisas dienas.')}</p><div class="rA"><a class="txt" href="ETERIS-patterns.py" download>${T('The same calculation in Python','Tas pats skaičiavimas „Python“ kalba')}</a><a class="txt" href="#example">${T('A worked example, step by step','Pavyzdys žingsnis po žingsnio')}</a><a class="txt" href="#research">${T('All data and methods','Visi duomenys ir metodai')}</a></div>
 <h3>${T('Sources used in the Atlas','Atlaso šaltiniai')}</h3><div class="tbW auto"><table class="tb src"><thead><tr><th scope="col">${T('What','Kas')}</th><th scope="col">${T('Kind of evidence','Duomenų pobūdis')}</th><th scope="col">${T('Detail','Tikslumas')}</th><th scope="col">${T('Source and terms','Šaltinis ir sąlygos')}</th></tr></thead><tbody>
 ${row(T('Birds, bats, insects','Paukščiai, šikšnosparniai, vabzdžiai'),T('Automatic detections, unverified','Automatiniai aptikimai, nepatikrinti'),T('One station, every hour','Viena stotis, kas valandą'),A('https://www.birdweather.com','BirdWeather')+', '+T('read live, not stored','skaitoma tiesiogiai, nesaugoma'))}
 ${row(T('Sound, light, temperature at stations','Garsas, šviesa, temperatūra stotyse'),T('Measured, not calibrated','Išmatuota, nekalibruota'),T('One station, about every 30 to 60 seconds','Viena stotis, maždaug kas 30–60 s'),A('https://www.birdweather.com','BirdWeather'))}
 ${row('PM2.5, PM10, NO₂',T('Model estimate','Modelio įvertis'),T('11 km in Europe, about 45 km elsewhere, every hour','Europoje 11 km, kitur apie 45 km, kas valandą'),A('https://open-meteo.com/en/docs/air-quality-api','Open-Meteo')+', CAMS, CC BY 4.0')}
 ${row(T('Weather','Orai'),T('Model estimate','Modelio įvertis'),T('2 to 25 km, every hour','2–25 km, kas valandą'),A('https://open-meteo.com','Open-Meteo')+', CC BY 4.0')}
 ${row(T('Species distribution','Rūšių paplitimas'),T('Documented records','Užfiksuoti įrašai'),T('By month, all years together','Pagal mėnesius, visi metai kartu'),A('https://www.gbif.org','GBIF')+', '+T('terms differ by dataset','sąlygos priklauso nuo rinkinio'))}
 ${row(T('Migration routes','Migracijos keliai'),T('Tracking devices on birds, earlier years','Siųstuvai ant paukščių, ankstesni metai'),T('49 birds of 16 species, one position a day','49 paukščiai, 16 rūšių, viena vieta per dieną'),A('https://doi.org/10.15468/vnwmrx','BirdMap')+', CC BY-NC 4.0, INBO, CC0, '+A('https://www.gbif.org','GBIF'))}
 ${row(T('Night migration','Naktinė migracija'),T('Radar measurement, historical','Radaro matavimas, istorinis'),T('64 radars, one night by the hour and 59 nights','64 radarai, viena naktis kas valandą ir 59 naktys'),A('https://aloftdata.eu','Aloft')+', CC0')}
 ${row(T('City lights, haze','Miestų šviesos, migla'),T('Satellite measurement','Palydovo matavimas'),T('500 m and 10 km','500 m ir 10 km'),A('https://earthdata.nasa.gov','NASA EOSDIS GIBS'))}
 ${row(T('Rain radar','Lietaus radaras'),T('Weather radar','Orų radaras'),T('Every 10 minutes, last 2 hours','Kas 10 min., paskutinės 2 val.'),A('https://www.rainviewer.com','RainViewer'))}
 ${row(T('Relief','Reljefas'),T('Survey and satellite heights','Matavimų ir palydovų aukščiai'),T('About 30 m and coarser','Maždaug 30 m ir stambiau'),A('https://github.com/tilezen/joerd/blob/master/docs/attribution.md','Terrain Tiles'))}
 ${row(T('City borders','Miestų ribos'),T('Official and volunteer maps','Oficialūs ir savanorių žemėlapiai'),T('109 cities','109 miestai'),A('https://www.geoboundaries.org','geoBoundaries')+', CC BY 4.0')}
 ${row(T('Streets, parks, water','Gatvės, parkai, vanduo'),T('Drawn by people','Nubraižyta žmonių'),T('Street level','Iki gatvės'),A('https://openfreemap.org','OpenFreeMap')+', © '+A('https://www.openstreetmap.org/copyright','OpenStreetMap'))}
 ${row(T('ETERIS stations, radio waves','ETERIS stotys, radijo bangos'),`<b>${T('Simulated','Simuliuota')}</b>`,T('36 cities, every hour','36 miestai, kas valandą'),T('This project','Šis projektas'))}</tbody></table></div>`
}
