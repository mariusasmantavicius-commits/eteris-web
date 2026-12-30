// ETERIS · what stands above the ground in the Atlas: columns at stations, station posts, and the birds a radar saw.
// One canvas over the map. The engine says where a point on the Earth, and a point above it, falls on the screen.
// A column stands exactly on its station. Birds are drawn over the radar that counted them, at the mean height it measured,
// flying the way it measured. They keep passing over the same place: nothing here connects two radars or shows a route.
const AIR={cv:null,g:null,it:new Map(),raf:0,last:0,W:0,H:0,dpr:1,hot:null,c:{}}
const airH=[0,16,30,48,70,96] // column heights in pixels, one for each step of the scale
// One drawn bird stands for up to 100 animals per kilometre and hour, 24 birds for 2400 and more. From the whole world: up to 400, and 6.
const rBird=()=>AT.lvl<1?400:100,rMax=()=>AT.lvl<1?6:24,birdsOf=n=>n<5?0:clamp(Math.ceil(n/rBird()),1,rMax())
const HUP=.05 // pixels for one metre of flight height
function airInit(){AIR.cv=$('#atAir');AIR.g=AIR.cv.getContext('2d');AIR.it.clear();AIR.W=0;airPaint()}
function airPaint(){ // colours of the present theme, with a lighter and a darker side for things that stand
 const mix=(a,b,k)=>{const h=x=>{x=x.replace('#','');if(x.length===3)x=[...x].map(y=>y+y).join('');return [0,2,4].map(i=>parseInt(x.slice(i,i+2),16))},A=h(a),B=h(b);return `rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*k)).join()})`}
 const C={ink:css('--ink'),paper:css('--paper'),sea:css('--sea'),soft:css('--soft'),...(document.documentElement.dataset.theme==='dark'?{shade:'#000',sh:.42}:{shade:css('--ink'),sh:.16})};for(const k of ['life','waves','air','ink'])C[k+'S']=[css('--'+k),mix(css('--'+k),'#ffffff',.3),mix(css('--'+k),'#000000',.2)];AIR.c=C
}
// The list comes from atDraw. Things keep their identity, so a column grows or sinks to its new height.
function airSet(list){
 const seen=new Set();for(const n of list){seen.add(n.key);const o=AIR.it.get(n.key);if(o){const {k,y,to,z,s}=o;Object.assign(o,n,{k,y,to,z,s,gone:0})}else AIR.it.set(n.key,{...n,y:0,k:0,to:n.to1,z:n.z1,s:hashN(n.key),gone:0})}
 for(const [k,o] of AIR.it)if(!seen.has(k)){o.gone=1;o.h=0;o.n=0}
 airAsk()
}
const hashN=t=>{let h=7;for(const c of String(t))h=(h*31+c.charCodeAt(0))%99991;return h}
const rnd=(s,i)=>{const x=Math.sin(s*12.9898+i*78.233)*43758.5453;return x-Math.floor(x)}
function airAsk(){if(!AIR.raf&&AIR.cv)AIR.raf=requestAnimationFrame(airDraw)}
function airSize(){const b=AIR.cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);if(b.width!==AIR.W||b.height!==AIR.H||d!==AIR.dpr){AIR.W=b.width;AIR.H=b.height;AIR.dpr=d;AIR.cv.width=b.width*d;AIR.cv.height=b.height*d}}
function airDraw(){
 if(AIR.raf){cancelAnimationFrame(AIR.raf);AIR.raf=0}
 if(!EN||!AIR.cv?.isConnected)return
 airSize();const g=AIR.g,now=performance.now(),dt=Math.min(.1,(now-AIR.last)/1000);AIR.last=now;g.setTransform(AIR.dpr,0,0,AIR.dpr,0,0);g.clearRect(0,0,AIR.W,AIR.H)
 if(AT.v==='data')return
 const still=atCalm(),ease=still?1:1-Math.exp(-dt*7),R=512*2**(AT.fly||CAM.p?EN.view().gz:AT.gz||EN.view().gz)/(2*Math.PI),fake=EN.flat*.8,L=[];let busy=false;offK=EN.flat;offC=Math.cos(EN.view().lat*RAD)
 // On the globe an object leans outwards. On a flat map it is lifted straight up the screen.
 const P=(lon,lat,u)=>{const p=EN.lift(lon,lat,u);if(p&&fake)p[1]-=u*fake;return p}
 for(const [key,o] of AIR.it){
  const h=o.h||0,n=o.n||0;o.y+=(h-o.y)*ease;o.k+=(n-o.k)*ease
  if(o.t==='birds'){const d=((o.to1-o.to+540)%360)-180;o.to+=d*ease;o.z+=(o.z1-o.z)*ease}
  if(Math.abs(h-o.y)>.4||Math.abs(n-o.k)>.03)busy=true;else{o.y=h;o.k=n}
  if(o.gone&&o.y<.6&&o.k<.05){AIR.it.delete(key);continue}
  const b=P(o.lon,o.lat,0);o.at=null;if(!b||b[0]<-60||b[0]>AIR.W+60||b[1]<-60||b[1]>AIR.H+160)continue
  o.b=b;L.push(o)
 }
 L.sort((a,b)=>a.b[1]-b.b[1])
 for(const o of L){if(o.t==='bar')airBar(g,o,P,R);else if(o.t==='post')airPost(g,o,P);else if(o.t==='birds'&&airBirds(g,o,P,R,still?0:now/1000))busy=true}
 if(AIM.at&&AIM.key[0]!=='c'){const b=P(AIM.at[0],AIM.at[1],0);if(b&&b[2]){const r=15+(still?0:Math.sin(now/260)*1.6);g.strokeStyle=AIR.c.ink;g.lineWidth=1.6;corners(g,b[0],b[1],r);busy=busy||!still}}
 if(busy&&!document.hidden)airAsk()
}
const corners=(g,x,y,r)=>{const a=r*.6;g.beginPath();for(const [u,v] of [[-1,-1],[1,-1],[-1,1],[1,1]]){g.moveTo(x+u*r-u*a,y+v*r);g.lineTo(x+u*r,y+v*r);g.lineTo(x+u*r,y+v*r-v*a)}g.stroke()}
const quad=(g,c,a,b,d,e)=>{g.fillStyle=c;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(d[0],d[1]);g.lineTo(e[0],e[1]);g.closePath();g.fill()}
// Offsets on the ground, in pixels to the east and to the north. A flat map stretches towards the poles, so there a pixel is a smaller step.
let offK=0,offC=1
const off=(o,e,n,R)=>{const c=Math.max(.15,Math.cos(o.lat*RAD)),r=R*(1+(offC/c-1)*offK);return [o.lon+e/(r*c)/RAD,clamp(o.lat+n/r/RAD,-89,89)]}
function airBar(g,o,P,R){
 if(!o.b[2]||o.y<1)return;const w=(o.w||10)/2,c=AIR.c[o.c+'S']||AIR.c.lifeS,Q=[[-w,-w],[w,-w],[w,w],[-w,w]].map(([e,n])=>off(o,e,n,R)),lo=Q.map(q=>P(q[0],q[1],0)),hi=Q.map(q=>P(q[0],q[1],o.y));if(lo.some(p=>!p)||hi.some(p=>!p))return
 g.globalAlpha=o.o??1
 // A side is seen when its corners run clockwise on the screen.
 for(const [i,j,s] of [[0,1,0],[1,2,2],[2,3,2],[3,0,2]]){const a=lo[i],b=lo[j],d=hi[j],e=hi[i],k=(b[0]-a[0])*(e[1]-a[1])-(b[1]-a[1])*(e[0]-a[0]);if(k<0)quad(g,c[s],a,b,d,e)}
 quad(g,c[1],...hi);g.globalAlpha=1
 const m=n=>[(n[0][0]+n[2][0])/2,(n[0][1]+n[2][1])/2];o.at=[m(lo),m(hi),w+6]
}
function airPost(g,o,P){ // a station: a thin post with a small sign
 if(!o.b[2]||o.y<2)return;const t=P(o.lon,o.lat,o.y),c=AIR.c[o.c+'S'][0],w=(o.w||10)*Math.min(1,o.y/o.h||1);if(!t)return
 g.strokeStyle=AIR.c.ink;g.lineWidth=1.4;g.globalAlpha=.75;g.beginPath();g.moveTo(o.b[0],o.b[1]);g.lineTo(t[0],t[1]);g.stroke();g.globalAlpha=1
 g.fillStyle=o.hollow?AIR.c.sea:c;g.fillRect(t[0]-w/2,t[1]-w/2,w,w);g.strokeStyle=o.hollow?c:AIR.c.sea;g.lineWidth=o.hollow?2:1.2;g.strokeRect(t[0]-w/2,t[1]-w/2,w,w);o.at=[o.b,t,w/2+7]
}
function airBirds(g,o,P,R,t){
 if(!o.b[2]||o.k<.05)return false
 const far=clamp((Math.log2(R*2*Math.PI/512)-fitGZ()+.2)/1.5,.42,1)*clamp(AIR.H/836,.74,1.12),C=AIR.c.lifeS,top=Math.max(18,o.z*HUP)*(.45+.55*far),n=Math.ceil(o.k),spread=(11+Math.sqrt(n)*9)*far,run=(58+spread*.6)*far,h=o.to*RAD,se=Math.sin(h),cn=Math.cos(h),mid=P(o.lon,o.lat,top);if(!mid)return false
 // stem from the radar to the height at which the animals flew
 g.strokeStyle=C[0];g.lineWidth=1.2;g.globalAlpha=.55;g.beginPath();g.moveTo(o.b[0],o.b[1]);g.lineTo(mid[0],mid[1]);g.stroke()
 const S=[];for(let i=0;i<n;i++){
  const fade=clamp(o.k-i,0,1),a=rnd(o.s,i)*6.283,r=Math.sqrt(rnd(o.s,i+50))*spread,q=t?(t*(.13+.05*rnd(o.s,i+90))+rnd(o.s,i+130))%1:.5,along=(q-.5)*run,al=fade*(t?Math.min(1,Math.sin(q*Math.PI)*2.2):1),e=Math.sin(a)*r+se*along,no=Math.cos(a)*r*.8+cn*along,u=top+(rnd(o.s,i+170)-.5)*22*far
  S.push({e,no,u,al,i,dir:h+(rnd(o.s,i+210)-.5)*.3})}
 const len=15*(.5+.5*far),wing=12.5*(.5+.5*far)
 for(const b of S){ // shadows first
  const [x,y]=off(o,b.e,b.no,R),p=P(x,y,0);if(!p||!p[2])continue;g.globalAlpha=b.al*AIR.c.sh;g.fillStyle=AIR.c.shade;g.beginPath();g.ellipse(p[0],p[1],len*.42,len*.2,0,0,7);g.fill()}
 S.sort((a,b)=>b.no-a.no)
 for(const b of S){
  const f=t?Math.sin(t*(9+3*rnd(o.s,b.i+250))+b.i*1.7):.35,s=Math.sin(b.dir),c=Math.cos(b.dir),at=(along,side,up)=>{const [x,y]=off(o,b.e+s*along+c*side,b.no+c*along-s*side,R);return P(x,y,b.u+up)}
  const nose=at(len*.52,0,0),tail=at(-len*.5,0,0),l=at(-len*.16,-wing,f*7*far),r=at(-len*.16,wing,f*7*far),fr=at(len*.2,0,0),bk=at(-len*.2,0,0);if(!nose||!tail||!l||!r||!fr||!bk)continue
  g.globalAlpha=b.al;const tri=(q,a,z,w)=>{g.fillStyle=q;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(w[0],w[1]);g.lineTo(z[0],z[1]);g.closePath();g.fill()}
  tri(C[1],fr,bk,l);tri(C[0],fr,bk,r)
  g.strokeStyle=C[2];g.lineWidth=2.1*(.5+.5*far);g.lineCap='round';g.beginPath();g.moveTo(nose[0],nose[1]);g.lineTo(tail[0],tail[1]);g.stroke()
 }
 g.globalAlpha=1;g.lineCap='butt';o.at=[o.b,mid,Math.max(15,spread*.7)];return t>0
}
// What stands under the pointer.
function airHit(x,y){
 let b=null,m=1e9;for(const o of AIR.it.values()){if(!o.at||o.gone)continue;const [[x1,y1],[x2,y2],r]=o.at,dx=x2-x1,dy=y2-y1,k=clamp(((x-x1)*dx+(y-y1)*dy)/(dx*dx+dy*dy||1),0,1),d=Math.hypot(x-x1-dx*k,y-y1-dy*k);if(d<r&&d<m){m=d;b=o}}
 return b?{id:b.id||'',q:b.q,h:b.tip}:null
}
