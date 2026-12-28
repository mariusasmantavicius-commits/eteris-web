// ETERIS · shared state, small parts, Home and the demonstration Map. Router: shell.js.
const APP={s:null,s2:'',sig:'life',back:0,mode:'demo',view:'map',all:false,c:null,z:null}
const I={
 go:'<path d="M4 12h15M13 6l6 6-6 6"/>',back:'<path d="M20 12H5M11 6l-6 6 6 6"/>',
 map:'<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',wave:'<path d="M2 12h4M6 7v10M10 3v18M14 8v8M18 10v4M18 12h4"/>',
 book:'<path d="M12 6c-2-1.600-5-2-9-2v14c4 0 7 .4 9 2 2-1.600 5-2 9-2V4c-4 0-7 .4-9 2zM12 6v14"/>',join:'<path d="M12 4v16M4 12h16"/>',
 list:'<path d="M4 6h2M4 12h2M4 18h2M10 6h10M10 12h10M10 18h10"/>',
 menu:'<path d="M3 7h18M3 12h18M3 17h18"/>',close:'<path d="M5 5l14 14M19 5L5 19"/>',
 sun:'<path d="M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',moon:'<path d="M20 14.500A8.500 8.500 0 019.500 4 8.500 8.500 0 1020 14.500z"/>'}
