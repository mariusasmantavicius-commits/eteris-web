// ETERIS · Atlas layers: what each one shows, where it comes from, at which scales, and how it is drawn.
SIG.pm10={en:'Dust, PM10',lt:'Dulkės, PM10',unit:['µg/m³','µg/m³'],lo:0,hi:120,g:'air',d:0,what:['Particles smaller than 10 thousandths of a millimetre.','Dalelės, mažesnės nei 10 tūkstantųjų milimetro.']}
SIG.no2={en:'Nitrogen dioxide, NO₂',lt:'Azoto dioksidas, NO₂',unit:['µg/m³','µg/m³'],lo:0,hi:80,g:'air',d:0,what:['A gas made mostly by engines and burning fuel.','Dujos, kurių daugiausia išmeta varikliai ir deginamas kuras.']}
SIG.hum={en:'Humidity',lt:'Drėgmė',unit:['%','%'],lo:0,hi:100,g:'air',d:0,what:['How much water the air holds, compared with the most it could hold.','Kiek vandens yra ore, palyginti su didžiausiu galimu kiekiu.']}
const CATS=[['life','Life','Gyvybė'],['waves','Waves','Bangos'],['air','Air','Oras'],['weather','Weather','Orai'],['city','City','Miestas'],['net','Network','Tinklas']]
const BWS=['BirdWeather','https://www.birdweather.com'],OMS=['Open-Meteo','https://open-meteo.com']
// k is how a layer is drawn. net: marks at stations. mod: values of a model on a grid. ras: pictures from satellites or radars.
// lv is the range of scales where it says something, on the scales where the list offers it, t the kind of time it has.
const LAYS={
 birds:{on:[0,1,2,3,4],c:'life',k:'net',g:'life',sig:'birds',n:['Birds','Paukščiai'],d:['Bird calls that listening stations picked up in one hour. One bird can call many times.','Paukščių balsai, kuriuos stotys užfiksavo per valandą. Vienas paukštis gali atsiliepti daug kartų.'],lv:[0,4]},
 species:{on:[0,1,2,3,4],c:'life',k:'net',g:'life',sig:'species',n:['Number of species','Rūšių skaičius'],d:['How many different species a computer named in one hour.','Kiek skirtingų rūšių kompiuteris atpažino per valandą.'],lv:[0,4]},
 way:{on:[0,1,2],c:'life',k:'way',g:'life',t:'cal',n:['Migration routes','Migracijos keliai'],d:['Where tagged birds of 16 species flew, day by day, and where they stopped to rest.','Kur diena po dienos skrido paženklinti 16 rūšių paukščiai ir kur jie sustojo ilsėtis.'],lv:[0,3],src:[['GBIF','https://www.gbif.org']]},
 one:{on:[0,1,2],c:'life',k:'gbif',g:'life',t:'month',n:['One species, by month','Viena rūšis pagal mėnesius'],d:['Where people and institutions have documented this species. More records can also mean more observers.','Kur žmonės ir institucijos užfiksavo šią rūšį. Daugiau įrašų gali reikšti ir tai, kad ten daugiau stebėtojų.'],lv:[0,3]},
 bats:{on:[2,3,4],c:'life',k:'net',g:'life',sig:'bats',n:['Bats','Šikšnosparniai'],d:['Bats that flew past an ultrasonic microphone in one hour. Few public stations can hear them.','Šikšnosparniai, per valandą praskridę pro ultragarsinį mikrofoną. Juos girdi nedaug viešų stočių.'],lv:[0,4]},
 insects:{on:[2,3,4],c:'life',k:'net',g:'life',sig:'insects',n:['Insects','Vabzdžiai'],d:['Singing insects, such as crickets, that a station heard in one hour.','Čirpiantys vabzdžiai, pavyzdžiui, svirpliai, kuriuos stotis išgirdo per valandą.'],lv:[0,4]},
 move:{on:[0,1,2],c:'life',k:'rad',g:'life',t:'radar',n:['Night migration by radar','Naktinė migracija, radarai'],d:['Animals in the air above 64 weather radars, one autumn night by the hour or 59 nights of 2026.'+' Birds are drawn over the radar that counted them, at the height and in the direction it measured. Radars cannot tell species apart.','Gyvūnai ore virš 64 orų radarų: viena rudens naktis kas valandą arba 59 naktys 2026 metais. Paukščiai nupiešti ties tuo radaru, kuris juos suskaičiavo, tame aukštyje ir ta kryptimi, kaip išmatuota. Radaras rūšių neatskiria.'],lv:[0,3],spot:{lon:14,lat:50.5,gz:3.35}},
 sound:{on:[0,1,2,3,4],c:'waves',k:'net',g:'waves',sig:'sound_r',dsig:'sound',n:['Sound','Garsas'],d:['How loud it is around a station. The sensors are not calibrated, so compare hours at one place, not places with each other.','Kiek garsu aplink stotį. Jutikliai nekalibruoti, todėl lygink tos pačios vietos valandas, o ne vietas tarpusavyje.'],lv:[0,4]},
 light:{on:[2,3,4],c:'waves',k:'net',g:'waves',sig:'light_r',dsig:'light',n:['Light at stations','Šviesa prie stočių'],d:['Light that reaches the sensor, day and night together, in the sensor’s own units.','Šviesa, pasiekianti jutiklį dieną ir naktį, paties jutiklio vienetais.'],lv:[0,4]},
 glow:{on:[0,1,2],c:'waves',k:'ras',g:'waves',t:'none',n:['City lights from space','Miestų šviesos iš kosmoso'],d:['Lamps and buildings seen by a satellite, clouds and moonlight removed. One picture from 2016. It is not the brightness on the ground.','Palydovo matomos lempos ir pastatai be debesų ir mėnesienos. Viena 2016 m. nuotrauka. Tai nėra šviesumas prie žemės.'],lv:[0,3],ras:()=>['https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_Black_Marble/default/2016-01-01/GoogleMapsCompatible_Level8/{z}/{y}/{x}.png',8,.9],src:[['NASA Black Marble','https://earthdata.nasa.gov']]},
 radio:{on:[3,4],c:'waves',k:'net',g:'waves',sig:'none',dsig:'rwifi',demo:1,n:['Radio waves','Radijo bangos'],d:['The strength of the 2.4 GHz band used by Wi-Fi and Bluetooth, relative to the receiver.','2,4 GHz juostos, kurią naudoja „Wi-Fi“ ir „Bluetooth“, stiprumas imtuvo atžvilgiu.'],lv:[0,4]},
 pm:{on:[0,1,2,3],c:'air',k:'mod',g:'air',sig:'pm',api:'a',f:'pm2_5',n:['Fine dust, PM2.5','Smulkios dulkės, PM2.5'],d:['Fine dust near the ground, calculated by the Copernicus air quality model.','Smulkios dulkės prie žemės, apskaičiuotos „Copernicus“ oro kokybės modeliu.'],lv:[0,3]},
 pm10:{on:[1,2,3],c:'air',k:'mod',g:'air',sig:'pm10',api:'a',f:'pm10',n:['Dust, PM10','Dulkės, PM10'],d:['Coarser dust, including desert dust, calculated by the Copernicus air quality model.','Stambesnės dulkės, tarp jų ir dykumų, apskaičiuotos „Copernicus“ oro kokybės modeliu.'],lv:[0,3]},
 no2:{on:[1,2,3],c:'air',k:'mod',g:'air',sig:'no2',api:'a',f:'nitrogen_dioxide',n:['Nitrogen dioxide, NO₂','Azoto dioksidas, NO₂'],d:['A gas from engines and burning fuel, calculated by the Copernicus air quality model.','Variklių ir deginamo kuro dujos, apskaičiuotos „Copernicus“ oro kokybės modeliu.'],lv:[0,3]},
 haze:{on:[0,1],c:'air',k:'ras',g:'air',t:'day',n:['Haze from space','Migla iš kosmoso'],d:['Particles in the whole column of air, measured by a satellite in daylight. This is different from dust at street level.','Dalelės visame oro stulpe, kurias dieną išmatuoja palydovas. Tai ne tas pats, kas dulkės gatvėje.'],lv:[0,2],ras:()=>[`https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/MODIS_Combined_Value_Added_AOD/default/${obsDay(AT.dd)}/GoogleMapsCompatible_Level6/{z}/{y}/{x}.png`,6,.85],src:[['NASA MODIS','https://earthdata.nasa.gov']]},
 temp:{on:[0,1,2,3],c:'weather',k:'mod',g:'air',sig:'temp',api:'w',f:'temperature_2m',n:['Temperature','Temperatūra'],d:['Air temperature two metres above the ground, from weather models. Orange is above zero, blue below.','Oro temperatūra dviejų metrų aukštyje pagal orų modelius. Oranžinė rodo šilumą, mėlyna šaltį.'],lv:[0,3]},
 wind:{on:[0,1,2,3],c:'weather',k:'mod',g:'air',sig:'wind',api:'w',f:'wind_speed_10m',n:['Wind','Vėjas'],d:['Wind ten metres above the ground, from weather models. The arrow points where the air is going.','Vėjas dešimties metrų aukštyje pagal orų modelius. Rodyklė rodo, kur oras juda.'],lv:[0,3]},
 hum:{on:[2,3],c:'weather',k:'mod',g:'air',sig:'hum',api:'w',f:'relative_humidity_2m',n:['Humidity','Drėgmė'],d:['Relative humidity two metres above the ground, from weather models.','Santykinė drėgmė dviejų metrų aukštyje pagal orų modelius.'],lv:[0,3]},
 rain:{on:[1,2,3],c:'weather',k:'ras',g:'air',t:'rain',n:['Rain radar','Lietaus radaras'],d:['Rain and snow seen by weather radars in the last two hours. Large parts of the world have no radar.','Lietus ir sniegas, kuriuos per paskutines dvi valandas matė orų radarai. Daug kur pasaulyje radarų nėra.'],lv:[0,3],ras:()=>RAINF?.length?[RAINH+RAINF[AT.rf??RAINF.length-1].path+'/256/{z}/{x}/{y}/2/1_1.png',7,.8]:null,src:[['RainViewer','https://www.rainviewer.com']]},
 parks:{on:[3,4],c:'city',k:'base',g:'waves',t:'none',n:['Parks and trees','Parkai ir medžiai'],d:['Green places drawn by OpenStreetMap volunteers.','Žaliosios vietos, kurias pažymėjo „OpenStreetMap“ savanoriai.'],lv:[3,4]},
 water:{on:[3,4],c:'city',k:'base',g:'air',t:'none',n:['Water','Vanduo'],d:['Rivers, lakes and the sea.','Upės, ežerai ir jūra.'],lv:[2,4]},
 built:{on:[4],c:'city',k:'base',g:'ink',t:'none',n:['Buildings','Pastatai'],d:['How densely a place is built.','Kiek tankiai vieta užstatyta.'],lv:[4,4]},
 roads:{on:[3,4],c:'city',k:'base',g:'ink',t:'none',n:['Streets','Gatvės'],d:['Main and local streets, where most traffic noise begins.','Pagrindinės ir vietinės gatvės, iš kurių sklinda daugiausia eismo triukšmo.'],lv:[3,4]},
 stations:{on:[0,1,2,3,4],c:'net',k:'cov',g:'waves',t:'none',n:['Listening stations','Klausymosi stotys'],d:['Every public BirdWeather station that reported within a day. Zoom in to see them one by one.','Visos viešos „BirdWeather“ stotys, kurios per parą atsiuntė duomenų. Priartink ir pamatysi kiekvieną.'],lv:[0,4]},
 gaps:{on:[0,1],c:'net',k:'gap',g:'life',t:'none',n:['Where nobody listens','Kur niekas neklauso'],d:['The darker the land, the farther the closest BirdWeather station. Distances are rounded, and other networks may work there.','Kuo tamsesnė sausuma, tuo toliau artimiausia „BirdWeather“ stotis. Atstumai apytiksliai, ten gali veikti ir kiti tinklai.'],lv:[0,1]},
 eteris:{on:[0,1,2,3],c:'net',k:'net',g:'life',sig:'none',dsig:'birds',demo:1,n:['ETERIS stations (planned)','ETERIS stotys (planuojamos)'],d:[`The ${NET.length} stations of the ETERIS idea. None of them stands yet, every value is simulated.`,`ETERIS idėjos stotys: ${NET.length}. Nė viena dar nestovi, visos reikšmės simuliuotos.`],lv:[0,4]}
}
const outlineOk=k=>['net','mod','ras'].includes(LAYS[k]?.k)&&!LAYS[k].demo
const laySig=(k,real)=>{const L=LAYS[k];return real?L.sig:L.dsig||L.sig}
const layReal=k=>LAYS[k]?.demo?false:atMode()==='real'
const layName=k=>T(LAYS[k].n[0],LAYS[k].n[1])
const PXS=[6,9,13,17,22,27],PXR=[10,15,20,25,31,38]

