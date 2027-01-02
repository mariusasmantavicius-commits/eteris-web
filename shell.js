// ETERIS · header, menus, footer, language, theme and routes.
const SECT=[['home','Home','Pradžia','home'],['atlas','Atlas','Atlasas','globe'],['learn','Field guide','Žinynas','book'],['join','Take part','Prisidėti','join'],['research','Data & methods','Duomenys ir metodai',null]]
const WIDE=SECT
// The Atlas is made for wide screens. Narrow ones keep the earlier map, listening and patterns pages until it is adapted for them.
const atlasFits=()=>innerWidth>860
const NEW={home:homeView,host:hostView,atlas:atlasView,map:mapView,patterns:patternsView,learn:learnView,species:speciesView,join:joinView,lesson:lessonView,listen:listenView,example:workedExample}
// Working tools from earlier versions: view, title, section, where "back" leads.
const OLD={
 layers:[()=>observatoryView(),'Satellite and sensor layers','Palydovų ir jutiklių sluoksniai','atlas'],radio:[()=>radio(),'Stations by country','Stotys pagal šalį','atlas'],live:[()=>liveRadio(),'Your stream','Tavo transliacija','atlas'],
 network:[()=>network(),'Plan a study','Tyrimo planas','join'],coverage:[()=>coverageView(),'Is there data already?','Ar jau yra duomenų?','join'],station:[()=>stationPage(),'Check a station','Patikrinti stotį','join'],build:[()=>build(),'Build a station','Pasigaminti stotį','join'],
 recorder:[()=>libraryET(),'Connect a recorder','Prijungti įrašymo įrangą','join'],account:[()=>acctView(),'Station owner demo','Savininko demonstracija','join'],pilot:[()=>pilot(),'First pilot','Bandomasis projektas','join'],trial:[()=>courtyard(),'Test a change','Išbandyti pokytį','join'],actions:[()=>worldActions(),'Record a decision','Užrašyti sprendimą','join'],library:[()=>libraryET(),'Example archive','Pavyzdinis archyvas','join'],tune:[()=>radio(),'Station examples','Stočių pavyzdžiai','join'],
 research:[()=>research(),'Data and methods','Duomenys ir metodai','research'],local:[()=>atlas(),'Kaunas noise model, 2023','Kauno triukšmo modelis, 2023','research'],
 about:[()=>aboutView(),'About ETERIS','Apie ETERIS','about'],guide:[()=>guidePage(),'Privacy and accessibility','Privatumas ir prieinamumas','about']}
const SIMULATED=['trial','actions','library','tune','coverage','account']
// Earlier addresses open the same thing inside the Atlas.
const ALIAS={
 map:p=>({s:p.s,s2:p.s2,m:p.m,l:p.sig&&p.sig!=='life'?layOfSig(p.sig):p.s?null:p.m==='demo'?'eteris':null}),
 patterns:p=>({v:'data',s:p.s,a:p.a,b:p.b,d:p.d,with:p.s2,e:p.e,m:p.m}),
 listen:()=>({p:'listen'})}
