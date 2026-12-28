// ETERIS · shared state, small parts, Home and the demonstration Map. Router: shell.js.
const APP={s:null,sig:'birds',back:0,mode:'demo',view:'map',all:false,c:null,z:null}
const I={
 go:'<path d="M4 12h15M13 6l6 6-6 6"/>',back:'<path d="M20 12H5M11 6l-6 6 6 6"/>',
 map:'<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',wave:'<path d="M2 12h4M6 7v10M10 3v18M14 8v8M18 10v4M18 12h4"/>',
 book:'<path d="M12 6c-2-1.600-5-2-9-2v14c4 0 7 .4 9 2 2-1.600 5-2 9-2V4c-4 0-7 .4-9 2zM12 6v14"/>',join:'<path d="M12 4v16M4 12h16"/>',
 menu:'<path d="M3 7h18M3 12h18M3 17h18"/>',close:'<path d="M5 5l14 14M19 5L5 19"/>',
 sun:'<path d="M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',moon:'<path d="M20 14.500A8.500 8.500 0 019.500 4 8.500 8.500 0 1020 14.500z"/>'}
const ico=(n,c='icon')=>`<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`
const goI=()=>ico('go','icon go')
const PLAY='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 2l14 8-14 8z"/></svg>',STOP='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3h14v14H3z"/></svg>'
const demoTag=()=>`<button type="button" class="demo" data-demo>${T('Demonstration data','Demonstraciniai duomenys')}</button>`
const MAIN6=['birds','insects','sound','light','rwifi','pm','wind']
const stateHour=()=>hourNow()-APP.back
const qs=o=>Object.entries(o).filter(([,v])=>v!=null&&v!=='').map(([k,v])=>k+'='+encodeURIComponent(v)).join('&')
function keepUrl(name,o){const l=LANG.now==='lt'?'?lang=lt':'';try{history.replaceState(null,'',location.pathname+l+'#'+name+(o&&qs(o)?'?'+qs(o):''))}catch(e){}}
const defaultStation=()=>{ // the station where the sun rose about four hours ago, so its dawn is in view
 const h=hourNow();return NET.filter(s=>!NETSTATE[s.id]&&s.mean!==7).map(s=>({s,b:netSeries(s,'birds',h-23,h)})).filter(x=>x.b.every(v=>v!=null)).sort((a,b)=>score(b)-score(a))[0].s
 function score({b}){const m=Math.max(...b),at=b.lastIndexOf(m);return m-Math.abs(at-15)*3}
}
const curStation=()=>netBy(APP.s)||netBy(APP.s=defaultStation().id)
const listJoin=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+T(' and ',' ir ')+a[a.length-1]

// Interactive block of stripes with one shared clock.
function waves(el,{s,sigs,to=hourNow(),hours=24,at,onmove,slider=true,sh}){
 const from=to-hours+1,data=sigs.map(k=>netSeries(s,k,from,to));let i=at??hours-1
 let night='',p=[]
 for(let j=0;j<hours;j++){const n=sunHeight(s,from+j)<-1;p.push(`${n?'var(--night)':'transparent'} ${j/hours*100}% ${(j+1)/hours*100}%`)}
 night=`linear-gradient(90deg,${p.join(',')})`
 let last=''
 el.classList.add('wv');el.style.setProperty('--n',hours);if(sh)el.style.setProperty('--sh',sh+'px')
 el.innerHTML=`<div class="plot"><div class="night" style="background:${night}"></div></div><div class="plot"><div class="cur"></div></div>`+
 sigs.map((k,j)=>{const f=SIG[k].g!==last;last=SIG[k].g;return `<div class="r${f?' first':''}"><span class="n">${sigName(k)}</span><span class="sp">${stripe(k,data[j])}</span><output data-j="${j}"></output></div>`}).join('')+
 `<div class="r x"><span class="n"></span><div class="ax">${slider?`<input class="rng" type="range" min="0" max="${hours-1}" value="${i}" aria-label="${T('Local time','Vietos laikas')}">`:''}<div aria-hidden="true"><span>${localClock(s,from)}</span><span>${localClock(s,from+Math.round(hours/2))}</span><span>${localClock(s,to)}</span></div></div><output class="clk"></output></div>`
 const outs=el.querySelectorAll('output[data-j]'),clk=el.querySelector('.clk'),r=el.querySelector('.rng')
 function set(n,silent){
  i=clamp(n,0,hours-1);el.style.setProperty('--at',(i+.5)/hours*100+'%')
  outs.forEach((o,j)=>{const v=data[j][i];o.textContent=fmtVal(sigs[j],v);o.className=v==null?'gapT':''})
  clk.textContent=localClock(s,from+i)
  if(r){r.value=i;r.setAttribute('aria-valuetext',localClock(s,from+i))}
  if(!silent&&onmove)onmove(from+i,i)
 }
 if(r)r.oninput=()=>set(+r.value)
 el.querySelectorAll('.stripe').forEach(x=>{x.style.cursor='pointer';x.onclick=e=>{const b=x.getBoundingClientRect();set(Math.floor((e.clientX-b.left)/b.width*hours))}})
 set(i);return {set}
}
function dayWords(s,h){const e=sunHeight(s,h),r=sunHeight(s,h+1)>e;return e>6?T('Day','Diena'):e>-6?(r?T('Sunrise','Aušra'):T('Sunset','Sutemos')):T('Night','Naktis')}

