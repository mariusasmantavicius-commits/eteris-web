// ETERIS · Patterns, field guide, taking part and the school lesson.

// ---------- Patterns ----------
const PT={s:null,a:'sound',b:'birds',d:7,s2:'',avg:0,end:''}
const root=k=>k.replace('_r','')
// "Louder hours often have fewer bird calls": the first half and the verb half of that sentence.
const HOURS={species:['Hours with more species','Valandomis, kai daugiau rūšių,'],birds:['Hours with more bird calls','Valandomis, kai daugiau paukščių balsų,'],bats:['Hours with more bats','Valandomis, kai daugiau šikšnosparnių,'],insects:['Hours with more insects','Valandomis, kai daugiau vabzdžių,'],sound:['Louder hours','Garsesnėmis valandomis'],light:['Brighter hours','Šviesesnėmis valandomis'],rlow:['Hours with stronger low-band radio','Valandomis, kai žemo dažnio radijas stipresnis,'],rvhf:['Hours with stronger 75 to 85 MHz radio','Valandomis, kai 75–85 MHz radijas stipresnis,'],rwifi:['Hours with stronger 2.4 GHz radio','Valandomis, kai 2,4 GHz radijas stipresnis,'],pm:['Dustier hours','Dulkėtesnėmis valandomis'],temp:['Warmer hours','Šiltesnėmis valandomis'],wind:['Windier hours','Vėjuotesnėmis valandomis'],rain:['Wetter hours','Lietingesnėmis valandomis']}
const BE=k=>['sound','light','temp','wind'].includes(k)?'are':'have'
const DOI=(id,t)=>`<a href="https://doi.org/${id}" target="_blank" rel="noopener">${t}</a>`
const WHY={
 'birds|sound':[['Noise can hide quiet calls, so the microphone misses them. Birds may also move away or call at another time.','Triukšmas gali paslėpti tylius balsus, todėl mikrofonas jų neišgirsta. Paukščiai taip pat gali pasitraukti arba giedoti kitu metu.'],['Listen to recordings from loud and quiet hours. Count the calls a person hears and the computer missed.','Paklausyk triukšmingų ir tylių valandų įrašų. Suskaičiuok balsus, kuriuos girdi žmogus, o kompiuteris praleido.']],
 'birds|light':[['Many birds call most around sunrise. Street lamps can shift that moment.','Daug paukščių daugiausia gieda apie saulėtekį. Dėl gatvių žibintų jie gali pradėti kitu laiku.'],['Compare a lit place with a dark one on the same mornings.','Palygink apšviestą ir tamsią vietą tais pačiais rytais.']],
 'insects|bats':[['Bats hunt flying insects, so both gather on the same warm evenings.','Šikšnosparniai medžioja skraidančius vabzdžius, todėl abu susirenka tais pačiais šiltais vakarais.'],['Compare warm and cool nights at the same hour.','Palygink šiltas ir vėsias naktis tą pačią valandą.']],
 'bats|light':[['Bats fly after dark. Lamps can keep some species away and feed others, because insects gather there.','Šikšnosparniai skraido sutemus. Lempos vienas rūšis atbaido, o kitas maitina, nes prie jų renkasi vabzdžiai.'],['Compare a lit street with a dark one on the same nights.','Palygink apšviestą ir tamsią gatvę tomis pačiomis naktimis.']],
 'bats|wind':[['Bats fly less in strong wind, and so do the insects they hunt.','Pučiant stipriam vėjui šikšnosparniai skraido mažiau, kaip ir jų medžiojami vabzdžiai.'],['Compare calm and windy nights of the same temperature.','Palygink ramias ir vėjuotas vienodos temperatūros naktis.']],
 'insects|wind':[['Small insects struggle to fly in strong wind. Wind also covers their sound.','Pučiant stipriam vėjui mažiems vabzdžiams sunku skristi. Be to, dėl vėjo jų blogiau girdėti.'],['Check the camera and the microphone separately. If both drop, noise is not the only reason.','Tikrink kamerą ir mikrofoną atskirai. Jei abu fiksuoja mažiau, kaltas ne vien triukšmas.']],
 'insects|temp':[['Insects take their warmth from the air, so they are less active when it is cold.','Vabzdžiai šilumą gauna iš oro, todėl vėsoje jie ne tokie aktyvūs.'],['Compare hours with the same light but different temperature.','Palygink valandas, kai šviesa vienoda, o temperatūra skiriasi.']],
 'insects|light':[['Bees fly by day, moths and crickets by night. Lamps can also draw insects to the camera.','Bitės skraido dieną, naktiniai drugiai ir svirpliai aktyvūs naktį. Be to, lempos pritraukia vabzdžius prie kameros.'],['Look at day and night insects apart.','Dieninius ir naktinius vabzdžius vertink atskirai.']],
 'pm|wind':[['Wind mixes the air and carries dust away. On still days it stays near the street.','Vėjas maišo orą ir išnešioja dulkes. Ramiomis dienomis jos lieka prie gatvės.'],['Check the wind direction. Wind can also bring dust in from elsewhere.','Patikrink vėjo kryptį. Vėjas gali ir atnešti dulkių iš kitur.']],
 'pm|rain':[['Rain washes part of the dust out of the air.','Lietus dalį dulkių išplauna iš oro.'],['Compare the hours just before and just after the rain. Humid air can also disturb cheap dust sensors.','Palygink valandas prieš pat lietų ir iškart po jo. Dėl drėgmės pigūs dulkių jutikliai gali rodyti netiksliai.']],
 'pm|sound':[['The same traffic can make both the noise and the dust.','Tas pats eismas gali kelti ir triukšmą, ir dulkes.'],['Add a count of vehicles, and compare with a street nearby.','Pridėk automobilių skaičių ir palygink su gretima gatve.']],
 'rwifi|sound':[['Both rise when more people are around.','Abu stiprėja, kai aplink daugiau žmonių.'],['Switch the station’s own Wi-Fi off and measure again.','Išjunk pačios stoties „Wi-Fi“ ir pamatuok dar kartą.']],
 'light|rlow':[['At night the upper air stops absorbing these waves and bounces them back, so you can pick up distant stations.','Naktį viršutiniai oro sluoksniai šių bangų nebesugeria, o atspindi, todėl galima girdėti tolimas stotis.'],['Tune a simple medium wave receiver at noon and at midnight.','Įjunk paprastą vidutinių bangų imtuvą vidurdienį ir vidurnaktį.']],
 'birds|rlow':[['Both follow the sun, in opposite ways: birds mostly call by day, and these waves travel further at night. That does not mean one affects the other. In one controlled experiment, urban radio noise in this band stopped robins from finding direction, but the study was about navigation, not calling.','Abu priklauso nuo saulės: paukščiai dažniausiai gieda dieną, o šios bangos toliau sklinda naktį. Tai nereiškia, kad vienas veikia kitą. Viename kontroliuojamame eksperimente miesto radijo triukšmas šioje juostoje trukdė liepsnelėms rasti kryptį, bet buvo tiriamas orientavimasis, ne giedojimas.'],['Read the study first: ','Pirmiausia perskaityk tyrimą: '],DOI('10.1038/nature13290','Engels et al., 2014, Nature')],
 'birds|rvhf':[['This band is where one controlled study saw night migrants lose direction. It says nothing about how often birds call.','Šioje juostoje vienas kontroliuojamas tyrimas parodė, kad naktį migruojantys paukščiai pameta kryptį. Apie tai, kaip dažnai paukščiai gieda, jis nieko nesako.'],['Read the study first: ','Pirmiausia perskaityk tyrimą: '],DOI('10.1007/s00359-021-01537-8','Leberecht et al., 2022')],
 'birds|rwifi':[['People use more devices in the evening, when birds are already quiet. Both simply depend on the time of day.','Žmonės įrenginius daugiausia naudoja vakare, kai paukščiai jau nutilę. Abu tiesiog priklauso nuo paros laiko.'],['Compare weekdays with weekends. A workshop review found no established harm to wildlife above 100 MHz at everyday levels.','Palygink darbo dienas su savaitgaliais. Ekspertų apžvalgoje nerasta įrodytos žalos gyvūnams, kai dažnis didesnis nei 100 MHz, o signalas įprasto stiprumo.']]
}
const whyKey=k=>k==='species'?'birds':root(k)
const whyOf=(a,b)=>WHY[whyKey(a)+'|'+whyKey(b)]||WHY[whyKey(b)+'|'+whyKey(a)]||[['One may not affect the other at all. Both can depend on something else, such as the hour, the season or the weather.','Gali būti, kad vienas kito jie visai neveikia, o abu priklauso nuo ko nors kito: paros laiko, metų laiko ar orų.'],['Repeat on other days and at a second place. Then change one thing and see whether the link is still there.','Pakartok kitomis dienomis ir kitoje vietoje. Tada pakeisk vieną dalyką ir pažiūrėk, ar ryšys liko.']]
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
 'light|rlow':[-1,'A nearby lamp, motor or power supply can add electrical noise by day and drown out the distant stations.','Šalia veikianti lempa, variklis ar maitinimo blokas dieną gali skleisti elektrinį triukšmą, dėl kurio tolimų stočių nebegirdėti.'],
 'birds|rlow':[-1,'At dusk and dawn some birds call while these waves already travel further. Only the hour is shared.','Prieblandoje dalis paukščių gieda, o šios bangos jau sklinda toliau. Sutampa tik laikas.'],
 'birds|rwifi':[-1,'Late at night people and birds are both quiet, and by day both are active.','Vėlai naktį nutyla ir žmonės, ir paukščiai, o dieną aktyvūs ir vieni, ir kiti.']
}
// The explanation has to fit the link that is on the screen.
function reasonOf(a,b,r,rest,hid){
 const w=whyOf(a,b)[0],x=WAY[whyKey(a)+'|'+whyKey(b)]||WAY[whyKey(b)+'|'+whyKey(a)],m=hid?rest:r
 if(!power(m))return T('There may be no link here. Missing data, a short period or the weather can also hide a weak one.','Gali būti, kad ryšio čia nėra. Silpną ryšį taip pat gali slėpti trūkstami duomenys, per trumpas laikotarpis ar orai.')
 if(!x||Math.sign(m)===x[0])return T(...w)
 if(rest!=null&&power(rest)&&Math.sign(rest)===Math.sign(m))return T('This is the opposite of what one would expect, and the hour alone does not explain it. Weather, the day of the week or the season may move both.','Rezultatas priešingas, nei galima tikėtis, ir vien paros laiku jo nepaaiškinsi. Įtakos gali turėti orai, savaitės diena arba metų laikas.')
 return T(x[1],x[2])+(rest!=null&&power(rest)?' '+T('With day and night set aside, the expected link shows too. ','Atmetus dienos ir nakties skirtumus, matyti ir tas ryšys, kurio galima tikėtis. ')+T(...w):'')
}
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length
// ---------- the arithmetic ----------
// Correlations use the values as they are in the CSV. Light is the one exception: it spans five orders of magnitude,
// so its base-10 logarithm is used, and the CSV holds that column too. Drawing scales are never used here.
const calc=(k,v)=>v==null?null:SIG[k].log?Math.log10(1+Math.max(0,v)):v
const rOf=q=>{const d=(q.xx-q.x*q.x/q.n)*(q.yy-q.y*q.y/q.n);return q.n>5&&d>1e-12?(q.xy-q.x*q.y/q.n)/Math.sqrt(d):null}
const sums=l=>l.reduce((q,[x,y])=>({n:q.n+1,x:q.x+x,y:q.y+y,xx:q.xx+x*x,yy:q.yy+y*y,xy:q.xy+x*y}),{n:0,x:0,y:0,xx:0,yy:0,xy:0})
// Hours of one day resemble each other, so whole days are drawn again and again, 500 times, to see how much r moves.
// The random numbers start from a fixed seed. ETERIS-patterns.py repeats the same draw.
function range95(p){
 const by={};p.forEach(x=>(by[x[2]]??=[]).push(x));const D=Object.keys(by).sort((a,b)=>a-b).map(k=>sums(by[k]));if(D.length<6)return null
 let t=20261229;const rnd=()=>{t=t+0x6D2B79F5|0;let r=Math.imul(t^t>>>15,1|t);r=r+Math.imul(r^r>>>7,61|r)^r;return((r^r>>>14)>>>0)/4294967296},out=[]
 for(let b=0;b<500;b++){const q={n:0,x:0,y:0,xx:0,yy:0,xy:0};for(let i=0;i<D.length;i++){const d=D[Math.floor(rnd()*D.length)];for(const k in q)q[k]+=d[k]}const r=rOf(q);if(r!=null)out.push(r)}
 out.sort((a,b)=>a-b);return out.length<400?null:[out[Math.floor(out.length*.025)],out[Math.ceil(out.length*.975)-1]]
}
// r: every hour as it is. rest: the same after the usual value of each clock hour is subtracted.
// rs and rests are the same numbers, or 0 when the range includes zero, so that the words never claim more than the data.
function pairStat(s,a,b,from,to,range){
 const pts=[]
 for(let h=from;h<=to;h++){const x=calc(a,netVal(s,a,h)),y=calc(b,netVal(s,b,h));if(x!=null&&y!=null)pts.push([x,y,localDay(s,h),Math.floor(localHour(s,h))])}
 const r=rOf(sums(pts));let rest=null,res=null
 if(to-from>=90){
  const by={};pts.forEach(p=>(by[p[3]]??=[]).push(p));const m={};for(const k in by)m[k]=[mean(by[k].map(p=>p[0])),mean(by[k].map(p=>p[1]))]
  res=pts.map(p=>[p[0]-m[p[3]][0],p[1]-m[p[3]][1],p[2]]);rest=rOf(sums(res))
 }
 const ci=range&&r!=null?range95(pts):null,cr=range&&rest!=null?range95(res):null,zero=c=>c&&c[0]<=0&&c[1]>=0
 return {r,rest,ci,cr,rs:zero(ci)?0:r,rests:zero(cr)?0:rest,n:pts.length,total:to-from+1}
}
// Mean of b in the quarter of hours when a is lowest, and when it is highest.
function quarters(s,a,b,from,to){
 const p=[];for(let h=from;h<=to;h++){const x=netVal(s,a,h),y=netVal(s,b,h);if(x!=null&&y!=null)p.push([x,y])}
 const k=Math.floor(p.length/4);if(k<3)return null
 const q=[...p].sort((x,y)=>x[0]-y[0]),lo=q[k-1][0],hi=q[q.length-k][0]
 return [p.filter(x=>x[0]<=lo),p.filter(x=>x[0]>=hi)].map((g,i)=>({n:g.length,lim:i?hi:lo,b:mean(g.map(x=>x[1]))}))
}
const openF={}
const num=r=>r==null?'':(LANG.now==='lt'?r.toFixed(2).replace('.',','):r.toFixed(2)).replace('-','−')
const rIs=r=>'r\u00a0=\u00a0'+num(r)
function quarterFold(s,from,to){
 const q=quarters(s,PT.a,PT.b,from,to);if(!q)return ''
 const row=(t,x)=>`<tr><th scope="row">${t}</th><td>${fmtVal(PT.b,x.b)}</td><td>${x.n}</td></tr>`
 return `<details class="fold" id="pQ"${openF.pQ?' open':''}><summary>${T('Compare the lowest and highest hours','Palyginti mažiausias ir didžiausias reikšmes')}</summary><div><table class="qt"><thead><tr><th scope="col">${sigName(PT.a)}</th><th scope="col">${sigName(PT.b)}, ${T('mean','vidurkis')}</th><th scope="col">${T('Hours','Valandos')}</th></tr></thead><tbody>${row(T(`Lowest quarter, up to ${fmtVal(PT.a,q[0].lim)}`,`Ketvirtadalis mažiausių, iki ${fmtVal(PT.a,q[0].lim)}`),q[0])}${row(T(`Highest quarter, from ${fmtVal(PT.a,q[1].lim)}`,`Ketvirtadalis didžiausių, nuo ${fmtVal(PT.a,q[1].lim)}`),q[1])}</tbody></table><p>${T('Equal values stay together, so the two groups can differ in size. Day and night are mixed here, so the table can say the opposite of the sentence above.','Vienodos reikšmės laikomos kartu, todėl grupės gali būti nevienodo dydžio. Čia diena ir naktis neatskirtos, todėl lentelė gali rodyti priešingai nei sakinys viršuje.')}</p></div></details>`
}
// The numbers behind the sentence and how to get them again.
function numbersFold(s,st,from,to){
 const logs=[PT.a,PT.b].filter(k=>SIG[k].log),c=x=>x?T(`${num(x[0])} to ${num(x[1])}`,`nuo ${num(x[0])} iki ${num(x[1])}`):T('needs six days','reikia šešių dienų'),row=(t,r,x)=>`<tr><th scope="row">${t}</th><td>${r==null?'–':num(r)}</td><td>${r==null?'–':c(x)}</td></tr>`
 return `<details class="fold" id="pN"${openF.pN?' open':''}><summary>${T('Numbers and method','Skaičiai ir metodas')}</summary><div><table class="qt"><thead><tr><th scope="col">${T('Pearson’s correlation','Pirsono koreliacija')}</th><th scope="col">r</th><th scope="col">${T('95% range','95 % intervalas')}</th></tr></thead><tbody>${row(T('All hours as they are','Visos valandos, kaip yra'),st.r,st.ci)}${row(T('Day and night set aside','Atmetus dienos ir nakties skirtumus'),st.rest,st.cr)}</tbody></table>
 <p>${T(`${st.n} of ${st.total} hours have data for both. The rest are left out.`,`Abiejų signalų duomenys yra ${st.n} iš ${st.total} valandų. Kitos valandos neskaičiuojamos.`)} ${logs.length?T('For light we use the logarithm, log10(1 + value), because noon is thousands of times brighter than a street at night. Everything else is used as it is in the CSV.','Šviesai naudojame logaritmą log10(1 + reikšmė), nes vidurdienį tūkstančius kartų šviesiau nei naktį gatvėje. Visa kita skaičiuojama taip, kaip yra CSV faile.'):T('The values are used exactly as they are in the CSV.','Reikšmės naudojamos lygiai tokios, kokios yra CSV faile.')}</p>
 <p>${T('To set day and night aside, we take the usual value of each clock hour in this period and subtract it. The 95% range shows how much r would move if other days had been watched: whole days are drawn at random 500 times. When the range includes zero, we say that there is no clear link.','Dienos ir nakties skirtumus atmetame taip: iš kiekvienos valandos atimame tai, kas tuo paros metu šiuo laikotarpiu įprasta. 95 % intervalas rodo, kiek r pasikeistų, jei būtų stebėtos kitos dienos: visas dienas atsitiktinai parenkame 500 kartų. Jei intervalas apima nulį, sakome, kad aiškaus ryšio nėra.')}</p>
 <p>${T('To repeat it, download the CSV and run ','Norėdamas pakartoti, atsisiųsk CSV ir paleisk ')}<a href="ETERIS-patterns.py" download>ETERIS-patterns.py</a>. ${T('It gives the same numbers.','Gausi tuos pačius skaičius.')}</p></div></details>`
}
const power=r=>r==null?0:Math.abs(r)<.2?0:Math.abs(r)<.45?1:Math.abs(r)<.7?2:3
const powerWord=r=>[T('No clear link','Aiškaus ryšio nėra'),T('Weak link','Silpnas ryšys'),T('Clear link','Aiškus ryšys'),T('Strong link','Stiprus ryšys')][power(r)]
function sentence(a,b,r){
 if(!power(r))return T(`${sigName(a)} and ${sigName(b).toLowerCase()} show no clear link here`,`Aiškaus ryšio tarp šių signalų čia nėra`)
 const d=r>0?'up':'down',A=root(a),B=root(b)
 return T(`${HOURS[A][0]} ${BE(B)==='are'?`are ${power(r)===1?'sometimes':'often'}`:`${power(r)===1?'sometimes':'often'} have`} ${SIG[b][d][0]}`,`${HOURS[A][1]} ${power(r)===1?'kartais':'dažnai'} būna ${SIG[b][d][1]}`)
}
const opt=(v,t,c)=>`<option value="${v}"${v===c?' selected':''}>${t}</option>`
const sigOpts=(c,l=SIGS)=>GROUPS.map(g=>{const q=l.filter(k=>SIG[k].g===g.id);return q.length?`<optgroup label="${T(g.en,g.lt)}">${q.map(k=>opt(k,sigName(k),k===c?k:'')).join('')}</optgroup>`:''}).join('')
const cityOpts=c=>cityOption([...NET],c)
// Real stations first. Two stations in one city are told apart by the station name.
const longName=s=>s.rep?`${cityName(s)}, ${s.name}`:s.name?`${s.name}, ${T(s.cen,s.clt)}`:cityName(s)
function placeOpts(c,only){
 const l=[...new Set([...REAL.list,REAL.st[PT.s],REAL.st[PT.s2]].filter(s=>s?.lat!=null))].sort((a,b)=>cityName(a).localeCompare(cityName(b),LANG.now))
 return `${only!=='demo'&&l.length?`<optgroup label="${T('Real stations','Tikros stotys')}">${l.map(s=>opt(s.id,cityName(s),c)).join('')}</optgroup>`:''}${only!=='real'?`<optgroup label="${T('Demonstration','Demonstracija')}">${cityOpts(c)}</optgroup>`:''}`
}
const realP=()=>/^bw/.test(PT.s||'')
const spans=()=>realP()?[[1,T('one day','vieną dieną')],[7,T('7 days','7 dienas')],[14,T('14 days','14 dienų')]]:[[1,T('the last day','paskutinę parą')],[7,T('the last week','paskutinę savaitę')],[30,T('the last month','paskutinį mėnesį')],[365,T('the last year','paskutinius metus')]]
let ptRun=0
// The question, the answer and the figures. They fill the page, or the data workspace of the Atlas.
const ptUrl=e=>{if(typeof AT!=='undefined'&&AT.on){const w=PT.end;if(e)PT.end=e;atSave();if(e)PT.end=w}else keepUrl('patterns',{s:PT.s,a:PT.a,b:PT.b,d:PT.d,s2:PT.s2||null,e:e||PT.end||null})}
async function patternsView(p,host=main){
 const run=++ptRun,known=id=>/^bw\d+$/.test(id||'')||NET.some(s=>s.id===id)
 if(known(p.s))APP.s=p.s;else if(p.m==='demo')APP.s=NET.some(s=>s.id===APP.s)?APP.s:defaultStation().id
 PT.s=known(APP.s)?APP.s:null;if(PT.s)APP.mode=realP()?'real':'demo'
 if(SIG[p.a]&&p.a!=='life')PT.a=p.a;if(SIG[p.b]&&p.b!=='life')PT.b=p.b;if([1,7,14,30,365].includes(+p.d))PT.d=+p.d
 if(p.n)openF.pN=true
 PT.end=/^\d{4}-\d\d-\d\d$/.test(p.e||'')?p.e:''
 PT.s2=p.s2!=null?(p.s2==='before'||(known(p.s2)&&p.s2!==PT.s)?p.s2:''):PT.s2
 host.innerHTML=`<section class="wrap pageHead askH"><h1 class="sr">${T('Find a pattern','Rask ryšį')}</h1><p class="soft">${T('Change any underlined word.','Pakeisk bet kurį pabrauktą žodį.')}</p>
 <p class="ask" id="ask"></p></section>
 <section class="wrap ans" id="pAns" aria-live="polite"></section>
 <div id="pAll"><section class="wrap fig" id="pFig"></section>
 <section class="wrap band tight" id="pSay"></section>
 <section class="mist"><div class="wrap band"><div class="two l"><div class="stack"><h2>${T('Test your own idea','Patikrink savo spėjimą')}</h2><p class="soft">${T('A link only shows that two things changed together. Write what you think is behind it, and turn it into a plan that somebody can carry out.','Ryšys rodo tik tai, kad du dalykai keitėsi kartu. Parašyk, kas, tavo manymu, tai lemia, ir sudaryk planą, kurį galima įgyvendinti.')}</p></div><form id="pHyp" class="stack" style="justify-items:stretch"></form></div></div></section>
 <section class="wrap band"><div class="two l"><div class="stack"><h2>${T('Other links here','Kiti ryšiai čia')}</h2><p class="soft">${T('Strongest first, with day and night set aside. When many pairs are compared, one or two can look linked by chance.','Stipriausi viršuje, atmetus dienos ir nakties skirtumus. Kai lyginama daug porų, viena ar dvi gali sutapti atsitiktinai.')}</p></div><div id="pPairs"></div></div></section></div>
 <section class="mist"><div class="wrap band"><div class="two l"><h2>${T('What a pattern can tell you','Ką parodo ryšys')}</h2><div id="pFaq"></div></div></div></section>`
 if(!PT.s){ // nobody chose a place yet: take a real station that works, or let the visitor open the demonstration
  waitBox(T('Looking for a station that works now…','Ieškome dabar veikiančios stoties…'))
  try{await loadCities()}catch(e){}
  if(run!==ptRun||!$('#pAns'))return
  const s=[...REAL.list].filter(s=>s.sens).sort((a,b)=>(b.now?.species??0)-(a.now?.species??0)||(b.now?.birds??0)-(a.now?.birds??0))[0]||REAL.list[0]
  if(!s)return failBox()
  PT.s=APP.s=s.id;APP.mode='real'
 }
 if(realP()&&!REAL.list.length)loadCities().then(()=>{if(run===ptRun&&$('#ask select'))drawAsk()}).catch(()=>{})
 drawFaq();await showPattern(run)
}
const waitBox=(t,q)=>{$('#pAll').hidden=true;$('#pAns').innerHTML=`<div class="wait2" role="status"><p>${t}</p><div class="bar"><i style="width:${Math.round((q??.08)*100)}%"></i></div></div>`}
function failBox(){$('#pAll').hidden=true;$('#pAns').innerHTML=`<div class="stack"><h2>${T('The real stations do not answer now','Tikros stotys dabar neatsako')}</h2><p class="soft">${T('Check your connection or try again in a minute. The demonstration works without them.','Patikrink ryšį arba pabandyk po minutės. Demonstracija veikia ir be jų.')}</p><div class="acts"><button type="button" class="btn" id="pTry">${T('Try again','Bandyti dar kartą')}</button><a class="ghost" href="#patterns?m=demo&s=${defaultStation().id}">${T('Open the demonstration','Atverti demonstraciją')}</a></div></div>`;$('#pTry').onclick=()=>route(true)}
// Real stations use whole local days, so the same link gives the same numbers later. The demonstration ends with the last full hour.
function windowOf(s,back=0){
 if(!s.real){const to=PT.end?localToHour(s,PT.end,23):hourNow();return {to:to-back*PT.d*24,from:to-back*PT.d*24-PT.d*24+1}}
 const end=PT.end||new Date(Date.parse(dayName(s,Math.floor(Date.now()/HOUR))+'T00:00Z')-864e5).toISOString().slice(0,10),e=Date.parse(end+'T00:00Z')-back*PT.d*864e5,iso=x=>new Date(x).toISOString().slice(0,10)
 return {from:localToHour(s,iso(e-(PT.d-1)*864e5),0),to:localToHour(s,iso(e+864e5),0)-1,days:lastDays(s,PT.d,iso(e)),first:iso(e-(PT.d-1)*864e5),last:iso(e)}
}
async function showPattern(run=++ptRun){
 if(realP()){
  if(![1,7,14].includes(PT.d))PT.d=PT.d>7?14:7
  try{
   if(!REAL.st[PT.s]?.now)waitBox(T('Opening the station…','Atveriama stotis…'));await realMeta(PT.s)
   if(PT.s2&&PT.s2!=='before'){if(!/^bw/.test(PT.s2))PT.s2='';else await realMeta(PT.s2)}
   if(run!==ptRun||!$('#pAns'))return
   const s=netBy(PT.s),t=PT.s2&&PT.s2!=='before'?netBy(PT.s2):null,jobs=[[s,windowOf(s).days],...(PT.s2==='before'?[[s,windowOf(s,1).days]]:t?[[t,windowOf(t).days]]:[])]
   drawAsk();const all=jobs.reduce((a,j)=>a+j[1].length,0);let base=0
   if(jobs.some(([x,d])=>d.some(q=>!x.days[q])))waitBox(T(`Reading ${all} days, hour by hour…`,`Skaitoma dienų: ${all}, valanda po valandos…`))
   for(const [x,d] of jobs){await loadHours(x,d,n=>{const b=$('.wait2 .bar i');if(b&&run===ptRun)b.style.width=Math.round((base+n)/all*100)+'%'});base+=d.length}
  }catch(e){if(run===ptRun&&$('#pAns')){if($('#ask select')||REAL.st[PT.s])drawAsk();failBox()}return}
  if(run!==ptRun||!$('#pAns'))return
 }else{if(PT.d===14)PT.d=7;if(/^bw/.test(PT.s2))PT.s2=''}
 const S=netBy(PT.s),ok=sigsOf(S),fix=k=>ok.includes(k)?k:ok.includes(pairOf[k])?pairOf[k]:null
 PT.a=fix(PT.a)||fix('sound')||fix('temp')||ok.find(k=>k!=='birds');PT.b=fix(PT.b)||'birds';if(PT.a===PT.b)PT.b=PT.a==='birds'?(fix('sound')||fix('temp')||ok[1]):'birds'
 $('#pAll').hidden=false;drawAsk();drawPattern();document.dispatchEvent(new CustomEvent('eteris-pattern'))
}
document.addEventListener('eteris-weather',e=>{if($('#pAns')&&PT.s===e.detail&&!$('#ask').contains(document.activeElement))drawAsk()})
function drawFaq(){
 const R=realP()
 $('#pFaq').innerHTML=[
 [T('What is it good for?','Kam to reikia?'),T('A pattern gives you a question to test. If it shows up in other cities too, change one thing, such as traffic on one street, and measure again. Then you can see whether it made a difference.','Pastebėjus ryšį kyla klausimas, kurį galima patikrinti. Jei tas pats kartojasi kituose miestuose, pakeisk vieną dalyką, pavyzdžiui, eismą vienoje gatvėje, ir išmatuok dar kartą. Tada matysi, ar tai ką nors pakeitė.')],
 [T('Why is a link not proof of a cause?','Kodėl ryšys dar neįrodo priežasties?'),T('Two signals can rise together only because both depend on the sun, the rush hour or the season. To test a cause, change one thing, leave a similar place unchanged, and measure both before and after.','Du signalai gali didėti kartu vien todėl, kad abu priklauso nuo saulės, piko valandos ar metų laiko. Norėdamas patikrinti priežastį, pakeisk vieną dalyką, panašią vietą palik tokią pat ir abi išmatuok prieš ir po.')+` <a href="#trial">${T('Try a before and after example','Išbandyk pavyzdį „prieš ir po“')}</a>.`],
 [T('Can I see migration here?','Ar čia matyti migracija?'),T('No. A call shows that something was near the microphone. One bird can call many times, and silence does not prove that nobody is there. Migration needs separate evidence of movement, such as weather radar.','Ne. Balsas rodo tik tai, kad kažkas buvo prie mikrofono. Vienas paukštis gali atsiliepti daug kartų, o tyla neįrodo, kad nieko nėra. Migraciją rodytų kiti duomenys, pavyzdžiui, orų radaro.')+` <a href="#research">${T('Radar summary in Data','Radaro santrauka skiltyje „Duomenys“')}</a>.`],
 R?[T('What is real here, and what is not?','Kas čia tikra, o kas ne?'),T('Bird calls, sound, light and temperature come from one public BirdWeather station. The computer names the species and can be wrong. Sound and light sensors are not calibrated. Wind, rain and fine dust are calculated by a weather model. Nothing on this page is simulated.','Paukščių balsai, garsas, šviesa ir temperatūra yra iš vienos viešos „BirdWeather“ stoties. Rūšis atpažįsta kompiuteris ir gali klysti. Garso ir šviesos jutikliai nekalibruoti. Vėją, lietų ir dulkes apskaičiuoja orų modelis. Simuliuotų duomenų šiame puslapyje nėra.')+` <a href="#example">${T('See a worked example','Pažiūrėk išsamų pavyzdį')}</a>.`]
 :[T('What is simulated here?','Kas čia simuliuota?'),T('Everything on this page. We built the links into the data from general knowledge. You can see how the tool works, but it tells you nothing new about nature. Choose a real station at the top to see real links.','Viskas, kas rodoma šiame puslapyje. Ryšius į duomenis įdėjome patys, remdamiesi bendromis žiniomis. Čia matai, kaip veikia įrankis, bet nieko naujo apie gamtą nesužinosi. Viršuje pasirink tikrą stotį ir pamatysi tikrus ryšius.')]
 ].map(([a,b])=>`<details class="fold"><summary>${a}</summary><p>${b}</p></details>`).join('')
}
function drawAsk(){
 const s=netBy(PT.s),l=sigsOf(s),A=`<select id="pa" class="g-${SIG[PT.a].g}" aria-label="${T('First signal','Pirmas signalas')}">${sigOpts(PT.a,l)}</select>`,B=`<select id="pb" class="g-${SIG[PT.b].g}" aria-label="${T('Second signal','Antras signalas')}">${sigOpts(PT.b,l)}</select>`
 const S=`<select id="ps" aria-label="${T('Place','Vieta')}">${placeOpts(PT.s)}</select>`,D=`<select id="pd" aria-label="${T('Period','Laikotarpis')}">${spans().map(([v,t])=>opt(v,t,PT.d)).join('')}</select>`
 $('#ask').innerHTML=T(`In ${S} over <span class="nw">${D},</span> how does ${A} go with <span class="nw">${B}?</span>`,`Kaip susiję ${A} ir <span class="nw">${B}?</span> Vieta: <span class="nw">${S},</span> per <span class="nw">${D}.</span>`)
 const fit=()=>document.querySelectorAll('.ask select').forEach(x=>{if(!x.selectedOptions[0])return;const m=document.createElement('span');m.style.cssText='position:absolute;visibility:hidden;white-space:nowrap;font:inherit;font-weight:500;letter-spacing:inherit';m.textContent=x.selectedOptions[0].textContent;x.parentNode.append(m);x.style.width=`calc(${Math.ceil(m.getBoundingClientRect().width)}px + 1.2em)`;m.remove()})
 fit();document.fonts?.ready.then(fit)
 const ch=()=>{const oa=PT.a,ob=PT.b,os=PT.s;PT.a=$('#pa').value;PT.b=$('#pb').value;if(PT.a===PT.b){if(PT.a!==oa)PT.b=oa;else PT.a=ob}PT.s=APP.s=$('#ps').value;APP.mode=realP()?'real':'demo';PT.d=+$('#pd').value;if(PT.s2===PT.s)PT.s2=''
  if(os!==PT.s){ptAt=null;drawFaq()}const id=document.activeElement?.id;showPattern().then(()=>{if(id)document.getElementById(id)?.focus()})}
 $('#ask').querySelectorAll('select').forEach(x=>x.onchange=ch)
}
const stepH=()=>PT.d<=14?1:PT.d===30?6:168
function bins(s,k,from,to){
 const step=stepH(),out=[],loc=LANG.now==='lt'?'lt-LT':'en-GB'
 if(PT.avg&&PT.d>1){const by=Array.from({length:24},()=>[]);for(let h=from;h<=to;h++){const v=netVal(s,k,h);if(v!=null)by[Math.floor(localHour(s,h))].push(v)}return by.map((a,i)=>({v:a.length?mean(a):null,t:pad2(i)+':00'}))}
 for(let h=from;h<=to;h+=step){const a=[];for(let j=0;j<step&&h+j<=to;j++){const v=netVal(s,k,h+j);if(v!=null)a.push(v)}const d=localDate(s,h);out.push({v:a.length?mean(a):null,t:step>1?d.toLocaleDateString(loc,{day:'numeric',month:'short',timeZone:'UTC'})+(step===6?' '+pad2(d.getUTCHours())+':00':''):d.toLocaleDateString(loc,{weekday:'short',day:'numeric',timeZone:'UTC'})+' '+pad2(d.getUTCHours())+':'+pad2(d.getUTCMinutes())})}
 return out
}
let ptAt=null
const TRIV=new Set(['birds|species','species|birds','species|bats','species|insects'])
const scaleTxt=(k,hi)=>{const real=x=>SIG[k].log?Math.round(10**x-1):x;return `${fmtNum(k,real(SIG[k].lo))}–${fmtNum(k,real(hi))}${SIG[k].log?', log':''}`}
function drawPattern(){
 const s=netBy(PT.s),{from,to,first,last}=windowOf(s),before=PT.s2==='before',o=PT.s2&&!before?netBy(PT.s2):null,w2=before?windowOf(s,1):o?windowOf(o):null
 ptUrl()
 const places=[{s,from,to,name:before?T('This period','Šis laikotarpis'):longName(s)},...(w2?[{s:o||s,from:w2.from,to:w2.to,name:before?T('The period before','Ankstesnis laikotarpis'):longName(o)}]:[])],two=places[1]
 const sets=places.map(p=>[PT.a,PT.b].map(k=>({k,p,b:bins(p.s,k,p.from,p.to)}))),n=Math.min(...sets.map(q=>q[0].b.length));sets.forEach(q=>q.forEach(x=>{x.b=x.b.slice(0,n)}));const tops=[0,1].map(j=>topOf(sets[0][j].k,s.real,...sets.map(q=>q[j].b.map(y=>y.v))));let at=Math.min(ptAt??Math.floor(n*.7),n-1)
 const block=PT.avg&&PT.d>1?T('Each block is the mean of that clock hour.','Kiekvienas stulpelis yra tos paros valandos vidurkis.'):{1:T('Each block is one hour.','Kiekvienas stulpelis yra viena valanda.'),6:T('Each block is the mean of six hours.','Kiekvienas stulpelis yra šešių valandų vidurkis.'),168:T('Each block is the mean of one week.','Kiekvienas stulpelis yra savaitės vidurkis.')}[stepH()]
 $('#pFig').innerHTML=`${sets.map((q,pi)=>`${two?`<h3 class="setH">${places[pi].name}</h3>`:''}<div class="wv" data-p="${pi}" style="--n:${n}"><div class="plot"><div class="cur"></div></div>${q.map((x,j)=>`<div class="r"><span class="n">${sigName(x.k)}<small>${T('scale','skalė')} ${scaleTxt(x.k,tops[j])}</small></span><span class="sp">${stripe(x.k,x.b.map(y=>y.v),{hi:tops[j]})}</span><output data-o="${pi}${j}"></output></div>`).join('')}${pi===sets.length-1?`<div class="r x"><span class="n"></span><div class="ax"><input class="rng" id="pT" type="range" min="0" max="${n-1}" value="${at}" aria-label="${T('Moment','Momentas')}"><div aria-hidden="true"><span>${q[0].b[0].t}</span><span>${q[0].b[n-1].t}</span></div></div><output id="pC"></output></div>`:''}</div>`).join('')}<p class="soft" style="margin-top:14px">${block} ${T('Each row has its own scale. A break means no data.','Kiekviena eilutė turi savo skalę. Tarpas reiškia, kad duomenų nėra.')}</p><div class="figCtl"><div class="seg" role="group" aria-label="${T('Chart','Grafikas')}"><button type="button" data-avg="0" aria-pressed="${!PT.avg||PT.d===1}">${T('Hour by hour','Iš eilės')}</button><button type="button" data-avg="1" aria-pressed="${!!PT.avg&&PT.d>1}" ${PT.d===1?'disabled':''}>${T('Average day','Vidutinė para')}</button></div>
 <label class="cmpL${PT.s2?'':' none'}" for="p2"><span>${T('Compare with','Palyginti su')}</span><select id="p2">${opt('',PT.s2?T('nothing','niekuo'):T('Compare with…','Palyginti su…'),PT.s2)}${opt('before',T('the period before','ankstesniu laikotarpiu'),PT.s2)}${placeOpts(PT.s2,s.real?'real':'demo')}</select></label></div>`
 const set=i=>{at=ptAt=clamp(i,0,n-1);$('#pT').value=at;$('#pT').setAttribute('aria-valuetext',sets[0][0].b[at].t);$('#pC').textContent=sets[0][0].b[at].t
  document.querySelectorAll('#pFig .wv').forEach(w=>w.style.setProperty('--at',(at+.5)/n*100+'%'))
  sets.forEach((q,pi)=>q.forEach((x,j)=>{const o=document.querySelector(`[data-o="${pi}${j}"]`),v=x.b[at].v;o.textContent=fmtVal(x.k,v);o.className=v==null?'gapT':''}))}
 $('#pT').oninput=e=>set(+e.target.value)
 document.querySelectorAll('#pFig .stripe').forEach(x=>{const go=e=>{const b=x.getBoundingClientRect();set(Math.floor((e.clientX-b.left)/b.width*n))};x.style.cursor='crosshair';x.onclick=go;x.onpointermove=e=>{if(e.pointerType==='mouse')go(e)}})
 document.querySelectorAll('[data-avg]').forEach(b=>b.onclick=()=>{PT.avg=+b.dataset.avg;ptAt=null;drawPattern()})
 $('#p2').onchange=e=>{PT.s2=e.target.value===PT.s?'':e.target.value;showPattern().then(()=>$('#p2')?.focus())}
 set(at)
 const st=pairStat(s,PT.a,PT.b,from,to,1),r=st.rs,rest=st.rest==null?null:st.rests,hid=rest!=null&&power(rest)>power(r)&&!power(r),m=hid?rest:r,st2=two&&pairStat(two.s,PT.a,PT.b,two.from,two.to,1),w=whyOf(PT.a,PT.b)
 const few=st.n<24&&PT.d>1||st.n<8,chance=!power(r)&&!hid&&power(st.r)&&st.ci?T(`The hours lean one way (${rIs(st.r)}), but other days could have given anything from ${num(st.ci[0])} to ${num(st.ci[1])}. It may be chance.`,`Valandos linksta į vieną pusę (${rIs(st.r)}), bet kitomis dienomis galėjo būti bet kas nuo ${num(st.ci[0])} iki ${num(st.ci[1])}. Tai gali būti atsitiktinumas.`):''
 const rhythm=hid?T(`At first nothing shows, because the difference between day and night hides it. Set that aside and a link appears (${rIs(st.rest)}).`,`Iš pirmo žvilgsnio ryšio nematyti, nes jį slepia dienos ir nakties skirtumai. Juos atmetus, ryšys pasirodo (${rIs(st.rest)}).`):rest==null?T('Choose a week or longer to check that it is more than day and night.','Pasirink savaitę ar ilgesnį laikotarpį ir pamatysi, ar tai ne vien dienos ir nakties skirtumas.'):!power(r)&&!power(rest)?T('Setting day and night aside does not reveal one either.','Ryšio nematyti ir atmetus dienos bei nakties skirtumus.'):!power(rest)?T('Set day and night aside and the link is gone. Both simply depend on the time of day.','Atmetus dienos ir nakties skirtumus, ryšio nebelieka. Abu tiesiog priklauso nuo paros laiko.'):power(r)&&Math.sign(r)!==Math.sign(rest)?T(`Compare the same hour on different days and the link turns around (${rIs(st.rest)}). So the sentence above mostly shows the difference between day and night.`,`Lyginant tą pačią valandą skirtingomis dienomis, ryšys tampa priešingas (${rIs(st.rest)}). Vadinasi, sakinys viršuje daugiausia rodo dienos ir nakties skirtumą.`):T('The link stays even with day and night set aside: ','Ryšys lieka ir atmetus dienos bei nakties skirtumus: ')+powerWord(rest).toLowerCase()+` (${rIs(st.rest)}).`
 const dots=n=>`<span class="pw" aria-hidden="true">${[1,2,3].map(i=>`<i${i<=n?' class="f"':''}></i>`).join('')}</span>`,on=s.real?Array.from({length:to-from+1},(_,i)=>s.H.get(from+i)).filter(x=>x?.on).length:0
 const words=x=>power(x.rs)?`${powerWord(x.rs).toLowerCase()} (${rIs(x.r)})`:x.rest!=null&&power(x.rests)?T(`a hidden link (${rIs(x.rest)})`,`paslėptas ryšys (${rIs(x.rest)})`):T('no clear link','aiškaus ryšio nėra')
 $('#pAns').innerHTML=`<h2>${few?T('Too few hours to answer','Per mažai valandų, kad būtų galima atsakyti'):sentence(PT.a,PT.b,m)}</h2><p class="pwL">${few?'':`${dots(power(m))}<b>${hid?T('Hidden link','Paslėptas ryšys'):powerWord(m)}</b>`}${s.real?realTag():demoTag(1)}</p>${few?'':`<p class="soft">${chance?chance+' ':''}${rhythm}</p>`}${st2?`<p class="soft">${two.name}: ${words(st2)}.</p>`:''}${s.real?`<p class="soft">${s.rep?`${T('Station','Stotis')} ${qt(s.name)}, `:''}${first===last?first:first+' – '+last}. ${s.moved&&windowOf(s).days.some(d=>d<=s.moved.day)?T(`${on} of ${to-from+1} hours are used.`,`Skaičiuojamos ${on} iš ${to-from+1} valandų.`):T(`It worked ${on} of ${to-from+1} hours.`,`Ji veikė ${on} iš ${to-from+1} valandų.`)}${PT.end?` <button type="button" class="txt" id="pNow">${T('Show the latest days','Rodyti naujausias dienas')}</button>`:''}</p>${[...new Set(places.map(p=>p.s))].map(x=>movedText(x,(x===s?[...windowOf(s).days,...(before?windowOf(s,1).days:[])]:windowOf(x).days))).filter(Boolean).map(t=>`<p class="gapT">${t}</p>`).join('')}`:''}`
 $('#pNow')?.addEventListener('click',()=>{PT.end='';showPattern()})
 $('#pSay').innerHTML=`<div class="two"><div class="stack s"><h3>${T('What could explain it','Kas galėtų tai paaiškinti')}</h3><p class="soft">${reasonOf(PT.a,PT.b,r,rest,hid)}</p></div><div class="stack s"><h3>${T('How to check','Kaip patikrinti')}</h3><p class="soft">${T(...w[1])}${w[2]||''}</p></div></div>
 <div class="folds">${numbersFold(s,st,from,to)}${quarterFold(s,from,to)}</div>
 <div class="acts" style="margin-top:28px"><button type="button" class="btn" id="pCsv">${T('Download the data, CSV','Atsisiųsti duomenis, CSV')}</button><button type="button" class="ghost" id="pL">${T('Copy link','Kopijuoti nuorodą')}</button>${typeof AT!=='undefined'&&AT.on?'':`<a class="ghost" href="#map?s=${PT.s}&s2=${o?PT.s2:''}">${T('Open on the map','Atverti žemėlapyje')}</a>`}<span role="status" id="pM"></span></div>`
 for(const id of ['pQ','pN'])$('#'+id)?.addEventListener('toggle',e=>{openF[id]=e.target.open})
 $('#pCsv').onclick=()=>{
  const logs=[PT.a,PT.b].filter(k=>SIG[k].log),sg=[PT.a,PT.b,...sigsOf(s).filter(k=>k!==PT.a&&k!==PT.b)]
  csvDown(places.map((p,i)=>({...p,label:i?(before?'period before':'comparison place'):'main'})),sg,0,0,`eteris-${s.real?'real':'demonstration'}-${PT.s}-${root(PT.a)}-${root(PT.b)}.csv`,(x,h)=>({...Object.fromEntries(logs.map(k=>{const v=calc(k,netVal(x.s,k,h));return ['log10_1p_'+root(k),v==null?'':+v.toFixed(6)]})),['used_in_r '+root(PT.a)+' x '+root(PT.b)]:netVal(x.s,PT.a,h)!=null&&netVal(x.s,PT.b,h)!=null?1:0}))
  $('#pM').textContent=two?T('Saved. Both parts are in the file.','Išsaugota. Faile yra abi dalys.'):T('Saved.','Išsaugota.')}
 $('#pL').onclick=async()=>{ptUrl(PT.end||last||null);const u=location.href;try{await navigator.clipboard.writeText(u);$('#pM').textContent=s.real?T('Link copied. It always opens these same days.','Nuoroda nukopijuota. Ji visada atvers tas pačias dienas.'):T('Link copied.','Nuoroda nukopijuota.')}catch(e){$('#pM').textContent=u}}
 drawIdea(s,m)
 const pf=s.real?from:to-24*21+1,all=[],l=sigsOf(s)
 l.forEach((a,i)=>l.slice(i+1).forEach(b=>{if(TRIV.has(a+'|'+b))return;const q=pairStat(s,a,b,pf,to);if(power(q.rest))all.push({a,b,...q})}))
 all.sort((x,y)=>Math.abs(y.rest)-Math.abs(x.rest));const sure=[];for(const x of all){if(sure.length===6)break;const q=pairStat(s,x.a,x.b,pf,to,1);if(power(q.rests))sure.push(x)}
 $('#pPairs').innerHTML=sure.length?`<ul class="pairs">${sure.map(x=>`<li><button type="button" data-pr="${x.a}|${x.b}"><span>${sentence(x.a,x.b,x.rest)}</span><span class="str" role="img" aria-label="${powerWord(x.rest)}"><i style="width:${Math.round(Math.abs(x.rest)*100)}%"></i></span>${goI()}</button></li>`).join('')}</ul><p class="soft" style="margin-top:18px">${s.real?T('From the days shown above. A longer bar means a stronger link.','Iš viršuje rodomų dienų. Ilgesnė juosta reiškia stipresnį ryšį.'):T('From the last three weeks. A longer bar means a stronger link.','Iš paskutinių trijų savaičių. Ilgesnė juosta reiškia stipresnį ryšį.')}</p>`:`<p class="soft">${PT.d<4&&s.real?T('Choose 7 or 14 days to compare the same hours on different days.','Pasirink 7 arba 14 dienų, kad būtų galima lyginti tas pačias valandas skirtingomis dienomis.'):T('Nothing stands out here in this period.','Šiuo laikotarpiu niekas neišsiskiria.')}</p>`
 document.querySelectorAll('[data-pr]').forEach(b=>b.onclick=()=>{[PT.a,PT.b]=b.dataset.pr.split('|');if(PT.d===1)PT.d=7;ptAt=null;showPattern().then(()=>{scrollTo({top:0,behavior:calm()?'auto':'smooth'});$('#pa')?.focus({preventScroll:true})})})
}
// From a pattern to a plan: the visitor's own words go into the study plan together with the place and the question.
let idea=''
function drawIdea(s,m){
 const f=$('#pHyp'),low=k=>{const n=sigName(k);return n[0].toLowerCase()+n.slice(1)},q=T(`Do ${low(PT.a)} and ${low(PT.b)} change together here, and why?`,`Ar ${low(PT.a)} ir ${low(PT.b)} čia keičiasi kartu ir kodėl?`)
 f.innerHTML=`<p>${power(m)?sentence(PT.a,PT.b,m)+'.':q}</p><label class="f" for="pI">${T('I think this happens because…','Manau, taip yra todėl, kad…')}<textarea id="pI" rows="3" maxlength="300">${escET(idea)}</textarea></label><div class="acts"><button class="btn">${T('Make a study plan','Sudaryti tyrimo planą')}</button><a class="txt" href="#trial">${T('How to compare before and after','Kaip lyginti prieš ir po')} ${goI()}</a></div><p class="soft">${T('Your words stay in this browser until you download the plan.','Tavo tekstas lieka šioje naršyklėje, kol atsisiųsi planą.')}</p>`
 $('#pI').oninput=e=>{idea=e.target.value}
 f.onsubmit=e=>{e.preventDefault();planTopic=({sound:1,rwifi:2,rlow:2,rvhf:2,insects:3,bats:3,pm:4})[root(PT.a)]??({insects:3,bats:3,pm:4})[root(PT.b)]??1
  chapterCity=cityName(s);planSpot=s.real?s.name.slice(0,70):'';planReference='';planWindow=''
  airOrigin={key:JSON.stringify([chapterCity,planSpot,planReference,planWindow]),topic:planTopic,id:-1,question:q+(idea.trim()?' '+T('My guess: ','Spėjimas: ')+idea.trim():''),hint:(power(m)?sentence(PT.a,PT.b,m)+'. ':'')+T('Repeat this at two places on the same hours, and change only one thing.','Pakartok tai dviejose vietose tomis pačiomis valandomis ir pakeisk tik vieną dalyką.')}
  location.hash='network'}
}

