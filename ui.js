'use strict'
const $=s=>document.querySelector(s), view=$('#view'), modal=$('dialog'), C=window.QCM,E=Engine
const esc=x=>String(x??'').replace(/[<>&"']/g,k=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[k]))
const norm=s=>s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase()
const num=x=>x==null?'—':Number(x.toFixed(2)).toLocaleString('fr-FR'), grade=x=>x==null?'—':num(x)+'/20',pc=x=>x==null?'—':num(x)+' %'
const date=x=>new Date(x).toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'})
const uniq=a=>[...new Set(a)], btn=(s,a,v='',cl='',extra='')=>`<button class="${cl}" data-a="${a}" data-v="${esc(v)}" ${extra}>${s}</button>`
const path={Accueil:'M3 10L12 3 21 10V21H15V14H9V21H3Z',Bibliothèque:'M4 4V20M9 4V20M14 5L20 20',Révisions:'M6 4Q6 3 7 3H17Q18 3 18 4V21L12 17 6 21Z',Statistiques:'M5 19V12M12 19V4M19 19V8',Réglages:'M3 7H8M12 7H21M3 17H13M17 17H21M8 7a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M13 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0'}
const icon=k=>`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${path[k]}"/></svg>`
let db, courses=[],qs=[],byId=new Map(),owner=new Map(),lookup=new Map(),seen,errors,screen='Accueil',session,review=false,focusMode=false,globalStats=false,selected=new Set(),multi=false,search='',deep=false,week='',subject='',sort='chrono',cfg,notice,tick,blocked=false
let state={rev:0,sem:1,fav:[],later:[],runs:[],attempts:[],theme:'auto',font:16,color:'#095edd',intro:false}
function toast(m){clearTimeout(notice);$('#msg').textContent=m;notice=setTimeout(()=>$('#msg').textContent='',4300)}
function pop(title,body){$('#panel').innerHTML=`<div class="line"><h2 id="heading">${esc(title)}</h2>${btn('×','close','','plain','aria-label="Fermer"')}</div>${body}`;if(!modal.open)modal.showModal();modal.scrollTop=0}
function fail(e){console.error(e);blocked=true;$('#sync').textContent='Sauvegarde interrompue';pop('Sauvegarde interrompue',`<p>${esc(e.message)}. Exporte cette copie avant de recharger. Les données déjà enregistrées restent disponibles.</p>${btn('Exporter ma copie','export','','primary')}`)}
const request=r=>new Promise((yes,no)=>{r.onsuccess=()=>yes(r.result);r.onerror=()=>no(r.error)})
const read=(table,k)=>request(db.transaction(table).objectStore(table).get(k))
const official=c=>c.origin?c.origin==='annale':/annales?/i.test(c.id+' '+c.nom),wk=c=>c.week||c.id.match(/-s(\d{1,2})-/i)?.[1]||'',label=c=>(wk(c)?'S'+wk(c)+' · ':'')+c.nom
function index(){
 qs=[];byId.clear();owner.clear();lookup.clear()
 for(const c of courses)for(const q of c.questions){
 if(byId.has(q.id))throw Error('Question en double')
 byId.set(q.id,q);owner.set(q.id,c)
 if((c.sem||1)===state.sem)qs.push(q)}
 ;({seen,errors}=E.analytics(state.attempts))
}
async function download(p,i,total,version){
 for(let attempt=0;;attempt++){
  try{return await loadPart(p,i,total,version)}
  catch(e){
   if(attempt>=2||!navigator.onLine||!(e.name==='AbortError'||e.name==='TypeError'||e.name==='SyntaxError'||e.retry))throw e
   $('#load').textContent='Connexion interrompue · nouvel essai '+(attempt+1)+'/2 pour le fichier '+(i+1)
   await new Promise(resolve=>setTimeout(resolve,1200*(attempt+1)))
  }
 }
}
async function loadPart(p,i,total,version){
 version=p.revision||version;const id=partKey(p,version),old=await read('parts',id)
 if(old&&old.length===p.courses&&old.reduce((n,c)=>n+c.questions.length,0)===p.questions)return old
 let painted=-1;const progress=f=>{if(Math.floor(f*100)===painted)return;painted=Math.floor(f*100);$('#load').innerHTML=`Banque commune · fichier ${i+1}/${total} ${f?' · '+Math.round(f*100)+' %':''}<progress max="${total}" value="${i+f}"></progress>`}
 progress(0)
 const ctrl=new AbortController();let timer
 function arm(){clearTimeout(timer);timer=setTimeout(()=>ctrl.abort(),60000)}
 try{
 arm();const r=await fetch(p.file,{signal:ctrl.signal,cache:'no-store'});if(!r.ok)throw Object.assign(Error('Fichier indisponible'),{retry:r.status>=500})
 const reader=r.body.getReader(),len=+r.headers.get('Content-Length'),chunks=[];let n=0
 while(true){let {done,value}=await reader.read();if(done)break;arm();chunks.push(value);n+=value.length;progress(len?Math.min(.99,n/len):0)}
 const raw=new Blob(chunks),bytes=new Uint8Array(await raw.slice(0,2).arrayBuffer())
 const data=await new Response(bytes[0]===31&&bytes[1]===139?raw.stream().pipeThrough(new DecompressionStream('gzip')):raw).json()
 if(data.revision!==version||data.courses.length!==p.courses||data.courses.reduce((a,c)=>a+c.questions.length,0)!==p.questions)throw Error('Banque incomplète')
 for(const c of data.courses){const v=C.validateBank({version:1,cours:c,questions:c.questions});if(v.errors.length)throw Error(v.errors[0])}
 const tx=db.transaction('parts','readwrite');tx.objectStore('parts').put(data.courses,id);await completed(tx)
 return data.courses
 }finally{clearTimeout(timer)}
}
async function boot(){
 try{
 const r=indexedDB.open('qcmed-v2-beta',1);r.onupgradeneeded=()=>['parts','local'].forEach(k=>r.result.createObjectStore(k))
 db=await request(r)
 db.onversionchange=()=>{db.close();fail(Error('Recharge la page pour ouvrir la nouvelle version'))}
 if('serviceWorker'in navigator&&!['127.0.0.1','localhost'].includes(location.hostname))navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(watchVersion).catch(()=>toast('Accès hors connexion indisponible'))
 if(!await membership.select())return
 if(membership.isAdmin())path.Admin='M12 2L21 6V11Q21 18 12 22Q3 18 3 11V6Z M8 12L11 15L16 9'
 await loadProfile()
 apply();let m=await read('local','manifest')
 if(!m){let response=await fetch('banque-p2-index.json');if(!response.ok)throw Error('Index indisponible');m=await response.json()}
 if(!manifestOK(m))throw Error('Index incompatible')
 bankManifest=m
 courses=[]
 for(let i=0;i<m.parts.length;i++)courses.push(...await download(m.parts[i],i,m.parts.length,m.revision))
 if(courses.length!==m.courses)throw Error('Cours manquants')
 await request(db.transaction('local','readwrite').objectStore('local').put(m,'manifest'))
 courses.push(...(await read('local','custom')||[]));index()
 await membership.bind();await protect();if(blocked)return;if(membership.primary())await recoverLegacy();if(blocked)return;readyApp=true
 if(navigator.onLine)setTimeout(()=>checkBank(),1200)
 $('#load').textContent='';$('#sync').textContent='Compte · Synchronisation en cours';accountSync.sync()
 const active=state.runs.find(x=>x.id===state.activeRun&&!x.end&&isSem(x))
 const resumePage=active?null:restoreAwayPage()
 go(resumePage||runTab(active))
 if(active)openRun(active)
 if(legacyWarning)pop('Ancienne progression détectée',"<p>La reprise automatique n’a pas abouti. Les données d’origine sont conservées. Tu peux exporter la copie V1 depuis les réglages.</p>"+btn('Exporter la V1','legacyExport'));else if(!active&&!state.intro)welcome(0);if(state.newIds?.length)toast(state.newIds.length+' nouveaux cours disponibles')

 }catch(e){$('#qcLogin')?.remove();$('main').inert=false;$('aside').inert=false;console.error(e);$('#load').innerHTML=`<h2>Chargement interrompu</h2>${esc(e.message)}<p>Les fichiers terminés restent sur cet appareil.</p>${btn('Réessayer','reload','','primary')}`}
}
function welcome(i){
 const steps=[['Bienvenue sur QCMed','La banque de questions est prête. Lance un entraînement ou un examen depuis l’accueil. Choisis une matière dans Cours, retrouve tes erreurs dans Réviser et tes bilans dans Résultats.'],['À ton rythme','Les questions inédites passent en premier. Tu peux reprendre une séance ou la terminer en étant noté sur tes réponses validées.'],['Installer QCMed',installHelp()+'<p>Connecte-toi au même compte sur tes appareils pour retrouver tes résultats.</p>']]
 pop(steps[i][0],`<p>${steps[i][1]}</p><div class="line">${btn('Passer','skip')}<small>${i+1} / 3</small>${btn(i===2?'Commencer':'Suivant',i===2?'skip':'welcome',i+1,'primary')}</div>`)
}
function apply(){document.documentElement.dataset.mode=state.theme;document.documentElement.style.setProperty('--blue',state.color);document.documentElement.style.fontSize=state.font+'px';$('#term').value=state.sem}
let away=null
function runTab(r){
 return r?.tab&&Object.hasOwn(path,r.tab)?r.tab:'Accueil'
}
function rememberAwayPage(r){
 away={id:r.id,tab:runTab(r)}
}
function restoreAwayPage(){
 const entry=history.state
 const r=state.runs.find(x=>x.id===entry?.qcAway&&!x.end)
 if(!r)return null
 rememberAwayPage(r)
 return r.sem===state.sem&&Object.hasOwn(path,entry.page)?entry.page:'Accueil'
}
function rememberPosition(){
 if(!session||review)return
 const pendingIds=new Set(state.runs.filter(r=>!r.end&&r.id!==session.id).map(r=>r.id))
 const positions=savedPositions().filter(pos=>pendingIds.has(pos[0]))
 if(!session.end)positions.unshift([session.id,session.i,view.scrollTop,focusMode])
 try{sessionStorage.setItem('qcmed-position',JSON.stringify(positions))}catch{}
}
function savedPositions(){
 try{
  const data=JSON.parse(sessionStorage.getItem('qcmed-position'))
  if(!Array.isArray(data))return []
  // Older tabs saved a single position.
  const positions=Array.isArray(data[0])?data:[data]
  return positions.filter(p=>Array.isArray(p)&&typeof p[0]==='string'&&Number.isInteger(p[1])&&Number.isFinite(p[2])&&typeof p[3]==='boolean')
 }catch{return []}
}
function restorePosition(r){
 const pos=savedPositions().find(p=>p[0]===r.id&&p[1]===r.i)
 if(!pos)return
 if(pos[3])$('#view [data-a="focus"]')?.click()
 restoreScroll(r,pos[1],pos[2])
}
function restoreScroll(r,index,top){
 view.scrollTop=top
 if(view.scrollTop!==top)afterQuestionImages(r,index,()=>{view.scrollTop=top})
}
function afterQuestionImages(r,index,adjust){
 const stem=$('#questionStem'),restoredTop=view.scrollTop
 const images=[...view.querySelectorAll('img')].filter(image=>!image.complete)
 if(!images.length)return
 let pointerUsed=false
 const onPointer=()=>{pointerUsed=true}
 view.addEventListener('pointerdown',onPointer,{once:true})
 Promise.allSettled(images.map(image=>image.decode())).then(()=>{
  view.removeEventListener('pointerdown',onPointer)
  // Late images can make the saved offset reachable. Keep any newer position.
  if(!pointerUsed&&session===r&&r.i===index&&$('#questionStem')===stem&&view.scrollTop===restoredTop){
   adjust()
  }
 })
}
function returnRun(){
 const r=state.runs.find(x=>x.id===away?.id&&!x.end&&isSem(x))
 if(!r||session)return
 openRun(r)
}
function visit(page){
 const r=session
 rememberPosition()
 rememberAwayPage(r)
 history.replaceState({qcRun:r.id},'')
 history.pushState({qcAway:r.id,page},'')
 pause(page)
}
window.addEventListener('popstate',e=>{
 if(modal.open&&!dismissPanel())return
 if(!session&&away&&e.state?.qcRun===away.id)returnRun()
 else if(session&&!review&&e.state?.qcAway===session.id)pauseForForward(e.state)
})
function pauseForForward(entry){
 const r=session
 rememberPosition()
 rememberAwayPage(r)
 pause(entry.page||'Accueil')
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)rememberPosition()
 else if(session&&!review&&session.left)clock()
})
window.addEventListener('pageshow',e=>{if(e.persisted)clock()})
let gesture
modal.addEventListener('touchstart',e=>{
 const touch=e.touches[0]
 gesture=e.touches.length===1&&modal.scrollTop<=0&&touch.clientY-modal.getBoundingClientRect().top<80&&!e.target.closest('button,input,select,textarea')?touch:null
},{passive:true})
modal.addEventListener('touchend',e=>{
 if(!gesture)return
 const p=e.changedTouches[0],dy=p.clientY-gesture.clientY,dx=p.clientX-gesture.clientX
 gesture=null
 if(dy>65&&dy>Math.abs(dx)*1.5&&modal.scrollTop<=0)dismissPanel()
},{passive:true})
modal.addEventListener('touchcancel',()=>gesture=null)

