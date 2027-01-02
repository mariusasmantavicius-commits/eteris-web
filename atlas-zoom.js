// ETERIS · Atlas camera: five scales, the flights between them, what the wheel does and how the filters follow.
// The wheel moves from the world to a continent, a country, a city and a station, always towards the place under the pointer.
// Both map engines draw whatever camera they are given here, so a flight looks the same with and without a graphics card.
const CAM={p:null,raf:0}
// Raised marks need a tilted view. From a country inwards the ground is always seen a little from the side, unless a flat picture lies on it.
const atUp=()=>!ASET.plain&&!!LAYS[AT.lay]&&(['net','rad','cov','way'].includes(LAYS[AT.lay].k)||LAYS[AT.lay].k==='gbif'&&!AT.lite)
function tiltOf(l){
 if(AT.v!=='globe'||ASET.plain||AT.twin||l<1||l>2)return 0 // a city is read from above
 if(AT.lite&&['ras','gbif'].includes(LAYS[AT.lay]?.k))return 0
 return ['way','gbif'].includes(LAYS[AT.lay]?.k)?[0,24,34,42,54][l]:atUp()?[0,46,44,46,54][l]:[0,0,28,42,54][l] // routes and records reach far north and south, so they are seen more from above
}
const lvlAt=gz=>{const s=atSteps();let l=0;while(l<4&&gz>s[l])l++;return l}

// ---------- flights ----------
// The shortest way that the eye can follow: van Wijk and Nuij, Smooth and efficient zooming and panning (2003).
function camPath(a,b){
 const Q=1.25,W=Math.max(320,atFree().w),wd=gz=>W/(512*2**gz),dl=((b.lon-a.lon+540)%360)-180,u1=obsHaversine(a.lat,a.lon,b.lat,b.lon)/40030,w0=wd(a.gz),w1=wd(b.gz),top=AT.v==='2d'?-1:Math.min(fitGZ(),a.gz,b.gz)
 let S,at
 if(u1<1e-6||Math.abs(u1/w0)<1e-4){const k=w1<w0?-1:1;S=Math.abs(Math.log(w1/w0))/Q;at=s=>[S?s/S:1,w0*Math.exp(k*Q*s)]}
 else{
  const q2=Q*Q,B=(w,sg)=>(w1*w1-w0*w0+sg*q2*q2*u1*u1)/(2*w*q2*u1),r=b=>Math.log(Math.sqrt(b*b+1)-b),r0=r(B(w0,1)),r1=r(B(w1,-1))
  S=(r1-r0)/Q;at=s=>[w0/q2*(Math.cosh(r0)*Math.tanh(Q*s+r0)-Math.sinh(r0))/u1,w0*Math.cosh(r0)/Math.cosh(Q*s+r0)]
 }
 const near=Math.abs(a.gz-b.gz)<.02&&u1<1e-6
 return {S:near?Math.abs((a.pitch||0)-(b.pitch||0))/60:S,at:t=>{
  if(t>=1)return b;if(t<=0)return a
  const [f,w]=near?[t,w0]:at(t*S),k=near?t:clamp(f,0,1)
  return {lon:((a.lon+dl*k+540)%360)-180,lat:a.lat+(b.lat-a.lat)*k,gz:Math.max(top,Math.log2(W/(512*w))),pitch:(a.pitch||0)+((b.pitch||0)-(a.pitch||0))*t*t*(3-2*t)}
 }}
}
function camStop(){if(CAM.p){CAM.p=null;AT.fly=0;cancelAnimationFrame(CAM.raf);CAM.raf=0;EN?.rest()}}
function camRun(){
 if(CAM.raf)return
 let last=performance.now();const tick=now=>{
  CAM.raf=0;const P=CAM.p;if(!P||!EN)return
  const dt=Math.min(.06,Math.max(.001,(now-last)/1000));last=now;let s,done
  if(P.ms){P.t=Math.min(1,P.t+dt*1000/P.ms);s=P.t<.5?4*P.t**3:1-(2-2*P.t)**3/2;done=P.t>=1}
  else{const x=P.t-P.goal,a=(P.v+P.w*x)*dt,e=Math.exp(-P.w*dt);P.t=P.goal+(x+a)*e;P.v=(P.v-P.w*a)*e;done=P.sure&&Math.abs(P.t-P.goal)<.002;s=done?P.goal:P.t}
  EN.jump(P.path.at(s))
  if(done){CAM.p=null;AT.fly=0;EN.rest();if(s===1)P.then?.();return}
  CAM.raf=requestAnimationFrame(tick)
 }
 CAM.raf=requestAnimationFrame(tick)
}
// Every flight that is not made by the wheel. o: lon, lat, gz, pitch, world, then.
function camGo(o){
 const f=fitGZ(),w=o.world&&AT.v==='2d'?worldFlat():null,gz=w?w.gz:o.gz??f,to=w||{lon:o.lon,lat:clamp(o.lat,-80,82),gz,pitch:o.pitch??tiltOf(lvlAt(gz))},a=EN.view()
 camStop();if(atCalm()){EN.jump(to);EN.rest();o.then?.();return}
 const path=camPath(a,to);if(path.S<.004){EN.jump(to);EN.rest();o.then?.();return}
 AT.where=atWhere(to);CAM.p={path,t:0,stage:o.step?lvlAt(gz):undefined,ms:clamp(420+path.S*470,460,2900),to,then:o.then};AT.fly=1;camRun()
}
const worldFlat=()=>{const f=atFree(),z=Math.log2(Math.max((f.W-f.fl-f.fr)/512,f.h/430));return {lon:10,lat:24,gz:gzOf(z,24),pitch:0}}
// When a layer stands up or lies down, the view tilts with it.
function atTilt(){if(!EN||CAM.p||AT.v!=='globe')return;const v=EN.view(),t=tiltOf(AT.lvl);if(Math.abs((v.pitch||0)-t)>1.5)camGo({...v,pitch:t})}

