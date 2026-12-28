// ETERIS · Patterns, field guide, taking part and the school lesson.

// ---------- Patterns ----------
const PT={s:null,a:'sound',b:'birds',d:7,s2:'',avg:0}
// "Louder hours often have fewer bird calls": the first half and the verb half of that sentence.
const HOURS={birds:['Hours with more bird calls','Valandomis, kai daugiau paukščių balsų,'],bats:['Hours with more bats','Valandomis, kai daugiau šikšnosparnių,'],insects:['Hours with more insects','Valandomis, kai daugiau vabzdžių,'],sound:['Louder hours','Garsesnėmis valandomis'],light:['Brighter hours','Šviesesnėmis valandomis'],rlow:['Hours with stronger low-band radio','Valandomis, kai žemo dažnio radijas stipresnis,'],rvhf:['Hours with stronger 75 to 85 MHz radio','Valandomis, kai 75–85 MHz radijas stipresnis,'],rwifi:['Hours with stronger 2.4 GHz radio','Valandomis, kai 2,4 GHz radijas stipresnis,'],pm:['Dustier hours','Dulkėtesnėmis valandomis'],temp:['Warmer hours','Šiltesnėmis valandomis'],wind:['Windier hours','Vėjuotesnėmis valandomis'],rain:['Wetter hours','Lietingesnėmis valandomis']}
const BE=k=>['sound','light','temp','wind'].includes(k)?'are':'have'
const DOI=(id,t)=>`<a href="https://doi.org/${id}" target="_blank" rel="noopener">${t}</a>`
const WHY={
 'birds|sound':[['Noise can hide quiet calls, so the microphone misses them. Birds may also move away, or call at another time.','Triukšmas gali paslėpti tylius balsus, todėl mikrofonas jų neišgirsta. Paukščiai taip pat gali pasitraukti arba balsuoti kitu metu.'],['Listen to recordings from loud and quiet hours. Count the calls a person hears and the computer missed.','Paklausyk triukšmingų ir tylių valandų įrašų. Suskaičiuok balsus, kuriuos girdi žmogus, o kompiuteris praleido.']],
 'birds|light':[['Many birds call most around sunrise. Street lamps can shift that moment.','Daug paukščių labiausiai balsuoja apie saulėtekį. Gatvių žibintai gali pakeisti šį laiką.'],['Compare a lit place with a dark one on the same mornings.','Palygink apšviestą ir tamsią vietą tais pačiais rytais.']],
 'insects|bats':[['Bats hunt flying insects, so both gather on the same warm evenings.','Šikšnosparniai medžioja skraidančius vabzdžius, todėl abu susirenka tais pačiais šiltais vakarais.'],['Compare warm and cool nights at the same hour.','Palygink šiltas ir vėsias naktis tą pačią valandą.']],
 'bats|light':[['Bats fly after dark. Lamps can keep some species away and feed others, because insects gather there.','Šikšnosparniai skraido sutemus. Lempos vienas rūšis atbaido, o kitas maitina, nes prie jų renkasi vabzdžiai.'],['Compare a lit street with a dark one on the same nights.','Palygink apšviestą ir tamsią gatvę tomis pačiomis naktimis.']],
 'bats|wind':[['Bats fly less in strong wind, and so do the insects they hunt.','Pučiant stipriam vėjui šikšnosparniai skraido mažiau, kaip ir jų medžiojami vabzdžiai.'],['Compare calm and windy nights of the same temperature.','Palygink ramias ir vėjuotas vienodos temperatūros naktis.']],
 'insects|wind':[['Small insects struggle to fly in strong wind. Wind also covers their sound.','Mažiems vabzdžiams sunku skristi stipriame vėjyje. Vėjas dar ir užgožia jų garsą.'],['Check the camera and the microphone separately. If both drop, noise is not the only reason.','Tikrink kamerą ir mikrofoną atskirai. Jei mažėja abiejų rodmenys, kaltas ne vien triukšmas.']],
 'insects|temp':[['Insects take their warmth from the air, so they are less active when it is cold.','Vabzdžiai šilumą gauna iš oro, todėl vėsoje jie ne tokie aktyvūs.'],['Compare hours with the same light but different temperature.','Palygink valandas, kai šviesa vienoda, o temperatūra skiriasi.']],
 'insects|light':[['Bees fly by day, moths and crickets by night. Lamps can also draw insects to the camera.','Bitės skraido dieną, naktiniai drugiai ir svirpliai aktyvūs naktį. Lempos dar ir pritraukia vabzdžius prie kameros.'],['Look at day and night insects apart.','Dieninius ir naktinius vabzdžius vertink atskirai.']],
 'pm|wind':[['Wind mixes the air and carries dust away. On still days it stays near the street.','Vėjas maišo orą ir išnešioja dulkes. Ramiomis dienomis jos lieka prie gatvės.'],['Check the wind direction. Wind can also bring dust in from elsewhere.','Patikrink vėjo kryptį. Vėjas gali dulkių ir atnešti.']],
 'pm|rain':[['Rain washes part of the dust out of the air.','Lietus dalį dulkių išplauna iš oro.'],['Compare the hours just before and just after the rain. Humid air can also disturb cheap dust sensors.','Palygink valandas prieš pat lietų ir iškart po jo. Drėgmė taip pat trikdo pigius dulkių jutiklius.']],
 'pm|sound':[['The same traffic can make both the noise and the dust.','Tas pats eismas gali kelti ir triukšmą, ir dulkes.'],['Add a count of vehicles, and compare with a street nearby.','Pridėk automobilių skaičių ir palygink su gretima gatve.']],
 'rwifi|sound':[['Both rise when people are awake and close by.','Abu stiprėja, kai šalia yra nemiegančių žmonių.'],['Switch the station’s own Wi-Fi off and measure again.','Išjunk pačios stoties „Wi-Fi“ ir pamatuok dar kartą.']],
 'light|rlow':[['At night the upper air stops absorbing these waves and bounces them back, so distant stations arrive.','Naktį viršutiniai oro sluoksniai nustoja sugerti šias bangas ir jas atspindi, todėl pasiekia tolimos stotys.'],['Tune a simple medium wave receiver at noon and at midnight.','Įjunk paprastą vidutinių bangų imtuvą vidurdienį ir vidurnaktį.']],
 'birds|rlow':[['Both follow the sun, in opposite ways: birds mostly call by day, and these waves travel further at night. They share a clock without touching each other. In one controlled experiment, urban radio noise in this band did stop robins from finding direction. That was about navigation, not calling.','Abu seka saulę, tik priešingai: paukščiai dažniausiai balsuoja dieną, o šios bangos toliau sklinda naktį. Juos sieja bendras laikas, vienas kito jie neveikia. Viename kontroliuojamame eksperimente miesto radijo triukšmas šioje juostoje trukdė liepsnelėms rasti kryptį. Tyrimas buvo apie orientavimąsi, ne apie balsus.'],['Read the study first: ','Pirmiausia perskaityk tyrimą: '],DOI('10.1038/nature13290','Engels et al., 2014, Nature')],
 'birds|rvhf':[['This band is where one controlled study saw night migrants lose direction. It says nothing about how often birds call.','Šioje juostoje vienas kontroliuojamas tyrimas parodė, kad naktiniai migrantai pameta kryptį. Apie balsavimo dažnumą jis nieko nesako.'],['Read the study first: ','Pirmiausia perskaityk tyrimą: '],DOI('10.1007/s00359-021-01537-8','Leberecht et al., 2022')],
 'birds|rwifi':[['People use more devices in the evening, when birds are already quiet. That is a shared clock, not an effect.','Žmonės įrenginius daugiausia naudoja vakare, kai paukščiai jau nutilę. Tai bendras paros ritmas, ne poveikis.'],['Compare weekdays with weekends. A workshop review found no established harm to wildlife above 100 MHz at everyday levels.','Palygink darbo dienas su savaitgaliais. Ekspertų apžvalga neįžvelgė nustatytos žalos gyvūnams virš 100 MHz esant įprastiems lygiams.']]
}
const whyOf=(a,b)=>WHY[a+'|'+b]||WHY[b+'|'+a]||[['They may not touch each other at all. Both can follow a third thing, such as the hour, the season or the weather.','Gali būti, kad jie vienas kito visai neveikia. Abu gali sekti trečią dalyką: valandą, metų laiką ar orus.'],['Repeat on other days and at a second place. Then change one thing and see whether the pattern survives.','Pakartok kitomis dienomis ir kitoje vietoje. Tada pakeisk vieną dalyką ir pažiūrėk, ar ryšys išlieka.']]
// Which way the first explanation points (1 rise together, -1 one rises as the other falls), and what to say when the link points the other way.
const WAY={
 'birds|sound':[-1,'Both are low at night and higher by day, so they can rise together without one causing the other.','Naktį abiejų mažiau, dieną daugiau, todėl jie gali didėti kartu, nors vienas kito neveikia.'],
 'birds|light':[1,'The dawn peak comes in half light. By noon it is far brighter, but many birds have already gone quiet.','Ryto pikas būna prieblandoje. Vidurdienį daug šviesiau, bet daug paukščių jau nutilę.'],
 'insects|bats':[1,'Many insects fly by day, while bats wait for the dark.','Daug vabzdžių skraido dieną, o šikšnosparniai laukia tamsos.'],
 'bats|light':[-1,'Insects gather at lamps, and some bats come there to hunt.','Prie lempų renkasi vabzdžiai, todėl dalis šikšnosparnių ten medžioja.'],
 'bats|wind':[-1,'Warm evenings can also be windy ones, so the weather may move both.','Šilti vakarai gali būti ir vėjuoti, todėl abu gali keisti orai.'],
 'insects|wind':[-1,'Wind is often stronger by day, when many insects are also flying. The shared hour can hide what wind does.','Dieną vėjas dažnai stipresnis, o tuo metu skraido ir daug vabzdžių. Bendras laikas gali paslėpti vėjo poveikį.'],
 'insects|temp':[1,'Some insects are most active at dusk or at night, after the warmest hours have passed.','Dalis vabzdžių aktyviausi prieblandoje arba naktį, kai šilčiausios valandos jau praėjusios.'],
 'pm|wind':[-1,'Wind can also lift dust from the ground or bring it in from elsewhere.','Vėjas gali ir pakelti dulkes nuo žemės arba atnešti jų iš kitur.'],
 'pm|rain':[-1,'Humid air can make cheap dust sensors read too high, and dust may already have been high before the rain.','Drėgname ore pigūs dulkių jutikliai gali rodyti per daug. Be to, dulkių galėjo būti daug dar prieš lietų.'],
 'pm|sound':[1,'Traffic is loudest by day, while dust often gathers in the still air of the evening and night.','Eismas garsiausias dieną, o dulkės dažnai kaupiasi ramiame vakaro ir nakties ore.'],
 'rwifi|sound':[1,'People can be indoors with their devices when the street is already quiet, for example in the evening.','Žmonės gali naudotis įrenginiais namuose, kai gatvė jau tyli, pavyzdžiui, vakare.'],
 'light|rlow':[-1,'A nearby lamp, motor or power supply can add electrical noise by day and drown out the distant stations.','Šalia veikianti lempa, variklis ar maitinimo blokas dieną gali skleisti elektrinį triukšmą ir užgožti tolimas stotis.'],
 'birds|rlow':[-1,'At dusk and dawn some birds call while these waves already travel further. That is a shared hour, not an effect.','Prieblandoje dalis paukščių balsuoja, o šios bangos jau sklinda toliau. Tai bendras laikas, ne poveikis.'],
 'birds|rwifi':[-1,'Late at night people and birds are both quiet, and by day both are active. That is a shared clock, not an effect.','Vėlai naktį tylu ir pas žmones, ir pas paukščius, o dieną aktyvūs ir vieni, ir kiti. Tai bendras paros ritmas, ne poveikis.']
}
// The explanation has to fit the link that is on the screen.
function reasonOf(a,b,r,rest,hid){
 const w=whyOf(a,b)[0],x=WAY[a+'|'+b]||WAY[b+'|'+a],m=hid?rest:r
 if(!power(m))return T('There may be nothing to explain here. A weak link can also hide behind gaps, a short period or a third thing, such as the weather.','Gali būti, kad čia nėra ką aiškinti. Silpną ryšį taip pat gali paslėpti spragos, trumpas laikotarpis arba trečias dalykas, pavyzdžiui, orai.')
 if(!x||Math.sign(m)===x[0])return T(...w)
 if(rest!=null&&power(rest)&&Math.sign(rest)===Math.sign(m))return T('This is the opposite of what one would expect, and the hour alone does not explain it. Weather, the day of the week or the season may move both.','Rezultatas priešingas, nei būtų galima tikėtis, ir vien paros laikas jo nepaaiškina. Abu gali keisti orai, savaitės diena arba metų laikas.')
 return T(x[1],x[2])+(rest!=null&&power(rest)?' '+T('Without the daily rhythm the expected link shows too. ','Atmetus paros ritmą, matyti ir laukiamas ryšys. ')+T(...w):'')
}
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length
function corr(p){if(p.length<6)return null;const mx=mean(p.map(x=>x[0])),my=mean(p.map(x=>x[1]));let n=0,a=0,b=0;for(const [x,y] of p){n+=(x-mx)*(y-my);a+=(x-mx)**2;b+=(y-my)**2}return a*b>1e-12?n/Math.sqrt(a*b):null}
function pairStat(s,a,b,from,to,shift=0){
 const pts=[]
 for(let h=from;h<=to;h++){const x=scaled(a,netVal(s,a,h-shift)),y=scaled(b,netVal(s,b,h-shift));if(x!=null&&y!=null)pts.push([x,y,Math.floor(localHour(s,h))])}
 const r=corr(pts);let rest=null
 if(to-from>=95){const by={};pts.forEach(p=>(by[p[2]]??=[]).push(p));const m=Object.fromEntries(Object.entries(by).map(([k,v])=>[k,[mean(v.map(p=>p[0])),mean(v.map(p=>p[1]))]]));rest=corr(pts.map(p=>[p[0]-m[p[2]][0],p[1]-m[p[2]][1]]))}
 return {r,rest,n:pts.length,total:to-from+1}
}
// Mean of b in the quarter of hours when a is lowest, and when it is highest.
function quarters(s,a,b,from,to){
 const p=[];for(let h=from;h<=to;h++){const x=netVal(s,a,h),y=netVal(s,b,h);if(x!=null&&y!=null)p.push([x,y])}
 const k=Math.floor(p.length/4);if(k<3)return null
 const q=[...p].sort((x,y)=>x[0]-y[0]),lo=q[k-1][0],hi=q[q.length-k][0]
 return [p.filter(x=>x[0]<=lo),p.filter(x=>x[0]>=hi)].map((g,i)=>({n:g.length,lim:i?hi:lo,b:mean(g.map(x=>x[1]))}))
}
let qOpen=false
function quarterFold(s,from,to){
 const q=quarters(s,PT.a,PT.b,from,to);if(!q)return ''
 const row=(t,x)=>`<tr><th scope="row">${t}</th><td>${fmtVal(PT.b,x.b)}</td><td>${x.n}</td></tr>`
 return `<details class="fold" id="pQ"${qOpen?' open':''} style="margin-top:56px"><summary>${T('Compare the lowest and the highest hours','Palyginti žemiausias ir aukščiausias valandas')}</summary><table class="qt"><thead><tr><th scope="col">${sigName(PT.a)}</th><th scope="col">${sigName(PT.b)}, ${T('mean','vidurkis')}</th><th scope="col">${T('Hours','Valandos')}</th></tr></thead><tbody>${row(T(`Lowest quarter, up to ${fmtVal(PT.a,q[0].lim)}`,`Žemiausias ketvirtis, iki ${fmtVal(PT.a,q[0].lim)}`),q[0])}${row(T(`Highest quarter, from ${fmtVal(PT.a,q[1].lim)}`,`Aukščiausias ketvirtis, nuo ${fmtVal(PT.a,q[1].lim)}`),q[1])}</tbody></table><p class="soft">${T('Equal values are kept together, so the two groups can differ in size. This table mixes day and night, so it can say the opposite of the sentence above, which compares the same hour on different days.','Vienodos reikšmės laikomos kartu, todėl grupės gali būti nevienodo dydžio. Lentelėje susimaišo diena ir naktis, todėl ji gali rodyti priešingai nei sakinys viršuje: ten ta pati valanda lyginama skirtingomis dienomis.')}</p></details>`
}
const power=r=>r==null?0:Math.abs(r)<.2?0:Math.abs(r)<.45?1:Math.abs(r)<.7?2:3
const powerWord=r=>[T('No clear link','Aiškaus ryšio nėra'),T('Weak link','Silpnas ryšys'),T('Clear link','Aiškus ryšys'),T('Strong link','Stiprus ryšys')][power(r)]
function sentence(a,b,r){
 if(!power(r))return T(`${sigName(a)} and ${sigName(b).toLowerCase()} show no clear link here`,`Aiškaus ryšio tarp šių signalų čia nėra`)
 const d=r>0?'up':'down'
 return T(`${HOURS[a][0]} ${BE(b)==='are'?`are ${power(r)===1?'sometimes':'often'}`:`${power(r)===1?'sometimes':'often'} have`} ${SIG[b][d][0]}`,`${HOURS[a][1]} ${power(r)===1?'kartais':'dažnai'} būna ${SIG[b][d][1]}`)
}
const opt=(v,t,c)=>`<option value="${v}"${v===c?' selected':''}>${t}</option>`
const sigOpts=c=>GROUPS.map(g=>`<optgroup label="${T(g.en,g.lt)}">${g.signals.map(k=>opt(k,sigName(k),k===c?k:'')).join('')}</optgroup>`).join('')
const cityOpts=c=>[...NET].sort((x,y)=>cityName(x).localeCompare(cityName(y),LANG.now)).map(s=>opt(s.id,cityName(s),c)).join('')
const spans=()=>[[1,T('the last day','paskutinę parą')],[7,T('the last week','paskutinę savaitę')],[30,T('the last month','paskutinį mėnesį')],[365,T('the last year','paskutinius metus')]]
function patternsView(p){
 if(p.s&&netBy(p.s))APP.s=p.s
 PT.s=curStation().id
 if(SIGS.includes(p.a))PT.a=p.a;if(SIGS.includes(p.b))PT.b=p.b;if([1,7,30,365].includes(+p.d))PT.d=+p.d
 PT.s2=p.s2!=null?(netBy(p.s2)||p.s2==='before'?p.s2:''):PT.s2
 if(PT.a===PT.b)PT.b=PT.a==='birds'?'sound':'birds'
 main.innerHTML=`<section class="wrap pageHead askH"><h1 class="sr">${T('Find a pattern','Rask ryšį')}</h1><p class="soft">${T('Change any underlined word.','Pakeisk bet kurį pabrauktą žodį.')}</p>
 <p class="ask" id="ask"></p></section>
 <section class="wrap ans" id="pAns" aria-live="polite"></section>
 <section class="wrap fig" id="pFig"></section>
 <section class="wrap band tight" id="pSay"></section>
 <section class="mist"><div class="wrap band"><div class="two l"><div class="stack"><h2>${T('Also moves together here','Čia kartu juda ir')}</h2><p class="soft">${T('Strongest first, with day and night taken out.','Stipriausi viršuje, atmetus dieną ir naktį.')}</p></div><div id="pPairs"></div></div></div></section>
 <section class="wrap band"><div class="two l"><h2>${T('What a pattern can tell you','Ką gali pasakyti ryšys')}</h2><div>${[
 [T('What is it good for?','Kam to reikia?'),T('A pattern is a good question, not an answer. If it repeats in other cities, change one thing, such as traffic on one street, and measure again. That is how a city, a school or a researcher can learn what really matters.','Ryšys yra geras klausimas, ne atsakymas. Jei jis kartojasi kituose miestuose, pakeisk vieną dalyką, pavyzdžiui, eismą vienoje gatvėje, ir pamatuok vėl. Taip miestas, mokykla ar tyrėjas sužino, kas iš tikrųjų svarbu.')],
 [T('Why does moving together not mean cause?','Kodėl kitimas kartu nėra priežastis?'),T('Two signals can rise together because both follow the sun, the rush hour or the season. To test a cause, change one thing, leave a similar place unchanged, and measure both before and after.','Du signalai gali kilti kartu, nes abu seka saulę, piko valandą ar metų laiką. Norint patikrinti priežastį, reikia pakeisti vieną dalyką, panašią vietą palikti nepakeistą ir abi matuoti prieš ir po.')+` <a href="#trial">${T('Try a before and after example','Išbandyk pavyzdį „prieš ir po“')}</a>.`],
 [T('What does “after the daily rhythm” mean?','Ką reiškia „atmetus paros ritmą“?'),T('Almost everything in a city follows day and night. For every hour we subtract what is usual for that hour, and compare what is left. The number shown is Pearson’s r, from −1 to +1. It needs at least four days.','Beveik viskas mieste seka dieną ir naktį. Iš kiekvienos valandos atimame tai, kas tai valandai įprasta, ir lyginame likutį. Rodomas skaičius yra Pirsono r, nuo −1 iki +1. Jam reikia bent keturių dienų.')],
 [T('Can I see migration here?','Ar čia matyti migracija?'),T('No. A call shows that something was near the microphone. One bird can call many times, and silence does not prove that nobody is there. Migration needs separate evidence of movement, such as weather radar.','Ne. Balsas rodo tik tai, kad kažkas buvo prie mikrofono. Vienas paukštis gali balsuoti daug kartų, o tyla neįrodo, kad nieko nėra. Migracijai reikia atskirų judėjimo įrodymų, pavyzdžiui, orų radaro.')+` <a href="#research">${T('Radar summary in Data','Radaro santrauka skiltyje „Duomenys“')}</a>.`],
 [T('What is simulated here?','Kas čia simuliuota?'),T('Every value on this page. The links were built into the simulation from general knowledge, so finding one shows how the tool works, not how nature works. With real stations the same page would show real links.','Visos šio puslapio reikšmės. Ryšiai į simuliaciją įdėti remiantis bendromis žiniomis, todėl radus ryšį matyti, kaip veikia įrankis, o ne kaip veikia gamta. Su tikromis stotimis tas pats puslapis rodytų tikrus ryšius.')]
 ].map(([a,b])=>`<details class="fold"><summary>${a}</summary><p>${b}</p></details>`).join('')}</div></div></section>`
 drawAsk();drawPattern()
}
function drawAsk(){
 const A=`<select id="pa" class="g-${SIG[PT.a].g}" aria-label="${T('First signal','Pirmas signalas')}">${sigOpts(PT.a)}</select>`,B=`<select id="pb" class="g-${SIG[PT.b].g}" aria-label="${T('Second signal','Antras signalas')}">${sigOpts(PT.b)}</select>`
 const S=`<select id="ps" aria-label="${T('Place','Vieta')}">${cityOpts(PT.s)}</select>`,D=`<select id="pd" aria-label="${T('Period','Laikotarpis')}">${spans().map(([v,t])=>opt(v,t,PT.d)).join('')}</select>`
 $('#ask').innerHTML=T(`In ${S} over <span class="nw">${D},</span> how does ${A} go with <span class="nw">${B}?</span>`,`Kaip susiję ${A} ir <span class="nw">${B}?</span> Vieta: <span class="nw">${S},</span> per <span class="nw">${D}.</span>`)
 const fit=()=>document.querySelectorAll('.ask select').forEach(x=>{const m=document.createElement('span');m.style.cssText='position:absolute;visibility:hidden;white-space:nowrap;font:inherit;font-weight:500;letter-spacing:inherit';m.textContent=x.selectedOptions[0].textContent;x.parentNode.append(m);x.style.width=`calc(${Math.ceil(m.getBoundingClientRect().width)}px + 1.2em)`;m.remove()})
 fit();document.fonts?.ready.then(fit)
 const ch=()=>{const oa=PT.a,ob=PT.b;PT.a=$('#pa').value;PT.b=$('#pb').value;if(PT.a===PT.b){if(PT.a!==oa)PT.b=oa;else PT.a=ob}PT.s=APP.s=$('#ps').value;PT.d=+$('#pd').value;if(PT.s2===PT.s)PT.s2=''
  const id=document.activeElement?.id;drawAsk();drawPattern();if(id)document.getElementById(id)?.focus()}
 $('#ask').querySelectorAll('select').forEach(x=>x.onchange=ch)
}
function bins(s,k,from,to,shift){
 const step=PT.d<=7?1:PT.d===30?6:168,out=[]
 if(PT.avg&&PT.d>1){const by=Array.from({length:24},()=>[]);for(let h=from;h<=to;h+=PT.d===365?5:1){const v=netVal(s,k,h-shift);if(v!=null)by[Math.floor(localHour(s,h))].push(v)}return by.map((a,i)=>({v:a.length?mean(a):null,t:pad2(i)+':00'}))}
 for(let h=from;h<=to;h+=step){const a=[];for(let j=0;j<step&&h+j<=to;j+=step>24?3:1){const v=netVal(s,k,h+j-shift);if(v!=null)a.push(v)}const d=localDate(s,h-shift);out.push({v:a.length?mean(a):null,t:step>1?d.toLocaleDateString(LANG.now==='lt'?'lt-LT':'en-GB',{day:'numeric',month:'short',timeZone:'UTC'})+(step===6?' '+pad2(d.getUTCHours())+':00':''):d.toLocaleDateString(LANG.now==='lt'?'lt-LT':'en-GB',{weekday:'short',timeZone:'UTC'})+' '+pad2(d.getUTCHours())+':'+pad2(d.getUTCMinutes())})}
 return out
}
let ptAt=null
function drawPattern(){
 const s=netBy(PT.s),to=hourNow(),from=to-PT.d*24+1,two=PT.s2?(PT.s2==='before'?{s,shift:PT.d*24,name:T('Before that','Prieš tai')}:{s:netBy(PT.s2),shift:0,name:cityName(netBy(PT.s2))}):null
 keepUrl('patterns',{s:PT.s,a:PT.a,b:PT.b,d:PT.d,s2:PT.s2||null})
 const places=[{s,shift:0,name:cityName(s)},...(two?[two]:[])]
 const sets=places.map(p=>[PT.a,PT.b].map(k=>({k,p,b:bins(p.s,k,from,to,p.shift)})))
 const n=sets[0][0].b.length;let at=Math.min(ptAt??Math.floor(n*.7),n-1)
 $('#pFig').innerHTML=`${sets.map((q,pi)=>`${two?`<h3 style="margin:${pi?'56px':'0'} 0 20px">${places[pi].name}</h3>`:''}<div class="wv" data-p="${pi}" style="--n:${n}"><div class="plot"><div class="cur"></div></div>${q.map((x,j)=>`<div class="r"><span class="n">${sigName(x.k)}</span><span class="sp">${stripe(x.k,x.b.map(y=>y.v))}</span><output data-o="${pi}${j}"></output></div>`).join('')}${pi===sets.length-1?`<div class="r x"><span class="n"></span><div class="ax"><input class="rng" id="pT" type="range" min="0" max="${n-1}" value="${at}" aria-label="${T('Moment','Momentas')}"><div aria-hidden="true"><span>${q[0].b[0].t}</span><span>${q[0].b[n-1].t}</span></div></div><output id="pC"></output></div>`:''}</div>`).join('')}<div class="figCtl"><div class="seg" role="group" aria-label="${T('Chart','Grafikas')}"><button type="button" data-avg="0" aria-pressed="${!PT.avg||PT.d===1}">${T('Hour by hour','Iš eilės')}</button><button type="button" data-avg="1" aria-pressed="${!!PT.avg&&PT.d>1}" ${PT.d===1?'disabled':''}>${T('Usual day','Įprasta para')}</button></div>
 <label class="cmpL${PT.s2?'':' none'}" for="p2"><span>${T('Compare with','Palyginti su')}</span><select id="p2">${opt('',PT.s2?T('nothing','niekuo'):T('Compare with…','Palyginti su…'),PT.s2)}${opt('before',T('the period before','ankstesniu laikotarpiu'),PT.s2)}${cityOpts(PT.s2)}</select></label></div>`
 const set=i=>{at=ptAt=clamp(i,0,n-1);$('#pT').value=at;$('#pT').setAttribute('aria-valuetext',sets[0][0].b[at].t);$('#pC').textContent=sets[0][0].b[at].t
  document.querySelectorAll('#pFig .wv').forEach(w=>w.style.setProperty('--at',(at+.5)/n*100+'%'))
  sets.forEach((q,pi)=>q.forEach((x,j)=>{const o=document.querySelector(`[data-o="${pi}${j}"]`),v=x.b[at].v;o.textContent=fmtVal(x.k,v);o.className=v==null?'gapT':''}))}
 $('#pT').oninput=e=>set(+e.target.value)
 document.querySelectorAll('#pFig .stripe').forEach(x=>{x.style.cursor='pointer';x.onclick=e=>{const b=x.getBoundingClientRect();set(Math.floor((e.clientX-b.left)/b.width*n))}})
 document.querySelectorAll('[data-avg]').forEach(b=>b.onclick=()=>{PT.avg=+b.dataset.avg;ptAt=null;drawPattern()})
 $('#p2').onchange=e=>{PT.s2=e.target.value===PT.s?'':e.target.value;drawPattern();$('#p2').focus()}
 set(at)
 const st=pairStat(s,PT.a,PT.b,from,to),hid=st.rest!=null&&power(st.rest)>power(st.r)&&!power(st.r),st2=two&&pairStat(two.s,PT.a,PT.b,from,to,two.shift),w=whyOf(PT.a,PT.b),num=r=>r==null?'':'r\u00a0=\u00a0'+T(r.toFixed(2),r.toFixed(2).replace('.',',')).replace('-','−')
 const rhythm=hid?T(`At first sight nothing shows, because day and night cover it. Take away the daily rhythm and a link appears (${num(st.rest)}).`,`Iš pirmo žvilgsnio nieko nematyti, nes ryšį užgožia diena ir naktis. Atmetus paros ritmą, jis išryškėja (${num(st.rest)}).`):st.rest==null?T('Choose a week or longer to see whether more than day and night is behind it.','Pasirink savaitę ar ilgesnį laikotarpį ir pamatysi, ar už to slypi daugiau nei diena ir naktis.'):!power(st.r)&&!power(st.rest)?T('Taking away the daily rhythm does not reveal one either.','Atmetus paros ritmą, jo taip pat nematyti.'):!power(st.rest)?T('Take away the daily rhythm and it is gone. Both simply follow day and night.','Atmetus paros ritmą, ryšys dingsta. Abu tiesiog seka dieną ir naktį.'):power(st.r)&&Math.sign(st.r)!==Math.sign(st.rest)?T(`Compare the same hour on different days and the link turns around (${num(st.rest)}). So the sentence above mostly shows day and night.`,`Lyginant tą pačią valandą skirtingomis dienomis, ryšys apsiverčia (${num(st.rest)}). Vadinasi, sakinys viršuje daugiausia rodo dieną ir naktį.`):T('Something stays even after the daily rhythm is taken away: ','Ryšys išlieka net atmetus paros ritmą: ')+powerWord(st.rest).toLowerCase()+` (${num(st.rest)}).`
 const dots=n=>`<span class="pw" aria-hidden="true">${[1,2,3].map(i=>`<i${i<=n?' class="f"':''}></i>`).join('')}</span>`,pw=power(hid?st.rest:st.r)
 $('#pAns').innerHTML=`<h2>${sentence(PT.a,PT.b,hid?st.rest:st.r)}</h2><p class="pwL">${dots(pw)}<b>${hid?T('Hidden link','Paslėptas ryšys'):powerWord(st.r)}</b>${demoTag(1)}</p><p class="soft">${rhythm}</p>${st2?`<p class="soft">${two.name}: ${powerWord(st2.r).toLowerCase()} (${num(st2.r)}).</p>`:''}`
 $('#pSay').innerHTML=`<div class="two"><div class="stack s"><h3>${T('What could explain it','Kas galėtų tai paaiškinti')}</h3><p class="soft">${reasonOf(PT.a,PT.b,st.r,st.rest,hid)}</p></div><div class="stack s"><h3>${T('How to check','Kaip patikrinti')}</h3><p class="soft">${T(...w[1])}${w[2]||''}</p></div></div>
 ${quarterFold(s,from,to)}
 <p class="soft" style="margin-top:20px">${st.r==null?'':T(`Raw link ${num(st.r)}. `,`Neapdorotas ryšys ${num(st.r)}. `)}${T(`${st.n} of ${st.total} hours have both readings. Gaps are left out.`,`Abu rodmenys yra ${st.n} iš ${st.total} valandų. Spragos praleidžiamos.`)}</p>
 <div class="acts" style="margin-top:28px"><a class="btn" href="#map?s=${PT.s}&s2=${PT.s2&&PT.s2!=='before'?PT.s2:''}&sig=${PT.a}">${T('See it on the map','Pamatyti žemėlapyje')}</a><button type="button" class="ghost" id="pCsv">${T('Download CSV','Atsisiųsti CSV')}</button><button type="button" class="ghost" id="pL">${T('Copy link','Kopijuoti nuorodą')}</button><a class="txt" href="#network">${T('Test it where you live','Patikrink ten, kur gyveni')} ${goI()}</a><span role="status" id="pM"></span></div>`
 $('#pQ')?.addEventListener('toggle',e=>{qOpen=e.target.open})
 $('#pCsv').onclick=()=>{csvDown(s,[PT.a,PT.b],from,to,`eteris-demonstration-${PT.s}-${PT.a}-${PT.b}.csv`);$('#pM').textContent=T('Saved.','Išsaugota.')}
 $('#pL').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);$('#pM').textContent=T('Link copied.','Nuoroda nukopijuota.')}catch(e){$('#pM').textContent=location.href}}
 const pf=to-24*21+1,all=[]
 SIGS.forEach((a,i)=>SIGS.slice(i+1).forEach(b=>{const q=pairStat(s,a,b,pf,to);if(power(q.rest))all.push({a,b,...q})}))
 all.sort((x,y)=>Math.abs(y.rest)-Math.abs(x.rest))
 $('#pPairs').innerHTML=all.length?`<ul class="pairs">${all.slice(0,6).map(x=>`<li><button type="button" data-pr="${x.a}|${x.b}"><span>${sentence(x.a,x.b,x.rest)}</span><span class="str" role="img" aria-label="${powerWord(x.rest)}"><i style="width:${Math.round(Math.abs(x.rest)*100)}%"></i></span>${goI()}</button></li>`).join('')}</ul><p class="soft" style="margin-top:18px">${T('From the last three weeks. A longer bar means a stronger link.','Iš paskutinių trijų savaičių. Ilgesnė juosta reiškia stipresnį ryšį.')}</p>`:`<p class="soft">${T('Nothing stands out here in the last three weeks.','Per paskutines tris savaites niekas neišsiskiria.')}</p>`
 document.querySelectorAll('[data-pr]').forEach(b=>b.onclick=()=>{[PT.a,PT.b]=b.dataset.pr.split('|');if(PT.d===1)PT.d=7;ptAt=null;drawAsk();drawPattern();scrollTo({top:0,behavior:'smooth'});$('#pa').focus({preventScroll:true})})
}

