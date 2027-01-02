// ETERIS · Atlas: surfaces. Temperature, humidity, wind, dust and nitrogen dioxide as continuous colour, and two of them side by side.
// The grids are the open files of Open-Meteo (CC BY 4.0), read in pieces straight from its public storage, so the picture holds every value of the model.
// Nothing between two grid points is measured: the colour there is drawn from the four closest values.
const FBASE='https://openmeteo.s3.amazonaws.com/data_spatial/'
// every: hours between two runs of the model. km: distance between two values.
const FGRID={gfs:{m:'ncep_gfs013',every:6,km:13,n:'GFS'},air:{m:'cams_global',every:12,km:44,n:'CAMS'},eur:{m:'cams_europe',every:12,km:11,n:'CAMS'}}
const FVAR={temp:['gfs',['temperature_2m']],hum:['gfs',['relative_humidity_2m']],wind:['gfs',['wind_u_component_10m','wind_v_component_10m']],pm:['air',['pm2_5']],pm10:['air',['pm10']],no2:['air',['nitrogen_dioxide']]}
// Colour scales: value, colour. The steps between the values are equal on the legend. Dust and nitrogen dioxide use the bands of the European Air Quality Index (EEA).
const FSCL={
 temp:[[-40,'#54307f'],[-30,'#4146a0'],[-20,'#3d74bd'],[-10,'#6aaed8'],[-5,'#94cae6'],[0,'#d2e8ee'],[5,'#f9e498'],[10,'#f8ca5e'],[15,'#f4ae4c'],[20,'#ea8338'],[25,'#d8572b'],[30,'#b93025'],[40,'#741226']],
 hum:[[0,'#c98f4e'],[20,'#e3bf83'],[40,'#f2e6c4'],[60,'#c5e0d2'],[80,'#6db3bd'],[100,'#256a93']],
 wind:[[0,'#f1f4ec'],[10,'#cfe5d5'],[20,'#93ccb6'],[30,'#5aa99f'],[45,'#efc95f'],[60,'#e5793a'],[90,'#a92a3c'],[120,'#5f164f']],
 pm:[[0,'#d3ece3'],[5,'#8fd0ba'],[15,'#f1df74'],[50,'#ee8b3c'],[90,'#cc3434'],[140,'#7a1f5e']],
 pm10:[[0,'#d3ece3'],[15,'#8fd0ba'],[45,'#f1df74'],[120,'#ee8b3c'],[195,'#cc3434'],[270,'#7a1f5e']],
 gaps:[[0,'#f1f1e6'],[150,'#f4e0b4'],[400,'#efb663'],[800,'#dd7a35'],[1500,'#a93a2b'],[3000,'#5c1733']],
 no2:[[0,'#d3ece3'],[10,'#8fd0ba'],[25,'#f1df74'],[60,'#ee8b3c'],[100,'#cc3434'],[150,'#7a1f5e']]}
const FBAND=[['good','gera'],['fair','pakankama'],['moderate','vidutinė'],['poor','bloga'],['very poor','labai bloga'],['extremely poor','ypač bloga']]
const fAir=k=>['pm','pm10','no2'].includes(k)
// What a value means in one word, for the layers that have an official scale.
const fWord=(k,v)=>{if(!fAir(k)||v==null)return '';const s=FSCL[k].slice(1).findIndex(([x])=>Math.round(v)<=x);return T(...FBAND[s<0?5:s])}
const fSay=(k,v)=>k==='gaps'?T(`About ${fmtInt(Math.round(v/50)*50)} km to the closest station`,`Iki artimiausios stoties apie ${fmtInt(Math.round(v/50)*50)} km`):k==='wind'||k==='hum'||k==='temp'?fmtVal(LAYS[k].sig,k==='temp'?Math.round(v):v).replace(/,0(?= °C)|\.0(?= °C)|^−0(?=[,. ])/,m=>m[0]==='−'?'0':''):fmtVal(LAYS[k].sig,v)
const fShort=(k,v)=>(k==='temp'?Math.round(v)+'°':String(Math.round(v))).replace(/^-0/,'0').replace('-','−')
const fTone={}
function fLut(k){ // colour of a value, 1024 steps over the whole scale
 if(fTone[k])return fTone[k];const S=FSCL[k],lo=S[0][0],hi=S.at(-1)[0],n=1024,C=S.map(s=>parseCol(s[1])),L=new Uint8Array(n*3);let j=0
 for(let i=0;i<n;i++){const v=lo+(hi-lo)*i/(n-1);while(j<S.length-2&&v>S[j+1][0])j++;const t=clamp((v-S[j][0])/(S[j+1][0]-S[j][0]),0,1);for(let c=0;c<3;c++)L[i*3+c]=C[j][c]+(C[j+1][c]-C[j][c])*t}
 return fTone[k]={L,lo,m:(n-1)/(hi-lo),n}
}

