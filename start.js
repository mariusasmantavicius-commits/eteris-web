// ETERIS · Lithuania first: the outline, the stations that listen here now, Home and the guided start.
// Outline: Natural Earth 1:10m via world-atlas (public domain), simplified. Longitude, latitude.
const LT_RINGS=[[[26.6,55.67],[26.61,55.59],[26.53,55.52],[26.54,55.46],[26.44,55.34],[26.53,55.31],[26.77,55.3],[26.8,55.27],[26.66,55.22],[26.6,55.12],[26.47,55.15],[26.43,55.13],[26.26,55.14],[26.14,54.97],[25.91,54.95],[25.78,54.87],[25.78,54.81],[25.72,54.77],[25.71,54.66],[25.74,54.57],[25.63,54.51],[25.61,54.42],[25.53,54.35],[25.57,54.3],[25.7,54.32],[25.79,54.24],[25.74,54.15],[25.65,54.13],[25.52,54.14],[25.49,54.18],[25.53,54.2],[25.5,54.22],[25.55,54.23],[25.46,54.3],[25.37,54.25],[25.21,54.26],[25.16,54.18],[25.07,54.13],[24.9,54.15],[24.82,54.13],[24.78,54.09],[24.82,54.02],[24.79,53.97],[24.71,53.96],[24.67,53.99],[24.53,53.96],[24.38,53.89],[24.26,53.89],[24.17,53.96],[24.05,53.93],[23.92,53.95],[23.63,53.9],[23.48,53.94],[23.46,53.99],[23.5,54.05],[23.43,54.17],[23.32,54.24],[23.14,54.3],[23.05,54.3],[23.04,54.34],[23,54.35],[22.96,54.38],[22.84,54.4],[22.77,54.36],[22.68,54.45],[22.7,54.68],[22.85,54.81],[22.82,54.89],[22.75,54.91],[22.71,54.95],[22.64,54.96],[22.57,55.07],[22.25,55.07],[22.08,55.03],[22.03,55.04],[22.01,55.09],[21.93,55.08],[21.75,55.13],[21.65,55.18],[21.5,55.2],[21.38,55.29],[21.27,55.25],[21.26,55.28],[21.29,55.3],[21.26,55.37],[21.18,55.35],[21.25,55.44],[21.15,55.68],[21.07,55.75],[21.04,55.92],[21.05,56.07],[21.19,56.08],[21.23,56.16],[21.33,56.23],[21.42,56.24],[21.59,56.31],[21.68,56.31],[22.1,56.42],[22.21,56.39],[22.51,56.4],[22.67,56.35],[22.92,56.41],[23.06,56.3],[23.11,56.31],[23.17,56.36],[23.29,56.37],[23.48,56.33],[23.71,56.36],[23.73,56.33],[23.86,56.33],[24.14,56.26],[24.32,56.3],[24.45,56.26],[24.54,56.29],[24.68,56.38],[24.85,56.4],[24.87,56.44],[25.07,56.2],[25.66,56.14],[25.7,56.09],[26.18,55.85],[26.28,55.74],[26.48,55.68],[26.6,55.67]],[[20.99,55.27],[20.93,55.28],[21.08,55.5],[21.08,55.72],[21.13,55.66],[21.13,55.56],[21.09,55.44],[21.11,55.42],[20.99,55.27]]]
// Name, then the Lithuanian forms for "near" and "in", latitude, longitude.
const LT_TOWNS=[['Vilnius','Vilniaus','Vilniuje',54.687,25.28],['Kaunas','Kauno','Kaune',54.898,23.904],['Klaipėda','Klaipėdos','Klaipėdoje',55.703,21.144],['Šiauliai','Šiaulių','Šiauliuose',55.934,23.314],['Panevėžys','Panevėžio','Panevėžyje',55.735,24.358],['Alytus','Alytaus','Alytuje',54.396,24.046],['Marijampolė','Marijampolės','Marijampolėje',54.56,23.354],['Utena','Utenos','Utenoje',55.498,25.6],['Telšiai','Telšių','Telšiuose',55.981,22.247],['Tauragė','Tauragės','Tauragėje',55.252,22.29],['Mažeikiai','Mažeikių','Mažeikiuose',56.309,22.341],['Palanga','Palangos','Palangoje',55.918,21.068]].map(([lt,near,at,lat,lon])=>({lt,near,at,lat,lon}))
const LTNOW={live:[],quiet:0,at:0,state:''}
const LT_FAR=50
let ltRun=null
// Every public BirdWeather station registered in Lithuania. One that named an animal in the last 24 hours is listening.
function loadLT(force){
 if(!force&&LTNOW.at&&Date.now()-LTNOW.at<9e5)return Promise.resolve()
 if(ltRun)return ltRun
 LTNOW.state='loading'
 return ltRun=(async()=>{
  const d=await rq(`{q:stations(first:120,ne:{lat:56.5,lon:26.9},sw:{lat:53.85,lon:20.9}){nodes{${METAQ} ${NOWQ} day:counts(period:{count:24,unit:"hour"}){detections species}}}}`)
  const all=d.q.nodes.filter(n=>n.country==='Lithuania'&&n.coords&&n.latestDetectionAt),on=n=>Date.now()-Date.parse(n.latestDetectionAt)<864e5
  LTNOW.live=all.filter(on).map(n=>{
   const s=realAdd(n),t=[...LT_TOWNS].sort((a,b)=>kmTo(s,a)-kmTo(s,b))[0],km=kmTo(s,t)
   s.town=t;s.townKm=km;s.day=n.day;if(!s.rep){s.en=(km<8?'':'Near ')+t.lt;s.lt=km<8?t.lt:'Prie '+t.near}return s
  }).sort((a,b)=>(b.day?.detections||0)-(a.day?.detections||0))
  LTNOW.quiet=all.length-LTNOW.live.length;LTNOW.at=Date.now();LTNOW.state='done'
 })().catch(e=>{LTNOW.state='error';throw e}).finally(()=>{ltRun=null})
}
const ltGaps=()=>LT_TOWNS.filter(t=>!LTNOW.live.some(s=>kmTo(s,t)<LT_FAR))
const ltCount=n=>n%10===1&&n%100!==11?'vieša stotis':n%10>1&&n%10<10&&(n%100<11||n%100>19)?'viešos stotys':'viešų stočių'
const ltPlace=s=>s.town?(s.townKm<8?T('in '+s.town.lt,s.town.at):T(`${Math.round(s.townKm)} km from ${s.town.lt}`,`${Math.round(s.townKm)} km nuo ${s.town.near}`)):cityName(s)
function ltSay(){
 if(LTNOW.state==='error')return T('The public stations do not answer now.','Viešos stotys dabar neatsako.')
 if(LTNOW.state!=='done')return T('Looking who is listening in Lithuania…','Žiūrime, kas dabar klausosi Lietuvoje…')
 const n=LTNOW.live.length,big=ltGaps().filter(t=>['Vilnius','Kaunas','Klaipėda','Šiauliai','Panevėžys'].includes(t.lt))
 return `${n?T(`${n} public station${n>1?'s':''} listened in Lithuania in the last 24 hours.`,`Per pastarąją parą Lietuvoje klausėsi ${n} ${ltCount(n)}.`):T('No public station listened in Lithuania in the last 24 hours.','Per pastarąją parą Lietuvoje neklausė nė viena vieša stotis.')}${n&&big.length?' '+T(`None near ${listJoin(big.map(t=>t.lt))}.`,`Prie ${listJoin(big.map(t=>t.near))} nėra nė vienos.`):''}`
}
// The country as a picture. Filled squares listen now, open squares are towns without a station within 50 km.
function ltMap(el,pick){
 const X=x=>((x-20.8)*57.2).toFixed(1),Y=y=>((56.55-y)*100).toFixed(1),known=LTNOW.state==='done',gaps=known?ltGaps():[],show=['Vilnius','Kaunas','Klaipėda','Šiauliai','Panevėžys','Alytus'],own=LTNOW.live.map(s=>s.townKm<8&&s.town.lt)
 el.innerHTML=`<svg class="ltM" viewBox="0 0 356 276" role="img" aria-label="${ltSay()}"><path class="land" d="${LT_RINGS.map(r=>'M'+r.map(([x,y])=>X(x)+' '+Y(y)).join('L')+'z').join('')}"/>
 ${LT_TOWNS.filter(t=>show.includes(t.lt)&&!own.includes(t.lt)).map(t=>{const g=gaps.includes(t),left=t.lt==='Vilnius';return `<g class="tw${g?' gap':''}"><rect x="${X(t.lon)-3}" y="${Y(t.lat)-3}" width="6" height="6"/><text x="${+X(t.lon)+(left?0:7)}" y="${+Y(t.lat)+(left?16:4.5)}"${left?' text-anchor="middle"':''}>${t.lt}</text></g>`}).join('')}
 ${LTNOW.live.map(s=>`<g class="on${pick===s.id?' pick':''}"><circle cx="${X(s.lon)}" cy="${Y(s.lat)}" r="13"/><rect x="${X(s.lon)-5}" y="${Y(s.lat)-5}" width="10" height="10"/></g>`).join('')}</svg>`
}
const ltKey=()=>`<p class="ltKey"><span><i class="on"></i>${T('working station','veikianti stotis')}</span><span><i></i>${T('no public station within 50 km','viešos stoties 50 km atstumu nėra')}</span></p>`

