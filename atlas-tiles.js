// ETERIS · Draws map tiles for the light Atlas engine. The second function below runs as a worker, so the page stays free while a city is drawn.
// Streets, water, green places and buildings: OpenMapTiles vector tiles from OpenFreeMap, data © OpenStreetMap (ODbL).
// Relief: Terrain Tiles (Terrarium, AWS Open Data; see docs/DATA-SOURCES.md for the surveys behind them).
// In:  {id,z,x,y,url,dem,c:{colours},on:{parks,water,built,roads},px,ky,lang}
// Out: {id,base,top,pad,names} or {id,bad}
// Reads a vector tile. The worker gets a copy of this function.
function readTile(b){
 let p=0;const td=new TextDecoder(),end=b.length
 const vi=()=>{let r=0,s=1,c;do{c=b[p++];r+=(c&127)*s;s*=128}while(c&128);return r}
 const skip=w=>{if(w===0)vi();else if(w===1)p+=8;else if(w===2){const n=vi();p+=n}else p+=4}
 const dv=new DataView(b.buffer,b.byteOffset,b.byteLength),out={}
 while(p<end){const t=vi();if(t>>3!==3){skip(t&7);continue}
  const e=vi()+p,L={f:[],k:[],v:[],ext:4096};let name=''
  while(p<e){const t=vi(),f=t>>3
   if(f===1){const n=vi();name=td.decode(b.subarray(p,p+n));p+=n}
   else if(f===2){const n=vi();L.f.push([p,p+n]);p+=n}
   else if(f===3){const n=vi();L.k.push(td.decode(b.subarray(p,p+n)));p+=n}
   else if(f===4){const e=vi()+p;let v=null;while(p<e){const t=vi(),f=t>>3;if(f===1){const n=vi();v=td.decode(b.subarray(p,p+n));p+=n}else if(f===2){v=dv.getFloat32(p,true);p+=4}else if(f===3){v=dv.getFloat64(p,true);p+=8}else if(f===6){const q=vi();v=q%2?-(q+1)/2:q/2}else if(f===7)v=!!vi();else if(f<6)v=vi();else skip(t&7)}L.v.push(v)}
   else if(f===5)L.ext=vi()
   else skip(t&7)}
  out[name]=L}
 // One feature: its kind (1 points, 2 lines, 3 areas), its properties and its rings.
 const feat=(L,[a,e])=>{p=a;let tags=null,type=0,g=null;while(p<e){const t=vi(),f=t>>3;if(f===2){const n=vi()+p;tags={};while(p<n){const k=L.k[vi()];tags[k]=L.v[vi()]}}else if(f===3)type=vi();else if(f===4){const n=vi()+p,R=[];let x=0,y=0,r=null;while(p<n){const c=vi(),k=c&7;let m=c>>3;if(k===7){if(r)r.push(r[0],r[1]);continue}while(m--){const u=vi(),w=vi();x+=u%2?-(u+1)/2:u/2;y+=w%2?-(w+1)/2:w/2;if(k===1){r=[x,y];R.push(r)}else r.push(x,y)}}g=R}else skip(t&7)}return {type,p:tags||{},g:g||[]}}
 return {each(n,f){const L=out[n];if(L)for(const q of L.f)f(feat(L,q),L.ext)}}
}
function tileWorker(){
const Z14=14,PB=new Map(),DM=new Map()
let font=null
const keep=(M,k,f,n)=>{let v=M.get(k);if(v){M.delete(k);M.set(k,v);return v}v=f();M.set(k,v);v.catch(()=>M.delete(k));if(M.size>n)M.delete(M.keys().next().value);return v}
// ---------- drawing ----------
const hex=h=>{h=h.trim().replace('#','');if(h.length===3)h=[...h].map(x=>x+x).join('');return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16))}
const mix=(a,b,k)=>{const x=hex(a),y=hex(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*k).toString(16).padStart(2,'0')).join('')}
// Light falls from the north-west, as on printed maps. Slopes are drawn stronger from afar, where they would look flat.
async function relief(o,g,w){
 const dz=Math.min(o.z,13),k=2**(o.z-dz),dx=Math.floor(o.x/k),dy=Math.floor(o.y/k),u=o.dem.replace('{z}',dz).replace('{x}',dx).replace('{y}',dy)
 const S=await keep(DM,u+o.c.dark,async()=>{
  const r=await fetch(u);if(!r.ok)throw 0;const im=await createImageBitmap(await r.blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'}),n=im.width,cv=new OffscreenCanvas(n,n),c=cv.getContext('2d',{willReadFrequently:true});c.drawImage(im,0,0);const I=c.getImageData(0,0,n,n),D=I.data,H=new Float32Array(n*n);for(let i=0;i<n*n;i++)H[i]=Math.max(-20,D[i*4]*256+D[i*4+1]+D[i*4+2]/256-32768)
  const lat=Math.atan(Math.sinh(Math.PI*(1-2*(dy+.5)/2**dz))),m=40075016*Math.cos(lat)/(n*2**dz),ex=dz<8?2.2+(8-dz)*.9:dz<11?2.2:dz<13?2.6:3,sz=Math.SQRT1_2,q=.5
  // The outermost pixels take the slope of their neighbours, so that two tiles meet without a line.
  for(let j=0;j<n;j++){const y=Math.min(n-2,Math.max(1,j)),a=(y-1)*n,b=y*n,d=(y+1)*n;for(let x=0;x<n;x++){const v=Math.min(n-2,Math.max(1,x)),l=v-1,r=v+1
   const gx=((H[a+r]+2*H[b+r]+H[d+r])-(H[a+l]+2*H[b+l]+H[d+l]))/(8*m)*ex,gy=((H[d+l]+2*H[d+v]+H[d+r])-(H[a+l]+2*H[a+v]+H[a+r]))/(8*m)*ex
   const s=(sz+q*(gx+gy))/Math.sqrt(1+gx*gx+gy*gy)-sz,i=(j*n+x)*4,up=s>0;D[i]=up?255:o.c.sh[0];D[i+1]=up?255:o.c.sh[1];D[i+2]=up?255:o.c.sh[2];D[i+3]=Math.min(150,Math.abs(s)*(up?o.c.dark?110:210:o.c.dark?330:230))}}
  c.putImageData(I,0,0);return cv},60)
 const n=S.width/k;if(o.z>13)g.globalAlpha=o.z>14?.4:.6;g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(S,(o.x-dx*k)*n,(o.y-dy*k)*n,n,n,0,0,w,w);g.globalAlpha=1
}
async function draw(o){
 const tz=Math.min(Z14,o.z),k=2**(o.z-tz),tx=Math.floor(o.x/k),ty=Math.floor(o.y/k),w=o.px,C=o.c,on=o.on
 const T=await keep(PB,tz+'/'+tx+'/'+ty,async()=>{const r=await fetch(o.url.replace('{z}',tz).replace('{x}',tx).replace('{y}',ty));if(r.status===204||r.status===404)return readTile(new Uint8Array());if(!r.ok)throw Error(r.status);return readTile(new Uint8Array(await r.arrayBuffer()))},48)
 const cv=new OffscreenCanvas(w,w),g=cv.getContext('2d'),ox=(o.x-tx*k)*w,oy=(o.y-ty*k)*w,u=w/512 // u: bitmap pixels for one pixel of the page
 g.fillStyle=C.ground;g.fillRect(0,0,w,w);g.lineJoin=g.lineCap='round'
 const path=(q,ext)=>{const s=w*k/ext;g.beginPath();for(const r of q.g){g.moveTo(r[0]*s-ox,r[1]*s-oy);for(let i=2;i<r.length;i+=2)g.lineTo(r[i]*s-ox,r[i+1]*s-oy)}}
 const area=(l,col)=>T.each(l,(q,e)=>{if(q.type!==3)return;const c=col(q.p);if(!c)return;g.fillStyle=c;path(q,e);g.fill()})
 const green=on.parks?C.waves:null
 area('landcover',p=>({grass:green||C.park,wood:green||C.wood,farmland:C.farm,wetland:C.wet,ice:C.ice,sand:C.sand})[p.class])
 area('landuse',p=>/^(residential|suburb|quarter|neighbourhood)$/.test(p.class)?C.town:/^(commercial|industrial|retail|railway)$/.test(p.class)?C.work:/^(cemetery|stadium|pitch|track|playground|zoo)$/.test(p.class)?green||C.park:null)
 if(o.z>9)area('park',p=>p.class==='national_park'?null:green||C.park)
 // Relief lies under the water, so lakes and the sea stay flat.
 if(o.dem)try{await relief(o,g,w)}catch(e){}
 const wat=on.water?C.air:C.water;area('water',()=>wat)
 T.each('waterway',(q,e)=>{if(q.type!==2)return;path(q,e);g.strokeStyle=wat;g.lineWidth=u*(q.p.class==='river'?o.z<10?1:o.z<13?1.8:3:o.z<13?.5:1.2);g.stroke()})
 // Borders: countries, regions, and closer in the towns and districts.
 T.each('boundary',(q,e)=>{const a=q.p.admin_level;if(q.type!==2||q.p.maritime||a>(o.z<10?4:8)||o.z>13&&a>4)return;path(q,e);g.strokeStyle=C.bord;if(a>4)g.globalAlpha=.75;g.lineWidth=u*(a<3?1.5:a<5?.8:.9);g.setLineDash(a<3&&!q.p.disputed?[]:a<5?[4*u,3*u]:[2*u,2.6*u]);g.stroke();g.setLineDash([]);g.globalAlpha=1})
 // Streets: first a slightly darker edge, then the street itself.
 if(o.z>5){const z=o.z,W={motorway:[1,1.7,3,4.6,7,11,17],trunk:[.8,1.5,2.6,4,6,10,16],primary:[.5,1.1,2.1,3.4,5.4,9,14],secondary:[0,.6,1.3,2.3,4.2,7.5,12],tertiary:[0,0,.8,1.6,3.4,6.4,10],minor:[0,0,0,.8,2.3,5,9],service:[0,0,0,0,1.1,2.8,5],track:[0,0,0,0,.6,1.2,2],rail:[0,0,.4,.6,.9,1.4,2]}
  const wd=c=>{const a=W[c];if(!a)return 0;const t=Math.max(0,(z-7)/1.5),i=Math.min(5,Math.floor(t));return a[i]+(a[i+1]-a[i])*Math.min(1,t-i)},Q=[]
  T.each('transportation',(q,e)=>{const c=q.p.class,x=wd(c);if(q.type!==2||x<.25)return;Q.push([q,e,c,x*u,['track','rail','service','minor','tertiary','secondary','primary','trunk','motorway'].indexOf(c)])});Q.sort((a,b)=>a[4]-b[4])
  const ink=on.roads,big=z>10
  if(big&&!ink)for(const [q,e,c,x] of Q)if(c!=='rail'&&c!=='track'&&x>1.5*u&&!(q.p.brunnel==='tunnel')){path(q,e);g.strokeStyle=C.edge;g.lineWidth=x+1.6*u;g.stroke()}
  for(const [q,e,c,x,i] of Q){if(q.p.brunnel==='tunnel'&&c!=='rail'&&z>12){g.globalAlpha=.35}path(q,e);g.strokeStyle=ink?C.ink:c==='rail'?C.rail:big?C.road:C.edge;g.lineWidth=x;if(ink)g.globalAlpha=i>3?.85:.5;if(c==='rail'){g.setLineDash([5*u,3*u])}g.stroke();g.setLineDash([]);g.globalAlpha=1}}
 // Buildings stand up: a lit roof, a darker wall towards the viewer and a short shadow. The height is the one OpenStreetMap gives.
 let top=null,pad=0
 if(o.z>12){
  const B=[],s1=w*k,lat=Math.atan(Math.sinh(Math.PI*(1-2*(ty+.5)/2**tz))),m=w*2**o.z/(40075016*Math.cos(lat)),up=Math.sqrt(1-o.ky*o.ky)
  T.each('building',(q,e)=>{if(q.type!==3||q.p.hide_3d)return;const s=s1/e;let lo=1e9,hi=-1e9,l=1e9,r=-1e9;for(const a of q.g)for(let i=0;i<a.length;i+=2){a[i]=a[i]*s-ox;a[i+1]=a[i+1]*s-oy;if(a[i+1]<lo)lo=a[i+1];if(a[i+1]>hi)hi=a[i+1];if(a[i]<l)l=a[i];if(a[i]>r)r=a[i]}
   if(hi<-2||lo>w+60*u||r<0||l>w)return
   B.push({g:q.g,y:hi,h:Math.max(3,+q.p.render_height||6),b:+q.p.render_min_height||0})})
  if(B.length){
   const roof=on.built?C.soft:C.roof,wall=on.built?C.ink:C.wall
   if(o.z<14){g.fillStyle=on.built?C.ink:C.wallL;for(const b of B){g.beginPath();for(const r of b.g)for(let i=0;i<r.length;i+=2)i?g.lineTo(r[i],r[i+1]):g.moveTo(r[0],r[1]);g.fill()}}
   else{
    pad=Math.ceil(Math.min(w*.6,Math.max(...B.map(b=>b.h))*m*up+4));top=new OffscreenCanvas(w,Math.ceil(w*o.ky)+pad);const t=top.getContext('2d'),Y=y=>y*o.ky+pad
    g.fillStyle=C.dark?'#000':C.ink;g.globalAlpha=C.dark?.3:.1;for(const b of B){const d=Math.min(40*u,b.h*m*.55);g.beginPath();for(const r of b.g){for(let i=0;i<r.length;i+=2)i?g.lineTo(r[i]+d,r[i+1]+d*.5):g.moveTo(r[0]+d,r[1]+d*.5)}g.fill()}g.globalAlpha=1
    B.sort((a,b)=>a.y-b.y);t.lineJoin='round';t.lineWidth=.8*u
    for(const b of B){const H=b.h*m*up,h0=b.b*m*up
     t.fillStyle=wall;t.strokeStyle=wall;t.beginPath()
     // Outer rings run clockwise on the screen and courtyards the other way, so a wall that runs to the left looks at the viewer.
     for(const r of b.g){
      for(let i=0;i<r.length-2;i+=2){const x=r[i],y=r[i+1],X=r[i+2],y2=r[i+3];if(X>=x)continue;t.moveTo(x,Y(y)-h0);t.lineTo(X,Y(y2)-h0);t.lineTo(X,Y(y2)-H);t.lineTo(x,Y(y)-H);t.closePath()}}
     t.fill();t.beginPath();for(const r of b.g){for(let i=0;i<r.length;i+=2)i?t.lineTo(r[i],Y(r[i+1])-H):t.moveTo(r[0],Y(r[1])-H)}t.fillStyle=roof;t.fill();t.strokeStyle=C.wallL;t.stroke()}
   }}}
 // Names: places are returned to the page, street names are written on the street.
 const names=[],nm=p=>p['name:'+o.lang]||p['name:latin']||p.name
 T.each('place',(q,e)=>{if(q.type!==1||!/^(city|town|village|suburb|quarter|neighbourhood|hamlet|island)$/.test(q.p.class))return;const s=1/e,x=(tx+q.g[0][0]*s)/2**tz,y=(ty+q.g[0][1]*s)/2**tz,n=nm(q.p);if(n)names.push([n,q.p.class,q.p.rank||20,x*360-180,Math.atan(Math.sinh(Math.PI*(1-2*y)))*180/Math.PI])})
 if(o.z>13&&font){
  await font;const used=[],t=top?.getContext('2d')||g;t.textBaseline='middle';t.textAlign='center';t.lineJoin='round'
  if(top)t.setTransform(1,0,0,o.ky,0,pad) // the names lie on the ground, but above the roofs
  const cls=['primary','trunk','secondary','tertiary','minor'],L=[];T.each('transportation_name',(q,e)=>{const c=cls.indexOf(q.p.class),n=nm(q.p);if(q.type===2&&c>=0&&n)L.push([c,n,q,e])});L.sort((a,b)=>a[0]-b[0])
  const seen=new Set(),fs=12.5*u;t.font='500 '+fs+'px Host, sans-serif'
  for(const [,n,q,e] of L){if(seen.has(n))continue;const s=w*k/e,tw=t.measureText(n).width+10*u;let best=null
   for(const r of q.g)for(let i=0;i<r.length-2;i+=2){const x=r[i]*s-ox,y=r[i+1]*s-oy;let X=x,Y=y,a0=null;for(let j=i+2;j<r.length;j+=2){const nx=r[j]*s-ox,ny=r[j+1]*s-oy,a=Math.atan2(ny-Y,nx-X);if(a0===null)a0=a;if(Math.abs(Math.sin(a-a0))>.16)break;X=nx;Y=ny;if(Math.hypot(X-x,Y-y)>tw)break}const d=Math.hypot(X-x,Y-y);if(d>tw&&(!best||d>best.d)){const mx=(x+X)/2,my=(y+Y)/2;if(mx>tw/2&&mx<w-tw/2&&my>tw/2&&my<w-tw/2)best={d,x:mx,y:my,a:Math.atan2(Y-y,X-x)}}}
   if(!best||used.some(b=>Math.abs(b.x-best.x)<(b.w+tw)*.5&&Math.abs(b.y-best.y)<60*u))continue
   used.push({...best,w:tw});seen.add(n);let a=best.a;if(a>Math.PI/2)a-=Math.PI;if(a<=-Math.PI/2)a+=Math.PI
   t.save();t.translate(best.x,best.y);t.rotate(a);t.strokeStyle=C.dark?C.ground:C.road;t.lineWidth=3.4*u;t.strokeText(n,0,0);t.fillStyle=C.soft;t.fillText(n,0,0);t.restore()}
 }
 const base=cv.transferToImageBitmap(),tb=top?.transferToImageBitmap()||null
 postMessage({id:o.id,base,top:tb,pad:pad/w,names},tb?[base,tb]:[base])
}
const Q=[];let busy=0
const next=()=>{while(busy<3&&Q.length){const o=Q.pop();busy++;draw(o).catch(e=>postMessage({id:o.id,bad:String(e&&e.message||e)})).finally(()=>{busy--;next()})}}
onmessage=e=>{const o=e.data;if(o.fonts){font=Promise.all(o.fonts.map(([u,r])=>new FontFace('Host',`url(${u})`,{weight:'300 800',unicodeRange:r}).load().then(f=>{self.fonts.add(f)}).catch(()=>{})));return}if(o.drop){const s=new Set(o.drop);for(let i=Q.length;i--;)if(s.has(Q[i].id))Q.splice(i,1);return}Q.push(o);next()}
}