// ---------- reading ----------
const FLD={m:new Map(),wait:new Map(),id:new Map(),n:0,state:'',bad:{}},FMETA={}
const fMeta=g=>{const o=FMETA[g];if(o&&Date.now()-o.t<12e5)return o.p;const p=getJ(FBASE+FGRID[g].m+'/latest.json').then(j=>{const b=(j.crs_wkt.match(/BBOX\[([^\]]+)/)?.[1]||'').split(',').map(Number);if(b.length!==4)throw 0;return {ref:Date.parse(j.reference_time)/HOUR,last:Date.parse(j.valid_times.at(-1))/HOUR,b}});FMETA[g]={t:Date.now(),p};p.catch(()=>{delete FMETA[g]});return p}
let fLibP=null
const fLib=()=>fLibP??=import('./vendor/omfile/omfile.mjs').then(m=>({m,cache:new m.LruBlockCache(65536,700),files:new Map()})).catch(e=>{fLibP=null;throw e})
const fUrl=(g,h,M)=>{const run=Math.min(M.ref,Math.floor(h/FGRID[g].every)*FGRID[g].every),a=new Date(run*HOUR).toISOString(),b=new Date(h*HOUR).toISOString();return `${FBASE}${FGRID[g].m}/${a.slice(0,10).replaceAll('-','/')}/${a.slice(11,13)}00Z/${b.slice(0,13)}00.om`}
// One variable of one hour: the whole Earth, or the part inside the box [west, south, east, north].
async function fGrid(g,v,h,box){
 const [Q,M]=await Promise.all([fLib(),fMeta(g)]);if(h>M.last||h<M.ref-24*6.5)throw new Error('hour')
 const url=fUrl(g,h,M);let R=Q.files.get(url);if(!R){R=new Q.m.OmHttpBackend({url}).asCachedReader(Q.cache);Q.files.set(url,R);if(Q.files.size>60)Q.files.delete(Q.files.keys().next().value);R.catch(()=>Q.files.delete(url))}
 const c=await (await R).getChildByName(v);if(!c)throw new Error(v)
 const [ny,nx]=c.getDimensions().map(Number),dla=(M.b[2]-M.b[0])/(ny-1),dlo=(M.b[3]-M.b[1])/(nx-1),round=Math.abs(nx*dlo-360)<dlo*.6
 const rd=(j0,j1,i0,i1)=>c.read({type:Q.m.OmDataType.FloatArray,ranges:[{start:j0,end:j1},{start:i0,end:i1}]})
 let j0=0,j1=ny,i0=0,i1=nx
 if(box){const a=(box[1]-M.b[0])/dla,b=(box[3]-M.b[0])/dla;j0=clamp(Math.floor(Math.min(a,b))-2,0,ny-2);j1=clamp(Math.ceil(Math.max(a,b))+3,j0+2,ny);i0=Math.floor((box[0]-M.b[1])/dlo)-2;i1=Math.ceil((box[2]-M.b[1])/dlo)+3
  if(i1-i0>=nx){i0=0;i1=nx}else if(!round){i0=clamp(i0,0,nx-2);i1=clamp(i1,i0+2,nx)}}
 let d,w=i1-i0
 if(i0>=0&&i1<=nx)d=await rd(j0,j1,i0,i1)
 else{const s=((i0%nx)+nx)%nx;if(s+w<=nx)d=await rd(j0,j1,s,s+w);else{const p=nx-s,[A,B]=await Promise.all([rd(j0,j1,s,nx),rd(j0,j1,0,w-p)]);d=new Float32Array((j1-j0)*w);for(let j=0;j<j1-j0;j++){d.set(A.subarray(j*p,(j+1)*p),j*w);d.set(B.subarray(j*(w-p),(j+1)*(w-p)),j*w+p)}}}
 let G={d,ny:j1-j0,nx:w,la0:M.b[0]+j0*dla,lo0:M.b[1]+i0*dlo,dla,dlo,all:w===nx&&round}
 if(G.all&&nx>2000){const n2=ny>>1,m2=nx>>1,e=new Float32Array(n2*m2);for(let j=0;j<n2;j++)for(let i=0;i<m2;i++)e[j*m2+i]=d[j*2*nx+i*2];G={...G,d:e,ny:n2,nx:m2,dla:dla*2,dlo:dlo*2}} // the whole Earth on one screen needs every second value
 return G
}
function fAt(G){ // value at any point, from the four closest
 const {d,ny,nx,la0,lo0,dla,dlo,all}=G,W=360/dlo
 return (lon,lat)=>{
  let y=(lat-la0)/dla,x=(lon-lo0)/dlo;if(y<0){if(y<-2.2)return NaN;y=0}else if(y>ny-1){if(y>ny+1.2)return NaN;y=ny-1}
  x%=W;if(x<0)x+=W;if(!all&&x>nx-1)return NaN
  const j=y>=ny-1?ny-2:y|0,i=x|0,i2=i+1<nx?i+1:all?0:i,fy=y-j,fx=x-i,a=j*nx,b=a+nx
  return (d[a+(i<nx?i:0)]*(1-fx)+d[a+i2]*fx)*(1-fy)+(d[b+(i<nx?i:0)]*(1-fx)+d[b+i2]*fx)*fy
 }
}
// When the open files cannot be read, the free weather service gives fewer points, and the legend says how far apart they are.
async function fCoarse(k,h,box){
 const L=LAYS[k],b=box||[-180,-84,180,84],w=b[2]-b[0],s=[12,8,6,4,2,1,.5,.25,.1].filter(s=>(w/s+2)*((b[3]-b[1])/s+2)<=330).pop()||12,la0=Math.max(-84,Math.floor(b[1]/s)*s),lo0=Math.floor(b[0]/s)*s,ny=Math.min(Math.ceil((Math.min(84,b[3])-la0)/s)+1,Math.floor((84-la0)/s)+1),nx=w>=359?Math.round(360/s):Math.ceil((b[2]-lo0)/s)+1,P=[]
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)P.push({lat:+(la0+j*s).toFixed(2),lon:+((((lo0+i*s+540)%360)+360)%360-180).toFixed(2)})
 await gridLoad(P,[L.api]);const G=f=>({d:Float32Array.from(P,p=>gridVal(L,p,h,f)??NaN),ny,nx,la0,lo0,dla:s,dlo:s,all:w>=359});if(!P.some(p=>gridVal(L,p,h)!=null))throw 0
 return {step:s,at:fAt(G(L.f)),dir:k==='wind'?fAt(G('wind_direction_10m')):null}
}
const fKey=(k,h)=>k+'@'+h
// Distance to the closest station, worked out once from the squares of two degrees in which stations were counted.
function fGaps(){
 const V=[];for(const c of CELLS()){const k=Math.cos(c.lat*RAD);V.push(k*Math.cos(c.lon*RAD),k*Math.sin(c.lon*RAD),Math.sin(c.lat*RAD))}
 const s=1.5,ny=121,nx=240,d=new Float32Array(ny*nx);for(let j=0,o=0;j<ny;j++){const la=(-90+j*s)*RAD,k=Math.cos(la),z=Math.sin(la);for(let i=0;i<nx;i++,o++){const lo=(-180+i*s)*RAD,x=k*Math.cos(lo),y=k*Math.sin(lo);let m=-1;for(let q=0;q<V.length;q+=3){const t=x*V[q]+y*V[q+1]+z*V[q+2];if(t>m)m=t}d[o]=Math.max(0,Math.acos(Math.min(1,m))*6371-110)}}
 return {at:fAt({d,ny,nx,la0:-90,lo0:-180,dla:s,dlo:s,all:true}),land:1,km:0}
}
const fHas=(F,box)=>F&&(!F.box||box&&box[1]>=F.box[1]-.01&&box[3]<=F.box[3]+.01&&box[0]>=F.box[0]-.01&&box[2]<=F.box[2]+.01)
// The part of the Earth that is read: the view and as much again around it. From afar all of it.
function fBox(more=.6){if(!EN||AT.lvl<1)return null;const b=EN.bounds(),w=b[2]-b[0],h=b[3]-b[1];if(w>130||h>95)return null;const m=more;return [b[0]-w*m,Math.max(-90,b[1]-h*m),b[2]+w*m,Math.min(90,b[3]+h*m)]}
function fLoad(k,h){
 const see=fBox(.02),key=fKey(k,h),F=FLD.m.get(key);if(fHas(F,see)){FLD.m.delete(key);FLD.m.set(key,F);return Promise.resolve(F)}
 const W=FLD.wait.get(key);if(W&&fHas(W,see))return W.p
 if(k==='gaps'){const G=Object.assign(fGaps(),{k,h,box:null,id:++FLD.n,src:''});FLD.m.set(key,G);FLD.id.set(G.id,G);return Promise.resolve(G)}
 const box=fBox(),[g,vs]=FVAR[k],o={box}
 o.p=(async()=>{
  let F;try{
   if(FLD.bad[g]>2)throw 0
   if(k==='wind'){const [U,V]=(await Promise.all(vs.map(v=>fGrid(g,v,h,box)))).map(fAt);F={at:(x,y)=>Math.hypot(U(x,y),V(x,y))*3.6,dir:(x,y)=>(Math.atan2(-U(x,y),-V(x,y))/RAD+360)%360,km:13}}
   else if(g==='air'){ // Europe has a finer model. At its edge the two are blended.
    const [w,e]=await Promise.all([fGrid('air',vs[0],k==='no2'?Math.floor(h/3)*3:h,null), // gases come every three hours in the global model
     !box||box[2]>-25&&box[0]<45&&box[3]>30&&box[1]<72?fGrid('eur',vs[0],h,null).catch(()=>null):null]),A=fAt(w)
    if(e){const E=fAt(e);F={at:(x,y)=>{let q=Math.min(x+24.9,44.9-x,y-30.1,71.9-y)/7;if(q<1&&q>0)q=q*q*(3-2*q);if(q<=0)return A(x,y);const v=E(x,y);return q>=1?v:A(x,y)+(v-A(x,y))*q},km:AT.lvl<1?44:11,eur:1}}else F={at:A,km:44}
   }else F={at:fAt(await fGrid(g,vs[0],h,box)),km:13}
   FLD.bad[g]=0
  }catch(e){if(e?.message==='hour')throw e;FLD.bad[g]=(FLD.bad[g]||0)+1;F=await fCoarse(k,h,box)}
  Object.assign(F,{k,h,box:g==='air'&&F.km?null:box,id:++FLD.n,src:FGRID[g].n});FLD.m.set(key,F);FLD.id.set(F.id,F)
  while(FLD.m.size>30){const [a,b]=FLD.m.entries().next().value;FLD.m.delete(a);setTimeout(()=>FLD.id.delete(b.id),9000)}
  return F
 })()
 FLD.wait.set(key,o);o.p.catch(()=>{}).finally(()=>{if(FLD.wait.get(key)===o)FLD.wait.delete(key)});return o.p
}

