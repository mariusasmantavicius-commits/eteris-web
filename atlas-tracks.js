// ETERIS · Migration routes in the Atlas. Every line is one bird that carried a tracking device, drawn from one real position a day.
// Nothing here is drawn between days on which the device was silent, and no two birds are ever joined into one route.
// The positions are in tracks-birdmap.js and tracks-inbo.js, each with its own source and licence. They are read only when the layer opens.
// The year runs from July to June, so that the autumn journey, the winter and the return stand in one row.
var TRACKS=[]
const WAYSP={'Grus grus':['Common crane','Pilkoji gervė'],'Aquila pomarina':['Lesser spotted eagle','Mažasis erelis rėksnys'],'Aquila clanga':['Greater spotted eagle','Didysis erelis rėksnys'],'Ciconia nigra':['Black stork','Juodasis gandras'],'Ciconia ciconia':['White stork','Baltasis gandras'],'Pandion haliaetus':['Osprey','Erelis žuvininkas'],'Botaurus stellaris':['Eurasian bittern','Didysis baublys'],'Larus fuscus':['Lesser black-backed gull','Silkinis kiras'],'Circus aeruginosus':['Marsh harrier','Nendrinė lingė'],'Circus pygargus':['Montagu’s harrier','Pievinė lingė'],'Ichthyaetus melanocephalus':['Mediterranean gull','Juodagalvis kiras'],'Numenius arquata':['Eurasian curlew','Didžioji kuolinga'],'Platalea leucorodia':['Eurasian spoonbill','Girnovė'],'Streptopelia turtur':['Turtle dove','Paprastasis purplelis'],'Crex crex':['Corn crake','Griežlė'],'Asio flammeus':['Short-eared owl','Balinė pelėda']}
const WAYALT={'Clanga pomarina':'Aquila pomarina','Clanga clanga':'Aquila clanga','Larus melanocephalus':'Ichthyaetus melanocephalus'}
const waySci=s=>WAYSP[s]?s:WAYALT[s]||'',wayName=s=>T(...WAYSP[s])
const WY={state:'',J:[],by:new Map(),hot:''}
// ---------- days ----------
const D0=Date.UTC(2001,6,1),dayOf=(m,d)=>Math.min(364,Math.round((Date.UTC(m<7?2002:2001,m-1,m===2&&d===29?28:d)-D0)/864e5)),dayAt=i=>new Date(D0+i*864e5),dayT=i=>dayTxt(dayAt(i))
const MTH=[7,8,9,10,11,12,1,2,3,4,5,6].map(m=>dayOf(m,1))
const calNow=()=>{const d=new Date();return dayOf(d.getUTCMonth()+1,d.getUTCDate())}
// ---------- reading ----------
function wayLoad(){
 if(WY.state)return WY.p
 WY.state='loading';const v=document.querySelector('script[src*="atlas-tracks"]')?.src.split('v=')[1]||'1'
 return WY.p=Promise.all(['tracks-birdmap.js','tracks-inbo.js'].map(f=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=f+'?v='+v;s.onload=ok;s.onerror=()=>no(new Error(f));document.head.append(s)}))).then(()=>loadGeo()).then(wayRead).then(()=>{WY.state='done'}).catch(e=>{WY.state='error'})
}
// A bird becomes one journey for every year with enough days.
// It is worked out in short pieces, so that the globe keeps turning meanwhile.
async function wayRead(){
 WY.J=[];let t0=performance.now()
 for(const S of TRACKS)for(const l of S.d.trim().split('\n')){
  const [sci,org,id,t0,txt]=l.split('|'),start=Date.parse(t0+'T00:00Z'),Y={};let d=0,la=0,lo=0,first=true
  for(const x of txt.split(' ')){const [g,q]=x.includes(':')?x.split(':'):[1,x],[a,b]=q.split(',').map(Number);if(first){la=a;lo=b;first=false}else{d+=+g;la+=a;lo+=b}
   const D=new Date(start+d*864e5),m=D.getUTCMonth()+1,y=D.getUTCFullYear()-(m<7?1:0);(Y[y]??=[]).push([lo/10,la/10,dayOf(m,D.getUTCDate())])}
  for(const [y,P] of Object.entries(Y)){const j=wayOne({sci,org,bird:id,y:+y,P,src:S});if(j)WY.J.push(j)
   if(performance.now()-t0>9){await new Promise(r=>setTimeout(r));t0=performance.now()}}
 }
 WY.by=new Map();for(const j of WY.J){j.id=j.sci+'|'+j.bird+'|'+j.y;if(!WY.by.has(j.sci))WY.by.set(j.sci,[]);WY.by.get(j.sci).push(j)}
 // Years without a whole journey are left out when the species has better ones.
 for(const [k,l] of WY.by){const g=l.filter(j=>j.aut||j.spr);WY.by.set(k,(g.length?g:l).sort((a,b)=>b.score-a.score))}
 WY.J=[...WY.by.values()].flat()
}
const kmP=(a,b)=>obsHaversine(a[1],a[0],b[1],b[0])
const placeOf=(lon,lat)=>{const f=countryAt(lon,lat);if(f)return f.c;for(const r of [.4,.9])for(let a=0;a<8;a++){const g=countryAt(lon+r*Math.cos(a*.785),lat+r*Math.sin(a*.785));if(g)return g.c}return ''}
const landT=c=>c?landName(c,(GEO||[]).find(f=>f.c===c)?.n):T('Sea','Jūra')
// Stays, the summer place, the winter place, and the two journeys between them. Many eagles, storks and ospreys have no positions from the
// nesting months in the source. Their journeys then begin with the first known position and end with the last one, and are marked as open.
function wayOne(j){
 const P=j.P=j.P.filter((p,i,a)=>!i||p[2]!==a[i-1][2]).sort((a,b)=>a[2]-b[2]),n=P.length;if(n<100)return null
 P.forEach((p,i)=>{p[3]=i?p[2]-P[i-1][2]:0;p[4]=i?kmP(P[i-1],p):0})
 const S=[],pt=s=>[s.lon,s.lat];let i=0;while(i<n){let x=P[i][0],y=P[i][1],k=1,e=i;while(e+1<n&&P[e+1][3]<=5&&kmP([x/k,y/k],P[e+1])<55){e++;x+=P[e][0];y+=P[e][1];k++}
  if(P[e][2]-P[i][2]>=2){S.push({lon:x/k,lat:y/k,a:P[i][2],b:P[e][2],n:P[e][2]-P[i][2]+1});i=e+1}else i++}
 const inn=(s,a,b)=>Math.max(0,Math.min(s.b,b)-Math.max(s.a,a)+1)
 // The stay around which a bird spent most of a season, when stays closer than r belong to one place.
 const best=(a,b,r,min)=>{let o=null,m=min;for(const s of S){const w=S.reduce((q,t)=>kmP(pt(t),pt(s))<r?q+inn(t,a,b):q,0);if(w>m){m=w;o={...s,r}}}return o}
 const W=[dayOf(12,1),dayOf(2,5)],win0=best(...W,130,9)||best(...W,420,18),off=s=>!win0||kmP(pt(s),pt(win0))>450
 const home=[best(dayOf(5,1),364,130,9),best(0,dayOf(8,20),130,9)].find(s=>s&&off(s))||null,first={lon:P[0][0],lat:P[0][1]},last={lon:P[n-1][0],lat:P[n-1][1]},A=home||(off(first)?first:last)
 const win=win0&&kmP(pt(win0),pt(A))>450?win0:null,at=(p,s)=>kmP(pt(s),p)<s.r,reach=Math.max(...P.map(p=>kmP(pt(A),p)));if(reach<700)return null
 const trip=(Q,from,to)=>{ // from the last day at one place to the first day at the other
  if(!Q.length)return null;let e=to?Q.findIndex(p=>at(p,to)):Q.length-1,s;if(e<1)return null;if(from){s=e;while(s>0&&!at(Q[s],from))s--;if(!at(Q[s],from))return null}else s=0
  const km=Q.slice(s+1,e+1).reduce((q,p)=>q+p[4],0);if(km<400)return null;const R=S.filter(z=>z.a>=Q[s][2]&&z.b<=Q[e][2]&&!(from?at(pt(z),from):z.a===Q[0][2])&&!(to?at(pt(z),to):z.b===Q.at(-1)[2]))
  return {a:Q[s][2],b:Q[e][2],km,d:Q[e][2]-Q[s][2],R,sd:R.reduce((q,z)=>q+z.n,0),open:!from?'a':!to?'b':''}}
 if(win){
  j.aut=home?trip(P.filter(p=>p[2]<=win.b),home,win):!at(P[0],win)&&P[0][2]<dayOf(10,20)?trip(P.filter(p=>p[2]<=win.b),null,win):null
  const out=P.filter(p=>p[2]>=(j.aut?.b??win.a));j.spr=home?trip(out,win,home):!at(P[n-1],win)&&P[n-1][2]>dayOf(3,10)?trip(out,win,null):null
 }
 const a0=j.aut?.b??-1,s0=j.spr?.a??999,rest=new Set([...(j.aut?.R||[]),...(j.spr?.R||[])]);for(const s of S){s.k=rest.has(s)?'stop':win&&s.a>=a0&&s.b<=s0?'win':home&&at(pt(s),home)?'home':win?'':s.a===P[0][2]||s.b===P[n-1][2]?'':'stop';s.c=placeOf(s.lon,s.lat)}
 const Z=win||P.reduce((q,p)=>kmP(pt(A),p)>kmP(pt(A),pt(q))?{lon:p[0],lat:p[1]}:q,A);j.S=S;j.win=win;j.home=home;j.reach=reach;j.from=placeOf(A.lon,A.lat);j.to=placeOf(Z.lon,Z.lat);j.lost=!win
 j.score=n+(j.aut?160:0)+(j.spr?160:0)+Math.min(200,reach/40)
 // What is drawn: a point again only after the bird has moved.
 j.L=[];let l=null;P.forEach((p,i)=>{if(!l||p[3]>4||i===n-1||kmP(l,p)>13){j.L.push(p);l=p}else if(p[3]>4)l=p})
 return j
}
const wayAt=(j,d)=>{ // where the bird was on a day. Up to two silent days are bridged, longer ones are not.
 const P=j.P;let a=0,b=P.length-1;if(d<P[0][2]||d>P[b][2]+2)return null;while(a<b){const m=(a+b+1)>>1;if(P[m][2]<=d)a=m;else b=m-1}
 const p=P[a],q=P[a+1];if(d-p[2]>2&&!(q&&q[3]<=3))return {lon:p[0],lat:p[1],old:p[2]};const w=q||P[a-1],go=q?q[4]:0;return {lon:p[0],lat:p[1],km:p[2]===d?p[4]:0,go,dir:w?bearing(q?p:w,q?q:p):0,fly:Math.max(p[4],go)>45}}