function adminPage(){
 return `<h1>Administration</h1>
 <section><h2>Comptes et signalements</h2>
 <p>Invite de nouveaux membres, valide les demandes d’inscription et consulte les signalements de tous les utilisateurs.</p>
 <a class="primary full adminLink" href="${accountPortal}/" target="_blank" rel="noopener noreferrer">Ouvrir le portail admin ↗</a>
 <small>Le portail s’ouvre dans un nouvel onglet. Si une connexion est demandée, utilise ton compte administrateur.</small></section>
 <section><h2>Mon compte sur cet appareil</h2><div class="tools">${btn('Mes signalements ('+(state.reports||[]).length+')','reports')}${btn('Synchroniser','syncNow')}</div></section>`
}
let libraryTop=0
const navTitles={Bibliothèque:'Cours',Révisions:'Réviser',Statistiques:'Résultats'}
function go(page,section=''){
 if(review&&session)rememberReview(session)
 const top=page==='Bibliothèque'&&section==='restore'&&screen!=='Bibliothèque'?libraryTop:0
 if(page==='Bibliothèque')libraryTop=0
 multi=page==='Bibliothèque'&&(multi||selected.size>0)
 if(!Object.hasOwn(path,page)||page==='Admin'&&!membership.isAdmin())page='Accueil'
 const entry=history.state
 if(away&&entry?.qcAway===away.id&&entry.page!==page)history.replaceState({...entry,page},'')
 $('#bar')?.remove()
 Tutor.close()
 clearInterval(tick);modal.close();screen=page;session=null;review=false;focusMode=false
 view.removeAttribute('tabindex')
 view.removeAttribute('role')
 view.removeAttribute('aria-labelledby')
 document.body.className='';$('#crumb').textContent='QCMed   /   '+(navTitles[page]||page)
 $('nav').innerHTML=Object.keys(path).map(k=>btn(icon(k)+(navTitles[k]||k),'go',k,k===page?'active':'',k===page?'aria-current="page"':'')).join('')
 const render={Accueil:home,Bibliothèque:library,Révisions:revision,Statistiques:statsPage,Réglages:settings,Admin:adminPage}
 view.innerHTML=section==='bilan'?'':page==='Statistiques'&&section==='history'?historyPage():render[page]()
 if(away){
 const r=state.runs.find(x=>x.id===away.id&&!x.end)
 if(r&&isSem(r))view.insertAdjacentHTML('afterbegin',btn('‹ Retour à la séance · '+(r.i+1)+' / '+r.ids.length,'backRun','','returnRun'))
 else if(!r)away=null
 }
 if(page==='Bibliothèque')list()
 if(page==='Accueil'||page==='Bibliothèque')warmSearch()
 if(page==='Accueil'&&upcoming&&!updating)setTimeout(()=>{if(screen==='Accueil')syncNow()},100)
 window.scrollTo(0,top)
}
const meter=n=>`<progress max="100" value="${n}"></progress>`
const metric=(k,v,sub)=>`<div class="metric"><small>${k}</small><strong>${v}</strong><small>${sub}</small></div>`
function metrics(s){return `<section class="metrics">${metric('Moyenne',grade(s.grade),'Toutes les tentatives')}${metric('Maîtrise',pc(s.mastery),'Réponses justes')}${metric('Progression',pc(s.progress),s.done+' / '+s.count+' questions')}${metric('À découvrir',s.count-s.done,'Questions inédites')}</section>`}
const isSem=r=>r.sem===state.sem, current=()=>courses.filter(c=>(c.sem||1)===state.sem)
function pending(){
 const runs=state.runs.filter(r=>!r.end&&isSem(r)&&r.id!==away?.id)
 if(!runs.length)return ''
 const resume=r=>{
  const n=E.summary(r).n
  return btn(`<div><b>${esc(r.name)}</b><small>${r.exam?'Examen':'Entraînement'} · ${n} / ${r.ids.length} validées · ${pc(Math.round(100*n/r.ids.length))}</small></div><b>Reprendre ›</b>`,'resume',r.id,'row')
 }
 const extra=runs.length-1
 return '<h2>En cours</h2>'+resume(runs[0])+(extra?
  '<details><summary>'+(extra===1?'Une autre séance en pause':extra+' autres séances en pause')+'</summary>'+runs.slice(1).map(resume).join('')+'</details>':'')
}
const subjects=()=>uniq(current().map(c=>c.matiere)).sort()
function emptyTerm(){
 return '<section><h2>Semestre '+state.sem+'</h2><p>Aucun cours disponible pour le moment. Les séances et les statistiques de chaque semestre restent séparées.</p><div class="tools">'+btn('Passer au semestre '+(3-state.sem),'swapTerm','','primary')+btn('Gestion des données','go','Réglages')+'</div></section>'
}
function quickSetup(){
 pop('Séance express',`<p>Combien de temps as-tu ?</p><div class="tools">${[5,10,20,30].map(m=>btn(m+' min','budget',m,m===10?'on':'','aria-pressed="'+(m===10)+'"')).join('')}</div>
 <label>Matière<select id="quickSubject"><option value="">Toutes les matières</option>${opts(subjects())}</select></label>
 ${current().some(official)?'<label><input id="quickAnn" type="checkbox"> Inclure les annales</label>':''}
 <section id="estimate" aria-live="polite"></section>
 <small>Environ une minute par question, sans chronomètre. Priorité aux erreurs, puis aux questions à revoir. Les réponses partielles et les anciennes révisions passent avant les inédites.</small>
 ${btn('Démarrer','quickStart','','primary full','id="quickGo"')}`)
 quickUpdate(10)
}
let budget=10,quickItems=[]
function quickUpdate(m=budget){
 budget=m
 for(const el of document.querySelectorAll('[data-a="budget"]')){
  const on=+el.dataset.v===m
  el.classList.toggle('on',on);el.setAttribute('aria-pressed',String(on))
 }
 const subject=$('#quickSubject').value
 const pool=current().filter(c=>(!subject||subject===c.matiere)&&(!official(c)||$('#quickAnn')?.checked)).flatMap(c=>c.questions)
 quickItems=E.plan(pool,seen,errors,new Set(state.later),m)
 const n=quickItems.length,old=quickItems.filter(q=>seen.has(q.id)).length
 $('#estimate').textContent=n?n+' question'+(n>1?'s':'')+' · '+old+' déjà vues · '+(n-old)+' inédites':'Aucune question avec cette sélection.'
 $('#quickGo').disabled=!n
}
function home(){
 if(!qs.length)return '<h1>Accueil</h1>'+emptyTerm()
 let s=E.stats(qs,seen)
 return `${pending()}<h1>Entraînement</h1>
 <div class="hero training"><div><div class="tag">SEMESTRE ${state.sem}　 /　 ${current().length} COURS</div><h2>${s.done?'Tes révisions en cours':qs.length?'Prêt pour une série ?':'Le semestre 2 arrive bientôt'}</h2><p>${s.count?s.done+' questions réalisées sur '+s.count:'Ajoute un cours JSON depuis les réglages.'}</p></div><div class="launch">${btn('Séance express','quick')}${btn('Personnaliser','new','','','aria-label="Personnaliser mon entraînement"')}</div>
 <svg viewBox="0 0 140 140" class="ring"><circle cx="70" cy="70" r="59" stroke="#ffffff40" stroke-width="10" fill="none"/><circle cx="70" cy="70" r="59" pathLength="100" stroke="white" stroke-linecap="round" stroke-width="10" fill="none" stroke-dasharray="${s.progress} 100" transform="rotate(-90 70 70)"/><text x="70" y="77" text-anchor="middle" fill="white" font-size="24" font-weight="700">${num(s.progress)} %</text></svg></div>
 <h2>Examen</h2>
 <div class="examLinks">${btn('Annales et examens blancs','papers')}${btn('Examen personnalisé','exam')}</div>
 <div class="line"><h2>Mes matières</h2>${btn('Tous les cours','go','Bibliothèque','plain')}</div><div class="tiles">${subjects().map((m,i)=>{const a=current().filter(c=>c.matiere===m),t=E.stats(a.flatMap(c=>c.questions),seen);return btn(`<span class="symbol s${i%5}">${esc(m.slice(0,2))}</span><div><b>${esc(m)}</b><small>${a.length} cours · ${t.count} question${t.count===1?'':'s'}</small>${meter(t.progress)}</div>›`,'subject',m,'tile')}).join('')}</div>
 <div class="line"><h2>Derniers cours</h2>${btn('Tout voir','go','Bibliothèque','plain')}</div>${current().filter(c=>!official(c)).sort((a,b)=>(b.custom||0)-(a.custom||0)||+wk(b)-wk(a)).slice(0,3).map(row).join('')}`
}


