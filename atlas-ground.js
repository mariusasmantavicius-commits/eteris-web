// ETERIS · the ground of the Atlas from a country to a street: which tiles the light engine needs and where they fall, the outline of a city,
// and the relief that both engines draw. atlas-tiles.js draws the tiles themselves.
const DEMURL='https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',OFM='https://tiles.openfreemap.org/planet'
const KYT=Math.cos(52*RAD) // buildings are drawn for the tilt of the station view
const groundCols=()=>{const c={dark:document.documentElement.dataset.theme==='dark'};for(const k of ['ground','park','wood','farm','wet','sand','ice','town','work','water','road','edge','rail','bord','roof','wall','wallL','ink','soft','waves','air'])c[k]=css('--'+k);c.sh=parseCol(css('--hill'));return c}
let tileJs=null
const tileScript=()=>tileJs??=typeof tileWorker==='function'?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='atlas-tiles.js?v='+(document.querySelector('script[src*="atlas-ground"]')?.src.split('v=')[1]||'1');s.onload=ok;s.onerror=no;document.head.append(s)})
function groundMap(ask){
 const T=new Map();let W=null,url='',id=0,n=0,good=0,bad=0,dead=typeof OffscreenCanvas==='undefined',sig='',px=640
 const fail=()=>{dead=true;ask()}
 if(!dead)(async()=>{try{
  const [,j]=await Promise.all([tileScript(),getJ(OFM)]);url=j.tiles[0];W=new Worker(URL.createObjectURL(new Blob(['('+tileWorker+')()'],{type:'text/javascript'})));W.onerror=fail
  const f=x=>new URL('fonts/host-grotesk-'+x+'-wght-normal.woff2',document.baseURI).href;W.postMessage({fonts:[[f('latin-ext'),'U+100-24F,U+1E00-1EFF,U+20A0-20CF'],[f('latin'),'U+0-FF,U+131,U+152-153,U+2BB-2DC,U+2000-206F,U+20AC,U+2122']]})
  W.onmessage=({data:m})=>{const t=T.get(m.id);if(!t){m.base?.close();m.top?.close();return}
   if(m.bad){t.st='bad';t.at=performance.now();if(!good&&++bad>5)fail();return}
   good++;t.old?.close();t.oldTop?.close();t.old=t.oldTop=null;t.st='ok';t.born=t.base?0:performance.now();t.base=m.base;t.top=m.top;t.pad=m.pad;t.names=m.names;ask()}
  ask()
 }catch(e){fail()}})()
 const key=(z,x,y)=>z+'/'+x+'/'+y
 const style=()=>[document.documentElement.dataset.theme,LANG.now,LAYS[AT.lay]?.k==='base'?AT.lay:'',LAYS[AT.lay2]?.k==='base'?AT.lay2:''].join()
 const on=k=>AT.lay===k||AT.lay2===k
 const need=(z,x,y)=>{const N=2**z;if(y<0||y>=N)return null;const X=((x%N)+N)%N,k=key(z,X,y);let t=T.get(k);if(t&&t.st==='bad'&&performance.now()-t.at>8000){T.delete(k);t=null}
  if(!t||t.sig!==sig){const was=t;t={k,z,x:X,y,sig,st:'wait',...(was?.base?{base:was.base,top:was.top,pad:was.pad,names:was.names,old:was.base,oldTop:was.top}:{})};T.set(k,t);W.postMessage({id:k,z,x:X,y,url,dem:DEMURL,c:need.c,on:{parks:on('parks'),water:on('water'),built:on('built'),roads:on('roads')},px,ky:KYT,lang:LANG.now})}
  t.n=n;return t}
 // Which tiles a camera needs. v: lon, lat, gz, and the frame on the screen.
 const cover=(c,F,z)=>{const N=2**z,S=512*2**zOf(c.gz,c.lat),ky=Math.cos((c.pitch||0)*RAD),X=(c.lon+180)/360,Y=(1-Math.log(Math.tan(Math.PI/4+c.lat*RAD/2))/Math.PI)/2,l=[];for(let x=Math.floor((X+(F.x0-F.cx)/S)*N);x<=Math.floor((X+(F.x1-F.cx)/S)*N);x++)for(let y=Math.floor((Y+(F.y0-F.cy)/S/ky)*N);y<=Math.floor((Y+(F.y1-F.cy)/S/ky)*N);y++)l.push([z,x,y]);return l}
 const zoomOf=c=>clamp(Math.round(zOf(c.gz,c.lat)-.05),3,16)
 return {
  get dead(){return dead},get ok(){return good>0},
  // Draws the ground. Returns the share of the frame that has a tile, and the names of places on them.
  draw(g,c,F){
   if(!W||dead)return {a:0,names:[]}
   const s=style();if(s!==sig){sig=s;need.c=groundCols()}
   n++;px=512*clamp((F.dpr||1)*(F.dpr>1?1:1.25),1,2);const z=zoomOf(c),now=performance.now(),S=512*2**zOf(c.gz,c.lat),ky=Math.cos((c.pitch||0)*RAD),X=(c.lon+180)/360,Y=(1-Math.log(Math.tan(Math.PI/4+c.lat*RAD/2))/Math.PI)/2
   const to=AT.fly&&CAM.p?.to;if(to&&to.gz>5){const tz=zoomOf(to);cover(to,F,Math.max(3,tz-3)).forEach(a=>need(...a));cover(to,F,tz).slice(0,40).forEach(a=>need(...a))}
   const L=cover(c,F,z),show=new Map();let have=0,busy=false
   L.sort((a,b)=>Math.hypot(b[1]+.5-(X*2**z),b[2]+.5-(Y*2**z))-Math.hypot(a[1]+.5-(X*2**z),a[2]+.5-(Y*2**z))) // the middle is asked for last, and drawn first by the worker
   const put=(t,x)=>{const k=t.k+'@'+x;if(!show.has(k))show.set(k,{t,x})}
   for(const [,x,y] of L){const N=2**z;if(y<0||y>=N){have++;continue}
    const t=to?T.get(key(z,((x%N)+N)%N,y)):need(z,x,y);let full=false
    if(t?.base){t.n=n;put(t,x);full=!t.born||now-t.born>260;have++;if(!full)busy=true}
    if(!full){let ok=false;for(let d=1;d<7&&z-d>=2;d++){const M=2**(z-d),ax=Math.floor(x/2**d),a=T.get(key(z-d,((ax%M)+M)%M,y>>d));if(a?.base){a.n=n;put(a,ax);ok=true;break}}
     if(!t?.base){if(ok)have++;else for(let i=0;i<4;i++){const cx=x*2+(i&1),M=2**(z+1),a=T.get(key(z+1,((cx%M)+M)%M,y*2+(i>>1)));if(a?.base){a.n=n;put(a,cx);have+=.25}}}}}
   const D=[...show.values()].sort((a,b)=>a.t.z-b.t.z||a.t.y-b.t.y),pos=({t,x})=>{const N=2**t.z,w=S/N;return [F.cx+(x/N-X)*S,F.cy+(t.y/N-Y)*S*ky,w]},A=g.globalAlpha
   g.imageSmoothingEnabled=true;g.imageSmoothingQuality='low'
   const al=t=>t.born?clamp((now-t.born)/260,0,1):1
   for(const d of D){const [x,y,w]=pos(d);g.globalAlpha=A*al(d.t);g.drawImage(d.t.base,x,y,w+.6,w*ky+.6)}
   // Buildings after all the ground, from the north to the south, so that nearer ones cover farther ones.
   for(const d of D)if(d.t.top&&d.t.z>=z-1){const [x,y,w]=pos(d),k=ky/KYT,h=d.t.top.height/d.t.top.width*w*k;g.globalAlpha=A*al(d.t);g.drawImage(d.t.top,x,y-d.t.pad*w*k,w+.6,h)}
   g.globalAlpha=A
   if(T.size>170){const o=[...T.values()].filter(t=>t.n<n-2).sort((a,b)=>a.n-b.n).slice(0,T.size-130);if(o.length){W.postMessage({drop:o.filter(t=>t.st==='wait').map(t=>t.k)});o.forEach(t=>{t.base?.close();t.top?.close();T.delete(t.k)})}}
   if(busy)ask()
   const names=new Map();for(const {t} of D)if(t.z>=z-2)t.names?.forEach(q=>{const k=q[0]+q[1];if(!names.has(k))names.set(k,q)})
   return {a:L.length?have/L.length:0,names:[...names.values()],z}
  },
  kill(){W?.terminate();T.forEach(t=>{t.base?.close();t.top?.close()});T.clear();dead=true}
 }
}
// ---------- the outline of a city ----------
// Asked for once, when the camera rests over a city. Nominatim allows one question a second, so answers are kept.
const CITYO={key:'',P:null,at:0,m:{}}
async function cityOutline(){
 const c=AT.lvl>2?AT.where?.city:null,key=c?c[0]+c[1]:'';if(key===CITYO.key)return
 CITYO.key=key;CITYO.P=null;if(!c){citySet();return}
 if(CITYO.m[key]===undefined){
  citySet();await new Promise(r=>setTimeout(r,Math.max(250,CITYO.at+1100-Date.now())));if(CITYO.key!==key||!AT.on)return
  CITYO.at=Date.now()
  try{
   const q=await getJ(`https://nominatim.openstreetmap.org/search?city=${encodeURIComponent(c[0])}&countrycodes=${c[1].toLowerCase()}&format=jsonv2&polygon_geojson=1&polygon_threshold=0.002&limit=5`)
   const fit=q.filter(r=>/Polygon/.test(r.geojson?.type)&&r.category==='boundary').map(r=>{const P=r.geojson.type==='Polygon'?[r.geojson.coordinates]:r.geojson.coordinates;return {P,in:P.some(p=>inRing(p[0],c[3],c[2])),d:obsHaversine(+r.lat,+r.lon,c[2],c[3])}}).filter(r=>r.in||r.d<12).sort((a,b)=>b.in-a.in)[0]
   CITYO.m[key]=fit?fit.P:null
  }catch(e){CITYO.key='';return}
 }
 if(CITYO.key!==key||!AT.on)return
 CITYO.P=CITYO.m[key];citySet()
}
function citySet(){const P=CITYO.P;EN?.data('city',FC(P?[{type:'Feature',properties:{l:1},geometry:{type:'MultiPolygon',coordinates:P}},{type:'Feature',properties:{o:1},geometry:{type:'Polygon',coordinates:[[[-180,-85],[180,-85],[180,85],[-180,85],[-180,-85]],...P.map(p=>p[0])]}}]:[]))}