// ---------- the five scales as cameras ----------
function landNear(p,max=16){ // the land under the pointer, or the closest one a little way off the coast
 const f=countryAt(p.lon,p.lat);if(f||!GEO)return f
 const c=nearCity(p,30),q=c&&GEO.find(f=>f.c===c[1]);if(q)return q
 let b=null,m=max/57.3;for(const [x,y] of pixLand()){if(Math.abs(y-p.lat)>max)continue;const d=obsHaversine(p.lat,p.lon,y,x)/6371;if(d<m){m=d;b=[x,y]}}
 return b?countryAt(b[0],b[1])||GEO.find(f=>f.big&&b[0]>=f.big[0]&&b[0]<=f.big[2]&&b[1]>=f.big[1]&&b[1]<=f.big[3]):null
}
const towards=(a,p,k)=>({lon:((a.lon+(((p.lon-a.lon+540)%360)-180)*k+540)%360)-180,lat:a.lat+(p.lat-a.lat)*k})
// The city that somebody pointing here most likely means: close to the pointer, and rather a large one.
function cityFor(p,gz){
 const t=EN&&townAt(p);if(t)return t // a name on the map under the pointer comes first
 const px=40030/(512*2**gz),max=clamp(px*130,25,170);let b=null,m=1e9
 for(let i=0;i<cities.length;i++){const c=cities[i];if(Math.abs(c[2]-p.lat)>1.6||Math.abs(c[3]-p.lon)>4)continue;const d=obsHaversine(p.lat,p.lon,c[2],c[3]);if(d>max)continue;const q=d+max*.9*i/cities.length;if(q<m){m=q;b=c}}
 for(const l of TWN.m.values())for(const t of l){if(Math.abs(t[2]-p.lat)>1.6||Math.abs(t[3]-p.lon)>4)continue;const d=obsHaversine(p.lat,p.lon,t[2],t[3]),q=d+max*clamp(.8-.16*Math.log10(t[4]+1),.2,.75);if(d<max&&q<m){m=q;b=t}}
 for(const t of mapTowns()){const d=obsHaversine(p.lat,p.lon,t.lat,t.lon);if(t.c!=='village'&&d<max){const q=d+max*(t.c==='city'?.35:.6);if(q<m){m=q;b=[t.n,countryAt(t.lon,t.lat)?.c||'',t.lat,t.lon,t.n]}}}
 return b
}
function postFor(p,max){let b=null,m=max;for(const s of atPosts()){const d=kmTo(s,p);if(d<m){m=d;b=s}}return b}
const atPosts=()=>{const L=LAYS[AT.lay];return L?.k==='net'?atPlaces():atMode()==='demo'?NET:[...new Map([...REAL.near,...REAL.list].filter(s=>s.lat!=null).map(s=>[s.id,s])).values()]}
// The place a layer is about, such as Europe for the radars, fitted to the window.
const spotCam=L=>{const f=atFree(),z=Math.log2(Math.min(f.h/636,f.w/600));return {...L.spot,gz:Math.max(atSteps()[0]+.15,L.spot.gz+z*.9),pitch:tiltOf(1)}}
// The camera of one scale around a point, with the name of what will be seen. k says what it is, for the outline under the pointer.
function stageCam(l,p){
 const f=atFree(),st=atSteps(),z=Math.log2(Math.min(f.h/636,f.w/600)),pitch=tiltOf(l)
 if(l<=0)return AT.v==='2d'?{...worldFlat(),n:T('World','Pasaulis'),k:'w'}:{lon:p.lon,lat:clamp(p.lat*.5,-28,30),gz:fitGZ(),pitch:0,n:T('World','Pasaulis'),k:'w'}
 if(l===1){
  const c=landNear(p),k=c&&contAt(c.c,p.lon,p.lat);if(!k)return {...towards(p,p,0),gz:st[0]+.6,pitch,n:'',k:''}
  const [e,lt,[x,y,cz]]=CONT[k],a=towards({lon:x,lat:y},p,k==='as'?.55:k==='eu'?.3:.38);return {lon:a.lon,lat:clamp(a.lat,-70,72),gz:clamp(cz+z*.9,st[0]+.2,st[1]-.25),pitch,n:T(e,lt),k:'r',key:k}
 }
 if(l===2){
  const c=landNear(p,4);if(!c)return {lon:p.lon,lat:p.lat,gz:st[1]+.9,pitch,n:'',k:''}
  const b=c.big,m={lon:(b[0]+b[2])/2,lat:(b[1]+b[3])/2},w=Math.max(1,(b[2]-b[0])*Math.cos(m.lat*RAD)),h=Math.max(1,b[3]-b[1]),gz=Math.log2(Math.min(f.w/w,f.h/h)*360/512)-.12-(pitch?.1:0),lo=st[1]+.2
  const big=gz<lo-.1,a=big?towards(m,p,.8):towards(m,p,.12);return {lon:a.lon,lat:a.lat,gz:clamp(gz,lo,st[2]-.12),pitch,n:landName(c.c,c.n),k:'c',f:c}
 }
 if(l===3){const c=cityFor(p,EN.view().gz),gz=Math.max(11.4+z*.8,st[2]+.5);return c?{lon:c[3],lat:c[2],gz,pitch,n:cityLabel(c),k:'t',at:[c[3],c[2]]}:{lon:p.lon,lat:p.lat,gz:Math.max(9.6,st[2]+.5),pitch,n:'',k:''}}
 const s=postFor(p,Math.max(1.2,40030/(512*2**EN.view().gz)*150));return s?{lon:s.lon,lat:s.lat,gz:15.5,pitch,n:s.rep||!s.real?cityName(s):s.name||cityName(s),k:'s',id:s.id,at:[s.lon,s.lat]}:{lon:p.lon,lat:p.lat,gz:15.1,pitch,n:'',k:''}
}
// One scale in or out. at: the point it goes to. soft: the first small movement of a trackpad, which may still fall back.
function camStep(dir,at,soft){
 if(!EN||AT.v==='data')return
 const P=CAM.p,v=EN.view(),on=P?.stage!=null,from=on?P.stage:AT.lvl,l=from+dir
 if(l<0){if(!on&&Math.abs(v.gz-(AT.v==='2d'?worldFlat().gz:fitGZ()))>.05)atWorld();return}
 let to=l>4?{...towards(v,at||v,.35),gz:Math.min(17,v.gz+.8),pitch:v.pitch}:stageCam(l,dir>0?at||v:on?P.to:v)
 if(dir>0&&to.gz<v.gz+.35)to=l<4?stageCam(l+1,at||v):{...to,gz:Math.min(17,v.gz+.7)}
 if(dir<0&&to.gz>v.gz-.2)to=stageCam(Math.max(0,l-1),v)
 atDid('move');atTip();const id=to.id,then=()=>{atAimOff();if(id&&id!==AT.s&&!AT.panel){atSel(id,{still:1});AT.zs=id}}
 if(atCalm()){CAM.p=null;EN.jump(to);EN.rest();then();return to}
 const path=camPath(v,to);AT.where=atWhere(to);CAM.p={path,to,stage:l>4?4:lvlAt(to.gz),dir,t:0,v:0,goal:soft?0:1,sure:!soft,w:clamp(8.2/(.55+path.S*.38),3,9),then};AT.fly=1;atAimFor(dir>0?to:null);camRun();return to
}
const WH={last:0,peak:0,pad:0,t:0}
function atWheel(e){
 if(AT.v==='data'||!EN)return
 e.preventDefault();const dy=e.deltaY*(e.deltaMode===1?34:e.deltaMode===2?400:1),d=Math.abs(dy);if(d<.5)return
 const now=e.timeStamp||performance.now(),gap=now-WH.last,b=$('#at').getBoundingClientRect(),here=EN.at(e.clientX-b.left,e.clientY-b.top),dir=dy<0?1:-1;WH.last=now
 // While the pointer rests, it keeps meaning the place it was put on, although the map has moved under it.
 const at=WH.ll&&Math.hypot(e.clientX-WH.x,e.clientY-WH.y)<9&&EN===WH.en?WH.ll:here;if(at!==WH.ll){WH.ll=dir>0?at:null;WH.x=e.clientX;WH.y=e.clientY;WH.en=EN}
 if(e.ctrlKey){ // two fingers on a trackpad: free zoom around the pointer
  camStop();WH.ll=null;const v=EN.view(),at=here,dz=clamp(-dy/70,-.6,.6),gz=clamp(v.gz+dz,AT.v==='2d'?.5:fitGZ(),17.2),k=1-2**(v.gz-gz);EN.jump({...towards(v,at||v,at?k:0),gz,pitch:tiltOf(lvlAt(gz))});EN.rest();return
 }
 if(gap>140){WH.peak=0;WH.pad=0}
 WH.peak=Math.max(WH.peak,d);WH.pad=WH.pad*.75+(gap<28&&d%60?.25:0)
 const P=CAM.p,pad=WH.pad>.4||d<40
 if(P?.stage!=null&&P.dir===dir){
  if(!P.sure){P.goal=Math.min(1,P.goal+d/230);if(P.goal>.5)P.sure=P.goal=1;else settle();return}
  if(pad?P.t<.9||d<WH.peak*.4||d<12:P.t<.5)return
 }else if(!P&&gap<140&&pad&&WH.done===dir)return // the tail of the same gesture does not start another step
 WH.done=dir;const to=camStep(dir,at,pad&&d<40);if(dir>0&&to?.k==='t')WH.ll={lon:to.lon,lat:to.lat} // from far away a pixel is twenty kilometres wide, so the town that was found is meant from now on
 if(CAM.p&&!CAM.p.sure){CAM.p.goal=d/230;settle()}
}
const settle=()=>{clearTimeout(WH.t);WH.t=setTimeout(()=>{const P=CAM.p;if(P&&!P.sure){P.sure=1;P.goal=P.goal>.14?1:0;if(!P.goal)atAimOff()}},150)}

