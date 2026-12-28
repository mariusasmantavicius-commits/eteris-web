// ETERIS · shared state, small parts, Home and the demonstration Map. Router: shell.js.
const APP={s:null,s2:'',sig:'life',back:0,mode:'real',view:'map',all:false,sp:0,c:null,z:null}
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
 const from=to-hours+1,data=sigs.map(k=>netSeries(s,k,from,to)),tops=sigs.map((k,j)=>topOf(k,s.real,data[j]));let i=at??hours-1
 let night='',p=[]
 for(let j=0;j<hours;j++){const n=sunHeight(s,from+j)<-1;p.push(`${n?'var(--night)':'transparent'} ${j/hours*100}% ${(j+1)/hours*100}%`)}
 night=`linear-gradient(90deg,${p.join(',')})`
 let last=''
 el.classList.add('wv');el.style.setProperty('--n',hours);if(sh)el.style.setProperty('--sh',sh+'px')
 el.innerHTML=`<div class="plot"><div class="night" style="background:${night}"></div></div><div class="plot"><div class="cur"></div></div>`+
 sigs.map((k,j)=>{const f=SIG[k].g!==last;last=SIG[k].g;return `${f&&groups?`<h3 class="gl">${T(groupOf(k).en,groupOf(k).lt)}</h3>`:''}<div class="r${f?' first':''}"><span class="n">${sigName(k)}</span><span class="sp">${stripe(k,data[j],{hi:tops[j]})}</span><output data-j="${j}"></output></div>`}).join('')+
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
// The whole network as one picture that runs through the last 24 hours. A tap opens the map. The motion can be stopped.
let worldOff=false
function worldHero(el){
 if(!worldPath)worldPath=landET.map(p=>p.map(r=>'M'+r.map(([x,y])=>((x+180)*2.6).toFixed(0)+' '+((84-y)*2.9).toFixed(0)).join('L')+'z').join('')).join('')
 const f=innerWidth<700?1.9:1.1,now=hourNow()
 el.innerHTML=`<a href="#map?m=demo" aria-label="${T(`World map, ${NET.length} demonstration stations. Open the map.`,`Pasaulio žemėlapis, ${NET.length} demonstracinės stotys. Atverti žemėlapį.`)}"><svg class="dots" viewBox="96 30 880 372" aria-hidden="true"><path class="land" d="${worldPath}"/><path class="dark"/>${NET.map(s=>`<g data-w="${s.id}" transform="translate(${WX(s.lon)} ${WY(s.lat)})">${`<path d="M${-9*f} ${-8.4*f}h${1.6*f}v${17*f}h${-1.6*f}z"/>`}${LIFE.map((k,i)=>`<rect class="k-${k}" x="${-7*f}" y="${(-8.4+i*6)*f}" height="${5*f}"/>`).join('')}</g>`).join('')}</svg><output></output></a>
 <div class="wCap"><p class="key life">${LIFE.map(k=>`<span class="tk k-${k}"><i></i>${lifeName(k)}</span>`).join('')}</p><button type="button" class="txt" id="wPause"></button>${demoTag()}</div>`
 const G=[...el.querySelectorAll('g')].map(g=>[...g.querySelectorAll('rect')]),dark=el.querySelector('.dark'),out=el.querySelector('output'),btn=el.querySelector('#wPause')
 const draw=b=>{
  const h=now-b,n=nightLine(h);dark.setAttribute('d','M'+n.p.map(([x,y])=>WX(x)+' '+WY(y)).join('L')+`L${WX(300)} ${WY(n.pole)}L${WX(-300)} ${WY(n.pole)}z`)
  NET.forEach((s,i)=>LIFE.forEach((k,j)=>{const q=stepOf(k,netVal(s,k,h));G[i][j].setAttribute('width',q==null?0:q*3.6*f)}))
  out.textContent=b?T(b+' h ago','prieš '+b+' val.'):T('Now','Dabar')
 }
 let b=0,rest=3;draw(0);worldStop()
 const run=()=>{worldStop();if(worldOff)return;worldTimer=setInterval(()=>{if(!el.isConnected)return worldStop();const r=el.getBoundingClientRect();if(document.hidden||r.bottom<0||r.top>innerHeight)return;if(rest-->0)return;b=b?b-1:23;if(!b)rest=5;draw(b)},480)}
 const lab=()=>{btn.textContent=worldOff?T('Play 24 hours','Paleisti 24 valandas'):T('Stop the motion','Sustabdyti judėjimą');btn.setAttribute('aria-pressed',String(worldOff))}
 if(calm())worldOff=true
 btn.onclick=()=>{worldOff=!worldOff;rest=0;if(worldOff){worldStop();b=0;draw(0)}else run();lab()};lab();run()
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
  ['wind','pm',-1,T('Wind clears the dust','Vėjas išpučia dulkes'),T('A school could pick a cleaner hour to go outside.','Mokykla galėtų eiti į lauką tada, kai oras švaresnis.')]].map(x=>[...x,bestPlace(x[0],x[1],x[2],168)])
 const row=(t,p,h)=>`<li><a href="${h}"><span class="h3">${t}</span><span class="soft">${p}</span>${goI()}</a></li>`
 main.innerHTML=`<section class="wrap hero"><div class="say"><h1>${T('The air is never empty','Oras niekada nėra tuščias')}</h1>
 <div><p class="lead">${T('Birds, bats, insects, sound, light, radio waves and dust share the same air. ETERIS shows them on one map, hour by hour, so you can see which ones change together.','Ore yra paukščių, šikšnosparnių, vabzdžių, garso, šviesos, radijo bangų ir dulkių. ETERIS viską rodo viename žemėlapyje, valanda po valandos, kad matytum, kas su kuo susiję.')}</p>
 <div class="acts"><a class="btn" href="#map">${T('Open the map','Atverti žemėlapį')}</a><a class="txt" href="#join">${T('Take part','Prisidėti')} ${goI()}</a></div></div></div>
 <div class="world" id="world"></div></section>

 <section class="wrap band"><div class="two l"><div class="stack" id="homeSay"><h2>${T('Somebody sang a moment ago','Kažkas ką tik čiulbėjo')}</h2><p class="lead">${T('A real recording from a public station. A computer named the bird. Listen and say if it is right.','Tikras įrašas iš viešos stoties. Paukštį atpažino kompiuteris. Paklausyk ir pasakyk, ar jis teisus.')}</p>${realTag()}</div><div id="homeClip" class="figure"></div></div></section>

 <section class="wrap band" id="homeAir" style="padding-top:0"></section>

 <section class="mist"><div class="wrap band"><h2 style="max-width:16ch">${T('What changes together','Kas keičiasi kartu')}</h2><div style="margin-top:20px">${demoTag()}</div>
 <div class="finds">${finds.map(([a,b,,t,p,s],i)=>`<article><div id="fd${i}"></div><h3>${t}</h3><p class="soft">${p} ${T(`${s.en}, last 7 days.`,`${s.lt}, paskutinės 7 dienos.`)}</p><a class="txt" href="#patterns?s=${s.id}&a=${a}&b=${b}&d=7">${T('Look closer','Pažiūrėti iš arčiau')} ${goI()}</a></article>`).join('')}</div></div></section>

 <section class="wrap band"><h2 style="max-width:14ch">${T('Where would you start?','Nuo ko pradėtum?')}</h2><ul class="rows">
 ${row(T('Out of curiosity','Iš smalsumo'),T('Find the live station closest to you and hear what it noticed today.','Rask arčiausiai tavęs veikiančią stotį ir išgirsk, ką ji šiandien pastebėjo.'),'#map')}
 ${row(T('At school','Mokykloje'),T('Run a 45-minute lesson. You only need paper and a clock.','Pravesk 45 minučių pamoką. Reikia tik popieriaus ir laikrodžio.'),'#lesson')}
 ${row(T('For a city','Miestui'),T('Compare a street before and after a change.','Palygink, kaip pasikeitė gatvė po pertvarkos.'),'#trial')}
 ${row(T('In research','Tyrimui'),T('Compare real bird calls with sound, light and weather, and download the data.','Palygink tikrus paukščių balsus su garsu, šviesa ir orais ir atsisiųsk duomenis.'),'#patterns')}</ul></section>

 ${joinBand()}

 <section class="wrap band tight"><div class="two l"><h2 class="h3">${T('What is real and what is not','Kas tikra, o kas ne')}</h2><div class="stack s">
 <p>${T(`Real: the public stations on the map, their recordings and the links you find with them. Other people run those stations.`,`Tikra: viešos stotys žemėlapyje, jų įrašai ir ryšiai, kuriuos su jomis randi. Tas stotis prižiūri kiti žmonės.`)}</p><p>${T(`A demonstration: the ${NET.length} ETERIS stations, which are not installed yet. Their values are simulated and show what one shared station would measure, radio waves included.`,`Demonstracija: ${NET.length} ETERIS stotys, kurių dar nėra. Jų reikšmės simuliuotos ir rodo, ką matuotų viena bendra stotis, įskaitant radijo bangas.`)}</p>
 <a class="txt" href="#about">${T('About the project','Apie projektą')} ${goI()}</a></div></div></section>`
 worldHero($('#world'));drawHomeAir();clipNow($('#homeClip'),{fallback:recFallback(),none:()=>{$('#homeSay').innerHTML=`<h2>${T('Three voices to start with','Trys balsai pradžiai')}</h2><p class="lead">${T('Learn to tell them apart, then come back for a live recording.','Išmok juos atskirti ir vėliau grįžk paklausyti naujausių įrašų.')}</p>`}})
 finds.forEach(([a,b,,,,s],i)=>waves($('#fd'+i),{s,sigs:[a,b],to,hours:168,slider:false,sh:innerWidth<700?44:60}))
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
const recFallback=()=>`<div class="stack s" style="justify-items:stretch"><p>${T('No live recording is available right now. Here are three reference recordings made elsewhere.','Šiuo metu gyvų įrašų gauti nepavyko. Štai trys pavyzdiniai įrašai, padaryti kitur.')}</p><ul class="spRow">${RECS.map((r,i)=>`<li>${playBtn(i)}<a href="#species?id=${r[0]}"><b>${spName(r[0])}</b><br><em>${SP[r[0]].la}</em></a></li>`).join('')}</ul></div>`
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
// One map for both kinds of data. The demonstration shows the 36 planned stations, "Real data" shows public stations
// that exist today. Controls, marks, list and station card are the same, and every view says which data it holds.
let NM=null,nmMarks={},nmTimer=0,nmNight=null,nmMove=0
const isReal=()=>APP.mode==='real'
const modeSeg=()=>`<div class="seg mode" role="group" aria-label="${T('Which stations to show','Kurias stotis rodyti')}"><button type="button" data-mode="real" aria-pressed="${isReal()}">${T('Real data','Tikri duomenys')}</button><button type="button" data-mode="demo" aria-pressed="${!isReal()}">${T('Demonstration','Demonstracija')}</button></div>`
const realTag=t=>`<span class="realT">${t||T('Real data','Tikri duomenys')}</span>`
const pairOf={light:'light_r',light_r:'light',sound:'sound_r',sound_r:'sound'}
// The chosen signal, or its closest relative when this kind of station does not report it.
function mapSig(){const k=APP.sig;return isReal()?(RMAP.includes(k)?k:RMAP.includes(pairOf[k])?pairOf[k]:'birds'):(SIGS.includes(k)||k==='life'?k:pairOf[k]||'life')}
const mapSet=()=>isReal()?realShown():NET
// Mark sizes on the real map: a busy station names hundreds of calls an hour.
const mapTop=k=>isReal()&&k==='birds'?200:SIG[k].hi
const mapVal=(s,k)=>s.real?(s.now?.[k]??null):netVal(s,k,stateHour())
const lifeSteps=s=>LIFE.map(k=>stepOf(k,netVal(s,k,stateHour())))
const lifeName=k=>({birds:T('Birds','Paukščiai'),bats:T('Bats','Šikšnosparniai'),insects:T('Insects','Vabzdžiai')})[k]
const triMark=st=>`<span class="tri">${LIFE.map((k,i)=>`<i class="k-${k}" style="--w:${st[i]??0}"></i>`).join('')}</span>`
function mapDispose(){worldStop();clearInterval(nmTimer);nmTimer=0;clearTimeout(nmMove);if(NM){try{NM.remove()}catch(e){}NM=null;nmMarks={};nmNight=null}}
function setMode(m){
 if(m===APP.mode)return
 if(NM){const c=NM.getCenter();APP.c=[c.lat,c.lng];APP.z=NM.getZoom()}
 const s=netBy(APP.s);APP.mode=m;APP.s2='';REAL.near=[];REAL.focus=null
 // The same city stays open on the other side when it has a station there.
 if(APP.view==='card'&&s){const other=m==='real'?REAL.list.find(x=>x.city===s.id):NET.find(x=>x.id===s.city);if(other)APP.s=other.id;else{APP.view='map';APP.s=null}}
 if(m==='demo'&&APP.s&&!NET.some(x=>x.id===APP.s))APP.s=null
 keepUrl('map',{m:m==='demo'?'demo':null,s:APP.view==='card'?APP.s:null})
 route(true)
}
function mapView(p){
 const id=p.s||''
 if(/^bw\d+$/.test(id)){APP.mode='real';APP.s=id;APP.view='card'}
 else if(NET.some(s=>s.id===id)){APP.mode='demo';APP.s=id;APP.view='card'}
 else{if(p.m==='demo'||p.m==='real')APP.mode=p.m;if(APP.view==='card'&&!(isReal()?REAL.st[APP.s]:NET.some(s=>s.id===APP.s)))APP.view='map'}
 if(p.s2!=null)APP.s2=p.s2!==APP.s&&(isReal()?/^bw\d+$/.test(p.s2):NET.some(s=>s.id===p.s2))?p.s2:''
 if(SIG[p.sig])APP.sig=p.sig
 if(p.back!=null&&+p.back>=0&&+p.back<24)APP.back=Math.floor(+p.back)
 const R=isReal(),optB=k=>`<button type="button" class="g-${SIG[k].g}" data-sig="${k}" aria-pressed="${k===mapSig()}"><i></i>${sigName(k)}</button>`
 main.innerHTML=`<div class="mapPage${R?' real':''}" data-view="${APP.view}">
 <div class="mBar"><h1 id="mH"></h1><button type="button" class="sigB" id="sigB" aria-expanded="false" aria-controls="sigP"><i></i><span><b></b><small></small></span><svg class="chev" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 7l6 6 6-6"/></svg></button><button type="button" class="lstB" id="lstB"></button></div>
 <div class="sigP" id="sigP" hidden><p>${T('What do you want to see?','Ką nori matyti?')}</p>${GROUPS.map(g=>`<section><h2>${T(g.en,g.lt)}</h2><div>${(R?RMAP.filter(k=>SIG[k].g===g.id):(g.id==='life'?['life']:[]).concat(g.signals)).map(optB).join('')}</div></section>`).join('')}
 ${R?`<div class="stack s" style="padding-top:28px"><p class="soft">${T('We found no open network that publishes radio waves near the ground. Bats and insects are named by some stations: open one to see them.','Neradome atviro tinklo, kuris skelbtų radijo bangas prie žemės. Šikšnosparnius ir vabzdžius atpažįsta tik dalis stočių, juos matysi atvėręs stotį.')}</p><button type="button" class="txt" data-mode="demo">${T('See all signals in the demonstration','Visi signalai demonstracijoje')}</button><a class="txt" href="#layers">${T('Satellite, radar and dust sensors','Palydovai, radaras ir dulkių jutikliai')} ${goI()}</a></div>`:''}</div>
 <aside class="mSide" aria-label="${T('Stations','Stotys')}"><form class="mHead" id="mF" role="search"><label class="sr" for="mQ">${T('Find a city or a country','Rasti miestą arba šalį')}</label><input id="mQ" type="search" placeholder="${R?T('Find any city','Rasti bet kurį miestą'):T('Find a city or a country','Rasti miestą arba šalį')}" autocomplete="off" enterkeyhint="search"></form><div class="mBody" id="mBody"></div></aside>
 <div class="mMain"><div id="netMap" role="region" aria-label="${T('Map of stations. The list shows the same stations as text.','Stočių žemėlapis. Tos pačios stotys yra sąraše.')}"></div>${modeSeg()}
 <div class="mFoot"><div class="mSay"><button type="button" class="txt" id="mTop"></button><div class="key" id="mKey"></div></div>
 ${R?`<div class="mLive"><span id="mAt" role="status"></span><button type="button" class="txt" id="mRe">${T('Refresh','Atnaujinti')}</button></div>`:`<div class="mTime"><button type="button" class="play" id="mPlay" aria-label="${T('Play 24 hours','Paleisti 24 valandas')}">${PLAY}</button><input class="rng" id="mT" type="range" min="0" max="23" value="${23-APP.back}" aria-label="${T('Hour','Valanda')}"><output id="mTo"></output></div>`}</div></div></div>`
 const root=$('.mapPage'),L=window.L
 if(!L){$('#netMap').innerHTML=`<p style="padding:72px 32px">${T('The map could not load. The list still works.','Žemėlapio įkelti nepavyko. Sąrašas veikia.')}</p>`}
 else{
  NM=L.map('netMap',{zoomControl:false,minZoom:.25,maxZoom:16,zoomSnap:.25,worldCopyJump:true,attributionControl:true})
  NM.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>').addAttribution('Natural Earth')
  if(R)NM.attributionControl.addAttribution('<a href="https://www.birdweather.com">BirdWeather</a>')
  L.control.zoom({position:'topright',zoomInTitle:T('Zoom in','Priartinti'),zoomOutTitle:T('Zoom out','Atitolinti')}).addTo(NM)
  const land=L.layerGroup(landET.map(q=>L.polygon(q.map(r=>r.map(([x,y])=>[y,x])),{className:'landET',interactive:false,smoothFactor:.6,fillOpacity:1})))
  nmNight=L.polygon([],{className:'nightET',interactive:false,smoothFactor:0,noClip:true});land.addLayer(nmNight)
  const osm=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,className:'osm',attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'})
  const zoomed=()=>{const z=NM.getZoom();$('#netMap').style.setProperty('--k',z<1.1?.85:z<2.5?1:1.25);if(z>=6){NM.addLayer(osm);NM.removeLayer(land)}else{NM.addLayer(land);NM.removeLayer(osm)}}
  const kept=!!APP.c;if(kept)NM.setView(APP.c,APP.z);else fitWorld()
  if(APP.view==='card'&&netBy(APP.s)?.lat!=null)centreOn(netBy(APP.s),false)
  NM.on('zoomend',zoomed);zoomed()
  NM.on('moveend',()=>{const c=NM.getCenter();APP.c=[c.lat,c.lng];APP.z=NM.getZoom();placeNames();if(R){clearTimeout(nmMove);nmMove=setTimeout(lookAround,500)}})
  syncMarks()
  setTimeout(()=>{if(NM){NM.invalidateSize();if(!kept&&APP.view!=='card')fitWorld();placeNames()}},60)
 }
 const panel=o=>{$('#sigP').hidden=!o;$('#sigB').setAttribute('aria-expanded',String(o));root.classList.toggle('picking',o);if(o)$('#sigP [aria-pressed=true]').focus({preventScroll:true})}
 $('#sigB').onclick=()=>panel($('#sigP').hidden)
 root.onkeydown=e=>{if(e.key==='Escape'&&!$('#sigP').hidden){panel(false);$('#sigB').focus()}else if(e.key==='Escape'&&e.target.tagName!=='SELECT')$('#cB')?.click()}
 root.querySelectorAll('.sigP [data-sig]').forEach(b=>b.onclick=()=>{APP.sig=b.dataset.sig;panel(false);$('#sigB').focus({preventScroll:true});drawSig();drawMarks();if(APP.view!=='card')drawList();saveMap();needWx()})
 $('#lstB').onclick=()=>{panel(false);APP.view=APP.view==='list'?'map':'list';drawMapView()}
 $('#mTop').onclick=()=>{const id=$('#mTop').dataset.s;if(id)pickStation(id)}
 if(!R){
  $('#mT').oninput=e=>{stopPlayDay();setBack(23-e.target.value)}
  $('#mPlay').onclick=()=>{if(nmTimer)return stopPlayDay();$('#mPlay').innerHTML=STOP;$('#mPlay').setAttribute('aria-label',T('Stop','Sustabdyti'));if(!APP.back)setBack(23);nmTimer=setInterval(()=>{if(!APP.back)return stopPlayDay();setBack(APP.back-1)},700)}
 }else $('#mRe').onclick=()=>startReal(true)
 $('#mQ').oninput=()=>{REAL.focus=null;if(APP.view==='card')APP.view='list';drawMapView()}
 $('#mF').onsubmit=e=>{e.preventDefault();$('#mBody [data-s],#mBody [data-go]')?.click()}
 drawSig();drawMapView();setBack(APP.back);if(R)startReal()
}
// Real stations arrive in steps: first the cities, then whatever is inside the map window.
async function startReal(force){
 const here=()=>isReal()&&!!$('.mapPage.real');say()
 function say(){const e=$('#mAt');if(e)e.textContent=REAL.state==='error'?T('BirdWeather does not answer now.','„BirdWeather“ dabar neatsako.'):REAL.at&&REAL.state!=='loading'?T('Now, read at ','Dabar, atnaujinta ')+new Date(REAL.at).toLocaleTimeString(LANG.now==='lt'?'lt-LT':'en-GB',{hour:'2-digit',minute:'2-digit'}):T('Reading public stations…','Skaitomos viešos stotys…')}
 try{const run=loadCities(force);say();if(here()&&APP.view!=='card')drawList();await run}catch(e){}
 if(!here())return
 say();syncMarks();drawMarks();if(APP.view!=='card')drawList()
 else if($('#c2')){const s=netBy(APP.s);if(s&&$('#cH').textContent!==cityName(s))drawCard();else fillCompare()}
 needWx()
}
async function needWx(){
 const k=mapSig();if(!isReal()||!MODELLED.includes(k)||REAL.wx==='loading'||!REAL.list.length)return
 if(realShown().some(s=>s.now?.[k]!=null)&&REAL.wx==='done')return
 await loadNowWx();if($('.mapPage.real')){drawMarks();if(APP.view!=='card')drawList()}
}
let lookKey=''
async function lookAround(){
 if(!NM||!isReal()||NM.getZoom()<7)return
 const c=NM.getCenter(),b=NM.getBounds(),r=Math.min(1.4,Math.max(.12,(b.getNorth()-b.getSouth())/2)),key=[c.lat.toFixed(1),c.lng.toFixed(1),r.toFixed(1)].join()
 if(key===lookKey)return;lookKey=key
 try{await loadNear({lat:c.lat,lon:L.latLng(c.lat,c.lng).wrap().lng},r)}catch(e){lookKey='';return}
 if($('.mapPage.real')){syncMarks();drawMarks();if(APP.view==='list'||APP.view==='map')drawList()}
}
function syncMarks(){
 if(!NM)return
 const set=mapSet().filter(s=>s.lat!=null),ids=new Set(set.map(s=>s.id))
 for(const id of Object.keys(nmMarks))if(!ids.has(id)){nmMarks[id].remove();delete nmMarks[id]}
 for(const s of set)if(!nmMarks[s.id]){const m=nmMarks[s.id]=L.marker([s.lat,s.lon],{icon:L.divIcon({className:'',iconSize:[44,44],html:'<div class="mk"><i></i><b></b></div>'}),keyboard:true,title:'',alt:cityName(s)}).addTo(NM);m.on('click',()=>pickStation(s.id));m.getElement()?.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pickStation(s.id)}});m.bindTooltip('',{direction:'top',offset:[0,-14]})}
}
// All stations in view, whatever the shape of the screen.
function fitWorld(){const b=$('#netMap'),w=b.clientWidth,h=b.clientHeight;NM.setView([21,27],Math.max(.25,Math.min(3,Math.log2(w*360/(312*256)),Math.log2(h/(.47*256)))),{animate:false})}
function stopPlayDay(){clearInterval(nmTimer);nmTimer=0;const b=$('#mPlay');if(b){b.innerHTML=PLAY;b.setAttribute('aria-label',T('Play 24 hours','Paleisti 24 valandas'))}}
function setBack(b){
 APP.back=b;const r=$('#mT'),H=$('#mH');if(!H)return
 const t=b?T(b+' h ago','prieš '+b+' val.'):T('Now','Dabar')
 if(r){r.value=23-b;$('#mTo').textContent=t;r.setAttribute('aria-valuetext',t)}
 H.textContent=b&&!isReal()?T('What was in the air '+b+' h ago','Kas buvo ore prieš '+b+' val.'):T('What is in the air now','Kas ore yra dabar')
 if(!isReal())drawMarks()
 if(APP.card)APP.card.set(23-b,true);if(APP.view==='card')drawHeard();else if(!isReal()&&(!nmTimer||innerWidth>940))drawList();if(!nmTimer)saveMap()
}
function drawSig(){
 const k=mapSig(),b=$('#sigB');b.className='sigB g-'+SIG[k].g;b.querySelector('b').textContent=sigName(k);b.querySelector('small').textContent=isReal()&&k==='birds'?T('In the last hour','Per paskutinę valandą'):isReal()&&MODELLED.includes(k)?T('Model estimate','Apskaičiuota modeliu'):T(...SHORT[k])
 document.querySelectorAll('.sigP [data-sig]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.sig===k)))
 const real=x=>SIG[k].log?Math.round(10**x-1):x,q=$('#mKey');q.className='key g-'+SIG[k].g+(k==='life'?' life':'')
 q.innerHTML=k==='life'?LIFE.map(x=>`<span class="tk k-${x}"><i></i>${lifeName(x)}</span>`).join(''):`<span>${fmtNum(k,real(SIG[k].lo))}</span>${[1,2,3,4,5].map(n=>`<i class="s${n}"></i>`).join('')}<span>${fmtNum(k,real(mapTop(k)))}${isReal()&&k==='birds'?'+':''}</span>`
}
const isPicked=id=>APP.view==='card'&&(id===APP.s||id===APP.s2)
function drawMarks(){
 const h=stateHour(),k=mapSig(),life=k==='life',lead=life?'birds':k;let top=null
 for(const s of mapSet()){
  const v=mapVal(s,lead);if(v!=null&&(!top||v>top.v))top={s,v}
  const m=nmMarks[s.id];if(!m)continue
  const el=m.getElement(),d=el.firstChild,st=life?lifeSteps(s):null,n=life?(st.every(x=>x==null)?null:Math.max(...st.map(x=>x??0))):stepOf(k,v,mapTop(k))
  d.className=`mk g-${SIG[k].g} ${n==null?'none':life?'life':'s'+n}${isPicked(s.id)?' on':''}`
  if(life&&n!=null){if(!d.querySelector('.tri'))d.firstChild.outerHTML=triMark(st);else d.querySelectorAll('.tri i').forEach((x,i)=>x.style.setProperty('--w',st[i]??0))}
  else if(d.querySelector('.tri'))d.querySelector('.tri').outerHTML='<i></i>'
  d.lastChild.innerHTML=`${cityName(s)} <span>${v==null||life?'':fmtNum(k,v)}</span>`
  const t=cityName(s)+', '+(life?LIFE.map(x=>sigName(x).toLowerCase()+' '+fmtNum(x,netVal(s,x,h))).join(', '):fmtVal(k,v));el.setAttribute('aria-label',t);m.setTooltipContent(t);m.setZIndexOffset(isPicked(s.id)?9000:1000-(n??0)*150)
 }
 if(nmNight){const n=nightLine(h);nmNight.setLatLngs([...n.p.map(([x,y])=>[y,x]),[n.pole,300],[n.pole,-300]])}
 const b=$('#mTop');b.dataset.s=top?.v>0||(top&&SIG[lead].lo<0)?top.s.id:'';b.disabled=!b.dataset.s
 b.textContent=b.dataset.s?`${life?T('Most bird calls','Daugiausia paukščių balsų'):T('Highest','Daugiausia')}: ${cityName(top.s)} ${fmtNum(lead,top.v)}`:isReal()&&!REAL.list.length?'':isReal()&&MODELLED.includes(k)&&REAL.wx!=='done'?(REAL.wx==='error'?T('The weather model does not answer','Orų modelis neatsako'):T('Loading…','Kraunama…')):T('None in this hour','Šią valandą niekur')
 placeNames()
}
// Names appear only where they fit: chosen stations first, then the highest values.
function placeNames(){
 if(!NM)return
 const k=mapSig(),life=k==='life',size=NM.getSize(),busy=[{l:0,t:0,r:270,b:58},{l:size.x-54,t:0,r:size.x,b:100},{l:size.x-190,t:size.y-26,r:size.x,b:size.y}],hit=(a,b)=>a.l<b.r&&a.r>b.l&&a.t<b.b&&a.b>b.t
 const all=mapSet().filter(s=>nmMarks[s.id]).map(s=>{const p=NM.latLngToContainerPoint(nmMarks[s.id].getLatLng()),v=mapVal(s,life?'birds':k);return {s,p,v,n:life?3:stepOf(k,v,mapTop(k))??1,on:isPicked(s.id)}}).filter(x=>x.p.x>-20&&x.p.x<size.x+20&&x.p.y>-20&&x.p.y<size.y+20)
 const kk=NM.getZoom()<1.1?.85:NM.getZoom()<2.5?1:1.25,zz=[7,9,13,17,22,28];all.forEach(x=>{const w=zz[x.n]*kk/2+1;x.w=w;x.box={l:x.p.x-w,r:x.p.x+w,t:x.p.y-w,b:x.p.y+w}})
 all.sort((a,b)=>b.on-a.on||(b.s.rep||0)-(a.s.rep||0)||(b.v??-1e9)-(a.v??-1e9))
 const near=NM.getZoom()>=3,seen=size.y-(APP.view==='card'?sheetCover():0)
 for(const x of all){
  const el=nmMarks[x.s.id].getElement().firstChild,t=el.lastChild.textContent.length*8.1+4,w=x.w+4,p=x.p
  el.classList.remove('nR','nL','nT','nB')
  if(!x.on&&!near&&(x.v==null||x.n===0))continue
  const spots=[['R',{l:p.x+w,r:p.x+w+t,t:p.y-11,b:p.y+11}],['L',{l:p.x-w-t,r:p.x-w,t:p.y-11,b:p.y+11}],['T',{l:p.x-t/2,r:p.x+t/2,t:p.y-w-20,b:p.y-w}],['B',{l:p.x-t/2,r:p.x+t/2,t:p.y+w,b:p.y+w+20}]],inside=b=>b.l>2&&b.r<size.x-2&&b.b<seen
  const ok=spots.find(([,b])=>inside(b)&&!busy.some(z=>hit(b,z))&&!all.some(z=>z!==x&&hit(b,z.box)))||(x.on&&(spots.find(([,b])=>inside(b)&&!busy.some(z=>hit(b,z)))||spots.find(([,b])=>inside(b))))
  if(ok){el.classList.add('n'+ok[0]);busy.push(ok[1])}
 }
}
function saveMap(){if(location.hash.split('?')[0]!=='#map')return;const c=APP.view==='card',k=mapSig();keepUrl('map',{m:!c&&!isReal()?'demo':null,s:c?APP.s:null,s2:c?APP.s2||null:null,sig:k===(isReal()?'birds':'life')?null:k,back:!isReal()||c?APP.back||null:null})}
function drawMapView(){
 const root=$('.mapPage'),l=APP.view==='list';root.dataset.view=APP.view
 $('#lstB').setAttribute('aria-label',l?T('Map','Žemėlapis'):T('List','Sąrašas'));$('#lstB').innerHTML=ico(l?'map':'list')+`<span>${l?T('Map','Žemėlapis'):T('List','Sąrašas')}</span>`
 if(APP.view==='card')drawCard();else{APP.card=null;clipStop();drawList()}
 drawMarks();saveMap()
}
const norm=x=>String(x||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
const inCity=(s,q)=>[s.en,s.lt,s.cen,s.clt,s.name].some(x=>norm(x).includes(q))
function drawList(){
 const box=$('#mBody'),q=norm($('#mQ').value.trim()),h=stateHour(),k=mapSig();if(!box)return
 if(!isReal()){
  const life=k==='life',rows=NET.filter(s=>!q||inCity(s,q)).map(s=>({s,v:netVal(s,life?'birds':k,h)})).sort((a,b)=>life?cityName(a.s).localeCompare(cityName(b.s),LANG.now):(b.v??-1e9)-(a.v??-1e9))
  box.innerHTML=rows.length?`<ul class="sList">${rows.map(({s,v})=>`<li><button type="button" data-s="${s.id}"><b>${cityName(s)}</b>${life?`<span class="v v3">${LIFE.map(x=>`<span class="k-${x}"><i></i>${fmtNum(x,netVal(s,x,h)).replace(T('No reading','Nėra duomenų'),'–')}</span>`).join('')}</span>`:`<span class="v${v==null?' gapT':''}">${fmtVal(k,v)}</span>`}<span class="soft">${countryName(s)}, ${localClock(s,h)}</span>${life?`<span class="triL">${triMark(lifeSteps(s))}</span>`:stripe(k,netSeries(s,k,h-23,h),{quiet:1})}</button></li>`).join('')}</ul>`:`<div class="stack"><p>${T('No demonstration station there yet.','Demonstracinės stoties ten dar nėra.')}</p><button type="button" class="ghost" data-mode="real">${T('Search real stations','Ieškoti tikrų stočių')}</button><a class="txt" href="#join">${T('Suggest a place','Pasiūlyti vietą')} ${goI()}</a></div>`
 }else{
  const f=REAL.focus,row=s=>{const v=s.now?.[k]??null;return `<li><button type="button" data-s="${s.id}"><b>${cityName(s)}</b><span class="v${v==null?' gapT':''}">${fmtVal(k,v)}</span><span class="soft wide">${s.rep?`${T(s.cen,s.clt)}. ${s.name}, ${Math.round(s.km)||'<1'} km`:`${T(s.cen,s.clt)}${s.away!=null&&(f||REAL.near.includes(s))?', '+(s.away<10?s.away.toFixed(1).replace('.',T('.',',')):Math.round(s.away))+' km':''}`}</span></button></li>`}
  if(f){
   const l=REAL.near
   box.innerHTML=`<div class="stack s"><h2 class="h3">${f.name}</h2>${f.wait?`<p class="soft" role="status">${T('Looking for stations nearby…','Ieškome stočių netoliese…')}</p>`:l.length?`<p class="soft">${l[0].away<50?T('Public stations nearby, nearest first.','Netoliese esančios viešos stotys, artimiausia pirma.'):T(`The nearest public station is ${Math.round(l[0].away)} km away.`,`Artimiausia vieša stotis yra už ${Math.round(l[0].away)} km.`)}</p>`:gapText(f)}</div>${l.length&&!f.wait?`<ul class="sList">${l.slice(0,25).map(row).join('')}</ul>${l[0].away>=50?gapText(f):''}`:''}<button type="button" class="txt" data-back>${ico('back')} ${T('All cities','Visi miestai')}</button>`
   box.querySelector('[data-back]').onclick=()=>{REAL.focus=null;REAL.near=[];$('#mQ').value='';drawList();if(NM)fitWorld()}
  }else if(REAL.state==='error'&&!REAL.list.length)box.innerHTML=`<div class="stack"><p>${T('The public stations do not answer now. Check your connection or try again in a minute.','Viešos stotys dabar neatsako. Patikrink ryšį arba pabandyk po minutės.')}</p><div class="acts"><button type="button" class="btn" data-again>${T('Try again','Bandyti dar kartą')}</button><button type="button" class="ghost" data-mode="demo">${T('Open the demonstration','Atverti demonstraciją')}</button></div></div>`
  else if(!REAL.list.length)box.innerHTML=`<p class="soft" role="status">${T('Reading public stations around the world…','Skaitomos viešos stotys visame pasaulyje…')}</p><ul class="sList wait" aria-hidden="true">${'<li><i></i></li>'.repeat(6)}</ul>`
  else{
   const near=NM&&NM.getZoom()>=7&&REAL.near.length&&!q,l=(near?REAL.near:REAL.list).filter(s=>!q||inCity(s,q)).sort((a,b)=>(b.now?.[k]??-1e9)-(a.now?.[k]??-1e9)),gaps=near?[]:REAL.gaps.filter(s=>!q||inCity(s,q))
   const towns=q.length>1?cities.filter(c=>norm(c[0]).startsWith(q)).slice(0,6):[]
   box.innerHTML=`${towns.length?`<ul class="sList">${towns.map((c,i)=>`<li><button type="button" data-go="${i}"><b>${clean(c[0])}</b><span class="v">${goI()}</span><span class="soft wide">${T(clean(c[1]),LTC[c[1]]||clean(c[1]))}. ${T('Find stations nearby','Rasti stotis netoliese')}</span></button></li>`).join('')}</ul>`:''}${l.length?`${towns.length?`<h2 class="gl">${T('Stations on the map','Stotys žemėlapyje')}</h2>`:''}<ul class="sList">${l.slice(0,60).map(row).join('')}</ul>`:''}${gaps.length?`<div class="stack s"><h2 class="gl">${T('No live BirdWeather station within 50 km','Veikiančios „BirdWeather“ stoties 50 km atstumu nėra')}</h2><p class="soft">${T('These cities are gaps on this network. Somebody may record there privately, but nothing is shared here yet.','Šių miestų šiame tinkle trūksta. Galbūt kas nors ten įrašinėja sau, bet čia dar niekas nesidalija.')}</p><div class="gapB">${gaps.map(c=>`<button type="button" class="txt" data-gap="${c.id}">${cityName(c)}</button>`).join('')}</div></div>`:''}${!l.length&&!gaps.length&&!towns.length?`<div id="mFar">${farHtml()}</div>`:''}`
   box.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{const c=towns[b.dataset.go];goPlace({name:clean(c[0]),lat:+c[2],lon:+c[3]})})
   box.querySelectorAll('[data-gap]').forEach(b=>b.onclick=()=>{const c=netBy(b.dataset.gap);goPlace({name:cityName(c),lat:c.lat,lon:c.lon,city:c.id})})
   if($('#mFar')){bindFar();if(FAR.q!==q)farFind(q)}
  }
  const a=box.querySelector('[data-again]');if(a)a.onclick=()=>startReal(true)
 }
 box.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>pickStation(b.dataset.s))
}
// Places that are not in the built-in list, such as small towns and Lithuanian names of foreign cities.
let FAR={q:'',rows:null},farT=0
const farHtml=()=>FAR.rows===null?`<p class="soft" role="status">${T('Looking for this place…','Ieškome šios vietovės…')}</p>`:FAR.rows.length?`<ul class="sList">${FAR.rows.map((r,i)=>`<li><button type="button" data-far="${i}"><b>${r.name}</b><span class="v">${goI()}</span><span class="soft wide">${[r.more,T('Find stations nearby','Rasti stotis netoliese')].filter(Boolean).join('. ')}</span></button></li>`).join('')}</ul>`:`<p>${T('Nothing found under this name. Try the nearest larger town.','Tokiu pavadinimu nieko neradome. Pabandyk artimiausią didesnį miestą.')}</p>`
const bindFar=()=>document.querySelectorAll('[data-far]').forEach(b=>b.onclick=()=>goPlace(FAR.rows[b.dataset.far]))
function farFind(q){
 FAR={q,rows:null};$('#mFar').innerHTML=farHtml();clearTimeout(farT)
 farT=setTimeout(async()=>{
  let rows=[];const text=$('#mQ')?.value.trim();if(!text)return
  try{const j=await getJ('https://geocoding-api.open-meteo.com/v1/search?count=6&language='+LANG.now+'&name='+encodeURIComponent(text));rows=(j.results||[]).map(r=>({name:clean(r.name),lat:r.latitude,lon:r.longitude,more:[r.admin1,r.country].filter(Boolean).map(clean).join(', ')}))}catch(e){}
  if(FAR.q!==q)return
  FAR.rows=rows;if($('#mFar')){$('#mFar').innerHTML=farHtml();bindFar()}
 },450)
}
const gapText=f=>`<p>${T('We found no public listening station here. That does not mean the air is empty.','Viešos klausymosi stoties čia neradome. Tai nereiškia, kad oras tuščias.')}</p><div class="acts"><a class="btn" href="#coverage">${T('I have a place for a station','Turiu vietą stočiai')}</a>${f.city?`<button type="button" class="ghost" data-demo-city="${f.city}">${T('See how ETERIS would work here','Kaip čia veiktų ETERIS')}</button>`:''}</div>`
async function goPlace(f){
 REAL.focus={...f,wait:1};REAL.near=[];APP.view=innerWidth>940?'map':'list';drawMapView();if(NM)NM.setView([f.lat,f.lon],8.5,{animate:!calm()})
 let l=[];try{l=await loadNear(f)}catch(e){}
 if(REAL.focus?.name!==f.name)return
 REAL.focus={...f};if($('.mapPage.real')){syncMarks();drawMarks();drawList();if(NM&&l.length)NM.fitBounds([[f.lat,f.lon],...l.slice(0,5).map(s=>[s.lat,s.lon])],{padding:[60,60],maxZoom:11,animate:!calm()})}
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-demo-city]');if(b){APP.mode='demo';APP.s=b.dataset.demoCity;APP.view='card';keepUrl('map',{s:APP.s});route(true)}})
// How much of the map the station sheet hides on a phone.
function sheetCover(){if(innerWidth>940)return 0;const p=$('.mapPage').getBoundingClientRect();return Math.max(0,$('#netMap').getBoundingClientRect().bottom-(p.bottom-p.height*.6))}
// On a phone the station sheet covers the lower part, so the marker sits in the upper part.
function centreOn(s,animate){
 const s2=netBy(APP.s2),low=sheetCover()
 if(s2?.lat!=null){NM.fitBounds([[s.lat,s.lon],[s2.lat,s2.lon]],{paddingTopLeft:[40,72],paddingBottomRight:[40,low+18],maxZoom:4,animate});return}
 const z=Math.max(NM.getZoom(),3.25),p=NM.project([s.lat,s.lon],z);p.y+=low*.5-(low?26:0);NM.setView(NM.unproject(p,z),z,{animate})
}
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches
function pickStation(id){
 stopPlayDay();if(APP.s2===id)APP.s2='';if(APP.s!==id&&isReal())APP.back=0;APP.s=id;APP.view='card';drawMapView();$('.mSide').scrollTop=0
 if(NM&&netBy(id)?.lat!=null)centreOn(netBy(id),!calm())
 $('#cH')?.focus({preventScroll:true})
}
// Two places, one row for each signal, the same 24 hours.
function pairRows(el,s,t,sigs){
 const h=hourNow(),av=(x,k)=>{const v=netSeries(x,k,h-23,h).map(v=>scaled(k,v,s.real&&SIG[k].g==='life'?topOf(k,1,netSeries(s,k,h-23,h),netSeries(t,k,h-23,h)):undefined)).filter(v=>v!=null);return v.length?mean(v):null}
 const own=s.real||t.real?['light_r','sound_r']:[]
 const diff=sigs.filter(k=>!['rlow','rvhf',...own].includes(k)).map(k=>{const a=av(s,k),b=av(t,k);return {k,d:a==null||b==null?0:a-b}}).filter(x=>Math.abs(x.d)>.06).sort((a,b)=>Math.abs(b.d)-Math.abs(a.d)).slice(0,3)
 const words=diff.map(x=>T(...SIG[x.k][x.d>0?'up':'down'])).join(', ')
 el.innerHTML=`<p class="cSay">${diff.length?T(`${s.en}, compared with ${t.en}: ${words}.`,`${s.lt} ir ${t.lt}. Pirmame mieste ${words}.`):T('Over 24 hours these two places are much alike.','Per parą abi vietos buvo labai panašios.')} <span class="soft">${T('24-hour average.','24 valandų vidurkis.')}</span></p>
 <div class="cmp"><div class="ch2"><b>${cityName(s)}</b><b>${cityName(t)}</b></div>${sigs.map(k=>`<div class="cr"><span>${sigName(k)}</span>${[s,t].map((x,i)=>`<div><span class="sp">${stripe(k,netSeries(x,k,h-23,h),{hi:topOf(k,s.real,netSeries(s,k,h-23,h),netSeries(t,k,h-23,h))})}</span><output data-c="${i}${k}"></output></div>`).join('')}</div>`).join('')}</div>${own.length?`<p class="soft" style="margin-top:14px">${T('Sound and light sensors are not calibrated, so compare their rhythm, not their level.','Garso ir šviesos jutikliai nekalibruoti, todėl lygink jų ritmą, o ne dydį.')}</p>`:''}`
 const set=i=>{el.style.setProperty('--at',(i+.5)/24*100+'%');[s,t].forEach((x,j)=>sigs.forEach(k=>{const v=netVal(x,k,h-23+i),o=el.querySelector(`[data-c="${j}${k}"]`);o.textContent=fmtVal(k,v);o.className=v==null?'gapT':''}))}
 set(23-APP.back);return {set}
}
const cityOption=(l,c)=>l.sort((a,b)=>cityName(a).localeCompare(cityName(b),LANG.now)).map(x=>opt(x.id,cityName(x),c)).join('')
function fillCompare(){const q=$('#c2'),s=netBy(APP.s);if(!q||!s)return;const t=netBy(APP.s2);q.innerHTML=opt('',t?T('nothing','niekuo'):T('Compare with another place','Palyginti su kita vieta'),APP.s2||'')+cityOption((isReal()?realShown():[...NET]).filter(x=>x!==s),APP.s2||'')}
let cardRun=0
async function drawCard(){
 const s=netBy(APP.s),box=$('#mBody'),run=++cardRun;clipStop();APP.card=null
 if(!s||(s.real&&s.lat==null)){ // opened from a link: the station is not known yet
  box.innerHTML=`<article class="card"><div class="hd"><h2 id="cH" tabindex="-1">${T('Opening the station…','Atveriama stotis…')}</h2><button type="button" class="xB" id="cB" aria-label="${T('Close, back to all stations','Užverti, grįžti prie visų stočių')}">${ico('close')}</button></div><div id="cE"></div></article>`;closeCard()
  try{await realMeta(APP.s)}catch(e){if(run===cardRun&&$('#cE'))$('#cE').innerHTML=`<p>${T('This station could not be opened. It may be gone, or BirdWeather does not answer now.','Šios stoties atverti nepavyko. Galbūt jos nebėra arba „BirdWeather“ dabar neatsako.')}</p>`;return}
  if(run!==cardRun||!$('.mapPage'))return
  syncMarks();drawMarks();if(NM)centreOn(netBy(APP.s),false);return drawCard()
 }
 const t=netBy(APP.s2),st=NETSTATE[s.id]
 box.innerHTML=`<article class="card"><div class="hd"><h2 id="cH" tabindex="-1">${cityName(s)}</h2><button type="button" class="xB" id="cB" aria-label="${T('Close, back to all stations','Užverti, grįžti prie visų stočių')}">${ico('close')}</button><p class="soft" id="cW"></p>${s.real?`<p class="soft">${s.rep?`${T('Station','Stotis')} ${qt(s.name)}, ${T(`${Math.round(s.km)||'less than 1'} km from the centre. `,`${Math.round(s.km)||'mažiau nei 1'} km nuo centro. `)}`:''}<a href="${bwPage(s)}" target="_blank" rel="noopener">BirdWeather ${s.bw}</a></p>`:''}${st?`<p class="gapT">${st==='off'?T('No data for 9 hours. That is why the lines break off.','Jau 9 valandas nėra duomenų, todėl linijos nutrūksta.'):T('Reports one hour late.','Duomenys vėluoja valandą.')}</p>`:''}</div>
 <label class="cmpL${t?'':' none'}" for="c2"><span>${T('Compare with','Palyginti su')}</span><select id="c2"></select></label>
 <div><div id="cWv">${s.real?`<p class="soft" role="status" id="cL0">${T('Reading the last 24 hours…','Skaitomos paskutinės 24 valandos…')}</p>`:''}</div><button type="button" class="txt" id="cAll" aria-expanded="${APP.all}" hidden></button></div>
 ${t?'':`<section class="stack s" style="justify-items:stretch"><h3 id="cSh"></h3><div id="cSp"></div></section>`}
 <div class="acts"><a class="btn" id="cP" href="#patterns?s=${s.id}&s2=${t?t.id:''}">${T('What changes together here?','Kas čia keičiasi kartu?')}</a><button type="button" class="ghost" id="cL">${T('Copy link','Kopijuoti nuorodą')}</button><button type="button" class="ghost" id="cC"${s.real?' disabled':''}>${T('24 h CSV','24 val. CSV')}</button><span role="status" id="cM"></span></div>
 <div id="cTr">${s.real?'':`<details class="fold"><summary>${T('About these readings','Apie šiuos duomenis')}</summary><p>${T('These values are simulated to show what an ETERIS station would report, so do not use them as evidence. One animal can call many times. A gap means missing data. Radio levels say nothing about harm.','Duomenys simuliuoti ir rodo, ką matuotų ETERIS stotis, todėl jais remtis negalima. Tas pats gyvūnas gali atsiliepti daug kartų. Tarpas reiškia, kad duomenų trūksta. Radijo signalo stiprumas nieko nesako apie žalą.')}</p></details>`}</div></article>`
 fillCompare();closeCard()
 $('#c2').onchange=e=>{APP.s2=e.target.value;drawCard();drawMarks();saveMap();if(NM)centreOn(s,!calm());$('#c2')?.focus({preventScroll:true})}
 $('#cL').onclick=async()=>{saveMap();try{await navigator.clipboard.writeText(location.href);$('#cM').textContent=T('Link copied.','Nuoroda nukopijuota.')}catch(e){$('#cM').textContent=location.href}}
 $('#cC').onclick=()=>{csvDown([s,...(t?[t]:[])],s.real?sigsOf(s):SIGS,hourNow()-23,hourNow());$('#cM').textContent=T('Saved.','Išsaugota.')}
 if(s.real){
  drawHeard()
  try{for(const x of [s,...(t?[t]:[])])await loadHours(x,lastDays(x,2,dayName(x,hourNow())))}catch(e){if(run===cardRun&&$('#cL0'))$('#cL0').textContent=T('The hours of this station could not be read now.','Šios stoties valandų dabar perskaityti nepavyko.');return}
  if(run!==cardRun||!$('#cWv'))return
  $('#cC').disabled=false;const mv=movedText(s,lastDays(s,2,dayName(s,hourNow())));$('#cTr').innerHTML=(mv?`<p class="gapT" style="margin-bottom:14px">${mv}</p>`:'')+trustFold(s)
 }
 const all=s.real?(t?sigsOf(s).filter(k=>sigsOf(t).includes(k)):sigsOf(s)):SIGS,main8=s.real?all.filter(k=>!['species','rain'].includes(k)):MAINS,sigs=APP.all?all:main8
 const bA=$('#cAll');bA.hidden=main8.length===all.length;bA.textContent=APP.all?T('Fewer signals','Mažiau signalų'):T(`All ${all.length} signals`,`Visi signalai (${all.length})`);bA.onclick=()=>{APP.all=!APP.all;drawCard();$('#cAll')?.focus()}
 APP.card=t?pairRows($('#cWv'),s,t,sigs):waves($('#cWv'),{s,sigs,at:23-APP.back,onmove:(x,i)=>{if(23-i!==APP.back)setBack(23-i)}})
 drawHeard()
}
document.addEventListener('eteris-weather',e=>{if($('.mapPage')&&APP.s===e.detail&&!clipOn&&!document.querySelector('.clipL'))drawCard()})
function closeCard(){$('#cB').onclick=()=>{const was=APP.s;APP.view=REAL.focus&&innerWidth<=940?'list':'map';APP.s2='';cardRun++;drawMapView();if(NM&&innerWidth<=940&&!REAL.focus)fitWorld();const li=document.querySelector(`#mBody [data-s="${was}"]`);(li?.getClientRects().length?li:$('#lstB')).focus({preventScroll:true})}}
// What an ornithologist would ask before using these numbers.
function trustFold(s){
 const h=hourNow(),E=Array.from({length:24},(_,i)=>s.H.get(h-23+i)),on=E.filter(x=>x?.on).length,row=(a,b)=>`<div><dt>${a}</dt><dd>${b}</dd></div>`,puc=s.type==='puc'
 return `<details class="fold" id="cT"><summary>${T('How far can you trust this?','Kiek galima tuo pasitikėti?')}</summary><dl class="facts tight">
 ${row(T('Device','Įrenginys'),puc?`BirdWeather PUC${s.hasBat?T(', also hears bats',', girdi ir šikšnosparnius'):''}`:T('A home-made recorder. Its microphone is not known.','Savadarbis įrašymo įrenginys. Koks jo mikrofonas, nežinoma.'))}
 ${row(T('Was it working?','Ar jis veikė?'),s.usual?T(`${on} of the last 24 hours. An hour counts when at least half of the usual sensor readings arrived.`,`${on} iš paskutinių 24 valandų. Valanda skaičiuojama, kai gauta bent pusė įprastų jutiklio matavimų.`):T('Not known. This station sends no sensor readings.','Nežinoma. Ši stotis nesiunčia jutiklių matavimų.'))}
 ${row(T('Who names the species?','Kas atpažįsta rūšis?'),T(`The BirdNET computer model, not a person.${s.minConf!=null?` The station keeps names above ${Math.round(s.minConf*100)}% confidence.`:''} BirdWeather does not say which version named each call.`,`Kompiuterio modelis „BirdNET“, ne žmogus.${s.minConf!=null?` Stotis išsaugo pavadinimus, kurių patikimumas didesnis nei ${Math.round(s.minConf*100)} %.`:''} „BirdWeather“ nenurodo, kuri versija atpažino konkretų balsą.`))}
 ${row(T('Does the number count birds?','Ar tai paukščių skaičius?'),T('No. One bird that calls fifty times gives fifty detections.','Ne. Jei vienas paukštis atsiliepia penkiasdešimt kartų, bus penkiasdešimt aptikimų.'))}
 ${row(T('Can noise hide calls?','Ar triukšmas gali paslėpti balsus?'),s.usual?T('Yes. Look at the sound line for the same hour.','Taip. Pažiūrėk į tos pačios valandos garso liniją.'):T('Yes, and this station does not measure how loud it is.','Taip, o ši stotis garso lygio nematuoja.'))}
 ${row(T('Where is it exactly?','Kur tiksliai ji yra?'),s.blur?T(`Within about ${(s.blur/1000).toFixed(1)} km of the mark. The exact place is hidden to protect the owner and the animals.`,`Maždaug ${(s.blur/1000).toFixed(1).replace('.',',')} km atstumu nuo ženklo. Tiksli vieta paslėpta, kad būtų apsaugotas savininkas ir gyvūnai.`):T('The owner chose the point on the map.','Tašką žemėlapyje pasirinko savininkas.'))}
 ${s.wx?row(T('Wind, rain, fine dust','Vėjas, lietus, dulkės'),T('Calculated by Open-Meteo for an area of several kilometres. Not measured here.','Apskaičiuota „Open-Meteo“ modeliu kelių kilometrų plotui. Čia nematuota.')):''}
 ${row(T('Who can answer questions?','Kas gali atsakyti į klausimus?'),`<a href="${bwPage(s)}" target="_blank" rel="noopener">${T('The station page on BirdWeather','Stoties puslapis „BirdWeather“')}</a>`)}</dl></details>`
}
function drawHeard(){
 const s=netBy(APP.s),h=stateHour(),box=$('#cSp'),w=$('#cW');if(!s||!w)return
 w.textContent=`${countryName(s)}. ${s.real?'':T(...SITES[s.site])+'. '}${localClock(s,h)}, ${dayWords(s,h).toLowerCase()}.`
 if(!box)return
 $('#cSh').textContent=s.real?T(`Noticed from ${localClock(s,h)} to ${localClock(s,h+1)}`,`Kas pastebėta ${localClock(s,h)}–${localClock(s,h+1)}`):T('Noticed in this hour','Kas pastebėta šią valandą')
 if(s.real){
  clipStop();const e=s.H.get(h);if(!e){box.innerHTML='';return}
  const l=e.list,best=[...s.H.entries()].filter(([x,v])=>x>hourNow()-24&&x<=hourNow()&&v.list.length).sort((a,b)=>b[1].list.length-a[1].list.length)[0]
  box.innerHTML=l.length?`<ul class="spRow">${l.slice(0,APP.sp?99:5).map((x,i)=>`<li><button type="button" class="play" data-hear="${i}" aria-expanded="false" aria-label="${T('Hear the recording','Klausyti įrašo')}: ${realName(x.sp)}">${PLAY}</button><a href="${spLink(x.sp,s)}"><b>${realName(x.sp)}</b><br><em>${subName(x.sp)}</em></a><span class="soft">${x.n}</span></li>`).join('')}</ul>${l.length>5&&!APP.sp?`<button type="button" class="txt" id="cMo">${T(`All ${l.length} species`,`Visos rūšys (${l.length})`)}</button>`:''}<p class="soft" style="margin-top:12px">${T('The number shows how many times the computer noticed this species.','Skaičius rodo, kiek kartų kompiuteris pastebėjo šią rūšį.')}</p>`:`<p class="soft">${e.on?T('Nothing was named in this hour.','Šią valandą nieko neatpažinta.'):T('The station was not working in this hour.','Šią valandą stotis neveikė.')}</p>${best?`<button type="button" class="ghost" id="cBest">${T(`Go to ${localClock(s,best[0])}, ${best[1].list.length} species`,`Pereiti į ${localClock(s,best[0])}, rūšių: ${best[1].list.length}`)}</button>`:''}`
  const m=$('#cMo');if(m)m.onclick=()=>{APP.sp=1;drawHeard()}
  const b=$('#cBest');if(b)b.onclick=()=>setBack(hourNow()-best[0])
  box.querySelectorAll('[data-hear]').forEach(q=>q.onclick=async()=>{
   const li=q.closest('li'),was=li.nextElementSibling?.classList.contains('clipL');box.querySelectorAll('.clipL').forEach(x=>x.remove());box.querySelectorAll('[data-hear]').forEach(x=>{x.setAttribute('aria-expanded','false');x.innerHTML=PLAY});clipStop();if(was)return
   q.setAttribute('aria-expanded','true');q.innerHTML=ico('close');const x=l[q.dataset.hear],n=document.createElement('li');n.className='clipL';n.innerHTML=`<p class="soft" role="status">${T('Looking for the recording…','Ieškome įrašo…')}</p>`;li.after(n)
   let c=[];try{c=await clipsAt(s,h,x.sp.id)}catch(e){}
   if(!n.isConnected)return
   if(c.length)clipCard(n,c[0]).play();else n.innerHTML=`<p class="soft">${T('The owner did not share a recording of this one.','Šio balso įrašo savininkas nepasidalijo.')}</p>`
  });return
 }
 const r=heardAt(s,h),gap=netVal(s,'birds',h)==null,b=netVal(s,'bats',h)
 box.innerHTML=r.length||b?`<ul class="spRow">${r.map(x=>`<li>${SP[x.id].rec!=null?playBtn(SP[x.id].rec):''}<a href="#species?id=${x.id}"><b>${spName(x.id)}</b><br><em>${spSub(x.id)}</em></a><span class="soft">${x.n}</span></li>`).join('')}${b?`<li><span class="bat"><b>${sigName('bats')}</b><br><span class="soft">${T('Counted, not named','Suskaičiuoti, rūšis nenustatyta')}</span></span><span class="soft">${b}</span></li>`:''}</ul>${r.some(x=>SP[x.id].rec!=null)?`<p class="soft" style="margin-top:12px">${T('You will hear a reference recording made elsewhere.','Išgirsi pavyzdinį įrašą. Jis darytas ne čia.')}</p>`:''}`:`<p class="soft">${gap?T('No reading in this hour.','Šios valandos duomenų nėra.'):T('Nothing in this hour. Try dawn or dusk.','Šią valandą nieko. Pabandyk ankstyvą rytą arba vakarą.')}</p>`
 bindPlays(box)
}
// One table for one or several places. Each row says where it comes from, in which hour, and what kind of value it is.
const kindOf=(s,k)=>!s.real?'simulated':MODELLED.includes(k)||(k==='temp'&&!s.usual)?'modelled by Open-Meteo':['birds','species','bats','insects'].includes(k)?'automatic names by BirdNET, unverified':'measured, not calibrated'
function csvDown(places,sigs,from,to,name,more){
 const list=(Array.isArray(places)?places:[places]).map(x=>x.s?x:{s:x,from,to}),r0=list[0].s.real,m=more?Object.keys(more(list[0],list[0].from)):[]
 const rows=[['period','station_id','station','place','country','lat','lon','source','data_status','timestamp_utc','local_time','utc_offset_h','station_working','sensor_readings',...sigs.map(k=>k.replace('_r','')+' ['+SIG[k].unit[0]+'] '+kindOf(list[0].s,k)),...m]]
 list.forEach((x,i)=>{const s=x.s;for(let h=x.from;h<=x.to;h++){const e=s.real?s.H.get(h):null;rows.push([x.label||(i?'comparison':'main'),s.real?'BirdWeather '+s.bw:'DEMO-'+pad2(s.n),s.real?s.name:'',s.en,s.cen,s.lat,s.lon,s.real?'BirdWeather and Open-Meteo':'ETERIS demonstration',s.real?'real':'simulated',new Date(h*HOUR).toISOString(),localDate(s,h).toISOString().slice(0,16).replace('T',' '),tzOffset(s,h),s.real?(e?.on?1:0):'',s.real?e?.readings??'':'',...sigs.map(k=>netVal(s,k,h)??''),...(m.length?Object.values(more(x,h)):[])])}})
 save(name||`eteris-${r0?'real':'demonstration'}-${list[0].s.id}.csv`,rows.map(r=>r.map(c=>/[",\n]/.test(c)?'"'+String(c).replace(/"/g,'""')+'"':c).join(',')).join('\n'))
}
