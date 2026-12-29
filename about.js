// ETERIS · About page. Text follows README.md, LICENSING.md and ROADMAP.md. Keep them in step.
const aboutRepo='https://github.com/mariusasmantavicius-commits/eteris-web'
const aboutStatus=[
 ['Map, real data','Works','Up to 36 cities at once, or any live station near a place you search for: bird, bat and insect calls, sound, light and weather. Many cities still have no station.'],
 ['Map, demonstration','Works · simulated','36 invented stations worldwide show how the network would look, with radio waves and other signals that real stations do not report yet.'],
 ['Listen','Works','Recordings from live stations, with a picture of the sound. Your answer stays in this browser unless you send it to the project.'],
 ['Patterns','Works','Compare two signals at a real station over 1, 7 or 14 days, or at a demonstration station over a year. Download the data and repeat the calculation.'],
 ['Worked example','Works','One question answered with real data from six stations.'],
 ['Field guide','Works','28 species, three reference recordings and today’s public recordings.'],
 ['Station files and equipment list','Works','Early frame designs and an equipment estimate. The exhibition model has no electronics.'],
 ['Live audio, accounts, messaging','Planned','Not built yet.']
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
 ['Offline demo','ETERIS-offline.zip','Follows the files inside','Snapshot of version 0.3.0'],
 ['Local recorder','station.py, STATION.txt','MIT and CC BY 4.0','Optional and private. Not part of the public demo'],
 ['Map library, typeface and world outline','vendor/leaflet, fonts, land-data.js','BSD-2-Clause, SIL OFL 1.1, public domain','Leaflet, Host Grotesk, Natural Earth'],
 ['Logo and identity artwork','eteris.svg, icons','Not licensed for reuse','Give independent deployments their own identity']
]
function aboutRows(rows){return rows.map(r=>'<tr>'+r.map((c,i)=>(i===0?'<th scope="row">':'<td>')+c+(i===0?'</th>':'</td>')).join('')+'</tr>').join('')}
function aboutView(){
 main.innerHTML=hero('About / ETERIS','About ETERIS','ETERIS is an open observatory for city air: birds, bats and insects, sound, light and radio waves, dust and weather. It shows them side by side, hour by hour, so that you can look for patterns between them. Anyone can explore or host a station.')+
 `<div class="aboutET"><p>KTU · Design for Sustainable Future · Student prototype. This is not an official monitoring service. <a href="#guide">Data, privacy and contact</a></p>
 ${eraBand(0)}
 <section class="aboutBlock"><small>01 / Why</small><h2>From a 1926 broadcast to a shared record</h2>
 <p>Lithuania’s first radio broadcast went out from Kaunas on 12 June 1926. Listeners abroad wrote back. A century later, ETERIS asks what we could learn by listening to cities and comparing notes.</p>
 <p>Interwar Kaunas modernism inspired the project. Freedom here means two things: people share knowledge across borders, and birds and insects have space to move through a city.</p>
 <div class="row wrap">${link('Kaunas modernism · UNESCO','https://whc.unesco.org/en/list/1661/')}${link('NODE design brief',aboutRepo+'/blob/main/NODE.md')}</div></section>
 <section class="aboutBlock" id="sitkunai"><small>02 / Radio and modernism</small><h2>A station built to reach further</h2>
 <p>The first Kaunas station stood on Vytautas Hill. Its signal did not reach the whole country, so a new one was planned at Sitkūnai, 17 km from the city. Architect Jonas Kovalskis designed its functionalist building.</p>
 <ul class="aboutList"><li><b>1926</b> The first programme goes out from Vytautas Hill.</li>
 <li><b>1938–1940</b> The Sitkūnai building goes up. War stops some of the equipment arriving, and the station does not open as planned.</li>
 <li><b>1950</b> The station starts broadcasting, now under Soviet rule.</li>
 <li><b>January 1991</b> Soviet forces seize broadcasting in Vilnius. Sitkūnai helps keep Lithuanian radio on air.</li></ul>
 <p>Sitkūnai was built to broadcast far. An ETERIS station would listen instead.</p>
 <div class="row wrap">${link('Sitkūnai architecture · AUTC','http://tarpukaris.autc.lt/en/search/object/1979/sitkunai-radio-station')}${link('Radio history · VLE (Lithuanian)','https://www.vle.lt/straipsnis/radijo-rysys-lietuvoje/')}${link('How Sitkūnai began · LRT (Lithuanian)','https://www.lrt.lt/naujienos/kultura/12/2944322/40-sekundziu-ir-zodziai-mes-gyvi-kaip-sitkunuose-atsirado-radijo-stotis')}</div></section>
 <section class="aboutBlock"><small>03 / Idea</small><h2>Use what already exists first</h2>
 <p>First ask what you can learn with data that already exists. Borrow or reuse equipment before you buy any. For example, a noise meter alone cannot tell you which bird called. Look for an existing acoustic station first. Two signals that move together do not show a cause.</p><figure><img src="dock.jpg" width="1100" height="787" loading="lazy" alt="${T('Early ETERIS station on a post','Ankstyvas ETERIS stotelės variantas ant stulpo')}"><figcaption class="soft">${T('An early design study. Its grille and proportions are being developed from interwar Kaunas radios and buildings.','Ankstyvas dizaino variantas. Jo grotelės ir proporcijos kuriamos remiantis tarpukario Kauno radijo aparatais ir pastatais.')}</figcaption></figure></section>
 <section class="aboutBlock"><small>04 / Status</small><h2>This is a prototype</h2>
 <p>The real-data map draws on external public networks. ETERIS stations and their readings are simulated. No permanent ETERIS station is broadcasting.</p>
 <div class="aboutTable" role="region" aria-label="Prototype status" tabindex="0"><table><thead><tr><th scope="col">Part</th><th scope="col">Status</th><th scope="col">What you get</th></tr></thead><tbody>${aboutRows(aboutStatus)}</tbody></table></div></section>
 <section class="aboutBlock"><small>05 / Plan a study</small><h2>Plan a study</h2>
 <ul class="aboutList"><li><b>Schools and residents</b> can plan a study. ${link('Plan a study','#network')}</li>
 <li><b>Station owners</b> can try the station management demo. ${link('Station owner demo','#account')}</li>
 <li><b>Researchers</b> can check sources and gaps. ${link('Research','#research')}</li>
 <li><b>Makers</b> can test the frame. ${link('Build','#build')}</li></ul>
 <div class="row wrap">${link('Open a GitHub issue',aboutRepo+'/issues','btn')}${link('How to contribute',aboutRepo+'/blob/main/CONTRIBUTING.md')}${link('Accessibility',aboutRepo+'/blob/main/ACCESSIBILITY.md')}</div></section>
 <section class="aboutBlock"><small>06 / Reuse</small><h2>Open and reusable</h2>
 <p>Software is MIT. Original documentation is CC BY 4.0. Recordings, maps and third-party material keep their own terms.</p>
 <details class="scope"><summary>What is urban airspace?</summary><p>It is the space between buildings, around trees and above rooftops. Sound travels through the air. Light and radio waves cross this space. Fine particles drift in it, and birds and insects move through it.</p><p>A sensor samples one position. A call or a camera detection tells us something was detected nearby. It cannot map a flight path or count individual animals.</p></details>
 <details class="scope"><summary>Who could use the network</summary><div class="aboutTable" role="region" aria-label="Participants and questions" tabindex="0"><table><thead><tr><th scope="col">Participant</th><th scope="col">A question they could investigate</th></tr></thead><tbody>${aboutRows(aboutUsers)}</tbody></table></div></details>
 <details class="scope"><summary>What each file is licensed under</summary><div class="aboutTable" role="region" aria-label="Release inventory" tabindex="0"><table><thead><tr><th scope="col">Material</th><th scope="col">Files</th><th scope="col">Terms</th><th scope="col">State</th></tr></thead><tbody>${aboutRows(aboutRelease)}</tbody></table></div></details>
 <div class="row wrap">${link('Reuse guide',aboutRepo+'/blob/main/LICENSING.md','btn')}${link('Recording credits','wildlife/CREDITS.txt')}${link('Source code',aboutRepo,'outline')}</div></section>
 <p class="aboutCredit">Co-creators · Marius A. &amp; Mindaugas N.<br>KTU Design Workshop · Design for Sustainable Future · Master’s Programme<br>Kaunas, Lithuania</p></div>`
}