// ---------- what lies under the pointer, before the wheel turns ----------
const AIM={key:'',at:null,n:''}
function atAimOff(){if(!AIM.key)return;AIM.key='';AIM.at=null;EN?.data('aim',FC([]));EN?.aim();airAsk()}
function atAimFor(c){
 if(!c||!c.k||c.k==='w'){atAimOff();return}
 const key=c.k+(c.key||c.f?.c||c.id||c.n);if(key===AIM.key)return
 AIM.key=key;AIM.n=c.n;AIM.at=c.at||null
 EN.aim();const F=fSides().length?[]:c.k==='r'?contShapes(c.key):c.k==='c'?[c.f]:[];EN.data('aim',FC(F.map(f=>({type:'Feature',properties:{l:c.k==='c'?1:0},geometry:{type:'MultiPolygon',coordinates:f.P}}))));airAsk()
}
// Shows where one turn of the wheel would lead. Returns the words for the tip.
function atAim(ll){
 if(!ll||AT.fly||!GEO||AT.area?.pick||AT.lvl>3||AT.panel==='listen'){if(!AT.fly)atAimOff();return ''}
 const c=stageCam(AT.lvl+1,ll);atAimFor(c);return c.k?`<b>${c.n}</b>${(ASET.wheel||0)<4?`<span>${T('Turn the wheel to go there','Pasuk ratuką ir priartėsi')}</span>`:''}`:''
}