// ---------- choosing ----------
function atLay(k,o={}){
 const was=AT.auto;atDid('look');atStop();AT.hand=null;AT.auto=0;AT.pin=null;const L=LAYS[k]
 // A second choice joins the first where both can be drawn. A third takes the place of the second.
 if(k&&k===AT.lay&&!o.on){AT.lay=AT.lay2;AT.lay2=''}else if(k===AT.lay2&&k)AT.lay2='';else if(k&&AT.lay&&AT.lay!==k&&!o.on&&!was&&outlineOk(k)&&outlineOk(AT.lay))AT.lay2=k;else{AT.lay=k;if(AT.lay2===k)AT.lay2='';if(AT.lay2&&!outlineOk(k))AT.lay2=''}
 if(AT.lay)AT.cat=LAYS[AT.lay].c
 if(AT.dm&&AT.lay&&!LAYS[AT.lay].demo){AT.dm=0;APP.mode='real';if(AT.s&&!/^bw/.test(AT.s))AT.s=AT.s2=''} // a simulated layer does not leave the others simulated
 if(L?.demo&&AT.lay===k){if(atMode()!=='demo')AT.dm=1;APP.mode='demo';if(AT.s&&/^bw/.test(AT.s))AT.s=AT.s2=''}
 if(k==='one'&&!AT.sp){AT.panel='species'}else if(AT.panel==='species'&&k!=='one'||AT.panel==='listen'||AT.panel==='help')AT.panel=''
 if(!AT.lay){AT.h=null;AT.rf=null}
 AT.right=true;atAll()
 if(k==='way'&&AT.lay===k&&AT.v!=='data'){if(WY.state==='done')wayFit();else wayLoad().then(()=>AT.lay==='way'&&wayFit())}
 if(L?.spot&&AT.lay===k&&AT.lvl<1&&AT.v!=='data')atGo(spotCam(L))
}
function atLay2(k){atStop();AT.lay2=AT.lay2===k?'':k;atAll()}
function atClear(){atStop();clipStop();AT.hand=null;AT.auto=0;AT.noAuto=1;Object.assign(AT,{pin:null,ws:'',ws2:'',wj:'',wj2:'',lay:'',lay2:'',s:'',s2:'',at:null,panel:'',sp:null,mon:null,h:null,area:null,cat:'',dm:0});APP.mode='real';atTwinOff();atAll();atSize()}
function atAll(){atLeft();atPanel();atTime();EN?.night(nightHour());atBase();atNeed();atDraw();atLegend();atOut();atSave();atTilt()}
function atSource(m){if(m===atMode()&&!AT.dm)return;atStop();AT.dm=0;APP.mode=m;AT.s=AT.s2='';AT.h=null;if(m==='real'&&LAYS[AT.lay]?.demo)AT.lay='';atAll()}

