// Pair only readings with a common timestamp. No gap filling or significance claims.
function pearson(points){
 const n=points.length
 if(n<3)return null
 if(points.some(p=>!p.every(Number.isFinite))||[0,1].some(k=>points.every(p=>p[k]===points[0][k])))return null
 const mx=points.reduce((s,p)=>s+p[0],0)/n,my=points.reduce((s,p)=>s+p[1],0)/n
 let xx=0,yy=0,xy=0
 for(const [x,y] of points){xx+=(x-mx)**2;yy+=(y-my)**2;xy+=(x-mx)*(y-my)}
 const r=xy/Math.sqrt(xx*yy)
 return Number.isFinite(r)?Math.min(1,Math.max(-1,r)):null
}
function relationship(points,source){
 const r=pearson(points)
 return `<div class="association"><small>${source} · ${points.length} matched observations</small><p>${r===null?'No reliable pattern to describe.':Math.abs(r)<.1?'Little linear association in these pairs.':r>0?'These two signals tend to rise together.':'One signal tends to fall as the other rises.'} This cannot establish a cause.</p><strong>${r===null?'No estimate':"Pearson r = "+r.toFixed(2)}</strong><p>${r===null?'At least three matched pairs and variation in both series are needed.':'Positive values indicate a tendency to rise together. Negative values indicate opposite movement. Adjacent times can be related. Short series and shared daily cycles can produce misleading correlations.'}</p></div>`
}
function compareFeed(holder,data,now){
 const streams=new Map(),types=['sound','light','microwaves','birds','insects','pm25']
 for(const obs of data.observations){
 const v=recent({station:data.station,observations:[obs]},now)[0]
 if(!v)continue
 const k=types.indexOf(v.metric),time=Date.parse(v.time)
 if(!streams.has(k))streams.set(k,{method:v.method,values:new Map()})
 const stream=streams.get(k)
 if(stream.method!==v.method)stream.mixed=true
 stream.values.set(time,stream.values.has(time)?null:v.value)
 }
 const sets=[]
 for(const [k,a] of streams)for(const [j,b] of streams){
 if(j<=k||a.mixed||b.mixed)continue
 const rows=[...a.values].filter(([t,v])=>v!==null&&Number.isFinite(b.values.get(t))).sort((a,b)=>a[0]-b[0]).map(([t,v])=>[new Date(t).toISOString(),v,b.values.get(t)])
 if(rows.length>=3)sets.push({k,j,rows})
 }
 const section=document.createElement('section')
 holder.after(section);section.id='feedPairs'
 if(!sets.length){section.textContent='For a correlation, supply two metrics at three or more identical timestamps with consistent methods.';return}
 section.innerHTML='<label>Compare readings<select>'+sets.map(({k,j},i)=>'<option value="'+i+'">'+labels[k]+' × '+labels[j]+'</option>').join('')+'</select></label><div></div><button type="button" class="outline">Download matched readings</button>'
 const select=section.querySelector('select')
 select.value=String(Math.min(sets.length-1,feedChoice))
 select.onchange=()=>{
 feedChoice=+select.value
 const {k,j,rows}=sets[feedChoice]
 section.querySelector('div').innerHTML=relationship(rows.map(a=>a.slice(1)),'Station feed · unverified')+'<p>Check that both sensors cover the same intervals. A correlation cannot explain a cause.</p>'
 section.querySelector('button').onclick=()=>save('ETERIS-station-pairs.csv',['time_utc,'+labels[k]+' '+units[k]+','+labels[j]+' '+units[j]+',source,station,method_A,method_B',...rows.map(r=>r.join(',')+',unverified,'+[data.station,streams.get(k).method,streams.get(j).method].map(s=>'"'+("'"+s).replaceAll('"','""')+'"').join(','))].join('\n'))
 }
 select.onchange()
}
let feedChoice=0
function mapEvidence(out,times,results){
 const points=times.map(t=>results.map(r=>r.hours.get(t)))
 const same=points.every(([x,y])=>x===y)
 const d=document.createElement('details')
 d.innerHTML='<summary>Do the two PM2.5 series move together?</summary>'+(same?'<p>Both estimates are identical. These points may share the same model grid cell.</p>':relationship(points,'Regional model'))+'<p>Nearby locations can share model inputs. This cannot identify a street source or a wildlife effect.</p><button class="outline">Download hourly comparison</button>'
 d.querySelector('button').onclick=()=>save('ETERIS-regional-PM25.csv',['utc,A_ug_m3,B_ug_m3,A_lat,A_lon,B_lat,B_lon,source',...times.map((t,i)=>[new Date(t).toISOString(),...points[i],...[0,1].flatMap(j=>[atlasPlace(j).lat,atlasPlace(j).lon]),'CAMS via Open-Meteo'].join(','))].join('\n'))
 out.append(d)
}
function navigation(){
 const h=location.hash.slice(1)||'home'
 const groups=[['home','Home'],['map','Atlas','atlas','city','insights','day'],['radio','Radio','wildlife','live','library','detections','recorder','tune'],['build','Build a station'],['network','Plan a study','station','coverage','account','pilot','local','study','review','trial','actions'],['research','Research']]
 $('nav').innerHTML=groups.map(([id,title,...related])=>'<a '+(h===id||related.includes(h)?'class="active" aria-current="page"':'')+' href="#'+id+'">'+title+'</a>').join('')
 const pageset=['city','insights','day'].includes(h)?[['city','Places & dates'],['day','24-hour map'],['insights','Correlations']]:['network','station','coverage','account'].includes(h)?[['network','Plan a study'],['coverage','Coverage examples'],['station','Check a station'],['build','Build a station'],['account','Station owner demo']]:null
 if(pageset)main.insertAdjacentHTML('afterbegin','<div class="subnav">'+pageset.map(([id,name])=>'<a href="#'+id+'" '+(h===id?'aria-current="page"':'')+'>'+name+'</a>').join('')+(['network','station','coverage','account'].includes(h)?'<button class="inputLink" onclick="openDataInputs()">Connect a sensor</button>':'')+'</div>')
 document.title='Old version · ETERIS · '+({home:'Open Urban Ecological Observatory',map:'Atlas',city:'Compare',day:'24-hour map',insights:'Correlations',build:'Build a station',lt:'Lietuviškai',guide:'Visitor guide',network:'Plan a study',research:'Research',station:'Public station',coverage:'Coverage examples',about:'About ETERIS',account:'Station owner demo',trial:'Test a change',actions:'Review'}[h]||h.charAt(0).toUpperCase()+h.slice(1))
}