const bearing=(a,b)=>{const y=(b[0]-a[0])*Math.cos((a[1]+b[1])/2*RAD),x=b[1]-a[1];return (Math.atan2(y,x)/RAD+360)%360}
// ---------- what is chosen ----------
const wayDay=()=>AT.wd??dayOf(10,1)
const waySel=()=>{ // the journeys on the map
 if(WY.state!=='done')return []
 if(!AT.ws)return [...WY.by.values()].map(l=>l[0]).sort((a,b)=>b.reach-a.reach)
 const l=WY.by.get(AT.ws)||[];if(AT.wj)return l.filter(j=>j.bird+'|'+j.y===AT.wj||AT.wj2===j.bird+'|'+j.y)
 return l.length>9&&!AT.wm?l.filter((j,i)=>l.findIndex(k=>k.bird===j.bird)===i):l // many years: the fullest one of each bird
}
const waySet_=()=>AT.wj||!AT.ws?waySel():WY.by.get(AT.ws)||[] // what the numbers are worked out from: every year that is known
const isTwo=j=>!!AT.wj2&&AT.wj2===j.bird+'|'+j.y // the second of two compared years is green
const waySel2=()=>AT.ws&&AT.ws2?WY.by.get(AT.ws2)||[]:[]
function waySet(o){if(o.ws!==undefined)AT.wm=false;Object.assign(AT,o);WY.hot='';atPanel();atTime();atDraw();atLegend();atLeft();atSave()}
// Birds that move a lot in the same days: the pulse of the year under the needle.
function wayPulse(){const J=waySel(),k=J.map(j=>j.id).join();if(WY.pk===k)return WY.pv;const V=Array(365).fill(0),N=Array(365).fill(0);for(const j of J)for(const p of j.P)if(p[3]===1){V[p[2]]+=p[4];N[p[2]]++}
 const M=V.map((v,i)=>N[i]?v/N[i]:0),S=M.map((_,i)=>{let s=0,n=0;for(let q=i-2;q<=i+2;q++)if(M[q]!=null){s+=M[q];n++}return s/n}),t=Math.max(...S,1);WY.pk=k;return WY.pv=J.length?S.map(v=>v/t):null}