function row(c){
 const s=E.stats(c.questions,seen),on=selected.has(c.id)
 return btn(`${multi?' <span class="box" aria-hidden="true">'+(on?'✓':'')+'</span>':''}<div><b>${esc(label(c))} ${state.newIds?.includes(c.id)?'<span class="pill">Nouveau</span>':''}</b><small>${esc(c.matiere)} · ${s.count} question${s.count===1?'':'s'} · ${grade(s.grade)} · Maîtrise ${pc(s.mastery)}</small></div><div class="done">${pc(s.progress)}${meter(s.progress)}</div>${multi?'':'›'}`,'course',c.id,'row course '+(on&&multi?'on':''),multi?'aria-pressed="'+on+'"':'')
}
const opts=(a,v)=>a.map(k=>`<option ${String(k)===String(v)?'selected':''} value="${esc(k)}">${esc(k)}</option>`).join('')
function library(){
 if(!qs.length)return '<h1>Cours</h1>'+emptyTerm()
 return `<div class="line"><h1>Cours</h1>${btn(multi?'Annuler':'Sélectionner','multi')}</div>
 <div class="tools"><input type="search" id="search"  placeholder="Rechercher un cours, une matière, S38…" value="${esc(search)}" aria-label="Rechercher"><label><input id="deep" type="checkbox" ${deep?'checked':''}> Dans les questions</label></div>
 <div class="tools"><select id="subject" aria-label="Matière"><option value="">Toutes les matières</option>${opts(subjects(),subject)}</select>
 ${btn(weekLabel(),'weeks','','','id="weeksBtn"')}
 <select id="sort" aria-label="Tri">${Object.entries({chrono:'Chronologie',recent:'Nouveautés',alpha:'A → Z',progress:'Progression',grade:'Moyenne'}).map(([v,s])=>`<option value="${v}" ${sort===v?'selected':''}>${s}</option>`).join('')}</select>
 ${btn('Annales','papers')}${multi?btn('Tout sélectionner','all'):''}</div><div id="rows"></div><div id="choose"></div>`
}
function match(q,word){
 if(!lookup.has(q.id))lookup.set(q.id,norm([q.enonce,q.correction,...q.propositions.flatMap(p=>[p.texte,p.explication])].join(' ')))
 return lookup.get(q.id).includes(word)
}
function filtered(){
 const word=norm(search.trim())
 return current().filter(c=>(!subject||c.matiere===subject)&&(!wantedWeeks.size||wantedWeeks.has(wk(c)))&&(!word||(deep?c.questions.some(q=>match(q,word)):norm(label(c)+' '+c.matiere).includes(word))))
 .map(c=>({c,s:E.stats(c.questions,seen)})).sort((a,b)=>sort==='alpha'?a.c.nom.localeCompare(b.c.nom,'fr'):sort==='progress'||sort==='grade'?(a.s[sort]??-1)-(b.s[sort]??-1):(sort==='recent'?-1:1)*((+wk(a.c)||100)-(+wk(b.c)||100))).map(x=>x.c)
}
function list(){
 if(!$("#rows"))return
 const a=filtered()
 const word=norm(search.trim())
 $('#rows').innerHTML=`<small>${a.length} cours · ${a.reduce((n,c)=>n+c.questions.length,0)} questions</small>`+
 (!a.length||subject||wantedWeeks.size||word||deep?btn('Réinitialiser les filtres','resetList','','plain'):'')+
 (a.length?a.map(c=>row(c)+(deep&&word?btn('Voir les résultats du cours','indexMore',c.id,'plain'):'')).join(''):'<p>Aucun cours ne correspond aux filtres.</p>')
 const hidden=multi?selected.size-a.filter(c=>selected.has(c.id)).length:0
 $('#choose').innerHTML=multi&&selected.size?`<div class="dock">${btn('Modifier','editSelection','','','aria-label="Modifier la sélection" aria-haspopup="dialog"')}${btn('Commencer · '+selected.size+' cours'+(hidden?' · '+hidden+' hors filtre':''),'chosen','','primary')}</div>`:''
}
function editSelection(){
 const visible=new Set(filtered().map(c=>c.id))
 const chosen=current().filter(c=>selected.has(c.id))
 const group=(title,rows)=>rows.length?`<fieldset><legend>${title} · ${rows.length}</legend>${rows.map(c=>
  `<label class="row"><input type="checkbox" checked value="${esc(c.id)}"><span>${esc(label(c))}<small>${esc(c.matiere)}</small></span></label>`
 ).join('')}</fieldset>`:''
 pop('Modifier la sélection',`<p>Décoche les cours à retirer de la séance.</p>
 <div id="selectionList">${group('Hors filtre',chosen.filter(c=>!visible.has(c.id)))}${group('Dans la liste',chosen.filter(c=>visible.has(c.id)))}</div>
 <div class="selectionActions">${btn('Annuler','close')}${btn('Appliquer · '+chosen.length+' cours','applySelection','','primary')}</div>`)
}
function applySelection(keyboard){
 const box=$('#selectionList')
 if(!box||!multi||screen!=='Bibliothèque')return
 for(const input of box.querySelectorAll('input:not(:checked)'))selected.delete(input.value)
 modal.close()
 list()
 if(keyboard){
 const target=selected.size?$('#choose [data-a="editSelection"]'):$('#view [data-a="multi"]')
 target?.focus()
 }
}
function showMatches(id){
 const c=current().find(c=>c.id===id)
 const results=c.questions.filter(q=>match(q,norm(search.trim())))
 pop(label(c),`<p>${results.length} résultat(s) pour « ${esc(search)} »</p>${results.map(q=>btn(esc(q.enonce),'one',q.id,'row')).join('')}`)
}
let warmId=0
function warmSearch(){
 const id=++warmId
 const input=qs.slice()
 let pos=0
 function slice(){
  if(id!==warmId||session||input[0]!==qs[0])return
  const started=performance.now()
  while(pos<input.length&&performance.now()-started<4)match(input[pos++],'')
  if(pos<input.length)setTimeout(slice,25)
 }
 if(!session&&lookup.size<qs.length)setTimeout(slice,100)
}
const kinds={all:'Toutes les questions',fresh:'Jamais réalisées',error:'Mes erreurs',repeated:'Erreurs répétées',unsure:'Mes hésitations',fav:'Favoris',later:'À revoir'}
// Same scoring thresholds as Engine.addAttempt. A perfect answer clears the streak.
function repeatedErrors(attempts){
 const counts=new Map()
 for(const a of attempts){
  if(a.neutral)continue
  if(a.points===1)counts.delete(a.questionId)
  else if(a.points===0||a.points===.2)counts.set(a.questionId,(counts.get(a.questionId)||0)+1)
 }
 return counts
}
function priorityReview(groups,count,counts,history){
 const rank=q=>counts.get(q.id)||0
 const last=q=>history.get(q.id)?.last||0
 return groups.flat().sort((a,b)=>rank(b)-rank(a)||last(a)-last(b)).slice(0,count)
}
function repeatedRow(){
 const counts=repeatedErrors(state.attempts)
 const n=qs.filter(q=>passes(q,'repeated',counts)).length
 const hint=n?'Au moins deux notes de 0 ou 0,2 depuis la dernière réussite. Un 1/1 retire la question de cette série.':'Aucune erreur répétée à revoir ce semestre.'
 return btn('<div><b>Erreurs répétées</b><small>'+hint+'</small></div><b>'+n+(n?'　›':'')+'</b>','target','repeated','row',n?'':'disabled')
}
function passes(q,k,counts){if(k==='repeated')return counts.get(q.id)>=2;return k==='all'||(k==='fresh'?!seen.has(q.id):k==='error'?errors.has(q.id):k==='unsure'?!!seen.get(q.id)?.unsure:state[k].includes(q.id))}
function hasDoubts(){return qs.some(q=>passes(q,"unsure"))}
function revision(){
 if(!qs.length)return '<h1>Réviser</h1>'+emptyTerm()
 function target(k){
  const n=qs.filter(q=>passes(q,k)).length
  return btn(esc(kinds[k])+'<b>'+n+'　›</b>','target',k,'row',n?'':'disabled')
 }
 return `<h1>Réviser</h1>
 <h2>Erreurs et hésitations</h2>
 <div class="actionList">${target('error')}${repeatedRow()}${hasDoubts()?target('unsure'):''}</div>
 <h2>Mes listes</h2>
 <div class="actionList">${target('later')}${target('fav')}</div>
 <h2>Découvrir</h2>${target('fresh')}
 ${btn('Historique et corrections　›','resultsTab','history','plain full')}`
}
function resultsHeader(tab){
 return `<h1>Résultats</h1><div class="resultSwitch" role="group" aria-label="Résultats">
 ${['stats','history'].map((key,i)=>btn(i?'Historique':'Statistiques','resultsTab',key,key===tab?'on':'','aria-pressed="'+(key===tab)+'"')).join('')}</div>`
}
function historyPage(){
 const runs=state.runs.filter(r=>r.end&&isSem(r)).sort((a,b)=>String(b.end).localeCompare(String(a.end)))
 return resultsHeader('history')+'<h2>Bilans et corrections</h2>'+(
 runs.map(r=>btn(`<div><b>${esc(r.name)}</b><small>${date(r.end)} · ${r.exam?'Examen':'Entraînement'} · ${E.summary(r).n} / ${r.ids.length} validées</small></div><b>${grade(E.summary(r).grade)}　›</b>`,'result',r.id,'row historyRow')).join('')||
 '<p>Aucune séance terminée ce semestre.</p>'+btn('Commencer une séance','go','Accueil'))
}
function statsPage(){
 if(!qs.length&&!globalStats)return resultsHeader('stats')+'<div class="line">'+btn('Tous les semestres','global')+'</div>'+emptyTerm()
 let a=globalStats?courses:current(),s=E.stats(a.flatMap(c=>c.questions),seen)
 return `${resultsHeader('stats')}<div class="line"><h2>${globalStats?'Tous les semestres':'Semestre '+state.sem}</h2>${btn(globalStats?'Semestre '+state.sem:'Tous les semestres','global')}</div>${metrics(s)}
 <p>La moyenne inclut tous les essais. La maîtrise mesure la part des réponses entièrement justes. Chaque question compte une seule fois dans la progression.</p><h2>Par matière</h2>
 ${uniq(a.map(c=>c.matiere)).sort().map(m=>{let t=E.stats(a.filter(c=>c.matiere===m).flatMap(c=>c.questions),seen);return `<div class="row"><div><b>${esc(m)}</b><small>${t.done} / ${t.count} réalisées · Maîtrise ${pc(t.mastery)}</small>${meter(t.progress)}</div><b>${grade(t.grade)}</b></div>`}).join('')}
 <h2>Cours à retravailler</h2><small>Classés par maîtrise croissante. Choisis un cours pour le retravailler.</small>${a.map(c=>[c,E.stats(c.questions,seen)]).filter(x=>x[1].done).sort((a,b)=>a[1].mastery-b[1].mastery).map(([c,t])=>btn(`<div>${globalStats?'Semestre '+(c.sem||1)+' · ':''}${esc(label(c))}<small>${t.done} / ${t.count} réalisées · ${grade(t.grade)}</small></div><b>${pc(t.mastery)}　›</b>`,'trainCourse',c.id,'row')).join('')||'<p>Termine une première question pour afficher ton classement.</p>'}`
}
function settings(){return `<h1>Réglages</h1>${membership.settings()}${btn('Mes signalements · '+(state.reports||[]).length+'　›','reports','','row')}<section><h2>Apparence</h2><label class="line">Thème<select id="theme">${[['auto','Automatique'],['light','Clair'],['dark','Sombre']].map(([v,n])=>`<option value="${v}" ${state.theme===v?'selected':''}>${n}</option>`).join('')}</select></label>
 <label class="line">Taille du texte<input type="range" min="14" max="21" value="${state.font}" id="font"></label>
 <label class="line">Couleur principale<select id="color">${[['#095edd','Bleu médical'],['#087465','Émeraude'],['#7241bc','Violet'],['#324560','Ardoise']].map(([v,n])=>`<option value="${v}" ${state.color===v?'selected':''}>${n}</option>`).join('')}</select></label></section>
 <section><h2>Mes données</h2><p>Les résultats de la banque commune sont synchronisés. Les cours privés, documents et séances en cours restent sur cet appareil.</p><div class="tools">${btn('Exporter ma sauvegarde','export','','primary')}${btn('Importer un JSON','import')}</div><small>Cours personnel pour le semestre ${state.sem}, sauvegarde V1 ou QCMed. Les sauvegardes se fusionnent sans écraser tes séances.</small></section>
 <details><summary>Outils avancés</summary>${btn('Exporter les anciennes données V1','legacyExport')}<div class="tools">${btn('Mes documents','desk-home')}${btn('Ajouter des questions','desk-read')}</div></details>${maintenance()}<section><h2>Aide</h2><details><summary>Comment installer QCMed ?</summary><p>${installHelp()} Exporte ta progression avant de changer de navigateur.</p></details>
 <details><summary>Comment sont calculées les notes ?</summary><p>QCM : 1, 0,5, 0,2 ou 0 point pour 0, 1, 2 ou au moins 3 discordances. QRU : 1 ou 0. Une erreur à 0 ou 0,2 reste dans le carnet jusqu’à un 1/1.</p></details>
 ${btn('Revoir la visite guidée','welcome',0)}</section>`}
