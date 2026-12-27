function pathways(){
 return `<section class="missionET"><small>Join the observatory / Kaunas & beyond</small><h2>What can your community change?</h2>
 <p>Start with a question someone near you can answer. For example, does traffic noise make bird calls harder to detect at a school courtyard?</p>
 <div class="grid">${[
 ['Schools & residents','Host a study','Find a courtyard and a nearby reference site. Ask the caretaker about access, power and permissions.','Plan a school study',0],
 ['Cities & site managers','Test a change','Share existing readings, agree on a reversible trial and decide whether to keep it.','Plan a site trial',3],
 ['Fab Labs & radio clubs','Adapt a station','Help a host fit existing equipment, check radio interference and maintain the station.','Plan a build',1],
 ['Researchers & naturalists','Check the evidence','Define a detection, review a sample and flag weather or equipment changes that could explain the result.','Plan a review',2]
 ].map(([group,title,body,cta,k])=>box(group,title,body,'<button class="outline" onclick="startET('+k+')">'+cta+'</button>')).join('')}</div>
 <div class="row wrap strip">${link('Check coverage','#coverage')}${link('Check an existing station','#station')}${link('Build a station','#build')}${link('See the Kaunas pilot','#pilot')}</div></section>`
}
function startET(k){
 roleChoice=k;planTopic=k===1?2:1;airOrigin=null;location.hash='network'
}
function equipmentET(){return ` <details><summary>How do readings reach ETERIS?</summary><p>Smart Citizen sends readings over Wi-Fi to its platform. ETERIS can request recent public readings by station ID. A compatible HTTPS feed can be viewed privately. BirdNET-Go runs locally and the optional collector saves detection metadata to SQLite every 30 seconds. Local records stay on the host computer.</p><p>There is no shared ETERIS ingestion server yet. A future network would need operator consent, a common station ID, timestamps, quality checks and a policy for sensitive species and speech. Do not publish raw conversations.</p></details>`
}
function trialET(){
 return `<section class="guide"><small>Proposed pilot / no partners confirmed</small><h2>Two streets, one planned change</h2><p>Ask the city team for a planned change, such as a lower speed limit or a closed lane. Log sound and bird calls for seven days before and seven days after, at that street and at a similar street that stays the same.</p><p>Compare matching hours. A quieter street alone does not show a benefit for wildlife. The city team can keep, adjust or reverse the change.</p><div class="row wrap">${link('Try before and after','#trial','btn')}${link('Choose equipment','#build')}${link('See example detections','#detections')}</div></section>`
}
