// Shared navigation and reading aids for the static prototype.
const ltNames=['Juodasis strazdas','Didžioji zylė','Laukinis svirplys']
const menuET=document.querySelector('.menuET')
function toggleET(open){
 menuET.setAttribute('aria-expanded',String(open))
 menuET.textContent=open?'Close':'Menu'
 document.querySelector('header').classList.toggle('expandedET',open)
}
menuET.onclick=()=>toggleET(menuET.getAttribute('aria-expanded')!=='true')
document.querySelector('#mainNav').addEventListener('click',()=>toggleET(false))
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&menuET.getAttribute('aria-expanded')==='true'){toggleET(false);menuET.focus()}
})
function pageAccess(){
 toggleET(false)
 const lt=location.hash==='#lt',lang=document.querySelector('.langET')
 lang.textContent=lt?'EN':'LT';lang.href=lt?'#home':'#lt';lang.lang=lt?'en':'lt'
 lang.setAttribute('aria-label',lt?'EN · English':'LT · Lietuviškai')
 if(lt)document.title='ETERIS · Lietuviškai'
 main.querySelectorAll('.aboutTable table').forEach(t=>{
  const headers=[...t.querySelectorAll('thead th')].map(e=>e.textContent)
  if(!headers.length)return
  t.querySelectorAll('tbody tr').forEach(row=>[...row.cells].forEach((cell,j)=>cell.dataset.column=headers[j]||''))
  t.classList.add('stackET')
 })
 if(['#day','#city','#insights','#tune','#library','#detections','#pilot','#local','#review','#actions','#trial','#study','#coverage'].includes(location.hash))main.insertAdjacentHTML('afterbegin','<div class="exampleET">Example · Simulated data</div>')
 if(['#network','#about'].includes(location.hash))main.insertAdjacentHTML('beforeend','<details class="scope"><summary>Do I need an account?</summary><p>No. Explore, listen, export data and make a plan without signing in. The <a href="#account">station owner demo</a> uses fictional data. Registration and private messages are not available.</p></details>')
 if(location.hash==='#trial')document.querySelector('#trialData').insertAdjacentHTML('afterend','<button class="outline" onclick="window.print()">Print summary / Save PDF</button>')
 if(location.hash==='#home'||!location.hash){
  const play=document.querySelector('#runHome')
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){
   play.textContent='Next hour'
   play.onclick=()=>homeMoment((idx(hour)+1)%24)
  }
 }
}
window.addEventListener('hashchange',()=>main.focus({preventScroll:true}))
function audioFeedback(audio){
 const status=document.createElement('p');status.setAttribute('role','status')
 audio.after(status)
 status.textContent='Press play to load this recording.'
 for(const [type,copy] of Object.entries({play:'Loading audio…',waiting:'Buffering…',playing:'Playing recording',pause:'Paused',ended:'Recording ended',error:'Recording unavailable.'})){
  audio.addEventListener(type,()=>{status.textContent=copy})
 }
}
function guidePage(){
 main.innerHTML=hero('ETERIS / Visitor guide','Using ETERIS','A student prototype by Marius A. and Mindaugas N. at KTU, Design for Sustainable Future. This is not an official monitoring service.')+
 `<article class="readET"><h2>Reading the data</h2>
 <p><b>Measured</b> · An instrument reported a value. A microphone records sound. The species name is an automatic suggestion, even with a high model score.</p>
 <p><b>Estimated</b> · A model combines observations and calculations for an area. CAMS estimates fine particles (PM2.5) up to 2.5 micrometres across. A street sensor can differ.</p>
 <p><b>Example</b> · Simulated values for learning. A reference clip teaches a call and cannot establish where it occurred.</p>
 <p>Satellite and radar images have their own scale and date. Missing reports do not mean wildlife is absent. UTC is a common clock across countries. <a href="#research">Research methods and sources</a></p>
 <h2>Privacy</h2><p>No ETERIS account is created. Plans are generated in this browser. Station owner messages are simulated. Theme preferences and saved example reviews may remain in site storage. Clear browser site data to remove them. Delete downloaded plans separately.</p>
 <p>GitHub Pages hosts this site. Map, search, weather, image and audio providers receive network requests that can include your IP address, search terms or selected coordinates. Shared Atlas links can reveal selected locations. Use a public place and keep private recordings and sensitive wildlife locations out of shared links and reports.</p>
 <h2>Accessibility and contact</h2><p>Use Tab to reach the station list, Escape to close map tools and arrow keys to adjust time. Audio and map imagery have limited text equivalents. Keyboard and screen reader testing is ongoing.</p>
 <p><a href="${aboutRepo}/issues/new">Contact the team via a public GitHub issue</a> to report a barrier or suggest a study. GitHub sign-in is required to post. Do not include personal data. A private contact channel is not available here.</p></article>`
}
function ltPage(){
 main.innerHTML=`<article lang="lt" class="readET lessonET"><small>ETERIS / Kauno pilotas</small>
 <h1>Ką girdime mieste?</h1><p>ETERIS yra atvira miesto ekologijos stebėjimo platforma. Kiekvienas gali klausytis pasaulio stotelių įrašų ir lyginti gyvūnų aktyvumą su triukšmu bei oro kokybe. Kaunas yra bandomasis miestas. Veikiančios ETERIS stotelės čia dar nėra.</p>
 <p>Paskyros nereikia. Stotelės valdymas tik imituojamas. <a href="#map">Pasaulio atlasas (EN)</a> · <a href="#radio">Įrašai (EN)</a></p>
 <p class="noticeET"><b>Measured</b> · išmatuota. <b>Estimated</b> · modelio įvertis. <b>Example</b> · mokomasis pavyzdys. Jei duomenų nėra, patikrink laikotarpį ir šaltinį. Tyla neįrodo, kad gyvūnų nėra.</p>
 <h2>45 minučių pamoka</h2>
 <p>5 min. Pasirinkite klausimą. Ar triukšmingoje vietoje paukščius sunkiau išgirsti?</p>
 <p>10 min. Paklausykite trijų pavyzdžių. Kuo skiriasi jų ritmas? Tai atskiri įrašai, o ne Kauno stebėjimai.</p>
 ${soundsET.map(([id,,latin,,place,who,file,license],i)=>`<section><b>${ltNames[i]}</b> · <i>${latin}</i>
 <audio aria-label="${ltNames[i]}" controls preload="metadata" src="wildlife/${id}.mp3"></audio>
 <small><a href="https://commons.wikimedia.org/wiki/File:${file}">${who}</a> · ${license?'<a href="https://creativecommons.org/licenses/by-sa/'+license+'/">CC BY-SA '+license+'</a>':'Viešoji sritis'} · <a href="wildlife/CREDITS.txt">Įrašo duomenys</a></small></section>`).join('')}
 <p>15 min. Palyginkite dvi vietas po 5 minutes. Žymėkite girdimus balsus ir foninį triukšmą. Neskaičiuokite balsų kaip atskirų paukščių.</p>
 <p>10 min. Aptarkite, kaip vėjas, eismas ar skirtingas paros laikas galėjo pakeisti rezultatą.</p>
 <p>5 min. Įvardykite vieną pastebėjimą ir ką reikėtų patikrinti pakartotinai.</p>
 <h2>Tyrimo planas</h2><p>Pradėkite nuo esamų duomenų. Jei jų trūksta, pasitarkite su vietos prižiūrėtoju. Nerašykite asmeninių duomenų. Planas lieka jūsų įrenginyje.</p>
 <form id="planLT">${['Tyrimo klausimas','Vieta A','Palyginimo vieta B','Data, laikas ir trukmė','Ką girdėjote A ir B?','Kas galėjo paveikti rezultatą?','Ką tikrinsite dar kartą?'].map(t=>'<label>'+t+'<input maxlength="180"></label>').join('')}
 <button class="btn">Atsisiųsti darbo lapą</button> <button type="button" class="outline" onclick="window.print()">Spausdinti</button></form></article>`
 main.querySelectorAll('audio').forEach(a=>a.onplay=()=>main.querySelectorAll('audio').forEach(b=>{if(a!==b)b.pause()}))
 $('#planLT').onsubmit=e=>{e.preventDefault();save('ETERIS-pamoka.txt','ETERIS · 45 min. pamoka\n\n'+[...main.querySelectorAll('.lessonET p,.lessonET label')].map(el=>el.textContent+(el.querySelector('input')?' · '+(el.querySelector('input').value||'____________________'):'')).join('\n\n'))}
}