function configure(cs=current(),kind='all',exam=false,paper=false,only=null){
 let ann=cs.every(official)
 cfg={cs,kind,paper,only,exam:paper||exam}
 pop(paper?'Sujet d’annales':'Nouvelle séance',`<p>${esc(cs.length===1?label(cs[0]):cs.length+' cours')}</p>
 <div id="setup">${paper?'':`<label>Mode<select id="mode"><option value="practice">Entraînement · correction immédiate</option><option value="exam" ${exam?'selected':''}>Examen · correction finale</option></select></label>
 <label>Questions<select id="kind">${Object.keys(kinds).filter(k=>k!=='unsure'||hasDoubts()).map(k=>`<option value="${k}" ${kind===k?'selected':''}>${kinds[k]}</option>`).join('')}</select></label>
 ${ann||!cs.some(official)?'':`<label><input type="checkbox" id="ann" ${kind!=='all'&&kind!=='fresh'||cs.some(official)&&cs.length<current().length?'checked':''}> Inclure les annales</label>`}
 <details><summary>Plus de filtres</summary>
 <small>Combiner avec la sélection principale</small><div class="combine">${['fav','later','error'].map(k=>`<label><input class="refine" type="checkbox" value="${k}"> ${kinds[k]}</label>`).join('')}</div><label>Difficulté<select id="level"><option value="">Toutes</option>${opts(C.DIFFICULTIES)}</select></label>
 ${!ann&&cs.some(official)?'<label><input type="checkbox" id="onlyann"> Annales uniquement</label>':''}</details>`}
 <label id="time">Durée en minutes · 0 pour désactiver<input type="number" min="0" max="600" value="0" id="mins"></label>
 <div id="size"><strong id="quantity"></strong><div class="rangeRow">${btn('−','rangeStep',-1,'','aria-label="Une question de moins"')}<input type="range" min="1" value="20" id="count" aria-label="Nombre de questions" aria-describedby="pool">${btn('+','rangeStep',1,'','aria-label="Une question de plus"')}</div></div>
 <small id="pool" role="status"></small>${btn('Modifier les filtres','relaxFilters','','full','id="relaxFilters" hidden')}${btn('Démarrer','start','','primary full','id="start"')}</div>`)
 update(true)
}
function update(reset){
 cfg.exam=cfg.paper||$('#mode').value==='exam'
 $('#time').hidden=!cfg.exam;$('#size').hidden=cfg.paper
 const k=$('#kind')?.value||'all',level=$('#level')?.value
 cfg.repeated=k==='repeated'?repeatedErrors(state.attempts):null
 const refine=[...document.querySelectorAll('.refine:checked')].map(e=>e.value)
 const exclude=cfg.exam&&!cfg.paper&&cfg.cs.some(c=>!Study.eligible(c))
 const sources=cfg.cs.filter(c=>!exclude||Study.eligible(c)).filter(c=>$('#onlyann')?.checked?official(c):!official(c)||!$('#ann')||$('#ann').checked)
 const inScope=q=>!cfg.only||cfg.only.has(q.id)
 const matches=(q,kind,difficulty,extra)=>passes(q,kind,cfg.repeated)&&extra.every(key=>passes(q,key))&&(!difficulty||q.difficulte===difficulty)
 const groups=sources.map(c=>c.questions.filter(q=>inScope(q)&&matches(q,k,level,refine)))
 cfg.groups=groups
 let n=groups.reduce((s,g)=>s+g.length,0)
 if(reset)cfg.requested=Math.min(n||20,20)
 cfg.available=n
 const count=$('#count')
 count.max=Math.max(1,n)
 count.value=Math.min(cfg.requested,n)
 count.disabled=n<2
 renderQuantity()
 const info=exclude?' · Cours hors examen exclus':''
 $('#pool').textContent=!n?'Aucune question disponible. Modifie les filtres ou la sélection.'+info:
  n+(n===1?' disponible':' disponibles')+info+(cfg.paper?' · Ordre du sujet conservé':cfg.repeated?' · Erreurs les plus fréquentes en premier':k==='all'?' · Inédites en priorité':' · Répartition équilibrée')
 $('#start').disabled=!n
 const action=$('#relaxFilters')
 action.hidden=true
 cfg.recovery=null
 if(n||cfg.paper)return
 const pool=sources.flatMap(c=>c.questions.filter(inScope))
 if(!pool.length){
 $('#pool').textContent=exclude?'Aucune question éligible. Vérifie le mode examen et les cours sélectionnés.':'Aucune question dans cette sélection. Vérifie les cours et les annales.'
 return
 }
 // Keep the main revision category whenever possible.
 const options=[]
 if(level)options.push(['Toutes les difficultés',k,'',refine])
 for(const key of refine)options.push(['Retirer « '+kinds[key]+' »',k,level,refine.filter(x=>x!==key)])
 if(refine.length>1)options.push(['Retirer les critères supplémentaires',k,level,[]])
 if(level&&refine.length)options.push(['Retirer la difficulté et les critères supplémentaires',k,'',[]])
 if(k!=='all'&&(level||refine.length))options.push(['Retirer « '+kinds[k]+' »', 'all',level,refine])
 if(k!=='all')options.push(['Toutes les questions de la sélection','all','',[]])
 for(const [title,kind,difficulty,extra] of options){
 const total=pool.filter(q=>matches(q,kind,difficulty,extra)).length
 if(!total)continue
 cfg.recovery={kind,difficulty,extra}
 action.textContent=title+' · '+total+' disponible'+(total>1?'s':'')
 action.hidden=false
 $('#pool').textContent='Aucune question ne correspond aux filtres actuels.'
 break
 }
}
function relaxFilters(){
 if(!cfg.recovery||cfg.paper||cfg.available)return
 const {kind,difficulty,extra}=cfg.recovery
 $('#kind').value=kind
 $('#level').value=difficulty
 for(const box of document.querySelectorAll('#setup .refine'))box.checked=extra.includes(box.value)
 update(false)
 $('#start').focus()
}
function renderQuantity(){
 const n=cfg.available,value=n?+$('#count').value:0
 $('#quantity').textContent=value+(value===1?' question':' questions')+(n&&value<cfg.requested?' sur '+cfg.requested+' demandées':'')
 $('#size [data-v="-1"]').disabled=value<=1
 $('#size [data-v="1"]').disabled=value>=n
}
function chooseQuantity(value){
 if(cfg.available<2)return
 cfg.requested=Math.max(1,Math.min(cfg.available,+value))
 $('#count').value=cfg.requested
 renderQuantity()
}
function start(items,exam=false,mins=0,paper=false){
 if(!items.length)return toast('Aucune question disponible')
 let r={id:C.uid(),sem:state.sem,ids:items.map(q=>q.id),orders:items.map(q=>E.order(q,official(owner.get(q.id)))),answers:{},drafts:{},i:0,exam,paper,mins,left:mins*60000,started:C.now(),name:uniq(items.map(q=>q.matiere)).join(' · ')}
 state.runs.unshift(r);openRun(r);return r
}
function openRun(r,readOnly=false){
 if(!readOnly){
 if(!r.tab)r.tab=Object.hasOwn(path,screen)?screen:'Accueil'
 state.activeRun=r.id
 if(history.state?.qcAway)history.replaceState({qcRun:r.id},'')
 away=null
 }
 modal.close();review=readOnly;session=r;screen='Séance';focusMode=false
 if(!readOnly){if(!r.anchor)r.anchor=Date.now();save()}
 clearInterval(tick);question();if(!readOnly)restorePosition(r);if(!readOnly&&r.left>0){tick=setInterval(clock,500);clock()}
}
function remaining(){return session.left>0?Math.max(0,session.left-(Date.now()-session.anchor)):0}
function clock(){
 if(!session||review||!session.left||document.hidden||!$('#clock'))return
 let s=Math.ceil(remaining()/1000)
 $('#clock').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
 // Leave any open form intact. The next tick will retry after it closes.
 if(s>0||modal.open)return
 clearInterval(tick);session.left=0;save()
 const pending=session.ids.some((_,i)=>!session.answers[i])
 const end=pending?btn('Vérifier avant de terminer','exit'):btn('Terminer maintenant','finish')
 pop('Temps écoulé',end+btn('Continuer sans chrono','close','','primary'))
}


