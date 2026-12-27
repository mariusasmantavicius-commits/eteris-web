// ETERIS · species cards with a simplified world range map.
// Ranges are compiled by hand at country level from general published range maps (BirdLife, IUCN, eBird). They overstate and miss edges.
// Check the source before citing. Published range is not the same as what ETERIS stations observed.
const EU=['Portugal','Spain','France','Ireland','United Kingdom','Belgium','Netherlands','Germany','Switzerland','Austria','Italy','Denmark','Norway','Sweden','Finland','Poland','Czechia','Slovakia','Hungary','Slovenia','Croatia','Bosnia and Herz.','Serbia','Montenegro','Albania','Macedonia','Greece','Bulgaria','Romania','Moldova','Ukraine','Belarus','Lithuania','Latvia','Estonia','Kosovo','Luxembourg']
const SEASIA=['Myanmar','Thailand','Laos','Vietnam','Cambodia','Malaysia']
const CAMER=['Guatemala','Honduras','Nicaragua','Costa Rica','Panama','Belize','El Salvador']
const speciesInfo={
 'common blackbird':{latin:'Turdus merula',group:'Bird',iucn:'Least Concern',looks:'Males are black with an orange bill. Females are dark brown.',sound:'Rich, flute-like phrases, often at dawn and dusk.',where:'Gardens, parks and woods. Many Baltic birds leave in winter, some stay.',
  native:[...EU,'Turkey','Georgia','Armenia','Azerbaijan','Iran','Israel','Lebanon','Syria','Morocco','Algeria','Tunisia'],intro:['Australia','New Zealand'],regions:'Europe, North Africa and west Asia. Introduced in Australia and New Zealand.'},
 'great tit':{latin:'Parus major',group:'Bird',iucn:'Least Concern',looks:'Black head, white cheeks and a black stripe down a yellow belly.',sound:'A repeated two-note “tea-cher”, plus many calls.',where:'Woods, parks and gardens. Uses nest boxes. Mostly resident.',
  native:[...EU,'Russia','Turkey','Georgia','Armenia','Azerbaijan','Iran','Kazakhstan','Mongolia','China','North Korea','South Korea','India','Nepal','Morocco','Algeria','Tunisia',...SEASIA],regions:'Europe, north Africa, and across Asia. Japan has a closely related species.'},
 'field cricket':{latin:'Gryllus campestris',group:'Insect',iucn:'',looks:'A large black cricket with a big head.',sound:'A steady, far-carrying chirp from a burrow entrance, on warm evenings.',where:'Dry, sunny grassland. Patchy and locally rare.',
  native:['Portugal','Spain','France','Italy','Germany','Switzerland','Austria','Czechia','Slovakia','Hungary','Romania','Bulgaria','Greece','Poland','Ukraine','Morocco','Algeria','Tunisia','United Kingdom'],regions:'Southern and central Europe and north Africa. Very patchy.'},
 'large-billed crow':{latin:'Corvus macrorhynchos',group:'Bird',iucn:'Least Concern',looks:'A big black crow with a heavy, curved bill.',sound:'Loud, hoarse “kaa” calls.',where:'Cities, farmland and forest edges. Resident.',
  native:['Japan','China','South Korea','North Korea','India','Nepal','Bangladesh','Bhutan','Sri Lanka',...SEASIA,'Indonesia','Philippines'],regions:'East, south and south-east Asia.'},
 'eurasian tree sparrow':{latin:'Passer montanus',group:'Bird',iucn:'Least Concern',looks:'Chestnut cap, black cheek spot and a white collar.',sound:'Short, repeated chirps and chips.',where:'Towns, farmland and parks. Resident.',
  native:[...EU,'Russia','Turkey','Kazakhstan','Mongolia','China','Japan','South Korea','North Korea','India','Nepal',...SEASIA,'Indonesia','Philippines'],intro:['United States of America','Australia'],regions:'Europe and most of Asia. Small introduced groups in the United States and Australia.'},
 'brown-eared bulbul':{latin:'Hypsipetes amaurotis',group:'Bird',iucn:'Least Concern',looks:'Grey-brown with a shaggy crest and a pale ear patch.',sound:'Loud, sharp, repeated whistles and screeches.',where:'Parks, gardens and woods. Some move south in winter.',
  native:['Japan'],winter:['South Korea'],regions:'Mainly Japan. A few move south for winter.'},
 'swainson’s thrush':{latin:'Catharus ustulatus',group:'Bird',iucn:'Least Concern',looks:'Olive-brown with a buff eye-ring and a spotted chest.',sound:'Short whistled notes, often given by night migrants overhead.',where:'Breeds in northern forests. Migrates at night over cities in autumn.',
  breed:['Canada','United States of America'],winter:['Mexico',...CAMER,'Colombia','Venezuela','Ecuador','Peru','Brazil','Bolivia','Argentina','Paraguay'],regions:'Breeds in North America. Winters in Central and South America.'},
 'northern mockingbird':{latin:'Mimus polyglottos',group:'Bird',iucn:'Least Concern',looks:'Grey with white wing patches and a long tail.',sound:'Long songs that repeat each phrase several times and copy other birds.',where:'Parks, yards and edges. Sings at night in spring.',
  native:['United States of America','Mexico','Canada','Cuba','Haiti','Dominican Rep.','Bahamas'],regions:'United States and Mexico, plus the Caribbean.'},
 'fall field cricket':{latin:'Gryllus pennsylvanicus',group:'Insect',iucn:'',looks:'A black cricket of fields and lawns.',sound:'Steady chirps that speed up on warm nights.',where:'Fields and lawns. Most active in late summer and autumn.',
  native:['United States of America','Canada'],regions:'Eastern and central North America.'}
}
const rmLegend={native:['Found all year','rmNative'],breed:['Breeds','rmBreed'],winter:['Winters','rmWinter'],intro:['Introduced','rmIntro']}
const stationCountry={Kaunas:'Lithuania',Tokyo:'Japan','New York':'United States of America'}
function speciesKey(n){return String(n).toLowerCase().replace(/’/g,'’')}
function rangeGroup(list,cls,glow){
 return '<g class="'+cls+(glow?' rmGlowed':'')+'"'+(glow?' filter="url(#rmBlur)"':'')+'>'+list.filter(n=>worldPaths[n]).map(n=>'<path d="'+worldPaths[n]+'"/>').join('')+'</g>'
}
function speciesMap(sp){
 const groups=['intro','winter','breed','native'].filter(g=>sp[g]&&sp[g].length)
 const ring=Object.entries(worldCities).map(([n,[x,y]])=>'<g class="rmCity"><circle cx="'+x+'" cy="'+y+'" r="4"/><text x="'+(x+7)+'" y="'+(y+4)+'">'+n+'</text></g>').join('')
 return '<svg class="rmSvg" viewBox="0 25 1000 400" role="img" aria-label="World map. '+escET(sp.regions)+'"><defs><filter id="rmBlur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter></defs>'+
 '<rect class="rmSea" x="0" y="0" width="1000" height="500"/>'+
 '<g class="rmLand">'+Object.entries(worldPaths).filter(([n])=>n!=='Antarctica'&&n!=='Fr. S. Antarctic Lands').map(([,d])=>'<path d="'+d+'"/>').join('')+'</g>'+
 groups.map(g=>rangeGroup(sp[g],rmLegend[g][1],true)).join('')+
 groups.map(g=>rangeGroup(sp[g],rmLegend[g][1]+' rmCrisp',false)).join('')+ring+'</svg>'
}
function speciesBlock(name,city){
 const sp=speciesInfo[speciesKey(name)]
 if(!sp)return '<section class="speciesET"><p class="wrFine">No range map is prepared for this species yet.</p></section>'
 const cn=stationCountry[city]
 const inR=cn&&['native','breed','winter','intro'].find(g=>sp[g]&&sp[g].includes(cn))
 const where=!cn?'':inR?'The published range includes '+cn.replace(' of America','')+(inR==='winter'?' in winter.':inR==='breed'?' in the breeding season.':inR==='intro'?' as an introduced species.':'.'):'The published range does not include '+cn+'. Check the record before using it.'
 const legend=['native','breed','winter','intro'].filter(g=>sp[g]&&sp[g].length).map(g=>'<li><i class="'+rmLegend[g][1]+'"></i>'+rmLegend[g][0]+'</li>').join('')
 return '<section class="speciesET" aria-label="About '+escET(name)+'"><div class="spHead"><div><small>'+sp.group+(sp.iucn?' · IUCN '+sp.iucn:'')+'</small><h3>'+escET(name)+'</h3><em>'+sp.latin+'</em></div></div>'+
 '<div class="rmWrap">'+speciesMap(sp)+'<ul class="rmLegend">'+legend+'<li><i class="rmDot"></i>Demo station</li></ul></div>'+
 '<p class="spRegion"><b>Where in the world</b> '+sp.regions+'</p>'+
 (where?'<p class="spHere"><b>Here</b> '+where+'</p>':'')+
 '<dl class="spFacts"><div><dt>Looks</dt><dd>'+sp.looks+'</dd></div><div><dt>Sounds</dt><dd>'+sp.sound+'</dd></div><div><dt>Habitat and season</dt><dd>'+sp.where+'</dd></div></dl>'+
 '<p class="wrFine">Published range is simplified to whole countries and is not what ETERIS stations observed. Observed detections come from stations and are shown separately. Sources to check: BirdLife DataZone, IUCN Red List, eBird.</p></section>'
}

// Show the species card under the reference recording on Radio and Species sounds.
const soundETBase=soundET
soundET=function(i){
 soundETBase(i)
 const card=document.getElementById('soundCard');if(!card)return
 let host=document.getElementById('speciesHost')
 if(!host){host=document.createElement('div');host.id='speciesHost';const box=card.closest('.stationRadio,.playerET')||card.parentElement;box.insertAdjacentElement('afterend',host)}
 host.innerHTML=speciesBlock(soundsET[i][1],'Kaunas')
}
