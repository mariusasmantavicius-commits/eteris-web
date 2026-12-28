// Historical context from model grids. Aggregate only complete UTC days.
const etHistory=(()=>{
 const day=86400000,iso=t=>new Date(t).toISOString().slice(0,10)
 const yesterday=()=>Math.floor(Date.now()/day)*day-day
 const sources=[
  {id:'pm2_5',label:'PM2.5',unit:'µg/m³',url:'https://air-quality-api.open-meteo.com/v1/air-quality',credit:'CAMS via Open-Meteo'},
  {id:'temperature_2m',label:'Temperature',unit:'°C',url:'https://archive-api.open-meteo.com/v1/archive',credit:'Historical Weather via Open-Meteo'}
 ]
 const site=p=>({lat:+p.lat,lon:+p.lon,name:String(p.name||'Selected place')})
 function panel(p,second){
  const pair=JSON.stringify(second?[site(p),site(second)]:[site(p)])
  return `<details class="etHist" data-places="${escET(pair)}">
  <summary>Compare historical periods</summary>
  <style>
  .etHist{--ha:#15544e;--hb:#b74017;min-width:0;overflow-wrap:anywhere;flex-shrink:0}
  html[data-theme="dark"] .etHist{--ha:#8addbf;--hb:#ffa080}
  .etHist summary{font-size:16px;font-weight:600;cursor:pointer;line-height:1.5}
  .etHist .obsBody{margin-top:12px}
  .etHist .obsFilters{grid-template-columns:repeat(auto-fit,minmax(min(145px,100%),1fr))}
  .etHist :is(input,select,label){min-width:0;width:100%;box-sizing:border-box}
  .etHist [hidden]{display:none}
  .etHist .ha{color:var(--ha)}.etHist .hb{color:var(--hb)}
  .etHist .hscrub{accent-color:var(--ha);min-height:36px;margin:0;padding:0;cursor:ew-resize}
  .etHist svg{display:block;width:100%;height:auto}
  .etHist .hdaily{display:grid;font:12px/1.6 var(--mono);letter-spacing:0}
  .etHist .hstatus:empty,.etHist .hresult:empty{display:none}
  </style>
  <div class="obsBody"><div class="obsFilters">
  <label>Completed UTC days<select name="days"><option value="7">Last 7</option><option value="30">Last 30</option><option value="365">Last 365</option><option value="0">Custom dates</option></select></label>
  ${second?'<label>Compare with<select name="mode"><option value="site">Second place</option><option value="prior">Previous period at A</option></select></label>':'<small>Compared with the preceding period of equal length.</small>'}
  </div>
  <div class="obsFilters hdates" hidden><label>From<input type="date" name="from" value="${iso(yesterday()-6*day)}" max="${iso(yesterday())}"></label><label>Through<input type="date" name="to" value="${iso(yesterday())}" max="${iso(yesterday())}"></label></div>
  <div class="hstatus" role="status"></div><div class="hresult"></div>
  <small class="obsSrc">Daily model estimates from <a href="https://open-meteo.com/en/docs/air-quality-api" target="_blank" rel="noopener">CAMS via Open-Meteo</a> and <a href="https://open-meteo.com/en/docs/historical-weather-api" target="_blank" rel="noopener">Open-Meteo Historical Weather</a>. These represent grid cells, not site measurements. CAMS can include archived forecast values. Recent weather may lag. Only days with 24 hourly values count. Gaps stay blank.</small>
  </div></details>`
 }
 function daily(hourly,key){
  const grouped=new Map()
  hourly.time.forEach((time,i)=>{
   const value=hourly[key][i]
   if(!Number.isFinite(value)||!/^\d{4}-\d\d-\d\dT([01]\d|2[0-3]):00$/.test(time))return
   const date=time.slice(0,10)
   if(!grouped.has(date))grouped.set(date,new Map())
   grouped.get(date).set(time,value)
  })
  return new Map([...grouped].map(([date,hours])=>[date,{hours:hours.size,value:hours.size===24?[...hours.values()].reduce((a,b)=>a+b,0)/24:null}]))
 }
 async function series(s,p,start,end,signal){
  const params=new URLSearchParams({latitude:p.lat,longitude:p.lon,start_date:iso(start),end_date:iso(end),hourly:s.id,timezone:'GMT'})
  try{
   const r=await fetch(s.url+'?'+params,{signal})
   if(!r.ok)throw Error()
   return daily((await r.json()).hourly,s.id)
  }catch{return null}
 }
 const x=(i,n)=>n===1?173:32+282*i/(n-1)
 const fmt=v=>Number.isFinite(v)?v.toFixed(1):'No data'
 function chart(s,a,b){
  const n=a.length,both=a.map((v,i)=>v!=null&&b[i]!=null?i:-1).filter(i=>i>=0)
  const mean=v=>both.reduce((sum,i)=>sum+v[i],0)/both.length
  const valid=a.concat(b).filter(Number.isFinite)
  if(!valid.length)return '<p>'+s.label+' · No complete days</p>'
  const min=Math.floor(Math.min(...valid)),max=Math.max(min+1,Math.ceil(Math.max(...valid)))
  const y=v=>9+75*(max-v)/(max-min)
  function line(v,k){
   const path=v.map((e,i)=>e==null?'':(i&&v[i-1]!=null?'L':'M')+x(i,n).toFixed(2)+' '+y(e).toFixed(2)).join('')
   const dots=v.map((e,i)=>e!=null&&v[i-1]==null&&v[i+1]==null?`<circle cx="${x(i,n)}" cy="${y(e)}" r="2" fill="currentColor"/>`:'').join('')
   return `<g class="${k?'hb':'ha'}"><path fill="none" stroke="currentColor" stroke-width="1.75" ${k?'stroke-dasharray="5 3"':''} d="${path}"/>${dots}</g>`
  }
  return `<div><b>${s.label} · ${s.unit}</b>
  <svg viewBox="0 0 320 96" role="img" aria-label="${s.label}, daily means. A solid, B dashed. Use the day slider to read values.">
  <g font-size="10" fill="currentColor"><text x="0" y="12">${max}</text><text x="0" y="87">${min}</text></g>
  <path d="M32 9H314M32 84H314" stroke="currentColor" opacity=".2"/>
  ${line(a,0)}${line(b,1)}<path class="hcursor" d="M0 3V90" stroke="currentColor" opacity=".65"/></svg>
  <small>${both.length?'A '+fmt(mean(a))+' · B '+fmt(mean(b))+' · Means over '+both.length+'/'+n+' paired days':'No paired days for a mean'}</small>
  <div class="hdaily" data-series="${s.id}"></div></div>`
 }
 function bind(){
  const root=document.querySelector('.etHist')
  if(!root||root.dataset.bound)return
  root.dataset.bound='1'
  const [a,b]=JSON.parse(root.dataset.places),q=sel=>root.querySelector(sel)
  const status=q('.hstatus'),result=q('.hresult'),dates=q('.hdates')
  let controller
  async function load(){
   controller?.abort()
   if(!root.open)return
   controller=new AbortController()
   const current=controller,signal=current.signal
   result.replaceChildren()
   const days=+q('[name=days]').value,other=q('[name=mode]')?.value==='site'
   dates.hidden=!!days
   const end=days?yesterday():Date.parse(q('[name=to]').value)
   const start=days?end-(days-1)*day:Date.parse(q('[name=from]').value)
   const n=(end-start)/day+1,prior=other?start:start-n*day
   if(!Number.isInteger(n)||n<1||n>366||end>yesterday()||prior<Date.parse('0001-01-01')){
    status.textContent='Choose 1 to 366 completed days, ending yesterday or earlier.';return
   }
   status.textContent='Loading historical models…'
   const timer=setTimeout(()=>current.abort(),25000)
   const data=await Promise.all(sources.map(async s=>{
    if(other)return Promise.all([series(s,a,start,end,signal),series(s,b,start,end,signal)])
    const both=await series(s,a,prior,end,signal)
    return [both,both]
   }))
   clearTimeout(timer)
   if(controller!==current||!root.isConnected||!root.open)return
   const failed=sources.filter((s,j)=>data[j].includes(null)).map(s=>s.label)
   status.textContent=failed.length?failed.join(', ')+' unavailable for these dates. Try another range.':''
   const ranges=[start,prior],places=[a,other?b:a],datesAt=k=>Array.from({length:n},(_,i)=>iso(ranges[k]+i*day))
   const datesBySide=[datesAt(0),datesAt(1)]
   const values=data.map(pair=>pair.map((map,k)=>datesBySide[k].map(date=>map?.get(date)?.value??null)))
   const hasValues=values.some(pair=>pair.some(arr=>arr.some(Number.isFinite)))
   result.innerHTML=`<div class="obsBody">${places.map((p,k)=>`<small class="${k?'hb':'ha'}"><b>${k?'B dashed':'A solid'} · ${escET(p.name)}</b><br>${datesBySide[k][0]} to ${datesBySide[k][n-1]}</small>`).join('')}
   ${other?'':'<small>Days align by position within each period.</small>'}
   ${sources.map((s,i)=>chart(s,...values[i])).join('')}
   ${hasValues?'<label>Day <output></output><input class="hscrub" type="range" min="1" max="'+n+'" value="'+n+'" '+(n===1?'disabled':'')+'></label><button type="button" class="outline">Download daily CSV</button>':''}</div>`
   if(!hasValues)return
   const scrub=q('.hscrub')
   function move(){
    const i=+scrub.value-1
    q('output').textContent=(i+1)+' of '+n+' · UTC'
    scrub.setAttribute('aria-valuetext',datesBySide.map(d=>d[i]).join(' and '))
    root.querySelectorAll('.hcursor').forEach(line=>line.setAttribute('transform','translate('+x(i,n)+' 0)'))
    sources.forEach((s,j)=>{
     const el=q('[data-series="'+s.id+'"]')
     if(el)el.innerHTML=values[j].map((v,k)=>`<span class="${k?'hb':'ha'}">${k?'B':'A'} · ${datesBySide[k][i]} · ${fmt(v[i])}${v[i]==null?'':' '+s.unit}</span>`).join('')
    })
   }
   scrub.oninput=move;move()
   result.querySelector('button').onclick=()=>{
    const rows=places.flatMap((p,k)=>datesBySide[k].map((date,i)=>{
     const row={series:k?'B':'A',place:p.name,latitude:p.lat,longitude:p.lon,date_utc:date,day_number:i+1}
     sources.forEach((s,j)=>{
      const map=data[j][k],key=j?'temperature_c':'pm25_ug_m3'
      row[key]=values[j][k][i]??''
      row[key+'_hours']=map?map.get(date)?.hours??0:''
      row[key+'_source']=s.credit
      row[key+'_status']=!map?'request failed':values[j][k][i]==null?'incomplete':'model daily mean'
     })
     return row
    }))
    obsDownload('eteris-models-'+iso(start)+'-'+iso(end)+'.csv',obsCsv(rows,Object.keys(rows[0])),'text/csv;charset=utf-8')
   }
  }
  root.addEventListener('toggle',load)
  root.querySelectorAll('select,input[type=date]').forEach(el=>el.addEventListener('change',load))
 }
 return {panel,bind}
})()
function historyPanel(p,second){return etHistory.panel(p,second)}
function historyBind(){etHistory.bind()}