function unique(q){return Study.single(q)}
function needsSingleChoice(q,selected){return selected.length>1&&unique(q)}
function question(){
 Tutor.close()
 let r=session,i=r.i,q=byId.get(r.ids[i]),c=owner.get(q.id),s=E.summary(r),imgs=C.questionImages(q)
 document.body.className='running'+(focusMode?' focus':'')
 view.tabIndex=-1
 view.setAttribute('role','region')
 view.setAttribute('aria-labelledby','questionStem')
 $('#crumb').textContent=review?'Correction':r.exam?'Examen':'Entraînement'
 view.innerHTML=`<div class="line"><div>${btn(review?'‹ Bilan':'‹ Quitter',review?'result':'exit',r.id,'plain')}${btn((i+1)+' / '+r.ids.length+' ▦','grid','','','aria-label="Grille des questions, question '+(i+1)+' sur '+r.ids.length+'" aria-haspopup="dialog"')} <b id="clock"></b></div>${btn(focusMode?'Afficher le menu':'Concentration','focus','','plain')}</div>
 ${meter(100*s.n/r.ids.length)}
 <div class="line"><small>${esc(c.matiere)}　/　${esc(label(c))}</small><div class="tools">${['fav','later'].map((k,j)=>btn((j?'⚑ À revoir':'★ Favori'),'flag',k,state[k].includes(q.id)?'on':'','aria-pressed="'+state[k].includes(q.id)+'"')).join('')}</div></div>
 <div class="question ${imgs.length?'illustrated':''}">${imgs.length?`<div class="images">${imgs.map((im,j)=>btn(`<img decoding="async" src="${esc(im.src)}" alt="${esc(im.alt)}"><small>${esc(im.legende||'Agrandir')}</small>`,'zoom',j,'plain')).join('')}</div>`:''}
 <div><span class="pill">${unique(q)?'QRU · Une seule réponse':'QCM · Une ou plusieurs réponses'}</span> <small class="inline">${esc(q.difficulte)} ${official(c)?' · Annale '+esc(c.nom.match(/\d{4}/)?.[0]||''):''}</small>
 
 ${review&&state.changes?.some(x=>x.id===q.id&&x.before.stem&&x.at>r.end)?'<p>Question révisée depuis cette séance. La note d’origine est conservée. Consulte l’historique sous la correction.</p>':''}
 <h2 class="stem" id="questionStem">${esc(q.enonce)}</h2><div id="wholeChat"></div><div id="options" tabindex="-1" role="group" aria-label="Propositions"></div><div id="explain"></div>${review&&r.missOrigin?btn('‹ Retour aux items à revoir','backToMisses',r.id,'full','aria-haspopup="dialog"'):''}${reviewLinks(r)}</div></div>
 <div class="dock" id="bar" role="group" aria-label="Actions de la séance"></div>`
 document.querySelector('main > #bar')?.remove()
 $('main').append(view.querySelector('#bar'))
 drawAnswers();view.scrollTop=0;window.scrollTo(0,0)
}
function chatButton(id,label){
 return btn(id?'ChatGPT ↗':'Expliquer la question avec ChatGPT ↗','chat',id,'chatLink','aria-label="'+label+'"')
}
function answerFeedback(truth,checked){
 return checked?(truth?'Bien cochée':'Cochée à tort'):(truth?'Oubliée':'Bien écartée')
}
function correctionReview(q,order,chosen,validated){
 const notes=new Map(),rows=[]
 for(const [i,id] of order.entries()){
  const p=q.propositions.find(p=>p.id===id),truth=q.reponsesCorrectes.includes(id)
  const status=validated?answerFeedback(truth,chosen.includes(id)):truth?'Vrai':'Faux'
  const note=!owner.get(q.id)?.custom&&Tutor.detail(q,p)
  const label='ABCDE'[i]
  if(note){
   if(!notes.has(note))notes.set(note,[])
   notes.get(note).push(label)
  }
  const why=Tutor.reason(p)
  rows.push('<p><b>'+label+' · '+status+'</b> — '+esc(p.texte)+(!why||/selon la clé du PDF/i.test(why)?'':'<br>'+esc(why))+'</p>')
 }
 const reminders=Array.from(notes,([note,letters])=>'<p><b>'+letters.join(', ')+' · À retenir</b><br>'+esc(note.explanation)+'<br><small>'+esc(note.ref)+'</small></p>')
 return rows.join('')+reminders.join('')
}
function drawAnswers(){
 let r=session,i=r.i,q=byId.get(r.ids[i]),a=r.answers[i],show=review||!r.exam&&a,chosen=r.drafts[i]||a?.selected||[],s=E.summary(r)
 $('#options').setAttribute('aria-label',show?'Correction des propositions':'Propositions')
 const conflict=!show&&needsSingleChoice(q,chosen)
 const keepAnswer=conflict&&a&&!r.drafts[i]
 const order=r.orders[i],letter=id=>'ABCDE'[order.indexOf(id)]

 $('#wholeChat').innerHTML=show?chatButton('','Expliquer toute la question dans ChatGPT'):keepAnswer?'<p role="status">Ta réponse déjà validée est conservée. Pour la modifier, choisis une seule proposition dans ce QRU.</p>':conflict?'<p role="alert">Cette question est maintenant un QRU. Sélectionne une seule proposition pour remplacer tes anciens choix.</p>':''
 $('#options').innerHTML=order.map(id=>{
 const p=q.propositions.find(p=>p.id===id),checked=chosen.includes(id),truth=q.reponsesCorrectes.includes(id)
 const cls=show?truth?checked?'right':'right omitted':checked?'wrong':'':checked?'on':''
 const feedback=show&&a?answerFeedback(truth,checked):''
 const target=review&&r.missOrigin?.index===String(i)&&r.missOrigin.letter===letter(id)
 const marker=target?`<div class="tools"><span class="pill">Item à revoir</span>${btn('↑ Énoncé','missStem','','plain','aria-label="Revenir à l’énoncé"')}</div>`:''
 const content=`<span class="box">${checked?'✓':''}</span><div class="itemBody">${marker}<b>${letter(id)}.</b> ${esc(p.texte)}`
 if(!show)return btn(content+'</div>','answer',id,'choice '+cls,'aria-pressed="'+checked+'"')
 const toggle=!owner.get(q.id)?.custom&&Tutor.detail(q,p)?btn('<span class="toggleWhy">Correction détaillée</span>','tutor',id,'detailToggle','aria-expanded="false" aria-controls="why-'+letter(id)+'"'):''
 const attrs=target?' id="missTarget" tabindex="-1" role="group" aria-label="Proposition '+letter(id)+' à revoir"':''
 return `<div class="itemFold"><div class="choice ${cls}"${attrs}>${content}<span class="whyItem">${truth?'Vrai':'Faux'}${feedback?' · '+feedback:''}${Tutor.reason(p)?' · '+esc(Tutor.reason(p)):''}</span><div class="itemActions">${toggle}${chatButton(id,'Expliquer l’item '+letter(id)+' dans ChatGPT')}</div></div></div>${toggle?`<div id="why-${letter(id)}" class="tutor" aria-live="polite" hidden></div>`:''}</div>`
 }).join('')
 if(show&&a?.unsure)$('#options').insertAdjacentHTML('beforeend','<small>Hésitation signalée pour cette réponse</small>')
 $('#explain').innerHTML=show?`<section><b id="questionPoints" class="pts p${a?.points===1?1:a?.points?2:0}">${a?num(a.points)+' / 1':'Non validée'}</b><p>${esc(q.source)}</p><details class="wholeKey"><summary>Correction détaillée de la question</summary>${correctionReview(q,order,chosen,!!a)}<details><summary>Corrigé d’origine</summary>${order.join('')!==q.propositions.map(p=>p.id).join('')?'<small>Lettre du corrigé → lettre affichée<br>'+q.propositions.map(p=>p.id+' → '+letter(p.id)).join(' · ')+'</small>':''}<p>${esc(q.correction)}</p></details></details>${issueButtons(q)}</section>`:''
 drawBar(r,i,show,a,keepAnswer?[]:chosen,s,conflict)
}
function drawBar(r,i,show,a,chosen,s,conflict){
 const last=i===r.ids.length-1
 const score=r.exam&&!review?s.n+(s.n===1?' validée':' validées'):
  show?btn('<b>'+grade(s.grade)+'</b><small>Voir la correction</small>','seeCorrection','','correctionJump','aria-controls="options"'):
  `<b>${grade(s.grade)}</b><small>${s.good} justes · ${s.partial} part. · ${s.bad} fausses</small>`
 $('#bar').innerHTML=`${btn('‹','prev','','','aria-label="Précédent" '+(i?'':'disabled'))}<div class="score">${score}</div>${!show&&(chosen.length||!r.exam)?btn(r.exam&&a?'Confirmer':'Valider ma réponse','validate',i,'primary',chosen.length&&!conflict?'':'disabled'):btn(last?(review?'Bilan':'Terminer'):'Suivant →','next',i,'primary',show&&a?'aria-describedby="questionPoints"':'')}`
}
function pick(el,id){
 let r=session,i=r.i,q=byId.get(r.ids[i]);if(review||(!r.exam&&r.answers[i]))return
 let a=r.drafts[i]||r.answers[i]?.selected||[]
 if(needsSingleChoice(q,a)){
  $('#wholeChat').innerHTML=''
  r.drafts[i]=[id]
 }else r.drafts[i]=a.includes(id)?a.filter(x=>x!==id):unique(q)?[id]:[...a,id]
 if(r.exam)delete r.answers[i]
 for(let b of $('#options').children){if(b.dataset.a!=='answer')continue;let on=r.drafts[i].includes(b.dataset.v);b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));b.firstElementChild.textContent=on?'✓':''}
 if(r.exam){drawBar(r,i,false,r.answers[i],r.drafts[i],E.summary(r))
 const m=$('.running #view > progress');if(m)m.value=100*Object.keys(r.answers).length/r.ids.length}
 else $('#bar .primary').disabled=!r.drafts[i].length
 persistDraft(r)
}
function validate(i,keyboard=false){
 let r=session;if(review||r.i!==+i||(!r.exam&&r.answers[i]))return
 let q=byId.get(r.ids[i]),selected=r.drafts[i]||r.answers[i]?.selected
 if(!selected?.length||needsSingleChoice(q,selected))return
 let a={selected,unsure:!!r.doubts?.[i],at:C.now(),...C.score(q,selected,{mode:'p2'})}
 r.answers[i]=a;delete r.drafts[i]
 if(!r.exam){
  record(r,i)
  const scroll=view.scrollTop
  drawAnswers()
  if(keyboard)$('#bar [data-a="next"]')?.focus({preventScroll:true})
  view.scrollTop=scroll
  save()
 }else{
  if(+i===r.ids.length-1&&E.summary(r).n<r.ids.length)save()
  next(i,keyboard)
 }
}
function record(r,i){const a={...r.answers[i],id:r.id+':'+i,questionId:r.ids[i]};state.attempts.push(a);E.addAttempt(seen,errors,a)}
function move(i,keyboard=false){
 if(i<0||i>=session.ids.length)return
 modal.close()
 session.i=i
 if(!review)save()
 question()
 if(keyboard)view.focus({preventScroll:true})
}
function next(i,keyboard=false){
 if(session.i!==+i)return
 if(+i<session.ids.length-1)move(+i+1,keyboard)
 else if(review)result(session)
 else if(E.summary(session).n===session.ids.length)finish()
 else exitRun()
}
function exitRun(){
 const r=session,s=E.summary(r)
 const pending=r.ids.map((_,i)=>i).filter(i=>!r.answers[i])
 const drafts=pending.filter(i=>r.drafts?.[i]?.length)
 const nextMissing=pending.find(i=>i>r.i)??pending[0]
 pop('Quitter la séance ?',`<p>${s.n} / ${r.ids.length} validées · ${r.ids.length-s.n} restantes${r.exam?'':' · '+grade(s.grade)}</p><p>Seules les réponses validées compteront dans ta note.</p>
 ${drafts.length?'<p>En terminant, tu perdras '+drafts.length+(drafts.length===1?' brouillon.':' brouillons.')+'</p>'+btn('Revoir le brouillon · Q'+(drafts[0]+1),'jump',drafts[0],'full'):''}
 ${nextMissing!=null&&!drafts.includes(nextMissing)?btn('Question à valider · Q'+(nextMissing+1),'jump',nextMissing,'full'):''}
 ${btn('Reprendre plus tard','pause','','full')}${btn('Terminer et obtenir ma note','finish','','primary full',s.n?'':'disabled')}${btn('Abandonner la séance','abandon','','plain full')}`)
}
function finish(){
 const r=session;if(!r||r.end||!Object.keys(r.answers).length)return toast('Valide au moins une question.')
 if(r.exam){for(const i of Object.keys(r.answers))state.attempts.push({...r.answers[i],id:r.id+':'+i,questionId:r.ids[i]});({seen,errors}=E.analytics(state.attempts))}
 state.activeRun=null;away=null;r.end=C.now();r.drafts={};save();result(r)
 if(r.personalJ&&membership.personal())$('#planner').onclick(r.personalJ,E.summary(r).grade*5,r.id).catch(()=>toast('Résultat enregistré. Ouvre le planning pour valider ton J.'))
}
let drill=null
modal.addEventListener('close',()=>{if(!modal.open)drill=null})
function startDrill(r){
 if(!r?.end)return
 const cards=[]
 for(const [i,a] of Object.entries(r.answers)){
  const q=byId.get(r.ids[i])
  if(!q)continue
  for(const id of E.misses(q,r.orders[i],a)){
   const p=q.propositions.find(p=>p.id===id)
   if(p)cards.push({i,q,p,order:r.orders[i]})
  }
 }
 if(!cards.length)return toast('Aucun item à reprendre avec le corrigé actuel.')
 drill={cards,index:0,retry:[],round:1}
 showCard()
}
function showCard(choice){
 const d=drill
 if(!d||d.index>=d.cards.length)return
 const {i,q,p,order}=d.cards[d.index],truth=q.reponsesCorrectes.includes(p.id)
 const letter='ABCDE'[order.indexOf(p.id)]
 const label=letter===p.id?letter:letter+' (source '+p.id+')'
 const dependent=/précédentes?|ci-dessus|toutes les autres|(?:réponses?|propositions?|items?)\s+[A-E]\b/i.test(p.texte)
 const others=q.propositions.filter(x=>x.id!==p.id).map(x=>'<p><b>'+esc(x.id)+'.</b> '+esc(x.texte)+'</p>').join('')
 const context='<details'+(dependent?' open':'')+'><summary>Autres propositions · ordre source</summary>'+others+'</details>'
 const negative=/\bne (?:fait|font|sont|correspond|correspondent|doit|doivent) pas\b|\b(?:fausses?|inexactes?|erronées?)\s*\?/i.test(q.enonce)
 const revealed=choice!==undefined
 if(revealed&&d.revealed)return
 d.revealed=revealed
 const images=C.questionImages(q).map(im=>'<img style="width:100%;border-radius:12px" src="'+esc(im.src)+'" alt="'+esc(im.alt)+'"><small>'+esc(im.legende||'')+'</small>').join('')
 let controls='<div class="tools">'+btn(negative?'À cocher':'Vrai','decide','yes','','style="flex:1"')+btn(negative?'À écarter':'Faux','decide','no','','style="flex:1"')+'</div>'
 if(revealed){
  const ok=choice===truth
  if(!ok)d.retry.push(d.cards[d.index])
  const why=Tutor.reason(p)
  controls='<section role="status"><b>'+(ok?'Bien vu':'À reprendre')+' · '+(negative?(truth?'À cocher':'À écarter'):(truth?'Vrai':'Faux'))+'</b>'+(why?'<p>'+esc(why)+'</p>':'')+'<small>'+esc(q.source)+'</small></section>'+
   btn(d.index+1===d.cards.length?'Voir le bilan':'Carte suivante','advanceCard','','primary full')
 }
 pop('Carte '+(d.index+1)+' / '+d.cards.length,
  '<small>Tour '+d.round+' · Question '+(+i+1)+' · Sans effet sur tes statistiques</small><p>'+esc(q.enonce)+'</p>'+images+
  '<section><b>'+esc(label)+'. '+esc(p.texte)+'</b></section>'+context+controls)
 const target=revealed?$('#panel [role="status"]'):$('#heading')
 target.tabIndex=-1
 target.focus({preventScroll:true})
 if(revealed)target.scrollIntoView({block:'nearest'})
}
function advanceCard(){
 const d=drill
 if(!d?.revealed)return
 d.revealed=false
 if(++d.index<d.cards.length)return showCard()
 const n=d.retry.length
 pop('Bilan du tour '+d.round,'<p>'+ (d.cards.length-n)+' / '+d.cards.length+' réponses justes</p>'+
  (n?btn('Reprendre les erreurs ('+n+')','retryCards','','primary full'):'<p>Tu as réussi toutes les cartes de ce tour.</p>')+
  btn('Retour au bilan de séance','close','','full'))
 $('#panel [data-a="retryCards"], #panel .full').focus()
}
function incorrectItems(r,page=0){
 const mistakes=[]
 for(const [i,a] of Object.entries(r.answers)){
  const q=byId.get(r.ids[i])
  for(const id of E.misses(q,r.orders[i],a))mistakes.push({q,i,id,a})
 }
 const rows=mistakes.slice(page*8,page*8+8).map(({q,i,id,a})=>{
  const letter='ABCDE'[r.orders[i].indexOf(id)]
  const p=q.propositions.find(p=>p.id===id)
  return `<section><small>Question ${+i+1} · ${esc(q.enonce)}</small><p><b>${letter}. ${esc(p.texte)}</b></p><p>${a.selected.includes(id)?'Faux · Coché à tort':'Vrai · Oublié'} — ${esc(Tutor.reason(p))}</p>${btn('Voir la question','inspect',r.id,'plain','data-index="'+i+'" data-page="'+page+'" data-letter="'+letter+'" aria-label="Voir la question '+(+i+1)+', proposition '+letter+'"')}</section>`
 }).join('')
 pop('Items à revoir · '+mistakes.length,rows+`<div class="line">${page?btn('Précédents','missPage',r.id,'','data-index="'+(page-1)+'"'):''}${mistakes.length>(page+1)*8?btn('Suivants','missPage',r.id,'','data-index="'+(page+1)+'"'):''}</div>`)
}
function inspectMiss(r,button,keyboard){
 const {index,page,letter}=button.dataset
 const missOrigin={index,page:+page,letter,top:modal.scrollTop}
 openRun({...r,i:+index,missOrigin},true)
 const target=$('#missTarget')
 if(keyboard)(target||view).focus({preventScroll:true})
 if(!target)return
 const reveal=()=>{
 const box=view.getBoundingClientRect(),rect=target.getBoundingClientRect()
 if(rect.top<box.top||rect.bottom>box.bottom){
 view.scrollTop+=rect.top-box.top-Math.min(60,box.height*0.12)
 }
 }
 reveal()
 afterQuestionImages(session,session.i,reveal)
}
function backToMisses(){
 const origin=session?.missOrigin
 if(!review||!origin)return
 incorrectItems(session,origin.page)
 modal.scrollTop=origin.top
 const button=Array.from(modal.querySelectorAll('[data-a="inspect"]')).find(el=>
  el.dataset.index===origin.index&&el.dataset.letter===origin.letter)
 if(!button)return
 button.focus({preventScroll:true})
 const bounds=modal.getBoundingClientRect(),rect=button.getBoundingClientRect()
 if(rect.top<bounds.top||rect.bottom>bounds.bottom)button.scrollIntoView({block:'center'})
}
// The read-only session shares its question list with the completed run.
const reviewMarks=new WeakMap()
const planningReturns=new WeakMap()
function rememberReview(r){
 const key=$('.wholeKey[open]')
 const item=$('#options [data-a="tutor"][aria-expanded="true"]')?.dataset.v
 if(!r.i&&!view.scrollTop&&!item&&!key&&!focusMode){reviewMarks.delete(r.ids);return}
 reviewMarks.set(r.ids,{index:r.i,id:r.ids[r.i],top:view.scrollTop,focusMode,item,
  key:key?{top:key.scrollTop,original:!!key.querySelector('details[open]')}:null})
}
function reviewMark(r){
 const mark=reviewMarks.get(r.ids)
 return mark&&r.ids[mark.index]===mark.id?mark:null
}
function resumeReview(r,keyboard){
 const mark=reviewMark(r)
 openRun({...r,i:mark?.index??0},true)
 if(mark){
 if(mark.focusMode)$('#view [data-a="focus"]')?.click()
 if(mark.item){
 const button=Array.from(view.querySelectorAll('[data-a="tutor"]')).find(el=>el.dataset.v===mark.item)
 if(button)Tutor.open(byId.get(mark.id),owner.get(mark.id),session,mark.index,mark.item,button)
 }
 const key=$('.wholeKey')
 if(key&&mark.key){
 key.open=true
 const original=key.querySelector('details')
 if(original)original.open=mark.key.original
 key.scrollTop=mark.key.top
 }
 restoreScroll(session,mark.index,mark.top)
 }
 if(keyboard)view.focus({preventScroll:true})
}
function result(r){
 go('Statistiques','bilan');screen='Bilan';let s=E.summary(r),items=Object.keys(r.answers).map(i=>byId.get(r.ids[i]))
 const mark=reviewMark(r)
 const breakdown=f=>uniq(items.map(f)).map(k=>{const a=Object.keys(r.answers).filter(i=>f(byId.get(r.ids[i]))===k).map(i=>r.answers[i]);return `<p>${esc(k)} · ${grade(E.summary({answers:a}).grade)} (${a.length})</p>`}).join('')
 let previous=state.runs.find(x=>x.end&&x.end<r.end&&x.sem===r.sem&&x.name===r.name&&x.exam===r.exam)
 view.innerHTML=`${btn('‹ Historique','historyReturn',r.id,'plain')}${planningReturns.has(r.ids)?btn('Retour au tour planifié','returnPlanning',r.id,'full','aria-haspopup="dialog"'):''}<h1>Bilan de séance</h1><div class="hero"><div><div class="tag">${esc(r.name)}</div><h2>${grade(s.grade)} · ${pc(Math.round(s.grade*5))}</h2><p>${num(s.grade*s.n/20)} points sur ${s.n} · ${r.ids.length-s.n} non évaluées</p></div></div>
 ${state.attempts.some(a=>a.neutral&&a.id.startsWith(r.id+':'))?'<p>Note historique. Certaines réponses ont été neutralisées dans les statistiques après correction.</p>':''}<section><b>${s.good} justes　 ${s.partial} partielles　 ${s.bad} fausses</b><details><summary>Voir le détail des résultats</summary>${previous?'Séance précédente · '+grade(E.summary(previous).grade):''}<h3>Matières</h3>${breakdown(q=>q.matiere)}<h3>Cours</h3>${breakdown(q=>q.cours)}</details>
 ${mark?btn('Reprendre la correction · Q'+(mark.index+1)+' / '+r.ids.length,'resumeReview',r.id,'primary full')+btn('Depuis la première question','review',r.id,'full'):btn('Consulter la correction','review',r.id,'primary full')}${s.n>s.good?btn('Cartes vrai / faux · Mes erreurs','cards',r.id,'full')+btn('Voir uniquement les items ratés','missPage',r.id,'full'):''}${s.n<r.ids.length?btn('Faire les questions non évaluées ('+(r.ids.length-s.n)+')','skipped',r.id,'full'):''}${Object.values(r.answers).some(a=>a.unsure)?btn('Rejouer mes hésitations','retryDoubts',r.id,'full'):''}</section><div class="tools">${btn('Nouvelle série','again',r.id)}${btn('Refaire mes erreurs','redoErrors',r.id,'',s.n===s.good?'disabled':'')}${btn('Refaire la série','repeat',r.id)}</div>`
}
function grid(page=Math.floor(session.i/60)){
 const r=session,offset=60*page,total=r.ids.length,blind=r.exam&&!review
 const draft=i=>!review&&!r.answers[i]&&!!r.drafts?.[i]?.length
 const remaining=[],marked=new Set(state.later)
 let drafts=0
 r.ids.forEach((_,i)=>{
  if(!r.answers[i])remaining.push(i)
  if(draft(i))drafts++
 })
 const target=remaining.find(i=>i>r.i)??remaining[0]
 const summary=review
  ?(total-remaining.length)+' / '+total+' évaluées'
  :remaining.length+' à valider sur '+total+(drafts?' · ✎ '+drafts+(drafts===1?' brouillon':' brouillons'):'')
 const shortcut=!review&&target!=null&&target!==r.i
  ?btn('Prochaine à valider · '+(target+1),'jump',target,'full'):''
 const pages=total>60?'<div class="line">'+
  btn('‹','gridPage',page-1,'','aria-label="Page précédente"'+(page?'':' disabled'))+
  (offset+1)+' – '+Math.min(offset+60,total)+' / '+total+
  btn('›','gridPage',page+1,'','aria-label="Page suivante"'+(offset+60<total?'':' disabled'))+'</div>':''
 const cells=r.ids.slice(offset,offset+60).map((id,j)=>{
  const i=offset+j,a=r.answers[i],flag=marked.has(id)
  const status=!a?(review?'non évaluée':draft(i)?'brouillon non validé':'sans réponse')
   :blind?'validée':a.points===1?'juste':a.points?'partiellement juste':'fausse'
  const color=!a?'':blind?'on':a.points===1?'right':a.points?'mid':'wrong'
  const label='Question '+(i+1)+', '+status+(flag?', à revoir':'')
  return btn((i+1)+(draft(i)?' ✎':'')+(flag?' ⚑':''),'jump',i,color+(i===r.i?' here':''),
   'aria-label="'+label+'"'+(i===r.i?' aria-current="step"':''))
 }).join('')
 pop('Questions','<p>'+summary+'</p>'+shortcut+reviewLinks(r)+pages+'<div class="grid">'+cells+'</div>')
}
function reviewLinks(r){
 if(!review)return ''
 // Follow the original session scores, even if the answer key has changed.
 let prev=-1,next=-1
 for(let i=0;i<r.ids.length;i++){
 const points=r.answers[i]?.points
 if(i===r.i||!Number.isFinite(points)||points>=1)continue
 if(i<r.i)prev=i
 else{next=i;break}
 }
 if(prev<0&&next<0)return ''
 const link=(i,back)=>i<0?'':btn((back?'‹ Q':'Q')+(i+1)+(back?'':' ›'),'jump',i,'',
  'aria-label="Erreur '+(back?'précédente':'suivante')+', question '+(i+1)+'"')
 return `<div role="group" aria-label="Erreurs du bilan"><small>Erreurs du bilan · réponses partielles incluses</small><div class="line">${link(prev,true)}${link(next,false)}</div></div>`
}
function exportFile(){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([JSON.stringify({format:'qcmed-beta-2',state,custom:courses.filter(c=>c.custom)})],{type:'application/json'}))
 link.download='QCMed-'+C.now().slice(0,10)+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
