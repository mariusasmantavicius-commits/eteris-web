// ETERIS · Atlas engine 2: a canvas globe that zooms, for browsers without a graphics card and for the offline copy.
// From the world to a country it draws land by itself. From a country to a street the ground comes from atlas-ground.js, drawn on this same canvas
// and seen a little from the side. Leaflet only carries pictures that other services make, such as rain radar.
function liteEngine(){
 const box=$('#atMap');box.innerHTML='<div class="atLf"></div><canvas class="atCv" tabindex="0"></canvas>'
 const lf=box.firstChild,cv=box.lastChild,g=cv.getContext('2d'),sp0=LAYS[AT.lay]?.spot&&spotCam(LAYS[AT.lay]),s0=AT.cam||(sp0&&!AT.s?sp0:HOMEV)
 const cam={lon:s0.lon,lat:s0.lat,gz:AT.v==='2d'?AT.cam?.gz??1.4:Math.max(s0.gz??0,fitGZ()),pitch:s0.pitch??0};if(AT.v==='2d'&&!AT.cam)Object.assign(cam,worldFlat())
 let W=0,H=0,dpr=1,raf=0,F=[],C=[],A=[],aim=[],town=[],pale=1,hour=nightHour(),col={},ov=null,L2=null,GM=null,GT={a:0,names:[]},flat=AT.v==='2d'?1:0,flatTo=flat,tT=0,seen=0
 cv.setAttribute('aria-label',T('Globe. Arrow keys turn it, plus and minus change the scale.','Gaublys. Rodyklės jį suka, pliusas ir minusas keičia mastelį.'))
 const paint=()=>{for(const k of ['sea','land','landN','grid','rim','water','ground','bord','ink','soft','life','waves','air','paper'])col[k]=css('--'+k)}
 const hex=h=>{h=h.replace('#','');if(h.length===3)h=[...h].map(x=>x+x).join('');return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16))},mix=(a,b,k)=>{const x=hex(a),y=hex(b);return `rgb(${x.map((v,i)=>Math.round(v+(y[i]-v)*k)).join()})`}
 const merc=la=>Math.log(Math.tan(Math.PI/4+clamp(la,-85,85)*RAD/2))
 // ---------- projection ----------
 // q is 0 on the globe and 1 on the flat map. In between the points move from one place to the other.
 let R=1,S=1,Sy=1,q=0,cx=0,cy=0,ca=1,sa=0,cb=1,sb=0,cp=1,sp=0,m0=0,dx0=0,dy0=0
 const frame=()=>{const f=atFree();cx=f.left+f.w/2;cy=f.top+f.h/2;R=512*2**cam.gz/(2*Math.PI);S=R*2*Math.PI/Math.cos(cam.lat*RAD)*1;S=512*2**zOf(cam.gz,cam.lat);q=Math.max(flat,clamp((cam.gz-4.5)/.9,0,1));const a=cam.lon*RAD,b=cam.lat*RAD,p=cam.pitch*RAD;ca=Math.cos(a);sa=Math.sin(a);cb=Math.cos(b);sb=Math.sin(b);cp=Math.cos(p);sp=Math.sin(p);m0=merc(cam.lat);dx0=cx;dy0=cy+R*sp;Sy=S*cp}
 const O=[0,0,true]
 const ball=(x,y,z,u=0)=>{const X=x*ca-z*sa,Z0=z*ca+x*sa,Y=y*cb-Z0*sb,Z=Z0*cb+y*sb,k=1+u/R;O[0]=cx+X*k*R;O[1]=cy-(Y*k*cp+(Z*k-1)*sp)*R;O[2]=-Y*sp+Z*cp>.015;return O}
 const plain=(lon,lat)=>{let d=((lon-cam.lon+540)%360)-180;return [cx+d/360*S,cy-(merc(lat)-m0)*Sy/(2*Math.PI)]}
 const put=(lon,lat,u=0)=>{
  if(q>=1){const p=plain(lon,lat);return [p[0],p[1]-u*sp,true]}
  const c=Math.cos(lat*RAD),p=ball(c*Math.sin(lon*RAD),Math.sin(lat*RAD),c*Math.cos(lon*RAD),u),o=[p[0],p[1],p[2]]
  if(q>0){const f=plain(lon,lat);o[0]+=(f[0]-o[0])*q;o[1]+=(f[1]-u*sp-o[1])*q;if(q>.5)o[2]=true}
  return o
 }
 const back=(x,y)=>{ // from the screen to the Earth
  if(q>.5){const lo=cam.lon+(x-cx)/S*360,la=(2*Math.atan(Math.exp(m0-(y-cy)*2*Math.PI/Sy))-Math.PI/2)/RAD;return Math.abs(la)>85?null:{lon:((lo+540)%360+360)%360-180,lat:la}}
  const X=(x-cx)/R,Yp=-(y-cy)/R,k=1-X*X-(Yp+sp)**2;if(k<0)return null
  const Zp=-cp+Math.sqrt(k),Y=Yp*cp-Zp*sp,Z=Yp*sp+Zp*cp+1,yy=Y*cb+Z*sb,z0=Z*cb-Y*sb,xx=X*ca+z0*sa,zz=z0*ca-X*sa;return {lon:Math.atan2(xx,zz)/RAD,lat:Math.asin(clamp(yy,-1,1))/RAD}
 }
 // ---------- land as outlines ----------
 let LD=null
 const outline=r=>{const xs=r.map(k=>k[0]),ys=r.map(k=>k[1]),b=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];return {r,b,a:(b[2]-b[0])*(b[3]-b[1]),c:[(b[0]+b[2])/2,(b[1]+b[3])/2],v:r.map(([x,y])=>{const c=Math.cos(y*RAD);return [c*Math.sin(x*RAD),Math.sin(y*RAD),c*Math.cos(x*RAD)]})}}
 const lands=()=>LD??=(GEO?GEO.map(f=>{let big=null,m=0;const P=f.P.map(p=>{const o=outline(p[0]);if(o.a>m){m=o.a;big=o}return o})
  // the middle of the largest part, weighed by area, is where the name goes
  let sx=0,sy=0,s=0;const r=big.r;for(let i=0,j=r.length-1;i<r.length;j=i++){const k=r[j][0]*r[i][1]-r[i][0]*r[j][1];s+=k;sx+=(r[j][0]+r[i][0])*k;sy+=(r[j][1]+r[i][1])*k}
  return {c:f.c,n:f.n,P,at:s?[sx/(3*s),sy/(3*s)]:big.c,a:m}}).sort((a,b)=>b.a-a.a):null)
 const ringTo=(o,ctx)=>{ // hidden points slide to the edge of the globe, so a country is cut by the horizon
  const n=o.r.length;let d=0;if(q>0){d=Math.round((cam.lon-o.c[0])/360)*360}
  let vis=0;const pts=[]
  for(let i=0;i<n;i++){
   let x,y
   if(q<1){const v=o.v[i],p=ball(v[0],v[1],v[2]);x=p[0];y=p[1];if(p[2])vis++;else{const ex=x-dx0,ey=y-dy0,l=Math.hypot(ex,ey)||1;x=dx0+ex/l*R;y=dy0+ey/l*R}}
   if(q>0){const fx=cx+(o.r[i][0]+d-cam.lon)/360*S,fy=cy-(merc(o.r[i][1])-m0)*Sy/(2*Math.PI);if(q<1){x+=(fx-x)*q;y+=(fy-y)*q}else{x=fx;y=fy}}
   pts.push(x,y)
  }
  if(!vis&&q<.5)return
  for(let i=0;i<pts.length;i+=2)i?ctx.lineTo(pts[i],pts[i+1]):ctx.moveTo(pts[0],pts[1]);ctx.closePath()
 }
 const inView=o=>{if(q>=1){const a=cx+((((o.b[0]+o.b[2])/2-cam.lon+540)%360+360)%360-180)/360*S,w=(o.b[2]-o.b[0])/360*S/2;return a+w>-20&&a-w<W+20&&cy-(merc(o.b[3])-m0)*Sy/6.2832<H+20&&cy-(merc(o.b[1])-m0)*Sy/6.2832>-20}return true}
 // ---------- surfaces: colour for every block of the screen, read back from the Earth ----------
 let PIC=null,FS=[],cutX=null,fc=null,fx2=null,fK='';const qb=[0,0]
 const ray=(x,y)=>{ // the same as back(), without making an object
  if(q>.5){const lo=cam.lon+(x-cx)/S*360,la=(2*Math.atan(Math.exp(m0-(y-cy)*2*Math.PI/Sy))-Math.PI/2)/RAD;if(la>85||la<-85)return false;qb[0]=((lo+540)%360+360)%360-180;qb[1]=la;return true}
  const X=(x-cx)/R,Yp=-(y-cy)/R,k=1-X*X-(Yp+sp)**2;if(k<0)return false;const Zp=-cp+Math.sqrt(k),Y=Yp*cp-Zp*sp,Z=Yp*sp+Zp*cp+1,yy=Y*cb+Z*sb,z0=Z*cb-Y*sb,xx=X*ca+z0*sa,zz=z0*ca-X*sa;qb[0]=Math.atan2(xx,zz)/RAD;qb[1]=Math.asin(yy>1?1:yy<-1?-1:yy)/RAD;return true}
 function surf(){
  const L=FS.map(s=>s.ras?null:fReady(s));if(!L.some(Boolean))return;const b=AT.fly||dn?7:4,w=Math.ceil(W/b),h=Math.ceil(H/b),key=[w,h,b,cam.lon,cam.lat,cam.gz,cam.pitch,q,cx,cy,cutX,...L.map(F=>F?.id)].join()
  if(key!==fK){fK=key;if(!fc){fc=document.createElement('canvas');fx2=fc.getContext('2d')}if(fc.width!==w||fc.height!==h){fc.width=w;fc.height=h}const im=fx2.createImageData(w,h),D=im.data,Q=L.map(F=>F&&fLut(F.k)),two=L.length>1&&cutX!=null
   for(let j=0,o=0;j<h;j++)for(let i=0;i<w;i++,o+=4){const X=(i+.5)*b,n=two&&X>cutX?1:0,F=L[n];if(!F||!ray(X,(j+.5)*b))continue;const v=F.at(qb[0],qb[1]);if(v!==v)continue;const t=Q[n];let c=(v-t.lo)*t.m;c=(c<0?0:c>t.n-1?t.n-1:c|0)*3;D[o]=t.L[c];D[o+1]=t.L[c+1];D[o+2]=t.L[c+2];D[o+3]=255}
   fx2.putImageData(im,0,0)}
  g.save();if(q<.5&&cam.gz<4.6){g.beginPath();g.arc(dx0,dy0,R-.5,0,7);g.clip()}g.globalAlpha=clamp(.95-(cam.gz-7)*.1,.5,.95);if(L[0]?.land&&LD){g.beginPath();for(const f of LD)if(f.c!=='AQ')for(const o of f.P)if(inView(o))ringTo(o,g);g.clip()}g.imageSmoothingEnabled=true;g.drawImage(fc,0,0,w*b,h*b);g.restore()
  // coasts and borders stay readable above the colours
  if(LD&&cam.gz<7.5){g.beginPath();for(const f of LD)for(const o of f.P)if(inView(o))ringTo(o,g);g.globalAlpha=.55;g.strokeStyle=col.soft;g.lineWidth=.9;g.stroke();g.globalAlpha=1}
 }
 // Night: soft steps from sunset to full darkness, inside the globe.
 const shade=()=>{g.save();g.beginPath();g.arc(dx0,dy0,R,0,7);g.clip();g.fillStyle=document.documentElement.dataset.theme==='dark'?'#000':col.ink;g.globalAlpha=.03*(1-q*2);for(const f of nightF(hour).features){g.beginPath();f.geometry.coordinates[0].forEach(([x,y],i)=>{const c=Math.cos(y*RAD),p=ball(c*Math.sin(x*RAD),Math.sin(y*RAD),c*Math.cos(x*RAD));let X=p[0],Y=p[1];if(!p[2]){const ex=X-dx0,ey=Y-dy0,l=Math.hypot(ex,ey)||1;X=dx0+ex/l*R*1.01;Y=dy0+ey/l*R*1.01}i?g.lineTo(X,Y):g.moveTo(X,Y)});g.fill()}g.restore()}
 // ---------- drawing ----------
 // A slow computer draws less while the camera moves: no borders, names or lines until it stops.
 let ft=[],fl=0,slow=0
 function draw(){
  {const n=performance.now();if(AT.fly&&n-fl<400){ft.push(n-fl);if(ft.length>9){ft.sort((a,b)=>a-b);if(ft[5]>38)slow=Math.min(2,slow+1);ft=[]}}fl=n}
  const quick=slow&&AT.fly
  raf=0;if(EN!==api&&seen||!cv.isConnected)return;const b=cv.getBoundingClientRect(),d=Math.min(slow?1:2,devicePixelRatio||1);if(b.width!==W||b.height!==H||d!==dpr){W=b.width;H=b.height;dpr=d;cv.width=W*d;cv.height=H*d}
  if(!W)return
  if(flat!==flatTo){const k=atCalm()?1:.075;flat+=Math.sign(flatTo-flat)*Math.min(k,Math.abs(flatTo-flat));ask()}
  frame();look=lookOf(cam.gz);const poly=GEO?Math.max(look.t,flat>.5&&cam.gz>2?1:0):0,near=ASET.plain||ASET.low&&LAYS[AT.lay]?.k!=='base'||GM?.dead?0:clamp((cam.gz-4.9)/.7,0,1)
  g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H)
  if(near&&!GM)GM=groundMap(ask)
  const show=near<1||GT.a<1?1:0
  if(show>0){
   g.globalAlpha=show
   // water
   g.fillStyle=poly?mix(col.sea,col.water,poly):col.sea
   if(q<1&&cam.gz<4.6){g.globalAlpha=show*(1-q);g.beginPath();g.arc(dx0,dy0,R,0,7);g.fill();if(q>0){g.globalAlpha=show*q;g.fillRect(0,0,W,H)}g.globalAlpha=show}else g.fillRect(0,0,W,H)
   // coordinate lines
   const gr=quick?0:1-clamp((cam.gz-3)/2,0,1);if(gr>0){g.globalAlpha=show*gr;g.strokeStyle=col.grid;g.lineWidth=1;g.beginPath()
    const line=f=>{let on=false,lx=0;for(let t=0;t<=48;t++){const [x,y]=f(t/48),p=put(x,y);if(p[2]&&(!on||q<.5||Math.abs(p[0]-lx)<W*.6)){on?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]);on=true}else{on=p[2];if(on)g.moveTo(p[0],p[1])}lx=p[0]}}
    for(let x=-180;x<180;x+=30)line(t=>[x,-80+t*160]);for(let y=-60;y<=60;y+=30)line(t=>[cam.lon-179.9+t*359.8,y]);g.stroke()}
   if(poly>0){g.globalAlpha=show*poly;g.beginPath();for(const f of lands())for(const o of f.P)if(inView(o))ringTo(o,g);g.fillStyle=col.ground;g.fill();if(!quick){g.strokeStyle=col.bord;g.lineWidth=cam.gz>4?1.1:.8;g.stroke()}}
   if(hour!=null&&q<.5&&cam.gz<4.6&&!FS.length&&!quick)shade()
   g.globalAlpha=show*(1-q);if(q<1&&cam.gz<4.6){g.strokeStyle=col.rim;g.lineWidth=1;g.beginPath();g.arc(dx0,dy0,R-.5,0,7);g.stroke()}
   g.globalAlpha=1
  }
  // the ground of a country, a city or a street
  GT={a:0,names:[]};if(near>0&&GM){const f=atPads();g.globalAlpha=near;GT=GM.draw(g,cam,{cx,cy,dpr,x0:Math.max(0,f.fl-20),x1:Math.min(W,W-f.fr+20),y0:Math.max(0,f.top-20),y1:H-f.bottom+20});g.globalAlpha=1}
  const tiles=near*Math.min(1,GT.a*1.2);if(FS.length)surf()
  // gradients of a city: multiplied, so that streets and names stay readable through them
  if(PIC){const [a,,c]=PIC.q,p=plain(...a),b=plain(...c);g.save();const f=atPads();g.beginPath();g.rect(f.fl,f.top,W-f.fl-f.fr,H-f.top-f.bottom);g.clip();g.globalCompositeOperation=document.documentElement.dataset.theme==='dark'?'screen':'multiply';g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(PIC.cv,p[0],p[1],b[0]-p[0],b[1]-p[1]);g.restore()}
  if(town.length&&cam.gz>8&&cam.gz<14.2){const k=clamp((cam.gz-8.4)/.8,0,1)*clamp((14.2-cam.gz)/1.4,0,1),ring=r=>r.forEach(([x,y],i)=>{const p=plain(x,y);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])});g.beginPath();for(const P of town)P.forEach(ring);g.lineJoin='round'
   g.strokeStyle=col.ink;g.globalAlpha=k*.09;g.lineWidth=9;g.stroke();g.globalAlpha=k*.62;g.lineWidth=1.5;g.stroke();g.beginPath();g.rect(-9,-9,W+18,H+18);for(const P of town)ring(P[0]);g.globalAlpha=k*.34;g.fillStyle=col.ground;g.fill('evenodd');g.globalAlpha=1}
  // areas under the pointer and chosen ones
  if(aim.length&&LD){g.beginPath();for(const o of aim)ringTo(o,g);g.fillStyle=col.ink;g.globalAlpha=.09;g.fill();if(aim.line){g.globalAlpha=.7;g.strokeStyle=col.ink;g.lineWidth=1.4;g.stroke()}g.globalAlpha=1}
  for(const f of A){g.beginPath();for(const r of f.geometry.coordinates)r.forEach(([x,y],i)=>{const p=put(x,y);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])});g.globalAlpha=.07;g.fillStyle=col.ink;g.fill();g.globalAlpha=1;g.strokeStyle=col.ink;g.lineWidth=1.6;g.stroke()}
  // cells of a grid
  let lc='';for(const f of C){const r=f.geometry.coordinates[0],mid=put((r[0][0]+r[2][0])/2,(r[0][1]+r[2][1])/2);if(!mid[2]||mid[0]<-80||mid[0]>W+80||mid[1]<-80||mid[1]>H+80){f.xy=null;continue}
   f.xy=[mid[0],mid[1]];const a=put(r[0][0],r[0][1]),e=put(r[1][0],r[1][1]),c=put(r[2][0],r[2][1]),h=put(r[3][0],r[3][1]);f.sz=Math.max(4,Math.abs(c[0]-a[0])/2);if(q>.9&&Math.abs(c[0]-a[0])>W)continue;if(f.properties.c!==lc)g.fillStyle=lc=f.properties.c;g.globalAlpha=f.properties.o*(f.properties.zf?1-(1-f.properties.zf)*clamp((cam.gz-3.9)/.9,0,1):1);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(e[0],e[1]);g.lineTo(c[0],c[1]);g.lineTo(h[0],h[1]);g.fill()}
  g.globalAlpha=1
  const used=[],free=(x,y,w,h)=>{const b=[x,y,x+w,y+h];if(used.some(u=>b[0]<u[2]&&b[2]>u[0]&&b[1]<u[3]&&b[3]>u[1]))return false;used.push(b);return true}
  // marks and their names
  const N=[];for(const f of F){const Q=f.properties,p=put(...f.geometry.coordinates);f.xy=null;if(!p[2]||p[0]<-40||p[0]>W+40||p[1]<-40||p[1]>H+40)continue;f.xy=[p[0],p[1]];const w=Q.z*24,[sh,c]=Q.i.split('|');mark(sh,p[0],p[1],w,css2(c),Q.r,Q.o);used.push([p[0]-w/2,p[1]-w/2,p[0]+w/2,p[1]+w/2]);if(Q.t)N.push([Q,p,w]);if(Q.v){g.textBaseline='middle';g.lineJoin='round';g.globalAlpha=1;for(const [t,f,y] of [[Q.m,'500 12px Host, sans-serif',p[1]-13],[Q.v,'600 17px Host, sans-serif',p[1]-29]])if(t){g.font=f;const tw=g.measureText(t).width;g.strokeStyle=col.ground;g.lineWidth=3.4;g.strokeText(t,p[0]-tw/2,y);g.fillStyle=col.ink;g.fillText(t,p[0]-tw/2,y)}}}
  const fx=atPads(),kc=[W,H,fx.fr,AT.lvl,AT.lay,AT.fill].join();if(kc!==credK){credK=kc;const r=$('.atA')?.getBoundingClientRect(),b=box.getBoundingClientRect();cred=r?.width?[r.left-b.left-4,r.top-b.top-3,r.right-b.left+4,r.bottom-b.top+3]:null}if(cred)used.push(cred)
  if(AT.lay==='way')for(const [x,y,w] of AIR.nb||[])used.push([x-2,y-9,x+w+2,y+9])
  g.font='500 14px Host, sans-serif';g.textBaseline='middle';g.lineJoin='round'
  for(const [Q,p,w] of N.sort((a,b)=>b[0].k-a[0].k)){const tw=g.measureText(Q.t).width;for(const [x,y] of [[p[0]+w/2+7,p[1]],[p[0]-w/2-7-tw,p[1]],[p[0]-tw/2,p[1]-w/2-12],[p[0]-tw/2,p[1]+w/2+13]])if(free(x-2,y-9,tw+4,18)){say(Q.t,x,y,col.ink,3.4);break}}
  // names of countries, then of cities, as long as the street map does not write them itself
  const nm=FS.some(s=>!s.ras)?0:look.u*(1-tiles)*(ASET.plain?0:1);if(nm>0&&LD&&!ov&&!quick){g.globalAlpha=nm
   if(cam.gz<6.4&&LAYS[AT.lay]?.k!=='cov'){g.font='400 13px Host, sans-serif';for(const f of LD){const w=(f.P.reduce((a,o)=>Math.max(a,o.b[2]-o.b[0]),0))*Math.cos(f.at[1]*RAD)/360*R*6.2832;if(w<44)continue;const p=put(...f.at);if(!p[2]||p[0]<0||p[0]>W||p[1]<0||p[1]>H)continue;const t=landName(f.c,f.n),tw=g.measureText(t).width;if(tw<w*1.05&&free(p[0]-tw/2-4,p[1]-10,tw+8,20))say(t,p[0]-tw/2,p[1],col.soft,3)}}
   if(cam.gz>4.7){g.globalAlpha=nm*clamp((cam.gz-4.7)/.5,0,1);g.font='400 13px Host, sans-serif';let n=0;const w=W/S*200,h=H/S*200;for(const c of cities){if(n>26)break;if(Math.abs(c[2]-cam.lat)>h||Math.abs(c[3]-cam.lon)>w)continue;const p=put(c[3],c[2]);if(!p[2]||p[0]<8||p[0]>W-8||p[1]<8||p[1]>H-8)continue;const t=cityLabel(c),tw=g.measureText(t).width;if(!free(p[0]-4,p[1]-9,tw+14,18))continue;n++;g.fillStyle=col.soft;g.fillRect(p[0]-2,p[1]-2,4,4);say(t,p[0]+7,p[1],col.soft,3)}}
   g.globalAlpha=1}
  if(tiles>.3&&!quick&&!ASET.plain&&(cam.gz>8.8||!FS.some(s=>!s.ras))){g.globalAlpha=clamp((tiles-.3)/.4,0,1);const z=GT.z,max=z<7?3:z<9?6:z<11?9:99,R_={city:0,town:1,island:2,suburb:3,village:4,quarter:5,neighbourhood:6,hamlet:7},ok=z<8?['city']:z<10?['city','town']:z<12?['city','town','suburb','village']:z<13?['city','town','suburb','village','quarter']:['suburb','quarter','neighbourhood','village','island','hamlet','town'];let n=0
   for(const [t,c,rk,lo,la] of GT.names.filter(x=>ok.includes(x[1])&&(x[1]!=='city'||x[2]<=max+4)).sort((a,b)=>R_[a[1]]-R_[b[1]]||a[2]-b[2])){if(n>34)break;const p=put(lo,la);if(p[1]<84||p[1]>H-146)continue;const big=c==='city'?z<8?14:17:c==='town'?14:13;g.font=`${c==='city'?600:500} ${big}px Host, sans-serif`;const tw=g.measureText(t).width;if(p[0]-tw/2<fx.fl+4||p[0]+tw/2>W-fx.fr-4||!free(p[0]-tw/2-6,p[1]-big*.7,tw+12,big*1.4))continue;n++;say(t,p[0]-tw/2,p[1],c==='city'?col.ink:col.soft,3.6)}
   g.globalAlpha=1}
  leaf();airDraw();atLead()
 }
 let look={t:0,u:0},credK='',cred=null // the line of credits keeps its place free of names
 const css2=c=>col[c]||css('--'+c)||c
 const say=(t,x,y,c,w)=>{g.strokeStyle=look.t>.5?col.ground:col.sea;g.lineWidth=w;g.strokeText(t,x,y);g.fillStyle=c;g.fillText(t,x,y)}
 function mark(sh,x,y,w,c,r,o){
  g.globalAlpha=o??1;const h=w/2
  const disc=(r,f)=>{g.beginPath();g.arc(x,y,Math.max(.5,r),0,7);f?g.fill():g.stroke()}
  if(sh==='sq'){g.fillStyle=col.sea;disc(h,1);g.fillStyle=c;disc(h-1.2,1)}
  else if(sh==='dot'){g.fillStyle=c;disc(h,1)}
  else if(sh==='ring'||sh==='dash'){g.strokeStyle=c;g.lineWidth=2;if(sh==='dash')g.setLineDash([3,2.5]);disc(h-1);g.setLineDash([])}
  else if(sh==='pick'){g.strokeStyle=c;g.lineWidth=1.8;corners(g,x,y,h-1)}
  else if(sh==='arr'){const k=w/48;g.save();g.translate(x,y);g.rotate((r||0)*RAD);g.scale(k,k);g.translate(-24,-24);g.fillStyle=c;g.beginPath();g.moveTo(24,1);g.lineTo(33,17);g.lineTo(26.6,17);g.lineTo(26.6,46);g.lineTo(21.4,46);g.lineTo(21.4,17);g.lineTo(15,17);g.closePath();g.fill();g.restore()}
  g.globalAlpha=1
 }
 const ask=()=>{if(!raf)raf=requestAnimationFrame(draw)}
 // ---------- pictures made elsewhere, driven by the same camera ----------
 function leaf(){
  if(ov&&!L2){L2=L.map(lf,{zoomControl:false,attributionControl:false,zoomSnap:0,fadeAnimation:!atCalm(),dragging:false,scrollWheelZoom:false,doubleClickZoom:false,boxZoom:false,keyboard:false,touchZoom:false,inertia:false,worldCopyJump:false}).setView([cam.lat,cam.lon],3);rast();rast2();rest()}
  if(!L2)return
  lf.style.visibility=ov?'visible':'hidden';if(ov)lsync()
 }
 const lview=()=>{const z=zOf(cam.gz,cam.lat)+1,p=L2.project([cam.lat,cam.lon],z);return [L2.unproject(p.add([W/2-cx,H/2-cy]),z),z]}
 let mv=false;const lsync=()=>{const [c,z]=lview();if(!mv){mv=true;L2._moveStart(true,false)}L2._move(c,z,{flyTo:true})}
 const rest=()=>{clearTimeout(tT);tT=setTimeout(()=>{if(EN!==api)return;if(L2){L2.invalidateSize({animate:false,pan:false});const [c,z]=lview();L2._move(c,z);mv=false;L2._moveEnd(true)}atMoved()},130)}
 const rast=()=>{if(api.over){api.over.remove();api.over=null}if(ov&&L2)api.over=(/\.mvt/.test(ov[0])?recordTiles(ov[0],ov[1],0,ov[3]):L.tileLayer(ov[0],{maxNativeZoom:ov[1],maxZoom:19,opacity:ov[2]})).addTo(L2)}
 let ov2=null,ovK='',ovK2='';const rast2=()=>{if(api.over2){api.over2.remove();api.over2=null}if(ov2&&L2)api.over2=recordTiles(ov2[0],ov2[1],1).addTo(L2)}
 const moved=()=>{ask();if(EN===api)atMove();rest()}
 // ---------- hand and keys ----------
 let dn=null,far=0,vx=0,vy=0
 const by=(dx,dy)=>{if(q>.5){cam.lon-=dx/S*360;const m=m0+dy*6.2832/Sy;cam.lat=clamp((2*Math.atan(Math.exp(m))-Math.PI/2)/RAD,-80,82);frame()}else{const k=57.3/R;cam.lon-=dx*k/Math.max(.35,Math.cos(cam.lat*RAD));cam.lat=clamp(cam.lat+dy*k/Math.max(.5,cp),-75,80);frame()}cam.lon=((cam.lon+540)%360+360)%360-180;moved()}
 const glide=()=>{if(dn||Math.hypot(vx,vy)<.25||CAM.p)return;by(vx,vy);vx*=.93;vy*=.93;requestAnimationFrame(glide)}
 const spot=e=>{const b=box.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]}
 const hit=(x,y)=>{const a=airHit(x,y);if(a)return a;let b=null,m=15;for(const f of F){if(!f.xy||!f.properties.id&&!f.properties.q&&!f.properties.h)continue;const d=Math.hypot(f.xy[0]-x,f.xy[1]-y);if(d<Math.max(m===15?f.properties.z*12+5:0,m===15?9:m)&&d<m){m=d;b=f.properties}}if(b)return {id:b.id,q:b.q,h:b.h};for(const f of C)if(f.xy&&Math.abs(f.xy[0]-x)<f.sz&&Math.abs(f.xy[1]-y)<f.sz&&f.properties.h)return {q:f.properties.q,h:f.properties.h};return null}
 cv.style.touchAction='none';cv.style.cursor='grab'
 cv.onpointerdown=e=>{if(e.button)return;camStop();const [x,y]=spot(e);dn={x,y,t:performance.now()};far=0;vx=vy=0;cv.setPointerCapture(e.pointerId);cv.style.cursor='grabbing'}
 let hv=0;cv.onpointermove=e=>{const [x,y]=spot(e);if(dn){const dx=x-dn.x,dy=y-dn.y;far+=Math.abs(dx)+Math.abs(dy);if(far>4){if(far-Math.abs(dx)-Math.abs(dy)<=4){atDid('move');atTip();atAimOff()}by(dx,dy);vx=dx;vy=dy}dn.x=x;dn.y=y;dn.t=performance.now();return}
  if(hv)return;hv=requestAnimationFrame(()=>{hv=0;if(EN!==api)return;const h=hit(x,y);cv.style.cursor=AT.area?.pick?'crosshair':h&&(h.id||h.q!=null)?'pointer':'grab';if(h)atAimOff();const ll=back(x,y);atTip(h||{h:atOn(ll,x)},{x,y})})}
 cv.onpointerup=e=>{if(!dn)return;const slow=performance.now()-dn.t>60;dn=null;cv.style.cursor='grab';if(far<=4){const [x,y]=spot(e),h=AT.area?.pick?null:hit(x,y),ll=back(x,y);if(ll||h)atPick(h&&(h.id||h.q!=null)?h:null,ll?{lng:ll.lon,lat:ll.lat}:null);return}if(!slow&&!atCalm())glide()}
 cv.onpointercancel=()=>{dn=null};cv.onpointerleave=()=>{if(!dn){atTip();atAimOff()}}
 cv.onkeydown=e=>{const d={ArrowLeft:[80,0],ArrowRight:[-80,0],ArrowUp:[0,80],ArrowDown:[0,-80]}[e.key];if(d){e.preventDefault();camStop();by(...d)}}
 const api={lite:true,over:null,
  get flat(){return Math.max(flat,q)*(1-sp)},
  view:()=>({...cam}),jump(c){Object.assign(cam,{lon:c.lon,lat:c.lat,gz:c.gz,pitch:c.pitch||0});frame();ask();atMove()},rest,
  xy(lon,lat){const p=put(lon,lat);return p[2]?[p[0],p[1]]:null},at:back,
  lift(lon,lat,u){const p=put(lon,lat,u);return p[2]||u&&Math.hypot(p[0]-dx0,p[1]-dy0)>R*(1-q)?p:q<.5&&!u?null:p[2]?p:null},
  bounds(){return camBounds(cam)},
  pads(f,first){frame();if(first){ask();return}moved()},
  go:camGo,mode(){flatTo=AT.v==='2d'?1:0;const v=api.view();if(AT.v==='2d'){if(AT.lvl===0)camGo({world:1,lon:10,lat:24});else camGo({...v,pitch:0})}else camGo(AT.lvl===0||v.gz<fitGZ()+.3?{lon:v.lon,lat:clamp(v.lat,-40,45),gz:fitGZ()}:{...v,pitch:tiltOf(AT.lvl)});moved()},
  paint(){paint();airPaint();ask()},data(k,f){if(k==='marks')F=f.features;if(k==='cells')C=f.features;if(k==='area')A=f.features;if(k==='city')town=f.features[0]?.geometry.coordinates||[];if(k==='aim'){lands();const cs=new Set(f.features.map(x=>x.geometry.coordinates));aim=f.features.length?GEO.flatMap((c,i)=>cs.has(c.P)?LD.find(l=>l.c===c.c&&l.n===c.n).P:[]).concat((GEO.parts||[]).filter(c=>cs.has(c.P)).flatMap(c=>c.R??=c.P.map(p=>outline(p[0])))):[];aim.line=!!f.features[0]?.properties.l}ask()},
  night(h){hour=h;ask()},field(S){FS=S;ask()},pic(p){PIC=p;ask()},names:()=>GT.names,cut(x){cutX=x;ask()},dim(v){pale=v?0:1;ask()},images(){},aim:()=>ask(),raster2(u,max){const k=u?u+document.documentElement.dataset.theme:'';if(k===ovK2)return;ovK2=k;ov2=u?[u,max]:null;if(L2)rast2()},raster(u,max,op,fl){const k=u&&/\.mvt/.test(u)?[u,!!fl,document.documentElement.dataset.theme].join():'';if(k&&k===ovK&&api.over)return;ovK=k;ov=u?[u,max,op,fl]:null;if(L2)rast();ask();rest()},
  size(){ask()},kill(){ro.disconnect();cancelAnimationFrame(raf);clearTimeout(tT);L2?.remove();GM?.kill()}}
 const ro=new ResizeObserver(()=>{if(EN===api){frame();ask();atSize();atPlace()}});ro.observe(box)
 paint();frame();loadGeo().then(()=>{lands();ask()});document.fonts?.ready.then(ask);ask();setTimeout(()=>{seen=1},50)
 return api
}