// ---------- what lies on the map as colour ----------
// The hour that the dial names: the chosen one, or the last complete one.
const fHour=()=>AT.h??hourNow()
const fSurf=k=>['mod','ras','gap'].includes(LAYS[k]?.k)
// One surface, or two on both sides of the line: two layers, or one layer at two hours.
function fSides(){
 if(AT.v==='data'||AT.panel==='listen')return []
 const h=fHour(),s=k=>({k,h:k==='gaps'?0:h,n:layName(k),ras:LAYS[k].k==='ras'})
 if(LAYS[AT.lay]?.k==='gbif'){if(AT.pin==null||AT.lite||!canPin())return [];const c=AT.c||atClock(),p=AT.pin,i=AT.mon,f=(m,n)=>({k:'one',n,ras:true,spec:()=>overSpec(m)}),a=f(p,c.name(pinI(c))),b=f(i,i==null?T('All months','Visi mėnesiai'):c.name(c.i));return i==null||p<i?[a,b]:[b,a]}
 if(LAYS[AT.lay]?.k==='mod'&&AT.pin!=null&&canPin()){const c=AT.c||atClock(),a={...s(AT.lay),h:AT.pin,n:c.name(pinI(c)),pin:1},b={...s(AT.lay),n:c.name(c.i)};return AT.pin<h?[a,b]:[b,a]}
 return [AT.lay,AT.lay2].filter(fSurf).map(s)
}
const fOf=s=>s&&!s.ras?FLD.m.get(fKey(s.k,s.h)):null
// The newest picture of a layer stays until the next hour is ready.
const fShown={}
function fReady(s){const F=fOf(s);if(F&&fHas(F,fBox(.02))){fShown[s.k+(s.pin?'p':'')]=F;return F}const o=fShown[s.k+(s.pin?'p':'')];return o||F||null}
let fRun=0
function fNeed(){
 const S=fSides().filter(s=>!s.ras);if(!S.length){FLD.state='';return}
 const miss=S.filter(s=>!fHas(fOf(s),fBox(.02)));if(!miss.length){FLD.state='';return}
 const what=miss.map(s=>fKey(s.k,s.h)).join()+(fBox(0)||'');if(FLD.ask===what&&(FLD.state==='loading'||Date.now()-FLD.at<15000))return;FLD.ask=what;FLD.at=Date.now()
 const run=++fRun,r0=AT.run;FLD.state='loading';atLegend()
 Promise.allSettled(miss.map(s=>fLoad(s.k,s.h))).then(r=>{if(run!==fRun||r0!==AT.run)return;FLD.at=Date.now();FLD.state=r.some(x=>x.status==='rejected')?r.some(x=>x.reason?.message==='hour')?'none':'error':'';fFresh()})
}
function fFresh(){atOver();atDraw();atLegend();if(AT.pin!=null)atPanelTime();fBar()}
const fVal=(k,lon,lat,h=fHour())=>{const F=FLD.m.get(fKey(k,h));if(!F)return null;const v=F.at(lon,lat);return v===v?v:null}

