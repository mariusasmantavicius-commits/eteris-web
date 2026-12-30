// ETERIS · Home: what this is, one real thing to hear, one real pair of signals, and how to join in.
// The Atlas is not loaded here. The globe is the light canvas from globe.js and it hands its position over to the Atlas.
let HG=null
function homeView(){
 const li=(t,p,h)=>`<li><a href="${h}"><span class="h3">${t}</span><span class="soft">${p}</span>${goI()}</a></li>`,cam=AT.cam?{lon:AT.cam.lon,lat:AT.lvl<1?clamp(AT.cam.lat,-40,50):HOMEV.lat}:HOMEV
 main.innerHTML=`<section class="hm"><h1>${T('The air is never empty','Oras niekada nėra tuščias')}</h1>
 <div class="hmG"><canvas id="hG" tabindex="0" aria-label="${T('Globe with public listening stations. Arrow keys turn it.','Gaublys su viešomis klausymosi stotimis. Rodyklės jį suka.')}"></canvas><p class="hmC" id="hC" role="status">${T('Asking public stations…','Klausiame viešų stočių…')}</p><div class="atTip" id="hT" hidden></div></div>
 <div class="hmS"><p class="lead">${T('Birds, sound, light, radio waves and dust share the air above every city. ETERIS lets you watch them change together, listen to a station anywhere on Earth, and put your own street on the map.','Virš kiekvieno miesto tą patį orą dalijasi paukščiai, garsas, šviesa, radijo bangos ir dulkės. ETERIS leidžia matyti, kaip jie keičiasi kartu, pasiklausyti stoties bet kurioje Žemės vietoje ir pažymėti žemėlapyje savo gatvę.')}</p>
 <div class="acts"><a class="btn" href="#atlas">${T('Explore the Atlas','Atverti atlasą')}</a><a class="ghost" href="#host">${T('Host a station','Priimk stotį')}</a></div></div></section>
 <section class="hmW" id="hW" hidden></section>

 <section class="wrap band"><div class="two l"><div class="stack" id="homeSay"><h2>${T('Somebody sang a moment ago','Kažkas ką tik čiulbėjo')}</h2><p class="lead">${T('A recording from a public station. A computer named the animal. Listen and say if it is right.','Įrašas iš viešos stoties. Gyvūną atpažino kompiuteris. Paklausyk ir pasakyk, ar jis teisus.')}</p><a class="txt" href="#atlas?p=listen">${T('Tune in to other places','Pasiklausyti kitų vietų')} ${goI()}</a></div><div id="homeClip" class="figure"></div></div></section>

 <section class="mist"><div class="wrap band" id="hP"></div></section>

 <section class="wrap band"><h2 style="max-width:15ch">${T('How the network works','Kaip veikia tinklas')}</h2><ol class="steps">
 <li><h3>${T('Somebody lends a place','Kažkas suteikia vietą')}</h3><p class="soft">${T('A balcony, a school roof or a garden with a microphone and a few sensors. Most stations you see today belong to volunteers of BirdWeather.','Balkoną, mokyklos stogą ar sodą, kuriame stovi mikrofonas ir keli jutikliai. Dauguma šiandien matomų stočių priklauso „BirdWeather“ savanoriams.')}</p></li>
 <li><h3>${T('A computer suggests a name','Kompiuteris pasiūlo pavadinimą')}</h3><p class="soft">${T('It can be wrong. People listen again and agree, disagree or say they are not sure.','Jis gali klysti. Žmonės paklauso dar kartą ir sutinka, nesutinka arba pasako, kad nėra tikri.')}</p></li>
 <li><h3>${T('Anybody can ask a question','Klausti gali kiekvienas')}</h3><p class="soft">${T('A pupil in Japan and a researcher in Peru open the same hours, the same sounds and the same file.','Mokinys Japonijoje ir tyrėjas Peru atveria tas pačias valandas, tuos pačius garsus ir tą patį failą.')}</p></li></ol></section>

 <section class="hmH"><figure><img src="dock.jpg" width="1100" height="787" loading="lazy" alt="${T('Render of the ETERIS NODE: a small white box on an orange plate, strapped to a post','ETERIS NODE vizualizacija: maža balta dėžutė ant oranžinės plokštės, pritvirtintos prie stulpo')}"><figcaption>${T('ETERIS NODE, a design model. The printed case alone measures nothing.','ETERIS NODE, dizaino modelis. Vien atspausdintas korpusas nieko nematuoja.')}</figcaption></figure>
 <div class="stack"><h2>${T('Your street may be missing','Galbūt trūksta tavo gatvės')}</h2><p class="lead">${T('Check first what already exists. If something is missing, connect what you own, borrow it, or build only that part.','Pirmiausia pažiūrėk, kas jau yra. Jei ko nors trūksta, prijunk tai, ką turi, pasiskolink arba pasigamink tik tą dalį.')}</p><div class="acts"><a class="btn" href="#host">${T('Host a station','Priimk stotį')}</a><a class="txt" href="#build">${T('See how it is built','Pamatyti, kaip ji gaminama')} ${goI()}</a></div></div></section>

 <section class="wrap band"><div class="two l"><h2>${T('What people do with it','Ką su tuo galima daryti')}</h2><ul class="rows">
 ${li(T('Teach','Mokyti'),T('A 45-minute lesson with paper, a clock and real recordings.','45 minučių pamoka su popieriumi, laikrodžiu ir tikrais įrašais.'),'#lesson')}
 ${li(T('Research','Tirti'),T('Compare stations, see the uncertainty and download every hour.','Lygink stotis, pamatyk neapibrėžtumą ir atsisiųsk kiekvieną valandą.'),'#atlas?v=data')}
 ${li(T('Plan a city','Planuoti miestą'),T('Measure a street before and after a change.','Išmatuok gatvę prieš pertvarką ir po jos.'),'#trial')}
 ${li(T('Just look around','Tiesiog apsidairyti'),T('Two minutes, one recording, one answer.','Dvi minutės, vienas įrašas, vienas atsakymas.'),'#atlas?p=listen')}</ul></div></section>

 <section class="wrap band tight hmO"><div class="two l"><h2 class="h3">${T('Where it comes from','Iš kur tai atsirado')}</h2><div class="stack s"><p>${T('In 1926 one radio station in Kaunas sent voices across borders. A hundred years later two students there asked what else travels through the air, and who is listening.','1926 metais viena radijo stotis Kaune siuntė balsus per sienas. Po šimto metų du studentai ten pat paklausė, kas dar keliauja oru ir kas to klausosi.')}</p><p class="soft">${T(`Public stations, their recordings and the patterns you find with them are real. The ${NET.length} ETERIS stations are planned, and everything they show is simulated and marked so.`,`Viešos stotys, jų įrašai ir su jomis rasti ryšiai yra tikri. ETERIS stotys (${NET.length}) tik planuojamos, o viskas, ką jos rodo, yra simuliuota ir taip pažymėta.`)}</p><div class="acts"><a class="txt" href="#about">${T('About the project','Apie projektą')} ${goI()}</a><a class="txt" href="#research">${T('Data and methods','Duomenys ir metodai')} ${goI()}</a></div></div></div></section>`
 homeGlobe(cam);bindPlays(main)
 clipNow($('#homeClip'),{fallback:recFallback(),none:()=>{$('#homeSay').innerHTML=`<h2>${T('Three voices to start with','Trys balsai pradžiai')}</h2><p class="lead">${T('Learn to tell them apart, then come back for a live recording.','Išmok juos atskirti ir vėliau grįžk paklausyti naujausių įrašų.')}</p>`}})
 homePair(1)
}
function homeGlobe(cam){
 const cv=$('#hG'),tip=$('#hT');HG?.dispose()
 const show=q=>{tip.hidden=!q;if(q){tip.innerHTML=q.h;tip.style.transform=`translate(${q.at[0]+14}px,${q.at[1]-44}px)`}}
 HG=pixGlobe(cv,{lon:cam.lon,lat:cam.lat,drag:true,scroll:true,hour:Math.floor(Date.now()/HOUR),onhover:show,onmove:g=>{AT.cam=null;show();HG.moved=1},onpick:(q,g,at)=>{if(q?.id)location.hash=(atlasFits()?'atlas':'map')+'?s='+q.id;else if(at&&atlasFits())homeDive(at)}})
 // Turning the wheel towards the globe at the top of the page, where the page itself cannot scroll, goes on into the Atlas.
 cv.addEventListener('wheel',e=>{if(!atlasFits()||e.deltaY>=0&&!e.ctrlKey||scrollY>4&&!e.ctrlKey)return;e.preventDefault();const b=cv.getBoundingClientRect(),at=HG?.at(e.clientX-b.left,e.clientY-b.top);if(at&&!HG.gone){HG.gone=1;homeDive(at)}},{passive:false})
 const g=HG,mark=()=>{const l=REAL.list.filter(s=>s.lat!=null);g.marks(l.map(s=>{const v=s.now?.birds,st=stepOf('birds',v,200);return {id:s.id,lon:s.lon,lat:s.lat,w:[6,8,11,14,18,22][st??0],h:`<b>${cityName(s)}</b><span>${v==null?T('No reading','Nėra duomenų'):T(`${fmtInt(v)} bird calls in an hour`,`Paukščių balsų per valandą: ${fmtInt(v)}`)}</span>`}}))
  const c=$('#hC');if(c)c.innerHTML=l.length?T(`Bird calls in the last hour at ${l.length} public stations. ${atlasFits()?'Click a place to go there.':'Drag to turn.'}`,`Paukščių balsai per paskutinę valandą, viešų stočių: ${l.length}. ${atlasFits()?'Spustelėk vietą ir priartėsi.':'Pasuk gaublį.'}`):T('The public stations do not answer now. Drag to turn.','Viešos stotys dabar neatsako. Pasuk gaublį.')}
 loadCities().catch(()=>{}).finally(()=>{if(cv.isConnected){mark();homeWave();homePair()}})
}
// From Home straight to the continent under the pointer.
function homeDive(at){AT.dive=at;location.hash='atlas'}
// Leaving Home keeps the side of the Earth the visitor was looking at, and the globe itself when the Atlas comes next.
function homeOff(){
 if(!HG)return;AT.cam={lon:HG.lon,lat:HG.lat,gz:0,world:1}
 if(curRoute().n==='atlas'&&atlasFits()&&!curRoute().p.v&&$('#hG')&&ghostKeep($('#hG'),HG))HG=null;else{HG.dispose();HG=null}
}
// The last day of one real station, drawn across the whole page.
let hwS=null
async function homeWave(){
 const w=$('#hW'),l=REAL.list.filter(s=>s.sens&&s.now?.birds>20).sort((a,b)=>b.now.birds-a.now.birds);if(!w||!l.length)return
 for(const s of l.slice(0,3)){
  try{await loadHours(s,lastDays(s,2,dayName(s,hourNow())))}catch(e){continue}
  if(!w.isConnected)return
  const h=hourNow(),v=netSeries(s,'birds',h-23,h);if(v.filter(x=>x!=null).length<20||Math.max(...v)<20)continue
  hwS=s;const night=Array.from({length:24},(_,i)=>`${sunHeight(s,h-23+i)<-1?'var(--night)':'transparent'} ${i/24*100}% ${(i+1)/24*100}%`).join()
  w.hidden=false;w.innerHTML=`<a href="#atlas?s=${s.id}" style="background:linear-gradient(90deg,${night})">${stripe('birds',v,{hi:topOf('birds',1,v)})}<span class="sr">${T('Open this station','Atverti šią stotį')}</span></a><p><b>${cityName(s)}</b> ${T('Bird calls, last 24 hours. A thicker line means more, grey is night.','Paukščių balsai per 24 valandas. Kuo storesnė linija, tuo daugiau, pilka reiškia naktį.')}</p>`
  homePair();return
 }
}
// Two signals of a real station side by side, with what the numbers say. Without a connection: the six stations of the worked example.
async function homePair(first){
 const box=$('#hP');if(!box)return;const s=hwS
 if(first||!s){box.innerHTML=`<div class="two l"><div class="stack"><h2>${T('Do birds stop when it gets loud?','Ar paukščiai nutyla, kai triukšminga?')}</h2><p class="lead">${T('Two signals, one place, the same hours.','Du signalai, viena vieta, tos pačios valandos.')}</p></div><div id="hPw"><p class="soft" role="status">${T('Reading a station…','Skaitoma stotis…')}</p></div></div>`;if(first)return;box.closest('.mist').hidden=!REAL.list.length?true:false;return}
 try{await loadHours(s,lastDays(s,8))}catch(e){return}
 if(!box.isConnected)return
 const to=hourNow(),from=to-167,st=pairStat(s,'sound_r','birds',from,to,1),r=st.rest!=null?st.rests:st.rs,p=power(r)
 const say=p?(r<0?T('Here, yes: in louder hours it picks up fewer bird calls.','Čia taip: garsesnėmis valandomis užfiksuojama mažiau paukščių balsų.'):T('Not here: louder hours also have more bird calls. Sometimes the birds are the loud ones.','Čia ne: garsesnėmis valandomis paukščių balsų daugiau. Kartais garsą kelia patys paukščiai.')):T('Here you cannot tell. In this week the two do not move together.','Čia pasakyti negalima. Šią savaitę šie du signalai kartu nesikeitė.')
 box.innerHTML=`<div class="two l"><div class="stack"><h2>${T('Do birds stop when it gets loud?','Ar paukščiai nutyla, kai triukšminga?')}</h2><p class="lead">${say}</p><p class="soft">${T(`One station in ${s.en}, seven days, with day and night set aside. A link does not show what caused it: loud hours can also hide calls from the microphone.`,`Viena stotis, ${s.lt}, septynios dienos, atmetus dienos ir nakties skirtumus. Ryšys neparodo priežasties: triukšmas gali ir paslėpti balsus nuo mikrofono.`)}</p><a class="txt" href="#atlas?v=data&s=${s.id}&a=sound_r&b=birds&d=7">${T('Look closer','Pažiūrėti iš arčiau')} ${goI()}</a></div><div id="hPw"></div></div>`
 waves($('#hPw'),{s,sigs:['birds','sound_r'],to,hours:24,sh:84})
}

