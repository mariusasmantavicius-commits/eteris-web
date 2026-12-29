// ETERIS · exhibition screen. Off by default. Open index.html?kiosk=1 (English: ?kiosk=1&lang=en), end with ?kiosk=0.
// Optional: &idle=60 sets the seconds without touch before the question appears (15 to 900, default 120).
(function(){
 // The address as it was opened: the map has already rewritten location by now.
 const KEY='eteris-kiosk',WARN=15,q=new URL(performance.getEntriesByType('navigation')[0]?.name||location.href).searchParams,clamp=n=>Math.min(900,Math.max(15,n))
 const keep=v=>{try{v?sessionStorage.setItem(KEY,JSON.stringify(v)):sessionStorage.removeItem(KEY)}catch(e){}}
 let cfg=null
 if(q.get('kiosk')==='0')return keep(null)
 // The app rewrites its own address, so the setting is also kept for this browser tab.
 if(q.get('kiosk')==='1')keep(cfg={idle:clamp(+q.get('idle')||120),lang:q.get('lang')==='en'?'en':'lt'})
 else try{cfg=JSON.parse(sessionStorage.getItem(KEY))}catch(e){}
 if(!cfg)return
 document.documentElement.dataset.kiosk=''

 // 1. Return to the beginning when nobody is using the screen.
 let last=Date.now(),used=false,asked=0,busy=false
 const ask=document.createElement('dialog');ask.className='kioskAsk';ask.setAttribute('aria-labelledby','kioskT')
 const link=document.createElement('dialog');link.className='kioskAsk';link.setAttribute('aria-labelledby','kioskL')
 const bar=document.createElement('div');bar.className='kioskBar';bar.setAttribute('role','status');bar.hidden=true
 document.body.append(ask,link,bar)
 // While the question is open only a tap on it counts, so the tap cannot reach the page underneath.
 const awake=()=>{if(!ask.open){last=Date.now();used=true}}
 const go=()=>{if(busy)return;asked=0;last=Date.now();ask.close()}
 ask.onclick=go;ask.oncancel=e=>{e.preventDefault();go()}
 for(const e of ['pointerdown','pointermove','touchmove','wheel','keydown','input'])addEventListener(e,awake,{capture:true,passive:true})
 // Someone listening to a recording is not idle. An endless stream does not count.
 const playing=()=>[clipOn,clipA].some(a=>a&&!a.paused&&!a.ended&&Number.isFinite(a.duration))
 function question(){
  asked=Date.now()
  ask.innerHTML=`<h2 class="h3" id="kioskT">${T('Are you still here?','Ar dar esi čia?')}</h2><p>${T('The screen returns to the beginning in','Ekranas grįš į pradžią po')} <b id="kioskN">${WARN}</b> s.</p><button type="button" class="btn">${T('Continue','Tęsti')}</button>`
  ask.showModal()
 }
 async function reset(){
  if(busy)return;busy=true
  // Answers and settings of the previous visitor do not stay on a shared screen.
  try{for(const k of Object.keys(localStorage))if(k.startsWith('eteris-'))localStorage.removeItem(k)}catch(e){}
  const home=location.pathname+(cfg.lang==='en'?'?lang=en':'')+'#home'
  let ok=false
  try{const c=new AbortController(),t=setTimeout(()=>c.abort(),4000);ok=(await fetch(location.pathname,{method:'HEAD',cache:'no-store',signal:c.signal})).ok;clearTimeout(t)}catch(e){}
  history.replaceState(null,'',home)
  // A full reload is the cleanest start. Without a connection it would show the browser's error page, so the open page is reused.
  if(ok)return location.reload()
  for(const d of document.querySelectorAll('dialog[open]'))d.close()
  Object.assign(APP,{s:null,s2:'',sig:'life',back:0,mode:'real',view:'map',all:false,sp:0,c:null,z:null,scope:'lt'})
  document.documentElement.dataset.theme='light'
  setLang(cfg.lang,false);route();scrollTo(0,0)
  used=false;asked=0;last=Date.now();busy=false
 }

 const netBad=()=>(APP.scope==='lt'?LTNOW:REAL).state==='error',loadHere=f=>APP.scope==='lt'?loadLT(f):loadCities(f)
 // 2. Say so when live data is missing. Demonstration data is offered, never swapped in silently.
 let barKey='',tried=0
 function network(){
  const off=!navigator.onLine,bad=off||netBad(),demo=curRoute().n==='map'&&APP.mode==='demo',key=bad?[off,demo,LANG.now].join():''
  if(bad&&navigator.onLine&&Date.now()-tried>6e4){tried=Date.now();loadHere(true).then(redraw,()=>{})}
  if(key===barKey)return
  barKey=key;bar.hidden=!bad;document.documentElement.toggleAttribute('data-kiosk-off',bad)
  if(!bad)return
  bar.innerHTML=`<p><b>${off?T('No internet connection.','Nėra interneto ryšio.'):T('The public stations do not answer now.','Viešos stotys dabar neatsako.')}</b> ${demo?T('You are looking at simulated data.','Matai simuliuotus duomenis.'):T('Live data and recordings may be missing.','Tikrų duomenų ir įrašų gali trūkti.')}</p>${demo?'':`<button type="button" class="btn">${T('Open the demonstration','Atverti demonstraciją')}</button>`}`
  const b=bar.querySelector('button');if(b)b.onclick=()=>{if(curRoute().n==='map')setMode('demo');else location.hash='map?m=demo'}
 }
 const redraw=()=>{if(['home','map'].includes(curRoute().n)&&APP.mode==='real'&&APP.view!=='card'&&!document.querySelector('dialog[open]'))route(true)}
 addEventListener('offline',network)
 addEventListener('online',()=>{network();loadHere(true).then(redraw,()=>{})})

 // 3. Keep the browser on ETERIS: other websites, mail and downloads open on the visitor's own phone instead.
 const leaves=a=>a.hasAttribute('download')||a.target==='_blank'||a.origin!==location.origin||a.pathname!==location.pathname
 function stay(url){
  const web=/^https?:/.test(url)
  link.innerHTML=`<h2 class="h3" id="kioskL">${T('This screen stays in ETERIS','Šiame ekrane lieka tik ETERIS')}</h2><p>${web?T('You can open this address on your own phone:','Šį adresą gali atsiverti savo telefone:'):T('Files cannot be saved here. Open ETERIS on your own phone to download them.','Čia failų išsaugoti negalima. Atsiversk ETERIS savo telefone ir atsisiųsk juos ten.')}</p>${web?'<p class="kioskU"></p>':''}<button type="button" class="btn">${T('Close','Uždaryti')}</button>`
  if(web)link.querySelector('.kioskU').textContent=url.replace(/^https?:\/\//,'').slice(0,160)
  link.querySelector('button').onclick=()=>link.close()
  if(!link.open)link.showModal()
 }
 document.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(a&&leaves(a)){e.preventDefault();e.stopImmediatePropagation();stay(a.href)}},true)
 // The app saves files with a link that is never on the page.
 const click=HTMLAnchorElement.prototype.click
 HTMLAnchorElement.prototype.click=function(){return leaves(this)?stay(this.href):click.call(this)}
 window.open=u=>{stay(String(u||''));return null}
 addEventListener('contextmenu',e=>e.preventDefault())

 setInterval(()=>{
  network()
  if(!used||busy)return
  if(playing()&&!ask.open){last=Date.now();return}
  if(ask.open){const n=WARN-Math.floor((Date.now()-asked)/1000);if(n<=0)reset();else document.getElementById('kioskN').textContent=n;return}
  if(Date.now()-last>=cfg.idle*1000)question()
 },500)
})()