// ---------- pictures for the globe with a graphics card ----------
const TS=256
function fTile(u){ // fld://id/z/x/y
 const [id,z,x,y]=u.replace('fld://','').split('/').map(Number),F=FLD.id.get(id),im=new ImageData(TS,TS);if(!F)return im
 const q=fLut(F.k),D=im.data,n=2**z,lon=new Float64Array(TS);for(let i=0;i<TS;i++)lon[i]=(x+(i+.5)/TS)/n*360-180
 for(let j=0,o=0;j<TS;j++){const la=Math.atan(Math.sinh(Math.PI*(1-2*(y+(j+.5)/TS)/n)))/RAD;for(let i=0;i<TS;i++,o+=4){const v=F.at(lon[i],la);if(v!==v)continue;let c=(v-q.lo)*q.m;c=(c<0?0:c>q.n-1?q.n-1:c|0)*3;D[o]=q.L[c];D[o+1]=q.L[c+1];D[o+2]=q.L[c+2];D[o+3]=255}}
 if(!F.land||typeof OffscreenCanvas==='undefined'||!GEO)return im
 // only land: everything outside the outlines of the countries is taken away
 const cv=new OffscreenCanvas(TS,TS),g=cv.getContext('2d');g.putImageData(im,0,0);g.globalCompositeOperation='destination-in';g.beginPath()
 for(const f of GEO)if(f.c!=='AQ')for(const p of f.P){const b=p.bb??=boxR(p[0]);if(b[2]<lon[0]-1||b[0]>lon[TS-1]+1)continue;p[0].forEach(([a,l],i)=>{const X=((a+180)/360*n-x)*TS,Y=((1-Math.log(Math.tan(Math.PI/4+clamp(l,-85,85)*RAD/2))/Math.PI)/2*n-y)*TS;i?g.lineTo(X,Y):g.moveTo(X,Y)});g.closePath()}
 g.fill();return cv
}
const fSpec=s=>{if(s.spec)return s.spec();if(s.ras){const r=LAYS[s.k].ras();return r&&{key:r[0],type:'raster',tiles:[r[0]],max:r[1],op:r[2]}}const F=fReady(s);return F&&{key:'fld'+F.id,type:'raster',tiles:[`fld://${F.id}/{z}/{x}/{y}`],pin:!!s.pin,max:F.land?4:F.km>20?5:7,op:['interpolate',['linear'],['zoom'],6,.95,9,.72,12,.5],fld:F}}