// ---------- Field guide ----------
let mixer=null
function stopMix(){if(mixer){try{mixer.a.pause();mixer.c.close()}catch(e){}mixer=null}}
const LIB={g:'all',where:'',all:false}
function learnView(p){
 if(p.g)LIB.g=p.g;if(p.where!=null)LIB.where=p.where
 const s=curStation(),h=hourNow()
 main.innerHTML=`<section class="wrap pageHead"><h1 class="page">${T('Field guide to the air','Oro žinynas')}</h1><p class="lead">${T('What surrounds you, most of it unseen.','Kas yra aplink tave, nors dažniausiai to nematai.')}</p></section>
 <div class="wrap book"><nav class="toc" aria-label="${T('Chapters','Skyriai')}">${[['ch-life',T('Life','Gyvybė')],['ch-waves',T('Waves','Bangos')],['ch-air',T('Particles','Dalelės')],['ch-lib',T('Species','Rūšys')],['ch-real',T('Real recordings','Tikri įrašai')]].map(([i,t])=>`<a href="#learn" data-to="${i}">${t}</a>`).join('')}</nav><div>
 <article class="ch" id="ch-life"><h2>${T('Life: who wakes up first','Gyvybė: kas prabunda pirmas')}</h2><div class="body"><p>${T('Just before sunrise birds begin to call, almost all at once. The air is calm, the street is quiet, and a voice carries far.','Prieš pat saulėtekį beveik visi paukščiai pradeda giedoti. Oras ramus, gatvė tyli, todėl juos girdėti toli.')}</p><p>${T('Insects need warmth. Bees fly in sunshine, crickets and moths come out after dusk. Bats hunt them in the dark, and their calls are too high for us to hear.','Vabzdžiams reikia šilumos. Bitės skraido saulėje, svirpliai ir naktiniai drugiai pasirodo sutemus. Tamsoje juos medžioja šikšnosparniai, kurių balsai tokie aukšti, kad mes jų negirdime.')}</p></div>
 <figure class="figure"><div id="fLife" style="--sh:64px"></div><figcaption>${T(`One day in ${cityName(s)}. Shaded is night. Demonstration data.`,`Viena para: ${cityName(s)}. Pilka spalva reiškia naktį. Demonstraciniai duomenys.`)}</figcaption></figure></article>

 <article class="ch" id="ch-waves"><h2>${T('Waves: hear a bird disappear','Bangos: išgirsk, kaip dingsta paukštis')}</h2><div class="body"><p>${T('When a quiet sound and a loud one arrive together, we hear the loud one. The bird keeps singing, but we can no longer hear it.','Kai vienu metu skamba tylus ir garsus garsas, girdime garsesnį. Paukštis gieda toliau, tik mes jo nebegirdime.')}</p></div>
 <figure class="figure"><div class="acts"><button type="button" class="btn" id="mixB" aria-pressed="false">${T('Play the blackbird','Paleisti strazdą')}</button></div><label class="f" for="mixR">${T('Traffic','Eismas')}<input class="rng" id="mixR" type="range" min="0" max="100" value="0"></label><p class="h3" id="mixS" role="status">${T('A quiet street. Every note is clear.','Tyli gatvė. Girdėti kiekvieną garsą.')}</p><figcaption>${T('Reference recording of a common blackbird by Dan Stowell, CC BY-SA 3.0. The traffic is a sound made by your browser.','Pavyzdinis juodojo strazdo įrašas, autorius Dan Stowell, CC BY-SA 3.0. Eismo garsą sukuria naršyklė.')} <a href="wildlife/CREDITS.txt">${T('Credits','Autorystė')}</a></figcaption></figure>
 <div class="body"><p>${T('Light and radio are the same kind of wave, but light swings far faster. Our eyes can see only a small part of these waves.','Šviesa ir radijas yra tos pačios rūšies bangos, tik šviesa svyruoja daug greičiau. Akimis matome tik mažą šių bangų dalį.')}</p><p>${T('ETERIS would watch three radio bands. In the first two, controlled experiments found that radio noise can confuse the magnetic compass of migrating birds. The third, 2.4 GHz, shows human activity. A review found no established harm to wildlife from it at everyday levels.','ETERIS stebėtų tris radijo juostas. Pirmose dviejose kontroliuojami eksperimentai parodė, kad radijo triukšmas gali sutrikdyti migruojančių paukščių magnetinį kompasą. Trečioji, 2,4 GHz, rodo žmonių veiklą. Ekspertų apžvalgoje nerasta įrodytos žalos gyvūnams, kai signalas įprasto stiprumo.')} <a href="https://github.com/mariusasmantavicius-commits/eteris-web/blob/main/ETERIS-scientific-evidence.md">${T('Read the evidence','Skaityti įrodymus')}</a>.</p></div>
 <figure class="figure"><div id="fRadio" style="--sh:52px"></div><figcaption>${T('Low-band radio travels further at night. The 2.4 GHz band is busiest when people are active. Demonstration data.','Žemo dažnio radijas naktį sklinda toliau. 2,4 GHz signalas stipriausias, kai aktyvūs žmonės. Demonstraciniai duomenys.')}</figcaption></figure></article>

 <article class="ch" id="ch-air"><h2>${T('Particles: thinner than a hair','Dalelės: plonesnės už plauką')}</h2><div class="body"><p>${T('PM2.5 is every particle up to 2.5 thousandths of a millimetre across. A human hair is roughly thirty times wider. Such particles float for hours and go with the wind.','PM2.5 yra visos dalelės iki 2,5 tūkstantosios milimetro. Žmogaus plaukas maždaug trisdešimt kartų platesnis. Tokios dalelės ore gali išbūti kelias valandas, o jas nešioja vėjas.')}</p></div>
 <figure class="figure"><div class="hair"><div><i style="width:min(100%,450px)"></i><span>${T('A human hair','Žmogaus plaukas')}</span></div><div><i class="d" style="width:15px"></i><span>PM2.5</span></div></div><figcaption>${T('Widths drawn to the same scale. Hair varies from person to person.','Abu pločiai parodyti tuo pačiu masteliu. Žmonių plaukų storis skiriasi.')}</figcaption></figure>
 <div class="acts"><a class="txt" href="#patterns?s=${s.id}&a=wind&b=pm&d=30">${T('See what wind does to dust','Pažiūrėk, ką vėjas daro dulkėms')} ${goI()}</a></div></article>

 <article class="ch" id="ch-lib"><h2>${T('Species','Rūšys')}</h2><div class="libTools"><div class="seg" role="group" aria-label="${T('Group','Grupė')}">${[['all',T('All','Visos')],['b',T('Birds','Paukščiai')],['i',T('Insects','Vabzdžiai')]].map(([v,t])=>`<button type="button" data-g="${v}">${t}</button>`).join('')}</div><label class="f">${T('Found near','Gyvena netoli')}<select id="lw" style="min-width:220px">${opt('',T('Anywhere','Bet kur'),LIB.where)}${cityOpts(LIB.where)}</select></label></div><ul class="lib" id="lib"></ul><div class="acts"><button type="button" class="ghost" id="libAll"></button></div></article>

 <article class="ch" id="ch-real"><h2>${T('Hear a real recording from today','Išgirsk tikrą šios dienos įrašą')}</h2><div class="body"><p>${T('From real public BirdWeather stations. A computer guessed the name. Do you agree?','Iš tikrų viešų „BirdWeather“ stočių. Kompiuteris spėja, kas tai per paukštis. Ar sutinki?')}</p></div><div id="airNow" class="figure"></div>
 <div class="acts"><a class="ghost" href="#listen">${T('Listen to more places','Klausyti kitų vietų')}</a><a class="txt" href="#lesson">${T('Use this in a lesson','Panaudok pamokoje')} ${goI()}</a><a class="txt" href="#live">${T('Play your own stream','Įjunk savo transliaciją')}</a></div></article></div></div>`
 waves($('#fLife'),{s,sigs:['birds','bats','insects'],to:h})
 waves($('#fRadio'),{s,sigs:['rlow','rvhf','rwifi'],to:h})
 main.querySelectorAll('[data-to]').forEach(a=>a.onclick=e=>{e.preventDefault();const el=document.getElementById(a.dataset.to);el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});el.tabIndex=-1;el.focus({preventScroll:true})})
 main.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{LIB.g=b.dataset.g;drawLib()})
 $('#libAll').onclick=()=>{LIB.all=true;drawLib();$('#lib').children[8]?.querySelector('a').focus()}
 $('#lw').onchange=e=>{LIB.where=e.target.value;drawLib()}
 drawLib();mixSetup();clipNow($('#airNow'),{fallback:recFallback()})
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
 const words=()=>{const v=+r.value;return v<20?T('A quiet street. Every note is clear.','Tyli gatvė. Girdėti kiekvieną garsą.'):v<50?T('Cars pass. The softer notes are hard to hear.','Važiuoja automobiliai. Tylesnius garsus girdėti sunkiau.'):v<80?T('A busy road. You can hear only the loudest notes.','Judri gatvė. Girdėti tik garsiausi garsai.'):T('The bird is still singing. Can you hear it?','Paukštis vis dar gieda. Ar jį girdi?')}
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
 if(!SP[p.id]&&p.sci)return realSpecies(p.sci,p.from)
 const id=SP[p.id]?p.id:'blackbird',x=SP[id],rec=x.rec!=null?RECS[x.rec]:null,at=NET.filter(s=>s.sp.includes(id)),old=x.old&&speciesInfo[x.old]
 main.innerHTML=`<div class="wrap" style="padding-top:20px">${backTo(p.from)}</div>
 <section class="wrap band" style="padding-top:20px"><div class="spg"><div class="stack" style="gap:32px"><div><h1 class="page">${spName(id)}</h1><p class="lead lat" style="margin-top:14px">${x.la}</p>${LANG.now==='lt'&&!x.lt?`<p class="soft">${T('','Angliškai')}: ${x.en}</p>`:''}</div>
 <dl class="facts" style="width:100%"><div><dt>${T('Looks','Išvaizda')}</dt><dd>${T(...x.look)}</dd></div><div><dt>${T('Sound','Garsas')}</dt><dd>${T(...x.sound)}</dd></div><div><dt>${T('Where','Kur gyvena')}</dt><dd>${T(...x.where)}</dd></div></dl>
 <div class="stack s"><h2 class="h3">${T('Demonstration stations that report it','Kuriose demonstracinėse stotyse ji girdima')}</h2><div class="acts" style="gap:4px 22px">${at.map(s=>`<a class="txt" href="#map?s=${s.id}&sig=${x.b?'birds':'insects'}">${cityName(s)}</a>`).join('')}</div></div></div>
 <div class="stack" style="gap:36px;justify-items:stretch"><div id="spPh"></div>${rec?`<div class="stack s" style="justify-items:stretch"><h2 class="h3">${T('Listen and watch the sound','Klausyk ir stebėk garsą')}</h2><button type="button" class="spec" id="spX" aria-label="${T('Spectrogram. Tap to hear that moment.','Spektrograma. Paliesk ir išgirsk tą vietą.')}"><img src="wildlife/${rec[0]}.png" alt=""><i></i></button><div class="acts"><button type="button" class="btn" id="spP">${T('Listen','Klausyti')}</button><div class="seg" role="group" aria-label="${T('Speed','Greitis')}">${[.5,1,1.5].map(v=>`<button type="button" data-sp="${v}" aria-pressed="${v===1}">${String(v).replace('.',T('.',','))}×</button>`).join('')}</div><label class="acts" style="gap:10px;min-height:44px"><input type="checkbox" id="spL" style="width:22px;height:22px"> ${T('Repeat','Kartoti')}</label></div><p class="soft">${T('Time runs left to right, high notes are at the top. A reference recording, made elsewhere:','Laikas eina iš kairės į dešinę, aukšti garsai viršuje. Pavyzdinis įrašas, padarytas kitur:')} ${rec[1]}. <a href="https://commons.wikimedia.org/wiki/File:${rec[3]}">${rec[2]}</a>, ${rec[4]?`<a href="https://creativecommons.org/licenses/by-sa/${rec[4]}/">CC BY-SA ${rec[4]}</a>`:T('public domain','viešoji nuosavybė')}.</p><audio id="spA" preload="metadata" src="wildlife/${rec[0]}.mp3"></audio></div>`:''}
 <div class="stack s" style="justify-items:stretch"><h2 class="h3">${T('Real recordings this week','Tikri šios savaitės įrašai')}</h2><div id="spReal"></div></div>
 ${old?`<figure class="rm">${rangeOnly(old)}<ul class="legend" style="margin-top:14px">${['native','breed','winter','intro'].filter(g=>old[g]?.length).map(g=>`<li><i class="${rmLegend[g][1]}"></i>${T(rmLegend[g][0],{native:'Visus metus',breed:'Peri',winter:'Žiemoja',intro:'Įvežta'}[g])}</li>`).join('')}</ul><figcaption class="soft" style="margin-top:12px">${T('Simplified by hand to whole countries. Check BirdLife, IUCN or eBird before citing.','Paplitimas supaprastintas: spalvinamos visos šalys. Prieš cituodamas patikrink „BirdLife“, IUCN arba „eBird“.')}</figcaption></figure>`:''}
 <p><a class="txt" href="https://www.gbif.org/species/search?q=${encodeURIComponent(x.la)}" target="_blank" rel="noopener">${T('Real records worldwide on GBIF','Tikri įrašai visame pasaulyje, GBIF')} ${goI()}</a></p></div></div></section>`
 speciesReal(x.la)
 if(rec){
  const a=$('#spA'),b=$('#spP'),lab=()=>{b.textContent=a.paused?T('Listen','Klausyti'):T('Stop','Sustabdyti')}
  b.onclick=()=>{a.paused?a.play().catch(()=>{b.textContent=T('Recording unavailable','Įrašo paleisti nepavyko')}):a.pause()}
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
// Which way back: to the station the visitor came from, or to the list.
const backTo=from=>{const s=REAL.st[from];return /^bw\d+$/.test(from||'')?`<a class="back" href="#map?s=${from}">${ico('back')} ${s?cityName(s):T('Back to the station','Atgal į stotį')}</a>`:`<a class="back" href="#learn?to=ch-lib">${ico('back')} ${T('All species','Visos rūšys')}</a>`}
// Fresh recordings of one species from different stations. Each one leads to its station on the map.
async function speciesReal(sci){
 const box=$('#spReal');if(!box)return
 box.innerHTML=`<p class="soft" role="status">${T('Looking for recordings…','Ieškome įrašų…')}</p>`
 let l=[]
 try{
  const a=await rq(`{x:species(scientificName:${JSON.stringify(sci)}){id}}`)
  if(a.x){const d=await rq(`{detections(first:80,speciesId:"${a.x.id}",validSoundscape:true,period:{count:7,unit:"day"}){nodes{${CLIPQ}}}}`),seen=new Set();l=d.detections.nodes.filter(x=>okClip(x)&&x.station?.id).sort((x,y)=>y.confidence-x.confidence).filter(x=>!seen.has(x.station.id)&&seen.add(x.station.id)).slice(0,5)}
 }catch(e){}
 if(!box.isConnected)return
 if(!l.length){box.innerHTML=`<p class="soft">${T('Public stations did not record this species in the last seven days, or they do not answer now.','Per paskutines septynias dienas viešos stotys šios rūšies neįrašė arba dabar neatsako.')}</p>`;return}
 box.innerHTML=`<ul class="spRow">${l.map((d,i)=>{const s=realAdd(d.station);return `<li><button type="button" class="play" data-hear="${i}" aria-expanded="false" aria-label="${T('Hear the recording','Klausyti įrašo')}: ${s.name}">${PLAY}</button><a href="#map?s=${s.id}"><b>${s.name}</b><br><span class="soft">${T(s.cen,s.clt)}, ${dayName(s,Date.parse(d.timestamp)/HOUR)}</span></a>${goI()}</li>`}).join('')}</ul>`
 box.querySelectorAll('[data-hear]').forEach(q=>q.onclick=()=>{const li=q.closest('li'),was=li.nextElementSibling?.classList.contains('clipL');box.querySelectorAll('.clipL').forEach(x=>x.remove());box.querySelectorAll('[data-hear]').forEach(x=>{x.setAttribute('aria-expanded','false');x.innerHTML=PLAY});clipStop();if(was)return;q.setAttribute('aria-expanded','true');q.innerHTML=ico('close');const n=document.createElement('li');n.className='clipL';li.after(n);clipCard(n,l[q.dataset.hear]).play()})
}
// A species that real stations name but the field guide does not describe yet.
async function realSpecies(sci,from){
 sci=clean(sci)
 main.innerHTML=`<div class="wrap" style="padding-top:20px">${backTo(from)}</div><section class="wrap band" style="padding-top:20px"><div class="spg"><div class="stack" style="gap:32px"><div><h1 class="page" id="rsN">${sci}</h1><p class="lead lat" style="margin-top:14px">${sci}</p></div><div id="rsT"></div><p><a class="txt" href="https://www.gbif.org/species/search?q=${encodeURIComponent(sci)}" target="_blank" rel="noopener">${T('Records worldwide on GBIF','Įrašai visame pasaulyje, GBIF')} ${goI()}</a></p></div><div class="stack" style="gap:36px;justify-items:stretch"><div id="spPh"></div><div class="stack s" style="justify-items:stretch"><h2 class="h3">${T('Real recordings this week','Tikri šios savaitės įrašai')}</h2><div id="spReal"></div></div></div></div></section>`
 speciesReal(sci)
 try{
  const x=(await rq(`{x:species(scientificName:${JSON.stringify(sci)}){commonName scientificName imageUrl imageCredit imageLicense wikipediaSummary wikipediaUrl translations(locale:"lt"){commonName wikipediaSummary wikipediaUrl}}}`)).x
  if(!x||!$('#rsN'))return
  const t=x.translations?.[0],lt=LANG.now==='lt',sum=lt&&t?.wikipediaSummary?t.wikipediaSummary:x.wikipediaSummary,u=airURL(lt&&t?.wikipediaSummary?t.wikipediaUrl:x.wikipediaUrl)
  $('#rsN').textContent=realName(x);document.title='ETERIS · '+realName(x)
  $('#rsT').innerHTML=`${lt?`<p class="soft">Angliškai: ${clean(x.commonName)}</p>`:''}${sum?`<p style="margin-top:14px"${lt&&!t?.wikipediaSummary?' lang="en"':''}>${escET(obsText(sum)).slice(0,700)}</p><p class="soft" style="margin-top:10px">${u?`<a href="${escET(u)}" target="_blank" rel="noopener">Wikipedia</a>`:'Wikipedia'}, CC BY-SA</p>`:''}`
  const im=airURL(x.imageUrl);if(im)$('#spPh').innerHTML=`<figure><img class="ph" src="${escET(im)}" alt="${realName(x)}"><figcaption class="soft" style="margin-top:10px">${T('Photo','Nuotrauka')}: ${escET(obsText(x.imageCredit))} ${escET(obsText(x.imageLicense))}</figcaption></figure>`
 }catch(e){}
}
// ---------- Listen ----------
async function listenView(){
 main.innerHTML=`<section class="wrap pageHead"><h1 class="page">${T('Listen to the air','Paklausyk oro')}</h1><p class="lead">${T('Real recordings from public stations, a few minutes or hours old. A computer named each one, so it can be wrong.','Tikri įrašai iš viešų stočių, padaryti prieš kelias minutes ar valandas. Rūšis atpažino kompiuteris, todėl gali pasitaikyti klaidų.')}</p>${realTag()}</section>
 <section class="wrap"><div id="lsClip" class="figure"></div></section>
 <section class="wrap band"><div class="two l"><div class="stack"><h2>${T('Choose a place','Pasirink vietą')}</h2><p class="soft">${T('Open a station, pick an hour and hear what it noticed.','Atverk stotį, pasirink valandą ir išgirsk, ką ji pastebėjo.')}</p><a class="ghost" href="#map">${T('Find any city on the map','Rasti bet kurį miestą žemėlapyje')}</a></div><div id="lsList"></div></div></section>
 <section class="mist"><div class="wrap band"><div class="two l"><h2>${T('Other ways to listen','Kiti būdai klausyti')}</h2><ul class="rows">${[['#learn?to=ch-lib',T('Learn three voices first','Pirmiausia išmok tris balsus'),T('Reference recordings you can slow down.','Pavyzdiniai įrašai, kuriuos galima sulėtinti.')],['#radio',T('Browse stations by country','Stotys pagal šalį'),T('A list with filters by species, period and confidence.','Sąrašas su rūšies, laikotarpio ir patikimumo filtrais.')],['#live',T('Play your own stream','Įjunk savo transliaciją'),T('For people who already run a microphone.','Tiems, kurie jau turi savo mikrofoną.')]].map(([h,t,p])=>`<li><a href="${h}" style="grid-template-columns:minmax(0,1fr) 28px"><span><span class="h3" style="display:block;margin-bottom:6px">${t}</span><span class="soft">${p}</span></span>${goI()}</a></li>`).join('')}</ul></div></div></section>`
 clipNow($('#lsClip'),{fallback:recFallback(),none:()=>$('.pageHead .realT')?.remove()})
 const box=$('#lsList');box.innerHTML=`<p class="soft" role="status">${T('Reading public stations around the world…','Skaitomos viešos stotys visame pasaulyje…')}</p>`
 try{await loadCities()}catch(e){}
 if(!box.isConnected)return
 const l=[...REAL.list].sort((a,b)=>(b.now?.birds??0)-(a.now?.birds??0))
 box.innerHTML=l.length?`<p class="soft" style="text-align:right;max-width:none">${T('Calls in the last hour','Balsai per paskutinę valandą')}</p><ul class="sList">${l.slice(0,12).map(s=>`<li><a class="sA" href="#map?s=${s.id}"><b>${cityName(s)}</b><span class="v">${s.now?.birds??'–'}</span><span class="soft wide">${countryName(s)}, ${localClock(s,Date.now()/HOUR)}</span></a></li>`).join('')}</ul>`:`<p class="soft">${T('The public stations do not answer now.','Viešos stotys dabar neatsako.')}</p>`
}
function rangeOnly(sp){return `<svg viewBox="0 25 1000 400" role="img" aria-label="${T('Range map','Paplitimo žemėlapis')}"><g class="rmLand">${Object.entries(worldPaths).filter(([n])=>n!=='Antarctica'&&n!=='Fr. S. Antarctic Lands').map(([,d])=>`<path d="${d}"/>`).join('')}</g>${['intro','winter','breed','native'].filter(g=>sp[g]?.length).map(g=>rangeGroup(sp[g],rmLegend[g][1])).join('')}</svg>`}

// ---------- Take part ----------
const ISSUE='https://github.com/mariusasmantavicius-commits/eteris-web/issues/new'
function joinView(){
 const row=(t,p,h)=>`<li><a href="${h}"${h[0]==='#'?'':' target="_blank" rel="noopener"'}><span class="h3">${t}</span><span class="soft">${p}</span>${goI()}</a></li>`
 main.innerHTML=`<section class="wrap pageHead"><h1 class="page" style="max-width:15ch">${T('Help fill in the map','Padėk užpildyti žemėlapį')}</h1><p class="lead">${T('Pick what fits you today. No account needed.','Pasirink, kas šiandien tinka tau. Paskyros nereikia.')}</p></section>
 <section class="wrap"><ul class="rows">
 ${row(T('I have two minutes','Turiu dvi minutes'),T('Listen to one recording and say whether the computer is right.','Paklausyk vieno įrašo ir pasakyk, ar kompiuteris teisus.'),'#listen')}
 ${row(T('I teach a class','Mokau klasę'),T('A 45-minute lesson, ready to print.','45 minučių pamoka, paruošta spausdinti.'),'#lesson')}
 ${row(T('I have a question about a place','Turiu klausimą apie vietą'),T('Turn it into a small study plan to share.','Sudaryk nedidelį tyrimo planą ir juo pasidalyk.'),'#network')}
 ${row(T('I have a place for a station','Turiu vietą stočiai'),T('A balcony or a schoolyard is enough. See first what data exists.','Užtenka balkono ar mokyklos kiemo. Pirmiausia pažiūrėk, kokių duomenų jau yra.'),'#coverage')}
 ${row(T('I like to build things','Mėgstu gaminti pats'),T('Print the case, choose sensors, see the cost.','Atsispausdink korpusą, išsirink jutiklius, pamatyk kainą.'),'#build')}
 ${row(T('I work for a city, a museum or a fund','Dirbu savivaldybėje, muziejuje ar fonde'),T('What a first pilot needs, and who does what.','Ko reikia pirmam bandymui ir kas už ką atsako.'),'#pilot')}
 </ul></section>
 <section class="wrap band" id="mine" style="padding-bottom:0"></section>
 <section class="wrap band"><div class="two l"><h2>${T('What happens to your answer','Kas nutinka tavo atsakymui')}</h2><dl class="facts">${[
 [T('Why does it help me?','Kuo tai naudinga man?'),T('You learn to recognise voices around you, and you see the sound that you hear.','Išmoksti atpažinti aplinkinius balsus ir matai garsą, kurį girdi.')],
 [T('Why does it help others?','Kuo tai naudinga kitiems?'),T('Computers confuse similar voices. Answers from people show which names need a second look.','Kompiuteris painioja panašius balsus. Žmonių atsakymai parodo, kuriuos pavadinimus reikia patikrinti.')],
 [T('Where does it go?','Kur jis patenka?'),T('First it stays only on your device. If you choose to send it, it becomes a public note on GitHub that anyone can read.','Pirmiausia jis lieka tik tavo įrenginyje. Jei nuspręsi siųsti, jis taps viešu įrašu „GitHub“ svetainėje, kurį gali perskaityti visi.')],
 [T('Who uses it?','Kas juo naudosis?'),T('The two students who build ETERIS read the notes. There is no expert panel yet. BirdWeather and the station owner do not get your answer automatically.','Įrašus skaito du studentai, kurie kuria ETERIS. Ekspertų grupės dar nėra. „BirdWeather“ ir stoties savininkas tavo atsakymo automatiškai negauna.')],
 [T('How will I know?','Kaip sužinosiu?'),T('GitHub sends you a message when somebody answers your note.','„GitHub“ praneš, kai kas nors atsakys į tavo įrašą.')]].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div></section>
 <section class="wrap band" style="padding-top:0"><h2 style="margin-bottom:clamp(40px,5vw,72px)">${T('How a new station starts','Kaip atsiranda nauja stotis')}</h2><ol class="steps"><li><h3>${T('See what exists','Pažiūrėk, kas jau yra')}</h3><p class="soft">${T('A public station nearby may already answer your question.','Galbūt į tavo klausimą jau atsako netoliese esanti vieša stotis.')}</p><a class="txt" href="#station">${T('Check a station','Patikrinti stotį')}</a></li><li><h3>${T('Add only what is missing','Pridėk tik tai, ko trūksta')}</h3><p class="soft">${T('Borrow, reuse or build the one instrument that is missing.','Pasiskolink, panaudok turimą arba pasigamink tik tą prietaisą, kurio trūksta.')}</p><a class="txt" href="#build">${T('Build a station','Pasigaminti stotį')}</a></li><li><h3>${T('Share with care','Dalykis atsakingai')}</h3><p class="soft">${T('You decide what is public. Speech and private places stay out.','Tu sprendi, kas vieša. Pokalbiai ir privačios vietos neskelbiami.')}</p><a class="txt" href="#account">${T('Try the owner settings','Išbandyti savininko nustatymus')}</a></li></ol></section>
 <section class="joinB"><div class="wrap band"><div class="two l"><h2>${T('Have a place or an idea?','Turi vietą ar idėją?')}</h2><div class="stack"><p class="lead">${T('Write to us on GitHub. It is public, so leave out private details.','Parašyk mums „GitHub“ svetainėje. Įrašas viešas, todėl nerašyk privačių duomenų.')}</p><div class="acts"><a class="btn" href="${ISSUE}" target="_blank" rel="noopener">${T('Write to the team','Parašyti komandai')}</a></div></div></div></div></section>
 <section class="wrap band"><div class="two l"><h2>${T('More tools','Daugiau įrankių')}</h2><ul class="rows">${[['#trial',T('Test a change','Išbandyti pokytį'),T('Compare before and after, with a place that stays the same.','Palygink, kas buvo prieš ir po, su vieta, kuri nesikeitė.')],['#actions',T('Record a decision','Užrašyti sprendimą'),T('Note who checks the finding and when to measure again.','Pasižymėk, kas tikrina išvadą ir kada matuoti vėl.')],['#recorder',T('Connect a recorder','Prijungti įrašymo įrangą'),T('Keep a private archive with BirdNET-Go.','Kaupk privatų archyvą su „BirdNET-Go“.')],['#library',T('Example archive','Pavyzdinis archyvas'),T('See what a shared record of detections could look like.','Pažiūrėk, kaip galėtų atrodyti bendras įrašų archyvas.')],['#example',T('A worked example','Išsamus pavyzdys'),T('Real data from six cities: do louder hours have fewer bird calls?','Tikri šešių miestų duomenys: ar triukšmingesnėmis valandomis mažiau paukščių balsų?')],['#layers',T('Satellite and sensor layers','Palydovų ir jutiklių sluoksniai'),T('Night light, haze, rain radar and dust sensors on one map.','Naktinės šviesos, migla, lietaus radaras ir dulkių jutikliai viename žemėlapyje.')],['#tune',T('Station examples','Stočių pavyzdžiai'),T('A late station, a silent one, and when evidence is not enough.','Vėluojanti stotis, tylinti stotis ir atvejis, kai duomenų per mažai.')]].map(([h,t,p])=>`<li><a href="${h}" style="grid-template-columns:minmax(0,1fr) 28px"><span><span class="h3" style="display:block;margin-bottom:6px">${t}</span><span class="soft">${p}</span></span>${goI()}</a></li>`).join('')}</ul></div></section>`
 drawMine();if(curRoute().p.to)document.getElementById(curRoute().p.to)?.scrollIntoView()
}
function drawMine(){
 const l=checks(),box=$('#mine');if(!box)return
 box.innerHTML=l.length?`<div class="two l"><div class="stack"><h2>${T('Your answers','Tavo atsakymai')}</h2><p class="soft">${T(`${l.length} on this device.`,`Šiame įrenginyje: ${l.length}.`)}</p></div><div class="stack" style="justify-items:stretch"><ul class="spRow">${l.slice(-6).reverse().map(c=>`<li><span style="flex:1;padding:10px 0"><b>${clean(c.name)}</b><br><span class="soft">${clean(c.stationName)}, ${clean(c.when.slice(0,10))}</span></span><span class="soft">${T(...(ANS[c.answer]||ANS.unsure))}</span></li>`).join('')}</ul><div class="acts"><a class="btn" href="${checkIssue(l)}" target="_blank" rel="noopener">${T('Send to the team','Siųsti komandai')}</a><button type="button" class="ghost" id="mCsv">CSV</button><button type="button" class="ghost" id="mClr">${T('Delete from this device','Ištrinti iš įrenginio')}</button></div></div></div>`:''
 box.hidden=!l.length;if(!l.length)return
 $('#mCsv').onclick=()=>save('eteris-my-answers.csv',[['detection_id','time','station','station_name','species','scientific','computer_certainty','my_answer','recording'],...l.map(c=>[c.id,c.when,c.station,c.stationName,c.name,c.sci,c.certainty,c.answer,c.url])].map(r=>r.map(obsCsvCell).join(',')).join('\n'))
 let sure=0;$('#mClr').onclick=e=>{if(!sure){sure=1;e.target.textContent=T('Tap again to delete','Paspausk dar kartą ir bus ištrinta');return}saveChecks([]);drawMine()}
}
function lessonView(){
 const steps=[[5,T('Choose a question. Is it harder to hear birds in a noisy place?','Pasirinkite klausimą. Ar triukšmingoje vietoje paukščius sunkiau išgirsti?')],[10,T('Listen to the three examples below. How do their rhythms differ? They are separate recordings, not observations from your town.','Paklausykite trijų pavyzdžių. Kuo skiriasi jų ritmas? Tai atskiri įrašai, o ne jūsų miesto stebėjimai.')],[15,T('Compare two places, five minutes in each. Note the voices you hear and the background noise. Do not count voices as separate birds.','Palyginkite dvi vietas po 5 minutes. Užrašykite, kokius balsus ir kokį triukšmą girdite. Vienas paukštis gali atsiliepti kelis kartus, todėl paukščių pagal balsus neskaičiuokite.')],[10,T('Discuss how wind, traffic or another time of day could have changed the result.','Aptarkite, kaip vėjas, eismas ar skirtingas paros laikas galėjo pakeisti rezultatą.')],[5,T('Name one thing you noticed and one thing to check again.','Pasakykite, ką pastebėjote ir ką reikėtų patikrinti dar kartą.')]]
 const fields=[T('Our question','Tyrimo klausimas'),T('Place A','Vieta A'),T('Place B, to compare','Palyginimo vieta B'),T('Date, time and duration','Data, laikas ir trukmė'),T('What did you hear at A and B?','Ką girdėjote A ir B?'),T('What could have changed the result?','Kas galėjo paveikti rezultatą?'),T('What will you check again?','Ką tikrinsite dar kartą?')]
 main.innerHTML=`<div class="wrap" style="padding-top:20px"><a class="back" href="#join">${ico('back')} ${T('Take part','Prisidėti')}</a></div><section class="wrap pageHead" style="padding-top:12px"><h1 class="page">${T('A 45-minute listening lesson','45 minučių klausymosi pamoka')}</h1><p class="lead">${T('For any class that can sit still for five minutes. You need paper and a clock.','Tinka visiems, kurie gali penkias minutes pabūti tyliai. Reikia popieriaus ir laikrodžio.')}</p></section>
 <section class="wrap"><ol class="facts">${steps.map(([m,t])=>`<li style="display:grid;grid-template-columns:minmax(90px,150px) minmax(0,1fr);gap:28px;padding:22px 0;border-bottom:1px solid var(--line)"><span class="soft">${m} ${T('min','min.')}</span><span style="font-size:18px;max-width:62ch">${t}</span></li>`).join('')}</ol></section>
 <section class="wrap band"><div class="two l"><div class="stack"><h2>${T('Three examples to hear','Trys pavyzdžiai paklausyti')}</h2><p class="soft">${T('Reference recordings, made elsewhere.','Pavyzdiniai įrašai, padaryti kitur.')} <a href="wildlife/CREDITS.txt">${T('Credits','Autorystė')}</a></p></div><ul class="spRow">${RECS.map((r,i)=>`<li>${playBtn(i)}<a href="#species?id=${r[0]}"><b>${spName(r[0])}</b><br><em>${SP[r[0]].la}</em></a></li>`).join('')}</ul></div></section>
 <section class="mist"><div class="wrap band"><div class="two l"><div class="stack"><h2>${T('Worksheet','Darbo lapas')}</h2><p class="lead">${T('Fill it in here or print it empty. It stays on your device. Leave out personal details.','Užpildyk čia arba išspausdink tuščią. Jis lieka tavo įrenginyje. Nerašyk asmeninių duomenų.')}</p></div><form id="wsh" class="stack" style="justify-items:stretch">${fields.map(f=>`<label class="f">${f}<input type="text" maxlength="180"></label>`).join('')}<div class="acts"><button class="btn">${T('Download worksheet','Atsisiųsti darbo lapą')}</button><button type="button" class="ghost" onclick="print()">${T('Print','Spausdinti')}</button><span role="status" id="wsM"></span></div></form></div></div></section>`
 bindPlays(main)
 $('#wsh').onsubmit=e=>{e.preventDefault();save(T('ETERIS-worksheet.txt','ETERIS-pamoka.txt'),'ETERIS · '+T('45-minute lesson','45 min. pamoka')+'\n\n'+steps.map(([m,t])=>m+' min. '+t).join('\n')+'\n\n'+[...e.target.querySelectorAll('input')].map((x,i)=>fields[i]+': '+(x.value||'____________________')).join('\n\n'));$('#wsM').textContent=T('Saved.','Išsaugota.')}
}

// ---------- a worked example with real data ----------
// The results below were read from the public stations once, with the same code that runs in Patterns. Each row links to
// its fixed days, so anyone can read them again. EXAMPLE is in example-data.js.
function workedExample(){
 const E=EXAMPLE,L=E.rows,x=v=>(v+1)/2*100,lab=r=>power(r.sure?r.rest:0)?powerWord(r.rest):r.sure?T('Barely visible','Vos matomas'):T('No clear link','Aiškaus ryšio nėra')
 main.innerHTML=`<div class="wrap" style="padding-top:20px"><a class="back" href="#research">${ico('back')} ${T('Data','Duomenys')}</a></div>
 <section class="wrap pageHead" style="padding-top:12px"><h1 class="page" style="max-width:18ch">${T('Do louder hours have fewer bird calls?','Ar garsesnėmis valandomis mažiau paukščių balsų?')}</h1><p class="lead">${T(`Six public stations on six continents, ${E.first} to ${E.last}. We compared the same clock hour on different days, so day and night do not decide the answer.`,`Šešios viešos stotys šešiuose žemynuose, nuo ${E.first} iki ${E.last}. Lyginome tą pačią paros valandą skirtingomis dienomis, todėl atsakymo nelemia diena ir naktis.`)}</p>${realTag()}</section>
 <section class="wrap"><h2 class="h3" style="margin-bottom:24px;max-width:34ch">${E.say?T(...E.say):''}</h2>
 <div class="forest" role="table" aria-label="${T('Correlation of sound level and bird calls at six stations','Garso lygio ir paukščių balsų koreliacija šešiose stotyse')}"><div class="fr hd" aria-hidden="true"><span></span><span class="fx"><i style="left:0">−1</i><i style="left:25%">−0${T('.',',')}5</i><i style="left:50%">0</i><i style="left:75%">0${T('.',',')}5</i><i style="left:100%">1</i></span><span></span></div>${L.map(r=>`<div class="fr" role="row"><span role="cell"><b>${T(r.en,r.lt)}</b><small>${r.name}, ${r.km} km</small></span><span class="fx" role="cell"><u style="left:${x(r.cr[0])}%;width:${x(r.cr[1])-x(r.cr[0])}%"></u><s style="left:${x(r.rest)}%"></s><span class="sr">r ${num(r.rest)}, ${T('range','intervalas')} ${num(r.cr[0])} ${T('to','iki')} ${num(r.cr[1])}</span></span><span role="cell"><b>${lab(r)}</b><small>r = ${num(r.rest)} (${num(r.cr[0])}; ${num(r.cr[1])})</small></span></div>`).join('')}</div>
 <p class="soft" style="margin-top:18px">${T('The square is the correlation r between sound level and bird calls. The line shows how far it could move if other days had been watched. Left of zero: louder hours have fewer calls. When the line crosses zero, the link may be chance.','Kvadratėlis rodo garso lygio ir paukščių balsų koreliaciją r. Linija rodo, kiek ji galėtų pasikeisti, jei būtų stebėtos kitos dienos. Į kairę nuo nulio: garsesnėmis valandomis balsų mažiau. Jei linija kerta nulį, ryšys gali būti atsitiktinis.')}</p></section>
 <section class="wrap band"><div class="two l"><h2>${T('What this can and cannot say','Ką tai gali pasakyti ir ko negali')}</h2><dl class="facts">${[
 [T('Fewer calls, or calls that nobody hears?','Mažiau balsų ar jų tiesiog negirdėti?'),T('This cannot tell them apart. Noise can hide a call from the microphone even when the bird keeps singing.','Šie duomenys to neatskiria. Triukšmas gali paslėpti balsą nuo mikrofono, nors paukštis ir toliau gieda.')],
 [T('Why can the link also point the other way?','Kodėl ryšys gali būti ir priešingas?'),T('Birds are loud too. Where they are the main sound, more calls also mean a louder hour.','Paukščiai irgi garsūs. Kur jie yra pagrindinis garso šaltinis, daugiau balsų reiškia ir garsesnę valandą.')],
 [T('Which birds?','Kokių paukščių?'),T('In London the computer mostly named Eurasian coots, so that row says more about coots than about birds in general.','Londone kompiuteris dažniausiai atpažino laukius, todėl ta eilutė daugiau pasako apie laukius nei apie visus paukščius.')],
 [T('Why does Sydney use only nine days?','Kodėl Sidnėjuje skaičiuojame tik devynias dienas?'),T('This station was moved from Brisbane to Sydney on 17 or 18 December. Mixing both places gave r = −0.57. We noticed the move only after seeing that number, and now the website checks every station for it.','Ši stotis gruodžio 17 arba 18 d. buvo perkelta iš Brisbano į Sidnėjų. Sumaišius abi vietas, išėjo r = −0,57. Perkėlimą pastebėjome tik pamatę šį skaičių, o dabar svetainė tai tikrina kiekvienoje stotyje.')],
 [T('Is it true for the whole city?','Ar tai galioja visam miestui?'),T('No. Each row is one microphone in one place for two weeks or less.','Ne. Kiekviena eilutė yra vienas mikrofonas vienoje vietoje per dvi savaites ar trumpiau.')],
 [T('Is the noise measured well?','Ar triukšmas gerai išmatuotas?'),T('Well enough to say which hours were louder at one place. The sensors are not calibrated, so do not compare places by decibels.','Pakankamai, kad matytume, kurios valandos vienoje vietoje buvo garsesnės. Jutikliai nekalibruoti, todėl vietų pagal decibelus nelygink.')],
 [T('What would settle it?','Kas padėtų atsakyti tiksliau?'),T('Listen to a sample of loud and quiet hours and count what the computer missed. Then make one street quieter and compare it with a street that stays the same.','Paklausyti dalies triukšmingų ir tylių valandų įrašų ir suskaičiuoti, ką kompiuteris praleido. Tada vieną gatvę padaryti tylesnę ir palyginti su gatve, kuri nesikeičia.')]].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div></section>
 <section class="mist"><div class="wrap band"><div class="two l"><div class="stack"><h2>${T('Repeat it yourself','Pakartok pats')}</h2><p class="soft">${T('We chose the stations by a rule set before any result was known.','Stotis pasirinkome pagal taisyklę, kurią nustatėme dar nežinodami rezultatų.')}</p></div><ol class="how">${[
 T('On each continent we took the ETERIS city whose nearest live station with a sound sensor was closest to the centre.','Kiekviename žemyne pasirinkome ETERIS miestą, kuriame veikianti stotis su garso jutikliu yra arčiausiai centro.'),
 T('For every hour of the 14 days we took the mean sound level and the number of bird calls named by the computer. Hours when the station was not working are left out.','Kiekvienai 14 dienų valandai paėmėme vidutinį garso lygį ir kompiuterio atpažintų paukščių balsų skaičių. Valandos, kai stotis neveikė, neskaičiuojamos.'),
 T('From each value we subtracted what is usual for that clock hour at that station, and calculated Pearson’s r.','Iš kiekvienos reikšmės atėmėme tai, kas toje stotyje tą paros valandą įprasta, ir apskaičiavome Pirsono r.'),
 T('Whole days were drawn at random 500 times to get the range.','Intervalui gauti visas dienas atsitiktinai parinkome 500 kartų.')].map(t=>`<li>${t}</li>`).join('')}</ol></div>
 <ul class="rows" style="margin-top:clamp(32px,4vw,56px)">${L.map(r=>`<li><a href="#patterns?s=${r.id}&a=sound_r&b=birds&d=14&e=${E.last}&n=1"><span class="h3">${T(r.en,r.lt)}</span><span class="soft">${r.moved?T(`Open the same days. ${r.on} of ${r.total} hours are used, because the station was moved.`,`Atverti tas pačias dienas. Skaičiuojamos ${r.on} iš ${r.total} valandų, nes stotis buvo perkelta.`):T(`Open the same 14 days. The station worked ${r.on} of ${r.total} hours.`,`Atverti tas pačias 14 dienų. Stotis veikė ${r.on} iš ${r.total} valandų.`)}</span>${goI()}</a></li>`).join('')}</ul>
 <div class="acts" style="margin-top:32px"><button type="button" class="btn" id="exC">${T('Download the results, CSV','Atsisiųsti rezultatus, CSV')}</button><a class="ghost" href="ETERIS-patterns.py" download>${T('Download the script','Atsisiųsti skriptą')}</a></div>
 <p class="soft" style="margin-top:20px">${T(`Read from BirdWeather on ${E.read}. The data belongs to the station owners and BirdWeather, so only the results are kept here. Ask BirdWeather before using their data on a large scale.`,`Duomenys iš „BirdWeather“ perskaityti ${E.read}. Jie priklauso stočių savininkams ir „BirdWeather“, todėl čia saugome tik rezultatus. Prieš naudodamas daug jų duomenų, paklausk „BirdWeather“.`)}</p></div></section>`
 $('#exC').onclick=()=>save('eteris-worked-example.csv',[['station','name','city','km_from_centre','first_day','last_day','hours_worked','hours_total','hours_used','r_all_hours','r_day_night_removed','range95_low','range95_high'],...L.map(r=>[r.id.replace('bw','BirdWeather '),r.name,r.en,r.km,E.first,E.last,r.on,r.total,r.n,r.r,r.rest,r.cr[0],r.cr[1]])].map(q=>q.map(obsCsvCell).join(',')).join('\n'))
}