// ---------- Host a station ----------
function hostView(){
 const mod=(n,p,w)=>`<div><dt>${n}</dt><dd>${p}</dd><dd class="soft">${w}</dd></div>`
 main.innerHTML=`<section class="wrap hs"><div class="stack"><h1 class="page">${T('Host a station','Priimk stotį')}</h1><p class="lead">${T('A balcony, a schoolyard or a flat roof is enough. In most cases you do not need to buy anything first.','Užtenka balkono, mokyklos kiemo ar plokščio stogo. Dažniausiai pirkti nieko iš karto nereikia.')}</p>
 <form id="hsF" class="hsF"><label for="hsQ">${T('Where is your place?','Kur yra tavo vieta?')}</label><div><input id="hsQ" type="search" autocomplete="off" list="hsL" placeholder="${T('City or town','Miestas ar miestelis')}"><datalist id="hsL"></datalist><button class="btn">${T('See what is known there','Pažiūrėti, kas ten žinoma')}</button></div><p role="status" id="hsM" class="soft">${T('Opens the Atlas at that place and shows which observations exist and which are missing.','Atlasas atsivers toje vietoje ir parodys, kokie stebėjimai jau yra ir ko trūksta.')}</p></form></div>
 <figure><img src="dock.jpg" width="1100" height="787" alt="${T('Render of the ETERIS NODE on a post','ETERIS NODE ant stulpo, vizualizacija')}"><figcaption class="soft">${T('Design model. It has no weather or load rating yet.','Dizaino modelis. Atsparumas orams ir apkrovai dar nepatikrintas.')}</figcaption></figure></section>
 <section class="wrap band"><ol class="hsS">
 <li><h2 class="h3">${T('Use what exists','Panaudok tai, kas yra')}</h2><p>${T('If a public station works nearby, your question may already have an answer.','Jei netoliese veikia vieša stotis, atsakymas į tavo klausimą gal jau yra.')}</p><a class="txt" href="#coverage">${T('Four examples of checking coverage','Keturi patikros pavyzdžiai')} ${goI()}</a></li>
 <li><h2 class="h3">${T('Connect what you have','Prijunk tai, ką turi')}</h2><p>${T('An old computer with a microphone can run BirdNET-Go. An air sensor on your balcony can join an open network today.','Senas kompiuteris su mikrofonu gali paleisti „BirdNET-Go“. Oro jutiklis balkone jau šiandien gali prisijungti prie atviro tinklo.')}</p><a class="txt" href="#recorder">${T('Connect a recorder','Prijungti įrašymo įrangą')} ${goI()}</a><a class="txt" href="#station">${T('Check a sensor you know','Patikrinti žinomą jutiklį')} ${goI()}</a></li>
 <li><h2 class="h3">${T('Add only what is missing','Pridėk tik tai, ko trūksta')}</h2><p>${T('One case, separate modules. Choose the one your question needs. Prices are examples from 21 December 2026, without cables, power and shipping.','Vienas korpusas, atskiri moduliai. Rinkis tą, kurio reikia tavo klausimui. Kainos pavyzdinės, 2026 m. gruodžio 21 d., be laidų, maitinimo ir siuntimo.')}</p>
 <dl class="hsP">${mod(T('Bird calls','Paukščių balsai'),'€56',T('Microphone and audio interface, plus a computer','Mikrofonas ir garso sąsaja, dar reikia kompiuterio'))}${mod(T('Sound, light, dust','Garsas, šviesa, dulkės'),'US$149',T('One ready kit with three sensors','Vienas paruoštas rinkinys su trimis jutikliais'))}${mod(T('Radio at 2.4 GHz','Radijas, 2,4 GHz'),'€9',T('A USB receiver, plus a computer','USB imtuvas, dar reikia kompiuterio'))}${mod(T('Insects','Vabzdžiai'),'€187',T('A camera above a coloured plate, lab version','Kamera virš spalvotos plokštės, laboratorinis variantas'))}</dl><a class="txt" href="#build">${T('Files, parts and assembly','Failai, dalys ir surinkimas')} ${goI()}</a></li>
 <li><h2 class="h3">${T('Look after it','Prižiūrėk')}</h2><p>${T('Ask the owner of the building. Use a safe outlet, keep it reachable, never mount it above people. Tell the neighbours that a microphone is there, and do not publish speech.','Atsiklausk pastato savininko. Naudok saugų elektros lizdą, palik stotį pasiekiamą ir nekabink jos virš žmonių. Pasakyk kaimynams, kad yra mikrofonas, ir neskelbk pokalbių.')}</p><a class="txt" href="#guide">${T('Privacy','Privatumas')} ${goI()}</a></li></ol></section>
 <section class="joinB"><div class="wrap band"><div class="two l"><h2>${T('Have a place in mind?','Jau turi vietą?')}</h2><div class="stack"><p class="lead">${T('Write to us on GitHub. It is public, so name the city and the kind of place, and leave out your address.','Parašyk mums „GitHub“ svetainėje. Įrašas viešas, todėl nurodyk miestą ir vietos pobūdį, bet ne adresą.')}</p><div class="acts"><a class="btn" href="${ISSUE}?title=${encodeURIComponent('A place for a station')}&body=${encodeURIComponent('City and country:\nKind of place (balcony, school, roof, garden):\nWhat I would like to know there:\nEquipment I already have:\n')}" target="_blank" rel="noopener">${T('Offer a place','Pasiūlyti vietą')}</a></div></div></div></div></section>`
 const q=$('#hsQ'),find=v=>{const n=norm(v.trim());if(n.length<2)return;const s=NET.find(s=>norm(s.lt)===n||norm(s.en)===n);if(s)return {lat:s.lat,lon:s.lon,name:cityName(s)};const c=cities.find(c=>norm(c[0])===n||norm(c[4])===n)||cities.find(c=>norm(c[4]).startsWith(n)||norm(c[0]).startsWith(n));return c&&{lat:c[2],lon:c[3],name:c[0]}}
 q.oninput=()=>{const n=norm(q.value.trim());$('#hsL').innerHTML=n.length<2?'':cities.filter(c=>norm(c[0]).startsWith(n)||norm(c[4]).startsWith(n)).slice(0,8).map(c=>`<option value="${escET(c[0])}">${escET(landName(c[1]))}</option>`).join('')}
 $('#hsF').onsubmit=async e=>{e.preventDefault();let p=find(q.value);const m=$('#hsM')
  if(!p&&q.value.trim()){m.textContent=T('Looking for this place…','Ieškome šios vietovės…');try{const j=await getJ('https://geocoding-api.open-meteo.com/v1/search?count=1&language='+LANG.now+'&name='+encodeURIComponent(q.value.trim())),r=j.results?.[0];if(r)p={lat:r.latitude,lon:r.longitude,name:clean(r.name)}}catch(x){}}
  if(!p){m.textContent=T('We could not find this place. Try the nearest larger town.','Tokios vietos nerandame. Pabandyk artimiausią didesnį miestą.');q.focus();return}
  if(atlasFits())location.hash=`atlas?at=${[(+p.lat).toFixed(2),(+p.lon).toFixed(2),encodeURIComponent(p.name)].join()}&c=${[(+p.lon).toFixed(2),(+p.lat).toFixed(2),11.3].join()}`;else{APP.mode='real';APP.view='list';location.hash='map';setTimeout(()=>goPlace({name:p.name,lat:p.lat,lon:p.lon}),300)}}
}