function convert(s){
 let runs=[...s.sessions,...(s.active?[s.active]:[])].reverse().map(t=>({id:t.id,sem:1,ids:t.items.map(x=>x.question.id),orders:t.items.map(x=>x.question.propositions.map(p=>p.id)),name:uniq(t.items.map(x=>x.question.matiere)).join(' · '),answers:t.answers,drafts:t.drafts,i:Math.min(t.items.length-1,t.index),exam:t.mode==='exam',started:t.startedAt,end:t.finishedAt,mins:0,left:0}))
 return {runs,attempts:s.attempts,fav:[],later:[]}
}
async function legacyData(){
 if(readyApp&&!membership.primary())return null
 if(indexedDB.databases&&!(await indexedDB.databases()).some(x=>x.name==='qcm-medecine'))return null
 const old=await new Promise((resolve,reject)=>{
  const req=indexedDB.open('qcm-medecine')
  req.onupgradeneeded=()=>{req.transaction.abort();resolve(null)}
  req.onsuccess=()=>resolve(req.result)
  req.onerror=()=>reject(req.error)
 })
 if(!old)return null
 try{return await request(old.transaction('state','readonly').objectStore('state').get('main'))}
 finally{old.close()}
}
async function recoverLegacy(){
 if(state.legacyDone)return
 try{
  const data=await legacyData()
  if(data&&(data.attempts?.length||data.sessions?.length||data.active||data.courses?.some(c=>!courses.some(n=>n.id===c.id)))){
   await mergeData({format:'qcm-medecine-backup',version:1,data},state.rev,true)
   return
  }
  state.legacyDone=true
  await save()
 }catch(e){
  legacyWarning=true
  console.warn('Reprise V1 impossible',e.message)
 }
}
async function exportLegacy(){
 try{
  const data=await legacyData()
  if(!data)throw Error()
  fileJSON('QCMed-V1',C.backup(data))
 }catch{toast('Aucune sauvegarde V1 accessible dans ce navigateur.')}
}
let legacyWarning=false
async function ingest(file){
 if(!file||!readyApp||blocked||updating)return
 const rev=state.rev
 try{
 await mergeData(JSON.parse(await file.text()),rev,false)
 }catch(e){toast('Import impossible · '+e.message)}
}
async function mergeData(raw,rev,legacy){
 let imported,add=[]
 if(raw.format==='qcm-medecine-backup'){let s=C.validateBackup(raw);imported=convert(s);add=s.courses}
 else if(raw.format==='qcmed-beta-2'){imported=raw.state;add=raw.custom}
 else if(raw.cours)add=[{...raw.cours,questions:raw.questions,sem:state.sem}]
 else throw Error('Format non reconnu')
 const ids=new Map(byId),known=new Set(courses.map(c=>c.id)),custom=courses.filter(c=>c.custom)
 for(const c of add){
 const v=C.validateBank({version:1,cours:c,questions:c.questions})
 if(v.errors.length)throw Error(v.errors[0])
 if(known.has(c.id)){
 if(!imported||!c.questions.every(q=>ids.has(q.id)&&owner.get(q.id)?.id===c.id))throw Error('Ce cours existe déjà ou a changé.')
 continue}
 if(c.questions.some(q=>ids.has(q.id)))throw Error('Identifiant de question déjà utilisé.')
 const fresh={...v.course,week:/^([1-9]|[1-4]\d|5[0-3])$/.test(c.week)?String(c.week):'',origin:['annale','creation','variante'].includes(c.origin)?c.origin:undefined,year:String(c.year||''),sem:c.sem===2?2:1,custom:Date.now()}
 known.add(c.id);custom.push(fresh);for(const q of fresh.questions)ids.set(q.id,q)
 }
 if(rev!==state.rev||session||(!legacy&&screen!=='Réglages'))throw Error('Réessaie depuis les réglages.')
 const prev=structuredClone(state),next=structuredClone(state)
 if(imported){
 const okId=x=>typeof x==='string'&&x.length>0&&x.length<=250
 const valid=a=>a&&Number.isFinite(a.points)&&a.points>=-1&&a.points<=1&&typeof a.correct==='boolean'&&Array.isArray(a.selected)&&a.selected.every(id=>typeof id==='string'&&/^[A-E]$/.test(id))
 if(!Array.isArray(imported.runs)||!Array.isArray(imported.attempts))throw Error('Données absentes')
 const reports=new Map((next.reports||[]).map(x=>[x.id,x]))
 for(const v of imported.reports||[])if(ids.has(v.id)&&!reports.has(v.id)&&typeof v.type==='string'&&typeof v.note==='string')reports.set(v.id,{id:v.id,type:v.type.slice(0,80),item:/^[A-E]$/.test(v.item||'')?v.item:'',revision:typeof v.revision==='string'?v.revision.slice(0,100):'',note:v.note.slice(0,800),at:v.at})
 next.reports=[...reports.values()]
 for(const r of imported.runs){
 if(!okId(r.id)||!Array.isArray(r.ids)||!Array.isArray(r.orders)||!r.answers||Array.isArray(r.answers)||!r.drafts||r.end&&!Object.keys(r.answers).length||![1,2].includes(r.sem)||typeof r.name!=='string'||!Number.isInteger(r.i)||r.i<0||r.i>=r.ids.length||!r.ids.every((id,i)=>ids.has(id)&&JSON.stringify([...r.orders[i]].sort())===JSON.stringify(ids.get(id).propositions.map(p=>p.id).sort()))||!Object.entries(r.answers).every(([i,a])=>r.ids[i]&&valid(a))||!Object.values(r.drafts).every(Array.isArray))throw Error('Séance incompatible avec la banque actuelle.')
 }
 if(!imported.attempts.every(a=>okId(a.id)&&valid(a)&&ids.has(a.questionId)))throw Error('Résultats incompatibles avec la banque.')
 for(const k of ['attempts','runs']){let set=new Set(next[k].map(a=>a.id));for(let a of imported[k])if(!set.has(a.id)){set.add(a.id);next[k].push(a)}}
 for(const k of ['fav','later'])next[k]=uniq([...next[k],...imported[k].filter(id=>ids.has(id))])
 next.attempts.sort((a,b)=>String(a.at).localeCompare(String(b.at)))
 next.runs.sort((a,b)=>String(b.started).localeCompare(String(a.started)))
 }
 if(legacy)next.legacyDone=true
 state=next;courses=[...courses.filter(c=>!c.custom),...custom];index()
 if(!await save([['local','beforeImport',snapshot('Avant import',prev)],['local','custom',custom]],true))return
 if(!legacy)go('Accueil')
 toast((legacy?'Progression V1 récupérée · ':'Import terminé · ')+(state.attempts.length-prev.attempts.length)+' nouvelles réponses')
}
$('#file').onchange=e=>{ingest(e.target.files[0]);e.target.value=''}
// Compare against the form as opened, including an existing local report.
function reportChanged(){
 const note=$('#issueNote')
 if(!note||note.disabled)return false
 if(note.value!==note.defaultValue)return true
 return [$('#issueType'),$('#issueItem')].some(select=>{
  const initial=Array.from(select.options).find(option=>option.defaultSelected)||select.options[0]
  return select.value!==initial.value
 })
}
function dismissPanel(){
 if(!reportChanged()){modal.close();return true}
 if(!$('#issueExit')){
 $('#panel').insertAdjacentHTML('beforeend',`<section id="issueExit" role="group" aria-labelledby="issueExitTitle">
 <h3 id="issueExitTitle">Quitter sans enregistrer les modifications du signalement ?</h3>
 ${btn('Continuer à rédiger','keepIssue','','primary full')}
 ${btn('Fermer sans enregistrer','discardIssue','','full')}</section>`)
 }
 $('#issueExit [data-a="keepIssue"]').focus()
 return false
}
modal.addEventListener('cancel',e=>{
 if(reportChanged()){e.preventDefault();dismissPanel()}
})
modal.addEventListener('input',()=>$('#issueExit')?.remove())
// A drag that began inside the dialog must not dismiss it.
function outside(box,x,y){return x<box.left||x>box.right||y<box.top||y>box.bottom}
let backdrop=false
modal.addEventListener('pointerdown',e=>{
 backdrop=e.target===modal&&outside(modal.getBoundingClientRect(),e.clientX,e.clientY)
})
modal.addEventListener('pointercancel',()=>{backdrop=false})
modal.addEventListener('click',e=>{
 if(backdrop&&e.target===modal&&outside(modal.getBoundingClientRect(),e.clientX,e.clientY)){
  e.stopPropagation()
  dismissPanel()
 }
 backdrop=false
})
document.addEventListener('click',e=>{
 if(modal.open||modal.contains(e.target))return
 if(review&&e.target.closest('[data-a="result"],[data-a="backToMisses"],[data-a="next"],[data-a="go"]'))return
 if(!e.target.closest('.itemFold'))Tutor.close()
 const key=$('.wholeKey[open]')
 if(key&&!key.contains(e.target))key.open=false
},true)
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!modal.open)Tutor.close(true)
})
let lastAction=0,lastKind=''
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-a]');if(!b||b.disabled)return
 const {a,v}=b.dataset,run=()=>state.runs.find(x=>x.id===v)
 if(blocked&&!['export','close','reload'].includes(a))return
 if(!readyApp&&!['reload','close','export'].includes(a))return
 if(a.startsWith('desk-')){e.preventDefault();Desk.handle(a.slice(5),v);return}
 if(specialAction(a,v))return
 if(['validate','next','start','finish','prev'].includes(a)){
 if(lastKind===a&&(e.detail>1||Date.now()-lastAction<160))return
 lastKind=a
 lastAction=Date.now()}
 switch(a){
 case 'close':dismissPanel();break
 case 'keepIssue':$('#issueExit').remove();$('#issueNote').focus();break
 case 'discardIssue':modal.close();$('#panel').replaceChildren();break
 case 'skip':state.intro=true;save();modal.close();break
 case 'welcome':welcome(+v);break
 case 'returnPlanning':planningReturns.get(run()?.ids)?.();break
 case 'historyReturn':{
 go('Statistiques','history')
 const row=Array.from(view.querySelectorAll('.historyRow')).find(el=>el.dataset.v===v)
 row?.scrollIntoView({block:'center'})
 if(e.detail===0)(row||$('#view .resultSwitch .on'))?.focus({preventScroll:true})
 break
 }
 case 'resultsTab':
 go('Statistiques',v)
 if(e.detail===0)$('#view .resultSwitch .on')?.focus({preventScroll:true})
 break
 case 'go':
 if(session&&!review){visit(v);break}
 if(!session&&away&&v===away.tab){returnRun();break}
 if(screen==='Bibliothèque')libraryTop=Math.max(0,window.scrollY)
 if(v!=='Bibliothèque')go(v)
 else if(b.closest('nav'))go(v,'restore')
 else{wantedWeeks.clear();subject=week=search='';deep=false;go(v)}
 break
 case 'subject':deep=false;subject=v;wantedWeeks.clear();search=week='';multi=false;go('Bibliothèque');break
 case 'sync':syncNow();break
 case 'reload':location.reload();break
 case 'multi':{const y=scrollY;multi=!multi;selected.clear();go(screen);window.scrollTo(0,y);break}
 case 'all':filtered().forEach(c=>selected.add(c.id));list();break
 case 'course':
 if(multi&&screen==='Bibliothèque'){
 selected.has(v)?selected.delete(v):selected.add(v)
 list()
 if(e.detail===0)Array.from(view.querySelectorAll('.course')).find(el=>el.dataset.v===v)?.focus({preventScroll:true})
 }else{
 if(state.newIds?.includes(v)){state.newIds=state.newIds.filter(x=>x!==v);save()}
 configure(courses.filter(c=>c.id===v))
 }
 break
 case 'editSelection':editSelection();break
 case 'applySelection':applySelection(e.detail===0);break
 case 'chosen':configure(current().filter(c=>selected.has(c.id)));cfg.fromSelection=true;break
 case 'one':configure([owner.get(v)],'all',false,false,new Set([v]));break
 case 'swapTerm':switchTerm(3-state.sem);break
 case 'trainCourse':{const c=courses.find(x=>x.id===v);if((c.sem||1)!==state.sem)switchTerm(c.sem||1);configure([c]);break}
 case 'quick':quickSetup();break
 case 'budget':quickUpdate(+v);break
 case 'quickStart':if(modal.open&&quickItems.length){start(quickItems);quickItems=[]}break
 case 'cards':startDrill(run());break
 case 'decide':showCard(v==='yes');break
 case 'advanceCard':advanceCard();break
 case 'retryCards':if(drill?.retry.length){
  drill={cards:drill.retry,index:0,retry:[],round:drill.round+1}
  showCard()
 }break
 case 'skipped':{
  const r=run()
  if(r?.end)start(r.ids.filter((id,i)=>!r.answers[i]).map(id=>byId.get(id)).filter(Boolean))
  break}
 case 'missPage':incorrectItems(run(),Number(b.dataset.index||0));break
 case 'inspect':inspectMiss(run(),b,e.detail===0);break
 case 'missStem':
 view.scrollTop=0
 if(e.detail===0)view.focus({preventScroll:true})
 break
 case 'backToMisses':backToMisses();break
 case 'retryDoubts':{let r=run();start(r.ids.filter((id,i)=>r.answers[i]?.unsure).map(id=>byId.get(id)));break}
 case 'new':configure();break
 case 'exam':configure(current(),'all',true);break
 case 'target':configure(current(),v);break

 case 'paper':configure(current().filter(c=>c.id===v),'all',true,true);break
 case 'global':{const y=scrollY;globalStats=!globalStats;go(screen);window.scrollTo(0,y);break}
 case 'relaxFilters':relaxFilters();break
 case 'start':{
 if(cfg.exam&&!$('#mins').reportValidity())break
 const items=cfg.paper?cfg.groups.flat():cfg.repeated?priorityReview(cfg.groups,+$('#count').value,cfg.repeated,seen):E.select(cfg.groups,+$('#count').value,seen)
 if(items.length&&cfg.fromSelection){multi=false;selected.clear()}
 const started=start(items,cfg.exam,cfg.exam?Math.min(600,Math.max(0,+$('#mins').value)):0,cfg.paper)
 if(started&&cfg.personalJ&&membership.personal()){started.personalJ=cfg.personalJ;save()}
 if(started&&cfg.returnPlanning)planningReturns.set(started.ids,cfg.returnPlanning)
 break}
 case 'focus':focusMode=!focusMode;document.body.classList.toggle('focus',focusMode);b.textContent=focusMode?'Afficher le menu':'Concentration';break
 case 'answer':pick(b,v);break
 case 'flag':{let id=session.ids[session.i],on=state[v].includes(id)
 state.flagTimes??={fav:{},later:{}};state.flagTimes[v][id]=Date.now();state[v]=on?state[v].filter(x=>x!==id):[...state[v],id];b.classList.toggle('on',!on);b.setAttribute('aria-pressed',String(!on));save();break}
 case 'seeCorrection':{
  if(review||session&&!session.exam&&session.answers[session.i]){
   const options=$('#options')
   options.focus({preventScroll:true})
   options.scrollIntoView({block:'start'})
  }
  break}
 case 'validate':validate(v,e.detail===0);break
 case 'next':next(v,e.detail===0);break
 case 'prev':move(session.i-1,e.detail===0);break
 case 'gridPage':grid(+v);if(e.detail===0){const heading=$('#heading');heading.tabIndex=-1;heading.focus({preventScroll:true})}break
 case 'grid':grid();break
 case 'jump':move(+v,e.detail===0);break
 case 'exit':exitRun();break
 case 'backRun':returnRun();break
 case 'pause':rememberPosition();away=null;pause('Accueil');break
 case 'finish':finish();break
 case 'abandon':pop('Abandonner la séance ?',`<p>Les réponses déjà notées en entraînement resteront dans tes statistiques.</p>${btn('Annuler','close')}${btn('Confirmer l’abandon','discard','','primary')}`);break
 case 'discard':state.activeRun=null;away=null;state.runs=state.runs.filter(r=>r.id!==session.id);save();go('Accueil');break
 case 'resume':openRun(run());break
 case 'resumeReview':resumeReview(run(),e.detail===0);break
 case 'review':openRun({...run(),i:0},true);if(e.detail===0)view.focus({preventScroll:true});break
 case 'result':
 result(run())
 if(e.detail===0)$('#view [data-a="historyReturn"]')?.focus({preventScroll:true})
 break
 case 'repeat':case 'redoErrors':case 'again':{
 let r=run(),items=r.ids.filter((id,i)=>a!=='redoErrors'||r.answers[i]&&r.answers[i].points<1).map(id=>byId.get(id))
 if(a==='again'){let groups=uniq(items.map(q=>owner.get(q.id))).map(c=>c.questions),other=groups.map(g=>g.filter(q=>!r.ids.includes(q.id)))
 items=E.select(other.flat().length>=items.length?other:groups,items.length,seen)}
 start(items,r.exam,r.mins,a==='repeat'&&r.paper);break}
 case 'chat':{
 const r=session
 if(r&&(review||(!r.exam&&r.answers[r.i]))&&(!v||r.orders[r.i].includes(v)))Tutor.launch(byId.get(r.ids[r.i]),r.orders[r.i],v)
 break}
 case 'tutor':{
 const r=session,i=r.i,q=byId.get(r.ids[i])
 if(review||(!r.exam&&r.answers[i]))Tutor.open(q,owner.get(q.id),r,i,v,b)
 break}
 case 'zoom':{let im=C.questionImages(byId.get(session.ids[session.i]))[v];pop('Illustration',`<div class="zoom"><img src="${esc(im.src)}" alt="${esc(im.alt)}"></div>${btn('Zoom ×2','magnify')}`);break}
 case 'magnify':$('.zoom img').classList.toggle('large');break
 case 'import':$('#file').click();break
 case 'legacyExport':exportLegacy();break
 case 'export':exportFile();break
 }
})
function pause(page){
 state.activeRun=null
 const left=remaining()
 // Keep an expired deadline until the alert can be shown on return.
 if(left>0||!session.left){session.left=left;session.anchor=null}
 save();multi=false;go(page)
}
document.addEventListener('input',e=>{
 let {id,value,checked}=e.target
 if(id==='search'){search=value;clearTimeout(searchTimer);if(deep)searchTimer=setTimeout(()=>{if($('#rows'))list()},140);else list()}
 if(id==='count')chooseQuantity(value)
})
document.addEventListener('change',e=>{
 let {id,value,checked}=e.target
 if(e.target.closest('#selectionList')){
 const count=document.querySelectorAll('#selectionList input:checked').length
 $('#panel [data-a="applySelection"]').textContent=count?'Appliquer · '+count+' cours':'Tout retirer'
 return
 }
 if(id==='quickSubject'||id==='quickAnn')quickUpdate()
 if(id==='term')switchTerm(+value)
 if(['color','font','theme'].includes(id)){state[id]=id==='font'?+value:value;apply();save()}
 if(id==='deep')deep=checked
 if(id==='subject')subject=value
 if(id==='onlyann'&&checked&&$('#ann'))$('#ann').checked=true
 if(id==='ann'&&!checked&&$('#onlyann'))$('#onlyann').checked=false
 if(id==='sort')sort=value
 if(['deep','subject','week','sort'].includes(id))list()
 if(id==='count')chooseQuantity(value)
 else if(e.target.closest('#setup'))update(false)
})
function switchTerm(value){
 if(!readyApp||blocked||session&&!review){apply();return}
 libraryTop=0;state.sem=+value;$('#term').value=String(value);if(typeof Desk!=="undefined")Desk.reset();qs=current().flatMap(c=>c.questions);lookup.clear();deep=false;multi=false;selected.clear();wantedWeeks.clear();search=subject=week='';globalStats=false;save();go('Accueil')}
modal.addEventListener('close',()=>{if(!state.intro&&db&&readyApp){state.intro=true;save()}})
window.addEventListener('pagehide',()=>{rememberPosition();if(session&&!review&&session.left)save()})
boot()