// ---------- Field guide ----------
let mixer=null
function stopMix(){if(mixer){try{mixer.a.pause();mixer.c.close()}catch(e){}mixer=null}}
const LIB={g:'all',where:'',all:false}
function learnView(p){
 if(p.g)LIB.g=p.g;if(p.where!=null)LIB.where=p.where
 const s=curStation(),h=hourNow()
 main.innerHTML=`<section class="wrap pageHead"><h1 class="page">${T('Field guide to the air','Oro pažintuvas')}</h1><p class="lead">${T('What surrounds you, most of it unseen.','Kas tave supa, nors dažniausiai to nematai.')}</p></section>
 <div class="wrap book"><nav class="toc" aria-label="${T('Chapters','Skyriai')}">${[['ch-life',T('Life','Gyvybė')],['ch-waves',T('Waves','Bangos')],['ch-air',T('Particles','Dalelės')],['ch-lib',T('Species','Rūšys')],['ch-real',T('Real recordings','Tikri įrašai')]].map(([i,t])=>`<a href="#learn" data-to="${i}">${t}</a>`).join('')}</nav><div>
 <article class="ch" id="ch-life"><h2>${T('Life: a city wakes up in order','Gyvybė: miestas bunda iš eilės')}</h2><div class="body"><p>${T('Just before sunrise birds begin to call, almost all at once. The air is calm, the street is quiet, and a voice carries far.','Prieš pat saulėtekį paukščiai pradeda balsuoti beveik visi kartu. Oras ramus, gatvė tyli, todėl balsas sklinda toli.')}</p><p>${T('Insects follow warmth: bees in sunshine, crickets and moths after dusk. Then come the bats that hunt them, with calls too high for us to hear.','Vabzdžiai seka šilumą: bitės skraido saulėje, svirpliai ir naktiniai drugiai pasirodo sutemus. Paskui pakyla juos medžiojantys šikšnosparniai, kurių balsai mums per aukšti.')}</p></div>
 <figure class="figure"><div id="fLife" style="--sh:64px"></div><figcaption>${T(`One day in ${cityName(s)}. Shaded is night. Demonstration data.`,`Viena para, vieta: ${cityName(s)}. Pilkas fonas yra naktis. Demonstraciniai duomenys.`)}</figcaption></figure></article>

 <article class="ch" id="ch-waves"><h2>${T('Waves: hear a bird disappear','Bangos: išgirsk, kaip dingsta paukštis')}</h2><div class="body"><p>${T('A quiet sound and a loud one reach the ear together, and the loud one wins. The bird keeps singing. We stop hearing it.','Tylus ir garsus garsas ausį pasiekia kartu, ir garsesnis laimi. Paukštis gieda toliau. Mes nustojame jį girdėti.')}</p></div>
 <figure class="figure"><div class="acts"><button type="button" class="btn" id="mixB" aria-pressed="false">${T('Play the blackbird','Paleisti strazdą')}</button></div><label class="f" for="mixR">${T('Traffic','Eismas')}<input class="rng" id="mixR" type="range" min="0" max="100" value="0"></label><p class="h3" id="mixS" role="status">${T('A quiet street. Every note is clear.','Tyli gatvė. Girdėti kiekvieną garsą.')}</p><figcaption>${T('Reference recording of a common blackbird by Dan Stowell, CC BY-SA 3.0. The traffic is a sound made by your browser.','Etaloninis juodojo strazdo įrašas, autorius Dan Stowell, CC BY-SA 3.0. Eismo garsą sukuria naršyklė.')} <a href="wildlife/CREDITS.txt">${T('Credits','Autorystė')}</a></figcaption></figure>
 <div class="body"><p>${T('Light and radio are one kind of wave. Light swings far faster, radio far slower. Our eyes catch only a thin slice between them and the rest goes unnoticed.','Šviesa ir radijas yra tos pačios rūšies bangos. Šviesa svyruoja kur kas greičiau, radijas kur kas lėčiau. Akys pagauna tik siaurą ruožą, visa kita lieka nepastebėta.')}</p><p>${T('ETERIS would watch three radio bands. In the first two, controlled experiments found that radio noise can confuse the magnetic compass of migrating birds. The third, 2.4 GHz, shows human activity. A review found no established harm to wildlife from it at everyday levels.','ETERIS stebėtų tris radijo juostas. Pirmose dviejose kontroliuojami eksperimentai parodė, kad radijo triukšmas gali sutrikdyti migruojančių paukščių magnetinį kompasą. Trečioji, 2,4 GHz, rodo žmonių veiklą. Ekspertų apžvalgoje nustatytos jos žalos gyvūnams esant įprastiems lygiams nerasta.')} <a href="https://github.com/mariusasmantavicius-commits/eteris-web/blob/main/ETERIS-scientific-evidence.md">${T('Read the evidence','Skaityti įrodymus')}</a>.</p></div>
 <figure class="figure"><div id="fRadio" style="--sh:52px"></div><figcaption>${T('Low-band radio travels further at night. 2.4 GHz follows people. Demonstration data.','Žemo dažnio radijas naktį sklinda toliau. 2,4 GHz seka žmones. Demonstraciniai duomenys.')}</figcaption></figure></article>

 <article class="ch" id="ch-air"><h2>${T('Particles: smaller than you think','Dalelės: mažesnės, nei manai')}</h2><div class="body"><p>${T('PM2.5 is every particle up to 2.5 thousandths of a millimetre across. A human hair is roughly thirty times wider. Such particles float for hours and go with the wind.','PM2.5 yra visos dalelės iki 2,5 tūkstantosios milimetro. Žmogaus plaukas maždaug trisdešimt kartų platesnis. Tokios dalelės sklando valandų valandas ir keliauja su vėju.')}</p></div>
 <figure class="figure"><div class="hair"><div><i style="width:min(100%,450px)"></i><span>${T('A human hair','Žmogaus plaukas')}</span></div><div><i class="d" style="width:15px"></i><span>PM2.5</span></div></div><figcaption>${T('Widths drawn to the same scale. Hair varies from person to person.','Pločiai nubraižyti tuo pačiu masteliu. Plaukų storis įvairiems žmonėms skiriasi.')}</figcaption></figure>
 <div class="acts"><a class="txt" href="#patterns?s=${s.id}&a=wind&b=pm&d=30">${T('See what wind does to dust','Pažiūrėk, ką vėjas daro dulkėms')} ${goI()}</a></div></article>

 <article class="ch" id="ch-lib"><h2>${T('Species','Rūšys')}</h2><div class="libTools"><div class="seg" role="group" aria-label="${T('Group','Grupė')}">${[['all',T('All','Visos')],['b',T('Birds','Paukščiai')],['i',T('Insects','Vabzdžiai')]].map(([v,t])=>`<button type="button" data-g="${v}">${t}</button>`).join('')}</div><label class="f">${T('Found near','Sutinkamos šalia')}<select id="lw" style="min-width:220px">${opt('',T('Anywhere','Bet kur'),LIB.where)}${cityOpts(LIB.where)}</select></label></div><ul class="lib" id="lib"></ul><div class="acts"><button type="button" class="ghost" id="libAll"></button></div></article>

 <article class="ch" id="ch-real"><h2>${T('Hear a real recording from today','Išgirsk tikrą šios dienos įrašą')}</h2><div class="body"><p>${T('From real public BirdWeather stations. A computer guessed the name. Do you agree?','Iš tikrų viešų „BirdWeather“ stočių. Pavadinimą atspėjo kompiuteris. Ar sutinki?')}</p></div><div id="airNow" class="figure"></div>
 <div class="acts"><a class="ghost" href="#radio">${T('Browse real stations','Naršyti tikras stotis')}</a><a class="txt" href="#lesson">${T('Use this in a lesson','Panaudok pamokoje')} ${goI()}</a><a class="txt" href="#live">${T('Play your own stream','Paleisk savo srautą')}</a></div></article></div></div>`
 waves($('#fLife'),{s,sigs:['birds','bats','insects'],to:h})
 waves($('#fRadio'),{s,sigs:['rlow','rvhf','rwifi'],to:h})
 main.querySelectorAll('[data-to]').forEach(a=>a.onclick=e=>{e.preventDefault();const el=document.getElementById(a.dataset.to);el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});el.tabIndex=-1;el.focus({preventScroll:true})})
 main.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{LIB.g=b.dataset.g;drawLib()})
 $('#libAll').onclick=()=>{LIB.all=true;drawLib();$('#lib').children[8]?.querySelector('a').focus()}
 $('#lw').onchange=e=>{LIB.where=e.target.value;drawLib()}
 drawLib();mixSetup();airNow($('#airNow'))
 if(p.to)document.getElementById(p.to)?.scrollIntoView()
}
function drawLib(){
 main.querySelectorAll('[data-g]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.g===LIB.g)))
 const w=netBy(LIB.where),ids=Object.keys(SP).filter(i=>(LIB.g==='all'||(LIB.g==='b')===!!SP[i].b)&&(!w||w.sp.includes(i))).sort((a,b)=>(SP[b].rec!=null)-(SP[a].rec!=null)||spName(a).localeCompare(spName(b),LANG.now)),few=!LIB.all&&ids.length>10
 $('#lib').innerHTML=(few?ids.slice(0,8):ids).map(i=>`<li><a href="#species?id=${i}"><span class="h3" style="display:block">${spName(i)}</span><em class="lat">${spSub(i)}</em></a>${SP[i].rec!=null?playBtn(SP[i].rec):''}</li>`).join('')
 const more=$('#libAll');more.hidden=!few;more.textContent=T(`Show all ${ids.length}`,`Rodyti visas ${ids.length}`)
 bindPlays($('#lib'))
}
function mixSetup(){
 const b=$('#mixB'),r=$('#mixR'),say=$('#mixS')
 const words=()=>{const v=+r.value;return v<20?T('A quiet street. Every note is clear.','Tyli gatvė. Girdėti kiekvieną garsą.'):v<50?T('Cars pass. The soft notes are going.','Važiuoja automobiliai. Tylesni garsai jau dingsta.'):v<80?T('A busy road. Only the loudest notes get through.','Judri gatvė. Prasimuša tik garsiausi garsai.'):T('The bird is still singing. Can you hear it?','Paukštis vis dar gieda. Ar jį girdi?')}
 const apply=()=>{say.textContent=words();r.setAttribute('aria-valuetext',words());if(mixer)mixer.g.gain.setTargetAtTime((r.value/100)**1.6*.9,mixer.c.currentTime,.08)}
 r.oninput=apply
 b.onclick=async()=>{
  if(mixer){stopMix();b.textContent=T('Play the blackbird','Paleisti strazdą');b.setAttribute('aria-pressed','false');return}
  stopClip()
  try{
   const c=new (window.AudioContext||window.webkitAudioContext)(),a=new Audio('wildlife/blackbird.mp3');a.loop=true
   const bird=c.createGain();bird.gain.value=.55;c.createMediaElementSource(a).connect(bird).connect(c.destination)
   const buf=c.createBuffer(1,c.sampleRate*6,c.sampleRate),d=buf.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=(l+.03*(Math.random()*2-1))/1.03;d[i]=l*6+(Math.random()*2-1)*.06}
   const n=c.createBufferSource(),g=c.createGain();n.buffer=buf;n.loop=true;g.gain.value=0;n.connect(g).connect(c.destination);n.start()
   mixer={c,a,g};await c.resume();await a.play();b.textContent=T('Stop','Sustabdyti');b.setAttribute('aria-pressed','true');apply()
  }catch(e){stopMix();say.textContent=T('Sound could not start in this browser.','Šioje naršyklėje garso paleisti nepavyko.')}
 }
}
function speciesView(p){
 const id=SP[p.id]?p.id:'blackbird',x=SP[id],rec=x.rec!=null?RECS[x.rec]:null,at=NET.filter(s=>s.sp.includes(id)),old=x.old&&speciesInfo[x.old]
 main.innerHTML=`<div class="wrap" style="padding-top:20px"><a class="back" href="#learn?to=ch-lib">${ico('back')} ${T('All species','Visos rūšys')}</a></div>
 <section class="wrap band" style="padding-top:20px"><div class="spg"><div class="stack" style="gap:32px"><div><h1 class="page">${spName(id)}</h1><p class="lead lat" style="margin-top:14px">${x.la}</p>${LANG.now==='lt'&&!x.lt?`<p class="soft">${T('','Angliškai')}: ${x.en}</p>`:''}</div>
 <dl class="facts" style="width:100%"><div><dt>${T('Looks','Išvaizda')}</dt><dd>${T(...x.look)}</dd></div><div><dt>${T('Sound','Garsas')}</dt><dd>${T(...x.sound)}</dd></div><div><dt>${T('Where','Kur gyvena')}</dt><dd>${T(...x.where)}</dd></div></dl>
 <div class="stack s"><h2 class="h3">${T('Demonstration stations that report it','Demonstracinės stotys, kurios ją fiksuoja')}</h2><div class="acts" style="gap:4px 22px">${at.map(s=>`<a class="txt" href="#map?s=${s.id}&sig=${x.b?'birds':'insects'}">${cityName(s)}</a>`).join('')}</div></div></div>
 <div class="stack" style="gap:36px;justify-items:stretch"><div id="spPh"></div>${rec?`<div class="stack s" style="justify-items:stretch"><h2 class="h3">${T('Listen and watch the sound','Klausyk ir matyk garsą')}</h2><button type="button" class="spec" id="spX" aria-label="${T('Spectrogram. Tap to hear that moment.','Spektrograma. Paliesk ir išgirsk tą vietą.')}"><img src="wildlife/${rec[0]}.png" alt=""><i></i></button><div class="acts"><button type="button" class="btn" id="spP">${T('Listen','Klausyti')}</button><div class="seg" role="group" aria-label="${T('Speed','Greitis')}">${[.5,1,1.5].map(v=>`<button type="button" data-sp="${v}" aria-pressed="${v===1}">${String(v).replace('.',T('.',','))}×</button>`).join('')}</div><label class="acts" style="gap:10px;min-height:44px"><input type="checkbox" id="spL" style="width:22px;height:22px"> ${T('Repeat','Kartoti')}</label></div><p class="soft">${T('Time runs left to right, high notes are at the top. A reference recording, made elsewhere:','Laikas eina iš kairės į dešinę, aukšti garsai viršuje. Etaloninis įrašas, padarytas kitur:')} ${rec[1]}. <a href="https://commons.wikimedia.org/wiki/File:${rec[3]}">${rec[2]}</a>, ${rec[4]?`<a href="https://creativecommons.org/licenses/by-sa/${rec[4]}/">CC BY-SA ${rec[4]}</a>`:T('public domain','viešoji sritis')}.</p><audio id="spA" preload="metadata" src="wildlife/${rec[0]}.mp3"></audio></div>`:`<p class="soft">${T('No cleared recording yet. Real stations may have one:','Leidžiamo naudoti įrašo dar neturime. Galbūt jį turi tikros stotys:')} <a href="#radio">${T('browse real recordings','naršyti tikrus įrašus')}</a>.</p>`}
 ${old?`<figure class="rm">${rangeOnly(old)}<ul class="legend" style="margin-top:14px">${['native','breed','winter','intro'].filter(g=>old[g]?.length).map(g=>`<li><i class="${rmLegend[g][1]}"></i>${T(rmLegend[g][0],{native:'Visus metus',breed:'Peri',winter:'Žiemoja',intro:'Įvežta'}[g])}</li>`).join('')}</ul><figcaption class="soft" style="margin-top:12px">${T('Simplified by hand to whole countries. Check BirdLife, IUCN or eBird before citing.','Ranka supaprastinta iki ištisų šalių. Prieš cituodami patikrinkite „BirdLife“, IUCN arba „eBird“.')}</figcaption></figure>`:''}
 <p><a class="txt" href="https://www.gbif.org/species/search?q=${encodeURIComponent(x.la)}" target="_blank" rel="noopener">${T('Real records worldwide on GBIF','Tikri įrašai visame pasaulyje, GBIF')} ${goI()}</a></p></div></div></section>`
 if(rec){
  const a=$('#spA'),b=$('#spP'),lab=()=>{b.textContent=a.paused?T('Listen','Klausyti'):T('Stop','Sustabdyti')}
  b.onclick=()=>{a.paused?a.play().catch(()=>{b.textContent=T('Recording unavailable','Įrašas neprieinamas')}):a.pause()}
  a.onplay=a.onpause=a.onended=lab
  a.ontimeupdate=()=>$('#spX').style.setProperty('--p',(a.currentTime/(a.duration||1)*100)+'%')
  $('#spX').onclick=e=>{const r=$('#spX').getBoundingClientRect(),q=e.clientX?clamp((e.clientX-r.left)/r.width,0,1):0;a.currentTime=q*(a.duration||0);a.play().catch(()=>{})}
  main.querySelectorAll('[data-sp]').forEach(q=>q.onclick=()=>{a.playbackRate=+q.dataset.sp;main.querySelectorAll('[data-sp]').forEach(z=>z.setAttribute('aria-pressed',String(z===q)))})
  $('#spL').onchange=e=>{a.loop=e.target.checked}
 }
 const box=$('#spPh');obsSpecies(x.la).then(o=>{if(!box.isConnected)return
  const inat=o.inat&&o.inat.name===x.la&&o.inat.default_photo,u=o.bw?.imageUrl||inat?.medium_url;if(!u)return
  const cr=o.bw?.imageUrl?[obsText(o.bw.imageCredit),o.bw.imageLicense].filter(Boolean).join(', '):obsText(inat.attribution)
  box.innerHTML=`<figure><img class="ph" src="${escET(u)}" alt="${escET(spName(id))}"><figcaption class="soft" style="margin-top:10px">${T('Photo','Nuotrauka')}: ${escET(cr)}</figcaption></figure>`;box.querySelector('img').onerror=()=>box.replaceChildren()}).catch(()=>{})
}
function rangeOnly(sp){return `<svg viewBox="0 25 1000 400" role="img" aria-label="${T('Range map','Paplitimo žemėlapis')}"><g class="rmLand">${Object.entries(worldPaths).filter(([n])=>n!=='Antarctica'&&n!=='Fr. S. Antarctic Lands').map(([,d])=>`<path d="${d}"/>`).join('')}</g>${['intro','winter','breed','native'].filter(g=>sp[g]?.length).map(g=>rangeGroup(sp[g],rmLegend[g][1])).join('')}</svg>`}