// ---------- Home ----------
// A century as one picture: the signal leaves the 1926 transmitter and fades, then grows again towards a microphone.
function eraArt(){
 const n=58,bar=i=>{const x=i/(n-1),out=x<.5,k=out?1-x*2:x*2-1,h=Math.max(2,Math.round((.16+.84*Math.abs(Math.sin(i*1.7)*.6+Math.sin(i*.63)*.4))*k**1.25*150/6)*6);return `<rect style="--d:${out?i*22:i*22+260}ms" class="${out?'o':'n'}" x="${34+i*19.5}" y="${90-h/2}" width="13" height="${h}"/>`}
 return `<svg class="eraA" viewBox="0 0 1200 180" preserveAspectRatio="none" aria-hidden="true"><rect class="o" x="0" y="72" width="22" height="36"/>${Array.from({length:n},(_,i)=>bar(i)).join('')}<rect class="n" x="1174" y="72" width="26" height="36"/></svg>`
}
const eraBand=link=>`<section class="era"><div class="eraIn"><h2>${T('Kaunas spoke to the world. Now we listen.','Kaunas kalbėjo pasauliui. Dabar klausomės.')}</h2>${eraArt()}<div class="eraT"><div><b>1926</b><p>${T('On 12 June the first Lithuanian radio broadcast went out from Kaunas. Listeners abroad wrote back.','Birželio 12 d. iš Kauno nuskambėjo pirmoji Lietuvos radijo laida. Klausytojai iš užsienio atsiliepė laiškais.')}</p></div><div><b>2026</b><p>${T('A century later we turn the direction around. What does the city air say, and can we learn from one another’s cities?','Po šimto metų apsukame kryptį. Ką sako miesto oras ir ko galime pasimokyti vieni iš kitų miestų?')}</p>${link?`<a class="txt" href="#sitkunai">${T('The story of the station','Radijo stoties istorija')} ${goI()}</a>`:''}</div></div></div></section>`
const DAY4=['birds','sound','wind','pm']
// One Kaunas day that shows by itself that it can be moved: when it scrolls into view the square walks through the
// day once, and any touch hands it over to the visitor. People who ask for less motion get a still chart and the button.
function kaunasDay(el,sigs=DAY4){
 const s=NET.find(c=>c.id==='kaunas'),to=hourNow(),from=to-23,birds=netSeries(s,'birds',from,to),sound=netSeries(s,'sound',from,to),num=l=>l.filter(v=>v!=null),top=Math.max(...num(birds)),mid=num(sound).reduce((x,y)=>x+y,0)/num(sound).length,peak=birds.indexOf(top)
 let i=peak,timer=0,own=false,W=null
 const box=document.createElement('div');box.className='dayC';el.after(box)
 box.innerHTML=`<button type="button" class="ghost" data-play></button><p class="dayS"></p>`
 const btn=box.querySelector('[data-play]'),say=box.querySelector('.dayS')
 const tell=()=>{
  const b=birds[i],v=sound[i],h=from+i,tip=el.querySelector('.tip')
  if(tip)tip.innerHTML=`<b>${localClock(s,h)}</b> ${own?dayWords(s,h):T('Drag me','Stumk mane')}`
  const one=b==null?T('No bird data for this hour.','Šią valandą paukščių duomenų nėra.'):b===top?T('The birds are at their loudest.','Paukščių balsų daugiausia per visą parą.'):b<1?T('The birds are silent.','Paukščiai tyli.'):b>top/2?T('Many birds are calling.','Girdėti daug paukščių.'):T('A few birds are calling.','Girdėti vos keli paukščiai.')
  const two=v==null?'':v>mid+1?T('The street is louder than the average of this day.','Gatvėje garsiau nei vidutiniškai tą parą.'):v<mid-1?T('The street is quieter than the average of this day.','Gatvėje tyliau nei vidutiniškai tą parą.'):T('The street is about as loud as on average.','Gatvėje garsas maždaug vidutinis.')
  say.innerHTML=`<b>${localClock(s,h)}</b> ${one} ${two}`
 }
 const label=()=>{btn.innerHTML=timer?`${STOP} ${T('Pause','Sustabdyti')}`:`${PLAY} ${T('Play the day','Paleisti parą')}`}
 const stop=()=>{clearInterval(timer);timer=0;label()}
 const play=()=>{
  clearInterval(timer);if(i>=23)i=-1
  timer=setInterval(()=>{if(!el.isConnected)return clearInterval(timer);if(i>=23)return stop();W.set(i+1)},480);label()
 }
 W=waves(el,{s,sigs,at:peak,sh:innerWidth<700?38:52,onmove:(h,n)=>{i=n;tell()}})
 el.classList.add('live');el.querySelector('.ax').insertAdjacentHTML('afterbegin','<div class="tip" aria-hidden="true"></div>')
 const take=()=>{if(timer)stop();if(!own){own=true;el.classList.add('own');tell()}}
 el.addEventListener('pointerdown',take);el.addEventListener('keydown',take)
 btn.onclick=()=>{if(timer)stop();else{own=true;el.classList.add('own');play()}}
 tell();label()
 if(!calm()&&window.IntersectionObserver){
  const io=new IntersectionObserver(e=>{if(!e[0].isIntersecting)return;io.disconnect();if(!own&&!timer){W.set(0);play()}},{threshold:innerWidth<700?.25:.6});io.observe(el)
 }
 return W
}
// The century draws itself once, from the transmitter to the microphone, when it scrolls into view.
function eraPlay(){const a=$('.eraA');if(!a||calm()||!window.IntersectionObserver)return;a.classList.add('off');const io=new IntersectionObserver(e=>{if(e[0].isIntersecting){io.disconnect();a.classList.replace('off','go')}},{threshold:.5});io.observe(a)}
function homeView(){
 const step=(n,t,p,h)=>`<li><a href="${h}"><span class="nr">${n}</span><span><span class="h3">${t}</span><span class="soft">${p}</span></span>${goI()}</a></li>`
 main.innerHTML=`<section class="wrap ltHero"><div class="stack"><h1>${T('Hear what sounds in Lithuania’s air','Išgirsk, kas skamba Lietuvos ore')}</h1>
 <p class="lead">${T('ETERIS puts bird calls, noise, wind and dust side by side, so that anyone can see what changes together in a city.','ETERIS greta sudeda paukščių balsus, triukšmą, vėją ir dulkes, kad kiekvienas matytų, kas mieste keičiasi kartu.')}</p>
 <div class="acts"><a class="btn xl" href="#start">${T('Start here','Pradėk čia')} ${goI()}</a><a class="txt" href="#map">${T('I will look around myself','Apsižvalgysiu pats')}</a></div></div>
 <a class="ltBox" href="#map" aria-label="${T('Open the map of Lithuania','Atverti Lietuvos žemėlapį')}"><div id="ltM"></div><p id="ltS" role="status"></p>${ltKey()}<span class="ghost">${T('Open the map','Atverti žemėlapį')} ${goI()}</span></a></section>

 <section class="wrap band tight day4"><div class="two l"><h2>${T('One day in Kaunas, four things at once','Viena para Kaune, keturi dalykai greta')}</h2><div class="stack s"><p class="lead">${T('Drag the square with the arrows. When do the birds begin? How loud is it then?','Stumk kvadratėlį su rodyklėmis. Kada prabyla paukščiai? Ar tada triukšminga?')}</p>${demoTag()}</div></div><div id="hDay"></div>
 <div class="acts"><a class="ghost" href="#patterns?m=demo&s=kaunas&a=sound&b=birds&d=7">${T('Compare any two','Palyginti bet kuriuos du')}</a><p class="soft">${T('A thicker line means more. Grey is night.','Storesnė linija reiškia daugiau. Pilka yra naktis.')}</p></div></section>

 ${eraBand(1)}

 <section class="wrap band tight"><div class="gapS"><figure>${dockImg(T('A light grey box with a square sound grille on an orange mount, strapped to a post','Šviesiai pilka dėžutė su kvadratėlių grotelėmis ant oranžinio laikiklio, pritvirtinto prie stulpo'))}<figcaption class="soft">${T('An early design study, not a finished product.','Ankstyvas dizaino variantas, ne galutinis gaminys.')}</figcaption></figure>
 <div class="stack"><h2>${T('First use what exists. Add a station only where one is missing.','Pirmiausia naudojame tai, kas yra. Stotelę statome tik ten, kur jos trūksta.')}</h2><p class="lead">${T('Other people already run public stations, so we begin with theirs. Where nobody listens, one small shared station could.','Viešas stotis jau prižiūri kiti žmonės, todėl pradedame nuo jų. Kur niekas neklauso, galėtų klausytis viena maža bendra stotelė.')}</p><div class="acts"><a class="btn" href="#host">${T('Is one missing near me?','Ar jos trūksta šalia manęs?')}</a><a class="txt" href="#build">${T('See the station','Apžiūrėti stotelę')} ${goI()}</a></div></div></div></section>

 <section class="wrap band tight" style="padding-top:0"><h2>${T('What you can do now','Ką gali padaryti dabar')}</h2><ol class="go3">
 ${step(1,T('Listen','Paklausyk'),T('Press one button and hear a real bird.','Paspausk vieną mygtuką ir išgirsk tikrą paukštį.'),'#listen')}
 ${step(2,T('Find your town','Rask savo miestą'),T('See whether anybody is listening near you.','Pamatyk, ar kas nors klausosi šalia tavęs.'),'#map')}
 ${step(3,T('Help','Padėk'),T('Two minutes are enough to check one recording.','Vienam įrašui patikrinti užtenka dviejų minučių.'),'#join')}</ol></section>
 <section class="wrap band tight" style="padding-top:0"><h2>${T('What is real here?','Kas čia tikra?')}</h2><div class="real2"><div><h3><i class="on"></i>${T('Real today','Tikra jau dabar')}</h3><p>${T('The recordings and the map. They come from public BirdWeather stations. A computer names the species, so it can be wrong.','Įrašai ir žemėlapis. Jie iš viešų „BirdWeather“ stočių. Rūšis atpažįsta kompiuteris, todėl gali suklysti.')}</p></div><div><h3><i></i>${T('Still a demonstration','Kol kas demonstracija')}</h3><p>${T('Our own ETERIS stations. They do not exist yet, so wherever we show how they would work, the numbers are simulated and labelled.','Mūsų pačių ETERIS stotys. Jų dar nėra, todėl kur rodome, kaip jos veiktų, skaičiai simuliuoti ir pažymėti.')}</p></div></div><a class="txt" href="#about">${T('About the project','Apie projektą')} ${goI()}</a></section>`
 kaunasDay($('#hDay'));eraPlay()
 const draw=()=>{if($('#ltM')){ltMap($('#ltM'));$('#ltS').textContent=ltSay()}}
 const run=loadLT();draw();run.then(draw,draw)
}

