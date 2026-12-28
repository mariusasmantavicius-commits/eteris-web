// Respect the system preference until a visitor chooses a theme.
function themeSet(t,saveChoice=true){
 document.documentElement.style.colorScheme=t
 document.documentElement.setAttribute('data-theme',t)
 document.querySelectorAll('.themeBtn').forEach(b=>{b.setAttribute('aria-pressed',String(t==='dark'));b.textContent=t==='dark'?'Light mode':'Dark mode'})
 if(saveChoice)try{localStorage.setItem('eteris-theme',t)}catch(e){}
}
function themeInit(){
 let t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"
 try{t=localStorage.getItem('eteris-theme')||t}catch(e){}
 themeSet(t,false)
}
document.querySelectorAll('.themeBtn').forEach(b=>b.onclick=()=>themeSet(document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark'))
themeInit()
