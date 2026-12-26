'use strict'
const accountPortal='https://qcmed-signalements.mossy-squid-4659.chatgpt.site'
async function mobileCall(action,data={}){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),30000)
 try{
  const r=await fetch(accountPortal+'/api/mobile',{method:'POST',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:controller.signal,body:JSON.stringify({action,...data})})
  if(!r.ok)throw Object.assign(Error('Requête refusée'),{status:r.status})
  return await r.json()
 }finally{clearTimeout(timer)}
}
if(location.pathname.endsWith('/connexion.html')){
 mobileCall('ping').then(x=>{if(!x.ok)throw Error();document.querySelector('p').textContent='Connexion disponible. Aucun résultat personnel envoyé.'}).catch(()=>document.querySelector('p').textContent='Connexion indisponible. Tes résultats restent sur cet appareil.')
}