// ---------- the filters follow the scale ----------
// A layer that has nothing more to say hands over to its closest relative, and comes back on the way out.
const HAND={way:[3,'stations'],move:[3,'birds'],gaps:[2,'stations'],glow:[3,'light'],haze:[3,'pm']}
function atHand(){
 const l=AT.lvl,h=HAND[AT.lay],w=AT.hand;let n=''
 if(AT.s&&AT.zs===AT.s&&!AT.s2&&!AT.panel&&l<4){AT.s='';AT.zs='';AT.h=null;AT.span=24;atAll()} // a station that the wheel opened closes on the way out
 cyHand();if(CY.on)return
 if(!l)AT.noAuto=0
 if(w&&AT.lay===w.to&&l<w.at){n=w.from;AT.hand=null}
 else if(h&&l>=h[0]){AT.hand={from:AT.lay,to:h[1],at:h[0]};n=h[1]}
 else if((!AT.lay||AT.auto)&&l>0&&!AT.noAuto&&!AT.panel&&!AT.s&&!AT.at&&!AT.twin){
  // Nothing chosen: over Europe and Africa a continent shows where birds migrate, closer in and elsewhere it shows who listens there.
  const c=(CAM.p?atWhere(CAM.p.to):AT.where)?.cont,k=l===1&&['eu','af'].includes(c)?'way':'stations';if(AT.lay!==k){AT.auto=1;AT.lay=k;AT.cat=LAYS[k].c;AT.ws=AT.ws2=AT.wj=AT.wj2='';AT.pin=null;atAll()}return}
 else if(AT.auto&&!l&&!AT.s){AT.auto=0;AT.lay='';AT.cat='';AT.pin=null;atAll();return}
 if(!n)return
 if(AT.hand)atSay2(T(`${layName(AT.hand.from)}: too coarse here. Now showing ${layName(n).toLowerCase()}.`,`${layName(AT.hand.from)}: čia per stambu. Dabar rodoma: ${layName(n).toLowerCase()}.`))
 AT.lay=n;AT.cat=LAYS[n].c;if(AT.lay2===n)AT.lay2='';AT.h=null;AT.pin=null;atAll()
}
let say2T=0
function atSay2(t){const el=$('#atO');if(!el)return;clearTimeout(say2T);AT.said=t;atOut();say2T=setTimeout(()=>{AT.said='';atOut()},4200)}

