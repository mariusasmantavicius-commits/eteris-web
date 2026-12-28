// Results of the worked example (#example). Only results are kept here; the readings stay with BirdWeather and the station owners.
// Read on 2026-12-29 through the same code that the Patterns page uses. Each row can be repeated from its link.
// r: all hours. rest: day and night set aside. cr: its 95% range. sure: the range does not include zero.
const EXAMPLE={first:'2026-12-14',last:'2026-12-27',read:'2026-12-29',
 say:['In Sydney and London, louder hours had fewer bird calls. In Denver this is barely visible. The other three places show no clear link.','Sidnėjuje ir Londone garsesnėmis valandomis paukščių balsų buvo mažiau. Denveryje tai vos matyti. Kitose trijose vietose aiškaus ryšio nėra.'],
 rows:[
 {id:'bw17734',en:'Sydney',lt:'Sidnėjus',name:'PUC-17734',km:1,on:216,total:336,n:216,r:-.0677,rest:-.4887,cr:[-.6545,-.3172],sure:true,moved:1},
 {id:'bw3749',en:'London',lt:'Londonas',name:'PUC-Canal-Building',km:3,on:336,total:336,n:336,r:-.2371,rest:-.2687,cr:[-.346,-.1805],sure:true},
 {id:'bw19501',en:'Denver',lt:'Denveris',name:'PUC-19501',km:2,on:336,total:336,n:336,r:-.0716,rest:-.1125,cr:[-.1928,-.0423],sure:true},
 {id:'bw17427',en:'Johannesburg',lt:'Johanesburgas',name:'PUC-17427',km:56,on:256,total:336,n:256,r:.0242,rest:-.0982,cr:[-.2058,.0668],sure:false},
 {id:'bw14739',en:'Shanghai',lt:'Šanchajus',name:'GM-Shanghai-WY',km:19,on:336,total:336,n:336,r:-.0805,rest:-.0339,cr:[-.1258,.0462],sure:false},
 {id:'bw30209',en:'Bogotá',lt:'Bogota',name:'PUC-30209 C+C',km:8,on:333,total:336,n:333,r:-.0903,rest:-.0118,cr:[-.1238,.0834],sure:false}]}
