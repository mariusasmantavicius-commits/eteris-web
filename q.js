(async()=>{const say=()=>{o.textContent=out.join('\n')};
try{
 const cells={},ctry={};let after='',n=0,pages=0,total=0;
 while(pages<40){const r=await gq(`{stations(first:500,${after?'after:'+JSON.stringify(after)+',':''}period:{count:1,unit:"day"}){totalCount pageInfo{hasNextPage endCursor} nodes{type country coords{lat lon}}}}`);if(r.errors){out.push('ERR '+JSON.stringify(r.errors).slice(0,200));break}
  const s=r.data.stations;total=s.totalCount;pages++;for(const x of s.nodes){if(!x.coords)continue;n++;const la=Math.floor((+x.coords.lat+90)/2),lo=Math.floor((+x.coords.lon+180)/2)%180,k=la+'.'+lo,p=x.type==='puc'?1:0;const c=cells[k]??=[0,0];c[0]++;c[1]+=p;const q=ctry[x.country||'?']??=[0,0];q[0]++;q[1]+=p}
  if(!s.pageInfo.hasNextPage)break;after=s.pageInfo.endCursor;await new Promise(z=>setTimeout(z,150))}
 out.push('COV '+new Date().toISOString()+' total '+total+' n '+n+' pages '+pages+' cells '+Object.keys(cells).length);
 out.push('CELLS '+Object.entries(cells).map(([k,c])=>k+'.'+c[0]+(c[1]===c[0]?'':'.'+c[1])).join(' '));
 out.push('CTRY '+Object.entries(ctry).sort((a,b)=>b[1][0]-a[1][0]).map(([k,c])=>k+'='+c[0]).join('|'));say();
}catch(e){out.push('ERR '+e.message)}
try{
 const L=JSON.parse(await (await fetch('https://raw.githubusercontent.com/enram/aloftdata.eu/main/_data/OPERA_RADARS_DB.json')).text()),seen=new Set(),R=L.filter(x=>x.odimcode&&/^[a-z]{5}$/.test(x.odimcode)&&!seen.has(x.odimcode)&&seen.add(x.odimcode));
 const B='https://aloftdata.s3-eu-west-1.amazonaws.com/baltrad/daily/',t0=Date.UTC(2026,9,1,17),H=13,res=[];let miss=0,bytes=0;
 const one=async x=>{const c=x.odimcode,A=Array.from({length:H},()=>({}));let ok=0;
  for(const d of ['20261001','20261002']){let r;try{r=await fetch(`${B}${c}/2026/${c}_vpts_${d}.csv`)}catch(e){continue}if(!r.ok)continue;ok++;const s=await r.text();bytes+=s.length;const l=s.split('\n'),h=l[0].split(','),I=n=>h.indexOf(n),it=I('datetime'),ih=I('height'),iu=I('u'),iv=I('v'),iff=I('ff'),ig=I('gap'),id=I('dens'),is=I('source_file'),ila=I('radar_latitude'),ilo=I('radar_longitude');
   for(let i=1;i<l.length;i++){const q=l[i].split(',');if(q.length<10)continue;const hr=Math.floor((Date.parse(q[it])-t0)/36e5);if(hr<0||hr>=H)continue;const z=+q[ih];if(z<200||z>=4000)continue;x.la=+q[ila];x.lo=+q[ilo];const P=A[hr][q[is]]??={m:0,u:0,v:0,w:0,k:0};if(/^t/i.test(q[ig])||q[id]==='')continue;P.k++;const de=+q[id],f=+q[iff];if(!isFinite(de)||!isFinite(f)||q[iff]==='')continue;P.m+=de*f*3.6*.2;P.u+=de*+q[iu];P.v+=de*+q[iv];P.w+=de}}
  if(!ok){miss++;return}
  const v=A.map(a=>{const g=Object.values(a).filter(p=>p.k>=3);if(!g.length)return '-';const m=g.reduce((s,p)=>s+p.m,0)/g.length,u=g.reduce((s,p)=>s+p.u,0),w=g.reduce((s,p)=>s+p.v,0);return Math.round(m)+(m>=1?':'+((Math.round(Math.atan2(u,w)*180/Math.PI)+360)%360):'')});
  res.push([c,(x.location||'').replace(/[|;]/g,' '),x.country,(+x.la).toFixed(2),(+x.lo).toFixed(2),v.join(',')].join('|'))};
 let i=0;await Promise.all([1,2,3,4,5,6].map(async()=>{while(i<R.length){const x=R[i++];try{await one(x)}catch(e){out.push('E '+x.odimcode+' '+e.message)}}}));
 out.push('RAD '+R.length+' miss '+miss+' ok '+res.length+' MB '+Math.round(bytes/1e6));out.push(...res.sort());
}catch(e){out.push('ERR '+e.message)}
o.textContent=out.join('\n')+'\nALLDONE'})()