// ---------- Take part ----------
const ISSUE='https://github.com/mariusasmantavicius-commits/eteris-web/issues/new'
function joinView(){
 const row=(t,p,h)=>`<li><a href="${h}"${h[0]==='#'?'':' target="_blank" rel="noopener"'}><span class="h3">${t}</span><span class="soft">${p}</span>${goI()}</a></li>`
 main.innerHTML=`<section class="wrap pageHead"><h1 class="page" style="max-width:15ch">${T('Help the world listen to its air','Padėk pasauliui išgirsti savo orą')}</h1><p class="lead">${T('Pick what fits you today. No account needed.','Pasirink, kas šiandien tinka tau. Paskyros nereikia.')}</p></section>
 <section class="wrap"><ul class="rows">
 ${row(T('I have ten minutes','Turiu dešimt minučių'),T('Check whether a computer named a bird correctly.','Patikrink, ar kompiuteris teisingai įvardijo paukštį.'),'#learn?to=ch-real')}
 ${row(T('I teach a class','Mokau klasę'),T('A 45-minute lesson, ready to print.','45 minučių pamoka, paruošta spausdinti.'),'#lesson')}
 ${row(T('I have a question about a place','Turiu klausimą apie vietą'),T('Turn it into a small study plan to share.','Paversk jį nedideliu tyrimo planu, kuriuo galėsi dalytis.'),'#network')}
 ${row(T('I can host a station','Galiu priglausti stotį'),T('A balcony or a schoolyard is enough. See first what data exists.','Užtenka balkono ar mokyklos kiemo. Pirma pažiūrėk, kokių duomenų jau yra.'),'#coverage')}
 ${row(T('I like to build things','Mėgstu konstruoti'),T('Print the case, choose sensors, see the cost.','Atsispausdink korpusą, išsirink jutiklius, pamatyk kainą.'),'#build')}
 ${row(T('I work for a city, a museum or a fund','Dirbu mieste, muziejuje ar fonde'),T('What a first pilot needs, and who does what.','Ko reikia pirmam pilotui ir kas už ką atsako.'),'#pilot')}
 </ul></section>
 <section class="wrap band"><h2 style="margin-bottom:clamp(40px,5vw,72px)">${T('How a place joins','Kaip prisijungia vieta')}</h2><ol class="steps"><li><h3>${T('See what exists','Pažiūrėk, kas jau yra')}</h3><p class="soft">${T('A public station nearby may already answer your question.','Galbūt į tavo klausimą jau atsako netoliese esanti vieša stotis.')}</p><a class="txt" href="#station">${T('Check a station','Patikrinti stotį')}</a></li><li><h3>${T('Fill only the gap','Užpildyk tik spragą')}</h3><p class="soft">${T('Borrow, reuse or build the one instrument that is missing.','Pasiskolink, panaudok iš naujo arba pasigamink tik trūkstamą prietaisą.')}</p><a class="txt" href="#build">${T('Build a station','Pasigaminti stotį')}</a></li><li><h3>${T('Share with care','Dalykis atsakingai')}</h3><p class="soft">${T('You decide what is public. Speech and private places stay out.','Tu sprendi, kas vieša. Pokalbiai ir privačios vietos neskelbiami.')}</p><a class="txt" href="#account">${T('Try the owner controls','Išbandyti savininko valdymą')}</a></li></ol></section>
 <section class="joinB"><div class="wrap band"><div class="two l"><h2>${T('Have a place, an idea or a partner in mind?','Turi vietą, idėją ar partnerį?')}</h2><div class="stack"><p class="lead">${T('Write to us on GitHub. It is public, so leave out private details.','Parašyk mums „GitHub“ svetainėje. Įrašas viešas, todėl nerašyk privačių duomenų.')}</p><div class="acts"><a class="btn" href="${ISSUE}" target="_blank" rel="noopener">${T('Write to the team','Parašyti komandai')}</a></div></div></div></div></section>
 <section class="wrap band"><div class="two l"><h2>${T('More tools','Daugiau įrankių')}</h2><ul class="rows">${[['#trial',T('Test a change','Išbandyti pokytį'),T('Compare before and after, with a place that stays the same.','Palygink prieš ir po su vieta, kuri nesikeičia.')],['#actions',T('Record a decision','Užrašyti sprendimą'),T('Note who checks the finding and when to measure again.','Pasižymėk, kas tikrina išvadą ir kada matuoti vėl.')],['#recorder',T('Connect a recorder','Prijungti įrašymo įrangą'),T('Keep a private archive with BirdNET-Go.','Kaupk privatų archyvą su „BirdNET-Go“.')],['#library',T('Example archive','Pavyzdinis archyvas'),T('See what a shared record of detections could look like.','Pažiūrėk, kaip galėtų atrodyti bendras aptikimų archyvas.')],['#tune',T('Station examples','Stočių pavyzdžiai'),T('A late station, a silent one, and when evidence is not enough.','Vėluojanti stotis, tylinti stotis ir atvejis, kai įrodymų nepakanka.')]].map(([h,t,p])=>`<li><a href="${h}" style="grid-template-columns:minmax(0,1fr) 28px"><span><span class="h3" style="display:block;margin-bottom:6px">${t}</span><span class="soft">${p}</span></span>${goI()}</a></li>`).join('')}</ul></div></section>`
}
function lessonView(){
 const steps=[[5,T('Choose a question. Is it harder to hear birds in a noisy place?','Pasirinkite klausimą. Ar triukšmingoje vietoje paukščius sunkiau išgirsti?')],[10,T('Listen to the three examples below. How do their rhythms differ? They are separate recordings, not observations from your town.','Paklausykite trijų pavyzdžių. Kuo skiriasi jų ritmas? Tai atskiri įrašai, o ne jūsų miesto stebėjimai.')],[15,T('Compare two places, five minutes in each. Note the voices you hear and the background noise. Do not count voices as separate birds.','Palyginkite dvi vietas po 5 minutes. Žymėkite girdimus balsus ir foninį triukšmą. Neskaičiuokite balsų kaip atskirų paukščių.')],[10,T('Discuss how wind, traffic or another time of day could have changed the result.','Aptarkite, kaip vėjas, eismas ar skirtingas paros laikas galėjo pakeisti rezultatą.')],[5,T('Name one thing you noticed and one thing to check again.','Įvardykite vieną pastebėjimą ir ką reikėtų patikrinti pakartotinai.')]]
 const fields=[T('Our question','Tyrimo klausimas'),T('Place A','Vieta A'),T('Place B, to compare','Palyginimo vieta B'),T('Date, time and duration','Data, laikas ir trukmė'),T('What did you hear at A and B?','Ką girdėjote A ir B?'),T('What could have changed the result?','Kas galėjo paveikti rezultatą?'),T('What will you check again?','Ką tikrinsite dar kartą?')]
 main.innerHTML=`<div class="wrap" style="padding-top:20px"><a class="back" href="#join">${ico('back')} ${T('Take part','Prisidėti')}</a></div><section class="wrap pageHead" style="padding-top:12px"><h1 class="page">${T('One lesson, two places, many voices','Viena pamoka, dvi vietos, daug balsų')}</h1><p class="lead">${T('A 45-minute class for any age that can sit still for five minutes. You need ears, paper and a clock.','45 minučių pamoka visiems, kurie gali penkias minutes pabūti tyliai. Reikia ausų, popieriaus ir laikrodžio.')}</p></section>
 <section class="wrap"><ol class="facts">${steps.map(([m,t])=>`<li style="display:grid;grid-template-columns:minmax(90px,150px) minmax(0,1fr);gap:28px;padding:22px 0;border-bottom:1px solid var(--line)"><span class="soft">${m} ${T('min','min.')}</span><span style="font-size:18px;max-width:62ch">${t}</span></li>`).join('')}</ol></section>
 <section class="wrap band"><div class="two l"><div class="stack"><h2>${T('Three examples to hear','Trys pavyzdžiai paklausyti')}</h2><p class="soft">${T('Reference recordings, made elsewhere.','Etaloniniai įrašai, padaryti kitur.')} <a href="wildlife/CREDITS.txt">${T('Credits','Autorystė')}</a></p></div><ul class="spRow">${RECS.map((r,i)=>`<li>${playBtn(i)}<a href="#species?id=${r[0]}"><b>${spName(r[0])}</b><br><em>${SP[r[0]].la}</em></a></li>`).join('')}</ul></div></section>
 <section class="mist"><div class="wrap band"><div class="two l"><div class="stack"><h2>${T('Worksheet','Darbo lapas')}</h2><p class="lead">${T('Fill it in here or print it empty. It stays on your device. Leave out personal details.','Užpildyk čia arba išspausdink tuščią. Jis lieka tavo įrenginyje. Nerašyk asmeninių duomenų.')}</p></div><form id="wsh" class="stack" style="justify-items:stretch">${fields.map(f=>`<label class="f">${f}<input type="text" maxlength="180"></label>`).join('')}<div class="acts"><button class="btn">${T('Download worksheet','Atsisiųsti darbo lapą')}</button><button type="button" class="ghost" onclick="print()">${T('Print','Spausdinti')}</button><span role="status" id="wsM"></span></div></form></div></div></section>`
 bindPlays(main)
 $('#wsh').onsubmit=e=>{e.preventDefault();save(T('ETERIS-worksheet.txt','ETERIS-pamoka.txt'),'ETERIS · '+T('45-minute lesson','45 min. pamoka')+'\n\n'+steps.map(([m,t])=>m+' min. '+t).join('\n')+'\n\n'+[...e.target.querySelectorAll('input')].map((x,i)=>fields[i]+': '+(x.value||'____________________')).join('\n\n'));$('#wsM').textContent=T('Saved.','Išsaugota.')}
}