const ico=(n,c='icon')=>`<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`
const goI=()=>ico('go','icon go')
const PLAY='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 2l14 8-14 8z"/></svg>',STOP='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3h14v14H3z"/></svg>'
const demoTag=short=>`<button type="button" class="demo" data-demo>${short?T('Demonstration','Demonstracija'):T('Demonstration data','Demonstraciniai duomenys')}</button>`
const MAINS=['birds','bats','insects','sound','light','rwifi','pm','wind']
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
function waves(el,{s,sigs,to=hourNow(),hours=24,at,onmove,slider=true,sh,groups}){
 const from=to-hours+1,data=sigs.map(k=>netSeries(s,k,from,to));let i=at??hours-1
 let night='',p=[]
 for(let j=0;j<hours;j++){const n=sunHeight(s,from+j)<-1;p.push(`${n?'var(--night)':'transparent'} ${j/hours*100}% ${(j+1)/hours*100}%`)}
 night=`linear-gradient(90deg,${p.join(',')})`
 let last=''
 el.classList.add('wv');el.style.setProperty('--n',hours);if(sh)el.style.setProperty('--sh',sh+'px')
 el.innerHTML=`<div class="plot"><div class="night" style="background:${night}"></div></div><div class="plot"><div class="cur"></div></div>`+
 sigs.map((k,j)=>{const f=SIG[k].g!==last;last=SIG[k].g;return `${f&&groups?`<h3 class="gl">${T(groupOf(k).en,groupOf(k).lt)}</h3>`:''}<div class="r${f?' first':''}"><span class="n">${sigName(k)}</span><span class="sp">${stripe(k,data[j])}</span><output data-j="${j}"></output></div>`}).join('')+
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
const WX=x=>((x+180)*2.6).toFixed(1),WY=y=>((84-y)*2.9).toFixed(1)
let worldPath='',worldTimer=0
function worldStop(){clearInterval(worldTimer);worldTimer=0}
// The whole network as one picture that runs through the last 24 hours. A tap opens the map.
function worldHero(el){
 if(!worldPath)worldPath=landET.map(p=>p.map(r=>'M'+r.map(([x,y])=>((x+180)*2.6).toFixed(0)+' '+((84-y)*2.9).toFixed(0)).join('L')+'z').join('')).join('')
 const f=innerWidth<700?2:1.15,size=[4,6,9,12,16,21],now=hourNow()
 el.innerHTML=`<a href="#map" aria-label="${T(`World map, ${NET.length} demonstration stations. Open the map.`,`Pasaulio žemėlapis, ${NET.length} demonstracinės stotys. Atverti žemėlapį.`)}"><svg class="dots" viewBox="96 30 880 372" aria-hidden="true"><path class="land" d="${worldPath}"/><path class="dark"/>${NET.map(s=>`<rect class="st" data-w="${s.id}"/>`).join('')}</svg><output></output></a>
 <div class="wCap"><p><i></i>${T('Birds, bats and insects. A bigger square means more.','Paukščiai, šikšnosparniai ir vabzdžiai. Didesnis kvadratas reiškia daugiau.')}</p>${demoTag()}</div>`
 const rects=[...el.querySelectorAll('.st')],dark=el.querySelector('.dark'),out=el.querySelector('output')
 const draw=b=>{
  const h=now-b,n=nightLine(h);dark.setAttribute('d','M'+n.p.map(([x,y])=>WX(x)+' '+WY(y)).join('L')+`L${WX(300)} ${WY(n.pole)}L${WX(-300)} ${WY(n.pole)}z`)
  NET.forEach((s,i)=>{const q=stepOf('life',netVal(s,'life',h)),w=q==null?0:size[q]*f,r=rects[i];r.setAttribute('width',w);r.setAttribute('height',w);r.setAttribute('x',+WX(s.lon)-w/2);r.setAttribute('y',+WY(s.lat)-w/2);r.classList.toggle('z',q===0)})
  out.textContent=b?T(b+' h ago','prieš '+b+' val.'):T('Now','Dabar')
 }
 let b=0;draw(0);worldStop()
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return
 let rest=3
 worldTimer=setInterval(()=>{if(!el.isConnected)return worldStop();const r=el.getBoundingClientRect();if(document.hidden||r.bottom<0||r.top>innerHeight)return;if(rest-->0)return;b=b?b-1:23;if(!b)rest=5;draw(b)},420)
}
// The station where a link between two signals shows best, so that the example on Home is true to its picture.
function bestPlace(a,b,way,hours){
 const to=hourNow(),range=(s,k)=>{const v=netSeries(s,k,to-hours+1,to).map(x=>scaled(k,x)??0);return Math.max(...v)-Math.min(...v)}
 return NET.filter(s=>!NETSTATE[s.id]).map(s=>({s,r:pairStat(s,a,b,to-hours+1,to)})).filter(x=>x.r.n===x.r.total&&x.r.r!=null).map(x=>({s:x.s,w:x.r.r*way*Math.min(range(x.s,a),range(x.s,b),.5)})).sort((x,y)=>y.w-x.w)[0].s
}
function homeView(){
 const to=hourNow()
 const finds=[['light','rlow',-1,T('After dark, distant radio gets stronger','Sutemus geriau girdėti tolimas radijo stotis'),T('At night the upper air bounces these waves back to the ground.','Naktį viršutiniai oro sluoksniai šias bangas atspindi atgal į žemę.')],
  ['insects','bats',1,T('More insects, more bats','Daugiau vabzdžių, daugiau šikšnosparnių'),T('Bats eat flying insects, so they go where the food is.','Šikšnosparniai minta skraidančiais vabzdžiais, todėl skrenda ten, kur yra maisto.')],
  ['wind','pm',-1,T('Wind clears the dust','Vėjas išpučia dulkes'),T('A school could pick a cleaner hour to go outside.','Mokykla galėtų eiti į lauką tada, kai oras švaresnis.')]].map(x=>[...x,bestPlace(x[0],x[1],x[2],72)])
 const row=(t,p,h)=>`<li><a href="${h}"><span class="h3">${t}</span><span class="soft">${p}</span>${goI()}</a></li>`
 main.innerHTML=`<section class="wrap hero"><div class="say"><h1>${T('The air is never empty','Oras niekada nėra tuščias')}</h1>
 <div><p class="lead">${T('Birds, bats, insects, sound, light, radio waves and dust share the same air. ETERIS shows them on one map, hour by hour, so you can see which ones change together.','Ore yra paukščių, šikšnosparnių, vabzdžių, garso, šviesos, radijo bangų ir dulkių. ETERIS viską rodo viename žemėlapyje, valanda po valandos, kad matytum, kas su kuo susiję.')}</p>
 <div class="acts"><a class="btn" href="#map">${T('Open the map','Atverti žemėlapį')}</a><a class="txt" href="#join">${T('Take part','Prisidėti')} ${goI()}</a></div></div></div>
 <div class="world" id="world"></div></section>

 <section class="wrap band" id="homeAir"></section>

 <section class="mist"><div class="wrap band"><h2 style="max-width:16ch">${T('What changes together','Kas keičiasi kartu')}</h2>
 <div class="finds">${finds.map(([a,b,,t,p,s],i)=>`<article><div id="fd${i}"></div><h3>${t}</h3><p class="soft">${p}</p><a class="txt" href="#patterns?s=${s.id}&a=${a}&b=${b}&d=7">${T('Look closer','Pažiūrėti iš arčiau')} ${goI()}</a></article>`).join('')}</div></div></section>

 <section class="wrap band"><h2 style="max-width:14ch">${T('Where would you start?','Nuo ko pradėtum?')}</h2><ul class="rows">
 ${row(T('Out of curiosity','Iš smalsumo'),T('Hear a bird that was recorded minutes ago.','Išgirsk paukštį, įrašytą prieš kelias minutes.'),'#radio')}
 ${row(T('At school','Mokykloje'),T('Run a 45-minute lesson. You only need paper and a clock.','Pravesk 45 minučių pamoką. Reikia tik popieriaus ir laikrodžio.'),'#lesson')}
 ${row(T('For a city','Miestui'),T('Compare a street before and after a change.','Palygink, kaip pasikeitė gatvė po pertvarkos.'),'#trial')}
 ${row(T('In research','Tyrimui'),T('Compare two signals in any city and download the data.','Palygink du signalus bet kuriame mieste ir atsisiųsk duomenis.'),'#patterns')}</ul></section>

 <section class="wrap band" style="padding-top:0"><div class="two"><h2>${T('Listen to three species','Paklausyk trijų rūšių')}</h2>
 <div class="stack"><ul class="spRow" style="width:100%">${RECS.map((r,i)=>`<li>${playBtn(i)}<a href="#species?id=${r[0]}"><b>${spName(r[0])}</b><br><em>${SP[r[0]].la}</em></a>${goI()}</li>`).join('')}</ul>
 <p class="soft">${T('Reference recordings, made elsewhere.','Pavyzdiniai įrašai, padaryti kitur.')}</p><a class="txt" href="#learn">${T('Open the field guide','Atverti žinyną')} ${goI()}</a></div></div></section>

 ${joinBand()}

 <section class="wrap band tight"><div class="two l"><h2 class="h3">${T('What is real and what is not','Kas tikra, o kas ne')}</h2><div class="stack s">
 <p>${T(`No ETERIS station is installed yet. The ${NET.length} stations and their data show how it would work. On the map you can switch to real public stations run by other networks.`,`ETERIS stočių dar nėra. ${NET.length} stotys ir jų duomenys tik rodo, kaip viskas veiktų. Žemėlapyje gali įjungti ir tikras viešas stotis, kurias prižiūri kiti tinklai.`)}</p>
 <a class="txt" href="#about">${T('About the project','Apie projektą')} ${goI()}</a></div></div></section>`
 worldHero($('#world'));drawHomeAir()
 finds.forEach(([a,b,,,,s],i)=>waves($('#fd'+i),{s,sigs:[a,b],to,hours:72,slider:false,sh:innerWidth<700?44:60}))
 bindPlays(main)
}
function drawHomeAir(){
 const s=curStation(),box=$('#homeAir')
 box.innerHTML=`<div class="airHead"><h2>${T('One day in ','Viena para: ')}${cityName(s)}</h2><button type="button" class="txt" id="homeNext">${T('Another city','Kitas miestas')}</button></div><div id="homeW"></div>
 <p class="soft" style="margin-top:20px">${T('A thicker line means more. Grey is night. Drag the square to change the hour. Demonstration data.','Kuo storesnė linija, tuo daugiau. Pilka spalva reiškia naktį. Stumk kvadratėlį ir pakeisk valandą. Duomenys demonstraciniai.')}</p>
 <details class="fold" style="margin-top:20px"><summary>${T('What do these numbers mean?','Ką reiškia šie skaičiai?')}</summary><p>${T('For birds, bats and insects we show how many times they were noticed in an hour, so one animal can count several times. Sound is in decibels. Light is in lux and includes daylight. Radio is the relative strength at a receiver. PM2.5 is fine dust. A gap means there is no data. Each row has its own scale.','Prie paukščių, šikšnosparnių ir vabzdžių rodome, kiek kartų jie pastebėti per valandą, todėl tas pats gyvūnas gali būti suskaičiuotas kelis kartus. Garsas matuojamas decibelais, o šviesa (kartu su dienos šviesa) liuksais. Prie radijo rodoma, kokio stiprumo signalą gauna imtuvas. PM2.5 yra smulkios dulkės. Tarpas reiškia, kad duomenų nėra. Kiekviena eilutė turi savo skalę.')}</p></details>`
 waves($('#homeW'),{s,sigs:MAINS,at:23-APP.back,sh:innerWidth<700?26:44,groups:true,onmove:(h,i)=>{APP.back=23-i}})
 $('#homeNext').onclick=()=>{let i=NET.indexOf(s);do i=(i+7)%NET.length;while(NETSTATE[NET[i].id]);APP.s=NET[i].id;drawHomeAir();$('#homeNext').focus()}
}
function joinBand(){return `<section class="joinB"><div class="wrap band"><div class="two l"><h2>${T('Your street is not on this map yet','Tavo gatvės šiame žemėlapyje dar nėra')}</h2><div class="stack"><p class="lead">${T('You can start without an account or any equipment. Ten minutes of listening is enough.','Pradėti gali be paskyros ir be įrangos. Užtenka dešimt minučių paklausyti.')}</p><div class="acts"><a class="btn" href="#join">${T('Take part','Prisidėti')}</a></div></div></div></div></section>`}

// ---------- short reference recordings ----------
let clipA=null,clipB=null
const playBtn=i=>`<button type="button" class="play" data-clip="${i}" aria-pressed="false" aria-label="${T('Play','Paleisti')}: ${spName(RECS[i][0])}">${PLAY}</button>`
function stopClip(){if(clipA){clipA.pause();clipA=null}if(clipB){clipB.innerHTML=PLAY;clipB.setAttribute('aria-pressed','false');clipB=null}}
function bindPlays(root){root.querySelectorAll('[data-clip]').forEach(b=>b.onclick=()=>{
 const same=clipB===b;stopClip();if(same)return
 clipB=b;b.innerHTML=STOP;b.setAttribute('aria-pressed','true');clipA=new Audio('wildlife/'+RECS[b.dataset.clip][0]+'.mp3');clipA.onended=stopClip;clipA.onerror=()=>{stopClip();b.setAttribute('aria-label',T('Recording unavailable','Įrašo paleisti nepavyko'))};clipA.play().catch(()=>stopClip())
})}

// ---------- Map ----------
let NM=null,nmMarks={},nmTimer=0,nmNight=null
const modeSeg=()=>`<div class="seg mode" role="group" aria-label="${T('Which stations to show','Kurias stotis rodyti')}"><button type="button" data-mode="demo" aria-pressed="${APP.mode==='demo'}">${T('Demonstration','Demonstracija')}</button><button type="button" data-mode="real" aria-pressed="${APP.mode==='real'}">${T('Real data','Tikri duomenys')}</button></div>`
function mapDispose(){worldStop();clearInterval(nmTimer);nmTimer=0;if(NM){try{NM.remove()}catch(e){}NM=null;nmMarks={};nmNight=null}}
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
 if(p.s2!=null)APP.s2=netBy(p.s2)&&p.s2!==APP.s?p.s2:''
 if(SIG[p.sig])APP.sig=p.sig
 if(p.back!=null&&+p.back>=0&&+p.back<24)APP.back=Math.floor(+p.back)
 const optB=k=>`<button type="button" class="g-${SIG[k].g}" data-sig="${k}" aria-pressed="${k===APP.sig}"><i></i>${sigName(k)}</button>`
 main.innerHTML=`<div class="mapPage" data-view="${APP.view}">
 <div class="mBar"><h1 id="mH"></h1><button type="button" class="sigB" id="sigB" aria-expanded="false" aria-controls="sigP"><i></i><span><b></b><small></small></span><svg class="chev" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 7l6 6 6-6"/></svg></button><button type="button" class="lstB" id="lstB"></button></div>
 <div class="sigP" id="sigP" hidden><p>${T('What do you want to see?','Ką nori matyti?')}</p>${GROUPS.map(g=>`<section><h2>${T(g.en,g.lt)}</h2><div>${(g.id==='life'?['life']:[]).concat(g.signals).map(optB).join('')}</div></section>`).join('')}</div>
 <aside class="mSide" aria-label="${T('Stations','Stotys')}"><div class="mHead"><label class="sr" for="mQ">${T('Find a city or a country','Rasti miestą arba šalį')}</label><input id="mQ" type="search" placeholder="${T('Find a city or a country','Rasti miestą arba šalį')}" autocomplete="off"></div><div class="mBody" id="mBody"></div></aside>
 <div class="mMain"><div id="netMap" role="region" aria-label="${T('Map of stations. The list shows the same stations as text.','Stočių žemėlapis. Tos pačios stotys yra sąraše.')}"></div>${modeSeg()}
 <div class="mFoot"><div class="mSay"><button type="button" class="txt" id="mTop"></button><div class="key" id="mKey"></div></div>
 <div class="mTime"><button type="button" class="play" id="mPlay" aria-label="${T('Play 24 hours','Paleisti 24 valandas')}">${PLAY}</button><input class="rng" id="mT" type="range" min="0" max="23" value="${23-APP.back}" aria-label="${T('Hour','Valanda')}"><output id="mTo"></output></div></div></div></div>`
 const root=$('.mapPage'),L=window.L
 if(!L){$('#netMap').innerHTML=`<p style="padding:72px 32px">${T('The map could not load. The list still works.','Žemėlapio įkelti nepavyko. Sąrašas veikia.')}</p>`}
 else{
  NM=L.map('netMap',{zoomControl:false,minZoom:.25,maxZoom:16,zoomSnap:.25,worldCopyJump:true,attributionControl:true})
  NM.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>').addAttribution('Natural Earth')
  L.control.zoom({position:'topright',zoomInTitle:T('Zoom in','Priartinti'),zoomOutTitle:T('Zoom out','Atitolinti')}).addTo(NM)
  const land=L.layerGroup(landET.map(q=>L.polygon(q.map(r=>r.map(([x,y])=>[y,x])),{className:'landET',interactive:false,smoothFactor:.6,fillOpacity:1})))
  nmNight=L.polygon([],{className:'nightET',interactive:false,smoothFactor:0,noClip:true});land.addLayer(nmNight)
  const osm=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,className:'osm',attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'})
  const zoomed=()=>{const z=NM.getZoom();$('#netMap').style.setProperty('--k',z<1.1?.85:z<2.5?1:1.25);if(z>=6){NM.addLayer(osm);NM.removeLayer(land)}else{NM.addLayer(land);NM.removeLayer(osm)}}
  const kept=!!APP.c;if(kept)NM.setView(APP.c,APP.z);else fitWorld()
  if(APP.view==='card'&&netBy(APP.s))centreOn(netBy(APP.s),false)
  NM.on('zoomend',zoomed);zoomed()
  NM.on('moveend',()=>{const c=NM.getCenter();APP.c=[c.lat,c.lng];APP.z=NM.getZoom();placeNames()})
  for(const s of NET){const m=nmMarks[s.id]=L.marker([s.lat,s.lon],{icon:L.divIcon({className:'',iconSize:[44,44],html:'<div class="mk"><i></i><b></b></div>'}),keyboard:true,title:'',alt:cityName(s)}).addTo(NM);m.on('click',()=>pickStation(s.id));m.bindTooltip('',{direction:'top',offset:[0,-14]})}
  setTimeout(()=>{if(NM){NM.invalidateSize();if(!kept&&APP.view!=='card')fitWorld();placeNames()}},60)
 }
 const panel=o=>{$('#sigP').hidden=!o;$('#sigB').setAttribute('aria-expanded',String(o));root.classList.toggle('picking',o);if(o)$('#sigP [aria-pressed=true]').focus({preventScroll:true})}
 $('#sigB').onclick=()=>panel($('#sigP').hidden)
 root.onkeydown=e=>{if(e.key==='Escape'&&!$('#sigP').hidden){panel(false);$('#sigB').focus()}}
 root.querySelectorAll('[data-sig]').forEach(b=>b.onclick=()=>{APP.sig=b.dataset.sig;panel(false);$('#sigB').focus({preventScroll:true});drawSig();drawMarks();if(APP.view!=='card')drawList();saveMap()})
 $('#lstB').onclick=()=>{panel(false);APP.view=APP.view==='list'?'map':'list';drawMapView()}
 $('#mTop').onclick=()=>{const id=$('#mTop').dataset.s;if(id)pickStation(id)}
 $('#mT').oninput=e=>{stopPlayDay();setBack(23-e.target.value)}
 $('#mPlay').onclick=()=>{if(nmTimer)return stopPlayDay();$('#mPlay').innerHTML=STOP;$('#mPlay').setAttribute('aria-label',T('Stop','Sustabdyti'));if(!APP.back)setBack(23);nmTimer=setInterval(()=>{if(!APP.back)return stopPlayDay();setBack(APP.back-1)},700)}
 $('#mQ').oninput=()=>{if(APP.view==='card')APP.view='list';drawMapView()}
 drawSig();drawMapView();setBack(APP.back)
}
// All stations in view, whatever the shape of the screen.
function fitWorld(){const b=$('#netMap'),w=b.clientWidth,h=b.clientHeight;NM.setView([21,27],Math.max(.25,Math.min(3,Math.log2(w*360/(312*256)),Math.log2(h/(.47*256)))),{animate:false})}
function stopPlayDay(){clearInterval(nmTimer);nmTimer=0;const b=$('#mPlay');if(b){b.innerHTML=PLAY;b.setAttribute('aria-label',T('Play 24 hours','Paleisti 24 valandas'))}}
function setBack(b){
 APP.back=b;const r=$('#mT');if(!r)return
 r.value=23-b;const t=b?T(b+' h ago','prieš '+b+' val.'):T('Now','Dabar')
 $('#mTo').textContent=t;r.setAttribute('aria-valuetext',t)
 $('#mH').textContent=b?T('What was in the air '+b+' h ago','Kas buvo ore prieš '+b+' val.'):T('What is in the air now','Kas ore yra dabar')
 drawMarks();if(APP.card)APP.card.set(23-b,true);if(APP.view==='card')drawHeard();else if(!nmTimer||innerWidth>940)drawList();if(!nmTimer)saveMap()
}
function drawSig(){
 const k=APP.sig,b=$('#sigB');b.className='sigB g-'+SIG[k].g;b.querySelector('b').textContent=sigName(k);b.querySelector('small').textContent=T(...SHORT[k])
 document.querySelectorAll('.sigP [data-sig]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.sig===k)))
 const real=x=>k==='light'?Math.round(10**x-1):x
 $('#mKey').className='key g-'+SIG[k].g
 $('#mKey').innerHTML=`<span>${fmtNum(k,real(SIG[k].lo))}</span>${[1,2,3,4,5].map(n=>`<i class="s${n}"></i>`).join('')}<span>${fmtNum(k,real(SIG[k].hi))}</span>`
}
const isPicked=id=>APP.view==='card'&&(id===APP.s||id===APP.s2)
function drawMarks(){
 const h=stateHour(),k=APP.sig;let top=null
 for(const s of NET){
  const v=netVal(s,k,h);if(v!=null&&(!top||v>top.v))top={s,v}
  const m=nmMarks[s.id];if(!m)continue
  const el=m.getElement(),n=stepOf(k,v),d=el.firstChild
  d.className=`mk g-${SIG[k].g} ${n==null?'none':'s'+n}${isPicked(s.id)?' on':''}`
  d.lastChild.innerHTML=`${cityName(s)} <span>${v==null?'':fmtNum(k,v)}</span>`
  const t=cityName(s)+', '+fmtVal(k,v);el.setAttribute('aria-label',t);m.setTooltipContent(t);m.setZIndexOffset(isPicked(s.id)?9000:1000-(n??0)*150)
 }
 if(nmNight){const n=nightLine(h);nmNight.setLatLngs([...n.p.map(([x,y])=>[y,x]),[n.pole,300],[n.pole,-300]])}
 const b=$('#mTop');b.dataset.s=top?.v>0||SIG[k].lo<0?top.s.id:'';b.disabled=!b.dataset.s
 b.innerHTML=b.dataset.s?`${T('Highest','Daugiausia')}: ${cityName(top.s)} ${fmtNum(k,top.v)}`:T('None in this hour','Šią valandą niekur')
 placeNames()
}
// Names appear only where they fit: chosen stations first, then the highest values.
function placeNames(){
 if(!NM)return
 const k=APP.sig,h=stateHour(),size=NM.getSize(),busy=[{l:0,t:0,r:270,b:58},{l:size.x-54,t:0,r:size.x,b:100},{l:size.x-190,t:size.y-26,r:size.x,b:size.y}],hit=(a,b)=>a.l<b.r&&a.r>b.l&&a.t<b.b&&a.b>b.t
 const all=NET.map(s=>{const p=NM.latLngToContainerPoint([s.lat,s.lon]),v=netVal(s,k,h);return {s,p,v,n:stepOf(k,v)??1,on:isPicked(s.id)}}).filter(x=>x.p.x>-20&&x.p.x<size.x+20&&x.p.y>-20&&x.p.y<size.y+20)
 const kk=NM.getZoom()<1.1?.85:NM.getZoom()<2.5?1:1.25,zz=[7,9,13,17,22,28];all.forEach(x=>{const w=zz[x.n]*kk/2+1;x.box={l:x.p.x-w,r:x.p.x+w,t:x.p.y-w,b:x.p.y+w}})
 all.sort((a,b)=>b.on-a.on||(b.v??-1e9)-(a.v??-1e9))
 const near=NM.getZoom()>=3,seen=size.y-(APP.view==='card'?sheetCover():0)
 for(const x of all){
  const el=nmMarks[x.s.id].getElement().firstChild,t=el.lastChild.textContent.length*8.1+4,w=x.box.r-x.p.x+4,p=x.p
  el.classList.remove('nR','nL','nT','nB')
  if(!x.on&&!near&&(x.v==null||x.n===0))continue
  const spots=[['R',{l:p.x+w,r:p.x+w+t,t:p.y-11,b:p.y+11}],['L',{l:p.x-w-t,r:p.x-w,t:p.y-11,b:p.y+11}],['T',{l:p.x-t/2,r:p.x+t/2,t:p.y-w-20,b:p.y-w}],['B',{l:p.x-t/2,r:p.x+t/2,t:p.y+w,b:p.y+w+20}]],inside=b=>b.l>2&&b.r<size.x-2&&b.b<seen
  const ok=spots.find(([,b])=>inside(b)&&!busy.some(z=>hit(b,z))&&!all.some(z=>z!==x&&hit(b,z.box)))||(x.on&&(spots.find(([,b])=>inside(b)&&!busy.some(z=>hit(b,z)))||spots.find(([,b])=>inside(b))))
  if(ok){el.classList.add('n'+ok[0]);busy.push(ok[1])}
 }
}
function saveMap(){if(location.hash.split('?')[0]!=='#map'||APP.mode!=='demo')return;const c=APP.view==='card';keepUrl('map',{s:c?APP.s:null,s2:c?APP.s2||null:null,sig:APP.sig==='life'?null:APP.sig,back:APP.back||null})}
function drawMapView(){
 const root=$('.mapPage'),l=APP.view==='list';root.dataset.view=APP.view
 $('#lstB').setAttribute('aria-label',l?T('Map','Žemėlapis'):T('List','Sąrašas'));$('#lstB').innerHTML=ico(l?'map':'list')+`<span>${l?T('Map','Žemėlapis'):T('List','Sąrašas')}</span>`
 if(APP.view==='card')drawCard();else{APP.card=null;drawList()}
 drawMarks();saveMap()
}
function drawList(){
 const box=$('#mBody'),q=$('#mQ').value.trim().toLowerCase(),h=stateHour(),k=APP.sig,norm=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 const rows=NET.filter(s=>!q||[s.en,s.lt,s.cen,s.clt].some(x=>norm(x).includes(norm(q)))).map(s=>({s,v:netVal(s,k,h)})).sort((a,b)=>(b.v??-1e9)-(a.v??-1e9))
 box.innerHTML=rows.length?`<ul class="sList">${rows.map(({s,v})=>`<li><button type="button" data-s="${s.id}"><b>${cityName(s)}</b><span class="v${v==null?' gapT':''}">${fmtVal(k,v)}</span><span class="soft">${countryName(s)}, ${localClock(s,h)}</span>${stripe(k,netSeries(s,k,h-23,h),{quiet:1})}</button></li>`).join('')}</ul>`:`<div class="stack"><p>${T('No demonstration station there yet.','Demonstracinės stoties ten dar nėra.')}</p><button type="button" class="ghost" data-mode="real">${T('Search real stations','Ieškoti tikrų stočių')}</button><a class="txt" href="#join">${T('Suggest a place','Pasiūlyti vietą')} ${goI()}</a></div>`
 box.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>pickStation(b.dataset.s))
}
// How much of the map the station sheet hides on a phone.
function sheetCover(){if(innerWidth>940)return 0;const p=$('.mapPage').getBoundingClientRect();return Math.max(0,$('#netMap').getBoundingClientRect().bottom-(p.bottom-p.height*.6))}
// On a phone the station sheet covers the lower part, so the marker sits in the upper part.
function centreOn(s,animate){
 const s2=netBy(APP.s2),low=sheetCover()
 if(s2){NM.fitBounds([[s.lat,s.lon],[s2.lat,s2.lon]],{paddingTopLeft:[40,72],paddingBottomRight:[40,low+18],maxZoom:4,animate});return}
 const z=Math.max(NM.getZoom(),3.25),p=NM.project([s.lat,s.lon],z);p.y+=low*.5-(low?26:0);NM.setView(NM.unproject(p,z),z,{animate})
}
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches
function pickStation(id){
 stopPlayDay();if(APP.s2===id)APP.s2='';APP.s=id;APP.view='card';drawMapView();$('.mSide').scrollTop=0
 if(NM)centreOn(netBy(id),!calm())
 $('#cH')?.focus({preventScroll:true})
}
// Two places, one row for each signal, the same 24 hours.
function pairRows(el,s,t,sigs){
 const h=hourNow(),av=(x,k)=>{const v=netSeries(x,k,h-23,h).map(v=>scaled(k,v)).filter(v=>v!=null);return v.length?mean(v):null}
 const diff=SIGS.filter(k=>!['rlow','rvhf'].includes(k)).map(k=>({k,d:(av(s,k)??0)-(av(t,k)??0)})).filter(x=>Math.abs(x.d)>.06).sort((a,b)=>Math.abs(b.d)-Math.abs(a.d)).slice(0,3)
 const words=diff.map(x=>T(...SIG[x.k][x.d>0?'up':'down'])).join(', ')
 el.innerHTML=`<p class="cSay">${diff.length?T(`${s.en}, compared with ${t.en}: ${words}.`,`${s.lt} ir ${t.lt}. Pirmame mieste ${words}.`):T('Over 24 hours these two places are much alike.','Per parą abu miestai buvo labai panašūs.')} <span class="soft">${T('24-hour average.','24 valandų vidurkis.')}</span></p>
 <div class="cmp"><div class="ch2"><b>${cityName(s)}</b><b>${cityName(t)}</b></div>${sigs.map(k=>`<div class="cr"><span>${sigName(k)}</span>${[s,t].map((x,i)=>`<div><span class="sp">${stripe(k,netSeries(x,k,h-23,h))}</span><output data-c="${i}${k}"></output></div>`).join('')}</div>`).join('')}</div>`
 const set=i=>{el.style.setProperty('--at',(i+.5)/24*100+'%');[s,t].forEach((x,j)=>sigs.forEach(k=>{const v=netVal(x,k,h-23+i),o=el.querySelector(`[data-c="${j}${k}"]`);o.textContent=fmtVal(k,v);o.className=v==null?'gapT':''}))}
 set(23-APP.back);return {set}
}
function drawCard(){
 const s=netBy(APP.s),t=netBy(APP.s2),st=NETSTATE[s.id],box=$('#mBody'),sigs=APP.all?SIGS:MAINS
 box.innerHTML=`<article class="card"><div class="hd"><h2 id="cH" tabindex="-1">${cityName(s)}</h2><button type="button" class="xB" id="cB" aria-label="${T('Close, back to all stations','Užverti, grįžti prie visų stočių')}">${ico('close')}</button><p class="soft" id="cW"></p>${st?`<p class="gapT">${st==='off'?T('No data for 9 hours. That is why the lines break off.','Jau 9 valandas nėra duomenų, todėl linijos nutrūksta.'):T('Reports one hour late.','Duomenys vėluoja valandą.')}</p>`:''}</div>
 <label class="cmpL${t?'':' none'}" for="c2"><span>${T('Compare with','Palyginti su')}</span><select id="c2">${opt('',t?T('nothing','niekuo'):T('Compare with another city','Palyginti su kitu miestu'),APP.s2||'')}${NET.filter(x=>x!==s).sort((a,b)=>cityName(a).localeCompare(cityName(b),LANG.now)).map(x=>opt(x.id,cityName(x),APP.s2||'')).join('')}</select></label>
 <div><div id="cWv"></div><button type="button" class="txt" id="cAll" aria-expanded="${APP.all}">${APP.all?T('Fewer signals','Mažiau signalų'):T(`All ${SIGS.length} signals`,`Visi ${SIGS.length} signalų`)}</button></div>
 ${t?'':`<section class="stack s" style="justify-items:stretch"><h3>${T('Noticed in this hour','Kas pastebėta šią valandą')}</h3><div id="cSp"></div></section>`}
 <div class="acts"><a class="btn" href="#patterns?s=${s.id}&s2=${t?t.id:''}">${T('What changes together here?','Kas čia keičiasi kartu?')}</a><button type="button" class="ghost" id="cL">${T('Copy link','Kopijuoti nuorodą')}</button><button type="button" class="ghost" id="cC">${T('24 h CSV','24 val. CSV')}</button><span role="status" id="cM"></span></div>
 <details class="fold"><summary>${T('About these readings','Apie šiuos duomenis')}</summary><p>${T('These values are simulated to show what an ETERIS station would report, so do not use them as evidence. One animal can call many times. A gap means missing data. Radio levels say nothing about harm.','Duomenys simuliuoti ir rodo, ką matuotų ETERIS stotis, todėl jais remtis negalima. Tas pats gyvūnas gali atsiliepti daug kartų. Tarpas reiškia, kad duomenų trūksta. Radijo signalo stiprumas nieko nesako apie žalą.')}</p></details></article>`
 APP.card=t?pairRows($('#cWv'),s,t,sigs):waves($('#cWv'),{s,sigs,at:23-APP.back,onmove:(x,i)=>{if(23-i!==APP.back)setBack(23-i)}})
 $('#cB').onclick=()=>{APP.view='map';APP.s2='';drawMapView();if(NM&&innerWidth<=940)fitWorld();$('#lstB').focus({preventScroll:true})}
 $('#c2').onchange=e=>{APP.s2=e.target.value;drawCard();drawMarks();saveMap();if(NM)centreOn(s,!calm());$('#c2').focus({preventScroll:true})}
 $('#cAll').onclick=()=>{APP.all=!APP.all;drawCard();$('#cAll').focus()}
 $('#cL').onclick=async()=>{saveMap();try{await navigator.clipboard.writeText(location.href);$('#cM').textContent=T('Link copied.','Nuoroda nukopijuota.')}catch(e){$('#cM').textContent=location.href}}
 $('#cC').onclick=()=>{csvDown(s,SIGS,hourNow()-23,hourNow());if(t)csvDown(t,SIGS,hourNow()-23,hourNow());$('#cM').textContent=T('Saved.','Išsaugota.')}
 drawHeard()
}
function drawHeard(){
 const s=netBy(APP.s),h=stateHour(),box=$('#cSp');$('#cW').textContent=`${countryName(s)}. ${T(...SITES[s.site])}. ${localClock(s,h)}, ${dayWords(s,h).toLowerCase()}.`
 if(!box)return
 const r=heardAt(s,h),gap=netVal(s,'birds',h)==null,b=netVal(s,'bats',h)
 box.innerHTML=r.length||b?`<ul class="spRow">${r.map(x=>`<li>${SP[x.id].rec!=null?playBtn(SP[x.id].rec):''}<a href="#species?id=${x.id}"><b>${spName(x.id)}</b><br><em>${spSub(x.id)}</em></a><span class="soft">${x.n}</span></li>`).join('')}${b?`<li><span class="bat"><b>${sigName('bats')}</b><br><span class="soft">${T('Counted, not named','Suskaičiuoti, rūšis nenustatyta')}</span></span><span class="soft">${b}</span></li>`:''}</ul>${r.some(x=>SP[x.id].rec!=null)?`<p class="soft" style="margin-top:12px">${T('You will hear a reference recording made elsewhere.','Išgirsi pavyzdinį įrašą. Jis darytas ne čia.')}</p>`:''}`:`<p class="soft">${gap?T('No reading in this hour.','Šios valandos duomenų nėra.'):T('Nothing in this hour. Try dawn or dusk.','Šią valandą nieko. Pabandyk ankstyvą rytą arba vakarą.')}</p>`
 bindPlays(box)
}
function csvDown(s,sigs,from,to,name){
 const rows=[['station','city','country','lat','lon','data_status','timestamp_utc','local_time',...sigs.map(k=>k+' ('+SIG[k].unit[0]+')')]]
 for(let h=from;h<=to;h++)rows.push(['DEMO-'+pad2(s.n),s.en,s.cen,s.lat,s.lon,'simulated demonstration',new Date(h*HOUR).toISOString(),localDate(s,h).toISOString().slice(0,16).replace('T',' '),...sigs.map(k=>netVal(s,k,h)??'')])
 save(name||`eteris-demonstration-${s.id}.csv`,rows.map(r=>r.map(c=>/[",\n]/.test(c)?'"'+String(c).replace(/"/g,'""')+'"':c).join(',')).join('\n'))
}
