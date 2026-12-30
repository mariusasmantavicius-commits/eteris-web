(()=>{const o=document.getElementById('o');const p=JSON.parse(localStorage.getItem('gb-pick')||'null');if(!p){o.textContent='none';return}
o.textContent=p[1].join('\n')+'\n\nPICK\n'+p[0].map(b=>b.d+' '+b.sci+' '+b.id+' n'+b.n+' c'+b.co+' m'+b.mo+' '+b.yr.map(y=>y[0]+':'+y[1]).join(' ')).join('\n')+'\nALLDONE'})()