const wayClock=()=>{const i=wayDay(),J=waySel(),up=J.filter(j=>wayAt(j,i)?.fly).length;return {k:'cal',n:365,i,set:v=>{AT.wd=v},reset:()=>{AT.wd=calNow()},is:i===calNow(),big:dayT(i),sub:WY.state==='done'?T(`${up} of ${J.length} on the move`,`Keliauja: ${up} iš ${J.length}`):T('Any year','Bet kurie metai'),ticks:MTH.map(m=>[m,monthName(dayAt(m).getUTCMonth(),1)]),vals:wayPulse(),what:T('Kilometres a day','Kilometrai per dieną'),spans:[['y',T('July to June','Liepa–birželis')]],span:'y',ms:55,rl:T('Today’s date','Šios dienos data'),name:dayT,jump:182}}
// ---------- on the map ----------
// Stops of all shown birds that lie close together stand as one column, as high as the days spent there.
function wayStops(J){
 const G=[];for(const j of J)for(const s of j.S){if(s.k!=='stop')continue;const g=G.find(g=>kmP([g.lon,g.lat],[s.lon,s.lat])<140);if(g){const n=g.d+s.n;g.lon=(g.lon*g.d+s.lon*s.n)/n;g.lat=(g.lat*g.d+s.lat*s.n)/n;g.d=n;g.S.push([j,s])}else G.push({lon:s.lon,lat:s.lat,d:s.n,S:[[j,s]]})}
 for(const g of G){g.b=new Set(g.S.map(x=>x[0].sci+x[0].bird)).size;const c={};g.S.forEach(([,s])=>{c[s.c]=(c[s.c]||0)+s.n});g.c=Object.entries(c).sort((a,b)=>b[1]-a[1])[0][0];g.id=g.c+Math.round(g.lon*2)+'.'+Math.round(g.lat*2)}
 return G.sort((a,b)=>b.d-a.d)
}
function wayDraw(mark,air){
 if(WY.state!=='done'){if(!WY.state)wayLoad().then(()=>{if(AT.on&&(AT.lay==='way')){atPanel();atTime();atDraw();atLegend()}});return}
 const d=wayDay(),A=waySel(),B=waySel2(),one=!!AT.ws,hot=WY.hot
 const put=(j,c,t)=>{const on=!hot||hot===j.id,nm=one?`${j.bird} ${j.y}/${String(j.y+1).slice(2)}`:wayName(j.sci),tip=`<b>${one?wayName(j.sci)+', '+j.bird:wayName(j.sci)}</b><span>${wayFromTo(j)}</span>`
  air.push({t:'way',key:'w'+j.id,q:'w'+j.id,lon:j.P[0][0],lat:j.P[0][1],pts:j.L,day:AT.pin!=null?364:d,c,n:1,o:on?1:.16,w:hot===j.id?2.6:one?1.5:1.8,tip})
  const bird=(day,key,c)=>{const p=wayAt(j,day);if(!p)return;if(p.old!=null){mark({q:'w'+j.id,lon:p.lon,lat:p.lat,w:9,c:'soft',sh:'dash',o:on?.8:.2,k:3,h:`<b>${wayName(j.sci)}</b><span>${T('No signal since ','Signalo nėra nuo ')}${dayT(p.old)}</span>`});return}
   air.push({t:'fly',key:key+j.id,q:'w'+j.id,lon:p.lon,lat:p.lat,dir:p.dir,go:p.fly,c,n:1,o:on?1:.25,lab:t||hot===j.id?nm:'',v:hot===j.id?1e6:j.reach,tip:tip.replace('</span>',`<br>${landT(placeOf(p.lon,p.lat))}, ${dayT(day)}</span>`)})}
  bird(d,'f',c);if(AT.pin!=null)bird(AT.pin,'g','air')}
 A.forEach(j=>put(j,isTwo(j)?'waves':'life',!one||A.length<4));B.forEach(j=>put(j,'waves',false))
 if(one&&AT.lvl<4){const G=wayStops(hot?A.filter(j=>j.id===hot):A);G.slice(0,60).forEach((g,i)=>air.push({t:'bar',key:'s'+g.id,q:'s'+g.id,lon:g.lon,lat:g.lat,h:8+Math.sqrt(g.d)*5.2,w:9,c:'ink',o:.92,lab:i<7?`${landT(g.c)}, ${g.d} ${T('d','d.')}`:'',v:g.d,tip:`<b>${landT(g.c)}</b><span>${wayStopT(g)}</span>`}))
  const W=new Map();for(const j of A)if(j.win){const k=Math.round(j.win.lon/5)+'.'+Math.round(j.win.lat/5);if(!W.has(k))W.set(k,j)}for(const j of W.values())mark({q:'w'+j.id,lon:j.win.lon,lat:j.win.lat,w:15,c:'ink',sh:'ring',k:4,t:'',h:`<b>${T('Winter','Žiema')}: ${landT(j.to)}</b><span>${wayName(j.sci)}</span>`})}
}
const wayStopT=g=>{const a=Math.min(...g.S.map(x=>x[1].a)),n=g.b;return T(`${n} ${n>1?'birds':'bird'} stopped here, ${g.d} days in all`,`Čia sustojo paukščių: ${n}, iš viso dienų: ${g.d}`)}
const wayFromTo=j=>landT(j.from)+' → '+landT(j.to)
function wayPick(q){
 if(q[0]==='s'){const g=wayStops(waySel()).find(g=>'s'+g.id===q);if(g){atGo({lon:g.lon,lat:g.lat,gz:Math.max(EN.view().gz,atSteps()[1]+.4)})}return}
 const j=WY.J.find(j=>'w'+j.id===q);if(!j)return;if(!AT.ws)waySet({ws:j.sci,wj:'',wj2:'',auto:0});else waySet({wj:AT.wj===j.bird+'|'+j.y?'':j.bird+'|'+j.y,wj2:'',auto:0});wayFit()
}
// The whole journey in the frame.
function wayFit(){
 if(!EN||AT.v==='data')return;const J=[...waySel(),...waySel2()];if(!J.length)return
 let a=180,b=-180,c=90,e=-90;for(const j of J)for(const p of j.L){a=Math.min(a,p[0]);b=Math.max(b,p[0]);c=Math.min(c,p[1]);e=Math.max(e,p[1])}
 const f=atFree(),lat=(c+e)/2,gz=Math.log2(Math.min(f.w/Math.max(6,(b-a)*Math.cos(lat*RAD)),f.h/Math.max(6,e-c))*360/512)-.25;const z0=fitGZ(),z=clamp(gz,z0,atSteps()[1]-.2);atGo({lon:(a+b)/2,lat:clamp(lat,-50,62),gz:z<z0+.3?z0:Math.max(z,z0+.64)}) // the whole globe, or a globe that fills the frame
}
// ---------- the panel ----------
const med=a=>{const s=a.filter(x=>x!=null).sort((x,y)=>x-y);return s.length?s[s.length>>1]:null},spanT=(a,f=dayT)=>{const s=a.filter(x=>x!=null).sort((x,y)=>x-y);return s.length?s.length>2&&s[0]!==s.at(-1)?`${f(s[0])} – ${f(s.at(-1))}`:s.map(f).filter((x,i,l)=>l.indexOf(x)===i).join(', '):'–'}
function pWay(el){
 const back=AT.ws;el.innerHTML=atClose(T('Movement: tracking devices','Judėjimas: siųstuvai'))+(back?`<button type="button" class="txt bkL" id="wB">${ico('back')} ${T('All species','Visos rūšys')}</button>`:'')+`<h2 tabindex="-1">${back?wayName(AT.ws):T('Migration routes','Migracijos keliai')}</h2>${back?`<p class="lat">${AT.ws}</p>`:`<p class="soft">${T('Each line is one tagged bird, drawn from one real position a day.','Kiekviena linija yra vienas paženklintas paukštis, nupieštas pagal vieną tikrą vietą per dieną.')}</p>`}<div id="wV"></div>`
 const B=$('#wB');if(B)B.onclick=()=>{waySet({ws:'',ws2:'',wj:'',wj2:''});wayFit()}
 const V=$('#wV');if(WY.state!=='done'){V.innerHTML=`<p class="soft" role="status">${WY.state==='error'?T('The routes could not be read now.','Kelių dabar perskaityti nepavyko.'):T('Reading the routes…','Skaitomi keliai…')}</p>`;return}
 back?waySpecies(V):wayAll(V);V.insertAdjacentHTML(AT.pin==null?'beforeend':'afterbegin','<div id="cmpB"></div>');cmpDraw()
 V.insertAdjacentHTML('beforeend',`<div class="rA"><button type="button" class="txt" id="wC">${T('Download CSV','Atsisiųsti CSV')}</button><button type="button" class="txt" id="wL">${T('Copy link','Kopijuoti nuorodą')}</button><span role="status" id="stM"></span></div>${wayLimits()}`)
 $('#wC').onclick=wayCsv;$('#wL').onclick=()=>atLink('#stM')
 V.querySelectorAll('[data-h]').forEach(x=>{const on=v=>()=>{if(WY.hot!==v){WY.hot=v;atDraw()}};x.onmouseenter=x.onfocus=on(x.dataset.h);x.onmouseleave=x.onblur=on('')})
}
function wayAll(V){
 const L=[...WY.by.entries()].map(([s,l])=>({s,l,j:l[0]})).sort((a,b)=>b.j.reach-a.j.reach),top=L[0].j.reach
 V.innerHTML=`<p class="wH"><span>${T('Farthest first','Toliausiai keliaujančios pirmos')}</span><span>${T('birds','paukščiai')}</span></p><ul class="wS">${L.map(({s,l,j})=>`<li><button type="button" data-s="${s}" data-h="${j.id}"><b>${wayName(s)}</b><span class="n">${new Set(l.map(x=>x.bird)).size}</span><small>${wayFromTo(j)}</small><small class="n">${fmtInt(Math.round(j.reach/50)*50)} km</small><i style="--q:${(j.reach/top).toFixed(3)}"></i></button></li>`).join('')}</ul>`
 V.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{waySet({ws:b.dataset.s,wj:'',wj2:'',ws2:'',auto:0});wayFit()})
}
function waySpecies(V){
 const all=WY.by.get(AT.ws)||[],J=waySet_(),shown=waySel(),bn=new Set(all.map(j=>j.bird)).size,A=J.map(j=>j.aut).filter(Boolean),R=J.map(j=>j.spr).filter(Boolean),row=(k,a,b)=>`<div><dt>${k}</dt><dd>${a}</dd><dd>${b}</dd></div>`,km=l=>l.length?fmtInt(Math.round(med(l.map(t=>t.km))/10)*10)+' km':'–',dd=l=>l.length?med(l.map(t=>t.d))+' '+T('days','d.'):'–',sd=l=>l.length?med(l.map(t=>t.sd))+' '+T('days','d.'):'–'
 // An open end is no departure or arrival, only the first or the last day that is known.
 const edge=(l,k,o)=>{const q=l.filter(t=>!o||t.open!==o);return q.length?spanT(q.map(t=>t[k])):l.length?(o==='a'?T('before ','iki '):T('after ','po '))+dayT(o==='a'?Math.min(...l.map(t=>t.a)):Math.max(...l.map(t=>t.b))):'–'},open=[...A,...R].some(t=>t.open)
 const one=J.length===1?J[0]:null,G=wayStops(J).filter(g=>g.d>2),tot=G.reduce((a,g)=>a+g.d,0)
 V.innerHTML=`<p class="soft">${one?`${one.bird}, ${one.y}/${String(one.y+1).slice(2)}. ${wayFromTo(one)}.`:T(`${bn} birds, ${all.length} yearly journeys, ${Math.min(...all.map(j=>j.y))} to ${Math.max(...all.map(j=>j.y))+1}.`,`Paukščių: ${bn}, metinių kelionių: ${all.length}, ${Math.min(...all.map(j=>j.y))}–${Math.max(...all.map(j=>j.y))+1} m.`)}</p>
 ${shown.length<J.length||AT.wm&&!AT.wj?`<p class="soft wN2">${AT.wm?'':T('The map shows one journey of each bird. ','Žemėlapyje po vieną kiekvieno paukščio kelionę. ')}<button type="button" class="txt" id="wA">${AT.wm?T('One journey of each bird','Po vieną kiekvieno paukščio kelionę'):T(`Show all ${J.length}`,`Rodyti visas ${J.length}`)}</button></p>`:''}<div id="wG"></div>
 <dl class="pf wT">${row('',T('Autumn','Ruduo'),T('Spring','Pavasaris'))}${row(T('Leaves','Išskrenda'),edge(A,'a','a'),edge(R,'a',''))}${row(T('Arrives','Atskrenda'),edge(A,'b',''),edge(R,'b','b'))}${row(T('Way flown','Nuskrido'),km(A),km(R))}${row(T('On the way','Kelyje'),dd(A),dd(R))}${row(T('of that, resting','iš jų ilsėjosi'),sd(A),sd(R))}</dl><p class="soft wN2">${J.length>1?T('Distances and days are middle values of all shown journeys. ','Keliai ir dienos yra vidurinės visų rodomų kelionių reikšmės. '):''}${T('The true way is longer, because there is one position a day.','Tikras kelias ilgesnis, nes imama viena vieta per dieną.')}${open?' '+T('The source has no positions from the nesting months, so the beginning and the end are not known.','Šaltinyje nėra perėjimo mėnesių vietų, todėl kelionės pradžia ir pabaiga nežinoma.'):''}</p>
 <h3>${T('Where they stop to rest','Kur sustoja ilsėtis')}</h3>${G.length?`<ul class="tp g-ink">${G.slice(0,AT.wAll?30:5).map(g=>`<li><button type="button" data-g="${g.id}"><span>${landT(g.c)}</span><i style="--q:${(g.d/G[0].d).toFixed(3)}"></i><b>${g.d} ${T('d','d.')}</b></button></li>`).join('')}</ul>${G.length>5?`<button type="button" class="txt" id="wM">${AT.wAll?T('Fewer','Mažiau'):T(`All ${G.length} places`,`Visos vietos (${G.length})`)}</button>`:''}`:`<p class="soft">${T('No stop of three days or longer on the way.','Kelyje nesustojo trims dienoms ar ilgiau.')}</p>`}
 <h3>${T('Birds and years','Paukščiai ir metai')}</h3><ul class="wJ">${all.map(j=>{const k=j.bird+'|'+j.y,on=AT.wj===k,two=AT.wj2===k;return `<li data-h="${j.id}"><button type="button" class="${on?'on':two?'two':''}" aria-pressed="${on||two}" data-j="${k}"><i></i><b>${j.bird}</b><span>${j.y}/${String(j.y+1).slice(2)}</span><small>${landT(j.to)}</small></button></li>`}).join('')}</ul>
 <h3>${T('Compare with another species','Palyginti su kita rūšimi')}</h3><label class="sr" for="wO">${T('Second species','Antra rūšis')}</label><select id="wO">${opt('',T('choose','pasirink'),AT.ws2||'')}${[...WY.by.keys()].filter(s=>s!==AT.ws).sort((a,b)=>wayName(a).localeCompare(wayName(b),LANG.now)).map(s=>opt(s,wayName(s),AT.ws2||'')).join('')}</select>
 <ul class="rL">${rowBtn('sp',T('About this species','Apie šią rūšį'))}</ul>`
 wayGraph();const wa=$('#wA');if(wa)wa.onclick=()=>waySet({wm:!AT.wm})
 V.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>wayPick('s'+b.dataset.g));const M=$('#wM');if(M)M.onclick=()=>{AT.wAll=!AT.wAll;atPanel()}
 V.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{const k=b.dataset.j;if(AT.wj===k)waySet({wj:AT.wj2||'',wj2:''});else if(AT.wj2===k)waySet({wj2:''});else if(AT.wj)waySet({wj2:k});else waySet({wj:k});wayFit()})
 $('#wO').onchange=e=>{waySet({ws2:e.target.value});wayFit()};V.querySelector('[data-go=sp]').onclick=()=>atSpecies({sci:AT.ws,name:wayName(AT.ws)})
}
// How far north the birds are through the year. The line breaks where the device was silent.
function wayGraph(){
 const el=$('#wG');if(!el)return;const J=waySet_(),K=waySel2(),W=336,H=150,all=[...J,...K];let lo=90,hi=-90;for(const j of all)for(const p of j.P){lo=Math.min(lo,p[1]);hi=Math.max(hi,p[1])}
 lo=Math.floor((lo-2)/10)*10;hi=Math.ceil((hi+2)/10)*10;const x=d=>(d/364*W).toFixed(1),y=l=>((hi-l)/(hi-lo)*H).toFixed(1),line=j=>{let s='',l=null;for(const p of j.P){if(l&&p[3]<=4&&p[2]-l[2]<3&&Math.abs(p[1]-l[1])<.35)continue;s+=(l&&p[3]<=4?'L':'M')+x(p[2])+' '+y(p[1]);l=p}return s},g=[];for(let l=lo;l<=hi;l+=(hi-lo>50?20:10))g.push(l)
 el.innerHTML=`<p class="wK"><span class="g-life"><i></i>${AT.wj2?AT.wj.replace(/\|(\d+)/,(m,y)=>` ${y}/${String(+y+1).slice(2)}`):wayName(AT.ws)}</span>${AT.wj2?`<span class="g-waves"><i></i>${AT.wj2.replace(/\|(\d+)/,(m,y)=>` ${y}/${String(+y+1).slice(2)}`)}</span>`:''}${K.length?`<span class="g-waves"><i></i>${wayName(AT.ws2)}</span>`:''}</p><svg class="wP" viewBox="0 0 ${W} ${H+18}" role="img" aria-label="${T('Latitude of each bird through the year','Kiekvieno paukščio geografinė platuma per metus')}">${g.map(l=>`<path class="gr" d="M0 ${y(l)}H${W}"/><text x="${W}" y="${+y(l)-4}" text-anchor="end">${l===0?T('equator','pusiaujas'):Math.abs(l)+'° '+(l<0?T('S','P'):T('N','Š'))}</text>`).join('')}${K.map(j=>`<path class="b" d="${line(j)}"/>`).join('')}${J.map(j=>`<path class="${isTwo(j)?'b':'a'}" d="${line(j)}"/>`).join('')}<path class="pn2" d=""/><path class="nd2" d=""/>${[0,3,6,9].map(i=>`<text x="${x(MTH[i])}" y="${H+14}">${monthName(dayAt(MTH[i]).getUTCMonth(),1)}</text>`).join('')}</svg><p class="soft wN2">${T('How far north each bird is through the year','Kaip toli šiaurėje yra kiekvienas paukštis per metus')}</p>`
 const s=el.querySelector('svg'),set=e=>{const b=s.getBoundingClientRect();atStop();AT.c.set(clamp(Math.round((e.clientX-b.left)/b.width*364),0,364));atTicked()};s.onpointerdown=e=>{set(e);s.setPointerCapture(e.pointerId);s.onpointermove=set};s.onpointerup=()=>{s.onpointermove=null}
 wayTime()
}
function wayTime(){const s=$('#wG svg');if(s){const x=d=>`M${(d/364*336).toFixed(1)} 0V150`;s.querySelector('.nd2').setAttribute('d',x(wayDay()));s.querySelector('.pn2').setAttribute('d',AT.pin==null?'':x(AT.pin))}}
function wayLimits(){
 const S=[...new Set((AT.ws?[...waySel(),...waySel2()]:WY.J).map(j=>j.src))]
 return `<details class="fold"><summary>${T('Where this comes from','Iš kur šie duomenys')}</summary><div><p>${T('The birds were caught and fitted with GPS devices by ornithologists. The routes are from earlier years, not live. A few tagged birds do not speak for the whole species.','Ornitologai paukščius pagavo ir pritvirtino jiems GPS siųstuvus. Keliai yra ankstesnių metų, ne tiesioginiai. Keli paženklinti paukščiai neatstovauja visai rūšiai.')}</p><p>${T('Positions are rounded to 0.1°, about 11 km, so that nests cannot be found. A stop means three days or more within about 55 km.','Vietos suapvalintos iki 0,1°, maždaug 11 km, kad nebūtų galima rasti lizdų. Sustojimas reiškia tris ar daugiau dienų maždaug 55 km spinduliu.')}</p>${S.map(s=>`<p><a href="${s.url}" target="_blank" rel="noopener">${s.name}</a>. ${s.by}. ${s.lic}. ${T('Read through GBIF.','Skaityta per GBIF.')}</p>`).join('')}</div></details>`
}
function wayCsv(){
 const J=[...waySel(),...waySel2()],L=[...new Set(J.map(j=>j.src))].map(s=>`# ${s.name}. ${s.by}. ${s.url} ${s.lic}`),c=v=>/[",\n]/.test(v)?`"${String(v).replace(/"/g,'""')}"`:v
 const rows=J.flatMap(j=>j.P.map(p=>{const m=dayAt(p[2]),y=j.y+(m.getUTCMonth()<6?1:0),s=j.S.find(s=>p[2]>=s.a&&p[2]<=s.b);return [j.sci,c(j.org),c(j.bird),`${y}-${pad2(m.getUTCMonth()+1)}-${pad2(m.getUTCDate())}`,p[1].toFixed(1),p[0].toFixed(1),p[3]===1?Math.round(p[4]):'',s?{home:'breeding area',win:'winter area',stop:'stop'}[s.k]:'']}))
 save('eteris-migration-routes.csv',[...L,'# One position a day, rounded to 0.1 degrees. km = distance from the day before. Stays were worked out by ETERIS: three days or more within 55 km.','species,organism_id,bird,date,latitude,longitude,km_from_previous_day,stay',...rows.map(r=>r.join())].join('\n'));$('#stM').textContent=T('Saved.','Išsaugota.')
}

// ---------- two dates side by side, in every layer that has time ----------
// The second date is pinned to the timeline. On the map and in the panel it is always blue, the date under the needle keeps its own colour.
const canPin=()=>{const L=LAYS[AT.lay];return !!L&&AT.v!=='data'&&AT.panel!=='listen'&&!AT.s2&&(L.k==='way'||L.k==='rad'||L.k==='gbif'&&!!AT.sp?.key||(L.k==='net'||L.k==='mod')&&!AT.s)}
const pinI=c=>AT.pin==null?null:c.k==='hour'?(AT.pin-c.from)/c.st:AT.pin
function pinSet(i){const c=AT.c;AT.pin=c.k==='hour'?c.from+i*c.st:i}
async function atPin(){
 if(AT.pin!=null){AT.pin=null;atTime();atDraw();atLegend();atPanel();atOver();atSave();return}
 const c=AT.c;atStop();if(c.k==='hour'&&!(await atReady()))return
 const i=c.i<0?(c.set(9),9):c.i,j=c.jump||Math.floor(c.n/2);pinSet(c.other?c.other(i):i-j>=0?i-j:Math.min(c.n-1,i+j));AT.right=true
 atTime();atDraw();atLegend();atPanel();atSave();atOver();$('#cmpB')?.scrollIntoView({block:'nearest'})
}
const cmpRow=(n,a,b,x='')=>`<div><dt>${n}</dt><dd>${b}</dd><dd>${a}</dd>${x}</div>`
function cmpDraw(){
 const el=$('#cmpB');if(!el)return
 if(!canPin()){el.innerHTML='';return}
 const c=AT.c=atClock(),L=LAYS[AT.lay]
 if(AT.pin==null){el.innerHTML=`<ul class="rL">${rowBtn('pin',c.k==='hour'||c.k==='radar'?T('Compare two hours','Palyginti dvi valandas'):c.k==='month'?T('Compare two months','Palyginti du mėnesius'):c.k==='nights'?T('Compare two nights','Palyginti dvi naktis'):T('Compare two dates','Palyginti dvi datas'))}</ul>`;el.querySelector('button').onclick=atPin;return}
 const nm=i=>c.name(i),pi=pinI(c),pct=(a,b)=>b?`${a>=b?'+':'−'}${Math.abs(Math.round((a-b)/b*100))} %`:'–';let body='',say=''
 if(L.k==='way'){
  const J=[...waySel(),...waySel2()].map(j=>({j,a:wayAt(j,c.i),b:wayAt(j,pi)})),live=k=>J.filter(x=>x[k]&&x[k].old==null),wh=k=>{const m={};live(k).forEach(x=>{const q=placeOf(x[k].lon,x[k].lat);m[q]=(m[q]||0)+1});return Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([q,n])=>landT(q)+(n>1?' '+n:'')).join(', ')||'–'},la=k=>{const l=live(k);return l.length?Math.round(mean(l.map(x=>x[k].lat)))+'°':'–'},both=J.filter(x=>x.a&&x.b&&x.a.old==null&&x.b.old==null),d=both.length?mean(both.map(x=>obsHaversine(x.a.lat,x.a.lon,x.b.lat,x.b.lon))):null
  say=d==null?T('No bird has a signal on both dates.','Nė vienas paukštis neturi signalo abiem datomis.'):T(`Between these dates a bird is on average ${fmtInt(Math.round(d/10)*10)} km farther away.`,`Tarp šių datų paukštį vidutiniškai skiria ${fmtInt(Math.round(d/10)*10)} km.`)
  body=cmpRow(T('With a signal','Turi signalą'),live('a').length,live('b').length)+cmpRow(T('On the move','Keliauja'),live('a').filter(x=>x.a.fly).length,live('b').filter(x=>x.b.fly).length)+cmpRow(T('Mean latitude','Vidutinė platuma'),la('a'),la('b'))+cmpRow(T('Where','Kur'),wh('a'),wh('b'))
 }else if(L.k==='gbif'){const n=AT.sp.n;if(!n){el.innerHTML='';return}const t=n.reduce((a,b)=>a+b,0),q=i=>`${fmtInt(n[i])}<small>${Math.round(n[i]/t*100)} %</small>`;say=T('More records can also mean more observers in that month.','Daugiau įrašų gali reikšti ir tai, kad tą mėnesį daugiau stebėtojų.');body=cmpRow(T('Records','Įrašai'),q(c.i),q(pi))
 }else{const R=cmpList(c,pi);if(!R.l.length){el.innerHTML=`<p class="soft">${T('No place has a reading on both.','Nė viena vieta neturi abiejų duomenų.')}</p>`;return}
  const A=med(R.l.map(x=>x.a)),B=med(R.l.map(x=>x.b)),up=R.l.filter(x=>x.a>x.b).length;say=AT.lay==='temp'?T(`${nm(c.i)} is warmer in ${up} of ${R.l.length} cities.`,`${nm(c.i)} šilčiau: ${up} iš ${R.l.length} miestų.`):T(`${nm(c.i)} was higher at ${up} of ${R.l.length} places.`,`${nm(c.i)[0].toUpperCase()+nm(c.i).slice(1)} daugiau: ${up} iš ${R.l.length} vietų.`)
  body=cmpRow(T('Middle value','Vidurinė reikšmė'),R.f(A),R.f(B))+(R.dir?cmpRow(T('Main direction','Pagrindinė kryptis'),R.dir('a'),R.dir('b')):'')+`</dl><h3>${T('Biggest changes','Didžiausi skirtumai')}</h3><dl class="pf cT">`+[...R.l].sort((x,y)=>Math.abs(y.w)-Math.abs(x.w)).slice(0,6).map(x=>cmpRow(x.n,R.f(x.a),R.f(x.b))).join('')}
 el.innerHTML=`<section class="cmpS"><h3>${c.k==='hour'||c.k==='radar'?T('Two hours','Dvi valandos'):c.k==='month'?T('Two months','Du mėnesiai'):c.k==='nights'?T('Two nights','Dvi naktys'):T('Two dates','Dvi datos')}</h3><p>${say}</p><dl class="pf cT"><div class="hd"><dt></dt><dd class="g-air">${L.k==='mod'?'':'<i></i>'}${nm(pi)}</dd><dd class="g-${L.g}">${L.k==='mod'?'':'<i></i>'}${nm(c.i)}</dd></div>${body}</dl><button type="button" class="txt" id="cmpX">${T('End the comparison','Baigti palyginimą')}</button></section>`
 $('#cmpX').onclick=atPin
}
// Every place that has a value at both times. w says how much a change weighs when they are put in order.
function cmpList(c,pi){
 const L=LAYS[AT.lay]
 if(L.k==='rad'){const l=RADARS.map(r=>({n:r.name,id:r.id,p:radV(r,c.i),q:radV(r,pi)})).filter(x=>x.p&&x.q).map(x=>({...x,a:x.p.n,b:x.q.n,w:Math.log((x.p.n+20)/(x.q.n+20))})),W=['Š','ŠR','R','PR','P','PV','V','ŠV'],E=['N','NE','E','SE','S','SW','W','NW'];return {l,f:v=>fmtInt(v),dir:k=>{let u=0,v=0;l.forEach(x=>{const z=k==='a'?x.p:x.q;if(z.to==null)return;const s=Math.sqrt(z.n);u+=s*Math.sin(z.to*RAD);v+=s*Math.cos(z.to*RAD)});return T(E,W)[Math.round((Math.atan2(u,v)/RAD+360)/45)%8]}}}
 const h=x=>x===c.n-1?null:c.from+x,at=(i,f)=>{const o=AT.h;AT.h=h(i);const r=f();AT.h=o;return r}
 if(L.k==='mod'){ // the largest cities of the view
  const b=AT.lvl&&EN?EN.bounds():[-180,-85,180,85],G=cities.filter(q=>q[2]>b[1]&&q[2]<b[3]&&Math.abs(((q[3]-(b[0]+b[2])/2+540)%360)-180)<=(b[2]-b[0])/2).slice(0,80),H=i=>i===c.n-1?atHour():c.from+i,v=i=>G.map(q=>fVal(AT.lay,q[3],q[2],H(i))),A=v(c.i),B=v(pi)
  return {l:G.map((q,i)=>({n:cityLabel(q),a:A[i],b:B[i],w:A[i]-B[i]})).filter(x=>x.a!=null&&x.b!=null),f:v=>fmtVal(L.sig,v)}}
 const S=atPlaces(),g=laySig(AT.lay,layReal(AT.lay)),A=at(c.i,()=>S.map(s=>atVal(s,AT.lay))),B=at(pi,()=>S.map(s=>atVal(s,AT.lay)));return {l:S.map((s,i)=>({n:cityName(s),id:s.id,a:A[i],b:B[i],w:A[i]-B[i]})).filter(x=>x.a!=null&&x.b!=null),f:v=>fmtVal(g,v)}
}
// On the map: two columns at every place, blue for the pinned date.
function cmpMap(mark,air){
 const c=AT.c,L=LAYS[AT.lay];if(!['rad','net'].includes(L.k))return false
 const R=cmpList(c,pinI(c)),g=L.k==='rad'?null:laySig(AT.lay,layReal(AT.lay)),hi=g?atTop(AT.lay,layReal(AT.lay)):0,H=v=>L.k==='rad'?Math.min(96,6+Math.sqrt(v)*1.55):airH[stepOf(g,v,hi)],by=id=>L.k==='rad'?RADARS.find(r=>r.id===id):netBy(id)
 for(const x of R.l){const s=by(x.id);if(!s)continue;const tip=`<b>${x.n}</b><span>${c.name(c.i)}: ${R.f(x.a)}<br>${c.name(pinI(c))}: ${R.f(x.b)}</span>`,k=L.k==='rad'?{q:x.id}:{id:x.id},wd=AT.lvl<1?6:9;mark({...k,lon:s.lon,lat:s.lat,w:5,c:'soft',sh:'sq',k:1,h:tip});air.push({t:'bar',key:'ca'+x.id,...k,lon:s.lon,lat:s.lat,dx:wd*.62,h:H(x.a),w:wd,c:L.g==='air'?'life':L.g,tip},{t:'bar',key:'cb'+x.id,...k,lon:s.lon,lat:s.lat,dx:-wd*.62,h:H(x.b),w:wd,c:'air',tip})}
 return true
}
// ---------- radar nights ----------
// One night by the hour comes with the page. The two months of nights are read when they are wanted.
const radV=(r,i)=>AT.rs==='s'?r.N?.[i]:r.v[i]
const radNight=i=>new Date(Date.UTC(2026,i<29?3:9,i<29?i+1:i-28)),radNT=i=>{const a=radNight(i),b=new Date(+a+864e5);return LANG.now==='lt'?dayTxt(a)+'–'+(a.getUTCMonth()===b.getUTCMonth()?b.getUTCDate():dayTxt(b)):a.getUTCMonth()===b.getUTCMonth()?`${a.getUTCDate()}–${dayTxt(b)}`:`${dayTxt(a)}–${dayTxt(b)}`}
let RNP=null,RNM=null
function nightLoad(){return RNP??=new Promise((ok,no)=>{const s=document.createElement('script');s.src='atlas-nights.js?v='+(document.querySelector('script[src*="atlas-tracks"]')?.src.split('v=')[1]||'1');s.onload=ok;s.onerror=()=>{RNP=null;no()};document.head.append(s)}).then(()=>{const M=new Map(RADNIGHTS.split('\n').map(l=>l.split('|')));for(const r of RADARS){const l=M.get(r.id);r.N=l?l.split(',').map(x=>{if(x==='-')return null;const [n,to,z]=x.split(':');return {n:+n,to:to==null?null:+to,z:z==null?null:+z*10}}):[]}
 RNM=Array.from({length:59},(_,i)=>med(RADARS.map(r=>r.N[i]?.n)))})}
const nightClock=()=>{const i=AT.rn??45,t=RNM?Math.max(...RNM):1;return {k:'nights',n:59,i,set:v=>{AT.rn=v},reset:()=>{},is:true,big:radNT(i),sub:RNM?T(`Middle radar: ${fmtInt(RNM[i])}`,`Vidurinis radaras: ${fmtInt(RNM[i])}`):T('Reading…','Skaitoma…'),ticks:[0,7,14,21,29,36,43,50].map(x=>[x,dayTxt(radNight(x))]),brk:29,vals:RNM?.map(v=>v/t),spans:[['n',T('One night','Viena naktis')],['s',T('59 nights','59 naktys')]],span:'s',pick:radSpan,ms:420,hist:1,name:radNT,other:q=>{let b=0,m=-1;(RNM||[]).forEach((v,j)=>{if((j<29)!==(q<29)&&v>m){m=v;b=j}});return b}}}
async function radSpan(v){AT.pin=null;AT.rs=v==='s'?'s':'';atStop();if(AT.rs){atTime();try{await nightLoad()}catch(e){AT.rs=''}}atTime();atDraw();atLegend();atPanel();atSave()}
// The strongest radars of a night, and one radar through all nights.
function nightTop(el){
 const i=AT.rn??45,r=RADARS.find(r=>r.id===AT.rad);if(!RNM){el.innerHTML=`<p class="soft" role="status">${T('Reading the nights…','Skaitomos naktys…')}</p>`;return}
 const l=RADARS.map(r=>({r,v:r.N[i]})).filter(x=>x.v).sort((a,b)=>b.v.n-a.v.n),v=r?.N[i]
 el.innerHTML=(r?`<h3>${r.name}, ${landName(r.cc)}</h3><p>${radSay(v).replace(T('in this hour','Šią valandą'),T('on this night','Šią naktį'))}</p><svg class="stripe g-life nS" viewBox="0 0 590 40" preserveAspectRatio="none" role="img" aria-label="${T('All nights of this radar','Visos šio radaro naktys')}">${(()=>{const m=Math.max(...r.N.map(x=>x?.n||0),1);return r.N.map((x,j)=>{if(!x)return '';const h=Math.max(1.5,Math.sqrt(x.n/m)*40);return `<path${j===i?' class="on"':''} d="M${j*10} ${20-h/2}h9v${h}h-9z"/>`}).join('')})()}</svg><p class="raX"><span>${dayTxt(radNight(0))}</span><span>${dayTxt(radNight(29))}</span><span>${dayTxt(radNight(58))}</span></p>`:'')+`<h3>${T('Strongest that night','Stipriausia tą naktį')}</h3><ul class="tp g-life">${l.slice(0,5).map(x=>`<li><button type="button" data-r="${x.r.id}"><span>${x.r.name}</span><i style="--q:${Math.sqrt(x.v.n/l[0].v.n).toFixed(3)}"></i><b>${fmtInt(x.v.n)}</b></button></li>`).join('')}</ul><p class="soft">${T('Very high numbers in Romania may include rain or insects. Compare one radar with itself on another night first.','Labai dideli skaičiai Rumunijoje gali reikšti ir lietų ar vabzdžius. Pirmiausia lygink tą patį radarą skirtingomis naktimis.')}</p>`
 el.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{AT.rad=b.dataset.r;atDraw();pTop()})
}