// ---------- moving parts ----------
// Rows that stay slide to their new place, new ones come in one after another, old ones fade where they stood.
function flip(el,draw,sel='[data-k]'){
 const calm_=atCalm()||!el.animate,was=new Map();if(!calm_)el.querySelectorAll(sel).forEach(x=>{const b=x.getBoundingClientRect();if(b.height)was.set(x.dataset.k,{b,x})})
 draw();if(calm_)return
 el.classList.add('mv');clearTimeout(el.mvT);el.mvT=setTimeout(()=>el.classList.remove('mv'),620)
 let n=0;const at=el.getBoundingClientRect()
 el.querySelectorAll(sel).forEach(x=>{const o=was.get(x.dataset.k),b=x.getBoundingClientRect();if(!b.height)return
  if(o){was.delete(x.dataset.k);const d=o.b.top-b.top;if(Math.abs(d)>1&&!x.parentElement.closest(sel))x.animate([{transform:`translateY(${d}px)`},{transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'})}
  else x.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:380,delay:60+22*n++,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'})})
 was.forEach(({b,x})=>{if(x.dataset.k[0]!=='l'||n>30)return;const c=document.createElement('ul');c.className='lays';c.append(x.cloneNode(true));c.firstChild.removeAttribute('data-k');c.setAttribute('aria-hidden','true');c.inert=true;Object.assign(c.style,{position:'absolute',left:b.left-at.left+'px',top:b.top-at.top+'px',width:b.width+'px',margin:0,padding:0,pointerEvents:'none'});el.append(c);c.animate([{opacity:1},{opacity:0,transform:'translateX(10px)'}],{duration:200,easing:'ease-out'}).onfinish=()=>c.remove()})
}
// The panel on the right arrives from its own side.
function panelIn(el){if(atCalm()||!el.animate)return;[...el.children].forEach((x,i)=>x.animate([{opacity:0,transform:'translateX(18px)'},{opacity:1,transform:'none'}],{duration:420,delay:Math.min(i,7)*34,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'}))}

// ---------- the scale, above the filters ----------
function atScale(){
 const el=$('#atG');if(!el)return
 if(!el.firstChild){
  el.innerHTML=`<button type="button" class="gz" data-z="-1" aria-label="${T('One scale out','Nutolinti per vieną mastelį')}">−</button><ol>${LEVELS.map(([e,l],i)=>`<li><button type="button" data-l="${i}" aria-label="${T(e,l)}" title="${T(e,l)}"></button></li>`).join('')}</ol><button type="button" class="gz" data-z="1" aria-label="${T('One scale in','Priartinti per vieną mastelį')}">+</button><p id="atGn"></p>`
  el.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>camStep(+b.dataset.z))
  el.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{const l=+b.dataset.l;if(!l)return atWorld();const c=stageCam(l,EN.view());AT.back=[];camGo({...c,step:1,then:()=>c.id&&atSel(c.id,{still:1})})})
 }
 el.querySelectorAll('[data-l]').forEach((b,i)=>{b.toggleAttribute('data-in',i<=AT.lvl);if(i===AT.lvl)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')})
 const p=$('#atGn'),t=T(...LEVELS[AT.lvl]);if(p.textContent!==t){p.textContent=t;if(!atCalm())p.animate?.([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'})}
}

// ---------- the globe that carries over from Home, and stands in until the map is ready ----------
let GHO=null
function ghostKeep(cv,g){ // called while Home is taken down
 const b=cv.getBoundingClientRect();if(b.bottom<40||atCalm())return false
 g.freeze();Object.assign(cv.style,{position:'fixed',left:b.left+'px',top:b.top+'px',width:b.width+'px',height:b.height+'px',zIndex:3,pointerEvents:'none',margin:0});cv.removeAttribute('id');cv.className='carry';document.body.append(cv);GHO={cv,g,b,fill:.96};return true
}
function ghostIn(){ // moves it to the place of the Atlas globe
 if(!GHO){
  if(AT.v!=='globe'||AT.lite||AT.cam&&AT.cam.gz>fitGZ()+.3||ASET.plain)return
  const cv=document.createElement('canvas');cv.className='carry';document.body.append(cv);const r=fitR(),f=atFree(),o=$('#at').getBoundingClientRect();Object.assign(cv.style,{position:'fixed',left:o.left+f.left+f.w/2-r/.96+'px',top:o.top+f.top+f.h/2-r/.96+'px',width:2*r/.96+'px',height:2*r/.96+'px',zIndex:0,pointerEvents:'none'})
  GHO={cv,g:pixGlobe(cv,{lon:AT.cam?.lon??HOMEV.lon,lat:AT.cam?.lat??HOMEV.lat,hour:atHour()}),still:1};if(!atCalm())cv.animate?.([{opacity:0},{opacity:1}],{duration:260});return
 }
 const {cv,b}=GHO,r=fitR(),f=atFree(),o=$('#at').getBoundingClientRect(),k=2*r/.96/b.width,x=o.left+f.left+f.w/2-(b.left+b.width/2),y=o.top+f.top+f.h/2-(b.top+b.height/2)
 if(AT.v!=='globe'){ghostOff(1);return}
 GHO.t=performance.now()+640;cv.animate([{transform:'none'},{transform:`translate(${x}px,${y}px) scale(${k})`}],{duration:640,easing:'cubic-bezier(.3,.75,.2,1)',fill:'forwards'})
}
function ghostOff(now){
 const G=GHO;if(!G)return;GHO=null
 const end=()=>{G.g.dispose();G.cv.remove()};if(now||!G.cv.animate){end();return}
 const wait=Math.max(0,(G.t||0)-performance.now());setTimeout(()=>{G.cv.animate([{opacity:1},{opacity:0}],{duration:380,fill:'forwards'}).onfinish=end;setTimeout(end,600)},wait)
}
