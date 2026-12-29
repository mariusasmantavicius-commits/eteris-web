// ETERIS · worldwide demonstration network.
// Every station and value in this file is simulated. No ETERIS station is installed yet.
// Values follow simple, published relationships (sun height, rush hours, wind, season) so the
// interface can be tried as if the network were running. They are not evidence.
const LANG={now:'lt'}
const T=(en,lt)=>LANG.now==='lt'&&lt!=null?lt:en

// Three kinds of things share the air: life, waves, and particles with weather.
const GROUPS=[
 {id:'life',en:'Life',lt:'Gyvybė',signals:['birds','bats','insects']},
 {id:'waves',en:'Waves',lt:'Bangos',signals:['sound','light','rlow','rvhf','rwifi']},
 {id:'air',en:'Particles and weather',lt:'Dalelės ir oras',signals:['pm','temp','wind','rain']}
]
const SIG={
 birds:{en:'Bird calls',lt:'Paukščių balsai',unit:['calls/h','balsų/val.'],lo:0,hi:60,g:'life',d:0,up:['more bird calls','daugiau paukščių balsų'],down:['fewer bird calls','mažiau paukščių balsų'],what:['Calls a microphone picked up in one hour. One bird can call many times.','Balsai, kuriuos mikrofonas užfiksavo per valandą. Vienas paukštis gali atsiliepti daug kartų.']},
 bats:{en:'Bats',lt:'Šikšnosparniai',unit:['passes/h','kartų/val.'],lo:0,hi:40,g:'life',d:0,up:['more bats','daugiau šikšnosparnių'],down:['fewer bats','mažiau šikšnosparnių'],what:['Bats that flew past an ultrasonic microphone in one hour. Most of their calls are too high for people to hear.','Šikšnosparniai, per valandą praskridę pro ultragarsinį mikrofoną. Daugumos jų balsų žmogus negirdi.']},
 insects:{en:'Insects',lt:'Vabzdžiai',unit:['events/h','kartų/val.'],lo:0,hi:50,g:'life',d:0,up:['more insects','daugiau vabzdžių'],down:['fewer insects','mažiau vabzdžių'],what:['Insects heard or seen by a small camera in one hour.','Vabzdžiai, kuriuos per valandą išgirdo mikrofonas arba pamatė maža kamera.']},
 sound:{en:'Sound',lt:'Garsas',unit:['dB(A)','dB(A)'],lo:30,hi:80,g:'waves',d:0,up:['louder','garsiau'],down:['quieter','tyliau'],what:['How loud the place is. Traffic, wind and people all add to it.','Kiek vietoje garsu. Prisideda eismas, vėjas ir žmonės.']},
 light:{en:'Light',lt:'Šviesa',unit:['lx','lx'],lo:0,hi:5,log:1,g:'waves',d:0,up:['brighter','šviesiau'],down:['darker','tamsiau'],what:['Daylight and lamps together. The scale is compressed, because noon is thousands of times brighter than a lit street.','Dienos šviesa ir lempos kartu. Skalė suspausta, nes vidurdienis tūkstančius kartų šviesesnis už apšviestą gatvę.']},
 rlow:{en:'Radio, low band',lt:'Radijas, žemas dažnis',short:['50 kHz to 5 MHz','50 kHz–5 MHz'],unit:['dB','dB'],lo:-100,hi:-50,g:'waves',d:0,up:['stronger low-band radio','stipresnės žemo dažnio radijo bangos'],down:['weaker low-band radio','silpnesnės žemo dažnio radijo bangos'],what:['Radio waves from 50 kHz to 5 MHz, the range of old long and medium wave stations and of electrical noise. Relative receiver level.','Radijo bangos nuo 50 kHz iki 5 MHz. Tai senųjų ilgųjų ir vidutinių bangų stočių ir elektros triukšmo sritis. Santykinis imtuvo lygis.']},
 rvhf:{en:'Radio, 75 to 85 MHz',lt:'Radijas, 75–85 MHz',short:['75 to 85 MHz','75–85 MHz'],unit:['dB','dB'],lo:-100,hi:-50,g:'waves',d:0,up:['stronger 75 to 85 MHz radio','stipresnės 75–85 MHz bangos'],down:['weaker 75 to 85 MHz radio','silpnesnės 75–85 MHz bangos'],what:['Radio waves just below the FM broadcast band. Relative receiver level.','Radijo bangos šiek tiek žemiau FM transliacijų juostos. Santykinis imtuvo lygis.']},
 rwifi:{en:'Radio, 2.4 GHz',lt:'Radijas, 2,4 GHz',short:['2.4 GHz','2,4 GHz'],unit:['dB','dB'],lo:-100,hi:-50,g:'waves',d:0,up:['stronger 2.4 GHz radio','stipresnės 2,4 GHz bangos'],down:['weaker 2.4 GHz radio','silpnesnės 2,4 GHz bangos'],what:['The band used by Wi-Fi and Bluetooth. Relative receiver level.','Juosta, kurią naudoja „Wi-Fi“ ir „Bluetooth“. Santykinis imtuvo lygis.']},
 pm:{en:'Fine dust, PM2.5',lt:'Smulkios dulkės, PM2.5',unit:['µg/m³','µg/m³'],lo:0,hi:80,g:'air',d:0,up:['more fine dust','daugiau smulkių dulkių'],down:['less fine dust','mažiau smulkių dulkių'],what:['Particles smaller than 2.5 thousandths of a millimetre. Too small to see one by one.','Dalelės, mažesnės nei 2,5 tūkstantosios milimetro. Po vieną jų nematyti.']},
 temp:{en:'Temperature',lt:'Temperatūra',unit:['°C','°C'],lo:-20,hi:42,g:'air',d:1,up:['warmer','šilčiau'],down:['colder','šalčiau'],what:['Air temperature at the station.','Oro temperatūra prie stoties.']},
 wind:{en:'Wind',lt:'Vėjas',unit:['km/h','km/h'],lo:0,hi:50,g:'air',d:0,up:['windier','vėjuočiau'],down:['calmer','mažiau vėjo'],what:['Wind speed at the station.','Vėjo greitis prie stoties.']},
 rain:{en:'Rain',lt:'Lietus',unit:['mm/h','mm/val.'],lo:0,hi:8,g:'air',d:1,up:['more rain','daugiau lietaus'],down:['less rain','mažiau lietaus'],what:['Rain that fell in one hour.','Lietus, iškritęs per valandą.']}
}
const SIGS=Object.keys(SIG)
// A way of looking at the map: three separate signals side by side. They are never added together, because a bird call, a bat pass and an insect event are not the same kind of thing.
SIG.life={en:'All life',lt:'Visa gyvybė',unit:['',''],lo:0,hi:60,g:'life',d:0,what:['Birds, bats and insects side by side, each on its own scale.','Paukščiai, šikšnosparniai ir vabzdžiai greta, kiekvienas savo skalėje.']}
const LIFE=['birds','bats','insects']
// Signals that only real stations report. Their light and sound sensors are not calibrated, so they get their own entries.
SIG.species={en:'Species',lt:'Rūšys',unit:['species/h','rūšių/val.'],lo:0,hi:20,g:'life',d:0,up:['more species','daugiau rūšių'],down:['fewer species','mažiau rūšių'],what:['How many different species the computer named in one hour. This is not how many animals there were.','Kiek skirtingų rūšių kompiuteris atpažino per valandą. Tai nėra gyvūnų skaičius.']}
SIG.light_r={en:'Light',lt:'Šviesa',unit:['units','vnt.'],lo:0,hi:4.8,log:1,g:'waves',d:0,up:['brighter','šviesiau'],down:['darker','tamsiau'],what:['Light at the station in the sensor’s own units. Good for comparing hours at one place, not places with each other.','Šviesa prie stoties jutiklio vienetais. Tinka tos pačios vietos valandoms lyginti, bet ne vietoms tarpusavyje.']}
SIG.sound_r={...SIG.sound,unit:['dB','dB'],what:['Mean sound level of the hour. The sensor is not calibrated, so compare hours at one place, not places with each other.','Vidutinis valandos garso lygis. Jutiklis nekalibruotas, todėl lygink tos pačios vietos valandas, o ne vietas tarpusavyje.']}