// ---------- A place for a station: a real check against the stations that work today ----------
function hostView(){
 const li=(n,t,p)=>`<li><h3>${t}</h3><p class="soft">${p}</p></li>`
 main.innerHTML=`<div class="wrap" style="padding-top:20px"><a class="back" href="#join">${ico('back')} ${T('Take part','Prisidėti')}</a></div><section class="wrap pageHead" style="padding-top:12px"><h1 class="page">${T('Is a station missing near you?','Ar šalia tavęs trūksta stotelės?')}</h1><p class="lead">${T('Choose the nearest town. We check the public stations that worked in the last 24 hours.','Pasirink artimiausią miestą. Patikrinsime viešas stotis, kurios veikė per pastarąją parą.')}</p></section>
 <section class="wrap"><div class="hostB"><label class="f" for="hT">${T('Nearest town','Artimiausias miestas')}<select id="hT">${opt('',T('Choose…','Pasirink…'))}${[...LT_TOWNS].sort((a,b)=>a.lt.localeCompare(b.lt,'lt')).map(t=>opt(t.lt,t.lt)).join('')}</select></label><div id="hR" role="status"><p class="soft">${T('The answer will appear here.','Atsakymas atsiras čia.')}</p></div></div></section>
 <section class="wrap band"><h2>${T('What a place needs','Ko reikia vietai')}</h2><ol class="steps" style="margin-top:clamp(28px,4vw,56px)">${li(1,T('Permission','Leidimas'),T('The owner of the balcony, yard or roof agrees.','Balkono, kiemo ar stogo šeimininkas sutinka.'))}${li(2,T('Power and shelter','Elektra ir pastogė'),T('A socket nearby and cover from rain.','Netoliese yra lizdas ir apsauga nuo lietaus.'))}${li(3,T('Privacy','Privatumas'),T('The microphone does not face windows or a place where people talk.','Mikrofonas nenukreiptas į langus ar vietą, kur žmonės kalbasi.'))}</ol></section>
 <section class="joinB"><div class="wrap band tight"><div class="two l"><h2>${T('Do you have such a place?','Turi tokią vietą?')}</h2><div class="stack"><p class="lead">${T('We are students and there is no station to give out yet. Tell us about the place and we will know where it is needed. Writing needs a free GitHub account and is public, so name only the town.','Esame studentai ir stotelių dar neturime. Parašyk apie vietą, kad žinotume, kur jos reikia. Rašyti reikia nemokamos „GitHub“ paskyros, o žinutė vieša, todėl nurodyk tik miestą.')}</p><div class="acts"><a class="btn" href="${ISSUE}" target="_blank" rel="noopener">${T('Write to the team','Parašyti komandai')}</a><a class="txt" style="color:#fff" href="#build">${T('Or build one yourself','Arba pasigamink pats')}</a></div></div></div></div></section>
 <section class="wrap band tight"><a class="txt" href="#coverage">${T('Examples of how we decide, demonstration','Pavyzdžiai, kaip sprendžiame, demonstracija')} ${goI()}</a></section>`
 const say=async()=>{
  const t=LT_TOWNS.find(t=>t.lt===$('#hT').value),box=$('#hR');if(!t)return
  box.innerHTML=`<p class="soft">${T('Checking…','Tikriname…')}</p>`;try{await loadLT()}catch(e){}
  if(!box.isConnected||$('#hT').value!==t.lt)return
  if(LTNOW.state!=='done'){box.innerHTML=`<p>${T('The public stations do not answer now, so we cannot say. Try again in a minute.','Viešos stotys dabar neatsako, todėl pasakyti negalime. Pabandyk po minutės.')}</p>`;return}
  const n=[...LTNOW.live].map(s=>({s,km:kmTo(s,t)})).sort((a,b)=>a.km-b.km)[0],gap=!n||n.km>=LT_FAR
  box.innerHTML=`<p class="h3">${gap?T(`Yes. Nobody is listening near ${t.lt}.`,`Taip. Prie ${t.near} niekas neklauso.`):T(`A station already works near ${t.lt}.`,`Prie ${t.near} viena stotis jau veikia.`)}</p><p class="soft">${n?T(`The nearest working public station in Lithuania is ${Math.round(n.km)} km away.`,`Artimiausia veikianti vieša stotis Lietuvoje yra už ${Math.round(n.km)} km.`):ltSay()} ${gap?'':T('Listen to it first. One microphone hears only its own surroundings, so another spot may still be useful.','Pirmiausia paklausyk jos. Vienas mikrofonas girdi tik savo aplinką, todėl kita vieta vis tiek gali būti naudinga.')} ${T('We check the BirdWeather network only.','Tikriname tik „BirdWeather“ tinklą.')}</p>${n&&!gap?`<a class="ghost" href="#map?s=${n.s.id}">${T('Open this station','Atverti šią stotį')}</a>`:''}`
 }
 $('#hT').onchange=say
}