// ---------- two surfaces, one line between them ----------
// The line is at a share of the frame, so that it keeps its place when a panel opens.
const swX=()=>{const p=atPads(),l=AT.fill?p.fl:p.left,r=AT.fill?p.fr:p.right;return l+(p.W-l-r)*(AT.sw??.5)}
function fBar(){
 let el=$('#atSw');const S=fSides();if(S.length<2||!EN){if(el){el.remove();EN?.cut?.(null)}return}
 if(!el){$('#atTip').insertAdjacentHTML('beforebegin',`<div class="atSw" id="atSw"><span class="l"></span><span class="r"></span><button type="button" role="slider" aria-orientation="horizontal" aria-valuemin="4" aria-valuemax="96" aria-label="${T('Line between the two layers','Riba tarp dviejų sluoksnių')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6"/></svg></button></div>`);el=$('#atSw')
  const b=el.querySelector('button'),set=v=>{AT.sw=clamp(v,.04,.96);fBar()};let dn=0
  el.onpointerdown=e=>{if(!e.target.closest('button'))return;e.preventDefault();b.focus();el.setPointerCapture(e.pointerId);dn=1;atTip()};el.onpointermove=e=>{if(!dn)return;const p=atPads(),l=AT.fill?p.fl:p.left,r=AT.fill?p.fr:p.right;set((e.clientX-$('#at').getBoundingClientRect().left-l)/(p.W-l-r))}
  el.onpointerup=el.onpointercancel=()=>{if(dn){dn=0;atDraw()}};b.onkeydown=e=>{const d={ArrowLeft:-.02,ArrowRight:.02,PageDown:-.1,PageUp:.1}[e.key];if(d){e.preventDefault();e.stopPropagation();set((AT.sw??.5)+d);atDraw()}}}
 const x=swX();el.style.left=x+'px';el.querySelector('.l').textContent=S[0].n;el.querySelector('.r').textContent=S[1].n;const b=el.querySelector('button');b.setAttribute('aria-valuenow',Math.round((AT.sw??.5)*100));b.setAttribute('aria-valuetext',`${S[0].n} | ${S[1].n}`);EN.cut?.(x)
}
const fSideAt=x=>{const S=fSides();return S.length>1?S[x<swX()?0:1]:S[0]}