// ---------- Home ----------
let worldPath=''
function worldDots(sel){
 if(!worldPath)worldPath=landET.map(p=>p.map(r=>'M'+r.map(([x,y])=>((x+180)*2.6).toFixed(0)+' '+((84-y)*2.9).toFixed(0)).join('L')+'z').join('')).join('')
 return `<svg class="dots" viewBox="0 0 976 412" role="img" aria-label="${T('World map with '+NET.length+' demonstration stations','Pasaulio žemėlapis, '+NET.length+' demonstracinės stotys')}"><path class="land" d="${worldPath}"/>${NET.map(s=>{const v=scaled('birds',netVal(s,'birds',hourNow()))??0,h=5+22*v;return `<rect class="st" x="${((s.lon+180)*2.6-4).toFixed(1)}" y="${((84-s.lat)*2.9-h/2).toFixed(1)}" width="9" height="${h.toFixed(1)}"/>`}).join('')}</svg>`
}
function homeView(){
 const s=curStation(),h=hourNow()
 main.innerHTML=`<section class="wrap hero"><div class="say">
 <h1>${T('See and hear what is in the air','Pamatyk ir išgirsk, kas yra ore')}</h1>
 <div><p class="lead">${T('ETERIS is an open network of listening stations for cities. It records birds and insects next to sound, light, radio waves and dust, so anyone can look for patterns between them.','ETERIS yra atviras miesto stotelių tinklas. Jis fiksuoja paukščius ir vabzdžius kartu su garsu, šviesa, radijo bangomis ir dulkėmis, kad kiekvienas galėtų ieškoti ryšių tarp jų.')}</p>
 <div class="acts"><a class="btn" href="#map">${T('Open the map','Atverti žemėlapį')}</a><a class="txt" href="#join">${T('Take part','Prisidėti')} ${goI()}</a></div></div></div>
 <div class="air" id="homeAir"></div></section>

 <section class="wrap band"><h2 style="max-width:17ch">${T('Three things share the same air','Tuo pačiu oru dalijasi trys pasauliai')}</h2>
 <div class="kinds">${[['birds',T('Life','Gyvybė'),T('Birds and insects. Microphones and small cameras notice them, by day and by night.','Paukščiai ir vabzdžiai. Mikrofonai ir mažos kameros juos pastebi dieną ir naktį.')],['sound',T('Waves','Bangos'),T('Sound you can hear, light you can see, and radio waves that you can do neither with.','Garsas, kurį girdi, šviesa, kurią matai, ir radijo bangos, kurių nei girdi, nei matai.')],['pm',T('Particles and weather','Dalelės ir oras'),T('Fine dust, heat, wind and rain. They change how far a call carries and who is out flying.','Smulkios dulkės, šiluma, vėjas ir lietus. Jie keičia, kaip toli girdėti balsas ir kas skraido.')]].map(([k,t,p])=>`<div>${stripe(k,netSeries(s,k,h-23,h))}<h3>${t}</h3><p class="soft">${p}</p></div>`).join('')}</div></section>

 <section class="mist"><div class="wrap band"><div class="two l"><div class="stack"><h2>${T('Things that seem unrelated often are not','Tai, kas atrodo nesusiję, dažnai susiję')}</h2>
 <p class="lead">${T('When daylight fades, low-band radio from far away grows stronger. Night changes the upper air, and it starts to bounce these waves back to the ground.','Kai blėsta dienos šviesa, stiprėja iš toli ateinančios žemo dažnio radijo bangos. Naktį pasikeičia viršutiniai oro sluoksniai, ir šios bangos ima atsispindėti atgal į žemę.')}</p>
 <a class="btn" href="#patterns?s=${s.id}&a=light&b=rlow&d=7">${T('Look for a pattern','Ieškoti ryšio')}</a></div>
 <div class="fig" id="homePair" style="--sh:84px"></div></div></div></section>

 <section class="wrap band"><div class="two l"><div class="stack"><h2>${T('One map for the whole world','Vienas žemėlapis visam pasauliui')}</h2>
 <p class="lead">${T('Choose a signal and see it change from city to city, hour by hour. You can also switch to real public stations that are reporting today.','Pasirink signalą ir stebėk, kaip jis kas valandą keičiasi įvairiuose miestuose. Taip pat gali persijungti į tikras viešas stotis, kurios veikia šiandien.')}</p>
 <a class="btn" href="#map">${T('Open the map','Atverti žemėlapį')}</a></div>
 <figure>${worldDots()}<figcaption class="soft" style="margin-top:18px">${T('Bird calls in the last hour at '+NET.length+' demonstration stations. A taller mark means more calls.','Paukščių balsai per paskutinę valandą '+NET.length+' demonstracinėse stotyse. Aukštesnis ženklas reiškia daugiau balsų.')}</figcaption></figure></div></section>

 <section class="wrap band" style="padding-top:0"><div class="two"><h2>${T('Get to know who you hear','Susipažink su tais, kuriuos girdi')}</h2>
 <div class="stack"><p class="lead">${T('The field guide is a small textbook of the air: who calls, how waves travel, what dust is, and why a loud street hides a quiet bird.','Pažintuvas yra mažas oro vadovėlis: kas balsuoja, kaip sklinda bangos, kas yra dulkės ir kodėl triukšminga gatvė paslepia tylų paukštį.')}</p>
 <ul class="spRow" style="width:100%">${RECS.map((r,i)=>`<li>${playBtn(i)}<a href="#species?id=${r[0]}"><b>${spName(r[0])}</b><br><em>${SP[r[0]].la}</em></a>${goI()}</li>`).join('')}</ul>
 <p class="soft">${T('Reference recordings, made elsewhere.','Etaloniniai įrašai, padaryti kitur.')}</p><a class="txt" href="#learn">${T('Open the field guide','Atverti pažintuvą')} ${goI()}</a></div></div></section>

 ${joinBand()}

 <section class="wrap band"><div class="two l"><h2>${T('Where the project is now','Kur projektas yra dabar')}</h2><div>
 <div class="facts">${[[T('Works today','Veikia šiandien'),T('The map of real public stations, their recordings, air and weather estimates, and downloads.','Tikrų viešų stočių žemėlapis, jų įrašai, oro ir orų įverčiai bei atsisiuntimai.')],[T('Shown as a demonstration','Rodoma kaip demonstracija'),T('The ETERIS network itself: '+NET.length+' stations with simulated values. No ETERIS station is installed yet.','Pats ETERIS tinklas: '+NET.length+' stotys su simuliuotais duomenimis. Tikrų ETERIS stočių dar nėra.')],[T('Next','Toliau'),T('The first real stations, hosted by people and places that want to listen.','Pirmosios tikros stotys pas žmones ir vietose, kurios nori klausytis.')]].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</div>
 <p style="margin-top:24px"><a class="txt" href="#about">${T('About the project','Apie projektą')} ${goI()}</a></p></div></div></section>`
 drawHomeAir()
 waves($('#homePair'),{s,sigs:['light','rlow'],to:h,hours:72,slider:false})
 bindPlays(main)
}
function drawHomeAir(){
 const s=curStation(),box=$('#homeAir')
 box.innerHTML=`<div class="airHead"><h2>${T('The air in','Oras vietoje:')} ${cityName(s)}, ${T('last 24 hours','paskutinės 24 valandos')}</h2><div class="acts">${demoTag()}<button type="button" class="txt" id="homeNext">${T('Another city','Kitas miestas')}</button></div></div><div id="homeW"></div>
 <p class="soft" style="margin-top:28px">${T('A thicker line means more of it. Drag the square to change the hour. The shaded part is night.','Storesnė linija reiškia daugiau. Vilk kvadratėlį ir keisk valandą. Pilkas fonas yra naktis.')}</p>
 <details class="fold" style="margin-top:28px"><summary>${T('What do these numbers mean?','Ką reiškia šie skaičiai?')}</summary><p>${T('Bird calls and insects are detections per recorded hour. One animal can be detected more than once. Sound is its level in decibels. Light, in lux, includes daylight. Radio is the relative strength of a 2.4 GHz signal at a receiver. PM2.5 is fine particles in the air.','Paukščių balsai ir vabzdžiai yra aptikimai per įrašytą valandą. Tas pats gyvūnas gali būti aptiktas kelis kartus. Garsas yra jo lygis decibelais. Šviesa, matuojama liuksais, apima ir dienos šviesą. Radijas yra santykinis 2,4 GHz signalo stiprumas imtuve. PM2.5 yra smulkios oro dalelės.')}</p><p>${T('A gap means no reading. Compare changes along a row, since each row has its own scale.','Tarpas reiškia, kad rodmens nėra. Lygink pokyčius toje pačioje eilutėje, nes kiekviena turi savo skalę.')}</p></details>`
 waves($('#homeW'),{s,sigs:MAIN6,at:23-APP.back,sh:innerWidth<700?34:46,onmove:(h,i)=>{APP.back=23-i}})
 $('#homeNext').onclick=()=>{let i=NET.indexOf(s);do i=(i+7)%NET.length;while(NETSTATE[NET[i].id]);APP.s=NET[i].id;drawHomeAir();$('#homeNext').focus()}
}
function joinBand(){return `<section class="joinB"><div class="wrap band"><div class="two l"><h2>${T('The air over your street is still missing','Oro virš tavo gatvės čia dar trūksta')}</h2><div class="stack"><p class="lead">${T('You need no account, no degree and, to begin, no equipment. Start with ten minutes of listening, bring a class, or offer a balcony for a station.','Nereikia nei paskyros, nei diplomo, o pradžiai nereikia ir įrangos. Skirk dešimt minučių klausymui, atsivesk klasę arba pasiūlyk balkoną stotelei.')}</p><a class="btn" href="#join">${T('Choose how to take part','Pasirink, kaip prisidėti')}</a></div></div></div></section>`}

