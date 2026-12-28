const periods=['Day','Week','Month','Year'],months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
const sides=[{s:0,p:2,y:2026,m:8,d:14},{s:1,p:2,y:2026,m:8,d:14}]
let activeSide=0,bin=18,profile=true,chartFocus=0,periodRows
const measuresAll=[0,1,2,5,3,4],enabled=new Set(measuresAll)
const dayMs=86400000
function getSpan(c){
 let start=Date.UTC(c.y,c.p===3?0:c.m,c.p>=2?1:c.d)
 if(c.p===1)start-=((new Date(start).getUTCDay()+6)%7)*dayMs
 const end=c.p<2?start+(c.p?7:1)*dayMs:Date.UTC(c.y+(c.p===3?1:0),c.p===3?0:c.m+1,1)
 const date=t=>new Date(t).toISOString().slice(0,10)
 return {start,n:(end-start)/dayMs,label:date(start)+(c.p?' – '+date(end-dayMs):'')}
}
function aggregate(c){
 const {start,n,label}=getSpan(c),size=profile||!c.p?24:c.p===3?12:n
 let sums=Array.from({length:6},()=>Array(size+1).fill(0)),counts=sums.map(a=>a.slice())
 for(let i=0;i<n;i++){
 let t=start+i*dayMs,date=new Date(t),month=date.getUTCMonth(),weekend=[0,6].includes(date.getUTCDay()),season=Math.cos((month-6)*Math.PI/6),day=t/dayMs
 for(let h=0;h<24;h++){
 const j=profile||!c.p?h:c.p===3?month:i
 for(let k=0;k<6;k++){
 let v=val(k,c.s,idx(h));if(v===null)continue
 let noise=Math.sin(day*31.23+k*15+h*.7+c.s*4)*.1+Math.sin(day*.73+k)*.11
 if(k===0)v+=(weekend?-4:0)+noise*12+(date.getUTCFullYear()-2025)*.8
 if(k===1)v=Math.max(0,v*(1+noise-season*.28)*(h<5&&c.s===1&&day>20200 ? .6:1))
 if(k===2)v+=noise*18+(weekend?-2:0)
 if(k===3||k===4)v=Math.round(v*(1+noise+season*(k===3?.34:.69)))
 if(k===5)v*=1+noise-season*.34+(weekend?-.12:0)
 let x=k===0||k===2?10**(v/10):v
 sums[k][j]+=x;counts[k][j]++;sums[k][size]+=x;counts[k][size]++
 }
 }
 }
 const rows=sums.map((a,k)=>a.map((v,j)=>!counts[k][j]?null:k===0||k===2?10*Math.log10(v/counts[k][j]):v/counts[k][j]))
 return {label,rows,size,counts,n}
}
const disp=v=>v==null?'N/A':v.toFixed(1)
function deltaAB(a,b){if(a==null||b==null)return 'N/A';const v=+(b-a).toFixed(1);return (v>0?'+':'')+v.toFixed(1)}
function periodView(){
 demo=true
 const savedLayers=layers
 layers=[0,3];atlas();layers=savedLayers
 $('.hero').outerHTML=`<div class="cityHead"><div><small>Kaunas / Simulated observations</small><h1>Compare places & periods</h1></div><div class="row wrap">${link('World atlas','#atlas','outline')}</div></div><p>Compare two places or return to one place at a different time. This example uses simulated data with no known sensor heights.</p>
 <section class="airAsk"><label>What would you like to investigate?<select id="airQuestion" onchange="chooseAir(this.value)">${options(airQuestions.map(a=>a[0]),airQuery)}</select></label><p id="airHint">${airQuestions[airQuery][3]}</p></section>`
 $('.tools').outerHTML='<div class="periodTabs"></div>'
 $('.columns').classList.add('periodMap','inCity')
 $('.timeline').remove()
 $('.panel').innerHTML='<div id="periodPick"></div>'
 $('.columns').nextElementSibling.nextElementSibling?.remove()
 $('.columns').insertAdjacentHTML('afterend',`<section class="periodReview"><div class="cityHead"><h2>Average patterns</h2><div class="tabs"><button id="prof" onclick="changeScale(true)">Average 24 h</button><button id="cal" onclick="changeScale(false)">Calendar</button></div></div><div id="seriesKey"></div><p id="reason"></p><div id="periodSun" class="solar"></div><div id="headTime"></div><input type="range" min="0" id="bucket" aria-label="Inspect time" oninput="inspectBin(+this.value)"><div id="periodCharts"></div><div class="row wrap strip"><button id="airStudy" ${airQuery?'':'hidden'} class="btn" onclick="airPlan()">Plan a field test</button><button class="outline" onclick="exportPeriod()">Download comparison CSV<span class="et-mark get" aria-hidden="true"></span></button>${link('Try a before and after study','#trial')}</div><details class="cityNote"><summary>How to read these averages</summary><p>All series are synthetic. Each simulated day has 24 equal hours. Weeks run Monday to Sunday. The mean profile groups matching local hours. The calendar groups by hour, day or month. Full-period figures weight valid hours equally. Sound uses energy averaging, and the 2.4 GHz receiver uses mean relative power at fixed settings. The other layers use arithmetic means. Gaps are excluded, never replaced with zero. Each row uses its own scale shared by A and B.</p><p>Bird calls and insect events are detections per hour. They cannot establish abundance, migration or cause. Check season, weather, microphone masking and camera visibility. Repeat on matched days at an unchanged comparison site before attributing differences to a local intervention.</p></details></section>`)
 $('#bucket').oninput=e=>inspectBin(+e.target.value)
 updatePeriods();place()
}
function changeScale(p){profile=p;bin=0;updatePeriods()}
function alterSide(j,k,v){
 activeSide=j
 const c=sides[j];c[k]=+v
 if(c.p<2)c.d=Math.min(c.d,new Date(Date.UTC(c.y,c.m+1,0)).getUTCDate())
 updatePeriods()
}
function periodControls(c,j){
 function pick(title,k,items){return `<label>${title}<select aria-label="${'AB'[j]} ${title}" onchange="alterSide(${j},'${k}',this.value)">${items.map(([v,t])=>`<option value="${v}" ${c[k]===v?'selected':''}>${t}</option>`).join('')}</select></label>`}
 return `<div class="periodSide"><button class="side${j}" aria-pressed="${activeSide===j}" onclick="activeSide=${j};drawControls()">${'AB'[j]} · ${activeSide===j?'Picking on map':'Pick on map'}</button><div class="sideInput">${pick('Site','s',sites.map(([n],i)=>[i,n]))}${pick('Period','p',periods.map((n,i)=>[i,n]))}</div><div class="sideInput">${pick('Year','y',[2024,2025,2026].map(y=>[y,y]))}${c.p<3?pick('Month','m',months.map((n,i)=>[i,n])):''}${c.p<2?pick(c.p?'Week of':'Day','d',Array.from({length:new Date(Date.UTC(c.y,c.m+1,0)).getUTCDate()},(_,i)=>[i+1,i+1])):''}</div><small>${periodRows[j].label}</small></div>`
}
function drawControls(){
 $('#periodPick').innerHTML=sides.map(periodControls).join('')+'<button class="outline" onclick="sides[1]={...sides[0],s:sides[1].s};updatePeriods()">Match B dates to A</button>'
 $('.legend').textContent='Select site '+ 'AB'[activeSide]+' · '+cityNames[chartFocus]+' · '+units[chartFocus]+' · SIM'
}
function toggleMeasure(k){
 airQuery=0;$('#airQuestion').value='0';$('#airHint').textContent=airQuestions[0][3];$('#airStudy').hidden=true
 if(k===-1)measuresAll.forEach(a=>enabled.add(a))
 else if(enabled.has(k)){if(enabled.size===1)return;enabled.delete(k)}
 else enabled.add(k)
 if(!enabled.has(chartFocus))chartFocus=[...enabled][0]
 updatePeriods()
}
function updatePeriods(){
 const same=sides[0].p===sides[1].p
 if(!same)profile=true
 periodRows=sides.map(aggregate)
 const size=Math.max(...periodRows.map(r=>r.size));bin=Math.min(bin,size-1)
 $('.periodTabs').innerHTML='<button onclick="toggleMeasure(-1)">All layers</button>'+measuresAll.map(k=>`<button aria-pressed="${enabled.has(k)}" onclick="toggleMeasure(${k})"><i style="background:${colors[k]}"></i>${cityNames[k]}</button>`).join('')
 drawControls()
 $('.pins').innerHTML=sites.map(([n,a,b],j)=>{
 const ids=[0,1].filter(t=>sides[t].s===j)
 return `<button class="pin ${ids.length?'sel':''}" style="${coord(a,b)}" onclick="alterSide(activeSide,'s',${j});activeSide=1-activeSide;drawControls()"><b>${ids.length?ids.map(t=>'AB'[t]+' '+disp(periodRows[t].rows[chartFocus].at(-1))).join('<br>'):'+'}</b><em>${n}</em></button>`
 }).join('')
 pressed($('#prof'),profile);pressed($('#cal'),!profile);$('#cal').disabled=!same
 $('#seriesKey').innerHTML=sides.map((c,j)=>`<span class="side${j}">${'AB'[j]} · ${sites[c.s][0]} / ${periodRows[j].label}</span>`).join('')
 $('#reason').textContent=(!same?'Different durations use the average 24-hour view. ':profile?'Compare the same local hour across both periods. ':'Calendar bins align by position within each period. ')+'Thicker lines mean higher values. B − A compares full-period averages.'
 periodSky();$('#bucket').max=size-1
 $('#periodCharts').innerHTML=measuresAll.filter(k=>enabled.has(k)).map(k=>{
 const [a,b]=periodRows.map(r=>r.rows[k].at(-1)),arr=periodRows.flatMap(r=>r.rows[k]).filter(v=>v!==null)
 const lo=k===2?-100:k===0?30:0,hi=Math.max(...arr,lo+1)
 return `<article><div class="chartHead"><button aria-pressed="${k===chartFocus}" onclick="chartFocus=${k};updatePeriods()"><i style="background:${colors[k]}"></i>${cityNames[k]} · ${units[k]}</button><div>A ${disp(a)} &nbsp; B ${disp(b)} &nbsp; <b>B − A &nbsp;${deltaAB(a,b)}</b></div></div><div class="twinChart">${Array.from({length:size},(_,i)=>`<button aria-label="${binName(i)} · ${periodRows.map((r,j)=>'AB'[j]+' '+disp(i<r.size?r.rows[k][i]:null)).join(' / ')} ${units[k]}" title="${binName(i)}" onclick="inspectBin(${i})">${periodRows.map(r=>{const v=i<r.size?r.rows[k][i]:null;return v===null?'<span class="noBin"></span>':'<span style="height:'+(5+88*lineWidth(v,lo,hi))+'%"></span>'}).join('')}</button>`).join('')}</div>
 <div class="chartFoot"><span>${lo} … ${hi.toFixed(1)} ${units[k]}</span><b data-val="${k}"></b><span>Valid hours · ${periodRows.map(r=>r.counts[k].at(-1)+'/'+(24*r.n)).join(' · ')}</span></div></article>`
 }).join('')
 inspectBin(bin)
}
function binName(i){return profile||!sides[0].p?clock(i):sides[0].p===3?months[i]:sides[0].p===1?['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i]:'Day '+(i+1)}
function inspectBin(i){
 sunInspect(i)
 bin=i;$('#bucket').value=i;$('#bucket').setAttribute('aria-valuetext',binName(i))
 $('#headTime').innerHTML='<span>'+binName(0)+'</span><strong>'+binName(i)+'</strong><span>'+binName(+$('#bucket').max)+'</span>'
 all('.twinChart').forEach(el=>Array.from(el.children).forEach((b,j)=>b.classList.toggle('picked',i===j)))
 all('[data-val]').forEach(el=>el.textContent=binName(i)+' · '+periodRows.map((r,j)=>'AB'[j]+' '+disp(i<r.size?r.rows[+el.dataset.val][i]:null)).join(' / '))
}
function exportPeriod(){
 let lines=['source,series,site,dates,layer,unit,bin,mean,valid_hours']
 periodRows.forEach((r,j)=>enabled.forEach(k=>r.rows[k].forEach((v,i)=>lines.push(['simulation','AB'[j],sites[sides[j].s][0],r.label,cityNames[k],units[k],i===r.size?'Full period':binName(i),v??'',r.counts[k][i]].join(',')))))
 save('ETERIS-simulated-comparison.csv',lines.join('\n'))
}

const airQuestions=[
 ['Choose your own layers',[],0,'Select layers below. Set a site and dates for A and B, then read the charts below the map.'],
 ['Are fewer bird calls detected in louder hours?',[0,3],1,'Compare the morning peaks. Noise can hide calls from a microphone. Check recordings and listening time before interpreting a drop.'],
 ['Do insect events change after dusk?',[0,4],3,'Compare the same evening hours. Check temperature, sunset time and camera coverage. A change in counts can reflect weather as well as insect activity.'],
 ['Do noise and fine particles rise together?',[0,5],4,'Look for shared peaks. Check wind and traffic counts before attributing either pattern to vehicles.'],
 ['When do conditions and wildlife activity overlap?',[0,1,3,4],0,'Find hours when both conditions change. Test one change at a time and repeat the survey at an unchanged site.'],
 ['Do radio signal peaks repeat at both sites?',[2],2,'Compare the timing of 2.4 GHz peaks. Repeat with identical receiver gain, antenna and bandwidth. This cannot establish exposure or harm to wildlife.']
]
let airQuery=0
function chooseAir(i){
 airQuery=+i
 const [,keys,,hint]=airQuestions[airQuery]
 enabled.clear();(keys.length?keys:measuresAll).forEach(k=>enabled.add(k))
 chartFocus=[...enabled][0];profile=true
 $('#airHint').textContent=hint
 $('#airStudy').hidden=!airQuery
 updatePeriods()
}
function airPlan(){
 const a=sides[0],b=sides[1]
 chapterCity='Kaunas';planSpot=sites[a.s][0];planReference=sites[b.s][0]
 planWindow='Example dates · A '+periodRows[0].label+' / B '+periodRows[1].label+' · local time'
 planTopic=airQuestions[airQuery][2];roleChoice=null
 airOrigin={id:airQuery,key:JSON.stringify([chapterCity,planSpot,planReference,planWindow]),topic:planTopic,question:airQuestions[airQuery][0],hint:airQuestions[airQuery][3]}
 location.hash='network'
}
