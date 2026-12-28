// Shared navigation and reading aids for the static prototype.
const ltNames=['Juodasis strazdas','Didžioji zylė','Laukinis svirplys']
function pageAccess(){
 main.querySelectorAll('.aboutTable table').forEach(t=>{
  const headers=[...t.querySelectorAll('thead th')].map(e=>e.textContent)
  if(!headers.length)return
  t.querySelectorAll('tbody tr').forEach(row=>[...row.cells].forEach((cell,j)=>cell.dataset.column=headers[j]||''))
  t.classList.add('stackET')
 })
 const h=location.hash.split('?')[0]
 if(h==='#trial')document.querySelector('#trialData').insertAdjacentHTML('afterend','<button class="outline" onclick="window.print()">Print summary / Save PDF</button>')
}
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
 <h2>Privacy</h2><p>No ETERIS account is created. Plans are generated in this browser. Station owner messages are simulated. Language, theme and your answers about recordings are kept only in this browser. An answer leaves it only when you send it to the project yourself, as a public GitHub issue. Clear browser site data to remove everything. Delete downloaded files separately.</p>
 <p>GitHub Pages hosts this site. BirdWeather sends the readings and recordings of real stations, Open-Meteo the weather, and other providers the maps and images. Each of them receives a network request that can include your IP address, search terms or selected coordinates. Shared links can reveal the place you selected. Use a public place and keep private recordings and sensitive wildlife locations out of shared links and reports.</p>
 <h2>Accessibility and contact</h2><p>Use Tab to reach the station list, Escape to close map tools and arrow keys to adjust time. Audio and map imagery have limited text equivalents. Keyboard and screen reader testing is ongoing.</p>
 <p><a href="${aboutRepo}/issues/new">Contact the team via a public GitHub issue</a> to report a barrier or suggest a study. GitHub sign-in is required to post. Do not include personal data. A private contact channel is not available here.</p></article>`
}