// ---------- numbers at cities, arrows of the wind, the value under the pointer ----------
function fMarks(mark){
 const S=fSides().filter(s=>!s.ras&&s.k!=='gaps');if(!S.length||!EN||AT.lvl>3)return
 const p=atPads(),l=AT.fill?p.fl:p.left,x0=AT.lvl?l+30:l-60,x1=AT.lvl?p.W-(AT.fill?p.fr:p.right)-30:p.W-p.right+60,y0=p.top+24,y1=p.H-p.bottom-30,used=[],gap=AT.lvl?[84,54]:[104,70],two=fSides().length>1,bar=two?swX():0,gx=p.left+p.w/2,gy=p.top+p.h/2,gr=AT.lvl||AT.v==='2d'?1e9:fitR()*.84;let n=0
 const wind=S.some(s=>s.k==='wind')
 if(wind)for(let y=y0+6,r=0;y<y1;y+=46,r++)for(let x=x0+(r%2?29:0);x<x1;x+=58){const s=fSideAt(x);if(s?.k!=='wind')continue;const F=fReady(s),q=EN.at(x,y);if(!F?.dir||!q)continue;const v=F.at(q.lon,q.lat),d=F.dir(q.lon,q.lat);if(!(v>=1))continue;mark({lon:q.lon,lat:q.lat,w:14+Math.min(1,v/60)*16,c:'ink',sh:'arr',r:(d+180)%360,o:.62,k:v})}
 const b=AT.lvl?EN.bounds():null
 for(const s of LAYS[AT.lay]?.k==='net'||LAYS[AT.lay2]?.k==='net'?atPlaces(LAYS[AT.lay]?.k==='net'?AT.lay:AT.lay2):[]){const q=s.lat!=null&&EN.xy(s.lon,s.lat);if(q){used.push(q,[q[0]+80,q[1]])}}
 for(const c of cities){if(n>(AT.lvl?30:16))break;if(b&&(c[2]<b[1]-2||c[2]>b[3]+2))continue;const q=EN.xy(c[3],c[2]);if(!q||q[0]<x0||q[0]>x1||q[1]<y0||q[1]>y1||two&&Math.abs(q[0]-bar)<46||Math.hypot(q[0]-gx,q[1]-gy)>gr)continue
  if(used.some(u=>Math.abs(u[0]-q[0])<gap[0]&&Math.abs(u[1]-q[1])<gap[1]))continue;const s=fSideAt(q[0]);if(!s||s.ras)continue;const v=fReady(s)?.at(c[3],c[2]);if(!(v===v)||v==null)continue
  used.push(q);n++;mark({lon:c[3],lat:c[2],w:5,c:'ink',sh:'dot',k:900-n,v:fShort(s.k,v),m:cityLabel(c),h:`<b>${fSay(s.k,v)}${fWord(s.k,v)?', '+fWord(s.k,v):''}</b><span>${cityLabel(c)}</span>`})}
}
// The pointer reads every surface at once, so two layers can be compared at one point.
function fTip(ll,x){
 if(!ll||AT.fly||AT.area?.pick||AT.lvl>3)return '';const S=fSides().filter(s=>!s.ras);if(!S.length)return ''
 const rows=S.map(s=>{const v=fReady(s)?.at(ll.lon,ll.lat);return v==null||v!==v?'':`<b>${fSay(s.k,v)}${fWord(s.k,v)?', '+fWord(s.k,v):''}</b>${S.length>1?`<span>${s.n}</span>`:''}`}).join('');if(!rows)return ''
 const c=nearCity(ll,AT.lvl>1?25:60),f=c?null:countryAt(ll.lon,ll.lat),w=c?cityLabel(c):f?landName(f.c,f.n):'';return rows+(w?`<span>${w}</span>`:'')
}

