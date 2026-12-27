// ETERIS · About page. Text follows README.md, LICENSING.md and ROADMAP.md. Keep them in step.
const aboutRepo='https://github.com/mariusasmantavicius-commits/eteris-web'
const aboutStatus=[
 ['Atlas','Works','Three simulated stations in Kaunas. Regional PM2.5, wind and temperature from public models for other cities.'],
 ['Check coverage','Works · simulated','Three labelled scenarios. Not a verified inventory of real stations.'],
 ['Radio','Works · simulated','Demo stations in Kaunas, Tokyo and New York with fictional detections. Reference recordings were made elsewhere.'],
 ['Library','Works · simulated','Sample detections you can filter and download as CSV.'],
 ['Build','Works','Design files, an equipment estimate and setup notes. The printed frame alone collects no data.'],
 ['Live station audio, worldwide ingestion, accounts, messaging, automatic publishing','Planned','No permanent ETERIS station is broadcasting.']
]
const aboutUsers=[
 ['Individual station owner','Which birds and insects are detected near my home at dawn, and how does that change through the year?'],
 ['Anyone exploring from home','Where else has this species been detected, and do the same patterns appear in cities in other countries?'],
 ['School biology class','Can our class build a local species library and compare the schoolyard with a nearby park over a term?'],
 ['Researcher working internationally','How do seasonal detections in Kaunas, Tokyo and New Orleans compare when we account for different recording schedules?'],
 ['Universities and ornithological societies','Can teams agree on a listening schedule, review uncertain identifications and study seasonal movement across cities?'],
 ['Municipalities, environmental organisations and urban designers','Where are conditions changing most, and what happened to sound levels and wildlife detections after a street redesign?']
]
const aboutRelease=[
 ['Website code','Root HTML, CSS, JavaScript and Python files','MIT','Working prototype'],
 ['Documentation','README, ROADMAP, NODE, AGENTS, START, STATION, feed specification, field audit, scientific evidence','CC BY 4.0','Current'],
 ['Station kit, 3D files','ETERIS-NODE-3D.zip','Notices in each file. Original mechanical designs: CERN-OHL-P-2.0','Earlier fit study. Not a final enclosure'],
 ['Station kit, full','ETERIS-NODE.zip','Notices in each file','Earlier fit study. No certified load or weather rating'],
 ['Reference recordings','wildlife/','Individual credits in wildlife/CREDITS.txt','Three clips, recorded elsewhere'],
 ['Offline demo','ETERIS-offline.zip','Follows the files inside','Snapshot. Not updated with the website'],
 ['Local recorder','station.py, STATION.txt','MIT and CC BY 4.0','Optional and private. Not part of the public demo'],
 ['Logo and identity artwork','eteris.svg, icons','Not licensed for reuse','Give independent deployments their own identity']
]
function aboutRows(rows){return rows.map(r=>'<tr>'+r.map((c,i)=>(i===0?'<th scope="row">':'<td>')+c+(i===0?'</th>':'</td>')).join('')+'</tr>').join('')}
function aboutView(){
 main.innerHTML=hero('About / ETERIS','Which birds and insects can you hear in a city, and what changes around them?','ETERIS is an open observatory of the urban air biome. It starts with birds and insects and compares what a microphone picked up with sound, weather and other conditions.')+
 `<div class="aboutET">
 <section class="aboutLead"><p><b>We are designing a global observatory.</b> Anyone can explore public records from any participating station, build a station independently or work with someone on the other side of the world.</p>
 <div class="row wrap">${link('Explore the atlas','#atlas','btn')}${link('Check coverage','#coverage','outline')}</div></section>
 <section class="aboutBlock"><small>01 / From broadcasting to listening</small><h2>From a 1926 broadcast to a shared record</h2>
 <p>On 12 June 1926 Lithuania’s first radio broadcast went out from Kaunas. Listeners abroad wrote back. A century later, ETERIS takes that exchange in a new direction. What could people discover if they listened to the air in other cities and compared notes?</p>
 <p>The project marks the 2026 centenary of Lithuanian radio and draws on interwar Kaunas modernism. We read freedom in two ways. People can share knowledge across borders. Birds and insects need space to move through a city. The ETERIS NODE takes its proportions and rhythm from period radios and buildings. These are design hypotheses, not a reconstruction.</p>
 <div class="row wrap">${link('Kaunas Regional State Archives','https://kaunas.archyvai.lrv.lt/lt/naujienos/lietuvos-radijui-100-50P/')}${link('Kaunas modernism · UNESCO','https://whc.unesco.org/en/list/1661/')}${link('NODE design brief',aboutRepo+'/blob/main/NODE.md')}</div></section>
 <section class="aboutBlock"><small>02 / The idea</small><h2>Use what exists. Measure what’s missing.</h2>
 <p>The first question is what we can learn with the data we already have. A school may already have weather data and a working recorder. If both cover the right place and hours, the class can start comparing. If a device logs only sound levels, it cannot identify a bird call, so the next step is to look for recordings or borrow a microphone before buying one.</p>
 <p>A detection carries its place, time, source and uncertainty wherever it appears. A radio-frequency reading describes the electromagnetic environment. It cannot tell us what an animal sounded like or show harm. Two signals moving together can suggest a question without showing a cause.</p></section>
 <section class="aboutBlock"><small>03 / Status</small><h2>What works today</h2>
 <p><b>This is a prototype.</b> No permanent ETERIS station is broadcasting. Readings and detections in Kaunas, Tokyo and New York are simulated and labelled as such.</p>
 <div class="aboutTable" role="region" aria-label="Prototype status" tabindex="0"><table><thead><tr><th scope="col">Part</th><th scope="col">Status</th><th scope="col">What you get</th></tr></thead><tbody>${aboutRows(aboutStatus)}</tbody></table></div></section>
 <section class="aboutBlock"><small>04 / Who could use it</small><h2>Who could use the network?</h2><p>These are proposed studies. A detection alone cannot show migration or abundance. A gap in recordings may reflect missing coverage.</p>
 <div class="aboutTable" role="region" aria-label="Participants and questions" tabindex="0"><table><thead><tr><th scope="col">Participant</th><th scope="col">A question they could investigate</th></tr></thead><tbody>${aboutRows(aboutUsers)}</tbody></table></div></section>
 <section class="aboutBlock"><small>05 / Take part</small><h2>Take part</h2>
 <ul class="aboutList"><li><b>Individuals and schools</b> can plan an observation and name someone who can maintain a station. ${link('Plan a study','#network')}</li>
 <li><b>Researchers</b> can review the evidence and suggest how to record missing data, observation effort or identification uncertainty. ${link('Methods','#research')}</li>
 <li><b>Makers and Fab Labs</b> can test how a removable mount fits different surfaces. ${link('Build','#build')}</li>
 <li><b>Municipalities and building managers</b> can name a local trend to investigate, a comparison site and a team that could use the findings.</li></ul>
 <p>To propose a study or report a problem, open a public issue. Use a broad location. Keep private contact details, unreviewed audio and sensitive species locations out of public posts.</p>
 <div class="row wrap">${link('Open a GitHub issue',aboutRepo+'/issues','btn')}${link('How to contribute',aboutRepo+'/blob/main/CONTRIBUTING.md')}${link('Accessibility',aboutRepo+'/blob/main/ACCESSIBILITY.md')}${link('Security',aboutRepo+'/blob/main/SECURITY.md')}${link('Code of conduct',aboutRepo+'/blob/main/CODE_OF_CONDUCT.md')}</div></section>
 <section class="aboutBlock"><small>06 / Open and reusable</small><h2>What you can reuse</h2>
 <p>Check the material you want to use. Software is MIT and original documentation is CC BY 4.0. Neither is a blanket licence for the whole project. Recordings, datasets, maps, PDFs and third-party material keep their own terms.</p>
 <div class="aboutTable" role="region" aria-label="Release inventory" tabindex="0"><table><thead><tr><th scope="col">Material</th><th scope="col">Files</th><th scope="col">Terms</th><th scope="col">State</th></tr></thead><tbody>${aboutRows(aboutRelease)}</tbody></table></div>
 <p class="aboutFine">Independent deployments should use their own name and identity and keep the required credits. Credit for the documentation: “ETERIS, Open Urban Ecological Observatory” by Marius A. and Mindaugas N.</p>
 <div class="row wrap">${link('Reuse guide',aboutRepo+'/blob/main/LICENSING.md','btn')}${link('Recording credits','wildlife/CREDITS.txt')}${link('Source code',aboutRepo,'outline')}</div></section>
 <p class="aboutCredit">Co-creators · Marius A. &amp; Mindaugas N.<br>KTU Design Workshop · Design for Sustainable Future · Master’s Programme<br>Kaunas, Lithuania</p></div>`
}

// Scripts load in order, so re-run the router once for pages that exist only in the last scripts.
if(["#about","#radio","#tune","#account"].includes(location.hash))route()