// ---------- short reference recordings ----------
let clipA=null,clipB=null
const playBtn=i=>`<button type="button" class="play" data-clip="${i}" aria-pressed="false" aria-label="${T('Play','Paleisti')}: ${spName(RECS[i][0])}">${PLAY}</button>`
function stopClip(){if(clipA){clipA.pause();clipA=null}if(clipB){clipB.innerHTML=PLAY;clipB.setAttribute('aria-pressed','false');clipB=null}}
function bindPlays(root){root.querySelectorAll('[data-clip]').forEach(b=>b.onclick=()=>{
 const same=clipB===b;stopClip();if(same)return
 clipB=b;b.innerHTML=STOP;b.setAttribute('aria-pressed','true');clipA=new Audio('wildlife/'+RECS[b.dataset.clip][0]+'.mp3');clipA.onended=stopClip;clipA.onerror=()=>{stopClip();b.setAttribute('aria-label',T('Recording unavailable','Įrašas neprieinamas'))};clipA.play().catch(()=>stopClip())
})}

// ---------- Map ----------
let NM=null,nmMarks={},nmTimer=0
const modeSeg=()=>`<div class="seg" role="group" aria-label="${T('Which stations to show','Kurias stotis rodyti')}"><button type="button" data-mode="demo" aria-pressed="${APP.mode==='demo'}">${T('Demonstration','Demonstracija')}</button><button type="button" data-mode="real" aria-pressed="${APP.mode==='real'}">${T('Real data now','Tikri duomenys')}</button></div>`
function mapDispose(){clearInterval(nmTimer);nmTimer=0;if(NM){try{NM.remove()}catch(e){}NM=null;nmMarks={}}}
function setMode(m){
 if(m===APP.mode)return
 const at=NM?{c:NM.getCenter(),z:NM.getZoom()}:OBS.map?{c:OBS.map.getCenter(),z:OBS.map.getZoom()}:null,s=netBy(APP.s)
 APP.mode=m
 if(m==='real'){
  const l=LANG.now==='lt'?'lang=lt&':''
  const c=APP.view==='card'&&s?`ov=${s.lat},${s.lon},7&os=${encodeURIComponent(['place','p',s.lat,s.lon,cityName(s)].join('|'))}`:at?`ov=${at.c.lat.toFixed(3)},${at.c.lng.toFixed(3)},${at.z}`:''
  history.replaceState(null,'',location.pathname+'?'+l+c+'#map')
 }else{if(at){APP.c=[at.c.lat,at.c.lng];APP.z=at.z}keepUrl('map')}
 route()
}
function mapView(p){
 if(p.s&&netBy(p.s)){APP.s=p.s;APP.view='card'}else if(p.s==null&&APP.view==='card'&&!APP.s)APP.view='map'
 if(SIG[p.sig])APP.sig=p.sig
 if(p.back!=null&&+p.back>=0&&+p.back<24)APP.back=Math.floor(+p.back)
 main.innerHTML=`<div class="mapPage" data-view="${APP.view}">
 <div class="mv"><div class="seg" role="group" aria-label="${T('View','Vaizdas')}"><button type="button" data-v="map">${T('Map','Žemėlapis')}</button><button type="button" data-v="list">${T('List','Sąrašas')}</button></div><button type="button" class="demo" data-demo>${T('Demonstration','Demonstracija')}</button></div>
 <aside class="mSide" aria-label="${T('Stations','Stotys')}"><div class="mHead"><h1 id="mH">${T('What is in the air right now','Kas ore yra dabar')}</h1>${modeSeg()}<label class="sr" for="mQ">${T('Find a city or a country','Rasti miestą arba šalį')}</label><input id="mQ" type="search" placeholder="${T('Find a city or a country','Rasti miestą arba šalį')}" autocomplete="off"></div><div class="mBody" id="mBody"></div></aside>
 <div class="mMain"><div class="pick" role="group" aria-label="${T('Signal on the map','Signalas žemėlapyje')}">${SIGS.map(k=>`<button type="button" class="g-${SIG[k].g}" data-sig="${k}" aria-pressed="${k===APP.sig}">${sigName(k)}</button>`).join('')}</div>
 <div id="netMap" role="region" aria-label="${T('Map of stations. The list shows the same stations as text.','Stočių žemėlapis. Tos pačios stotys yra sąraše.')}"></div>
 <div class="key" id="mKey"></div>
 <div class="mTime"><button type="button" class="play" id="mPlay" aria-label="${T('Play 24 hours','Paleisti 24 valandas')}">${PLAY}</button><input class="rng" id="mT" type="range" min="0" max="23" value="${23-APP.back}" aria-label="${T('Hour','Valanda')}"><output id="mTo"></output></div></div></div>`
 const root=$('.mapPage')
 const L=window.L
 if(!L){$('#netMap').innerHTML=`<p style="padding:32px">${T('The map could not load. The list still works.','Žemėlapio įkelti nepavyko. Sąrašas veikia.')}</p>`}
 else{
  NM=L.map('netMap',{zoomControl:false,minZoom:.25,maxZoom:16,zoomSnap:.25,worldCopyJump:true,attributionControl:true})
  NM.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>').addAttribution('Natural Earth')
  L.control.zoom({position:'topright',zoomInTitle:T('Zoom in','Priartinti'),zoomOutTitle:T('Zoom out','Atitolinti')}).addTo(NM)
  const land=L.layerGroup(landET.map(q=>L.polygon(q.map(r=>r.map(([x,y])=>[y,x])),{className:'landET',interactive:false,smoothFactor:.6,fillOpacity:1})))
  const osm=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,className:'osm',attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'})
  const zoomed=()=>{const z=NM.getZoom();root.classList.toggle('z3',z>=3.2);if(z>=6){NM.addLayer(osm);NM.removeLayer(land)}else{NM.addLayer(land);NM.removeLayer(osm)}}
  if(APP.c)NM.setView(APP.c,APP.z);else fitWorld()
  if(APP.view==='card'&&netBy(APP.s))centreOn(netBy(APP.s),false)
  NM.on('zoomend',zoomed);zoomed()
  NM.on('moveend',()=>{const c=NM.getCenter();APP.c=[c.lat,c.lng];APP.z=NM.getZoom()})
  for(const s of NET){const m=nmMarks[s.id]=L.marker([s.lat,s.lon],{icon:L.divIcon({className:'',iconSize:[48,48],html:`<div class="mk" style="width:48px;height:48px"><i></i><b>${cityName(s)}</b></div>`}),keyboard:true,title:'',alt:cityName(s)}).addTo(NM);m.on('click',()=>pickStation(s.id));m.bindTooltip('',{direction:'top',offset:[0,-20]})}
  setTimeout(()=>NM&&NM.invalidateSize(),60)
 }
 root.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{APP.view=b.dataset.v;drawMapView()})
 root.querySelectorAll('[data-sig]').forEach(b=>b.onclick=()=>{APP.sig=b.dataset.sig;root.querySelectorAll('[data-sig]').forEach(x=>x.setAttribute('aria-pressed',x===b));b.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'});drawMarks();if(APP.view!=='card')drawList();saveMap()})
 $('#mT').oninput=e=>{stopPlayDay();setBack(23-e.target.value)}
 $('#mPlay').onclick=()=>{if(nmTimer)return stopPlayDay();$('#mPlay').innerHTML=STOP;$('#mPlay').setAttribute('aria-label',T('Stop','Sustabdyti'));if(!APP.back)setBack(23);nmTimer=setInterval(()=>{if(!APP.back)return stopPlayDay();setBack(APP.back-1)},700)}
 $('#mQ').oninput=()=>{if(APP.view==='card')APP.view='list';drawMapView()}
 drawMapView();setBack(APP.back)
 const on=root.querySelector('[data-sig][aria-pressed=true]');on&&(on.parentElement.scrollLeft=on.offsetLeft-60)
}
function fitWorld(){const w=$('#netMap').clientWidth;NM.setView(w<600?[22,18]:[16,14],w<600?Math.log2(w/256)-.02:Math.max(1.5,Math.min(3,Math.log2(w/256))))}
function stopPlayDay(){clearInterval(nmTimer);nmTimer=0;const b=$('#mPlay');if(b){b.innerHTML=PLAY;b.setAttribute('aria-label',T('Play 24 hours','Paleisti 24 valandas'))}}
function setBack(b){
 APP.back=b;const h=stateHour(),r=$('#mT');if(!r)return
 r.value=23-b;const t=b?T(b+' h ago','prieš '+b+' val.'):T('Last hour','Paskutinė valanda')
 $('#mTo').textContent=t;r.setAttribute('aria-valuetext',t)
 $('#mH').textContent=b?T('What was in the air '+b+' h ago','Kas buvo ore prieš '+b+' val.'):T('What is in the air right now','Kas ore yra dabar')
 drawMarks();if(APP.card)APP.card.set(23-b,true);if(APP.view==='card')drawHeard();else if(!nmTimer||innerWidth>940)drawList();if(!nmTimer)saveMap()
}
function drawMarks(){
 const h=stateHour(),k=APP.sig
 for(const s of NET){
  const m=nmMarks[s.id];if(!m)continue
  const v=netVal(s,k,h),el=m.getElement(),q=scaled(k,v),d=el.firstChild
  d.className='mk g-'+SIG[k].g+(q==null?' none':'')+(APP.view==='card'&&APP.s===s.id?' on':'')
  d.style.setProperty('--mh',Math.round(4+36*(q||0))+'px')
  const t=cityName(s)+' · '+fmtVal(k,v);el.setAttribute('aria-label',t);m.setTooltipContent(t);m.setZIndexOffset(APP.view==='card'&&APP.s===s.id?1000:0)
 }
 $('#mKey').className='key g-'+SIG[k].g
 const real=x=>k==='light'?Math.round(10**x-1):x
 $('#mKey').innerHTML=`<i style="height:5px"></i><span>${fmtNum(k,real(SIG[k].lo))}</span><i style="height:34px"></i><span>${fmtVal(k,real(SIG[k].hi))}</span>`
}
function saveMap(){if(location.hash.split('?')[0]!=='#map'||APP.mode!=='demo')return;keepUrl('map',{s:APP.view==='card'?APP.s:null,sig:APP.sig==='birds'?null:APP.sig,back:APP.back||null})}
function drawMapView(){
 const root=$('.mapPage');root.dataset.view=APP.view
 root.querySelectorAll('[data-v]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===APP.view||(APP.view==='card'&&b.dataset.v==='map'))))
 if(APP.view==='card')drawCard();else{APP.card=null;drawList()}
 drawMarks();saveMap()
}
function drawList(){
 const box=$('#mBody'),q=$('#mQ').value.trim().toLowerCase(),h=stateHour(),k=APP.sig,norm=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 const rows=NET.filter(s=>!q||[s.en,s.lt,s.cen,s.clt].some(x=>norm(x).includes(norm(q)))).map(s=>({s,v:netVal(s,k,h)})).sort((a,b)=>(b.v??-1e9)-(a.v??-1e9))
 box.innerHTML=`<div class="stack s"><p class="soft">${T(sigName(k)+'. Highest first, local time beside each city.',sigName(k)+'. Didžiausios reikšmės viršuje, šalia miesto vietos laikas.')}</p></div>`+(rows.length?`<ul class="sList" style="margin-top:-16px">${rows.map(({s,v})=>`<li><button type="button" data-s="${s.id}"><b>${cityName(s)}</b>${stripe(k,netSeries(s,k,h-23,h),{quiet:1})}<span class="soft">${countryName(s)}, ${localClock(s,h)}</span><span class="v${v==null?' gapT':''}">${fmtVal(k,v)}</span></button></li>`).join('')}</ul>`:`<div class="stack"><p>${T('No demonstration station there yet. Search real public stations instead, or suggest the place.','Demonstracinės stoties ten dar nėra. Ieškok tarp tikrų viešų stočių arba pasiūlyk vietą.')}</p><button type="button" class="ghost" data-mode="real">${T('Search real stations','Ieškoti tikrų stočių')}</button><a class="txt" href="#join">${T('Suggest a place','Pasiūlyti vietą')} ${goI()}</a></div>`)
 box.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>pickStation(b.dataset.s))
}
// On a phone the station sheet covers the lower part, so the marker sits in the upper part.
function centreOn(s,animate){
 const z=Math.max(NM.getZoom(),3.5);let c=L.latLng(s.lat,s.lon)
 if(innerWidth<=940){const p=NM.project(c,z);p.y+=NM.getSize().y*.27;c=NM.unproject(p,z)}
 NM.setView(c,z,{animate})
}
function pickStation(id){
 stopPlayDay();APP.s=id;APP.view='card';const s=netBy(id);drawMapView();$('.mSide').scrollTop=0
 if(NM)centreOn(s,!matchMedia('(prefers-reduced-motion:reduce)').matches)
 $('#cH')?.focus({preventScroll:true})
}
function drawCard(){
 const s=netBy(APP.s),h=stateHour(),st=NETSTATE[s.id],box=$('#mBody')
 box.innerHTML=`<article class="card"><div class="hd"><button type="button" class="back" id="cB" style="border:0;background:none;padding:0;cursor:pointer;justify-self:start">${ico('back')} ${T('All stations','Visos stotys')}</button><h2 id="cH" tabindex="-1" class="h2" style="outline:0">${cityName(s)}</h2><p class="soft" id="cW"></p>${st?`<p class="gapT">${st==='off'?T('This station has been quiet for 9 hours. The break in the lines is a gap, not zero.','Ši stotis tyli jau 9 valandas. Nutrūkusi linija reiškia spragą, ne nulį.'):T('This station reports one hour late.','Šios stoties duomenys vėluoja valandą.')}</p>`:''}</div>
 <div id="cWv"></div><button type="button" class="txt" id="cAll" style="margin-top:-18px;justify-self:start" aria-expanded="${APP.all}">${APP.all?T('Show fewer signals','Rodyti mažiau signalų'):T('Show all 11 signals','Rodyti visus 11 signalų')}</button>
 <section class="stack s" style="justify-items:stretch"><h3>${T('Heard and seen in this hour','Girdėta ir matyta šią valandą')}</h3><div id="cSp"></div></section>
 <div class="acts"><a class="btn" href="#patterns?s=${s.id}">${T('Find patterns here','Ieškoti ryšių čia')}</a><a class="txt" href="#patterns?s=${s.id}&s2=${s.id==='london'?'tokyo':'london'}">${T('Compare two places','Palyginti dvi vietas')}</a></div>
 <div><details class="fold"><summary>${T('About these readings','Apie šiuos rodmenis')}</summary><div><p>${T('This station is part of a demonstration. Its values are simulated to show what an ETERIS station would report. They are not evidence.','Ši stotis yra demonstracijos dalis. Jos reikšmės simuliuotos, kad parodytų, ką praneštų ETERIS stotis. Tai nėra įrodymai.')}</p><p>${T('One call is not one bird. A missing reading is never shown as zero. Radio levels are relative and say nothing about harm.','Vienas balsas nėra vienas paukštis. Trūkstamas rodmuo niekada nerodomas kaip nulis. Radijo lygiai yra santykiniai ir nieko nesako apie žalą.')}</p></div></details>
 <details class="fold"><summary>${T('Share and download','Dalintis ir atsisiųsti')}</summary><div class="acts"><button type="button" class="ghost" id="cL">${T('Copy link','Kopijuoti nuorodą')}</button><button type="button" class="ghost" id="cC">${T('24 hours, CSV','24 valandos, CSV')}</button><span role="status" id="cM"></span></div></details></div></article>`
 APP.card=waves($('#cWv'),{s,sigs:APP.all?SIGS:MAIN6,at:23-APP.back,onmove:(x,i)=>{if(23-i!==APP.back)setBack(23-i)}})
 $('#cB').onclick=()=>{APP.view=innerWidth>940?'map':'map';drawMapView();$('#mQ')?.focus({preventScroll:true})}
 $('#cAll').onclick=()=>{APP.all=!APP.all;drawCard();$('#cAll').focus()}
 $('#cL').onclick=async()=>{saveMap();try{await navigator.clipboard.writeText(location.href);$('#cM').textContent=T('Link copied.','Nuoroda nukopijuota.')}catch(e){$('#cM').textContent=location.href}}
 $('#cC').onclick=()=>{csvDown(s,SIGS,hourNow()-23,hourNow());$('#cM').textContent=T('Saved.','Išsaugota.')}
 drawHeard()
}
function drawHeard(){
 const s=netBy(APP.s),h=stateHour(),box=$('#cSp');if(!box)return
 $('#cW').textContent=`${countryName(s)}. ${T(...SITES[s.site])}. ${localClock(s,h)}, ${dayWords(s,h).toLowerCase()}.`
 const r=heardAt(s,h),gap=netVal(s,'birds',h)==null
 box.innerHTML=r.length?`<ul class="spRow">${r.map(x=>`<li>${SP[x.id].rec!=null?playBtn(SP[x.id].rec):''}<a href="#species?id=${x.id}"><b>${spName(x.id)}</b><br><em>${spSub(x.id)}</em></a><span class="soft">${x.n}</span></li>`).join('')}</ul>${r.some(x=>SP[x.id].rec!=null)?`<p class="soft" style="margin-top:12px">${T('The play button gives a reference recording, not a sound from this station.','Paleidimo mygtukas groja etaloninį įrašą, ne šios stoties garsą.')}</p>`:''}`:`<p class="soft">${gap?T('No reading in this hour.','Šią valandą rodmenų nėra.'):T('Nothing in this hour. Try the hours around sunrise.','Šią valandą nieko. Pabandyk valandas apie saulėtekį.')}</p>`
 bindPlays(box)
}
function csvDown(s,sigs,from,to,name){
 const rows=[['station','city','country','lat','lon','data_status','timestamp_utc','local_time',...sigs.map(k=>k+' ('+SIG[k].unit[0]+')')]]
 for(let h=from;h<=to;h++)rows.push(['DEMO-'+pad2(s.n),s.en,s.cen,s.lat,s.lon,'simulated demonstration',new Date(h*HOUR).toISOString(),localDate(s,h).toISOString().slice(0,16).replace('T',' '),...sigs.map(k=>netVal(s,k,h)??'')])
 save(name||`eteris-demonstration-${s.id}.csv`,rows.map(r=>r.map(c=>/[",\n]/.test(c)?'"'+String(c).replace(/"/g,'""')+'"':c).join(',')).join('\n'))
}