function effortPanel(){
 return `<section class="effortLab"><small>Field methods / interactive example</small><h2>Did the recorder run for the same amount of time?</h2>
 <p>Compare detections from two recordings. Count the same type of event at both sites. Exclude minutes lost to equipment failure.</p>
 <div class="effortPair">${['A','B'].map((l,i)=>`<fieldset><legend>Site ${l}</legend>
 <label>Events<input type="number" min="0" step="1" value="${i?9:12}" oninput="effortRates()"></label>
 <label>Valid minutes<input type="number" min="0" step="any" value="${i?30:60}" oninput="effortRates()"></label>
 <output aria-live="polite">${i?18:12} events/h</output></fieldset>`).join('')}</div>
 <p id="effortRead" role="status">B recorded fewer events but a higher rate per hour. This does not imply more animals.</p>
 <details><summary>What makes a fair comparison?</summary><p>Divide events by valid minutes and multiply by 60. Zero minutes means no observation. A valid recording with no detections has a rate of zero. Short samples are sensitive to chance events.</p>
 <p>Match the season, time relative to sunrise or sunset, habitat and weather. Review a sample for false and missed detections. If settings change, flag the break in the series.</p>
 <p><a href="https://pubs.usgs.gov/publication/70030031">Bird call detectability · USGS</a> · <a href="https://www.epa.gov/air-sensor-toolbox/air-sensor-collocation">Air sensor checks · EPA</a></p></details></section>`
}
function effortRates(){
 const results=all('.effortPair fieldset').map(el=>{
 const [a,b]=el.querySelectorAll('input'),events=a.valueAsNumber,minutes=b.valueAsNumber
 const rate=a.validity.valid&&b.validity.valid&&minutes>0?events*60/minutes:NaN
 el.querySelector('output').textContent=Number.isFinite(rate)?+rate.toFixed(2)+' events/h':'No estimate'
 return {events,rate}
 })
 const [a,b]=results
 $('#effortRead').textContent=results.some(r=>!Number.isFinite(r.rate))?'Enter whole event counts and positive recording times at both sites. Missing effort cannot be treated as zero detections.':(Math.abs(b.rate-a.rate)<.005?'Similar rates at this precision.':(a.rate>b.rate?'A':'B')+' has the higher rate per recorded hour.')+' These rates describe detection activity, not the number of animals.'
}
