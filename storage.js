'use strict'
const BUILD='14.0',BLOCK=128
let storedRuns=new Set(),storedCount=0,chunked=false,bankManifest,upcoming,updating=false,readyApp=false
const completed=t=>new Promise((resolve,reject)=>{t.oncomplete=resolve;t.onabort=()=>reject(t.error||Error('Une autre fenêtre a modifié la progression.'))})
function snapshot(reason,s=state){
 return {at:C.now(),reason,state:s}
}
function save(extra=[],rewrite=false){
 if(blocked)return Promise.resolve(false)
 try{
 const prev=state.rev++
 const {runs,attempts,...copy}=state
 const ids=new Set(runs.map(r=>r.id))
 const pending=runs.filter(r=>!storedRuns.has(r.id)||r===session||rewrite)
 const removed=[...storedRuns].filter(id=>!ids.has(id))
 const updates=structuredClone(pending)
 copy.runIDs=[...ids]
 copy.attemptCount=attempts.length
 const first=chunked&&!rewrite?Math.floor(storedCount/BLOCK):0
 if(rewrite||!chunked||attempts.length!==storedCount){
 for(let i=first;i*BLOCK<attempts.length;i++)extra.push(['local','log:'+i,attempts.slice(i*BLOCK,(i+1)*BLOCK)])
 }
 storedRuns=ids;storedCount=attempts.length;chunked=true
 const t=db.transaction(uniq(['local',...extra.map(x=>x[0])]),'readwrite'),o=t.objectStore('local'),r=o.get('rev')
 const done=completed(t).then(()=>true).catch(e=>{if(!blocked)fail(e);return false})
 r.onsuccess=()=>{
  if((r.result||0)!==prev)return t.abort()
  for(const item of updates){o.put(item,'run:'+item.id);o.delete('draft:'+item.id)}
  for(const id of removed){o.delete('run:'+id);o.delete('draft:'+id)}
  o.put(copy,'state');o.put(copy.rev,'rev')
  for(const [table,k,v] of extra)t.objectStore(table).put(v,k)
 }
 done.then(ok=>{if(ok&&readyApp)accountSync.schedule()});return done
 }catch(e){fail(e);return Promise.resolve(false)}
}
// An item click persists only the current answer. Full session snapshots follow on navigation.
function persistDraft(r){
 if(blocked)return
 const patch={i:r.i,draft:[...r.drafts[r.i]]},prev=state.rev++
 const t=db.transaction('local','readwrite'),o=t.objectStore('local'),check=o.get('rev')
 completed(t).catch(e=>{if(!blocked)fail(e)})
 check.onsuccess=()=>{
  if((check.result||0)!==prev)return t.abort()
  o.put(patch,'draft:'+r.id);o.put(prev+1,'rev')
 }
}
async function loadProfile(){
 const t=db.transaction('local'),o=t.objectStore('local')
 const [profile,rev]=await Promise.all([request(o.get('state')),request(o.get('rev'))])
 if(!profile)return
 state=profile;state.rev=rev||0
 if(!state.runIDs)return
 const keys=state.runIDs
 const tx=db.transaction('local'),store=tx.objectStore('local')
 const get=k=>request(store.get(k))
 chunked=Number.isInteger(state.attemptCount)
 const logs=chunked?Promise.all(Array.from({length:Math.ceil(state.attemptCount/BLOCK)},(_,i)=>get('log:'+i))).then(a=>a.flat()):get('attempts')
 const [runs,patches,items,latest]=await Promise.all([Promise.all(keys.map(id=>get('run:'+id))),Promise.all(keys.map(id=>get('draft:'+id))),logs,get('rev')])
 if((latest||0)!==state.rev)throw Error('Ferme la deuxième fenêtre et réessaie.')
 if(runs.some(r=>!r)||chunked&&(items.length!==state.attemptCount||items.some(x=>!x)))throw Error('Sauvegarde incomplète. Les données existantes sont conservées.')
 patches.forEach((p,i)=>{if(!p||runs[i].end)return;let r=runs[i];r.i=p.i;r.drafts[p.i]=p.draft;if(r.exam)delete r.answers[p.i]})
 state.runs=runs;state.attempts=items||[]
 storedCount=state.attempts.length;storedRuns=new Set(keys);delete state.runIDs;delete state.attemptCount
}
const copies=['beforeBuild','beforeBank','beforeImport','daily']
async function protect(){
 const day=C.now().slice(0,10)
 if(state.build===BUILD&&state.backupDay===day)return
 const extra=[]
 if(state.attempts.length||state.runs.length||state.fav.length||state.later.length||state.reports?.length){
 const s=structuredClone(state)
 if(state.build!==BUILD)extra.push(['local','beforeBuild',snapshot('Avant la mise à jour de QCMed',s)])
 if(state.backupDay!==day)extra.push(['local','daily',snapshot('Première ouverture du jour',s)])
 }
 state.build=BUILD;state.backupDay=day
 if(!await save(extra))throw Error('Sauvegarde de sécurité impossible')
}
async function listCopies(){
 let all=await Promise.all(copies.map(k=>read('local',k)))
 const html=all.map((x,i)=>x?btn(`<div>${esc(x.reason||'Avant import')}<small>${x.at?date(x.at)+' · ':''}${(x.state||x).attempts.length} réponses</small></div>Exporter`,'copyFile',copies[i],'row'):'').join('')
 pop('Sauvegardes de secours',`<p>Exporte une copie, puis utilise « Importer un JSON » pour récupérer les éléments absents. Les résultats actuels sont conservés.</p>${html||'<p>Pas encore de copie automatique.</p>'}${btn('Exporter la version actuelle','export','','primary full')}`)
}
async function exportCopy(k){
 if(!copies.includes(k))return
 const x=await read('local',k)
 if(x)fileJSON('QCMed-secours',{format:'qcmed-beta-2',state:x.state||x,custom:courses.filter(c=>c.custom)})
}
async function showStorage(){
 const el=$('#offlineInfo')
 try{
 let saved=await Promise.all(bankManifest.parts.map(p=>request(db.transaction('parts').objectStore('parts').count(partKey(p,bankManifest.revision)))))
 const worker=!!navigator.serviceWorker?.controller
 const st=await navigator.storage?.estimate?.()
 el.textContent=`${saved.filter(Boolean).length}/${saved.length} fichiers de questions sur cet appareil. Explications intégrées dans QCMed. ${worker?'Cache de l’application actif.':'Cache de navigation non confirmé. Ouvre QCMed en ligne avant de partir.'} ${st?.usage?'Stockage de ce site : '+Math.round(st.usage/1e6)+' Mo.':''}`
 }catch{el.textContent='Le navigateur ne permet pas de vérifier tout le stockage.'}
}
const partKey=(p,ver)=>(p.revision||ver)+p.file
function manifestOK(m){
 return m&&m.format==='qcm-shared-bank'&&m.version===1&&typeof m.revision==='string'&&Array.isArray(m.parts)&&m.parts.length>0&&m.parts.every(p=>/^banque-p[0-9]+-[a-zA-Z0-9_-]+\.json\.gz$/.test(p.file)&&Number.isInteger(p.questions)&&Number.isInteger(p.courses))&&new Set(m.parts.map(p=>p.file)).size===m.parts.length
}
async function checkBank(manual=false){
 if(!readyApp||updating||blocked)return
 try{
 const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),18000)
 let m
 try{const r=await fetch('banque-p2-index.json',{cache:'no-store',signal:ctrl.signal});if(!r.ok)throw Error();m=await r.json()}finally{clearTimeout(timeout)}
 if(!manifestOK(m))throw Error()
 if(m.revision===bankManifest.revision){if(manual)toast('La banque est à jour.');return}
 if(m.courses<bankManifest.courses||m.questions<bankManifest.questions)throw Error()
 upcoming=m
 if(session||modal.open||screen==='Bilan'){if(manual)toast('Mise à jour prévue au retour à l’accueil.');return}
 await syncNow()
 }catch{if(manual)toast('Vérification indisponible. Tes cours restent accessibles.')}
}
async function syncNow(){
 if(session||!upcoming||updating||blocked||modal.open)return
 const m=upcoming
 updating=true
 try{
 const next=[]
 for(const [i,p] of m.parts.entries())next.push(...await download(p,i,m.parts.length,m.revision))
 const diff=Study.delta(courses,next,m)
 if(session||modal.open||screen==='Bilan'||diff.some(d=>state.runs.some(r=>!r.end&&r.ids.includes(d.id)))){
 $('#load').textContent='Mise à jour en attente de la fin des séances concernées.';return
 }
 const old=structuredClone(state),at=C.now()
 const changed=new Set(diff.filter(d=>d.changedKey).map(d=>d.id))
 state.changes=[...(state.changes||[]),...diff.map(d=>({...d,at}))]
 if(changed.size)state.attempts=state.attempts.map(a=>changed.has(a.questionId)?{...a,neutral:true}:a)
 const fresh=next.filter(c=>!courses.some(old=>old.id===c.id))
 state.newIds=uniq([...(state.newIds||[]),...fresh.map(c=>c.id)])
 const extra=[['local','manifest',m],['local','beforeBank',snapshot('Avant la mise à jour des cours',old)]]
 const added=m.questions-bankManifest.questions
 bankManifest=m;upcoming=null
 courses=[...next,...courses.filter(c=>c.custom)];index()
 if(!await save(extra,changed.size>0))return
 $('#load').textContent=''
 if(!session&&!modal.open&&screen!=='Bilan')go(screen)
 toast(added+' nouvelles questions · '+diff.length+' corrections'+(fresh.length?' · '+uniq(fresh.map(c=>c.matiere)).join(', '):''))
 }catch(e){$('#load').innerHTML=btn('Réessayer la mise à jour','sync');toast(e.message)}
 finally{updating=false}
}
window.addEventListener('online',()=>checkBank())


function watchVersion(registration){
 const notify=()=>{
  if(!navigator.serviceWorker.controller)return
  const hint='Mise à jour prête. Ferme les onglets QCMed puis rouvre l’application.'
  $('#sync').textContent=hint
  if(!session&&!modal.open)toast(hint)
 }
 const watch=()=>{
  const worker=registration.installing
  if(worker)worker.addEventListener('statechange',()=>{if(worker.state==='installed')notify()})
 }
 if(registration.waiting)notify()
 watch()
 registration.addEventListener('updatefound',watch)
}