// id, city EN, city LT, country EN, country LT, lat, lon, time zone, site type, busy 0..1, dust, species, yearly mean °C (when latitude alone would mislead)
const NET=[
['london','London','Londonas','United Kingdom','Jungtinė Karalystė',51.51,-.12,'Europe/London','park',.8,9,'blackbird tit swift housesp bee silvery'],
['berlin','Berlin','Berlynas','Germany','Vokietija',52.52,13.4,'Europe/Berlin','yard',.65,11,'blackbird tit swift bee cricket'],
['kaunas','Kaunas','Kaunas','Lithuania','Lietuva',54.9,23.9,'Europe/Vilnius','river',.45,10,'blackbird tit swift bee silvery',7],
['helsinki','Helsinki','Helsinkis','Finland','Suomija',60.17,24.94,'Europe/Helsinki','shore',.45,6,'blackbird tit swift bee',6],
['madrid','Madrid','Madridas','Spain','Ispanija',40.42,-3.7,'Europe/Madrid','roof',.75,11,'blackbird swift housesp cricket twospot'],
['rome','Rome','Roma','Italy','Italija',41.9,12.5,'Europe/Rome','park',.75,14,'blackbird tit swift cricket bee'],
['istanbul','Istanbul','Stambulas','Türkiye','Turkija',41.01,28.98,'Europe/Istanbul','shore',.9,20,'tit swift housesp pigeon bee'],
['cairo','Cairo','Kairas','Egypt','Egiptas',30.04,31.24,'Africa/Cairo','roof',.95,42,'bulbul housesp pigeon bee'],
['lagos','Lagos','Lagosas','Nigeria','Nigerija',6.52,3.38,'Africa/Lagos','street',.95,38,'bulbul pigeon twospot bee'],
['accra','Accra','Akra','Ghana','Gana',5.6,-.19,'Africa/Accra','school',.7,30,'bulbul pigeon twospot bee'],
['nairobi','Nairobi','Nairobis','Kenya','Kenija',-1.29,36.82,'Africa/Nairobi','park',.7,16,'hadada bulbul twospot bee',19],
['johannesburg','Johannesburg','Johanesburgas','South Africa','Pietų Afrika',-26.2,28.05,'Africa/Johannesburg','yard',.7,24,'hadada housesp myna bee twospot',16],
['capetown','Cape Town','Keiptaunas','South Africa','Pietų Afrika',-33.92,18.42,'Africa/Johannesburg','shore',.6,9,'hadada housesp pigeon bee'],
['newyork','New York','Niujorkas','United States','Jungtinės Valstijos',40.71,-74,'America/New_York','park',.9,9,'robin mockingbird housesp swainson fallcricket bee',13],
['chicago','Chicago','Čikaga','United States','Jungtinės Valstijos',41.88,-87.63,'America/Chicago','shore',.8,11,'robin housesp swainson fallcricket bee',10],
['neworleans','New Orleans','Naujasis Orleanas','United States','Jungtinės Valstijos',29.95,-90.07,'America/Chicago','yard',.6,9,'mockingbird robin housesp bee'],
['denver','Denver','Denveris','United States','Jungtinės Valstijos',39.74,-104.99,'America/Denver','school',.6,8,'robin housesp fallcricket bee',11],
['vancouver','Vancouver','Vankuveris','Canada','Kanada',49.28,-123.12,'America/Vancouver','park',.55,6,'robin swainson housesp bee',11],
['mexico','Mexico City','Meksikas','Mexico','Meksika',19.43,-99.13,'America/Mexico_City','roof',.95,22,'housesp pigeon bee',17],
['bogota','Bogotá','Bogota','Colombia','Kolumbija',4.71,-74.07,'America/Bogota','park',.8,16,'collared pigeon bee',14],
['lima','Lima','Lima','Peru','Peru',-12.05,-77.04,'America/Lima','roof',.85,28,'collared housesp bee',19],
['manaus','Manaus','Manausas','Brazil','Brazilija',-3.12,-60.02,'America/Manaus','river',.6,12,'kiskadee pigeon bee'],
['saopaulo','São Paulo','San Paulas','Brazil','Brazilija',-23.55,-46.63,'America/Sao_Paulo','park',.9,16,'rufous kiskadee housesp bee',20],
['buenosaires','Buenos Aires','Buenos Airės','Argentina','Argentina',-34.6,-58.38,'America/Argentina/Buenos_Aires','park',.75,13,'rufous kiskadee collared housesp bee'],
['santiago','Santiago','Santjagas','Chile','Čilė',-33.45,-70.67,'America/Santiago','school',.75,25,'collared housesp bee',15],
['delhi','Delhi','Delis','India','Indija',28.61,77.21,'Asia/Kolkata','roof',.95,62,'redvent myna koel housesp twospot',25],
['mumbai','Mumbai','Mumbajus','India','Indija',19.08,72.88,'Asia/Kolkata','shore',.95,36,'redvent myna koel housesp twospot'],
['singapore','Singapore','Singapūras','Singapore','Singapūras',1.35,103.82,'Asia/Singapore','park',.75,14,'koel treesp myna bee'],
['jakarta','Jakarta','Džakarta','Indonesia','Indonezija',-6.2,106.85,'Asia/Jakarta','street',.95,38,'treesp pigeon bee'],
['shanghai','Shanghai','Šanchajus','China','Kinija',31.23,121.47,'Asia/Shanghai','river',.85,30,'treesp pigeon bee',17],
['seoul','Seoul','Seulas','South Korea','Pietų Korėja',37.57,126.98,'Asia/Seoul','park',.85,19,'treesp bbulbul cicada bee',12],
['tokyo','Tokyo','Tokijas','Japan','Japonija',35.68,139.65,'Asia/Tokyo','park',.85,10,'crow treesp bbulbul cicada bee',16],
['perth','Perth','Pertas','Australia','Australija',-31.95,115.86,'Australia/Perth','yard',.45,7,'lorikeet magpie bee',18],
['melbourne','Melbourne','Melburnas','Australia','Australija',-37.81,144.96,'Australia/Melbourne','park',.6,7,'lorikeet magpie myna bee',15],
['sydney','Sydney','Sidnėjus','Australia','Australija',-33.87,151.21,'Australia/Sydney','shore',.65,7,'lorikeet magpie myna bee',18],
['auckland','Auckland','Oklandas','New Zealand','Naujoji Zelandija',-36.85,174.76,'Pacific/Auckland','school',.5,6,'tui blackbird housesp myna bee',15]
].map((r,i)=>({id:r[0],en:r[1],lt:r[2],cen:r[3],clt:r[4],lat:r[5],lon:r[6],tz:r[7],site:r[8],busy:r[9],dust:r[10],sp:r[11].split(' '),mean:r[12],n:i+1,seed:i*7919+31}))
const SITES={park:['Park','Parkas'],yard:['Courtyard','Kiemas'],river:['Riverside','Prie upės'],shore:['Waterfront','Prie vandens'],roof:['Rooftop','Stogas'],street:['Street','Gatvė'],school:['School','Mokykla']}
const netBy=id=>NET.find(s=>s.id===id)||(typeof REAL!=='undefined'?REAL.st[id]:undefined)
const cityName=s=>T(s.en,s.lt),countryName=s=>T(s.cen,s.clt)

