// ETERIS · the ground of the Atlas from a country to a street: which tiles the light engine needs and where they fall, the outline of a city,
// and the relief that both engines draw. atlas-tiles.js draws the tiles themselves.
const DEMURL='https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',OFM='https://tiles.openfreemap.org/planet'
const KYT=Math.cos(52*RAD) // buildings are drawn for the tilt of the station view
const groundCols=()=>{const c={dark:document.documentElement.dataset.theme==='dark'};for(const k of ['ground','park','wood','farm','wet','sand','ice','town','work','water','road','edge','rail','bord','roof','wall','wallL','ink','soft','waves','air'])c[k]=css('--'+k);c.sh=parseCol(css('--hill'));return c}
let tileJs=null
const tileScript=()=>tileJs??=typeof tileWorker==='function'?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='atlas-tiles.js?v='+(document.querySelector('script[src*="atlas-ground"]')?.src.split('v=')[1]||'1');s.onload=ok;s.onerror=no;document.head.append(s)})
// ---------- documented records, GBIF ----------
// GBIF counts records in the cells of a fixed grid of longitude and latitude (geohash). The cells themselves are drawn. Forcing their centres into
// squares, as the ready pictures do, leaves rows that look empty where records exist.
const REC=new Map(),recUrl=(key,mon)=>`https://api.gbif.org/v2/map/occurrence/adhoc/{z}/{x}/{y}.mvt?taxonKey=${key}&mode=GEO_CENTROID&srs=EPSG%3A3857${mon==null?'':'&month='+(mon+1)}`
const geoCell=h=>{let a=-180,b=180,c=-90,d=90,e=true;for(const k of h){const v='0123456789bcdefghjkmnpqrstuvwxyz'.indexOf(k);for(let i=4;i>=0;i--){const m=e?(a+b)/2:(c+d)/2;if(e)v>>i&1?a=m:b=m;else v>>i&1?c=m:d=m;e=!e}}return [a,c,b,d]}
// Cells of one tile: left, top, right, bottom in parts of the tile, and the number of records.
function recCells(url,z,x,y){
 const u=url.replace('{z}',z).replace('{x}',x).replace('{y}',y),k=REC.get(u);if(k)return k
 const get=t=>fetch(u).then(r=>r.status===204?null:r.ok?r.arrayBuffer():Promise.reject(new Error(r.status))).catch(e=>t?new Promise(k=>setTimeout(k,1500*(3-t))).then(()=>get(t-1)):Promise.reject(e))
 const X=l=>(l+180)/360*2**z-x,Y=l=>(1-Math.asinh(Math.tan(clamp(l,-85.05,85.05)*RAD))/Math.PI)/2*2**z-y
 const p=Promise.all([get(2),tileScript()]).then(([b])=>{const S=[];if(b)readTile(new Uint8Array(b)).each('occurrence',f=>{if(!f.p.geohash)return;const [w,s,e,n]=geoCell(f.p.geohash),c=[X(w),Y(n),X(e),Y(s),+f.p.total||1];if(c[2]>1e-6&&c[3]>1e-6&&c[0]<1-1e-6&&c[1]<1-1e-6)S.push(c)});return S.sort((a,b)=>a[1]-b[1])})
 REC.set(u,p);p.catch(()=>REC.delete(u));if(REC.size>200)REC.delete(REC.keys().next().value);return p
}
const recStep=t=>t<10?0:t<100?1:t<1000?2:t<10000?3:4
// The light engine: a canvas for every tile. The second month is an outline.
function recordTiles(u,max,pin,flat){
 const G=L.GridLayer.extend({createTile(co,done){
  const cv=document.createElement('canvas'),q=Math.min(2,window.devicePixelRatio||1),n=512*q;cv.width=cv.height=n
  recCells(u,co.z-1,co.x,co.y).then(S=>{const g=cv.getContext('2d'),life=parseCol(css('--life')),gr=parseCol(css('--ground')),mx=(a,b,k)=>`rgb(${a.map((v,i)=>Math.round(b[i]+(v-b[i])*k)).join()})`,K=[.34,.5,.66,.82,.96],fill=K.map(k=>mx(life,gr,k)),o=.5*q
   for(const [a,b,c,d,t] of S){const k=recStep(t),e=pin?0:(c-a)*n*.25,X=a*n+o-e,Y=b*n+o-e,W=(c-a)*n-2*o+2*e,H=(d-b)*n-2*o+2*e;if(pin){const b=[1,1.4,1.9,2.4,3][k]*q;g.strokeStyle=css('--air');g.lineWidth=b;g.strokeRect(X+b/2,Y+b/2,W-b,H-b);continue}
    g.globalAlpha=[.3,.45,.6,.75,.9][k];g.fillStyle=['#f2b56b','#ec9040','#d8612a','#b93025','#7a1f3d'][k];g.fillRect(X,Y,W,H)} // softened by the style sheet into a density
   g.globalAlpha=1
   done(null,cv)}).catch(e=>done(e,cv))
  return cv}})
 return new G({tileSize:512,minZoom:1,maxNativeZoom:max+1,maxZoom:19,updateWhenZooming:false,className:'ovG'})
}
// The full engine reads vector tiles, so the same cells are written as one: recs://f/z/x/y/species/month, p for the outlines of the second month.
async function recTile(url){
 const [kind,z,x,y,key,mon]=url.replace('recs://','').split('/'),S=await recCells(recUrl(key,mon===''?null:+mon),+z,+x,+y),E=4096,pin=kind==='p'
 const vi=n=>{const o=[];while(n>127){o.push(n&127|128);n=Math.floor(n/128)}o.push(n);return o},zz=n=>n<0?-2*n-1:2*n,len=(f,b)=>[...vi(f<<3|2),...vi(b.length),...b],str=(f,s)=>len(f,[...new TextEncoder().encode(s)]),F=[],V=[]
 for(const [a,b,c,d,t] of S){const ix=(c-a)*.035,iy=(d-b)*.035,cl=v=>Math.round((pin?v:clamp(v,0,1))*E),x0=cl(a+ix),y0=cl(b+iy),w=cl(c-ix)-x0,h=cl(d-iy)-y0;if(w<1||h<1)continue
  if(kind==='h')F.push(...len(2,[...len(2,[0,...vi(V.length)]),24,1,...len(4,[9,zz(x0+(w>>1)),zz(y0+(h>>1))].flatMap(vi))]));else F.push(...len(2,[...len(2,[0,...vi(V.length)]),24,3,...len(4,[9,zz(x0),zz(y0),26,zz(w),0,0,zz(h),zz(-w),0,15].flatMap(vi))]));V.push(...[len(4,[32,...vi(t)])])}
 return new Uint8Array(len(3,[...str(1,'occurrence'),...F,...str(3,'total'),...V.flat(),40,...vi(E),120,2])).buffer
}
function groundMap(ask){
 const T=new Map();let W=null,url='',id=0,n=0,good=0,bad=0,dead=typeof OffscreenCanvas==='undefined',sig='',px=640
 const fail=()=>{dead=true;ask()}
 if(!dead)(async()=>{try{
  const [,j]=await Promise.all([tileScript(),getJ(OFM)]);url=j.tiles[0];W=new Worker(URL.createObjectURL(new Blob([readTile+'\n('+tileWorker+')()'],{type:'text/javascript'})));W.onerror=fail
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
// Outlines of large and well-known cities are kept in city-outlines.js and read when the camera first rests over a city.
// Elsewhere the thin municipal borders on the map itself show where one town ends and the next begins.
const CITYO={key:'',P:null,m:null,p:null}
const outLoad=()=>CITYO.p??=new Promise((ok,no)=>{const s=document.createElement('script');s.src='city-outlines.js?v='+(document.querySelector('script[src*="atlas-ground"]')?.src.split('v=')[1]||'1');s.onload=ok;s.onerror=()=>{CITYO.p=null;no()};document.head.append(s)}).then(()=>{CITYO.m=new Map(CITYLINES.split('\n').map(l=>{const [n,cc,,r]=l.split('|');return [n+cc,r]}))})
const outRead=r=>r.split(';').map(q=>{let x=0,y=0;return [q.split(' ').map(p=>{const [a,b]=p.split(',').map(Number);return [(x+=a)/1000,(y+=b)/1000]})]})
async function cityOutline(){
 const c=AT.lvl>2?AT.where?.city:null,key=c?c[0]+c[1]:'';if(key===CITYO.key)return
 CITYO.key=key;CITYO.P=null;if(!c){citySet();return}
 try{await outLoad()}catch(e){CITYO.key='';return}
 if(CITYO.key!==key||!AT.on)return
 const r=CITYO.m.get(key);CITYO.P=r?outRead(r):null;citySet()
}
function citySet(){const P=CITYO.P;EN?.data('city',FC(P?[{type:'Feature',properties:{l:1},geometry:{type:'MultiPolygon',coordinates:P}},{type:'Feature',properties:{o:1},geometry:{type:'Polygon',coordinates:[[[-180,-85],[180,-85],[180,85],[-180,85],[-180,-85]],...P.map(p=>p[0])]}}]:[]))}