// ---------- the list on the left ----------
function atLeft(){
 const el=$('#atL');if(!el)return
 $('#at').toggleAttribute('data-shut',!AT.left)
 if(!AT.left){el.innerHTML=`<button type="button" class="opL" id="lO">${T('Layers','Sluoksniai')}</button>`;$('#lO').onclick=()=>{AT.left=true;if(atSlim())AT.right=false;atLeft();atPanel();atSize();$('#atL button')?.focus()};return}
 if(cyOn())return cyLeft(el)
 const here=k=>LAYS[k].on.includes(AT.lvl)||k===AT.lay||k===AT.lay2
 const row=k=>{const L=LAYS[k],on=k===AT.lay,two=k===AT.lay2,far=AT.lvl<L.lv[0]||AT.lvl>L.lv[1]||!here(k),add=AT.lay&&!on&&!two&&outlineOk(k)&&outlineOk(AT.lay)
  return `<li class="g-${L.g}${far?' far':''}" data-k="l-${k}"><button type="button" data-lay="${k}" aria-pressed="${on||two}"><i class="${on?'on':two?'two':''}"></i><span>${layName(k)}${k==='one'&&AT.sp?`<small>${AT.sp.name||AT.sp.sci}</small>`:''}</span></button>${add?`<button type="button" class="ad" data-add="${k}" title="${T('Compare on the same map','Palyginti tame pačiame žemėlapyje')}" aria-label="${T('Compare with','Palyginti:')} ${layName(k)}">+</button>`:''}</li>`}
 const cats=CATS.map(([c,e,l])=>{const all=Object.keys(LAYS).filter(k=>LAYS[k].c===c),now=all.filter(here),rest=all.filter(k=>!here(k)),more=AT.more===c;return {c,e,l,now,rest,more}}).filter(x=>x.now.length)
 if(AT.cat&&!cats.some(x=>x.c===AT.cat))AT.cat=AT.lay?LAYS[AT.lay].c:''
 flip(el,()=>{el.innerHTML=`<ul class="cats">${cats.map(({c,e,l,now,rest,more})=>{const open=AT.cat===c,has=[AT.lay,AT.lay2].some(k=>LAYS[k]?.c===c);return `<li${open?' class="open"':''} data-k="c-${c}"><button type="button" class="cat" data-cat="${c}" aria-expanded="${open}">${T(e,l)}${has&&!open?'<i></i>':''}</button>${open?`<ul class="lays">${now.map(row).join('')}${more?rest.map(row).join(''):''}${rest.length?`<li data-k="l-more-${c}"><button type="button" class="txt mo" data-more="${c}" aria-expanded="${more}">${more?T('Only this scale','Tik šis mastelis'):T(`${rest.length} more at other scales`,`Kituose masteliuose dar ${rest.length}`)}</button></li>`:''}</ul>`:''}</li>`}).join('')}</ul>
 <div class="lF" data-k="c-foot"><button type="button" class="cat${AT.panel==='listen'?' on':''}" id="lL">${T('Listen','Klausyk')} ${ico('ear')}</button><button type="button" class="lX" id="lX" aria-label="${T('Hide the layers','Slėpti sluoksnius')}">${ico('left')}</button>${AT.lay||AT.s||AT.at?`<button type="button" class="txt" id="lC">${T('Clear all','Išvalyti viską')}</button>`:''}</div>`})
 el.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{AT.cat=AT.cat===b.dataset.cat?'':b.dataset.cat;atLeft();$(`#atL [data-cat="${b.dataset.cat}"]`).focus()})
 el.querySelectorAll('[data-lay]').forEach(b=>b.onclick=()=>{atLay(b.dataset.lay);$(`#atL [data-lay="${b.dataset.lay}"]`)?.focus()})
 el.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{atLay2(b.dataset.add);$(`#atL [data-lay="${b.dataset.add}"]`)?.focus()})
 el.querySelectorAll('[data-more]').forEach(b=>b.onclick=()=>{AT.more=AT.more===b.dataset.more?'':b.dataset.more;atLeft();$(`#atL [data-more="${b.dataset.more}"]`)?.focus()})
 $('#lX').onclick=()=>{AT.left=false;atLeft();atSize();$('#lO').focus()}
 $('#lL').onclick=()=>atListen();const c=$('#lC');if(c)c.onclick=()=>{atClear();$('#atL [data-cat]').focus()}
}