const HOUR=36e5
const hourNow=()=>Math.floor(Date.now()/HOUR)-1 // last completed hour
function netRnd(a,b){let t=Math.imul(a^0x9E3779B9,0x85EBCA6B)^Math.imul(b+0x7F4A7C15|0,0xC2B2AE35);t^=t>>>15;t=Math.imul(t,0x2C1B3C6D);t^=t>>>12;t=Math.imul(t,0x297A2D39);t^=t>>>15;return(t>>>0)/4294967296}
// smooth random curve that changes over `span` hours
function netWave(seed,h,span){const x=h/span,i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return netRnd(seed,i)*(1-u)+netRnd(seed,i+1)*u}
// UTC offset of a place during hour h. Summer time starts and ends inside the year, so today's offset is not enough.
const tzFmt={},tzTab={}
function tzRaw(tz,h){
 const f=tzFmt[tz]??=new Intl.DateTimeFormat('en-GB',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'})
 const p=Object.fromEntries(f.formatToParts(new Date(h*HOUR)).map(x=>[x.type,x.value]))
 return (Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute)-h*HOUR)/HOUR
}
function tzAt(tz,h){
 const t=tzTab[tz]??={},w=Math.floor(h/168);let a=t[w]
 if(a===undefined){
  const x=tzRaw(tz,w*168),y=tzRaw(tz,w*168+168)
  if(x===y)a=x;else{let lo=w*168,hi=lo+168;while(hi-lo>1){const m=(lo+hi)>>1;tzRaw(tz,m)===x?lo=m:hi=m}a=[hi,x,y]}
  t[w]=a
 }
 return typeof a==='number'?a:h>=a[0]?a[2]:a[1]
}
const tzOffset=(s,h)=>tzAt(s.tz,Math.floor(h))
const localHour=(s,h)=>(((h+tzOffset(s,h))%24)+24)%24
const localDate=(s,h)=>new Date((h+tzOffset(s,h))*HOUR)
const localDay=(s,h)=>Math.floor((h+tzOffset(s,h))/24)
const pad2=n=>String(n).padStart(2,'0')
const localClock=(s,h)=>{const d=localDate(s,h);return pad2(d.getUTCHours())+':'+pad2(d.getUTCMinutes())}
function sunHeight(s,h){ // degrees above the horizon in the middle of the hour
 const r=Math.PI/180,d=new Date(h*HOUR),day=(d-Date.UTC(d.getUTCFullYear(),0,0))/864e5
 const dec=-23.44*Math.cos(2*Math.PI*(day+10)/365)*r,ha=(((h+.5)%24)*15+s.lon-180)*r
 return Math.asin(Math.sin(s.lat*r)*Math.sin(dec)+Math.cos(s.lat*r)*Math.cos(dec)*Math.cos(ha))/r
}
// Where day meets night at hour h, as [lon, lat] points, and the pole that is dark.
function nightLine(h){
 const r=Math.PI/180,d=new Date(h*HOUR),day=(d-Date.UTC(d.getUTCFullYear(),0,0))/864e5
 let dec=-23.44*Math.cos(2*Math.PI*(day+10)/365);if(Math.abs(dec)<.6)dec=.6*(dec<0?-1:1)
 const p=[];for(let x=-300;x<=300;x+=3)p.push([x,Math.atan(-Math.cos((((h+.5)%24)*15+x-180)*r)/Math.tan(dec*r))/r])
 return {p,pole:dec>0?-85:85}
}
const bump=(x,c,w)=>Math.exp(-((x-c)**2)/(2*w*w))
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const netMemo=new Map()
function netHour(s,h){
 const key=s.id+h;let v=netMemo.get(key);if(v)return v
 const lh=localHour(s,h),d=localDate(s,h),wd=d.getUTCDay(),weekend=wd===0||wd===6
 const elev=sunHeight(s,h),before=sunHeight(s,h-1),after=sunHeight(s,h+1),rising=after>before
 const day=(d-Date.UTC(d.getUTCFullYear(),0,0))/864e5
 const cloud=netWave(s.seed+1,h,34),wet=clamp((cloud-.66)*3.2,0,1)*(.4+netRnd(s.seed+2,h))

 // warm season is +1 at midsummer
 const season=Math.cos(2*Math.PI*(day-200)/365)*(s.lat>=0?1:-1),polar=Math.abs(s.lat)/60
 const dry={cairo:.04,lima:.03,delhi:season>0?1:.08,mumbai:season>0?1.3:.02,lagos:season>0?.25:.7,accra:season>0?.2:.6}[s.id]??1,wetD=wet*dry
 const rain=wetD>.12?+(wetD*wetD*7).toFixed(1):0
 const mean=s.mean??27-.32*Math.max(0,Math.abs(s.lat)-8)
 const temp=mean+season*13*Math.min(1,polar*1.1)+4.2*Math.cos((lh-15)/24*2*Math.PI)+(netWave(s.seed+3,h,60)-.5)*7-rain*.4
 const wind=clamp(3+22*netWave(s.seed+4,h,28)**1.7+4*bump(lh,15,4)+netRnd(s.seed+5,h)*4,0,60)
 const rush=(weekend?.35:1)*(bump(lh,8,1.3)+bump(lh,17.7,1.7))+(weekend?.55:.5)*bump(lh,13.5,3.6)
 const traffic=clamp(rush+.06,0,1.15)*s.busy
 const sound=36+27*traffic+wind*.13+rain*1.1+netRnd(s.seed+6,h)*3
 const lampOn=elev<-1,lamp={street:26,roof:9,school:7,yard:6,shore:8,park:3,river:5}[s.site]
 const light=elev>-6?Math.max(lampOn?lamp:0,(elev<=0?40*(elev+6)/6:400+92e3*Math.sin(elev*Math.PI/180)**1.2)*(1-.72*cloud)):lamp*(.85+.3*netRnd(s.seed+7,h))
 const nightRadio=clamp((8-elev)/18,0,1)
 const rlow=-86+15*nightRadio+5*s.busy+rain*1.1+netRnd(s.seed+8,h)*5
 const rvhf=-88+7*s.busy+(netWave(s.seed+9,h,9)>.8?14:0)+netRnd(s.seed+10,h)*3
 const people=.25+.75*(bump(lh,20.5,3)+(weekend?.6:.8)*bump(lh,12.5,4))
 const rwifi=-90+27*clamp(people,0,1)*(.45+.55*s.busy)+netRnd(s.seed+11,h)*4
 const still=clamp(1-wind/26,0,1)
 const pm=clamp(s.dust*(.45+.7*still)*(1+.35*bump(lh,21,4))+traffic*11-rain*3+(netWave(s.seed+12,h,70)-.5)*s.dust*.5,1,170)
 // dawn chorus: strongest just before and after sunrise, weaker at dusk
 const lampShift=clamp(lamp/26,0,1)*2.2
 const dawn=rising?bump(elev,1-lampShift*3,6+lampShift):0,dusk=!rising?bump(elev,-1,5):0
 const breeding=.4+.6*clamp(Math.cos(2*Math.PI*(day-(s.lat>=0?135:317))/365)*.5+.5,0,1)*Math.min(1,polar*1.4)+.6*(1-Math.min(1,polar*1.4))
 const mask=clamp(1-(sound-55)/24,.3,1)
 const birds=(3+54*dawn+17*dusk+(elev>4?9:0))*breeding*mask*(rain>.5?.45:1)*clamp(1-(wind-20)/40,.4,1)*(.82+.36*netRnd(s.seed+13,h))*(elev<-12?.16:1)
 const warm=clamp((temp-8)/14,0,1)
 const insects=(18*clamp(elev/35,0,1)+34*bump(elev,-7,7)*(rising?.45:1)+8*(elev<-10?1:0))*warm*clamp(1-wind/30,.05,1)*(rain>.4?.2:1)*(.8+.4*netRnd(s.seed+14,h))
 const bats=(26*bump(elev,-10,6)*(rising?.6:1)+(elev<-15?9:0))*warm*clamp(1-wind/26,.05,1)*(rain>.4?.15:1)*(.75+.5*netRnd(s.seed+15,h))
 v={birds:Math.round(birds),bats:Math.round(bats),insects:Math.round(insects),sound:Math.round(sound),light:light<10?+light.toFixed(1):Math.round(light),rlow:Math.round(rlow),rvhf:Math.round(rvhf),rwifi:Math.round(rwifi),pm:Math.round(pm),temp:+temp.toFixed(1),wind:Math.round(wind),rain}
 if(netMemo.size>60000)netMemo.clear()
 netMemo.set(key,v);return v
}
// Two stations show what a real network looks like: one reports late, one has gone quiet.
const NETSTATE={lagos:'late',manaus:'off'}
const netLast=s=>hourNow()-(NETSTATE[s.id]==='off'?9:NETSTATE[s.id]==='late'?1:0)
function netGap(s,k,h){
 if(h>netLast(s))return true
 const grp=SIG[k].g,block=Math.floor(h/60),r=netRnd(s.seed+90+GROUPS.findIndex(g=>g.id===grp),block)
 if(r>.13)return false
 const at=block*60+Math.floor(r*380);return h>=at&&h<at+3+Math.floor(r*60)
}
const netVal=(s,k,h)=>s.real?(s.H.get(h)?.[k]??null):netGap(s,k,h)?null:netHour(s,h)[k]
const netSeries=(s,k,from,to)=>{const o=[];for(let h=from;h<=to;h++)o.push(netVal(s,k,h));return o}
const scaled=(k,v,hi=SIG[k].hi)=>v==null?null:clamp(((SIG[k].log?Math.log10(1+Math.max(0,v)):v)-SIG[k].lo)/(hi-SIG[k].lo),0,1)
// Real stations differ a hundredfold in how much they hear, so counts get a round top that fits the data shown.
const topOf=(k,real,...sets)=>{if(!real||SIG[k].g!=='life')return SIG[k].hi;const m=Math.max(0,...sets.flat().filter(v=>v!=null));return [10,20,30,50,100,200,300,500,1000,2000,3000,5000].find(x=>x>=m)||m}
const fmtNum=(k,v)=>{if(v==null)return T('No reading','Nėra duomenų');const n=SIG[k].d?v.toFixed(1):Math.round(v*(SIG[k].log&&v<10?10:1))/(SIG[k].log&&v<10?10:1);const t=SIG[k].log&&v>=1000?Math.round(v/100)*100:n;return String(typeof t==='number'?t.toLocaleString(LANG.now==='lt'?'lt-LT':'en-US'):LANG.now==='lt'?t.replace('.',','):t).replace('-','−')}
// Five sizes are easier to compare on a map than a continuous scale. 0 means the lowest possible value.
const stepOf=(k,v,hi)=>{const q=scaled(k,v,hi);return q==null?null:q<.01?0:Math.min(5,Math.floor(q*5)+1)}
const fmtVal=(k,v)=>v==null?fmtNum(k,v):fmtNum(k,v)+' '+T(...SIG[k].unit)
const sigName=k=>T(SIG[k].en,SIG[k].lt)
// One short line under the name of a signal.
const SHORT={life:['Three signals','Trys signalai greta'],species:['Species named per hour','Atpažinta rūšių per valandą'],sound_r:['How loud it is, dB','Kiek garsu, dB'],light_r:['Sensor units','Jutiklio vienetai'],birds:['Calls per hour','Balsai per valandą'],bats:['Passes per hour','Praskrido per valandą'],insects:['Heard or seen per hour','Pastebėti per valandą'],sound:['How loud it is, dB(A)','Kiek garsu, dB(A)'],light:['Daylight and lamps, lx','Diena ir lempos, lx'],rlow:['50 kHz to 5 MHz, dB','50 kHz–5 MHz, dB'],rvhf:['Just below FM, dB','Šiek tiek žemiau FM, dB'],rwifi:['Wi-Fi, Bluetooth, dB','„Wi-Fi“, „Bluetooth“, dB'],pm:['Tiny particles, µg/m³','Mažos dalelės, µg/m³'],temp:['Degrees Celsius','Celsijaus laipsniai'],wind:['Kilometres per hour','Kilometrai per valandą'],rain:['Millimetres per hour','Milimetrai per valandą']}
const groupOf=k=>GROUPS.find(g=>g.id===SIG[k].g)

// The signal stripe. One thin line that swells where the value is high, like the ETERIS lettering
// stretched into a wave. Thickness is always a value. A break is always a missing reading.
function stripe(k,vals,o={}){
 const n=vals.length,W=1000,H=100,w=W/n
 let d=''
 vals.forEach((v,i)=>{const q=scaled(k,v,o.hi);if(q==null)return;const t=Math.max(3,Math.round(q*12)/12*H);d+=`M${(i*w).toFixed(2)} ${(H-t)/2}h${(w+.6).toFixed(2)}v${t}h-${(w+.6).toFixed(2)}z`})
 const real=vals.filter(v=>v!=null),label=real.length?`${sigName(k)}. ${T('Lowest','Mažiausia')} ${fmtVal(k,Math.min(...real))}, ${T('highest','didžiausia')} ${fmtVal(k,Math.max(...real))}. ${n-real.length?T(n-real.length+' hours without a reading.','Be duomenų: '+(n-real.length)+' val.'):''}`:`${sigName(k)}. ${T('No readings','Duomenų nėra')}`
 return `<svg class="stripe g-${SIG[k].g} k-${k}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" ${o.quiet?'aria-hidden="true"':`role="img" aria-label="${label}"`}><path d="${d}"/></svg>`
}