// ---------- The guided start: one thing at a time ----------
const GO={i:0,d:null,ref:false,ans:'',n:5}
let goAudio=null
function guideStart(p){
 GO.i=clamp((+p.z||1)-1,0,GO.n-1);if(GO.i===0){GO.d=null;GO.ref=false;GO.ans='';goClip()}
 if(GO.i>1&&!GO.d&&!GO.ref){GO.i=1;keepUrl('start',{z:2});goClip()}
 drawGuide()
}
// The recording is looked up while the visitor reads the first screen: Lithuania first, then anywhere.
let goFind=null
function goClip(){return goFind??=(async()=>{
  try{await loadLT();let l=[];if(LTNOW.live.length)l=await freshClips(LTNOW.live);if(!l.length)l=await freshClips();GO.d=l[Math.floor(Math.random()*Math.min(3,l.length))]||null}catch(e){}
  GO.ref=!GO.d
 })().finally(()=>{goFind=null})}
function goTo(i){clipStop();stopClip();GO.dir=i<GO.i?-1:1;GO.i=i;keepUrl('start',{z:i+1});drawGuide();scrollTo(0,0);$('#gH')?.focus({preventScroll:true})}
function drawGuide(){
 const i=GO.i,next=(t,id='gN')=>`<button type="button" class="btn xl" id="${id}">${t} ${goI()}</button>`,S=GO.d&&realAdd(GO.d.station),home=S&&LTNOW.live.find(s=>s.id===S.id)
 const who=()=>GO.d?realName(GO.d.species):spName('tit')
 const body=[
  ()=>`<h1 id="gH" tabindex="-1">${T('Hello. Come with me.','Labas. Eime kartu.')}</h1><p class="lead">${T('I will play you one bird and show where it sounded. It takes about two minutes, and you cannot do anything wrong.','Paleisiu vieną paukščio balsą ir parodysiu, kur jis skambėjo. Užtruksime apie dvi minutes, o suklysti čia neįmanoma.')}</p><div class="acts gNx">${next(T('Let’s go','Eime'))}</div>`,
  ()=>`<h1 id="gH" tabindex="-1">${T('First, just listen','Pirmiausia tik paklausyk')}</h1><div id="gP"><p class="lead" role="status">${T('One moment, I am looking for a fresh recording…','Palauk akimirką, ieškau naujo įrašo…')}</p></div>`,
  ()=>`<h1 id="gH" tabindex="-1">${GO.ref?T('This is who listens in Lithuania','Štai kas klausosi Lietuvoje'):home?T('It sounded right here','Skambėjo štai čia'):T('This one sounded far away','Šis skambėjo toli')}</h1>
   <p class="lead">${GO.ref?'':home?T(`${who()}, ${goWhen(S)}. The microphone is ${ltPlace(home)}.`,`${who()}, ${goWhen(S)}. Mikrofonas stovi ${ltPlace(home)}.`)+' ':T(`${who()} was heard in ${S.cen}. No fresh recording came from Lithuania.`,`${who()}: ${S.clt}. Iš Lietuvos dabar naujo įrašo nėra.`)+' '}${ltSay()}</p><div id="gM" class="gMap"></div>${ltKey()}<div class="acts gNx">${next(T('What was happening around it?','O kas vyko aplink?'))}</div>`,
  ()=>`<h1 id="gH" tabindex="-1">${T('This is why ETERIS exists','Štai kam yra ETERIS')}</h1><p class="lead">${T('A bird is half of the story. Put noise next to it and ask: do they change together? Drag the square.','Paukštis yra pusė istorijos. Padėk greta triukšmą ir klausk: ar jie keičiasi kartu? Pastumk kvadratėlį.')}</p><div class="gDt"><b>${T('Kaunas, one day','Kaunas, viena para')}</b>${demoTag(1)}</div><div id="gD"></div><div class="acts gNx">${next(T('What next?','Kas toliau?'))}</div>`,
  ()=>`<h1 id="gH" tabindex="-1">${T('Now you know the way','Dabar kelią jau žinai')}</h1><p class="lead">${T('Choose what you would like next. If you get lost, press the ETERIS name at the top and you are back at the start.','Pasirink, ką nori daryti toliau. Jei pasiklysi, paspausk ETERIS viršuje ir grįši į pradžią.')}</p><ul class="go3">${[[T('Find my town','Rasti savo miestą'),T('Is anybody listening near me?','Ar kas nors klausosi šalia manęs?'),'#map'],[T('Hear another bird','Išgirsti kitą paukštį'),T('New recordings every hour.','Naujų įrašų atsiranda kas valandą.'),'#listen'],[T('Help fill the map','Padėti užpildyti žemėlapį'),T('Most of Lithuania is still silent on it.','Didžioji Lietuvos dalis jame dar tyli.'),'#join']].map(([t,s,h])=>`<li><a href="${h}"><span><span class="h3">${t}</span><span class="soft">${s}</span></span>${goI()}</a></li>`).join('')}</ul>`]
 main.innerHTML=`<section class="wrap guide" style="--dir:${GO.dir||1}"><div class="gTop"><button type="button" class="back" id="gB"${i?'':' hidden'}>${ico('back')} ${T('Back','Atgal')}</button><p class="soft">${T(`Step ${i+1} of ${GO.n}`,`${i+1} žingsnis iš ${GO.n}`)}</p><a class="txt" href="#home">${T('Leave','Išeiti')}</a></div><div class="gBar" aria-hidden="true">${Array.from({length:GO.n},(_,k)=>`<i${k<=i?` class="f${k===i?' new':''}"`:''}></i>`).join('')}</div><div class="gBody">${body[i]()}</div></section>`
 $('#gB').onclick=()=>goTo(i-1);const n=$('#gN');if(n)n.onclick=()=>goTo(i+1)
 if(i===1){if(GO.d||GO.ref)drawListen();else goClip().then(()=>{if(GO.i===1&&$('#gP'))drawListen()})}
 if(i===2)ltMap($('#gM'),home?.id)
 if(i===3)kaunasDay($('#gD'),['birds','sound'])
}
const goWhen=s=>{const h=Date.parse(GO.d.timestamp)/HOUR,t=dayName(s,h)===dayName(s,Date.now()/HOUR);return (t?T('today at ','šiandien '):T('yesterday at ','vakar '))+localClock(s,h)}
// One button. The name appears only after the visitor has started to listen.
function drawListen(){
 const box=$('#gP'),d=GO.d,sc=d?.soundscape,a=goAudio=new Audio(d?airURL(sc.url):'wildlife/tit.mp3');a.preload='auto'
 box.innerHTML=`<p class="lead">${d?T('Press the big button. It is a real recording.','Paspausk didelį mygtuką. Tai tikras įrašas.'):T('Live recordings do not answer now, so here is a reference recording made in Finland.','Gyvi įrašai dabar neatsako, todėl štai pavyzdinis įrašas, darytas Suomijoje.')}</p><button type="button" class="gPlay" id="gPl"><span>${PLAY}</span><b>${T('Listen','Klausyti')}</b><i class="eq" aria-hidden="true"><u></u><u></u><u></u><u></u><u></u></i></button><p class="soft" id="gE" role="status"></p><div id="gQ" aria-live="polite"></div>`
 const b=$('#gPl'),lab=()=>{b.classList.toggle('on',!a.paused);b.querySelector('span').innerHTML=a.paused?PLAY:STOP;b.querySelector('b').textContent=a.paused?T('Listen again','Klausyti dar kartą'):T('Stop','Sustabdyti')}
 let asked=false
 const ask=()=>{if(asked||!$('#gQ'))return;asked=true
  $('#gQ').innerHTML=`<div class="stack"><p class="h3">${d?T('The computer says it is ','Kompiuteris sako: ')+`<b>${realName(d.species)}</b>`:T('This is ','Tai ')+`<b>${spName('tit')}</b>`}.</p>${d?`<p>${T('Does it sound right to you? Not knowing is fine too.','Ar tau panašu? Nežinoti irgi gerai.')}</p><div class="acts">${Object.entries(ANS).map(([k,t])=>`<button type="button" class="ghost" data-a="${k}" aria-pressed="false">${T(...t)}</button>`).join('')}</div><p class="soft" id="gR"></p>`:''}<div class="acts gNx"><button type="button" class="btn xl" id="gN">${T('Where was it?','Kur jis skambėjo?')} ${goI()}</button></div></div>`
  if(!d)$('#gN').firstChild.data=T('Next ','Toliau ')
  $('#gN').onclick=()=>goTo(2)
  document.querySelectorAll('[data-a]').forEach(q=>q.onclick=()=>{noteAnswer(d,q.dataset.a);document.querySelectorAll('[data-a]').forEach(z=>z.setAttribute('aria-pressed',String(z===q)));$('#gR').textContent=T('Thank you. ','Ačiū. ')+(q.dataset.a==='unsure'?T('An honest answer is the most useful one.','Sąžiningas atsakymas pats naudingiausias.'):T('It is saved on this device only.','Atsakymas liko tik šiame įrenginyje.'))})}
 a.ontimeupdate=()=>b.style.setProperty('--p',a.duration?a.currentTime/a.duration:0);a.onplay=()=>{lab();ask()};a.onpause=a.onended=lab
 // A recording that does not open must never leave the visitor stuck.
 a.onerror=()=>{if(!$('#gE')||goAudio!==a)return;if(d){GO.d=null;GO.ref=true;drawListen()}else{$('#gE').textContent=T('The sound did not start. Let’s go on.','Garsas neprasidėjo. Eikime toliau.');ask()}}
 b.onclick=()=>{if(!a.paused)return a.pause();clipStop();clipOn=a;try{if(d)a.currentTime=Math.max(0,(sc.startTime||0)-.5)}catch(e){}a.play().catch(e=>{if(e.name==='NotAllowedError'){$('#gE').textContent=T('Press once more.','Paspausk dar kartą.')}})}
}
