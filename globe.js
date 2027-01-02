// ETERIS · the small globe. A light canvas drawing used on Home, for the second place in a comparison and next to the data.
// The Atlas itself uses MapLibre. Both read the same land from atlas-data.js, so the world looks the same everywhere.
const RAD=Math.PI/180
// Land on a grid of 1.5 degrees as [longitude, latitude, how many cells this row has], for finding the closest land and for shares of land.
const pixLand=(()=>{let P=null;return ()=>{
 if(P)return P
 P=[];PIXROWS.forEach((row,j)=>{const la=-90+(j+.5)*PIXSTEP,n=Math.max(3,Math.round(360*Math.cos(la*RAD)/PIXSTEP));let i=0;row.split(',').forEach((h,q)=>{const k=parseInt(h,16);if(q%2)for(let t=0;t<k;t++)P.push([-180+(i+t+.5)*360/n,la,n]);i+=k})})
 return P
}})()
// Outlines of the land as unit vectors, for drawing.
let landR=null
const landRings=()=>landR??=landET.map(p=>{const r=p[0],v=new Float32Array(r.length*3);r.forEach(([x,y],i)=>{const c=Math.cos(y*RAD);v[i*3]=c*Math.sin(x*RAD);v[i*3+1]=Math.sin(y*RAD);v[i*3+2]=c*Math.cos(x*RAD)});return v})
const sunAt=h=>{const d=new Date(h*36e5),day=(d-Date.UTC(d.getUTCFullYear(),0,0))/864e5;return {dec:-23.44*Math.cos(2*Math.PI*(day+10)/365),lon:180-(((h+.5)%24+24)%24)*15}}
const css=(n,el=document.documentElement)=>getComputedStyle(el).getPropertyValue(n).trim()
function pixGlobe(cv,o={}){
 const g=cv.getContext('2d')
 let lon=o.lon??15,lat=o.lat??28,W=0,H=0,R=0,dpr=1,vx=0,vy=0,raf=0,marks=o.marks||[],pale=1,down=null,moved=0,col={},hour=o.hour
 const paint=()=>{const r=cv.closest('[data-page],body');col={sea:css('--water',r),land:css('--ground',r),bord:css('--bord',r),grid:css('--grid',r),rim:css('--rim',r),life:css('--life',r),ink:css('--ink',r)}}
 const size=()=>{const b=cv.getBoundingClientRect();dpr=Math.min(2,devicePixelRatio||1);W=b.width;H=b.height;cv.width=W*dpr;cv.height=H*dpr;R=Math.min(W,H)/2*(o.fill??.96)}
 const turn=()=>{const a=lon*RAD,b=lat*RAD;return [Math.cos(a),Math.sin(a),Math.cos(b),Math.sin(b)]}
 const put=(m,x,y,z)=>{const X=x*m[0]-z*m[1],Z=z*m[0]+x*m[1];return [X,y*m[2]-Z*m[3],Z*m[2]+y*m[3]]}
 const vec=(x,y)=>{const c=Math.cos(y*RAD);return [c*Math.sin(x*RAD),Math.sin(y*RAD),c*Math.cos(x*RAD)]}
 function draw(){
  raf=0;if(!W)size();if(!W)return
  const m=turn(),cx=W/2,cy=H/2;g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H)
  g.fillStyle=col.sea;g.beginPath();g.arc(cx,cy,R,0,7);g.fill()
  // coordinate lines every 30 degrees
  g.strokeStyle=col.grid;g.lineWidth=1;g.beginPath()
  const line=f=>{let on=false;for(let t=0;t<=60;t++){const [x,y]=f(t/60),p=put(m,...vec(x,y));if(p[2]>0){const X=cx+p[0]*R,Y=cy-p[1]*R;on?g.lineTo(X,Y):g.moveTo(X,Y);on=true}else on=false}}
  for(let x=-180;x<180;x+=30)line(t=>[x,-84+t*168]);for(let y=-60;y<=60;y+=30)line(t=>[-180+t*360,y])
  g.stroke()
  // land as outlines of countries: points behind the globe slide to its edge
  const ring=v=>{let vis=0;const q=[];for(let i=0;i<v.length;i+=3){const X=v[i]*m[0]-v[i+2]*m[1],Z=v[i+2]*m[0]+v[i]*m[1];let x=X,y=v[i+1]*m[2]-Z*m[3];if(Z*m[2]+v[i+1]*m[3]>0)vis++;else{const l=Math.hypot(x,y)||1;x/=l;y/=l}q.push(cx+x*R,cy-y*R)}
   if(!vis)return;for(let i=0;i<q.length;i+=2)i?g.lineTo(q[i],q[i+1]):g.moveTo(q[0],q[1]);g.closePath()}
  g.globalAlpha=pale;g.beginPath();for(const v of landRings())ring(v);g.fillStyle=col.land;g.fill();g.strokeStyle=col.bord;g.lineWidth=R>150?.8:.5;g.stroke()
  // night, in soft steps
  if(hour!=null&&typeof nightF==='function'){g.save();g.beginPath();g.arc(cx,cy,R,0,7);g.clip();g.fillStyle=col.ink;g.globalAlpha=.022;for(const f of nightF(hour).features){g.beginPath();f.geometry.coordinates[0].forEach(([a,b],i)=>{const p=put(m,...vec(a,b));let x=p[0],y=p[1];if(p[2]<0){const l=Math.hypot(x,y)||1;x=x/l*1.01;y=y/l*1.01}i?g.lineTo(cx+x*R,cy-y*R):g.moveTo(cx+x*R,cy-y*R)});g.fill()}g.restore()}
  g.globalAlpha=1;g.strokeStyle=col.rim;g.lineWidth=1;g.beginPath();g.arc(cx,cy,R-.5,0,7);g.stroke()
  for(const q of marks){const p=put(m,...vec(q.lon,q.lat));q.at=p[2]>.05?[cx+p[0]*R,cy-p[1]*R]:null;if(!q.at)continue;const w=(q.w??9)*(.6+.4*p[2]);const disc=(r,f)=>{g.beginPath();g.arc(q.at[0],q.at[1],r,0,7);f?g.fill():g.stroke()};if(q.hollow){g.strokeStyle=q.c||col.life;g.lineWidth=1.5;disc(w/2)}else{g.fillStyle=col.land;disc(w/2+1.4,1);g.fillStyle=q.c||col.life;disc(w/2,1)}if(q.on){g.strokeStyle=col.ink;g.lineWidth=2;disc(w/2+5)}}
  o.ondraw?.(api)
 }
 const ask=()=>{if(!raf)raf=requestAnimationFrame(draw)}
 const still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches
 function glide(){if(down||Math.hypot(vx,vy)<.02){vx=vy=0;return}lon-=vx;lat=clamp(lat+vy,-70,75);vx*=.94;vy*=.94;ask();requestAnimationFrame(glide)}
 if(o.drag){
  cv.style.touchAction=o.scroll?'pan-y':'none';cv.style.cursor='grab'
  cv.onpointerdown=e=>{down={x:e.clientX,y:e.clientY,t:performance.now()};moved=0;vx=vy=0;cv.setPointerCapture(e.pointerId);cv.style.cursor='grabbing'}
  cv.onpointermove=e=>{if(!down){const h=hit(e);cv.style.cursor=h?'pointer':'grab';o.onhover?.(h);return}const k=57.3/R,dx=(e.clientX-down.x)*k,dy=(e.clientY-down.y)*k;moved+=Math.abs(e.clientX-down.x)+Math.abs(e.clientY-down.y);lon-=dx;lat=clamp(lat+dy,-70,75);vx=dx*.7;vy=dy*.7;down.x=e.clientX;down.y=e.clientY;down.t=performance.now();ask();o.onmove?.(api)}
  const up=e=>{if(!down)return;const quiet=performance.now()-down.t>60;down=null;cv.style.cursor='grab';if(moved<5){const h=hit(e);o.onpick?.(h,api,api.at(e.clientX-cv.getBoundingClientRect().left,e.clientY-cv.getBoundingClientRect().top));return}if(!quiet&&!still())glide()}
  cv.onpointerup=up;cv.onpointercancel=()=>{down=null}
  cv.onkeydown=e=>{const d={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,8],ArrowDown:[0,-8]}[e.key];if(!d)return;e.preventDefault();lon+=d[0];lat=clamp(lat+d[1],-70,75);ask()}
 }
 const hit=e=>{const b=cv.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;return marks.filter(q=>q.at).map(q=>({q,d:Math.hypot(q.at[0]-x,q.at[1]-y)})).filter(k=>k.d<16).sort((a,b)=>a.d-b.d)[0]?.q||null}
 const ro=new ResizeObserver(()=>{size();ask()});ro.observe(cv)
 const mo=new MutationObserver(()=>{paint();ask()});mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})
 const api={
  set(x,y){lon=x;lat=clamp(y,-70,75);ask()},marks(l){marks=l;ask()},hour(h){hour=h;ask()},dim(v){const p=v?.5:1;if(p!==pale){pale=p;ask()}},get lon(){return ((lon+540)%360)-180},get lat(){return lat},get r(){return R},
  // Turns to a place along the shorter way.
  go(x,y,ms=900){if(still()){api.set(x,y);return}const a=lon,b=lat,d=((x-a+540)%360)-180,t0=performance.now(),step=t=>{const q=Math.min(1,(t-t0)/ms),k=1-(1-q)**4;lon=a+d*k;lat=b+(clamp(y,-70,75)-b)*k;ask();if(q<1&&!down)requestAnimationFrame(step)};vx=vy=0;requestAnimationFrame(step)},
  // Stops listening but keeps the picture, for the moment when the globe travels to the Atlas.
  freeze(){vx=vy=0;marks=[];ro.disconnect();cv.onpointerdown=cv.onpointermove=cv.onpointerup=cv.onkeydown=null;if(raf){cancelAnimationFrame(raf);raf=0}draw()},
  at(x,y){const X=(x-W/2)/R,Y=-(y-H/2)/R,k=1-X*X-Y*Y;if(k<0)return null;const Z=Math.sqrt(k),b=lat*RAD,a=lon*RAD,yy=Y*Math.cos(b)+Z*Math.sin(b),z=Z*Math.cos(b)-Y*Math.sin(b);return {lon:Math.atan2(X*Math.cos(a)+z*Math.sin(a),z*Math.cos(a)-X*Math.sin(a))/RAD,lat:Math.asin(clamp(yy,-1,1))/RAD}},
  dispose(){ro.disconnect();mo.disconnect();cancelAnimationFrame(raf)}
 }
 paint();size();ask();return api
}