// ---------- data on request ----------
const atSet_=()=>atMode()==='demo'?NET:REAL.list
function atPlaces(k=AT.lay){ // the stations a layer is drawn at
 if(LAYS[k]?.demo||atMode()==='demo')return NET
 const m=new Map(REAL.list.map(s=>[s.id,s]));if(AT.lvl>1)REAL.near.forEach(s=>m.set(s.id,s));for(const id of [AT.s,AT.s2])if(REAL.st[id]?.lat!=null)m.set(id,REAL.st[id]);return [...m.values()]
}
function atVal(s,k){ // the value of a layer at a station in the hour under the needle
 const L=LAYS[k];if(!L)return null
 if(L.k==='mod')return gridAt(L,s)
 const sig=laySig(k,!!s.real),h=AT.h
 if(!s.real){if(sig==='species')return netVal(s,'birds',h??hourNow())==null?null:heardAt(s,h??hourNow()).length;return SIG[sig]?netVal(s,sig,h??hourNow()):null}
 if(h==null&&!['bats','insects'].includes(sig))return s.now?.[sig]??null
 const H=s.H.get(h??hourNow());if(H?.on!=null)return H[sig]??null
 return s.B?.get(h??hourNow())?.[sig]??null
}
const atTop=(k,real)=>{const g=laySig(k,real);return real&&g==='birds'?200:real&&g==='bats'?60:real&&g==='insects'?200:SIG[g]?.hi}
// Counts of many stations at once, for running the last day over the globe. Only started by the visitor.
const L24={state:'',done:0,all:0,at:0}
async function load24(){
 const k=laySig(AT.lay,true),sens=['sound_r','light_r'].includes(k),key=sens?'s':'b';if(L24.state==='loading')return false
 const list=REAL.list.filter(s=>!sens||s.sens);if(L24[key]&&Date.now()-L24[key]<18e5)return true
 const jobs=list.flatMap(s=>lastDays(s,2,dayName(s,hourNow())).map(d=>[s,d])).filter(([s,d])=>!s.days[d]),run=AT.run;L24.state='loading';L24.done=0
 const step=(a,b)=>{L24.done=a;L24.all=b;if(run===AT.run)atLegend()}
 try{
  if(sens)await pool(jobs.map(([s,d])=>()=>loadDay(s,d).catch(()=>{})),step)
  else{const G=[];let bad=0;for(let i=0;i<jobs.length;i+=3)G.push(jobs.slice(i,i+3)) // the service answers at most three such questions in one request
   await pool(G.map(g=>()=>liteDays(g).catch(()=>{bad++})),step);if(bad>G.length/2)throw new Error('24 h')}
  // A microphone that never named a bat or an insect probably cannot hear them. That is no reading, not a zero.
  if(!sens)for(const s of list)if(s.B?.size){const E=[...s.B.values()];for(const [f,can] of [['bats',/bat/.test(s.edition||'')],['insects',false]])if(!can&&!E.some(e=>e[f]>0))E.forEach(e=>{e[f]=null})}
  L24[key]=Date.now();L24.state=''
 }catch(e){L24.state='error'}
 if(run===AT.run){atDraw();atTime();atLegend();atPanelTime()}
 return L24.state!=='error'
}
async function liteDays(g){
 const d=await rq('{'+g.map(([s,x],i)=>`a${i}:station(id:"${s.bw}"){t:timeOfDayDetectionCounts(period:{from:"${x}",to:"${x}",timezone:${JSON.stringify(s.tz)}}){bins{key count} species{id commonName scientificName classification translations(locale:"lt"){commonName}}}}`).join(' ')+'}')
 g.forEach(([s,x],i)=>{const t=d['a'+i]?.t||[];s.B??=new Map();if(!t.length)return // a day without any detection says nothing about whether the station was on
  const from=localToHour(s,x,0),to=Math.min(from+24,hourNow());for(let h=from;h<=to;h++)if(dayName(s,h)===x&&!s.B.has(h))s.B.set(h,{birds:0,bats:0,insects:0,species:0,list:[]})
  for(const q of t)for(const b of q.bins){const e=s.B.get(localToHour(s,x,+b.key));if(!e)continue;const c=q.species.classification||'avian',f=c==='avian'?'birds':c==='bat'?'bats':c==='insect'?'insects':'';if(f)e[f]+=b.count;const o=e.list.find(z=>z.sp.id===q.species.id);if(o)o.n+=b.count;else{e.list.push({sp:q.species,n:b.count});e.species++}}
 })
}
async function atReady(){
 const L=LAYS[AT.lay];if(!L||AT.s||L.k!=='net'||atMode()==='demo'||L.demo)return true
 if(!REAL.list.length){try{await loadCities()}catch(e){return false}}
 return load24()
}
let needT=0
function atNeedTime(){
 const L=LAYS[AT.lay];if(L?.k==='net'&&AT.h!=null&&atMode()==='real'&&!AT.s&&!L.demo){clearTimeout(needT);needT=setTimeout(()=>atReady(),350)}
 if(L?.k==='ras'||L?.k==='gbif')atOver()
 fNeed();if(fSides().some(s=>!s.ras)&&FLD.state!=='loading')atOver()
}
function atNeed(){
 if(!EN)return;const L=LAYS[AT.lay],L2=LAYS[AT.lay2]
 if(L?.k==='mod'||L2?.k==='mod')gridView();fNeed()
 if(L?.k==='net'&&['bats','insects'].includes(L.sig)&&atMode()==='real'&&REAL.list.length)load24()
 if(atMode()==='real'&&AT.lvl>1&&(L?.k==='net'||L?.k==='cov'))liveView()
 if(AT.lay==='rain'&&!RAINF)loadRain()
 if(L?.k==='rad'&&AT.rs==='s'&&!RNM)nightLoad().then(()=>{if(AT.on&&AT.rs==='s'&&AT.lay==='move'){atTime();atDraw();atLegend();atPanel()}}).catch(()=>{AT.rs=''})
 if(L?.k==='gbif'&&AT.sp&&!AT.sp.key)gbifKey()
 atOver()
}
// Live stations inside the frame, once the frame is small enough for the service to list them.
const LV={key:'',n:0,more:false,state:''}
async function liveView(){
 const b=EN.bounds(),w=b[2]-b[0],h=b[3]-b[1];if(h>14||w>26||!(w>0)){LV.state='far';atLegend();return}
 const key=b.map(v=>v.toFixed(h>2?0:1)).join();if(key===LV.key)return;LV.key=key;LV.state='loading';atLegend();const run=AT.run
 try{
  const d=await rq(`{q:stations(first:120,ne:{lat:${b[3].toFixed(3)},lon:${b[2].toFixed(3)}},sw:{lat:${b[1].toFixed(3)},lon:${b[0].toFixed(3)}},period:{count:1,unit:"day"}){totalCount nodes{${METAQ} ${NOWQ}}}}`)
  if(key!==LV.key)return
  const c={lat:(b[1]+b[3])/2,lon:(b[0]+b[2])/2},l=d.q.nodes.filter(n=>n.coords).map(realAdd);l.forEach(s=>{s.away=kmTo(c,s)});REAL.near=l.sort((x,y)=>x.away-y.away);LV.n=Math.max(d.q.totalCount??0,l.length);LV.more=LV.n>l.length;LV.state='done'
 }catch(e){LV.state='error';LV.key=''}
 if(run===AT.run){atDraw();atLegend();if(CY.on)atLeft();else if(!AT.s&&!AT.panel)atPanel()}
}
// Points for the table, the comparison of two hours and single places. The map itself is drawn from the full grid in atlas-field.js.
const GRD={a:new Map(),w:new Map(),pts:[],step:0,state:'',lim:false}
const WG=(()=>{const g=[];for(let la=-54;la<=78;la+=12){const n=Math.round(30*Math.cos(la*RAD));for(let i=0;i<n;i++)g.push({lat:la,lon:+(-180+(i+.5)*360/n).toFixed(1),w:180/n,h:6})}return g})()
const gKey=p=>p.lat.toFixed(2)+','+p.lon.toFixed(2)
function gridView(){
 let pts=WG,step=12
 if(AT.lvl>0||AT.v==='2d'&&AT.gz>fitGZ()+1){const b=EN.bounds(),w=Math.min(360,b[2]-b[0]),h=b[3]-b[1];step=[8,6,4,2,1,.5,.25,.1].filter(s=>w/s*h/s<=190).pop()||12
  if(step<12){pts=[];for(let la=Math.ceil(Math.max(-84,b[1])/step)*step;la<=Math.min(84,b[3]);la+=step)for(let lo=Math.ceil(b[0]/step)*step;lo<=b[2];lo+=step){let x=((lo+540)%360)-180;pts.push({lat:+la.toFixed(2),lon:+x.toFixed(2),w:step/2,h:step/2})}}}
 GRD.pts=pts;GRD.step=step
}
const GF={a:'pm2_5,pm10,nitrogen_dioxide',w:'temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m,precipitation'},GU={a:'https://air-quality-api.open-meteo.com/v1/air-quality?',w:'https://api.open-meteo.com/v1/forecast?'}
async function gridLoad(pts,apis){
 const run=AT.run
 for(const a of apis||[...new Set([AT.lay,AT.lay2].map(k=>LAYS[k]).filter(L=>L?.k==='mod').map(L=>L.api))]){
  const M=GRD[a],need=pts.filter(p=>!M.has(gKey(p)));if(!need.length)continue
  need.forEach(p=>M.set(gKey(p),null));GRD.state='loading';atLegend()
  for(let i=0;i<need.length;i+=140){const g=need.slice(i,i+140)
   try{
    const r=await fetch(GU[a]+`latitude=${g.map(p=>p.lat).join()}&longitude=${g.map(p=>p.lon).join()}&hourly=${GF[a]}&past_hours=24&forecast_hours=1&timeformat=unixtime`,{signal:AbortSignal.timeout?.(15000)});if(r.status===429)GRD.lim=true;if(!r.ok)throw 0
    const j=[].concat(await r.json());j.forEach((q,n)=>M.set(gKey(g[n]),{from:q.hourly.time[0]/3600,v:q.hourly}));GRD.state='done';GRD.lim=false
   }catch(e){g.forEach(p=>M.delete(gKey(p)));GRD.state='error'}
   if(run!==AT.run)return;atDraw();atLegend();if(AT.lay&&!AT.s&&!AT.panel)atPanel();if(GRD.state==='error')break
  }
 }
 atTicks_()
}
const atTicks_=()=>{if($('#atB')&&!AT.play)atTime()}
function gridVal(L,p,h,f=L.f){const q=GRD[L.api].get(gKey(p));if(!q){const k=Object.keys(LAYS).find(k=>LAYS[k]===L),F=FLD.m.get(fKey(k,h??hourNow()));if(!F)return null;const v=f==='wind_direction_10m'?F.dir?.(p.lon,p.lat):F.at(p.lon,p.lat);return v==null||v!==v?null:v}const i=Math.min((h??hourNow()+1)-q.from,q.v.time.length-1);return i<0?null:q.v[f][i]??null}
// The nearest model point to a place. Wide steps would mislead, so a place gets its own point.
function gridAt(L,s){const p={lat:+s.lat.toFixed(2),lon:+s.lon.toFixed(2)};return gridVal(L,p,AT.h)}

// Rain radar frames.
let RAINF=null,RAINH=''
async function loadRain(){RAINF=[];try{const j=await getJ('https://api.rainviewer.com/public/weather-maps.json');RAINF=j.radar.past;RAINH=j.host}catch(e){RAINF=null;AT.rainFail=true}if(AT.on){atTime();atOver();atLegend()}}