// ---------- legend ----------
const fTicks={gaps:[150,400,800,1500],temp:[-30,-10,0,10,20,30],hum:[0,20,40,60,80,100],wind:[0,10,20,30,45,60,90],pm:[5,15,50,90],pm10:[15,45,120,195],no2:[10,25,60,100]},fTickS={temp:[-20,0,20],hum:[20,60,100],wind:[10,30,60],pm:[15,90],pm10:[45,195],no2:[25,100]}
function fLegend(k,small){
 const S=FSCL[k],n=S.length-1,un=k==='gaps'?'km':T(...SIG[LAYS[k].sig].unit),at=v=>{const i=Math.max(1,S.findIndex(s=>s[0]>=v));return (i-1+(v-S[i-1][0])/(S[i][0]-S[i-1][0]))/n*100}
 return `<span class="kG${small?' sm':''}" role="img" aria-label="${T('From','Nuo')} ${S[0][0]} ${T('to','iki')} ${S[n][0]} ${un}"><i style="background:linear-gradient(90deg,${S.map((s,i)=>`${s[1]} ${(i/n*100).toFixed(1)}%`).join()})"></i>${(small?fTickS:fTicks)[k].map(v=>`<em style="left:${at(v).toFixed(1)}%">${String(v).replace('-','−')}</em>`).join('')}</span><span>${un}</span>`
}
function fState(){
 const S=fSides().filter(s=>!s.ras),F=S.map(fReady).find(Boolean)
 if(FLD.state==='loading')return T('Reading the model…','Skaitomas modelis…');if(FLD.state==='none')return T('The model has no data for this hour.','Šiai valandai modelis duomenų neturi.');if(FLD.state==='error'&&!F)return GRD.lim?T('The free weather service has reached its daily limit for this connection.','Nemokama orų paslauga šiam ryšiui šiandien pasiekė dienos ribą.'):T('The model does not answer now.','Modelis dabar neatsako.')
 return F?.step?T(`Model estimate, one value every ${F.step}°`,`Modelio įvertis, viena reikšmė kas ${String(F.step).replace('.',',')}°`):F?T(`Model estimate, a value every ${F.km} km`,`Modelio įvertis, reikšmė kas ${F.km} km`):''
}

