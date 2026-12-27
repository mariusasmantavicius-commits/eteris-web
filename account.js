// ETERIS · Station owner area (prototype). Nothing is sent, stored or checked. Fictional station and requests.
let acct={signed:false,email:'',precision:'grid',contact:true,clips:false,licence:'CC BY 4.0',published:true,requests:[
 {id:1,ask:'Can you share a photo of the microphone position?',when:'Today 09:12',state:'new'},
 {id:2,ask:'Can you add a short field note about the site?',when:'Yesterday 18:40',state:'new'}]}
const acctWho=[
 ['Anyone exploring','No account','Browse the atlas, radio, library and coverage check. Download CSV.'],
 ['Station owner','Email sign-in link','Needed to manage a station, answer questions and choose what is public. No password.'],
 ['Researcher or reviewer','Optional','Needed only to mark a record as reviewed. An institution is not required. Reviews show who checked a record and when.'],
 ['City team','No account to read','Needed only to post a named contact for a planned change.']
]
function acctView(){
 main.innerHTML=hero('Contribute / Station owners','Manage your station','Choose what is public, answer questions and keep control of your data. This is a prototype. Nothing is sent or stored.')+
 `<div class="acctET">
 <section class="acctWho"><h2>Who needs an account?</h2>
 <div class="aboutTable" role="region" aria-label="Who needs an account" tabindex="0"><table><thead><tr><th scope="col">Who</th><th scope="col">Account</th><th scope="col">Why</th></tr></thead><tbody>${acctWho.map(r=>'<tr><th scope="row">'+r[0]+'</th><td>'+r[1]+'</td><td>'+r[2]+'</td></tr>').join('')}</tbody></table></div>
 <p class="wrFine">Public browsing stays open. A sign-in link by email avoids passwords and keeps the first step short. This choice needs testing with a station owner who is not a researcher.</p></section>
 <section id="acctBody">${acct.signed?acctDash():acctSign()}</section></div>`
}
function acctSign(){
 return `<form class="acctSign" onsubmit="return acctSignIn(event)"><small>Station owner sign-in · prototype</small><h2>Sign in with email</h2>
 <p>We would email a one-time link. There is no password to remember.</p>
 <label>Email<input id="acctEmail" type="email" autocomplete="email" placeholder="you@example.org" required></label>
 <button class="btn">Send sign-in link (simulated)</button>
 <p class="wrFine">Nothing is sent. The demo opens a fictional owner area for station ZAL-01.</p></form>`
}
function acctSignIn(e){
 e.preventDefault()
 acct.email=document.getElementById('acctEmail').value.trim()
 acct.signed=true
 document.getElementById('acctBody').innerHTML=acctDash()
 const h=document.getElementById('acctHead');if(h)h.focus()
 return false
}
function acctSignOut(){acct.signed=false;document.getElementById('acctBody').innerHTML=acctSign()}
function acctDash(){
 const open=acct.requests.filter(r=>r.state==='new').length
 return `<div class="acctDash"><div class="acctBar"><div><small>Signed in as ${escET(acct.email||'demo owner')} · fictional</small><h2 id="acctHead" tabindex="-1">Station ZAL-01 · Žaliakalnis courtyard</h2></div><button class="outline" onclick="acctSignOut()">Sign out</button></div>
 <div class="acctGrid">
 <section class="acctCard"><h3>Status</h3>
 <dl class="wrFacts"><div><dt>Published</dt><dd><span class="covPill cov-${acct.published?'covered':'unverified'}"><span aria-hidden="true">${acct.published?'✓':'?'}</span> ${acct.published?'Public':'Paused'}</span></dd></div>
 <div><dt>Last upload</dt><dd>14 Sep 2026, 06:50 local · 10 minutes ago</dd></div>
 <div><dt>Listening time, last 24 h</dt><dd>23.5 of 24 hours · one gap, 02:10–02:40</dd></div>
 <div><dt>Sensors</dt><dd>Microphone, noise level, 2.4 GHz receiver</dd></div></dl>
 <button class="outline" onclick="acct.published=!acct.published;document.getElementById('acctBody').innerHTML=acctDash()">${acct.published?'Pause publishing':'Publish again'}</button>
 <p class="wrFine">Pausing hides new records. It does not delete past ones. A pause shows as a gap, not as zero.</p></section>
 <section class="acctCard"><h3>Questions from visitors <span class="pill">${open} new</span></h3>
 <div id="acctInbox">${acctInbox()}</div></section>
 <section class="acctCard"><h3>What is public</h3>
 <label>Map location<select onchange="acct.precision=this.value"><option value="grid"${acct.precision==='grid'?' selected':''}>About 500 m area</option><option value="district"${acct.precision==='district'?' selected':''}>District only</option><option value="exact"${acct.precision==='exact'?' selected':''}>Exact point</option></select></label>
 <label class="acctCheck"><input type="checkbox"${acct.contact?' checked':''} onchange="acct.contact=this.checked"> Visitors can send questions. Your email stays hidden.</label>
 <label class="acctCheck"><input type="checkbox"${acct.clips?' checked':''} onchange="acct.clips=this.checked"> Share short audio clips of reviewed detections</label>
 <label>Data licence<select onchange="acct.licence=this.value"><option${acct.licence==='CC BY 4.0'?' selected':''}>CC BY 4.0</option><option${acct.licence==='CC0'?' selected':''}>CC0</option></select></label>
 <p class="wrFine">Do not point a microphone at private spaces. Speech must not be recorded or shared. Sensitive species locations stay hidden.</p></section>
 <section class="acctCard"><h3>Your data</h3>
 <p>Download everything you uploaded, or ask for it to be removed. Removal deletes records from public view. Copies others already downloaded stay under the licence you chose.</p>
 <div class="row wrap"><button class="outline" onclick="acctNote('Download is not part of this prototype.')">Download my data</button><button class="outline" onclick="acctNote('Deletion is not part of this prototype.')">Delete station</button></div><p id="acctNote" class="wrFine" role="status"></p></section>
 </div></div>`
}
function acctInbox(){
 return acct.requests.map(r=>'<div class="wrMsg'+(r.state==='new'?'':' owner')+'"><b>'+escET(r.when)+'</b><p>'+escET(r.ask)+'</p>'+
  (r.state==='new'?'<div class="row wrap"><button class="outline" onclick="acctReply('+r.id+',\'replied\')">Reply with a note</button><button class="outline" onclick="acctReply('+r.id+',\'declined\')">Decline</button></div>':'<small>'+(r.state==='replied'?'You replied (simulated). The sender sees your note and no email address.':'You declined. The sender is told you are not able to help.')+'</small>')+'</div>').join('')
}
function acctReply(id,st){const r=acct.requests.find(x=>x.id===id);r.state=st;document.getElementById('acctInbox').innerHTML=acctInbox()}
function acctNote(t){document.getElementById('acctNote').textContent=t}
