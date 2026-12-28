'use strict'
const membership=(()=>{
 let admin=false,login=null,gate,old=false,linked='',checker,checking=false,selectedDB='',backupNeeded=false,priorCopy=false
 const dbName='qcmed-v2-beta'
 const authStore=async(mode,operation)=>{
  const t=primary.transaction('local',mode),done=completed(t),o=t.objectStore('local')
  const r=operation(o)
  await done
  return r?.result
 }
 let primary
 const readAuth=()=>authStore('readonly',o=>o.get('accountLogin'))
 const writeAuth=async x=>{await authStore('readwrite',o=>x?o.put(x,'accountLogin'):o.delete('accountLogin'));login=x}
 function panel(title,html){
  gate.innerHTML='<div class="brand"><img src="qc.svg" alt="" width="40" height="40">QC<span>Med</span></div><section><h1>'+title+'</h1>'+html+'<p id="accountMessage" role="status"></p></section><small><a target="_blank" rel="noopener" href="./connexion.html">État de la connexion</a></small>'
 }
 function message(s){const el=$('#accountMessage');if(el)el.textContent=s}
 async function derive(password,user){
  const enc=new TextEncoder()
  const key=await crypto.subtle.importKey('raw',enc.encode(password.normalize('NFC')),'PBKDF2',false,['deriveBits'])
  const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode('QCMed:v1:'+user),iterations:600000},key,256)
  return Array.from(new Uint8Array(bits),n=>n.toString(16).padStart(2,'0')).join('')
 }
 function form(create=old&&!linked){
  clearInterval(checker)
  panel(create?'Retrouve ta progression':'Connexion à QCMed',`
   <p>${create?'Tes données restent sur cet appareil. Choisis ton identifiant et ton mot de passe. L’administrateur validera ta demande.':'Utilise le même compte sur tes appareils.'}</p>
   <form id="accountForm">
   <label>Identifiant<input required id="accountName" autocapitalize="none" autocomplete="username" spellcheck="false" minlength="3" maxlength="32"></label>
   <label>Mot de passe<input required id="accountPassword" type="password" maxlength="256" autocomplete="${create?'new-password':'current-password'}"></label>
   ${create?'<small>15 caractères minimum. Une phrase convient.</small><label>Confirme ton mot de passe<input required type="password" id="accountConfirm" autocomplete="new-password" maxlength="256"></label><p><small>Après validation, les résultats de la banque commune seront associés à ce compte. L’administrateur verra ton identifiant, ta dernière activité et tes signalements. Tes notes restent personnelles.</small></p>':''}
   <button id="submitAccount" class="primary full">${create?'Envoyer ma demande':'Me connecter'}</button></form>
   ${old&&!linked?'<button class="full" id="changeMode">'+(create?'J’ai déjà un compte':'Créer mon compte avec mes données')+'</button>':''}
   <p><small>Première utilisation ? Ouvre le lien personnel envoyé par l’administrateur. Une fois ton compte créé, reviens ici.</small></p>
   <a target="_blank" rel="noopener" href="${accountPortal}/">Accès propriétaire ou mot de passe oublié</a>`)
  if($('#changeMode'))$('#changeMode').onclick=()=>form(!create)
  $('#accountForm').onsubmit=async e=>{
   e.preventDefault()
   const username=$('#accountName').value.trim().toLowerCase(),password=$('#accountPassword').value
   if(!/^[a-z0-9][a-z0-9_.-]{2,31}$/.test(username))return message('Identifiant de 3 à 32 caractères. Utilise des lettres sans accent, chiffres, points ou tirets.')
   if(create&&username==='sohan.admin')return message('Accès réservé. Active ton compte via Accès propriétaire puis choisis « J’ai déjà un compte ».')
   if(create&&password.length<15)return message('Choisis au moins 15 caractères.')
   if(create&&password!==$('#accountConfirm').value)return message('Les deux mots de passe sont différents.')
   const submit=$('#submitAccount');submit.disabled=true
   if($('#changeMode'))$('#changeMode').disabled=true
   message('Connexion…')
   try{
    const proof=await derive(password,username)
    const result=await mobileCall(create?'request':'login',{username,proof})
    if(!result.token)throw Error()
    await writeAuth({username,token:result.token,claim:create})
    location.reload()
   }catch(err){
    submit.disabled=false;if($('#changeMode'))$('#changeMode').disabled=false
    message(err.status===409?'Identifiant indisponible. Si tu as déjà demandé un compte, connecte-toi.':err.status===401?'Identifiant ou mot de passe incorrect, ou accès désactivé.':err.status===429?'Trop de tentatives. Réessaie dans 10 minutes.':'Connexion impossible. Les données locales sont conservées. Réessaie en ligne.')
   }
  }
 }
 async function logout(){
  clearInterval(checker)
  const prior=login
  await writeAuth(null)
  if(prior)mobileCall('logout',{token:prior.token}).catch(()=>{})
  location.replace(location.pathname)
 }
 function pending(){
  panel('Validation en attente',`<p>Demande envoyée pour <b>${esc(login.username)}</b>.</p><p>QCMed s’ouvrira après validation. Tu peux fermer l’app. Tes données restent ici.</p><button class="primary full" id="recheck">Vérifier maintenant</button><button class="full" id="other">Changer de compte</button>`)
  $('#other').onclick=logout
  $('#recheck').onclick=()=>location.reload()
  checker=setInterval(async()=>{
   if(document.hidden||checking||!login)return
   checking=true
   try{const r=await mobileCall('status',{token:login.token});if(!r.pending)location.reload()}catch(err){if(err.status===401)location.reload()}
   finally{checking=false}
  },20000)
 }
 function decide(){
  panel('Associer ces données ?',`<p>Tu es connecté avec <b>${esc(login.username)}</b>. Cet appareil contient une ancienne progression.</p><p>Associe-la uniquement si elle est à toi. Tes résultats seront synchronisés et tes signalements transmis à l’administrateur. Une copie restera ici.</p><button class="primary full" id="bindOld">Associer ma progression</button><button class="full" id="separate">Garder ces données séparées</button><button class="plain full" id="other">Changer de compte</button>`)
  $('#other').onclick=logout
  for(const [id,choice] of [['bindOld',true],['separate',false]])$('#'+id).onclick=async()=>{await writeAuth({...login,claim:choice,separate:!choice});location.reload()}
 }
 async function select(){
  primary=db
  gate=document.createElement('div');gate.id='qcLogin';document.body.appendChild(gate)
  $('main').inert=true;$('aside').inert=true
  gate.textContent='Ouverture de QCMed…'
  const original=await read('local','state')
  old=!!original||!!(await read('local','custom'))?.length
  if(!old)try{old=!!(await legacyData())}catch{}
  linked=await read('local','accountOwner')||''
  priorCopy=!!await request(db.transaction('local').objectStore('local').getKey('firstAccountCopy'))
  login=await readAuth()
  if(!login?.token){form();return false}
  let info
  try{
   info=await mobileCall('status',{token:login.token})
   if(info.pending){pending();return false}
   if(!info.scope||info.username!==login.username)throw Error()
   admin=info.admin===true
   login={...login,privatePlan:admin&&info.privatePlan===true,scope:info.scope,checked:Date.now()}
   await writeAuth(login)
  }catch(err){
   if([401,403].includes(err.status)){await writeAuth(null);form(false);message('Accès expiré ou suspendu. Tes données restent sur cet appareil.');return false}
   if(!login.scope||!login.checked||Date.now()-login.checked>86400000){
    panel('Connexion nécessaire','<p>Réessaie en ligne. Ta progression est conservée.</p><button id="recheck" class="primary full">Réessayer</button><button id="other" class="full">Changer de compte</button>')
    $('#recheck').onclick=()=>location.reload();$('#other').onclick=logout;return false
   }
  }
  if(!linked&&old&&!login.claim&&!login.separate){decide();return false}
  const useOld=linked===login.scope||(!linked&&old&&login.claim)
  if(useOld){
   selectedDB=dbName
   backupNeeded=!linked
  }else{
   selectedDB='qcmed-account-'+login.scope
   const r=indexedDB.open(selectedDB,1)
   r.onupgradeneeded=()=>['parts','local'].forEach(k=>r.result.createObjectStore(k))
   db=await request(r)
   db.onversionchange=()=>{db.close();location.reload()}
  }
  gate.remove();$('main').inert=false;$('aside').inert=false
  return true
 }
 async function bind(){
  if(!backupNeeded)return
  const raw={format:'qcmed-beta-2',state:structuredClone(state),custom:courses.filter(c=>c.custom)}
  const t=db.transaction('local','readwrite'),o=t.objectStore('local'),done=completed(t)
  const key=o.get('accountOwner'),who=o.get('accountLogin'),rev=o.get('rev')
  rev.onsuccess=()=>{
   if((key.result&&key.result!==login.scope)||who.result?.token!==login.token||(rev.result||0)!==state.rev)return t.abort()
   if(!key.result){o.put(raw,'accountBackup');o.put(login.scope,'accountOwner')}
  }
  await done
 }
 function settings(){
  return `<section><h2>Mon compte QCMed</h2><p>@${esc(login.username)}</p><p id="cloudStatus">${esc($('#sync').textContent)}</p><div class="tools">${btn('Synchroniser','syncNow','','primary')}${btn('Déconnexion','signOut')}</div><a target="_blank" rel="noopener" href="${accountPortal}/">Gérer mon compte</a>${selectedDB===dbName?btn('Exporter la copie avant inscription','firstCopy','','full'):''}${selectedDB===dbName&&priorCopy?btn('Exporter la première copie','originalCopy','','full'):''}</section>`
 }
 return {personal:()=>login?.privatePlan===true,isAdmin:()=>admin,select,bind,settings,logout,primary:()=>selectedDB===dbName,scope:()=>login?.scope,token:()=>login?.token}
})()

