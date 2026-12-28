'use strict';
(()=>{
 const trigger=$('#planner')
 const shell=document.createElement('dialog')
 shell.id='plannerShell'
 shell.setAttribute('aria-label','Planning de révision')
 document.body.append(shell)
 const root=shell.appendChild(document.createElement('div')).attachShadow({mode:'open'})
 const style=document.createElement('style')
 style.textContent=`
 *{box-sizing:border-box;min-width:0}
 :host{display:block;color:var(--ink);--accent:light-dark(#087566,#67dfc6);--wash:color-mix(in srgb,var(--accent) 10%,var(--paper));line-height:1.45}
 button,input,select{font:inherit;color:inherit;padding:10px 13px;border-radius:13px;background:var(--paper);border:1px solid var(--edge);max-width:100%}
 button{cursor:pointer;font-size:.9rem;font-weight:650;min-height:44px}
 button:hover,button[aria-current]{background:var(--wash);color:var(--accent);border-color:var(--accent)}
 .solid,button.solid:hover{background:#087566;color:white;border-color:transparent}
 .row,nav,header{display:flex;align-items:center;gap:9px;flex-wrap:wrap}
 header,.between{justify-content:space-between}
 header{padding:max(15px,env(safe-area-inset-top)) 0 15px}
 header b{font-size:1.25rem;letter-spacing:-.05em}
 span,strong{color:var(--accent)}
 main{margin:auto;width:min(94%,940px);padding-bottom:calc(40px + env(safe-area-inset-bottom))}
 nav{background:var(--paper);border:1px solid var(--edge);border-radius:18px;padding:4px;gap:3px;flex-wrap:nowrap}
 nav button{flex:1;padding:5px;border:0}
 h1{font-size:clamp(1.4rem,4vw,2rem);letter-spacing:-.04em;margin:20px 0 12px}
 h2{font-size:1.1rem;margin:20px 0 8px}
 p,small,label{color:var(--sub)}
 section,article,form{padding:16px;background:var(--paper);border:1px solid var(--edge);border-radius:19px;margin:10px 0;overflow-wrap:anywhere}
 section{background:var(--wash)}
 article:focus{outline:3px solid var(--accent);outline-offset:2px}
 article b,small{display:block}
 article b{margin:4px 0 12px}
 .week{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin:14px 0}
 .week button{padding:9px 0;font-size:.78rem}
 .week b{display:block;font-size:1.1rem}
 .week small{font-size:.72rem}
 label{display:block;margin:12px 0;font-weight:600}
 input,select{width:100%;margin-top:5px;font-weight:400;color:var(--ink)}
 progress{width:100%;accent-color:var(--accent)}
 footer{text-align:center;margin-top:30px}
 .warn{color:light-dark(#ac4310,#ffb385)}
 @media(min-width:700px){article{display:flex;align-items:center;justify-content:space-between;gap:18px}article .row{flex-shrink:0}article b{margin-bottom:0}form{max-width:620px;margin:20px auto}}
 @media(max-width:430px){button{padding:8px;font-size:.84rem}nav button{font-size:.8rem}header b{font-size:1.08rem}article{padding:13px}}
 `
 const main=document.createElement('main')
 root.append(style,main)
 const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
 const today=()=>iso(new Date()), local=s=>new Date(s+'T12:00:00')
 function plus(s,n){const d=local(s);d.setDate(d.getDate()+n);return iso(d)}
 const fmt=(s,opt={weekday:'long',day:'numeric',month:'long'})=>local(s).toLocaleDateString('fr-FR',opt)
 const tabs=['Aujourd’hui','Semaine','Mes tours']
 const button=(a,t,v='',cl='')=>`<button type="button" class="${cl}" data-op="${a}" data-id="${esc(v)}">${t}</button>`
 const catalog=()=>current().filter(c=>c.questions.length)
 const course=id=>catalog().find(c=>c.id===id)
 let data,key,tab=0,day=today(),editing=false,saving=false,lastDay=today()
 const load=async()=>await read('local',key)||{rev:0,limit:120,items:[]}
 async function change(fn){
  if(saving)return
  saving=true
  try{
   const next=structuredClone(data)
   fn(next)
   next.rev++
   const tx=db.transaction('local','readwrite'),o=tx.objectStore('local'),done=completed(tx),req=o.get(key)
   let stale=false
   req.onsuccess=()=>{
    if((req.result?.rev||0)!==data.rev){stale=true;return}
    o.put(next,key)
   }
   await done
   data=stale?await load():next
   render(stale?'Planning modifié ailleurs. Vérifie les changements puis recommence.':'')
  }catch{error('Enregistrement impossible sur cet appareil. Réessaie.')}
  finally{saving=false}
 }
 function error(msg){root.querySelector('[role=alert]').textContent=msg;shell.scrollTop=0}
 const duration=n=>n<60?n+' min':Math.floor(n/60)+' h'+(n%60?String(n%60).padStart(2,'0'):'')
 const sum=rows=>rows.reduce((n,x)=>n+x.min,0)
 const rows=()=>data.items.slice().sort((a,b)=>a.date.localeCompare(b.date))
 function card(x,showDate){
  const c=course(x.cid)
  return `<article><div><small>${esc(c?.matiere||x.subject)} · Tour ${x.tour} · ${duration(x.min)} ${showDate?' · '+fmt(x.date,{day:'numeric',month:'short',year:'numeric'}):''}</small>
  <b>${esc(c?label(c):x.title)}</b></div><div class="row">
  ${x.done?button('undo','Annuler la validation',x.id):button('done','✓ Fait',x.id,'solid')+(c?button('quiz','QCM',x.id):'')+button('edit','Modifier',x.id)}
  </div></article>`
 }
 function agenda(){
  const d=tab===0?today():day,all=rows(),list=all.filter(x=>x.date===d)
  const late=all.filter(x=>!x.done&&x.date<today()),pending=list.filter(x=>!x.done),done=list.filter(x=>x.done)
  const start=plus(d,-((local(d).getDay()+6)%7))
  const week=Array.from({length:7},(_,i)=>plus(start,i))
  return (tab===1?`<div class="row between">${button('week','‹ 7 j',-7)}${button('today','Aujourd’hui')}${button('week','7 j ›',7)}</div>
  <div class="week">${week.map(s=>{const a=all.filter(x=>x.date===s);return `<button data-op="day" data-id="${s}" ${s===d?'aria-current="date"':''} aria-label="${fmt(s)}, ${a.length} tours">${fmt(s,{weekday:'short'})}<b>${local(s).getDate()}</b><small class="${sum(a)>data.limit?'warn':''}">${a.length?a.filter(x=>x.done).length+'/'+a.length:'–'}</small></button>`}).join('')}</div>`:'')+
  `<section><div class="row between"><strong>${fmt(d)}</strong>${button('limit','Objectif · '+duration(data.limit))}</div>
  <h2>${pending.length?duration(sum(pending))+' à faire':list.length?'Journée terminée':'Aucun tour prévu'}</h2>
  <progress max="${sum(list)||1}" value="${sum(done)}"></progress>
  <small>${done.length}/${list.length} tours validés · ${duration(sum(list))} au programme</small>
  ${sum(list)>data.limit?'<b class="warn">Objectif dépassé de '+duration(sum(list)-data.limit)+'</b>':''}</section>`+
  (tab===0&&late.length?'<h2>En retard · '+late.length+'</h2>'+late.map(x=>card(x,true)).join(''):'')+
  (pending.length?'<h2>À faire</h2>'+pending.map(x=>card(x,false)).join(''):'')+
  (done.length?'<h2>Terminés</h2>'+done.map(x=>card(x,false)).join(''):'')
 }
 function frame(body){
  main.innerHTML=`<header><b>QC<span>Med</span> · Planning</b>${button('exit','← Mode QCM')}</header><div role="alert" class="warn"></div>${body}
  <footer><small>Semestre ${state.sem} · Planning enregistré sur cet appareil uniquement</small></footer>`
 }
 function render(msg=''){
  editing=false
  const p=rows().filter(x=>!x.done),complete=rows().filter(x=>x.done).reverse()
  frame(`<nav>${tabs.map((t,i)=>`<button data-op="tab" data-id="${i}" ${i===tab?'aria-current="page"':''}>${t}</button>`).join('')}</nav>
  <div class="row between"><h1>${tabs[tab]}</h1>${button('add','+ Planifier','','solid')}</div>`+
  (!data.items.length?'<section><h2>Organise ton premier tour</h2><p>Choisis un cours de ta bibliothèque ou ajoute une révision libre. Tu peux programmer plusieurs passages en une fois.</p></section>':'')+
  (tab===2?'<h2>À venir et en retard · '+p.length+'</h2>'+p.map(x=>card(x,true)).join('')+'<h2>Validés · '+complete.length+'</h2>'+complete.map(x=>card(x,true)).join(''):agenda()))
  if(msg)error(msg)
 }
 function form(title,fields,id=''){
  editing=true
  frame(`<form data-id="${esc(id)}"><h1>${title}</h1>${fields}<div class="row"><button class="solid">Enregistrer</button>${button('cancel','Annuler')}${id?button('remove','Supprimer',id,'warn'):''}</div></form>`)
  shell.scrollTop=0
 }
 const number=(name,title,value,max=1440)=>`<label>${title}<input required type="number" min="1" max="${max}" name="${name}" value="${value}"></label>`
 function editor(x){
  const d=x?.date||(tab===1?day:today())
  form(x?'Modifier le tour':'Planifier une révision',
   (x?'<b>'+esc(x.title)+'</b>':`<label>Matière<select name="subject"><option value="">Révision libre</option>${uniq(catalog().map(c=>c.matiere)).sort().map(m=>`<option value="${esc(m)}">${esc(m)}</option>`).join('')}</select></label>
   <div id="choice"><label>Intitulé<input name="title" maxlength="160" required></label></div>`)+
   `<label>Date<input type="date" name="date" min="2000-01-01" max="2099-12-31" required value="${d}"></label>`+
   number('min','Minutes par tour',x?.min||30)+number('tour',x?'Numéro du tour':'Premier tour',x?.tour||1,999)+
   (x?'':`<label>Passages<select name="offsets"><option value="0">Un seul tour</option><option value="0,1,3,7">4 tours · J0, J1, J3, J7</option><option value="0,3,7,14,30">5 tours · J0, J3, J7, J14, J30</option></select></label>`)+
   '<small id="preview"></small><p>Modifier une date ne décale pas les autres tours.</p>',x?.id)
  preview()
 }
 function preview(){
  const f=root.querySelector('form'),v=Object.fromEntries(new FormData(f))
  if(!v.date||!f.elements.date.validity.valid){root.querySelector("#preview").textContent="";return}
  root.querySelector('#preview').innerHTML=(v.offsets||'0').split(',').map(n=>{
   const d=plus(v.date,+n),m=sum(data.items.filter(x=>x.date===d&&x.id!==f.dataset.id))+(+v.min||0)
   return `<div class="${m>data.limit?'warn':''}">${fmt(d)} · ${duration(m)} au total${m>data.limit?' · dépassement':''}</div>`
  }).join('')
 }
 root.addEventListener('input',e=>{
  if(e.target.name==='subject'){
   const m=e.target.value
   root.querySelector('#choice').innerHTML=m?`<label>Cours<select name="cid" required><option value="">Choisir un cours</option>${catalog().filter(c=>c.matiere===m).map(c=>`<option value="${esc(c.id)}">${esc(label(c))}</option>`).join('')}</select></label>`:'<label>Intitulé<input name="title" maxlength="160" required></label>'
  }
  if(root.querySelector('#preview'))preview()
 })
 root.addEventListener('submit',async e=>{
  e.preventDefault()
  const f=e.target,v=Object.fromEntries(new FormData(f)),id=f.dataset.id
  if(v.limit)return change(s=>s.limit=+v.limit)
  const c=course(v.cid),title=c?label(c):v.title?.trim()
  if(!id&&!title)return error('Précise le cours à réviser.')
  const batch=(v.offsets||'0').split(',').map((n,i)=>({
   id:id||crypto.randomUUID(),date:plus(v.date,+n),min:+v.min,tour:+v.tour+i
  }))
  if(batch.some(x=>x.date>'2099-12-31'||x.tour>999))return error('Date ou numéro de tour hors limites.')
  const old=data.items.find(x=>x.id===id)
  if(batch.some(x=>data.items.some(y=>y.id!==id&&y.date===x.date&&y.tour===x.tour&&(y.cid?y.cid===(old?.cid||v.cid):norm(y.title)===norm(old?.title||title)))))return error('Ce tour est déjà prévu à cette date.')
  if(v.date!==today()||tab===1){day=v.date;tab=1}else tab=0
  shell.scrollTop=0
  await change(s=>{
   if(id)Object.assign(s.items.find(x=>x.id===id),batch[0])
   else s.items.push(...batch.map(x=>({...x,cid:v.cid||'',subject:v.subject||'Révision libre',title})))
  })
 })
 root.addEventListener('click',e=>{
  const b=e.target.closest('[data-op]')
  if(!b||saving)return
  const {op,id}=b.dataset,x=data.items.find(x=>x.id===id)
  switch(op){
   case 'exit':shell.close();return
   case 'tab':tab=+id;break
   case 'day':day=id;break
   case 'today':day=today();break
   case 'week':day=plus(day,+id);break
   case 'limit':return form('Objectif quotidien',number('limit','Minutes disponibles par jour',data.limit))
   case 'add':return editor()
   case 'edit':return editor(x)
   case 'remove':
    if(!confirm('Supprimer uniquement ce tour ?'))return
    return change(s=>s.items=s.items.filter(y=>y.id!==id))
   case 'done':case 'undo':return change(s=>s.items.find(y=>y.id===id).done=op==='done')
   case 'quiz':{
    const c=course(x.cid)
    if(!c||session||blocked)return error('Séance indisponible.')
    const origin={key,tab,id,top:shell.scrollTop}
    shell.close()
    configure([c])
    const setup=cfg
    setup.returnPlanning=openPlanner.bind(null,origin)
    modal.addEventListener('close',()=>{
     if(cfg===setup&&!session&&!modal.open)setup.returnPlanning()
    },{once:true})
    return
   }
  }
  render()
  shell.scrollTop=0
 })
 shell.addEventListener('cancel',e=>{if(editing){e.preventDefault();render()}})
 window.addEventListener('popstate',()=>{if(shell.open)shell.close()})
 document.addEventListener('visibilitychange',()=>{
  if(!window.personalJ&&!document.hidden&&shell.open&&!editing&&lastDay!==today()){lastDay=today();render()}
 })
 trigger.onclick=async(resultId,pct,run)=>{
 if(!membership.personal())return openPlanner()
 try{
 if(!readyApp||session||blocked||!membership.scope())return
 if(!window.personalJ){
 const module=await import('./ui/index.mjs')
 const css=await (await fetch('ui/style.css')).text()
 const seed=await read('local','planningJ:1:'+membership.scope())??await mobileCall('personalPlanning',{token:membership.token(),scope:membership.scope()})
 if(!membership.personal())return
 shell.replaceChildren();const fresh=shell.appendChild(document.createElement("div")).attachShadow({mode:"open"})
 const api={calendar:link=>membership.personal()?mobileCall("myCalendar",{link,scope:membership.scope(),token:membership.token()}):Promise.reject(),shell,root:fresh,seed,db:()=>db,scope:()=>membership.scope(),read,completed,bank:()=>current(),launch:(cs,id)=>{shell.close();configure(cs);cfg.personalJ=id;const setup=cfg;modal.addEventListener('close',()=>{if(cfg===setup&&!session&&!modal.open)trigger.click()},{once:true})}}
 window.personalJ=module.mount(api)
 const sheet=document.createElement('style');sheet.textContent=css;fresh.append(sheet)
 }
 if(typeof resultId==="string")await personalJ.result(resultId,pct,run);else await personalJ.open()
 }catch(e){console.error(e);toast('Planning privé indisponible')}
}
 async function openPlanner(origin){
  if(!readyApp||session||blocked||!membership.scope())return
  const k='planner:1:'+membership.scope()+':'+state.sem
  if(origin&&origin.key!==k)return
  if(key!==k||lastDay!==today()){day=lastDay=today();tab=0}
  key=k
  try{
   const latest=await load()
   if(session||modal.open||shell.open||blocked||k!==key||k!=='planner:1:'+membership.scope()+':'+state.sem)return
   data=latest
   const item=origin&&data.items.find(x=>x.id===origin.id)
   if(item){
    tab=origin.tab
    if(tab===0&&item.date!==today()&&(item.done||item.date>today()))tab=1
    if(tab===1)day=item.date
   }
   render(origin&&!item?'Ce tour ne figure plus dans le planning.':'')
   shell.showModal()
   shell.scrollTop=item?origin.top:0
   if(item){
    const target=Array.from(root.querySelectorAll('article button')).find(b=>b.dataset.id===item.id)
    if(target){
     const card=target.closest('article')
     card.tabIndex=-1
     card.focus({preventScroll:true})
     const bounds=card.getBoundingClientRect()
     if(bounds.top<0||bounds.bottom>shell.clientHeight)card.scrollIntoView({block:'center'})
    }
   }
  }catch{toast('Impossible d’ouvrir le planning sur cet appareil.')}
 }
 const observer=new MutationObserver(()=>{
  if(readyApp){trigger.hidden=false;observer.disconnect()}
 })
 observer.observe($('nav'),{childList:true})
 if(readyApp){trigger.hidden=false;observer.disconnect()}
})()
