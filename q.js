(async()=>{const IDS=['bejab', 'bewid', 'czbrd', 'czska', 'eehar', 'eesur', 'esgld', 'essft', 'estjv', 'fianj', 'fikan', 'fikau', 'fikes', 'fikor', 'fikuo', 'filuo', 'finur', 'fipet', 'fiuta', 'fivih', 'fivim', 'frbla', 'frbou', 'frlep', 'frmom', 'hrbil', 'hrdeb', 'hrgol', 'hrgra', 'hrulj', 'iskef', 'isska', 'ltlau', 'ltvil', 'nldhl', 'nlhrw', 'noand', 'nobml', 'nohas', 'nohfj', 'nohgb', 'norsa', 'norst', 'nosmn', 'nosta', 'ptfar', 'ptlis', 'ptprt', 'robar', 'robob', 'robuc', 'rocra', 'romed', 'roora', 'rotim', 'seang', 'seatv', 'sebaa', 'sehem', 'sehuv', 'sekaa', 'sekrn', 'selek', 'silis'];
try{const B='https://aloftdata.s3-eu-west-1.amazonaws.com/baltrad/daily/',t0=Date.UTC(2026,9,1,17),H=13,res=[];let bytes=0,head='';
 const one=async c=>{const A=Array.from({length:H},()=>({}));let rh='';
  for(const d of ['20261001','20261002']){let r;try{r=await fetch(`${B}${c}/2026/${c}_vpts_${d}.csv`)}catch(e){continue}if(!r.ok)continue;const s=await r.text();bytes+=s.length;const l=s.split('\n'),h=l[0].split(','),I=n=>h.indexOf(n),it=I('datetime'),ih=I('height'),iff=I('ff'),ig=I('gap'),id=I('dens'),is=I('source_file'),irh=I('radar_height');head=l[0]+' // '+l[3];
   for(let i=1;i<l.length;i++){const q=l[i].split(',');if(q.length<10)continue;const hr=Math.floor((Date.parse(q[it])-t0)/36e5);if(hr<0||hr>=H)continue;const z=+q[ih];if(z<200||z>=4000)continue;rh=q[irh];const P=A[hr][q[is]]??={m:0,z:0,k:0};if(/^t/i.test(q[ig])||q[id]==='')continue;P.k++;const de=+q[id],f=+q[iff];if(!isFinite(de)||!isFinite(f)||q[iff]==='')continue;const x=de*f*3.6*.2;P.m+=x;P.z+=x*(z+100)}}
  const v=A.map(a=>{const g=Object.values(a).filter(p=>p.k>=3);if(!g.length)return '-';const m=g.reduce((s,p)=>s+p.m,0),z=g.reduce((s,p)=>s+p.z,0);return Math.round(m/g.length)+'/'+(m>0?Math.round(z/m/10):'')});
  res.push([c,rh,v.join(',')].join('|'))};
 let i=0;await Promise.all([1,2,3,4,5,6].map(async()=>{while(i<IDS.length){const x=IDS[i++];try{await one(x)}catch(e){out.push('E '+x+' '+e.message)}}}));
 out.push('MB '+Math.round(bytes/1e6)+' n '+res.length+' '+head);out.push(...res.sort());
}catch(e){out.push('ERR '+e.message)}
o.textContent=out.join('\n')+'\nALLDONE'})()