// Species: the key GBIF uses, and how many records each month has.
async function gbifKey(){
 const q=AT.sp;if(!q||q.wait)return;q.wait=1
 try{const m=await getJ('https://api.gbif.org/v1/species/match?name='+encodeURIComponent(q.sci));q.key=m.speciesKey||m.usageKey
  if(q.key){if(AT.sp===q)atOver();const c=await getJ(`https://api.gbif.org/v1/occurrence/search?taxonKey=${q.key}&facet=month&facetLimit=12&limit=0&hasCoordinate=true`),n=Array(12).fill(0);c.facets?.[0]?.counts.forEach(x=>{n[x.name-1]=x.count});q.n=n}else q.none=1
 }catch(e){q.fail=1}
 q.wait=0;if(AT.on&&AT.sp===q){atTime();atLegend();atPanelTime()}
}

// ---------- pictures and tiles from elsewhere, one above the land ----------
let ovN=0
function overSpec(mon=AT.mon){
 const L=LAYS[AT.lay];if(!L||AT.v==='data')return null
 if(L.k==='ras'){const r=L.ras();return r&&{key:r[0],type:'raster',tiles:[r[0]],max:r[1],op:r[2]}}
 if(L.k==='gbif'&&AT.sp?.key){const u=recUrl(AT.sp.key,mon),g=k=>[`recs://${k}/{z}/{x}/{y}/${AT.sp.key}/${mon??''}`];return {key:u,type:'vector',tiles:g('h'),lite:u,max:12}}
 return null
}
// Records of a species as a density: the more records around a place, the warmer the colour.
function overLayer(id,o,op){
 if(o.type==='raster')return {id,type:'raster',source:id,paint:{'raster-opacity':op?o.op:0,'raster-fade-duration':0,'raster-resampling':o.fld?'linear':'nearest'}}
 const n=['to-number',['get','total'],1]
 return {id,type:'heatmap',source:id,'source-layer':'occurrence',paint:{'heatmap-weight':['interpolate',['linear'],['log10',['+',n,1]],0,.05,1,.28,2,.5,3,.75,4,1],'heatmap-intensity':['interpolate',['linear'],['zoom'],1,.6,6,.75],'heatmap-radius':['interpolate',['linear'],['zoom'],1,20,4,42,9,56],'heatmap-opacity':op?.88:0,'heatmap-color':['interpolate',['linear'],['heatmap-density'],0,'rgba(246,217,168,0)',.08,'rgba(246,205,140,.55)',.3,'#ec9a48',.55,'#d8612a',.8,'#b02c2a',1,'#6f1a3c']}}
}
const parseCol=h=>{h=h.replace('#','');if(h.length===3)h=[...h].map(x=>x+x).join('');return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16))}
// The light engine draws the pinned month of a species as outlines. The full one shows two months on both sides of a line.
function overPin(){if(EN.lite){const o=AT.pin!=null&&AT.lay==='one'?overSpec(AT.pin):null;EN.raster2(o?o.lite:null,o?.max)}}
function atOver(){
 if(!EN)return;fNeed();const S=fSides(),gb=S.length||LAYS[AT.lay]?.k==='ras'?null:overSpec()
 if(EN.lite){overPin();EN.field(S);const r=S.find(s=>s.ras),o=gb||r&&fSpec(r);if(o&&AT.v==='globe'&&AT.lvl<2)atView('2d') // pictures lie flat, so the light globe unrolls first
  EN.raster(o?o.lite||o.tiles[0]:null,o?.max,typeof o?.op==='number'?o.op:1,AT.pin!=null);fBar();return}
 const m=EN.map;if(!m.isStyleLoaded()&&!m.getSource('cells'))return
 EN.sl??={a:{olds:[]},b:{olds:[]}};const two=S.length>1
 overSlot(m,'a',gb||S[0]&&fSpec(S[0]),false,S[0]&&!S[0].ras);overSlot(m,'b',two?fSpec(S[1]):null,false,two&&!S[1].ras)
 // Each side of the line cuts the pictures between its own marks: left, its pictures, right, its pictures, end.
 const cut=two&&EN.sl.a.ov&&EN.sl.b.ov;for(const [id,f] of [['swA','l'],['swB','r'],['swE','']]){if(cut&&!m.getLayer(id))m.addLayer(EN.cutL(id,f),'seaV');if(!cut&&m.getLayer(id))m.removeLayer(id)}
 if(cut)for(const id of ['swA',...EN.sl.a.olds.map(o=>o.id),EN.sl.a.ov.id,'swB',...EN.sl.b.olds.map(o=>o.id),EN.sl.b.ov.id,'swE'])if(m.getLayer(id))m.moveLayer(id,'seaV')
 fBar()
}
const overSrc=o=>({type:o.type,tiles:o.tiles,maxzoom:o.max,...(o.type==='raster'?{tileSize:256}:{})}),overAt=()=>'seaV'
function overSlot(m,sl,o,flat,keep){
 const Q=EN.sl[sl];if(o?.key===Q.ov?.key&&(!o||Q.ov.flat===flat))return;if(!o&&keep&&Q.ov?.fld){const s=fSides()[sl==='a'?0:1];if(s&&Q.ov.fld.k===s.k&&!!Q.ov.pin===!!s.pin)return}
 const old=Q.ov,drop=q=>{if(!q)return;try{if(m.getLayer(q.id))m.removeLayer(q.id);if(m.getSource(q.id))m.removeSource(q.id)}catch(e){}};Q.ov=o?{...o,flat,id:'ov'+(++ovN)}:null
 // Older pictures that never became visible are dropped at once.
 Q.olds.forEach(drop);Q.olds=[];if(!o){drop(old);return}
 const n=Q.ov;m.addSource(n.id,overSrc(n));m.addLayer(overLayer(n.id,n,true),overAt(n))
 if(old){if(old.fld&&n.fld&&old.fld.k!==n.fld.k||!!old.fld!==!!n.fld){drop(old);return}Q.olds=[old];const t0=Date.now(),chk=()=>{if(EN?.map!==m||!Q.olds.includes(old))return;if(m.isSourceLoaded(n.id)||Date.now()-t0>2500){drop(old);Q.olds=[]}else setTimeout(chk,60)};setTimeout(chk,60)}
}
// Called when the whole style is built again, for example after a change of theme.
function extraLayers(st){
 cyStyle(st);if(!EN?.sl)return;const A=EN.sl.a.ov,B=EN.sl.b.ov,put=(l,at)=>st.layers.splice(st.layers.findIndex(x=>x.id===at),0,l);for(const q of [EN.sl.a,EN.sl.b])q.olds=[]
 if(A&&B)put(EN.cutL('swA','l'),'seaV');if(A){st.sources[A.id]=overSrc(A);put(overLayer(A.id,A,true),overAt(A))}if(A&&B)put(EN.cutL('swB','r'),'seaV');if(B){st.sources[B.id]=overSrc(B);put(overLayer(B.id,B,true),overAt(B))}if(A&&B)put(EN.cutL('swE',''),'seaV')
}
// Parks, water, buildings and streets are part of the map itself: choosing one only changes how strongly it is drawn.
function atBase(){
 if(!EN)return;if(EN.lite){EN.paint();return}if(EN.tiles!==atTiles()){loadGeo().then(()=>EN?.paint());return}
 const m=EN.map,st=atStyle()
 for(const l of st.layers)if(['grass','town','park','water','river','house','house3','e1','e2','e3','r1','r2','r3','land','lname','towns','subs','bord','bord2','bord3','landsL'].includes(l.id)&&m.getLayer(l.id))for(const [k,v] of Object.entries(l.paint))m.setPaintProperty(l.id,k,v)
}

// ---------- drawing ----------
const CELLS=(()=>{let c=null;return()=>c??=COVCELLS.split(' ').map(x=>{const [r,k,n,s]=x.split('.').map(Number);return {lat:-89+r*2,lon:-179+k*2,n,s:s??n}})})()
// The middle of the area where a country has its stations is where its column stands.
const covLands=()=>{if(covLands.l||!GEO)return covLands.l||[];const m={};for(const c of CELLS()){const f=countryAt(c.lon,c.lat)?.c||placeOf(c.lon,c.lat);if(!f)continue;const q=m[f]??=[0,0,0];q[0]+=c.lon*c.n;q[1]+=c.lat*c.n;q[2]+=c.n;if(!q[3]||c.n>q[3].n)q[3]=c}
 return covLands.l=COVLAND.split(' ').map(x=>[x.slice(0,2),+x.slice(2)]).filter(x=>/^[A-Z]{2}$/.test(x[0])).map(([c,n])=>{const q=m[c],f=GEO.find(f=>f.c===c);if(q){const lon=q[0]/q[2],lat=q[1]/q[2];if(countryAt(lon,lat)?.c===c)return [c,n,lon,lat];const b=q[3];return [c,n,b.lon,b.lat]}return f?.big?[c,n,(f.big[0]+f.big[2])/2,(f.big[1]+f.big[3])/2]:null}).filter(Boolean)}
