// NOAA GMD fractional-year approximation. Standard horizon, civil twilight.
// Times in the illustrative day are local Kaunas clock hours, not live readings.
const sunDate=Date.UTC(2026,8,14),sunNames=['Night','Twilight','Daylight']
const sunKey='<div class="sunKey">'+sunNames.map((s,i)=>'<span><i class="sun'+i+'"></i>'+s+'</span>').join('')+'</div>'
const sunCache=new Map()
function solarSetup(t,lat,lon){
 const d=new Date(t),y=d.getUTCFullYear(),first=Date.UTC(y,0,1),rad=Math.PI/180
 const g=2*Math.PI*(t-first-43200000)/(Date.UTC(y+1,0,1)-first)
 const c=Math.cos,s=Math.sin
 const eq=229.18*(.000075+.001868*c(g)-.032077*s(g)-.014615*c(2*g)-.040849*s(2*g))
 const dec=.006918-.399912*c(g)+.070257*s(g)-.006758*c(2*g)+.000907*s(2*g)-.002697*c(3*g)+.00148*s(3*g)
 const a=s(lat*rad)*s(dec),b=c(lat*rad)*c(dec)
 return minutes=>{
 const elev=a+b*c((minutes+eq+4*lon-720)*rad/4)
 return elev>=s(-.833*rad)?2:elev>=s(-6*rad)?1:0
 }
}
const vilClock=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Vilnius',hour:'2-digit',hourCycle:'h23'})
function localSky(t,j){
 const key=t+'/'+j
 if(sunCache.has(key))return sunCache.get(key)
 const [,lon,lat]=sites[j],phase=solarSetup(t+43200000,lat,lon)
 const hours=Array.from({length:24},(_,h)=>{
 const offset=(+vilClock.format(t+Math.max(0,h-3)*3600000)-Math.max(0,h-3)+24)%24
 return Array.from({length:12},(_,m)=>phase((h-offset)*60+m*5+2.5))
 })
 sunCache.set(key,hours);return hours
}
function fractions(arr){
 const n=[0,0,0];for(const k of arr)n[k]++
 return n
}
function sunText(n){
 const total=n[0]+n[1]+n[2]
 return n.map((v,i)=>v?Math.round(v*100/total)+'% '+sunNames[i].toLowerCase():'').filter(Boolean).join(' · ')
}
function sunStrip(bins,letter='',picked=-1){
 return '<div class="skyRow">'+(letter?'<b>'+letter+'</b>':'')+'<div class="skyTrack">'+bins.map((n,i)=>'<span class="'+(picked===i?'sunPick':'')+'" title="'+sunText(n)+'">'+n.map((v,k)=>v?'<i class="sun'+k+'" style="flex:'+v+'"></i>':'').join('')+'</span>').join('')+'</div></div>'
}
function singleStrip(seq){
 const runs=[]
 for(const k of seq){
 if(runs.at(-1)?.k===k)runs.at(-1).length++
 else runs.push({k,length:1})
 }
 return '<div class="skyRow"><div class="skyTrack">'+runs.map(r=>'<span class="sun'+r.k+'" title="'+sunNames[r.k]+'" style="flex:'+r.length+'"></span>').join('')+'</div></div>'
}
function demoSky(j,h=-1,shift=0){
 const arr=localSky(sunDate,j),bins=arr.slice(shift).concat(arr.slice(0,shift))
 const flat=arr.flat(),rise=flat.indexOf(2),set=flat.lastIndexOf(2)+1
 const stamp=i=>clock(Math.floor(i/12)).slice(0,3)+String(i%12*5).padStart(2,'0')
 return '<div class="solar">'+sunKey+singleStrip(bins.flat())+
 '<div class="sunCaption"><span>14 Sep 2026 · local</span><span>Sunrise ≈ '+stamp(rise)+' · Sunset ≈ '+stamp(set)+'</span></div><div class="phaseNow"></div></div>'
}
function markSun(root,h,shift=0){
 const r=$(root);if(!r)return
 const phase=localSky(sunDate,site)[h]
 const phaseLabel=[...new Set(phase)].map(k=>k===1?(h<12?'Dawn':'Dusk'):sunNames[k]).join(' → ')
 const chosen=r.querySelector('.skyTrack')
 chosen.style.setProperty('--hourPos',((h+24-shift)%24+.5)*100/24+'%')
 chosen.classList.add('sunCursor')
 r.querySelector('.phaseNow').textContent=clock(h)+'–'+clock((h+1)%24)+' · '+phaseLabel
}
function periodSky(){
 const sets=sides.map((c,j)=>{
 const {start,n}=getSpan(c),bins=Array.from({length:periodRows[j].size},()=>[0,0,0])
 for(let day=0;day<n;day++){
 const t=start+day*dayMs
 localSky(t,c.s).forEach((a,h)=>{
 const k=profile||!c.p?h:c.p===3?new Date(t).getUTCMonth():day
 for(const v of a)bins[k][v]++
 })
 }
 return bins
 })
 const length=Math.max(...sets.map(a=>a.length))
 sets.forEach(b=>{while(b.length<length)b.push([0,0,0])})
 $('#periodSun').innerHTML=sunKey+sets.map((b,j)=>sunStrip(b,'AB'[j])).join('')+'<div class="sunCaption"></div><details><summary>How to read these strips</summary><p>Each column shows the share of clock time in daylight, civil twilight or night for the dates above. Select a time to see the breakdown. These estimates use a flat horizon and the same 24-hour local clock as the simulation. They do not measure cloud, building shade, lamp light or data coverage.</p></details>'
 $('#periodSun').sets=sets
}
function sunInspect(i){
 const el=$('#periodSun')
 if(!el?.sets)return
 el.querySelectorAll('.skyTrack').forEach(t=>Array.from(t.children).forEach((e,j)=>e.classList.toggle('sunPick',j===i)))
 el.querySelector('.sunCaption').innerHTML=el.sets.map((b,j)=>'<span>'+ 'AB'[j]+' · '+(b[i]?.some(Boolean)?sunText(b[i]):'No interval')+'</span>').join('')
}
function worldSky(times,single=false){
 return sunKey+(single?[0]:[0,1]).map(j=>{
 const {lat,lon}=atlasPlace(j)
 return sunStrip(times.map(t=>{
 const phase=solarSetup(t,lat,lon)
 return fractions(Array.from({length:12},(_,m)=>phase((t%86400000)/60000+m*5+2.5)))
 }),single?'':'AB'[j])
 }).join('')
}