const BACKS={atlas:p=>p.v==='data'?['patterns',{s:p.s,a:p.a,b:p.b,d:p.d,s2:p.with,e:p.e,m:p.m}]:p.p==='listen'?['listen',{}]:['map',{s:p.s,s2:p.s2,m:p.m}]}
const MOVED={day:'patterns?s=kaunas&d=1',city:'patterns?s=kaunas&d=30',insights:'patterns?s=kaunas',study:'patterns?s=kaunas',detections:'library',review:'actions',wildlife:'learn?to=ch-lib'}
const PARTS={sitkunai:'about'}
const TITLES={home:['The air is never empty','Oras niekada nėra tuščias'],atlas:['Atlas','Atlasas'],host:['Host a station','Priimk stotį'],map:['Map','Žemėlapis'],patterns:['Patterns','Ryšiai'],learn:['Field guide','Žinynas'],species:['Species','Rūšis'],join:['Take part','Prisidėti'],lesson:['School lesson','Pamoka'],listen:['Listen','Klausyk'],example:['A worked example','Išsamus pavyzdys']}
navigation=()=>{}
let homeSub=''
function curRoute(){const [n,q]=location.hash.slice(1).split('?');return {n:n||'home',p:Object.fromEntries(new URLSearchParams(q||''))}}
function setLang(l,save=true){LANG.now=l;document.documentElement.lang=l;if(save)try{localStorage.setItem('eteris-lang',l)}catch(e){}}
function initLang(){const u=new URLSearchParams(location.search).get('lang');let l=u;if(!l)try{l=localStorage.getItem('eteris-lang')}catch(e){}setLang(l==='lt'?'lt':'en',!!u)}
function drawShell(n){
 const sect=n==='species'?'learn':n==='lesson'||n==='host'?'join':n==='example'?'research':['map','patterns','listen'].includes(n)?'atlas':OLD[n]?.[3]||n,cur=id=>id===sect?' aria-current="page"':'',dark=document.documentElement.dataset.theme==='dark'
 $('#skip').textContent=T('Skip to content','Pereiti prie turinio')
 $('#nav').setAttribute('aria-label',T('Main','Pagrindinis meniu'));$('#dock').setAttribute('aria-label',T('Main','Pagrindinis meniu'))
 $('#nav').innerHTML=WIDE.map(([id,e,l])=>`<a href="#${id}"${cur(id)}>${T(e,l)}</a>`).join('')
 $('#hostB').innerHTML=`<a class="btn" href="#host"${n==='host'?' aria-current="page"':''}>${T('Host a station','Priimk stotį')}</a>`
 $('#util').innerHTML=`<a class="ab" href="#about"${cur('about')}>${T('About','Apie')}</a><button type="button" class="lg" lang="${T('lt','en')}" aria-label="${T('Lietuvių kalba','English')}">${T('LT','EN')}</button><button type="button" class="th" aria-label="${dark?T('Light mode','Šviesus režimas'):T('Dark mode','Tamsus režimas')}">${ico(dark?'sun':'moon')}</button><button type="button" class="menuBtn" aria-expanded="false" aria-controls="menuPage" aria-label="${T('Menu','Meniu')}">${ico('menu')}</button>`
 $('#dock').innerHTML=SECT.slice(0,4).map(([id,e,l,i])=>`<a href="#${id}"${cur(id)}>${ico(i)}${T(e,l)}</a>`).join('')
 $('#menuPage').innerHTML=[...WIDE.map(([id,e,l])=>[id,T(e,l)]),...(atlasFits()?[]:[['listen',T('Listen','Klausyk')],['patterns',T('Patterns','Ryšiai')]]),['host',T('Host a station','Priimk stotį')],['about',T('About','Apie')],['guide',T('Privacy and accessibility','Privatumas ir prieinamumas')]].map(([id,t])=>`<a href="#${id}"${n===id?' aria-current="page"':''}>${t}</a>`).join('')
 $('#util .lg').onclick=()=>{setLang(T('lt','en'));const q=new URLSearchParams(location.search);LANG.now==='lt'?q.set('lang','lt'):q.delete('lang');history.replaceState(null,'',location.pathname+(q+''?'?'+q:'')+location.hash);const y=scrollY;route(true);scrollTo(0,y);$('#util .lg').focus({preventScroll:true})}
 $('#util .th').onclick=()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;document.querySelector('meta[name=theme-color]').content=t==='dark'?'#0e1614':'#ffffff';try{localStorage.setItem('eteris-mode',t)}catch(e){}drawShell(n);$('#util .th').focus()}
 const mb=$('.menuBtn'),mp=$('#menuPage'),tog=o=>{mp.toggleAttribute('data-open',o);mb.setAttribute('aria-expanded',String(o));mb.innerHTML=ico(o?'close':'menu')}
 mb.onclick=()=>{const o=!mp.hasAttribute('data-open');tog(o);if(o)mp.querySelector('a').focus()};mp.onclick=e=>{if(e.target.closest('a'))tog(false)};mp.onkeydown=e=>{if(e.key==='Escape'){tog(false);mb.focus()}};tog(false)
 const R='https://github.com/mariusasmantavicius-commits/eteris-web'
 $('#foot').innerHTML=`<div class="wrap ftG" style="width:100%"><div class="stack s"><p class="h3" style="max-width:20ch">${T('An open observatory for the air we share.','Atvira mūsų bendro oro observatorija.')}</p><p class="soft">${T('Student prototype. Marius A. and Mindaugas N., KTU Design for Sustainable Future, Kaunas, Lithuania.','Studentų prototipas. Marius A. ir Mindaugas N., KTU „Design for Sustainable Future“, Kaunas, Lietuva.')}</p></div>
 <div><h4>${T('Explore','Tyrinėk')}</h4>${WIDE.map(([id,e,l])=>`<a href="#${id}">${T(e,l)}</a>`).join('')}<a href="#atlas?p=listen">${T('Listen','Klausyk')}</a><a href="#atlas?v=data">${T('Patterns','Ryšiai')}</a></div>
 <div><h4>${T('Take part','Prisidėk')}</h4><a href="#lesson">${T('School lesson','Pamoka')}</a><a href="#network">${T('Plan a study','Tyrimo planas')}</a><a href="#host">${T('Host a station','Priimk stotį')}</a><a href="#coverage">${T('Is there data already?','Ar jau yra duomenų?')}</a><a href="#build">${T('Build a station','Pasigaminti stotį')}</a><a href="${ISSUE}" target="_blank" rel="noopener">${T('Write to the team','Parašyti komandai')}</a></div>
 <div><h4>ETERIS</h4><a href="#about">${T('About','Apie')}</a><a href="#guide">${T('Privacy and accessibility','Privatumas ir prieinamumas')}</a><a href="${R}" target="_blank" rel="noopener">GitHub</a><a href="${R}/blob/main/CHANGELOG.md" target="_blank" rel="noopener">${T('Version','Versija')} 0.5.0-preview</a><a href="ETERIS-offline.zip" download>${T('Offline ZIP','Versija be interneto')}</a></div></div>`
}
function demoDialog(){
 const m=$('#modal');m.innerHTML=`<div class="stack"><h2 class="h3">${T('This is a demonstration','Tai demonstracija')}</h2><p>${T(`You are looking at how ETERIS would work with ${NET.length} stations in place. The stations are not installed yet and every value is simulated.`,`Čia matai, kaip ETERIS veiktų, jei ${NET.length} stotys jau stovėtų. Stočių dar nėra, visos reikšmės simuliuotos.`)}</p><p>${T('Real public stations, run by other people, are one tap away. The two are never mixed, and every download says which one it holds.','Tikros viešos stotys, kurias prižiūri kiti žmonės, pasiekiamos vienu paspaudimu. Tikros ir demonstracinės stotys rodomos atskirai, o atsisiųstame faile parašyta, kokie tai duomenys.')}</p><div class="acts"><button type="button" class="btn" id="dR">${T('Show real data','Rodyti tikrus duomenis')}</button><button type="button" class="ghost" id="dC">${T('Continue','Tęsti')}</button></div></div>`
 $('#dC').onclick=()=>dlg.close();$('#dR').onclick=()=>{dlg.close();if(AT.on&&AT.v!=='data')return atSource('real');if(curRoute().n==='map')setMode('real');else{APP.mode='real';AT.s=AT.s2='';location.hash=atlasFits()?'atlas?l=birds':'map'}}
 dlg.showModal()
}
document.addEventListener('click',e=>{const d=e.target.closest('[data-demo]');if(d)return demoDialog();const v=e.target.closest('[data-rv-to]');if(v){const to=v.dataset.rvTo;$('.obs').dataset.rv=to;v.dataset.rvTo=to==='list'?'map':'list';v.textContent=to==='list'?T('Map','Žemėlapis'):T('List','Sąrašas');OBS.map?.invalidateSize();return}const m=e.target.closest('[data-mode]');if(m)setMode(m.dataset.mode)})
let shown='',fitWas=atlasFits(),fitHash='' // the address that a narrow window could not open
function route(keep){
 let {n,p}=curRoute();if(n==='atlas')fitHash=atlasFits()?'':location.hash
 // Links to a part of a page, and addresses from earlier versions. An unknown address opens Home.
 const part=PARTS[n]||(n.startsWith('res-')?'research':'')
 if(part&&part===shown){document.getElementById(n)?.scrollIntoView();return}
 const partId=part?n:'';if(part)n=part
 else if(!NEW[n]&&!OLD[n]&&!MOVED[n]&&n!=='lt'){const l=n.toLowerCase();n=NEW[l]||OLD[l]||MOVED[l]||l==='lt'?l:'home';history.replaceState(null,'',location.pathname+location.search+'#'+n)}
 if(n==='lt'){setLang('lt');history.replaceState(null,'',location.pathname+'?lang=lt#home');n='home'}
 if(MOVED[n]){history.replaceState(null,'',location.pathname+location.search+'#'+MOVED[n]);({n,p}=curRoute())}
 {const to=atlasFits()?ALIAS[n]&&['atlas',ALIAS[n](p)]:BACKS[n]?.(p);if(to&&!(n==='map'&&/[?&]o[vs]=/.test(location.search))){history.replaceState(null,'',location.pathname+location.search+'#'+to[0]+(qs(to[1])?'?'+qs(to[1]):''));({n,p}=curRoute())}}
 for(const f of [clipStop,()=>stopRecording(),()=>clearInterval(pollET),()=>clearStreet(),()=>stopDay(),stopClip,stopMix,silence])try{f()}catch(e){}
 if(dlg.open)dlg.close()
 try{obsDispose()}catch(e){}
 mapDispose();atDispose();homeOff()
 const Q=new URLSearchParams(location.search)
 // Links shared from the earlier real-data map keep their view: it lives on the layers page now.
 if(n==='map'&&(Q.has('ov')||Q.has('os'))){history.replaceState(null,'',location.pathname+location.search+'#layers');n='layers'}
 if(n!=='layers'&&(Q.has('ov')||Q.has('os')))history.replaceState(null,'',location.pathname+(LANG.now==='lt'?'?lang=lt':'')+location.hash)
 const real=n==='layers',old=!!OLD[n]
 document.getElementById('oldcss').disabled=!old;main.className=old?'old':'';document.body.dataset.page=n;ltStop()
 $('#foot').hidden=n==='map'||n==='atlas'
 drawShell(n)
 if(real){observatoryView();$('.obsHero').outerHTML=`<div class="realBar"><a class="back" href="#atlas">${ico('back')} ${T('Atlas','Atlasas')}</a><h1>${T('Satellite and sensor layers','Palydovų ir jutiklių sluoksniai')}</h1><p>${T('Night light, haze, rain radar and other networks’ sensors on one map. Species names come from a computer and may be wrong.','Naktinės šviesos, migla, lietaus radaras ir kitų tinklų jutikliai viename žemėlapyje. Rūšis atpažįsta kompiuteris, todėl gali pasitaikyti klaidų.')}</p></div>`
  $('#obsWorld').textContent=T('World','Pasaulis');$('#obsLayersBtn').firstChild.data=T('More data ','Daugiau ')
  $('#obsWorld').insertAdjacentHTML('beforebegin',`<button type="button" class="outline rvb" data-rv-to="list">${T('List','Sąrašas')}</button>`)}
 else if(NEW[n])NEW[n](p)
 else if(OLD[n]){
  if(p.city!=null)chapterCity=p.city
  OLD[n][0]();pageAccess()
  if(['build','research','about','network'].includes(n))main.querySelectorAll('small').forEach(x=>{if(/^\d\d\w? \/ /.test(x.textContent)&&x.nextElementSibling)x.hidden=true})
  const [,e,l,to]=OLD[n],b=to===n?'':`<a class="back" href="#${to}">${ico('back')} ${T(...({learn:['Field guide','Žinynas'],atlas:['Atlas','Atlasas'],join:['Take part','Prisidėti'],research:['Data and methods','Duomenys ir metodai'],about:['About','Apie']}[to]))}</a>`
  main.insertAdjacentHTML('afterbegin',`<div class="oldTop">${b}${SIMULATED.includes(n)?demoTag().replace('data-demo','data-demo'):''}${n==='local'?`<span class="real">${T('City model, 2023. Not a measurement.','Miesto modelis, 2023 m. Ne matavimas.')}</span>`:''}</div>`)
  const h=main.querySelector('h1');if(h)h.textContent=T(e,l)
  if(n==='research')(main.querySelector('.heroO')||main.querySelector('.oldTop')).insertAdjacentHTML('afterend',`<a class="exB" href="#example"><span><b>${T('A worked example with real data','Išsamus pavyzdys su tikrais duomenimis')}</b><span>${T('Do louder hours have fewer bird calls? Six stations on six continents, with every step you can repeat.','Ar garsesnėmis valandomis mažiau paukščių balsų? Šešios stotys šešiuose žemynuose ir kiekvienas žingsnis, kurį gali pakartoti.')}</span></span>${goI()}</a>`)
  if(n==='local')main.querySelector('.heroO p').textContent='A night noise model published by the city of Kaunas. Two sites carry the map class.'
 }else main.innerHTML=`<section class="wrap band"><div class="stack"><h1 class="page">${T('This page does not exist','Tokio puslapio nėra')}</h1><p class="lead">${T('The address may be old. Start from the Atlas or from home.','Galbūt adresas senas. Pradėk nuo atlaso arba pradžios.')}</p><div class="acts"><a class="btn" href="#map">${T('Open the Atlas','Atverti atlasą')}</a><a class="ghost" href="#home">${T('Home','Pradžia')}</a></div></div></section>`
 if((old||n==='learn')&&LANG.now==='lt')ltStart()
 const t=n==='species'&&SP[p.id]?spName(p.id):OLD[n]?T(OLD[n][1],OLD[n][2]):TITLES[n]?T(...TITLES[n]):'ETERIS'
 document.title='ETERIS · '+t
 const key=n+(p.id||p.sci||'')
 if(shown&&key!==shown&&keep!==true){main.classList.remove('in');void main.offsetWidth;main.classList.add('in')}
 if(keep!==true&&key!==shown&&!p.to)scrollTo(0,0)
 if(shown&&keep!==true&&key!==shown)main.focus({preventScroll:true})
 shown=key
 if(partId)document.getElementById(partId)?.scrollIntoView()
}
window.onhashchange=()=>route()
addEventListener('resize',()=>{
 if(NM)NM.invalidateSize();if(atlasFits()===fitWas)return
 fitWas=atlasFits();const n=curRoute().n;if(fitWas&&n==='map'){if(fitHash)history.replaceState(null,'',location.pathname+location.search+fitHash);route()}else if(!fitWas&&n==='atlas')route();else if(n!=='atlas')drawShell(n)
})
for(const x of Object.values(SP)){const o=x.old&&speciesInfo[x.old];if(o){LTD[o.looks]=x.look[1];LTD[o.sound]=x.sound[1];LTD[o.where]=x.where[1];LTD[o.regions]=x.where[1]}}
initLang();$('#skip').onclick=e=>{e.preventDefault();main.focus();main.scrollIntoView()}
route()