const covStep=n=>n>99?5:n>29?4:n>9?3:n>2?2:1
const GAPS=(()=>{let g=null;return()=>{if(g)return g;const h=new Set(CELLS().map(c=>Math.floor((c.lat+90)/2)+'.'+Math.floor((c.lon+180)/2)));return g=pixLand().filter(([x,y])=>y>-60&&!h.has(Math.floor((y+90)/2)+'.'+Math.floor((x+180)/2)))}})()
// Share of land pixels without a station, weighed by area.
const gapShare=()=>{const w=l=>l.reduce((a,p)=>a+Math.cos(p[1]*RAD),0);return Math.round(w(GAPS())/w(pixLand().filter(p=>p[1]>-60))*100)}
function atDraw(){
 if(!EN||!$('#at'))return
 const F=[],C=[],air=[],L=LAYS[AT.lay],L2=LAYS[AT.lay2],up=atUp(),PK=L?.k==='net'?AT.lay:fSurf(AT.lay)&&L2?.k==='net'?AT.lay2:'',col=LAYS[PK]?.g||L?.g
 const mark=(q)=>{ // id lon lat w colour shape opacity order label hint rotation
  const w=q.w;F.push({type:'Feature',properties:{id:q.id??'',q:q.q,i:q.sh+'|'+q.c,z:w/24,r:q.r||0,k:q.k||0,o:q.o??1,h:q.h||'',d:(w/2+7)/14,...(q.sh==='arr'?{a:1}:{}),...(q.t?{t:q.t}:{}),...(q.v?{v:q.v,m:q.m||''}:{})},geometry:{type:'Point',coordinates:[q.lon,q.lat]}})
 }
 const post=(id,s,x={})=>air.push({t:'post',key:'p'+id,id,lon:s.lon,lat:s.lat,h:26,w:11,c:'waves',...x})
 const cell=(p,k,c,o,x={})=>{C.push(boxF(p.lon,p.lat,p.w*k,p.h*k,{c:css('--'+c),o,...x}))}
 const many=AT.lvl===0
 const duo=AT.pin!=null&&canPin()&&cmpMap(mark,air)
 if(L?.k==='way')wayDraw(mark,air)
 if(PK&&!duo){const on=fSides().some(s=>!s.ras),onT=(s,v,g)=>{const q=EN.xy(s.lon,s.lat),f=q&&fSideAt(q[0]),w=f&&!f.ras&&f.k!=='gaps'?fReady(f)?.at(s.lon,s.lat):null;return (s.rep||!s.real||AT.lvl>2?cityName(s)+', ':'')+(w==null||w!==w?'':fSay(f.k,w)+', ')+(v==null?T('no reading','nėra duomenų'):fmtVal(g,v))} // over a surface a station says both numbers
  const P=atPlaces(PK),V=P.map(s=>({s,v:atVal(s,PK)})),real=!!P[0]?.real,top=V.filter(x=>x.v!=null).sort((a,b)=>b.v-a.v).slice(0,many?3:99).map(x=>x.s.id)
  for(const {s,v} of V){const g=laySig(PK,!!s.real),st=v==null?null:stepOf(g,v,atTop(PK,!!s.real)),sel=s.id===AT.s||s.id===AT.s2
   const tip=`<b>${cityName(s)}</b><span>${v==null?T('No reading','Nėra duomenų'):fmtVal(g,v)}</span>`,bar=up&&st>0
   mark({id:s.id,lon:s.lon,lat:s.lat,w:st==null?8:st===0?9:bar?10:PXS[st],c:st==null?'soft':col,sh:st==null?'dash':st===0?'ring':'sq',o:st==null?.7:1,k:sel?90:st??-1,t:sel?'':on?onT(s,v,g):(top.includes(s.id)||AT.lvl>0&&(s.rep||!s.real))?cityName(s):'',h:tip})
   if(up&&st!=null)air.push({t:'bar',key:'b'+s.id,id:s.id,lon:s.lon,lat:s.lat,h:airH[st],w:11,c:col,tip})}
  if(real&&AT.lvl<2)for(const c of REAL.gaps)mark({id:'',lon:c.lon,lat:c.lat,w:7,c:'soft',sh:'dash',o:.45,k:-5,h:`<b>${cityName(c)}</b><span>${T('No live public station found','Veikiančios viešos stoties nerasta')}</span>`})
 }
 fMarks(mark);if(CY.on)cyMarks(mark,air);else townMarks(mark)
 if(L?.k==='cov'){
  const near=AT.lvl>1&&LV.state==='done'
  if(!near){
   // A column for every country, as high as its number of stations, and small dots where in the country they are.
   for(const c of CELLS())mark({q:c.lon+','+c.lat,lon:c.lon,lat:c.lat,w:[0,3,4,5,6,7][covStep(c.n)]*(many?.8:1),c:'waves',sh:'dot',o:.62,k:0,h:`<b>${T(`${fmtInt(c.n)} stations`,`Stočių: ${fmtInt(c.n)}`)}</b><span>${T(`${fmtInt(c.s)} also measure sound`,`Garso lygį matuoja: ${fmtInt(c.s)}`)}</span>`})
   if(up)for(const [c,n,lon,lat] of covLands()){const tip=`<b>${landName(c)}</b><span>${T(`${fmtInt(n)} stations`,`Stočių: ${fmtInt(n)}`)}</span>`;air.push({t:'bar',key:'n'+c,q:lon+','+lat,lon,lat,h:(10+21*Math.log10(n))*(many?.8:1),w:many?6:8,c:'waves',lab:many?(n>9?fmtInt(n):''):`${landName(c)} ${fmtInt(n)}`,v:n,tip})}
  }
  else if(!CY.on||CY.fac.includes('st'))for(const s of REAL.near){const old=Date.now()-Date.parse(s.latest)>108e5;const tip=`<b>${s.name}</b><span>${old?T('Quiet for hours','Tyli jau kelias valandas'):T('Works now','Veikia dabar')}</span>`
   const low=ASET.plain||AT.lvl>2;mark({id:s.id,lon:s.lon,lat:s.lat,w:low?15:5,c:low?'waves':'ink',sh:low&&old?'ring':'sq',k:1,t:AT.lvl>3&&s.id!==AT.s?s.name:'',h:tip+(AT.lvl>2?`<span>${T('Listening station','Klausymosi stotis')}</span>`:'')});if(!low&&s.id!==AT.s)post(s.id,s,{hollow:old,h:[0,0,20,28,40][AT.lvl],w:[0,0,9,12,15][AT.lvl],tip})}
 }
 if(L?.k==='rad'&&!duo)for(const r of RADARS){const v=radV(r,AT.rs==='s'?AT.rn??45:AT.rh),on=AT.rad===r.id,n=v?.to==null?0:birdsOf(v.n),far=AT.lvl<1
  const tip=`<b>${r.name}</b><span>${v?T(`${fmtInt(v.n)} animals per km an hour`,`Per valandą ${fmtInt(v.n)} gyvūnų vienam kilometrui`)+(n&&v.z?'<br>'+T(`Mean height ${fmtInt(v.z)} m`,`Vidutinis aukštis ${fmtInt(v.z)} m`):''):T('No usable reading this hour','Šią valandą tinkamų duomenų nėra')}</span>`
  if(!up)mark({q:r.id,lon:r.lon,lat:r.lat,w:v?12+Math.sqrt(Math.min(v.n,1600)/1600)*42:8,c:v?'life':'soft',sh:v&&v.to!=null?'arr':'dash',r:v?.to||0,o:v?.95:.6,k:v?v.n:-1,t:AT.lvl>1||on?r.name:'',h:tip})
  else{mark({q:r.id,lon:r.lon,lat:r.lat,w:n?far?5:8:far?5:8,c:v?'life':'soft',sh:n?'sq':v?'ring':'dash',o:v?1:.6,k:v?v.n:-1,t:AT.lvl>1||on?r.name:'',h:tip});air.push({t:'birds',key:'r'+r.id,q:r.id,lon:r.lon,lat:r.lat,n,to1:v?.to??r.v.find(x=>x?.to!=null)?.to??180,z1:v?.z||900,tip})}
  if(on)mark({q:r.id,lon:r.lon,lat:r.lat,w:34,c:'ink',sh:'pick',k:99})}
 // Two layers of stations: the second one is an outline around the same places.
 if(L2?.k==='net'&&L?.k==='net'){const B=LAYS[AT.lay2],pts=atPlaces(AT.lay2),cc=B.g===L.g?'ink':B.g
  for(const p of pts){const v=atVal(p,AT.lay2);if(v==null)continue;const g=B.k==='net'?laySig(AT.lay2,!!p.real):B.sig,st=g==='temp'?Math.min(5,Math.ceil(Math.abs(v)/7)):stepOf(g,v,atTop(AT.lay2,!!p.real));mark({id:p.id||'',lon:p.lon,lat:p.lat,w:PXR[st],c:cc,sh:'ring',k:50,h:`<b>${p.id?cityName(p):fmtVal(g,v)}</b><span>${p.id?layName(AT.lay2)+': '+fmtVal(g,v):T('Model estimate','Modelio įvertis')}</span>`})}}
 // What the visitor has chosen is always marked, with or without a layer.
 for(const [id,i] of [[AT.s,0],[AT.s2,1]]){const s=netBy(id);if(s?.lat!=null){if(L?.k!=='net'||!up||AT.lvl>2){if(ASET.plain||AT.lvl>2)mark({id,lon:s.lon,lat:s.lat,w:12,c:'life',sh:'sq',k:91});else post(id,s,{c:'life',h:[24,30,32,38,48][AT.lvl],w:[11,12,12,14,17][AT.lvl]})}mark({id,lon:s.lon,lat:s.lat,w:40,c:'ink',sh:'pick',k:95,t:cityName(s)})}}
 if(AT.at&&AT.panel==='place')mark({lon:AT.at.lon,lat:AT.at.lat,w:34,c:'ink',sh:'pick',k:96,t:AT.lvl>2?'':AT.at.name||''})
 if(AT.panel==='listen'&&LS.on)for(const [i,d] of LS.list.entries()){const c=d.station.coords;if(!c)continue;const on=i===LS.i;mark({q:'ls'+i,lon:+c.lon,lat:+c.lat,w:on?16:9,c:'life',sh:'sq',o:on?1:.75,k:on?98:2,t:on?stationName(d.station.name):'',h:`<b>${realName(d.species)}</b><span>${stationName(d.station.name)}</span>`});if(on)mark({q:'ls'+i,lon:+c.lon,lat:+c.lat,w:40,c:'ink',sh:'pick',k:99})}
 if(AT.panel==='species'&&AT.sp?.recs)for(const d of AT.sp.recs){const s=realAdd(d.station);if(s.lat==null)continue;mark({id:s.id,lon:s.lon,lat:s.lat,w:11,c:'ink',sh:'sq',k:60,h:`<b>${s.name}</b><span>${T('Recorded this week','Įrašyta šią savaitę')}</span>`})}
 // While the days run, only the birds move: the map below is left alone as long as its own marks stay the same.
 if(L?.k==='way'){const k=[AT.run,AT.lvl,AT.lay2,AT.ws,...F.map(f=>f.properties.q+f.properties.i+f.properties.o+f.geometry.coordinates)].join();if(k===AT.fk&&EN===AT.fe){airSet(AT.v==='data'?[]:air);atLead();return}AT.fk=k;AT.fe=EN}else AT.fk=''
 if(EN.lite)EN.dim(!!L);EN.data('marks',FC(F));EN.data('cells',FC(C));EN.data('area',FC(areaF()));airSet(AT.v==='data'?[]:air)
 atLead()
}
// Values under the dial: the chosen station, or the average of all stations on the globe.
function hourVals(from,n,st){
 const L=LAYS[AT.lay],s=netBy(AT.s),h=j=>from+j*st,av=(f,j)=>{const a=[];for(let i=0;i<st;i++){const v=f(h(j)+i);if(v!=null)a.push(v)}return a.length?mean(a):null}
 if(s){const k=L?.k==='net'?laySig(AT.lay,!!s.real):'birds';if(!SIG[k])return null;const f=x=>k==='species'&&!s.real?heardAt(s,x).length:netVal(s,k,x),V=Array.from({length:n},(_,j)=>av(f,j));return V.some(v=>v!=null)?V.map(v=>scaled(k,v,topOf(k,s.real,V))):null}
 if(L?.k==='mod'&&AT.at&&AT.panel==='place'){const p={lat:+AT.at.lat.toFixed(2),lon:+AT.at.lon.toFixed(2)},V=Array.from({length:n},(_,j)=>gridVal(L,p,h(j)));return V.some(v=>v!=null)?V.map(v=>scaled(L.sig,v)):null}
 if(L?.k==='net'){const real=layReal(AT.lay),k=laySig(AT.lay,real),P=real?REAL.list:NET;if(!SIG[k]||real&&!P.some(s=>s.B||s.H.size))return null
  const V=Array.from({length:n},(_,j)=>{const a=P.map(s=>real?(s.H.get(h(j))?.on!=null?s.H.get(h(j))[k]:s.B?.get(h(j))?.[k])??null:k==='species'?heardAt(s,h(j)).length:netVal(s,k,h(j))).filter(v=>v!=null);return a.length>2?mean(a):null}),t=Math.max(...V.filter(v=>v!=null),1);return V.some(v=>v!=null)?V.map(v=>v==null?null:SIG[k].g==='life'?v/t:scaled(k,v)):null}
 return null
}
// What the line on the dial stands for.
const hourWhat=()=>{const L=LAYS[AT.lay],s=netBy(AT.s);if(s){const k=L?.k==='net'?laySig(AT.lay,!!s.real):'birds';return SIG[k]?sigName(k):''}return L?.k==='net'&&hourVals(hourNow()-23,24,1)?layName(AT.lay)+T(', all places',', visos vietos'):''}
const radTotals=()=>{const t=Array.from({length:13},(_,i)=>{const l=RADARS.map(r=>r.v[i]?.n).filter(v=>v!=null);return mean(l)}),m=Math.max(...t);return t.map(v=>v/m)}