// ---------- playing ----------
// Every step waits until its hour is read, and steps are three hours long, so nothing is skipped.
async function fPlay(){
 const c=AT.c,n=c.n,st=3,tok=AT.play={};let i=c.i>=n-1||c.i<0?0:c.i;const run=AT.run,on=()=>AT.play===tok&&run===AT.run&&$('#atB'),hr=i=>c.from+i,all=i=>Promise.all(fSides().filter(s=>!s.ras&&!s.pin).map(s=>fLoad(s.k,hr(i))))
 const b=$('#tP');if(b){b.innerHTML=PAUSE;b.setAttribute('aria-label',T('Pause','Sustabdyti'));b.setAttribute('aria-pressed','true')}
 for(let first=1;on();first=0){if(!first)i=Math.min(n-1,i+st);const t=performance.now();FLD.state='loading';try{await all(i)}catch(e){}if(!on())return;FLD.state='';atSet(i);if(i>=n-1)return atStop(1);all(Math.min(n-1,i+st)).catch(()=>{});await new Promise(r=>setTimeout(r,Math.max(250,800-(performance.now()-t))))}
}
// What the pointer says: the value of the surface, or else the place that the wheel would open.
const atOn=(ll,x)=>{const t=fTip(ll,x);if(!t)return atAim(ll);if(AIM.key)atAimOff();return t}
