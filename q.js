(async()=>{setInterval(()=>{if(!document.querySelector('canvas'))o.textContent=log.slice(-14).join('\n')+'\nreq '+rq+' retry '+er+' t '+Math.round(performance.now()/1000)},1000);const o=document.getElementById('o'),W=ms=>new Promise(r=>setTimeout(r,ms)),log=[];let rq=0,er=0;const say=t=>{log.push(t);o.textContent=log.slice(-14).join('\n')+'\nreq '+rq+' retry '+er};
const J=async u=>{for(let k=0;k<12;k++){rq++;let r;try{r=await fetch(u,{signal:AbortSignal.timeout(20000)})}catch(e){er++;await W(1200);continue}if(r.status===429||r.status>=500){er++;await W(1200*(k+1));continue}if(!r.ok)throw Error(r.status+' '+u.slice(-80));try{return await r.json()}catch(e){er++;continue}}throw Error('429')};
const pool=async(n,L,f)=>{let i=0;await Promise.all(Array.from({length:n},async()=>{while(i<L.length){const x=L[i++];try{await f(x)}catch(e){say('ERR '+e.message)}await W(60)}}))};
const G='https://api.gbif.org/v1/occurrence/search?',BM='712dba38-74cc-4704-87c0-63d1bf8484bc';
const D={BM,BOP:'e2fb42ca-e408-4aa2-a7bd-a9bb4ddcc83a',LZ:'355b8ff9-7bd9-49c3-92af-f6741b8bd0cb',LA:'df50c722-070a-4c6a-a260-3a186ce72fe1',MG:'ebce3c1f-4307-4539-afb2-3876ec9ae737',CU:'88216808-1942-44ed-b059-b576bf79a28e',SP:'6850e626-46fd-4843-a391-2c06b069a940',MW:'66e0553e-75f6-49de-b614-22efd9fbf6e9',MA:'e347ea47-db3f-4c47-8771-ea562330382c',HG:'5124534e-2d9c-46b7-a857-e0012821526b',TU:'256134b5-93d9-4928-8a4f-aea0cb5b4182',CR:'299e7998-73f0-42ff-9fb7-d8a5a0cc44d1'};
const LIST=`BM|Grus grus|71.savimäe
BM|Grus grus|109.ivar
BM|Grus grus|178.ahja f.200150
BM|Ciconia nigra|20.toomas
BM|Ciconia nigra|13.priidu
BM|Ciconia nigra|15.raivo
BM|Pandion haliaetus|55.ilmar
BM|Pandion haliaetus|106.vadim
BM|Ciconia ciconia|92.zuri
BM|Ciconia ciconia|93.fortuna
BM|Ciconia ciconia|107.pavle
BM|Botaurus stellaris|131.bitt05
BM|Botaurus stellaris|134.bitt09
TU|Streptopelia turtur|r70578
TU|Streptopelia turtur|r70581
CR|Crex crex|e464123
CR|Crex crex|e464115
BOP|Asio flammeus|h215006
BOP|Circus aeruginosus|l177820
BOP|Circus pygargus|e186488
BOP|Circus pygargus|e491304
SP|Platalea leucorodia|b8453
CU|Numenius arquata|l201588
BM|Pandion haliaetus|95.kalle
BM|Pandion haliaetus|142.vova
BM|Ciconia nigra|12.pirsu
BM|Ciconia nigra|165.timmu.192596
BOP|Circus pygargus|e464119
MG|Ichthyaetus melanocephalus|e923804
LA|Larus fuscus|l930681
BM|Botaurus stellaris|133.bitt08
BM|Grus grus|158.ahja m.190568|2019-07-01,2020-12-31
HG|Circus aeruginosus|5325667|2014-07-01,2015-06-30
SP|Platalea leucorodia|b6926|2022-07-01,2023-06-30
CU|Numenius arquata|l178334|2022-07-01,2023-06-30
MG|Ichthyaetus melanocephalus|e951719|2022-07-01,2023-06-30
MW|Circus aeruginosus|l143457|2013-07-01,2014-06-30
LZ|Larus fuscus|l909887|2013-07-01,2014-06-30`.split('\n').map(l=>{const [d,sci,id,r]=l.split('|');return {d,sci,id,r}});
const info=[],kv={get:k=>{try{return JSON.parse(localStorage.getItem('gb-'+k))}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem('gb-'+k,JSON.stringify(v))}catch(e){say('full')}}};const pick=[...['45.karin','68.jaan','79.haage','50.magnus','81.mait','69.aadu'].map(id=>({d:'BM',sci:'Aquila pomarina',id})),...['75.tunne','27.tõnn','31.iti','49.sander','46.luule'].map(id=>({d:'BM',sci:'Aquila clanga',id})),...LIST];
const out=[];let done=0;
await pool(2,pick,async b=>{const ck=b.d+b.sci+b.id+(b.r||''),old=kv.get(ck);if(old){out.push(old);done++;return}
 const P=[];let name='',off=0,tot=1;while(off<tot&&off<15000){const f=await J(G+`datasetKey=${D[b.d]}&scientificName=${encodeURIComponent(b.sci)}&organismId=${encodeURIComponent(b.id)}${b.r?'&eventDate='+b.r:''}&limit=300&offset=${off}`);tot=f.count;off+=300;for(const r of f.results)if(r.decimalLatitude!=null&&r.eventDate){P.push([r.eventDate.slice(0,10),+r.decimalLatitude,+r.decimalLongitude]);name=name||r.organismName||''}await W(120)}
 const T={};for(const p of P)(T[p[0]]??=[]).push(p);const med=a=>[...a].sort((x,y)=>x-y)[a.length>>1],days=Object.keys(T).sort(),rows=days.map(k=>{const q=T[k],a=med(q.map(x=>x[1])),c=med(q.map(x=>x[2]));let m=1e9,z=q[0];for(const x of q){const e=Math.hypot(x[1]-a,(x[2]-c)*Math.cos(a/57.3));if(e<m){m=e;z=x}}return k.replace(/-/g,'')+' '+Math.round(z[1]*100)+' '+Math.round(z[2]*100)});
 const line=[b.d,b.sci,b.id,name,tot,P.length,rows.join(';')].join('|');out.push(line);kv.set(ck,line);done++;say(`${done}/${pick.length} ${b.sci} ${b.id} ${name} ${P.length}/${tot} d ${days.length} ${days[0]}..${days.at(-1)}`)});
window.TXT=info.join('\n')+'\n#####\n'+out.join('\n');
// The text as an image: gzip bytes, one byte in each colour channel
const gz=new Uint8Array(await new Response(new Blob([TXT]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());const w=600,h=Math.ceil((gz.length+8)/3/w)+1;const cv=document.createElement('canvas');cv.width=w;cv.height=h;cv.style.cssText='position:fixed;left:0;top:0;image-rendering:pixelated';const g=cv.getContext('2d',{colorSpace:'srgb'}),I=g.createImageData(w,h),B=new Uint8Array(gz.length+8);new DataView(B.buffer).setUint32(0,gz.length);new DataView(B.buffer).setUint32(4,gz.reduce((a,b)=>(a*31+b)>>>0,7));B.set(gz,8);for(let i=0,j=0;i<w*h;i++){I.data[i*4]=B[j++]||0;I.data[i*4+1]=B[j++]||0;I.data[i*4+2]=B[j++]||0;I.data[i*4+3]=255}g.putImageData(I,0,0);document.body.append(cv);o.textContent='';o.style.marginTop=h+20+'px';o.textContent='chars '+TXT.length+' gz '+gz.length+' rows '+h+' req '+rq+' retry '+er+'\n'+info.join('\n').slice(0,3500)+'\nALLDONE'})()
