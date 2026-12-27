let refHour=6,cityClock=null
const idx=h=>(h+12)%24,clock=h=>String(h).padStart(2,'0')+':00'
const cityNames=['Noise','Light','2.4 GHz','Bird calls','Insect detections','PM2.5']
function stopDay(){
 clearInterval(cityClock);cityClock=null
 if($('#playCity'))$('#playCity').textContent='Play 24 h'
}
function cityView(){
 demo=true
 layers=[layers.find(k=>[0,1,2,5].includes(k))??0,layers.find(k=>k===3||k===4)??3]
 atlas()
 $('.hero').outerHTML=`<div class="cityHead"><div><small>Kaunas · Simulated observations / 24 h</small><h1>Follow one day</h1></div>${link('World atlas','#atlas','outline')}</div>
 <p>Pick a site and move the time slider to compare local conditions with wildlife detections.</p>`
 $('.tools').outerHTML=`<div class="cityTools">${[['Environmental signal',[0,1,2,5]],['Wildlife activity',[3,4]]].map(([n,ids],j)=>`<div><small>${n}</small><div class="tabs">${ids.map(k=>`<button data-k="${k}" onclick="layers[${j}]=${k};renderCity()"><i style="background:${colors[k]}"></i>${cityNames[k]}</button>`).join('')}</div></div>`).join('')}</div>`
 $('.columns').classList.add('inCity')
 $('.timeline').innerHTML=`<div class="row wrap"><strong id="moment"></strong><button class="outline" id="playCity">Play 24 h</button></div><div id="traces"></div>
 <input id="cityHour" type="range" min="0" max="23" aria-label="Local hour">
 <div class="row tick"><span>00</span><span>06</span><span>12</span><span>18</span><span>23</span></div><small>Thicker = higher · orange = reference · outline = selected · dash = missing</small>`
 $('.panel').innerHTML=`<small>Compare two hours · simulation</small>
 <label>Study site<select id="citySite">${sites.map(([n],i)=>`<option value="${i}">${n}</option>`).join('')}</select></label>
 <label>Reference hour<select id="refTime">${Array.from({length:24},(_,i)=>`<option value="${i}">${clock(i)}</option>`).join('')}</select></label>
 <div id="changes"></div><div id="compareNearby"></div>`
 $('.columns').insertAdjacentHTML('afterend',`<section class="guide"><small>Field test / association ≠ cause</small><div id="checkCity"></div><div class="row wrap"><button class="btn" onclick="planTopic=({0:1,1:0,2:2,5:4})[layers[0]];chapterCity='Kaunas';planSpot=sites[site][0];planReference=sites[otherSite][0];planWindow=clock(refHour)+' and '+clock(idx(hour))+' local time';location.hash='network'">Plan a field test<span class="et-mark go" aria-hidden="true"></span></button><button class="outline" id="cityCSV">Download simulated day<span class="et-mark get" aria-hidden="true"></span></button></div></section>
 <details class="cityNote"><summary>Can we see migration here?</summary><p>Calls and camera events indicate local detections. One animal may trigger many events. Silence cannot establish absence. Migration requires independent evidence of movement. The available regional radar summaries cover other dates and areas, so they cannot be matched to these simulated hours.</p>${link('Regional radar evidence','#research')}</details>`)
 $('#citySite').onchange=e=>choose(+e.target.value)
 $('#refTime').onchange=e=>{refHour=+e.target.value;renderCity()}
 $('#cityHour').oninput=e=>setMoment(+e.target.value)
 $('#playCity').onclick=()=>{
 if(cityClock)return stopDay()
 hour=idx(0);renderCity();$('#playCity').textContent='Pause'
 cityClock=setInterval(()=>{hour=(hour+1)%24;renderCity();if(idx(hour)===23)stopDay()},850)
 }
 $('#cityCSV').onclick=()=>save('ETERIS-simulated-day.csv',['source,site,local_hour,'+layers.map(k=>cityNames[k]+' ('+units[k]+')').join(','),...sites.flatMap(([n],s)=>Array.from({length:24},(_,h)=>['simulation',n,clock(h),...layers.map(k=>val(k,s,idx(h)))].join(',')))].join('\n'))
 renderCity();place()
}
function setMoment(h){stopDay();hour=idx(h);renderCity()}
function renderCity(){
 const h=idx(hour),[m,w]=layers,now=clock(h),name=sites[site][0]
 if(site===otherSite)otherSite=(site+1)%3
 all('.cityTools button').forEach(b=>pressed(b,layers.includes(+b.dataset.k)))
 $('#citySite').value=site;$('#refTime').value=refHour;$('#cityHour').value=h;$('#cityHour').setAttribute('aria-valuetext',now)
 $('#moment').textContent=name+' / '+now
 $('.legend').textContent=now+' · '+layers.map(k=>cityNames[k]+' ('+units[k]+')').join(' / ')+' · SIM'
 $('.pins').innerHTML=sites.map(([n,a,b],j)=>`<button class="pin ${site===j?'sel':''}" style="${coord(a,b)}" onclick="choose(${j})"><b>${layers.map(k=>`<i style="background:${colors[k]}"></i>${fmt(val(k,j,hour))}`).join(' · ')}</b><em>${n}</em></button>`).join('')
 $('#traces').innerHTML=demoSky(site)+layers.map(k=>{
 const [lo,hi]=[[30,80],[0,50],[-100,-40],[0,30],[0,30],[0,40]][k]
 return `<div class="traceName"><span><i style="background:${colors[k]}"></i> ${cityNames[k]}</span> <b>${fmt(val(k,site,hour))} ${units[k]}</b></div><div class="pixels">${Array.from({length:24},(_,i)=>{
 const v=val(k,site,idx(i)),title=clock(i)+' · '+fmt(v)+' '+units[k]
 return `<button tabindex="-1" aria-label="${title}" title="${title}" class="${h===i?'current':''} ${i===refHour?'reference':''}" onclick="setMoment(${i})">${v===null?'N/A':`<span style="height:${5+88*lineWidth(v,lo,hi)}%;background:var(--inkLine)"></span>`}</button>`
 }).join('')}</div>`
 }).join('')
 markSun('#traces',h)
 const diff=(k,s)=>{let a=val(k,s,idx(refHour)),b=val(k,s,hour);return a===null||b===null?'N/A':(b>a?'+':'')+(b-a)}
 $('#changes').innerHTML=`<small>${clock(refHour)} to ${now} · ${name}</small>`+layers.map(k=>`<div class="delta"><b>${cityNames[k]}</b><strong>${diff(k,site)} ${units[k]}</strong><span>From ${fmt(val(k,site,idx(refHour)))} to ${fmt(val(k,site,hour))}</span></div>`).join('')+`<p>${h===refHour?'Move the slider to a different hour.':layers.some(k=>diff(k,site)==='N/A')?'Missing reading. No paired comparison.':'Compare the changes with a nearby site over the same hours.'}</p>`
 $('#compareNearby').innerHTML=`<label>Comparison site<select onchange="otherSite=+this.value;renderCity()">${sites.map(([n],j)=>j===site?'':`<option value="${j}" ${j===otherSite?'selected':''}>${n}</option>`).join('')}</select></label>`+layers.map(k=>`<p>${cityNames[k]} · <b>${diff(k,otherSite)} ${units[k]}</b></p>`).join('')
 $('#checkCity').innerHTML=`<h3>How could we test this pattern?</h3><p>${({0:'Repeat at the same hour on quieter and busier days. Check traffic and weather.',1:'Ask the site manager to trial a shorter lighting schedule after dark. Keep safety lighting unchanged and measure at a similar untreated site.',2:'Hold antenna position, bandwidth and gain fixed. Check receiver interference before considering any biological explanation. dBFS measures receiver level.',5:'Repeat particulate readings across days with comparable wind, humidity and traffic.'})[m]} ${w===3?'Check whether background noise masks calls and whether dawn changes calling rates.':'Keep camera sensitivity and observation duration fixed. Light may change detection as well as attraction.'} A single day cannot isolate a cause.</p>`
}