// ---------- legend: one scale, one source, one state ----------
const BIRDI='<svg class="bi" viewBox="0 0 30 20" aria-hidden="true"><path d="M13 10L1 3l10 10zM17 10L29 3 19 13z"/><path d="M15 3l2.4 13-2.4 3-2.4-3z"/></svg>'
function atLegend(){
 const el=$('#atK');if(!el)return;if(CY.on)return cyLegend(el);const L=LAYS[AT.lay];if(!L||AT.v==='data'||AT.panel==='listen'){el.innerHTML='';return}
 const real=layReal(AT.lay),sig=L.k==='mod'?L.sig:laySig(AT.lay,real),src=(L.src||[L.k==='mod'?OMS:L.k==='gbif'?['GBIF','https://www.gbif.org']:L.k==='rad'?['Aloft','https://aloftdata.eu']:L.k==='base'?['OpenStreetMap','https://www.openstreetmap.org/copyright']:BWS])[0]
 let scale='',st=''
 const sq=(w,c,t)=>`<i class="${c}" style="--w:${w}px"></i>${t?`<span>${t}</span>`:''}`,lo=k=>fmtNum(k,SIG[k].log?0:SIG[k].lo)
 if(L.k==='net'&&SIG[sig]){const hi=atTop(AT.lay,real);scale=`<span>${lo(sig)}</span>${atUp()?`<i class="z" style="--w:7px"></i><span class="co">${[6,10,15,21,28].map(h=>`<i style="height:${h}px"></i>`).join('')}</span>`:PXS.map((w,i)=>sq(i?w*.86:6,i?'':'z')).join('')}<span>${fmtNum(sig,SIG[sig].log?10**hi-1:hi)}+ ${T(...SIG[sig].unit)}</span>`}
 if(L.k==='cov'&&!(AT.lvl>1&&LV.state==='done'))scale=`<span class="co">${[[5,'1'],[15,'100'],[24,fmtInt(5000)]].map(([h,t])=>`<i style="height:${h}px"></i><span>${t}</span>`).join('')}</span><span>${T('stations in a country','stočių šalyje')}</span>`
 if(AT.lay==='rain'||AT.lay==='haze'){const cs=AT.lay==='rain'?['#cec087','#88ddee','#0077aa','#005588','#ffee00']:['#fffdcd','#ffd459','#ff8723','#f52810','#ae000e'];scale=`<span>${AT.lay==='rain'?T('very light','labai silpnas'):T('clear air','skaidrus oras')}</span>${cs.map(c=>`<i style="--w:13px;background:${c}"></i>`).join('')}<span>${AT.lay==='rain'?T('heavy','stiprus'):T('many particles','daug dalelių')}</span>`}
 if(L.k==='gbif')scale=`<span>${T('few records','mažai įrašų')}</span><span class="kG sm bar"><i style="background:linear-gradient(90deg,#f8ead0,#ec9a48,#d8612a,#b02c2a,#6f1a3c)"></i></span><span>${T('many','daug')}</span>`
 if(L.k==='rad'&&atUp())scale=`${BIRDI}<span>${T(`up to ${rBird()} animals per km an hour`,`iki ${rBird()} gyvūnų kilometrui per valandą`)}</span><span class="hS"></span><span>${T('height enlarged','aukštis padidintas')}</span>`
 else if(L.k==='rad')scale=`<span>0</span>${[12,18,26].map(w=>`<svg viewBox="0 0 20 48" style="height:${w}px"><path d="M10 0l8 16h-5v30H7V16H2z"/></svg>`).join('')}<span>1600 ${T('per km an hour','kilometrui per valandą')}</span>`
 if(L.k==='net'){
  if(!real)st=demoTag(1)
  else if(L24.state==='loading')st=T(`Reading the last 24 hours, ${L24.done} of ${L24.all||'…'}`,`Skaitoma paskutinė para, ${L24.done} iš ${L24.all||'…'}`)
  else if(L24.state==='error'&&AT.h!=null)st=T('The last 24 hours could not be read now.','Paskutinės paros dabar perskaityti nepavyko.')
  else if(REAL.state==='loading')st=T('Asking public stations…','Klausiame viešų stočių…')
  else if(REAL.state==='error'&&!REAL.list.length)st=T('The public stations do not answer now.','Viešos stotys dabar neatsako.')
  else{const P=atPlaces(),n=P.filter(s=>atVal(s,AT.lay)!=null).length;st=n?T(`Real detections and sensors, ${n} ${n===1?'station':'stations'}`,`Tikri aptikimai ir matavimai, stočių: ${n}`):AT.lay==='bats'||AT.lay==='insects'?T('None of these stations named one in the last 24 hours.','Per paskutinę parą nė viena iš šių stočių jų neatpažino.'):T('No station has this reading for this hour.','Nė viena stotis šią valandą to nematavo.')}
 }
 if(L.k==='mod')st=fState()
 if(L.k==='way'){scale=WY.state==='done'?`<svg class="ln" viewBox="0 0 26 8"><path d="M0 4H26"/></svg><span>${T('one bird','vienas paukštis')}</span>${AT.ws?`<span class="co ink"><i style="height:8px"></i><i style="height:15px"></i><i style="height:24px"></i></span><span>${T('rest','poilsis')}</span><i class="z ink" style="--w:12px"></i><span>${T('winter','žiema')}</span>`:''}`:'';st=WY.state==='error'?T('The routes could not be read now.','Kelių dabar perskaityti nepavyko.'):WY.state!=='done'?T('Reading the routes…','Skaitomi keliai…'):T('Real positions, earlier years','Tikros vietos, ankstesni metai')}
 if(L.k==='cov')st=AT.lvl>1&&LV.state==='done'?T(`${LV.more?REAL.near.length+' of '+LV.n:LV.n} stations here now`,`Dabar čia stočių: ${LV.more?REAL.near.length+' iš '+LV.n:LV.n}`):LV.state==='loading'&&AT.lvl>1?T('Asking for the stations here…','Ieškome čia veikiančių stočių…'):T(`Counted on 28 December 2026, ${fmtInt(COVALL)} stations`,`Suskaičiuota 2026 m. gruodžio 28 d., stočių: ${fmtInt(COVALL)}`)
 if(L.k==='gap')st=T('Distance to the closest station','Atstumas iki artimiausios stoties')
 if(L.k==='gbif')st=!AT.sp?T('Choose a species','Pasirink rūšį'):AT.sp.none?T('GBIF does not know this name.','GBIF šio pavadinimo nežino.'):T('Empty can also mean that nobody looked','Tuščia gali reikšti, kad ten niekas neieškojo')
 if(L.k==='rad')st=atUp()?T('Radar measurements','Radarų matavimai'):T('Historical radar data, 2026','Istoriniai radarų duomenys, 2026 m.')
 if(L.k==='ras')st=AT.lay==='rain'&&!RAINF?.length?(AT.rainFail?T('The radar service does not answer now.','Radarų paslauga dabar neatsako.'):T('Loading…','Kraunama…')):L.t==='day'?T('Satellite, one day. Empty: cloud, snow or night','Palydovas, viena diena. Tuščia: debesys ar naktis'):L.t==='rain'?T('Weather radar','Orų radaras'):T('Satellite picture, 2016','Palydovo nuotrauka, 2016 m.')
 const B=LAYS[AT.lay2]
 const fs=fSides();if(L.k==='gap')scale=fLegend('gaps');else if(fs.length&&fs.some(x=>!x.ras)){ // surfaces have a continuous scale, two of them stand next to each other
  const one=x=>`<p class="kN"><b>${layName(x.k)}</b></p><p class="kS">${x.ras?'':fLegend(x.k,fs.length>1&&fs[0].k!==fs[1].k)}</p>`,pts=PL=>PL?`<span class="k2 g-${LAYS[PL].g}"><i></i>${layName(PL)}</span>`:'',pk=L.k==='net'?AT.lay:B?.k==='net'?AT.lay2:'',srcs=[...new Set(fs.filter(x=>!x.ras).map(x=>fReady(x)?.src).filter(Boolean))].join(', ')
  el.innerHTML=(fs.length>1&&fs[0].k!==fs[1].k?one(fs[0])+one(fs[1]):one(fs.find(x=>!x.ras)))+pts(pk)+`<p class="kT">${(pk||fs.length>1&&fs[0].k!==fs[1].k)&&!FLD.state?'':fState()} <a href="https://open-meteo.com/en/licence" target="_blank" rel="noopener">${srcs?srcs+', ':''}Open-Meteo</a></p>`;return}
 if(AT.pin!=null&&canPin()&&L.k!=='way'){const c=atClock();scale=`<i style="--w:11px"></i><span>${c.name(c.i)}</span><i class="b" style="--w:11px"></i><span>${c.name(pinI(c))}</span>`}
 el.innerHTML=`<p class="kN g-${L.g}"><b>${AT.lay==='one'&&AT.sp?AT.sp.name||AT.sp.sci:layName(AT.lay)}</b>${B?`<span class="k2 g-${B.g}"><i></i>${layName(AT.lay2)}</span>`:''}</p>${scale?`<p class="kS g-${L.g}">${scale}</p>`:''}<p class="kT">${st}${L.k==='net'&&!real?'':` <a href="${src[1]}" target="_blank" rel="noopener">${src[0]}</a>`}</p>`
}
