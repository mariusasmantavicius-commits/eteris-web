// Light is the default. Dark mode is a choice the visitor makes with the button. It is not taken from the system setting.
function themeSet(t){
 document.documentElement.setAttribute('data-theme',t)
 document.querySelectorAll('.themeBtn').forEach(b=>{b.setAttribute('aria-pressed',String(t==='dark'));b.textContent=t==='dark'?'Light mode':'Dark mode'})
 try{localStorage.setItem('eteris-theme',t)}catch(e){}
}
function themeInit(){
 let t='light'
 try{t=localStorage.getItem('eteris-theme')==='dark'?'dark':'light'}catch(e){}
 themeSet(t)
}
document.querySelectorAll('.themeBtn').forEach(b=>b.onclick=()=>themeSet(document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark'))
themeInit()
