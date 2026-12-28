// ETERIS Field | MIT | Public SCK reading adapter. No server, no user keys.
function channelOf(s){
 const u=String(s.unit??'').toLowerCase().replace(/[µμ]/g,'u').replace(/[^a-z]/g,'')
 const desc=[s.name,s.title,s.description,s.metric].join(' ').toLowerCase()
 if(u==='ugm'&&/pm[ _.-]*2[ _.,-]?5(?![0-9])/.test(desc))return 'pm25'
 return ({lux:'light',lx:'light',dba:'sound'})[u]
}
function extractSCK(data,now){
 const sensors=data?.data?.sensors??data.sensors??[]
 let out={}
 for(const s of sensors){
  const u=String(s.unit??'').toLowerCase().replace(/[^a-z]/g,'')
  const k=channelOf(s)
  const stamp=s.last_reading_at??s.recorded_at??s.timestamp
  const t=Date.parse(stamp)
  if(!k||!/(Z|[+-]\d\d:\d\d)$/i.test(stamp)||!Number.isFinite(t)||t>now||now-t>86400000)continue
  if(!['number','string'].includes(typeof s.value)||!String(s.value).trim())continue
  const v=Number(s.value)
  if(!Number.isFinite(v)||k!=='sound'&&v<0)continue
  if(!out[k]||t>out[k].ms)out[k]={metric:k,unit:k==='light'?'lx':k==='pm25'?'µg/m³':'dB(A)',value:v,ms:t,time:new Date(t).toISOString(),method:'Smart Citizen sensor · unverified'}
 }
 return Object.values(out)
}
function connectSCK(form){
 const id=form.elements.station.value.trim()
 if(!/^[1-9][0-9]{0,9}$/.test(id))return false
 const out=form.querySelector('output'),url='https://smartcitizen.me/kits/'+id
 const direct=form.querySelector('a')
 direct.href=url;direct.hidden=false;direct.textContent='View station '+id+' on Smart Citizen';direct.classList.add("et-away")
 clearInterval(form.interval);form.seq=(form.seq||0)+1;let seq=form.seq
 async function poll(){
 if(!form.isConnected||form.seq!==seq){clearInterval(clock);return}
 out.textContent='Checking public measurements…'
 try{
 let res=await fetch('https://api.smartcitizen.me/v0/devices/'+id,{credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(12000)})
 if(!res.ok)throw Error()
 const payload=await res.json(),now=Date.now()
 let rows=extractSCK(payload,now)
 const sensors=payload?.data?.sensors??payload.sensors??[]
 for(const metric of ['light','sound','pm25']){
 if(rows.some(x=>x.metric===metric))continue
 const sensor=sensors.find(x=>channelOf(x)===metric)
 if(!sensor||!/^\d+$/.test(sensor.id))continue
 const day=n=>new Date(now+n*86400000).toISOString().slice(0,10)
 try{
 const history=await fetch('https://api.smartcitizen.me/v0/devices/'+id+'/readings?sensor_id='+sensor.id+'&rollup=1m&from='+day(-1)+'&to='+day(1),{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(12000)})
 const points=(await history.json()).readings
 const batch=extractSCK({sensors:points.map(([recorded_at,value])=>({recorded_at,value,unit:sensor.unit,name:sensor.name,title:sensor.title,description:sensor.description}))},Date.now())
 rows.push(...batch)
 }catch{}
 }
 if(form.seq!==seq)return
 out.textContent=rows.length?rows.map(r=>(r.metric==='pm25'?'PM2.5':r.metric)+'   '+r.value+' '+r.unit+'   ·   '+r.time.slice(0,16).replace('T',' ')+' UTC').join('\n'):'No PM2.5, light or sound readings with a verified sensor timestamp in the last 24 hours. Check the original station.'
 }catch{if(form.seq===seq)out.textContent='Public API unavailable here. Open the source station below.'}
 }
 let clock=form.interval=setInterval(poll,300000);poll();return false
}
function stationGuide(){
return '<details><summary>Assembly, placement and power</summary>'+
`<section class="guide"><small>01 / Print and position</small><h2>Bench test before field use</h2><p>Choose Standard for a nominal 120 × 120 × 55 mm housed kit. Compact is for dry fit tests. After a safety review, our proposed ground-level protocol uses 2 m above local ground, with a separate microphone 0.5–1 m to the side. Use the same height and direction across sites. This is a pilot convention. Record height, direction, obstructions and weather. Keep balconies and rooftops in separate groups. Check the fit and independent retention before mounting. The full English protocol is in README.md.</p>
<details><summary>What does each instrument measure?</summary><p>Smart Citizen Kit 2.3 provides light and sound. Use its SEN5X module for PM2.5. Keep the inlet clear. For the 2.4 GHz example use a separate compatible receiver and antenna away from the Wi-Fi transmitter. The printed frame does not contain this receiver. RTL-SDR Blog V4 alone does not cover this band.</p></details><details><summary>Power and connectivity</summary><p>Keep the SCK 2.3 battery connected and supply 5 V / 2 A via USB. A Raspberry Pi 4 needs a separate 5 V / 3 A supply. Keep power supplies and Pi indoors. Use 2.4 GHz Wi-Fi with internet or a mobile router with a data SIM. Without internet use local storage and sync later. A microSD card stores data and provides no connection.</p></details>
<details><summary>How can I identify birds?</summary><p>A sound level in dBA cannot identify a species. Use a separate 48 kHz mono microphone with wind protection and BirdNET-Go locally. Review detections alongside noise and valid recording time. Do not publish conversations or sensitive locations. Bird events stay on your computer unless you set up a separate integration.</p>${link('BirdNET-Go hardware','https://github.com/tphakala/birdnet-go/wiki/hardware')}</details></section>
</details>`
}

function stationPage(){
main.innerHTML=hero('Build / Existing equipment','Check a public station','Find a public Smart Citizen station near your site and enter its ID. Ask the operator before reusing data in a study.')+`<section class="guide"><small>Smart Citizen / Public API</small><p>View the latest available sound, light and PM2.5 readings. Sensors may differ between stations.</p>
<div class="row wrap">${link('Set up a kit','https://start.smartcitizen.me/','btn')}${link('Explore Smart Citizen','https://smartcitizen.me/kits/','outline')}</div>
<form onsubmit="return connectSCK(this)" style="display:grid;gap:14px;margin-top:20px"><div class="row wrap"><label>Public station ID <input required name="station" inputmode="numeric" pattern="[1-9][0-9]{0,9}" maxlength="10" placeholder="Station number"></label><button class="btn">Check readings</button></div><output style="white-space:pre-line;overflow-wrap:anywhere" aria-live="polite">Last 24 hours only · checks every 5 minutes while open · unverified observations</output><a target="_blank" rel="noopener" hidden></a></form></section>
<div class="section"><h2>Check a sensor or microphone</h2><p>See how loud it is around this device, or read a public station feed. Nothing is recorded or sent.</p><button class="btn" onclick="openDataInputs()">Open the check</button></div><div class="section"><h2>Can these readings help?</h2><p>Check where the sensor points, how recently it reported and whether the same device can keep measuring after the change. A station several streets away may describe a different environment.</p><div class="row wrap">${link('Plan a study','#network','btn')}${link('Build a station','#build','outline')}</div></div>`
}
