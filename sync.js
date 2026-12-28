'use strict'
const accountSync=(()=>{
 let running=false,timer,again=false,remote=new Map(),reportsSent=new Set()
 async function api(path,items){
  const token=membership.token(),scope=membership.scope()
  if(!token||!scope)throw Error()
  const read=path.startsWith('progress?')
  const after=read?new URLSearchParams(path.split('?')[1]).get('after'):undefined
  try{return await mobileCall(read?'read':path,{token,scope,items,after})}
  catch(e){if(e.status===401||e.status===403)location.reload();throw e}
 }
 function status(msg){
  $('#sync').textContent=msg
  if($('#cloudStatus'))$('#cloudStatus').textContent=msg
 }
 function schedule(){
  clearTimeout(timer)
  timer=setTimeout(()=>sync(false),1100)
 }
 function entries(s){
  const out=[]
  function add(kind,entry,value,stamp=1){out.push({kind,entry,payload:JSON.stringify(value),stamp})}
  for(const a of s.attempts)if(byId.has(a.questionId)&&!owner.get(a.questionId)?.custom)add('attempts',a.id,a)
  for(const r of s.runs)if(r.end&&r.ids.every(id=>byId.has(id)&&!owner.get(id)?.custom))add('runs',r.id,r,Date.parse(r.end)||1)
  for(const k of ['fav','later']){
   const set=new Set(s[k])
   for(const id of new Set([...set,...Object.keys(s.flagTimes?.[k]||{})]))if(byId.has(id)&&!owner.get(id)?.custom)add(k,id,set.has(id),s.flagTimes?.[k]?.[id]||1)
  }
  return out
 }
 function reportPayload(x){
  const category=/^[A-E]$/.test(x.item||'')?String(x.type).slice(0,55)+' · item source '+x.item:x.type
  return {question:x.id,category,note:x.note,revision:x.revision||'ancienne version'}
 }
 function reportConfirmed(report){
  return reportsSent.has(JSON.stringify(reportPayload(report)))
 }
 async function push(s){
  const notes=(s.reports||[]).map(reportPayload).filter(x=>!reportsSent.has(JSON.stringify(x)))
  while(notes.length){
   const batch=notes.splice(0,30)
   if(!(await api('reports',batch)).ok)throw Error()
   batch.forEach(x=>reportsSent.add(JSON.stringify(x)))
   document.dispatchEvent(new Event('qcmed:reportsConfirmed'))
  }
  const changes=entries(s).filter(x=>x.stamp>(remote.get(x.kind+':'+x.entry)?.stamp||0))
  while(changes.length){
   const batch=changes.splice(0,40)
   if(!(await api('progress',batch)).ok)throw Error()
   for(const x of batch)remote.set(x.kind+':'+x.entry,x)
  }
 }
 async function sync(pull=true){
  if(blocked||!readyApp)return
  if(running){again=true;return}
  running=true
  try{
   status('Synchronisation…')
   await push(state)
   if(pull&&!session){
    let after='',page
    do{
     page=await api('progress?after='+encodeURIComponent(after))
     for(const row of page){remote.set(row.kind+':'+row.entry,row);after=row.id}
    }while(page.length===50)
    if(!session&&!blocked){
     let changed=false
     const ids={runs:new Set(state.runs.map(x=>x.id)),attempts:new Set(state.attempts.map(x=>x.id))}
     for(const {kind:k,entry:id,payload,stamp} of remote.values()){
      const v=JSON.parse(payload)
      if(k==='runs'||k==='attempts'){
       if(ids[k].has(id)||v.id!==id)continue
       if(k==='runs'?!v.end||!v.ids.every(q=>byId.has(q)):!byId.has(v.questionId))continue
       state[k].push(v);ids[k].add(id);changed=true
      }else if(['fav','later'].includes(k)&&byId.has(id)&&stamp>(state.flagTimes?.[k]?.[id]||0)){
       state[k]=state[k].filter(q=>q!==id);if(v)state[k].push(id)
       state.flagTimes??={fav:{},later:{}};state.flagTimes[k][id]=stamp;changed=true
      }
     }
     if(changed){
      state.runs.sort((a,b)=>b.started.localeCompare(a.started))
      state.attempts.sort((a,b)=>a.at.localeCompare(b.at))
      index()
      if(!await save([],true))throw Error()
      if(!modal.open&&!session&&['Accueil','Statistiques','Révisions'].includes(screen))go(screen)
     }
    }
   }
   status('Compte privé · Synchronisé à '+new Date().toLocaleTimeString('fr-FR'))
  }catch{status('En attente · Réessaie dans Réglages')}
  finally{running=false;if(again){again=false;setTimeout(()=>sync(),300)}}
 }
 window.addEventListener('online',()=>sync())
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()})
 setInterval(()=>{if(!document.hidden&&!session)sync()},120000)
 return {schedule,sync,reportConfirmed}
})()
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
