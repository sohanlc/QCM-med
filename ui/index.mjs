import {eligible,addFromBank,syncBank} from './catalog.mjs'
import {stages as defaultStages,day,iso,wd,calculerPlan,split,duration,dues,key} from '../engine/index.mjs'
import {restore,store,event} from '../store/index.mjs'
const palette=Object.fromEntries('Rouge FFC7C7,Rose F8C3DD,Fuchsia F3B6E8,Violet DCC8F5,Indigo C3CCF7,Bleu B8DAFF,Bleu ciel A9E1F5,Cyan 9FE3F0,Turquoise C9F0E6,Menthe B7F0C8,Vert B5E8A0,Citron vert D8F59B,Jaune FFF0A3,Or FAD7A0,Orange clair FFDDB5,Orange FFC58F,Pêche FAD7C4,Beige EBD3B5,Sable E6DDC4,Kaki C9D6A3,Sauge A8C7B0,Gris clair F3F4F6,Gris D6D9DE,Ardoise B9C2CC'.split(',').map(x=>[x.slice(0,-7),'#'+x.slice(-6)]))
const fmt=d=>new Date(d+'T12:00:00').toLocaleDateString('fr-FR',{day:'numeric',month:'short'}),clock=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0'),dur=t=>t<60?Math.round(t)+' min':Math.floor(t/60)+' h '+(Math.round(t%60)||''),sum=a=>a.reduce((n,x)=>n+x.len,0)
const esc=x=>String(x??'').replace(/[<>&"']/g,k=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[k]))
const b=(op,text,v='',cl='')=>'<button type="button" class="'+cl+'" data-op="'+op+'" data-v="'+esc(v)+'">'+text+'</button>'
const input=(k,t,v='',type='text',opts='')=>'<label>'+t+'<input name="'+k+'" type="'+type+'" value="'+esc(v)+'" '+opts+'></label>'
const select=(k,t,values,v)=>'<label>'+t+'<select name="'+k+'">'+values.map(x=>'<option '+(x===v?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select></label>'
const tabs=['Aujourd’hui','Planning','Cours','Stats','Réglages'],groups=['🔴 Urgent','🟠 À faire bientôt','🟢 Dans les temps']
export function mount(api){
 const {root,shell}=api
 let s,p,d,today,n,now,tab=0,offset=0,undo,timer,busy=false,search='',filter='',subject='',startX,storeJ
 const q=x=>root.querySelector(x)
 root.innerHTML='<main></main><dialog></dialog><div role="status" id="notice"></div>'
 const main=q('main'),dlg=q('dialog')
 function toast(t,allow=false){clearTimeout(timer);q('#notice').innerHTML=esc(t)+(allow?' '+b('undo','Annuler'):'');timer=setTimeout(()=>{undo=null;q('#notice').textContent=''},allow?10000:2600)}
 function pop(title,body,kind='',id=''){
  dlg.innerHTML='<div class="line"><strong>'+title+'</strong>'+b('close','Fermer')+'</div><form data-kind="'+kind+'" data-id="'+esc(id)+'">'+body+'<p class="warn" role="alert"></p>'+(kind?'<button class="primary">Valider</button>':'')+'</form>'
  if(!dlg.open)dlg.showModal();dlg.scrollTop=0;dlg.setAttribute('aria-label',dlg.firstChild.innerText.split('Fermer')[0].trim())
 }
 const error=e=>{if(dlg.open)q('[role=alert]').textContent=e.message;else toast(e.message)}
 async function save(fn,msg='Enregistré',allow=true){
  if(busy)return
  busy=true
  try{
   const next=structuredClone(s);fn(next)
   const prev=s;s=await storeJ.save(next,s.rev);undo=allow?prev:null
   dlg.close();render();toast(msg,allow)
  }catch(e){error(e)}finally{busy=false}
 }
 function calc(){
  const time=new Date()
  today=s.sim||iso(Math.floor((+time-time.getTimezoneOffset()*60000)/86400000))
  n=day(today);now=s.sim?(s.simMin||0):time.getHours()*60+time.getMinutes()
  p=calculerPlan(s,today,now);d=p.days[0]
 }
 const color=c=>palette[s.subjects.find(x=>x.name===c.subjectName)?.colorName]||'#e4edfa'
 const name=x=>esc(x.c.subjectName+' · '+x.c.title)+(x.c.durationMinutes>s.settings.maxPart?' · Partie '+x.partIndex:'')
 const delay=x=>x.late?(x.late>=7?'🔥':x.late>=3?'⚠':'⏰')+' +'+x.late+' j':''
 const find=id=>p.all.find(x=>x.id===id)||p.done.find(x=>x.id===id)
 const icons={today:'M3 11 12 3 21 11V21H15V14H9V21H3Z',week:'M4 5H20V21H4Z M8 3V7 M16 3V7 M4 10H20 M9 15H10 M14 15H15',book:'M12 6Q7 3 3 5V19Q7 17 12 20Q17 17 21 19V5Q17 3 12 6V20',chart:'M5 20V14 M12 20V5 M19 20V10',tune:'M3 7H8 M12 7H21 M3 17H12 M16 17H21 M8 7a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M12 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0',tick:'M5 12l5 5L20 6',clock:'M12 3a9 9 0 1 0 .1 0 M12 7V12L16 14',back:'M19 12H5M11 6L5 12L11 18',arrow:'M9 5l7 7-7 7',play:'M7 4L20 12L7 20Z',plus:'M4 12H20M12 4V20'}
 const ico=k=>'<svg width="20" height="20" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
 const title=x=>esc(x.c.title.replace(/^S\d{1,2}\s*/i,''))+(x.c.durationMinutes>s.settings.maxPart?' · '+x.partIndex:'')
 const dayLabel=a=>new Date(a+'T12:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})
 const short=d=>d===today?'Aujourd’hui':day(d)===n+1?'Demain':fmt(d)
 const ratio=(a,b)=>Math.round(a*100/(b||1))
 const meter=(v,shade='var(--accent)')=>'<div class="meter"><i style="width:'+Math.min(100,v)+'%;background:'+shade+'"></i></div>'
 const tag=x=>'<span class="subject" style="background:'+color(x.c)+'">'+esc(x.c.subjectName)+'</span>'
 const stage=x=>'<b class="stage">'+(x.stage.name==='J0'?'Découverte':esc(x.stage.name))+'</b>'
 const pref=()=>s.prefs||{}
 let pending=[],picked,grid=false,expanded=false,firstOpen=true
 const wide=matchMedia('(min-width: 760px)')
 wide.addEventListener('change',()=>{if(shell.open&&s)render()})
 let budget=30
 function choose(){
  const list=d.tasks.filter(x=>!x.projected&&x.len<=budget).sort((a,b)=>a.group-b.group||b.len-a.len)
  const more=p.active.filter(x=>x.at!==0&&x.len<=budget&&x.due<=n&&!x.report&&!x.manual).sort((a,b)=>a.group-b.group||b.len-a.len)
  const items=[...list,...more]
  pop('De combien de temps disposes-tu ?','<div class="durations">'+[15,30,45,60,90,120].map(v=>b('minutes',dur(v),v,v===budget?'primary':'')).join('')+'</div><p>Choisis une révision de '+dur(budget)+' ou moins. Le reste de ta journée reste en place.</p>'+
    (items.length?items.slice(0,8).map(x=>'<button class="pickTask" data-op="begin" data-v="'+x.id+'">'+tag(x)+'<strong>'+title(x)+'</strong><small>'+esc(x.stage.name)+' · '+dur(x.len)+(x.at===0?' · Aujourd’hui':' · En attente')+'</small>'+ico('play')+'</button>').join(''):'<p class="tip">Aucune révision à faire ne tient dans ce temps. Essaie une durée plus longue.</p>'))
 }
 function setting(op,icon,title,sub){
  return b(op,ico(icon)+'<span><strong>'+title+'</strong><small>'+sub+'</small></span>'+ico('arrow'),'','setting')
 }
 function pace(){
  const m=Math.round(s.settings.margin*100)
  pop('Mon rythme','<p>Quelle part de ton temps disponible veux-tu consacrer aux révisions ?</p><div class="durations">'+[50,75,100].map(v=>b('paceSet',v+' %',v)).join('')+'</div><label>Part à réserver<input name="pace" type="range" min="0" max="100" step="1" value="'+m+'"></label><output class="pacePreview" aria-live="polite"></output><p>Ce réglage s’applique à tous les jours. Les créneaux, les pauses et les reports manuels restent en place.</p><small>Les révisions trop longues pour tes disponibilités peuvent rester sans créneau.</small>','pace')
  pacePreview()
 }
 function pacePreview(){
  const v=+q('[name=pace]').value
  const days=calculerPlan({...s,settings:{...s.settings,margin:v/100}},today,now).days.slice(0,7)
  const total=days.reduce((a,x)=>a+x.used,0)
  q('.pacePreview').innerHTML='<b>'+v+' % du temps disponible</b><p>Aujourd’hui · '+dur(days[0].used)+' de révisions</p>'+dur(total)+' sur '+days.length+' jours, à partir d’aujourd’hui'
  dlg.querySelectorAll('[data-op=paceSet]').forEach(x=>x.classList.toggle('primary',+x.dataset.v===v))
 }
 function row(x){
  const done=!!x.event
  const when=done?fmt(x.event.doneDate):x.at===null?'Échéance '+fmt(iso(x.due)):(x.at?short(p.days[x.at].date)+' · ':'')+clock(x.start)
  return '<article class="task" style="--tone:'+color(x.c)+'" data-task="'+x.id+'"><div class="row">'+(done?'<span class="passed">✓</span>':x.projected?'<span>◌</span>':'<button class="circle" type="button" aria-label="Valider '+esc(x.stage.name)+'" data-op="done" data-v="'+x.id+'">'+ico('tick')+'</button>')+
  '<button class="taskBody" type="button" data-op="info" data-v="'+x.id+'"><span class="row">'+tag(x)+stage(x)+(x.manual?'📌':'')+'<small>'+when+'</small></span><strong>'+title(x)+'</strong><small>'+dur(x.len)+(x.projected?' · Projection':done?' · Validé':(x.late?' · <span class="warn">+'+x.late+' j</span>':''))+(x.out?' · Hors créneau':'')+'</small></button></div>'+
  (done?b('done','Corriger',x.id,'link'):x.projected?'':'<div class="row actions">'+b('later','Reporter',x.id,'link')+(x.stage.qcm?b('quiz',x.c.links?.length?'QCM':'Lier un QCM',x.id,'link'):'')+b('done','Valider',x.id,'link')+'</div>')+'</article>'
 }
 const cards=a=>a.map(row).join('')||'<p class="quiet">Aucune révision ici.</p>'
 const future=()=>p.active.filter(x=>x.at>0).sort((a,b)=>a.at-b.at)
 function focus(x){
  const running=s.timer?.id===x.id
  return '<section class="focusCard" style="--tone:'+color(x.c)+'" data-task="'+x.id+'"><div class="line"><span class="eyebrow">'+(running?'EN COURS':x.at?'EN AVANCE · '+short(p.days[x.at].date):'À FAIRE EN PREMIER')+'</span>'+stage(x)+'</div><button class="headline" data-op="info" data-v="'+x.id+'">'+title(x)+'</button><div class="row">'+tag(x)+'<small>'+dur(x.len)+(x.late?' · +'+x.late+' j':'')+(x.out?' · Hors créneau':'')+'</small></div><div class="row bigActions">'+
   (running?b('done',ico('tick')+' Terminer',x.id,'primary')+b('stop','Arrêter',x.id):b('begin',ico('play')+' Commencer',x.id,'primary')+b('done','Déjà fait',x.id))+'</div><div class="line">'+(running?'<span id="elapsed"></span>':b('later',ico('clock')+' Reporter',x.id,'link'))+(x.stage.qcm?b('quiz',x.c.links?.length?'Lancer les QCM ›':'Associer les QCM',x.id,'link'):'')+'</div></section>'
 }
 function elapsed(){const el=q('#elapsed');if(el&&s.timer){let t=Math.max(0,Math.floor((Date.now()-s.timer.start)/1000));el.textContent=Math.floor(t/60)+' min '+String(t%60).padStart(2,'0')+' s'}}
 function home(){
  if(!s.courses.some(c=>!c.archived))return '<div class="welcome"><h1>Ton planning est prêt</h1><p>Choisis un cours pour planifier tes premières révisions.</p>'+b('bank','Choisir mes cours')+'</div>'+setting('tab','week','Ouvrir mon agenda','Ajouter une indisponibilité').replace('data-v=""','data-v="1"')+setting('calendar','today','Connecter mon agenda','Importer les rendez-vous existants')+b('add','Ajouter un cours à la main')
  const flex=d.fixed.filter(x=>x.type==='Flexible').sort((a,b)=>a.postponeOrder-b.postponeOrder)
  const open=flex.filter(x=>x.state==='prevue'),load=p.demand/d.available,wait=p.j0.filter(x=>x.at!==0&&x.due<=n)
  const sorted=d.tasks.slice().sort((a,b)=>a.group-b.group)
  const next=p.active.find(x=>s.timer?.id===x.id)||sorted[0]||future()[0]
  const count=d.tasks.length+d.done.length,percent=ratio(d.done.length,count)
  const late=p.off.slice(0,3).map(x=>title(x)+' · '+esc(x.stage.name)+' +'+x.late+' j').join('<br>')
  const extras=next?sorted.filter(x=>x.id!==next.id):[]
  const advice='<details class="advice"><summary>'+esc(p.advice.slice(2).trim())+' · Détail</summary><p>'+dur(d.available)+' disponibles. Avec les retards, la charge totale atteint '+dur(p.demand)+'.</p>'+(load>s.settings.busy&&open.length?'<p>Si besoin, libère du temps en reportant '+(load>1?open:open.slice(0,1)).map(x=>esc(x.label)+' ('+dur(x.end-x.start)+')').join(', ')+'.</p>':'')+(wait.length?wait.length+' J0 repoussés pour garder du temps aux révisions.':'')+'<p>'+p.status+' · '+p.late.length+' retards · '+dur(sum(p.j0))+' de J0 restants</p>'+late+'</details>'
  return '<div class="dayHeading"><span class="date">'+dayLabel(today)+'</span><div class="line"><h1>Ma journée</h1>'+b('minutes',ico('clock')+' Temps limité ?',budget,'limited')+'</div></div><div class="dashboard"><div><div class="hero"><div><small>Temps restant</small><strong>'+dur(d.used)+'</strong><span>'+d.done.length+' sur '+count+' révisions faites</span></div><div class="ring" style="--v:'+percent+'%"><b>'+percent+' %</b></div></div>'+
  (s.sim||!d.vac&&!d.exam?'':'<p>'+(d.exam?'Période d’examen':'Vacances · rythme allégé')+'</p>')+
  (next?focus(next):'<section><h2>'+(!count?'Aucune révision prévue':'Journée terminée')+'</h2><p>Tu peux prendre de l’avance ou ajuster tes disponibilités.</p>'+b('future','Voir la suite')+'</section>')+
  '<div class="toolsJ">'+b('bonus','＋ Temps'+(s.bonus[today]?' · '+dur(s.bonus[today]):''))+b('late',p.late.length+' en retard')+b('reports','Reportées')+'</div>'+
  (p.missing.length?b('missing',p.missing.length+' sans créneau ›','','link'):'')+
  (pref().advice!==false?advice:'')+
  (pref().flex!==false&&flex.length?'<details><summary>Activités · '+flex.length+'</summary>'+flex.map(x=>'<p>'+esc(x.label)+' · '+clock(x.start)+' – '+clock(x.end)+'</p><div class="row">'+['Prévue','Faite','Annulée'].map((t,i)=>b('flex',t,x.id+'|'+i,['prevue','faite','annulee'][i]===x.state?'primary':'')).join('')+'</div>').join('')+'</details>':'')+'</div><div>'+
  (extras.length?'<div class="line"><h2>Ensuite · '+extras.length+'</h2>'+b('tab','Semaine ›',1,'link')+'</div>'+(pref().focus&&!expanded?b('expand','Afficher la suite'):groups.map((g,i)=>{const a=extras.filter(x=>x.group===i);return a.length?'<div class="group">'+g+'</div>'+cards(a):''}).join('')):'')+
  (d.done.length?'<details><summary>Terminées · '+d.done.length+'</summary>'+cards(d.done)+'</details>':'')+
  (pref().extra!==false?'<details '+(!next?'open':'')+'><summary>Si tu veux continuer</summary>'+cards(future().filter(x=>x!==next).slice(0,4))+'</details>':'')+'<div class="row">'+b('future','À venir')+b('history','Historique')+'</div></div></div>'
 }
 function done(x,m){
  if(!x||x.projected)return
  m=m??(x.event?undefined:s.scores.filter(r=>r.task===x.id).at(-1)?.mastery)
  pop(esc(x.stage.name)+' · '+name(x),input('date','Date de réalisation',x.event?.doneDate||today,'date','required max="'+today+'"')+input('minutes','Minutes réelles (facultatif)',x.event?.actualMinutes??(s.timer?.id===x.id?Math.max(1,Math.round((Date.now()-s.timer.start)/60000)):''),'number','min="1"')+'<p>Maîtrise sur 10</p><div class="row">'+Array.from({length:10},(_,i)=>b('level',i+1,i+1,(m??x.event?.mastery)===i+1?'primary':'')).join('')+'</div><input type="hidden" name="level" value="'+(m??x.event?.mastery??'')+'"><p>'+b('skip','Valider sans maîtrise')+'</p>','done',x.id)
 }
 function validate(x,date,m,len){
  const late=Math.max(0,day(date)-x.due-(x.stageIndex?0:s.settings.tolerance))
  return save(z=>{event(z,x,date,m||null,len||null,Date.now());if(z.timer?.id===x.id)delete z.timer},late?'⏰ +'+late+' j':'✓ À l’heure')
 }
 let setup=null
 const topics=['Mes jours de rappel','Mes séances','Ma semaine','Mes contraintes','Mes cours','Mon quotidien','Vérification']
 const timelines=[[0,1,3,7,14,30],[0,2,7,15,30,45,60,75,90],[0,1,3,5,7,10,14]]
 const dayNames=['Lun','Mar','Mer','Jeu','Ven','Sam','Dim']
 const draftKey=()=> 'qcmed.j.guide2.'+api.scope()
 function remember(){
  try{if(setup?.step)sessionStorage.setItem(draftKey(),JSON.stringify({...setup,rev:s.rev}));else sessionStorage.removeItem(draftKey())}catch{}
 }
 function resumeGuide(){
  try{const g=JSON.parse(sessionStorage.getItem(draftKey()));if(g?.rev===s.rev&&g.step>=1&&g.step<=7)return g}catch{}
  return null
 }
 function emptyPlan(){
  return restore({version:1,courses:[],subjects:[],events:[],reports:[],fixed:[],scores:[],processed:api.bank().map(x=>x.id),prefs:{fresh:true}})
 }
 function startGuide(blank=false){
  const z=blank?emptyPlan():s,u=z.prefs||{},existing=!blank&&z.stages.length>1&&z.stages.every(x=>/^J\d+$/.test(x.name))
  const days=existing?z.stages.map(x=>+x.name.slice(1)):timelines[0].slice()
  const length=z.settings.duration
  setup={blank,step:1,days,minutes:existing?z.stages.map(a=>Math.max(z.settings.min,Math.ceil(length*(100-a.reductionPct)/500)*5)):days.map((_,i)=>[60,45,35,30,25,20][i]),quiz:existing?z.stages.map(a=>a.qcm):days.map((_,i)=>i>0),
   slots:blank?names.map((_,i)=>i<5?[[1080,1200]]:[]):structuredClone(z.slots),allowed:z.allowed.slice(),events:[],exam:'',start:today,chosen:[],manual:'',subject:'',auto:u.autoAdd!==false,goal:u.landing===1?2:u.focus?0:1,quick:!!u.quick,after:z.settings.auto?'auto':'ask',threshold:z.settings.threshold,pause:z.settings.pause,block:z.settings.pauseAfter,limit:z.settings.j0,keep:existing,delay:u.delay||'target',skip:false}
  if(!existing)resetDays(setup.days)
  showStep()
 }
 function resetDays(days){
  const g=setup,len=g.minutes[0]||60
  g.days=days.slice()
  g.minutes=days.map((_,i)=>Math.min(len,Math.max(20,Math.round(len*[1,.75,.6,.5,.4,.35,.3,.25,.25][Math.min(i,8)]/5)*5)))
  g.quiz=days.map((_,i)=>i>0);g.keep=false
 }
 function showStep(top=true){
  remember();render()
  if(top){shell.scrollTop=0;q('.guide h1')?.focus({preventScroll:true})}
 }
 const cycleText=g=>g.days.map(x=>'J'+x).join(' → ')
 const gBtn=(t,val,active,op='choiceJ')=>'<button type="button" class="'+(active?'primary':'')+'" aria-pressed="'+active+'" data-op="'+op+'" data-v="'+esc(val)+'">'+t+'</button>'
 const gOpt=(name,title,items,sel)=>'<label>'+title+'<select aria-label="'+esc(title||'Durée J'+setup.days[+name.slice(3)])+'" name="'+name+'">'+items.map(([v,t])=>'<option value="'+esc(v)+'" '+(String(v)===String(sel)?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label>'
 const mins=(name,title,value,options)=>gOpt(name,title,[...new Set([...options,value])].sort((a,b)=>a-b).map(v=>[v,v?dur(v):'Aucune']),value)
 const gTime=(k,v)=>time(k,'',v===1440?0:v<0?null:v).replace('<input','<input aria-label="'+(k[0]==='a'?'Début ':'Fin ')+dayNames[k[1]]+' '+(+k[2]+1)+'"')
 const selectedBank=()=>api.bank().filter(eligible).filter(a=>setup.blank||!s.courses.some(c=>c.links?.includes(a.id)))
 const known=z=>new Set([...z.events,...z.reports,...z.scores].map(e=>e.courseId))
 function buildPlan(){
  const g=setup,z=g.blank?emptyPlan():structuredClone(s),old=known(z)
  z.prefs??={}
  Object.assign(z.prefs,{guided:true,guideJ:2,delay:g.delay,focus:g.goal===0,landing:g.goal===2?1:0,weekView:'Agenda',quick:g.quick,autoAdd:g.auto,scores:false,method:0})
  z.slots=structuredClone(g.slots);z.allowed=g.allowed.slice()
  z.fixed.push(...g.events)
  if(g.exam&&!z.exams.some(e=>e.startDate===g.exam))z.exams.push({startDate:g.exam,endDate:g.exam,semester:'Tous'})
  const maxSlot=Math.max(...g.slots.flat().map(([a,b])=>Math.floor((b-a)/5)*5),5)
  Object.assign(z.settings,{duration:g.minutes[0],j0:g.limit,pause:g.pause,pauseAfter:g.block,block:g.block,auto:g.after==='auto',threshold:g.threshold})
  if(g.blank||!z.courses.length)Object.assign(z.settings,{maxPart:Math.min(120,maxSlot),margin:1,min:Math.min(20,...g.minutes)})
  if(!g.keep){
   for(const c of z.courses)if(old.has(c.id)&&!c.cycle&&z.stages.length>1)c.cycle=structuredClone(z.stages)
   z.stages=g.days.map((d,i)=>{
    const gap=i?d-g.days[i-1]:0
    return {...defaultStages[Math.min(i,8)],index:i,name:'J'+d,gapFromPrev:gap,minSpacing:Math.max(i?1:0,Math.round(.8*gap)),qcm:g.quiz[i],reductionPct:100*(1-g.minutes[i]/g.minutes[0]),reference:g.minutes[0],target:g.minutes[i]}
   })
   z.settings.min=Math.min(z.settings.min,...g.minutes)
  }
  for(const a of selectedBank().filter(x=>g.chosen.includes(x.id))){
   addFromBank(z,a,day(g.start));const c=z.courses.at(-1);c.addedDate=g.start;c.durationMinutes=g.minutes[0]
   z.processed=[...new Set([...(z.processed||[]),a.id])]
  }
  if(g.manual.trim()){
   const sub=g.subject.trim()||'Autre'
   if(!z.subjects.some(x=>x.name===sub))z.subjects.push({name:sub,colorName:'Menthe',importance:1,semester:''})
   z.courses.push({id:z.courses.reduce((r,c)=>Math.max(c.id,r),0)+1,title:g.manual.trim(),subjectName:sub,durationMinutes:g.minutes[0],addedDate:g.start})
  }
  if(!g.blank)syncBank(z,api.bank(),realDay())
  return z
 }
 function guideView(){
  const g=setup,k=g.step
  const head='<header><strong>QCMed · Mes J</strong>'+b('exit','Retour aux QCM')+'</header><div class="guide journey">'
  if(!k)return head+'<div class="welcome">'+ico('week')+'<h1>Construisons ta méthode des J</h1><p>Prévois 5 à 10 minutes. On va choisir quand revoir tes cours, trouver de vrais créneaux et préparer ta première semaine.</p></div><p>Tu pourras revenir sur chaque choix avant de valider. Si tu hésites, pars des exemples proposés.</p>'+
   (s.courses.length?setting('guide','tune','Adapter mon planning','Je garde mes cours, mes validations et mes rendez-vous.'):'')+
   (!s.previous?setting('newPlan','plus','Créer mon planning',s.courses.length?'Je pars de zéro. Mon ancien planning reste accessible.':'Je choisis mes premiers cours avec le guide.'):'')+
   (s.courses.length?b('gChoice','Garder mon planning tel quel','keep','link'):'')+'</div>'
  let body='<div class="line"><strong>'+topics[k-1]+'</strong><small>Étape '+k+' sur 7</small></div>'+meter(100*k/7)
  const intro=(t,h)=>'<h1 tabindex="-1">'+t+'</h1><p>'+h+'</p>'
  const tip=t=>'<div class="tip">'+t+'</div>'
  const edit=(i,t)=>b('gBack','<span><strong>'+topics[i-1]+'</strong><small>'+t+'</small></span><span>Modifier</span>',i,'summaryChoice')
  if(k===1){
   body+=intro('Quand veux-tu revoir un cours ?','J0 est le jour où tu apprends le cours pour la première fois. J3 signifie trois jours après J0. Tu comptes toujours depuis J0, même si tu as révisé à J1.')+
   '<h2>Choisis un point de départ</h2>'+timelines.map((a,i)=>gBtn('<strong>'+['Sur un mois','Sur le semestre','Sur deux semaines'][i]+'</strong><small>'+cycleText({days:a})+'</small>',i,a.join()===g.days.join(),'presetJ')).join('')+
   '<h2>Adapte tes rappels</h2><p>Retire un J en le touchant ou ajoute le jour de ton choix. J0 reste le point de départ.</p><div class="row"><strong>J0</strong>'+g.days.slice(1).map(d=>b('dropJ','J'+d+' ×',d)).join('')+'</div><div class="row">'+input('moreJ','Nombre de jours après J0','','number','min="1" max="365" placeholder="Ex. 21"')+b('addJ','Ajouter')+'</div>'+
   tip('Si tu commences le '+fmt(today)+', tu vises '+g.days.slice(1,4).map(x=>'le '+fmt(iso(n+x))+' (J'+x+')').join(', ')+'. Les dates pourront bouger selon tes disponibilités.')
   body+='<h2>Et si tu prends du retard ?</h2>'+gOpt('delay','Après une révision faite en retard',[['target','Garder mes dates cibles'],['shift','Décaler les rappels suivants']],g.delay)+tip('Exemple avec J1 et J7. Si tu fais J1 à J3, '+(g.delay==='shift'?'la prochaine révision vise J9 pour garder six jours entre les deux.':'QCMed vise J7 et peut passer à J8 pour garder cinq jours entre ces deux séances.')+' Si J0 change, toute la série repart du vrai jour de départ.')
   if(!g.blank&&s.events.length)body+='<p>Les cours déjà commencés conservent leurs étapes et leurs validations. Le nouveau calendrier des J concerne les cours à commencer. La règle de retard s’applique à tous les cours.</p>'
  }
  if(k===2){
   body+=intro('Combien de temps par J ?','Indique le temps que tu passes sur un cours habituel. Si tu modifies J0, on ajuste les rappels. Tu peux ensuite les affiner un par un.')+
   '<div class="jLine"><b>Étape</b><b>Temps prévu</b><b>QCM</b></div>'+g.days.map((d,i)=>'<div class="jLine"><b>J'+d+'</b>'+mins('len'+i,'',g.minutes[i],[10,15,20,25,30,35,40,45,50,60,75,90,120].filter(x=>i?x<=g.minutes[0]:x>=20))+'<input type="checkbox" name="quiz'+i+'" aria-label="Proposer des QCM à J'+d+'" '+(g.quiz[i]?'checked':'')+'></div>').join('')+
   tip('Coche QCM pour avoir un bouton d’entraînement à cette étape. Tu restes libre de faire une lecture ou une fiche. Pour un cours plus long, les durées sont adaptées.')+
   '<h2>Quand faire une pause ?</h2><div class="row">'+mins('block','Après environ',g.block,[30,45,60,90,120])+mins('pause','Durée de pause',g.pause,[0,5,10,15,20,30])+'</div><small>Les pauses se placent entre deux séances dans un même créneau.</small>'
  }
  if(k===3){
   body+=intro('À quels moments es-tu libre ?','Indique tes horaires habituels de travail. Désactive les jours de repos. Tu pourras ajouter tes rendez-vous à l’étape suivante.')+
    '<div class="row">'+b('hoursJ','Matins','540')+b('hoursJ','Après-midi','840')+b('hoursJ','Soirs','1080')+'</div><small>Ces raccourcis proposent deux heures par jour du lundi au vendredi. Tu peux tout modifier.</small>'+
    names.map((t,i)=>'<section><div class="line">'+gBtn(t,i,!!g.slots[i].length,'gDay')+(g.slots[i].length?b('plusSlot','＋ Créneau',i,'link'):'Repos')+'</div>'+g.slots[i].map(([a,c],j)=>'<div class="row slotJ">'+gTime('a'+i+j,a)+' à '+gTime('b'+i+j,c)+b('rmSlot','×',i+'-'+j)+'</div>').join('')+(g.slots[i].length?b('copyJ','Copier sur les autres jours actifs',i,'link'):'')+'</section>').join('')+
    tip('Exemple pour une journée de cours avec une coupure. Ajoute 8 h – 10 h puis 18 h – 20 h. L’après-midi reste libre.')
  }
  if(k===4){
   body+=intro('Quand commencer de nouveaux cours ?','Sélectionne les jours où tu acceptes des J0. Les autres créneaux restent disponibles pour revoir les cours déjà commencés.')+
    '<div class="row">'+dayNames.map((t,i)=>g.slots[i].length?gBtn(t,i,g.allowed[i],'allowJ'):'').join('')+'</div>'+
    mins('limit','Temps maximum de découverte par jour',g.limit,[30,45,60,90,120,180,240,360,480])+
    '<small>Exemple avec 2 h libres et une limite de 1 h. Au maximum 1 h sera dédiée aux nouveaux cours, le reste pourra servir aux rappels.</small>'+
    '<h2>As-tu des indisponibilités ?</h2><p>Ajoute un cours obligatoire, un rendez-vous ou un entraînement. Une activité facultative réserve aussi sa place, mais tu peux la libérer le jour venu.</p>'+
    (!g.blank?'<small>'+s.fixed.length+' activités déjà enregistrées sont conservées.</small>':'')+g.events.map((f,i)=>'<div class="line"><span>'+esc(f.label)+' · '+(f.date?fmt(f.date):names[f.weekday-1])+' · '+clock(f.start)+' – '+clock(f.end)+'</span>'+b('deleteJ','Retirer',i,'link')+'</div>').join('')+
    b('appointment','＋ Indisponibilité',today+'|')+input('exam','Date de partiel, si tu la connais',g.exam,'date','min="'+today+'"')+'<small>Ce jour-là, priorité aux rappels. Pour bloquer aussi les révisions, ajoute une indisponibilité sur la journée entière.</small>'
  }
  if(k===5){
   const bank=selectedBank()
   body+=intro('Par quels cours veux-tu commencer ?','Choisis les cours à placer dans ton planning. Tu pourras en ajouter ensuite. La date indique le premier jour possible pour leur J0.')+
   input('start','Début des nouveaux cours',g.start,'date','min="'+today+'"')+check('auto','Ajouter aussi les futures nouveautés de la banque',g.auto)+
   '<small>Les nouvelles séries sont détectées à l’ouverture du planning. Les annales sont exclues.</small><h2>Choisir dans QCMed</h2>'+
   input('searchJ','Chercher une matière ou un cours','','search')+'<strong id="pickCount">'+g.chosen.length+' sélection(s)</strong><div class="jBank">'+bank.map((a,i)=>check('pick'+i,esc(a.matiere+' · '+a.nom),g.chosen.includes(a.id))).join('')+(bank.length?'':'Tes cours disponibles sont déjà reliés.')+'</div>'+
   '<h2>Un cours manque ?</h2>'+input('manual','Titre du cours à ajouter',g.manual,'text','maxlength="110"')+input('subject','Matière',g.subject,'text','maxlength="60"')+
   (g.blank||!s.courses.length?check('skip','Je préfère choisir mes cours plus tard',g.skip):'<p>Tous tes cours existants sont conservés.</p>')
  }
  if(k===6){
   body+=intro('Comment veux-tu utiliser QCMed ?','Choisis ce que tu verras en arrivant et la manière dont tu valideras tes révisions.')+
    [['Me concentrer','Une priorité à la fois, puis la suite sur demande.'],['Organiser ma journée','Toute la liste du jour, les urgences en premier.'],['Préparer ma semaine','L’agenda s’ouvre sur le jour en cours.']].map(([t,h],i)=>gBtn('<strong>'+t+'</strong><small>'+h+'</small>',i,i===g.goal,'goalJ')).join('')+
    '<h2>Après une séance</h2>'+check('quick','Valider directement avec la coche',g.quick)+'<small>Sinon, tu peux préciser le temps passé et ton aisance sur 10. C’est facultatif. Une note basse aide à faire remonter le cours dans tes priorités.</small>'+
    gOpt('after','Après un QCM lancé depuis le planning',[['ask','Me demander confirmation'],['auto','Valider si mon résultat suffit']],g.after)+
    (g.after==='auto'?gOpt('threshold','Résultat minimum pour valider',[...new Set([60,70,75,80,85,90,95,100,g.threshold])].map(v=>[v,v+' %']),g.threshold):'')+
    tip('Le résultat du QCM propose une note de maîtrise. Si tu préfères décider à chaque fois, garde la confirmation.')
  }
  if(k===7){
   const z=buildPlan(),plan=calculerPlan(z,today,now),week=plan.days.slice(0,7)
   body+=intro('Voici tes sept prochains jours','Vérifie les horaires avant de valider. Les rappels à venir sont des prévisions. Après chaque séance, QCMed ajuste les dates selon ce que tu as réellement fait.')+
    '<div class="welcome"><strong>'+dur(week.reduce((a,x)=>a+x.used,0))+' prévues · '+week.reduce((a,x)=>a+x.tasks.length,0)+' séances</strong><p>'+cycleText(g)+'</p></div>'+
    week.map(x=>'<details '+(x===week.find(y=>y.tasks.length)?'open':'')+'><summary>'+dayLabel(x.date)+' · '+(x.tasks.length?dur(x.used):'Aucune révision')+'</summary>'+[...x.tasks.map(t=>[t.start,'<p>'+clock(t.start)+' – '+clock(t.start+t.len)+' · <b>'+esc(t.stage.name)+'</b> · '+esc(t.c.title)+' · '+dur(t.len)+'</p>']),...x.busy.map(f=>[f.start,'<small>'+clock(f.start)+' – '+clock(f.end)+' · '+esc(f.label)+'</small>']),...x.breaks.map(([a,c])=>[a,'<small>'+clock(a)+' – '+clock(c)+' · Pause</small>'])].sort((a,b)=>a[0]-b[0]).map(y=>y[1]).join('')+'</details>').join('')+
    (plan.missing.length?'<p class="warn">'+plan.missing.length+' séances sans place sur '+z.settings.horizon+' jours. Essaie d’élargir tes horaires ou de libérer un jour pour les J0.</p>':'')+
    (g.exam?'<p>Partiel le '+fmt(g.exam)+'. Les rappels après cette date restent prévus.</p>':'')+
    edit(1,cycleText(g)+(g.delay==='shift'?' · Suite décalée en cas de retard':' · Dates cibles conservées'))+edit(2,'J0 de '+dur(g.minutes[0])+' · '+g.quiz.filter(Boolean).length+' étapes avec QCM')+edit(3,g.slots.filter(a=>a.length).length+' jours actifs')+edit(4,'Découverte jusqu’à '+dur(g.limit)+' par jour')+edit(5,z.courses.filter(c=>!c.archived).length+' cours actifs')+edit(6,['Une priorité','Ma journée','Ma semaine'][g.goal])+
    '<small>Le planning est enregistré sur cet appareil. Tes réponses restent modifiables depuis les réglages.</small>'
  }
  return head+body+'<p class="warn" role="alert" id="guideError"></p>'+b(k===7?'gApply':'gNext',k===7?'Valider mon planning':g.revisit?'Revoir mon aperçu':k===6?'Voir ma première semaine':'Continuer','','primary go')+'<div class="line">'+b('gBack','‹ Retour',k-1,'link')+(s.prefs?.guided?b('gCancel','Annuler','','link'):'')+'</div></div>'
 }
 function validStep(){
  const g=setup
  if(g.step===3){
   if(!g.slots.flat().length)return 'Active au moins un jour de travail.'
   for(const [i,r] of g.slots.entries())if(r.some(([a,c],j)=>!(a>=0&&c<=1440&&c>a)||j&&a<r[j-1][1]))return names[i]+' · vérifie tes heures de début et de fin. Les créneaux doivent se suivre sans se chevaucher.'
  }
  if(g.step===4){
   if(!g.allowed.some((yes,i)=>yes&&g.slots[i].length))return 'Choisis au moins un jour pour apprendre tes nouveaux cours.'
   if(g.exam&&g.exam<today)return 'Choisis un partiel à venir ou laisse la date vide.'
   const max=Math.min(g.minutes[0],g.blank||!s.courses.length?Math.max(...g.slots.flat().map(([a,b])=>b-a)):s.settings.maxPart,120)
   if(max<20||!g.slots.some((r,i)=>g.allowed[i]&&r.some(([a,b])=>b-a>=max)))return 'Aucun créneau de découverte ne peut accueillir ton J0. Active un jour plus long ou reviens modifier tes horaires.'
   if(g.limit<max)return 'Le temps de découverte est trop court pour ton J0. Choisis au moins '+dur(max)+'.'
  }
  if(g.step===5){
   if(g.skip&&(g.manual.trim()||g.chosen.length))return 'Tu as choisi un cours. Décoche « plus tard » ou retire ta sélection.'
   if(!g.start||g.start<today)return 'Choisis une date de début à partir d’aujourd’hui.'
   if((g.blank||!s.courses.length)&&!g.manual.trim()&&!g.chosen.length&&!g.skip)return 'Sélectionne un cours, saisis un titre ou coche le choix pour plus tard.'
  }
  return ''
 }
 async function guideAction(a,v){
  const g=setup
  if(a==='guide'||a==='newPlan'){
   if(s.timer)return toast('Termine ta séance avant de modifier le planning.')
   return startGuide(a==='newPlan')
  }
  if(a==='switchPlan')return swap()
  if(a==='gCancel'){setup=null;remember();render();return}
  if(a==='gChoice'&&v==='keep'){
   setup=null;remember()
   return save(z=>{z.prefs??={};z.prefs.guided=true;z.prefs.guideJ=2;syncBank(z,api.bank(),realDay())},'Planning conservé',false)
  }
  const warn=t=>{const el=q('#guideError');el.textContent=t;el.scrollIntoView({block:'center'})}
  if(a==='presetJ')resetDays(timelines[+v])
  if(a==='addJ'){
   const d=+q('[name=moreJ]').value
   if(!Number.isInteger(d)||d<1||d>365||g.days.includes(d))return warn('Indique un jour différent, de 1 à 365.')
   if(g.days.length>=20)return warn('Tu as déjà 20 étapes.')
   let i=g.days.findIndex(t=>t>d);if(i<0)i=g.days.length
   g.days.splice(i,0,d);g.minutes.splice(i,0,g.minutes[i]||g.minutes.at(-1));g.quiz.splice(i,0,true);g.keep=false
  }
  if(a==='dropJ'){
   if(g.days.length<=2)return warn('Garde au moins un rappel après J0. Ajoute le nouveau jour avant de retirer celui-ci.')
   const i=g.days.indexOf(+v)
   for(const k of ['days','minutes','quiz'])g[k].splice(i,1)
   g.keep=false
  }
  if(a==='hoursJ'){
   if(!confirm('Remplacer les horaires de la semaine dans cet aperçu ?'))return
   g.slots=names.map((_,i)=>i<5?[[+v,+v+120]]:[]);g.allowed=g.slots.map(x=>!!x.length)
  }
  if(a==='gDay'){g.slots[v]=g.slots[v].length?[]:[[1080,1200]];g.allowed[v]=!!g.slots[v].length}
  if(a==='plusSlot'){
   const r=g.slots[v]
   if(r.length===3)return warn('Tu peux prévoir trois plages par jour.')
   const h=r.at(-1)[1]
   if(h>=1380)r.unshift([480,540]);else r.push([h,Math.min(1440,h+60)])
  }
  if(a==='rmSlot'){const [i,j]=v.split('-');g.slots[i].splice(+j,1)}
  if(a==='copyJ')g.slots=g.slots.map(r=>r.length?structuredClone(g.slots[v]):[])
  if(a==='allowJ')g.allowed[v]=!g.allowed[v]
  if(a==='deleteJ')g.events.splice(+v,1)
  if(a==='goalJ')g.goal=+v
  if(a==='gBack'){
   if(!+v&&pref().guided){setup=null;remember();return render()}
   g.revisit=g.step===7;g.step=+v
  }
  if(a==='gNext'){
   const err=validStep();if(err)return warn(err)
   if(g.revisit&&g.step<=3){
    const e=validStepFor(g,4)
    if(e){g.step=4;showStep();return warn(e)}
   }
   g.step=g.revisit?7:g.step+1;g.revisit=false
  }
  if(a==='gApply'){
   const next=buildPlan()
   if(g.blank&&s.courses.length){next.previous=structuredClone(s);next.previous.prefs??={};next.previous.prefs.guided=true;next.previous.prefs.guideJ=2}
   const rev=s.rev
   setup=null;tab=next.prefs.landing;grid=expanded=false;offset=0;picked=n;shell.scrollTop=0;search=subject=filter=''
   await save(z=>replacePlan(z,next),'Planning prêt',false)
   if(s.rev===rev){setup=g;showStep();return warn('Le planning n’a pas pu être enregistré. Rouvre QCMed pour vérifier ta version.')}
   remember();return tour()
  }
  showStep(a==='gNext'||a==='gBack')
 }
 function validStepFor(g,k){const prev=g.step;g.step=k;const err=validStep();g.step=prev;return err}
 function tour(){
  const x=p.active.filter(x=>x.at!=null).sort((a,b)=>a.at-b.at||a.start-b.start)[0]
  pop('Prendre en main mes J','<div class="tip">'+(x?'Première séance · '+fmt(p.days[x.at].date)+' à '+clock(x.start)+'<h2>'+title(x)+'</h2>'+esc(x.stage.name)+' · '+dur(x.len):'Ouvre Cours pour ajouter une matière ou vérifie tes disponibilités dans Réglages.')+'</div>'+
  '<h2>1. Suivre ta journée</h2><p>Dans Aujourd’hui, touche Commencer pour lancer le chronomètre ou Déjà fait si tu as révisé de ton côté. Une séance indiquée « en avance » peut attendre.</p><h2>2. Valider ou reporter</h2><p>Terminer te permet de confirmer la durée et d’indiquer ton aisance. Si tu manques de temps, utilise Reporter. Les rappels suivants s’ajustent après validation.</p><h2>3. Garder ton agenda à jour</h2><p>Dans Planning, touche + Indisponibilité pour réserver un créneau, ou Mon agenda pour connecter ton calendrier. Les projections sont des estimations.</p><p>Cours permet d’ajouter des chapitres et d’associer leurs QCM. Stats regroupe tes progrès. Dans Réglages, tu peux refaire ce guide et sauvegarder le planning.</p>'+b('close','Ouvrir mon planning','','primary go'))
 }
 root.addEventListener('input',e=>{
  if(!setup||dlg.open)return
  const g=setup,t=e.target,k=t.name,v=t.value
  if(k==='searchJ'){
   for(const el of main.querySelectorAll('.jBank label'))el.hidden=!el.textContent.toLowerCase().includes(v.toLowerCase())
   return
  }
  if(['start','manual','subject','exam'].includes(k))g[k]=v
  if(['quick','auto','skip'].includes(k))g[k]=t.checked
  if(/^pick\d+$/.test(k)){
   const id=selectedBank()[+k.slice(4)].id
   g.chosen=t.checked?[...new Set([...g.chosen,id])]:g.chosen.filter(x=>x!==id)
   q('#pickCount').textContent=g.chosen.length+' sélection(s)'
  }
  if(/^[ab]\d\d$/.test(k)){
   const end=k[0]==='b'
   g.slots[+k[1]][+k[2]][+end]=v?(end&&v==='00:00'?1440:toMin(v)):-1
  }
  if(/^quiz\d+$/.test(k)){g.quiz[+k.slice(4)]=t.checked;g.keep=false}
  remember()
 })
 root.addEventListener('change',e=>{
  if(!setup||dlg.open)return
  const g=setup,k=e.target.name,v=e.target.value
  if(/^len\d+$/.test(k)){
   const i=+k.slice(3)
   if(i===0){const prev=g.minutes[0];g.minutes=g.minutes.map(x=>Math.max(10,Math.min(+v,Math.round(x*v/prev/5)*5)));g.limit=Math.max(g.limit,+v)}
   g.minutes[i]=+v;g.keep=false;showStep(false)
  }
  if(['block','pause','limit','threshold'].includes(k))g[k]=+v
  if(k==='after'||k==='delay'){g[k]=v;showStep(false)}
  remember()
 })
 function replacePlan(z,next){
  const rev=z.rev
  for(const k of Object.keys(z))delete z[k]
  Object.assign(z,next,{rev})
 }
 function swap(){
  if(!s.previous||s.timer)return toast('Termine la séance en cours avant de changer de planning.')
  const next=restore(s.previous),old=structuredClone(s);delete old.previous;next.previous=old
  tab=next.prefs?.landing||0;offset=0;picked=n;grid=false;search=subject=filter='';shell.scrollTop=0
  return save(z=>replacePlan(z,next),'Planning changé',false)
 }
 function appointment(v){
  const [date,id]=v.split('|'),f=s.fixed.find(x=>String(x.id)===id)
  const start=f?.start??(date===today?Math.min(1350,Math.ceil(now/15)*15):540)
  pop(f?'Modifier l’activité':'Nouvelle indisponibilité',input('label','Titre',f?.label||'','text','placeholder="Rendez-vous, sport, cours…" maxlength="80"')+
   input('on','Date',date,'date','required')+check('whole','Toute la journée',f?.start===0&&f.end===1440)+
   '<div class="row hoursEdit">'+time('beginAt','Début',start)+time('finishAt','Fin',f?.end===1440?0:f?.end??start+60)+'</div>'+
   select('repeat','Répéter',['Jamais','Chaque semaine'],f?.weekday?'Chaque semaine':'Jamais')+
   check('requiredEvent','Obligatoire',f?.type!=='Flexible')+'<small>Si tu décoches, le créneau reste réservé mais tu peux le libérer pour réviser. Une modification hebdomadaire concerne toute la série.</small>'+
   (f?'<div class="row">'+(f.type==='Flexible'?b('release',s.flex[date+'|'+id]==='annulee'?'Réserver ce créneau':'Libérer cette fois',v):'')+b('removeEvent','Supprimer',id,'warn')+'</div>':''),'appointment',id||'')
 }
 root.addEventListener('change',e=>{
  if(e.target.name==='beginAt'&&e.target.value)q('[name=finishAt]').value=clock((toMin(e.target.value)+60)%1440)
 })
 function saveAppointment(v,id){
  const start=v.whole?0:toMin(v.beginAt),end=v.whole||v.finishAt==='00:00'?1440:toMin(v.finishAt)
  if(!(end>start))throw Error('Choisis une fin après le début.')
  const weekly=v.repeat==='Chaque semaine',on=day(v.on)
  const entry={id:id?Number(id):Date.now(),label:v.label.trim()||'Indisponible',start,end,postponeOrder:1,type:v.requiredEvent?'Obligatoire':'Flexible',...(weekly?{weekday:wd(on)+1,since:v.on}:{date:v.on})}
  if(setup){setup.events.push(entry);dlg.close();showStep(false);return}
  return save(z=>{
   z.fixed=z.fixed.filter(x=>String(x.id)!==id);z.fixed.push(entry)
   tab=1;grid=false;picked=on;offset=Math.max(0,Math.min(7,Math.floor((on-n+wd(n))/7)))
  },'Agenda mis à jour')
 }
 let fetching=false,lastAttempt=0,failed=false
 function calendar(){
  const feed=s.feed
  pop('Mon agenda personnel',(feed?'<section><strong>'+(feed.link?'Agenda connecté':'Fichier importé')+'</strong><p>'+feed.rows.length+' créneaux · '+new Date(feed.at).toLocaleString('fr-FR')+'</p>'+(failed?'<p class="warn">Actualisation impossible. Dernière copie conservée.</p>':'')+(feed.link?b('syncFeed','Actualiser'):'')+b('disconnect','Retirer','','warn')+'</section>':'')+
   '<p>Réserve les créneaux occupés des 90 prochains jours. Les événements marqués libres sont ignorés.</p><details><summary>Connecter un calendrier</summary><p>Colle un lien d’abonnement iCal Google, Outlook ou iCloud. Actualisation à l’ouverture puis toutes les 15 minutes quand le planning est visible.</p><p>Le lien reste sur cet appareil et passe par le service QCMed à chaque lecture. Un lien iCloud public donne accès à son contenu à toute personne qui le détient. Pour un calendrier privé, préfère un fichier.</p>'+input('address','Lien iCal','','password','autocomplete="off" placeholder="https://… ou webcal://…"')+b('connect','Connecter en lecture seule','','primary')+'</details><details><summary>Importer un fichier .ics</summary><p>Import unique sur cet appareil, sans actualisation.</p><input type="file" id="fileICS" accept=".ics,text/calendar"></details>'+check('titles','Afficher les titres dans QCMed',feed?.show||false)+'<small>Sinon, seul « Occupé » apparaît. Une nouvelle source remplace la précédente.</small>')
 }
 function parseFile(raw,show){
  return new Promise((resolve,reject)=>{
   const w=new Worker(new URL('./calendar.mjs',import.meta.url),{type:'module'})
   const stop=rows=>{clearTimeout(t);w.terminate();if(rows)resolve(rows);else reject(Error())}
   const t=setTimeout(()=>stop(null),9000)
   w.onmessage=e=>stop(e.data);w.onerror=()=>stop(null)
   w.postMessage([raw,iso(realDay()),show])
  })
 }
 async function updateFeed(link,file,auto=false){
  if(fetching||busy||setup)return
  const prior=s,rev=s.rev,form=dlg.querySelector('form'),scope=api.scope()
  const show=auto?s.feed.show:q('[name=titles]').checked
  fetching=true;lastAttempt=Date.now()
  if(!auto)q('[role=alert]').textContent='Lecture en cours…'
  try{
   if(file?.size>5000000)throw Error()
   if(!file){
    const u=new URL(link.trim().replace(/^webcal:/i,'https:'))
    if(u.protocol!=='https:'||u.username||u.password)throw Error()
    link=u.href
   }
   const raw=file?await file.text():(await api.calendar(link)).ics
   const rows=await parseFile(raw,show)
   if(s!==prior||rev!==s.rev||api.scope()!==scope||!shell.open||busy||setup||(!auto&&(!dlg.open||dlg.querySelector('form')!==form))||auto&&dlg.open)return
   if(!auto&&!confirm('Réserver '+rows.length+' créneaux sur les 90 prochains jours ?'+(s.feed?' La précédente source sera remplacée.':''))){q('[role=alert]').textContent='';return}
   failed=false
   const feed={link,at:Date.now(),rows,show}
   if(auto){const next=await storeJ.save({...s,feed},rev);if(s===prior){s=next;if(undo)undo.feed=feed;if(!dlg.open&&tab<2)render()}}
   else await save(z=>z.feed=feed,'Agenda ajouté',false)
  }catch{
   failed=true
   if(!auto&&dlg.open&&dlg.querySelector('form')===form)q('[role=alert]').textContent='Lecture impossible. Vérifie le lien ou essaie un fichier iCal de moins de 5 Mo.'
   if(auto&&shell.open)toast('Agenda non actualisé. Dernière copie conservée.')
  }finally{fetching=false}
 }
 function checkFeed(){
  if(!setup&&s?.feed?.link&&!document.hidden&&shell.open&&!dlg.open&&Date.now()-Math.max(s.feed.at,lastAttempt)>900000)updateFeed(s.feed.link,null,true)
 }
 root.addEventListener('change',e=>{if(e.target.id==='fileICS'&&e.target.files[0])updateFeed('',e.target.files[0])})
 function render(){
  const keep=Array.from(main.querySelectorAll('.custom details'),el=>el.open)
  calc()
  dlg.style.setProperty('--accent',accents[pref().accent]||accents[0])
  main.style.setProperty('--accent',accents[pref().accent]||accents[0])
  main.dataset.layout=pref().layout||'Confort'
  if(setup){main.innerHTML=guideView();return}
  pending=syncBank(structuredClone(s),api.bank(),realDay()).pending
  main.innerHTML='<header><strong>QCMed · Mes J</strong>'+b('exit',ico('back')+' QCM')+'</header>'+(s.sim?'<div class="tip">Simulation · '+today+' '+clock(now)+' · '+b('live','Date réelle')+'</div>':'')+[home,week,courses,stats,settings][tab]()+(tab===2?b('add',ico('plus'),'','add'):'')+'<nav>'+tabs.map((x,i)=>b('tab',ico(['today','week','book','chart','tune'][i])+x,i,i===tab?'primary':'')).join('')+'</nav>'
  if(tab===4)main.querySelectorAll('.custom details').forEach((el,i)=>el.open=!!keep[i])
  elapsed();if(tab!==2)return
  q('.add').id='plus';q('#plus').setAttribute('aria-label','Ajouter des cours')
 }
 async function open(){
  storeJ=store(api.db(),api.scope(),api.read,api.completed)
  s=await storeJ.load(api.seed)
  if(!setup&&!s.timer)setup=resumeGuide()||(!s.prefs?.guideJ?{step:0}:null)
  const diff=setup?{added:[],linked:[]}:syncBank(s,api.bank(),realDay())
  if(!s.rev||diff.changed)s=await storeJ.save(s,s.rev)
  if(firstOpen){tab=s.timer?0:pref().landing||0;grid=pref().weekView==='Grille horaire';firstOpen=false}
  if(diff.added.length)toast(diff.added.length+' nouveaux cours planifiés')
  else if(diff.linked.length)toast(diff.linked.length+' séries reliées aux cours')
  render();if(!shell.open)shell.showModal();checkFeed();if(setup)return;notify().catch(error)
 }
 root.addEventListener('touchstart',e=>startX=e.touches[0].clientX,{passive:true})
 root.addEventListener('touchend',e=>{
  const id=e.target.closest('[data-task]')?.dataset.task,dx=e.changedTouches[0].clientX-startX
  if(!dlg.open&&id&&Math.abs(dx)>75&&!find(id)?.projected&&!find(id)?.event)action(dx>0?'done':'later',id)
 },{passive:true})
 root.addEventListener('click',e=>{const el=e.target.closest('[data-op]');if(el&&!busy)action(el.dataset.op,el.dataset.v,el).catch(error)})
 root.addEventListener('submit',e=>{e.preventDefault();if(!busy)submit(e.target,Object.fromEntries(new FormData(e.target))).catch(error)})
 async function action(a,v,el){
  const x=find(v)
  switch(a){
   case 'minutes':budget=+v;return choose()
   case 'tour':return tour()
   case 'addJ':case 'dropJ':case 'goalJ':case 'presetJ':case 'hoursJ':case 'rmSlot':case 'copyJ':case 'plusSlot':case 'allowJ':case 'deleteJ':case 'guide':case 'newPlan':case 'switchPlan':case 'gChoice':case 'gDay':case 'gTime':case 'gStart':case 'gBack':case 'gApply':case 'gNext':case 'gCancel':return guideAction(a,v)
   case 'appointment':return appointment(v)
   case 'removeEvent':if(confirm('Supprimer cette activité et ses répétitions ?'))return save(z=>z.fixed=z.fixed.filter(f=>String(f.id)!==v));return
   case 'release':return save(z=>z.flex[v]=z.flex[v]==='annulee'?'prevue':'annulee')
   case 'calendar':return calendar()
   case 'syncFeed':return updateFeed(s.feed.link)
   case 'connect':return updateFeed(q('[name=address]').value)
   case 'disconnect':if(confirm('Retirer les créneaux importés de QCMed ?'))return save(z=>delete z.feed,'Agenda retiré',false);return
   case 'close':return dlg.close()
   case 'pace':return pace()
   case 'paceSet':q('[name=pace]').value=v;return pacePreview()
   case 'exit':firstOpen=true;offset=0;picked=null;expanded=false;return shell.close()
   case 'tab':tab=+v;render();shell.scrollTop=0;return
   case 'undo':if(undo)return save(z=>Object.assign(z,undo),'Annulé',false);return
   case 'live':return save(z=>delete z.sim)
   case 'late':return pop('Tous les retards',cards(p.late))
   case 'missing':return pop('Sans créneau',cards(p.missing))
   case 'future':return pop('À venir',cards(future()))
   case 'reports':return pop('Reportées',cards(p.active.filter(x=>x.report)))
   case 'history':return pop('Historique',cards([...p.done].sort((a,b)=>b.event.createdAt-a.event.createdAt)))
   case 'bonus':return pop('Temps supplémentaire','<p>Uniquement aujourd’hui</p>'+[1,2,3,4,0].map(h=>b('extra',h?'+'+h+' h':'Annuler le bonus',h)).join(' '))
   case 'extra':return save(z=>z.bonus[today]=+v*60)
   case 'flex':{const [id,i]=v.split('|');return save(z=>z.flex[today+'|'+id]=['prevue','faite','annulee'][i])}
   case 'done':if(el?.classList.contains('circle')&&pref().quick&&!x.projected&&!x.event)return validate(x,today,null,s.timer?.id===x.id?Math.max(1,Math.round((Date.now()-s.timer.start)/60000)):null)
    return done(x)
   case 'level':q('[name=level]').value=v;root.querySelectorAll('[data-op=level]').forEach(y=>y.classList.toggle('primary',y===el));return
   case 'skip':q('[name=level]').value='';return q('form').requestSubmit()
   case 'later':return pop('Reporter · '+name(x),select('type','Placement',['Demain au plus tôt','Dans 2 jours','Date précise'])+input('date','Date précise',iso(n+1),'date','min="'+today+'"')+input('len','Durée forcée (min)','','number','min="1"'),'later',v)
   default:return more(a,v,el)
  }
 }
 async function submit(f,v){
  const {kind,id}=f.dataset,x=find(id)
  if(kind==='appointment')return saveAppointment(v,id)
  if(kind==='pace')return save(z=>z.settings.margin=+v.pace/100,'Rythme enregistré')
  if(kind==='done')return validate(x,v.date,+v.level,+v.minutes)
  if(kind==='later'){
   if(v.type==='Date précise'&&!v.date)throw Error('Choisis une date')
   return save(z=>{if(z.timer?.id===id)delete z.timer;z.reports.push({courseId:x.courseId,partIndex:x.partIndex,stageIndex:x.stageIndex,createdDate:today,targetDate:v.type==='Date précise'?v.date:v.type==='Dans 2 jours'?iso(n+2):null,durationOverride:+v.len||null})},'Report enregistré')
  }
  return edit(kind,id,v,f)
 }
 function courseRow(c={}){
  return '<fieldset>'+input('sub','Matière',c.subjectName,'text','list="subjects"')+input('title','Cours',c.title,'text','required')+input('duration','Durée · 1h30 ou 90',c.durationMinutes?c.durationMinutes+' min':'')+'<small class="preview"></small></fieldset>'
 }
 function courseForm(c){
  pop(c?'Modifier le cours':'Ajouter des cours',input('date',c||s.prefs?.fresh?'Date d’ajout':'Semaine du jeudi',c?.addedDate||(s.prefs?.fresh?today:iso(n-wd(n)+3)),'date','required')+'<datalist id="subjects">'+s.subjects.map(a=>'<option>'+esc(a.name)+'</option>').join('')+'</datalist><div id="rows">'+courseRow(c)+'</div>'+(c?b('archive','Archiver',c.id):b('another','＋ Ligne')),'course',c?.id||'')
  preview()
 }
 const thursday=d=>d-wd(d)+3
 function preview(){
  const f=q('form'),base=day(f.elements.date.value)
  if(!Number.isInteger(base))return
  const seq=s.courses.find(c=>c.id===+f.dataset.id)?.cycle||s.stages,days=dues(f.dataset.id||s.prefs?.fresh?base:thursday(base),[],n,seq,s.prefs?.delay)
  for(const field of f.querySelectorAll('fieldset')){
   const el=field.querySelector('.preview')
   try{
    const len=duration(field.querySelector('[name=duration]').value,s.settings)
    el.textContent=dur(len)+' · '+split(len,s.settings).length+' partie(s) · '+days.slice(0,3).map((a,i)=>seq[i].name+' '+fmt(iso(a))).join(' · ')
   }catch{el.textContent='⚠ Durée ?'}
  }
 }
 function courseList(){
  const rows=s.courses.filter(c=>!c.archived&&(!subject||c.subjectName===subject)&&(c.subjectName+' '+c.title).toLowerCase().includes(search.toLowerCase())).sort((a,b)=>b.addedDate.localeCompare(a.addedDate))
  const weeks=new Map()
  for(const c of rows){
   const parts=p.active.filter(x=>x.courseId===c.id)
   if(filter==='Terminés'&&parts.length||filter==='En retard'&&!parts.some(x=>x.late))continue
   const date=iso(thursday(day(c.addedDate)))
   if(!weeks.has(date))weeks.set(date,[])
   weeks.get(date).push(c)
  }
  return [...weeks].map(([date,list])=>'<h2 id="w'+date+'">Jeudi '+fmt(date)+' · '+list.length+' cours · '+dur(list.reduce((t,c)=>t+c.durationMinutes,0))+'</h2>'+list.map(c=>'<section><div class="line"><strong class="tag" style="background:'+color(c)+'">'+esc(c.subjectName)+' · '+esc(c.title)+'</strong>'+b('edit','Modifier',c.id)+'</div><small>'+dur(c.durationMinutes)+(c.generated?' · Auto':'')+(c.links?.length?' · '+c.links.length+' série(s) liée(s)':' · Sans QCM')+' ' +''+'</small>'+split(c.durationMinutes,s.settings).map((_,i)=>{
   const a=p.active.find(x=>x.courseId===c.id&&x.partIndex===i+1)
   return '<div class="line"><div style="flex:1">'+meter(ratio(a?a.stageIndex:(c.cycle||s.stages).length,(c.cycle||s.stages).length))+'</div>'+(!a?'✓ Terminé':b('info',esc(a.stage.name)+' · '+fmt(iso(a.due))+' '+delay(a),a.id))+'</div>'
  }).join('')+'</section>').join('')).join('')||'<section>Aucun cours pour cette sélection.</section>'
 }
 function courses(){
  return '<div class="line"><h1>Mes cours</h1>'+b('autos','Automatisation','','link')+'</div><div class="tip">'+(pref().autoAdd===false?'Ajout automatique en pause':'Ajout automatique activé')+' · '+s.courses.filter(c=>!c.archived&&c.links?.length).length+' cours reliés</div><div class="row">'+(pending.length?b('inbox',pending.length+' à vérifier'):'')+b('jump','Cette semaine')+b('bank','Banque')+'</div><div class="filters">'+input('search','Rechercher',search,'search')+select('subject','Matière',['Toutes',...s.subjects.map(x=>x.name)],subject||'Toutes')+select('filter','Afficher',['Tous','En retard','Terminés'],filter)+'</div><div id="list">'+courseList()+'</div>'
 }
 root.addEventListener('input',e=>{
  if(e.target.name==='pace')return pacePreview()
  if(!setup&&dlg.open&&q('#rows'))preview()
  if(q('#list')&&!dlg.open){search=q('[name=search]').value;subject=q('[name=subject]').value;filter=q('[name=filter]').value;if(subject==='Toutes')subject='';q('#list').innerHTML=courseList()}
 })
 async function more(a,v,el){
  if(a==='week'){picked=null;offset=+v?Math.min(7,Math.max(0,offset+(+v))):0;render();return}
  if(a==='add')return courseForm()
  if(a==='edit')return courseForm(s.courses.find(c=>c.id===+v))
  if(a==='another'){q('#rows').insertAdjacentHTML('beforeend',courseRow());preview();q('#rows fieldset:last-child input').focus();return}
  if(a==='jump'){const h=q('#w'+iso(thursday(n)));if(h)h.scrollIntoView();else toast('Aucun cours visible cette semaine.');return}
  if(a==='archive'){if(confirm('Archiver le cours et conserver ses validations ?'))return save(z=>z.courses.find(c=>c.id===+v).archived=true);return}
  if(a==='info'){
   const x=find(v)
   const steps=[...p.done,...p.all].filter(y=>y.courseId===x.courseId&&y.partIndex===x.partIndex).sort((a,b)=>a.stageIndex-b.stageIndex)
   return pop(name(x),row(x)+(!x.event&&!x.projected&&s.timer?.id!==x.id?b('begin','Commencer',x.id,'primary'):'')+'<div class="steps">'+steps.map(y=>'<div class="line"><b>'+(y.event?'✓ ':y.projected?'◌ ':'→ ')+esc(y.stage.name)+'</b><small>'+(y.event?fmt(y.event.doneDate):fmt(y.at===null?iso(y.due):p.days[y.at].date))+'</small></div>').join('')+'</div>'+b('edit','Modifier le cours',x.courseId)+b('link','Associer des QCM',v)+s.scores.filter(r=>r.courseId===x.courseId).map(r=>'<p>'+fmt(r.date)+' · '+Math.round(r.pct)+' %</p>').join(''))
  }
  return controls(a,v,el)
 }
 async function edit(kind,id,v,f){
  if(kind==='course'){
   const rows=[...f.querySelectorAll('fieldset')].map(field=>{
    const get=k=>field.querySelector('[name='+k+']').value.trim()
    if(!get('title'))throw Error('Indique le nom du cours')
    return {subjectName:get('sub')||'Autre',title:get('title'),durationMinutes:duration(get('duration'),s.settings),addedDate:id||s.prefs?.fresh?v.date:iso(thursday(day(v.date)))}
   })
   return save(z=>{
    let last=z.courses.reduce((a,c)=>Math.max(a,c.id),0)
    for(const c of rows){
     if(!z.subjects.some(x=>x.name===c.subjectName))z.subjects.push({name:c.subjectName,colorName:'Gris clair',importance:1,semester:''})
     if(id)Object.assign(z.courses.find(x=>x.id===+id),c);else z.courses.push({...c,id:++last})
    }
   })
  }
  return prefs(kind,id,v,f)
 }
 function extended(){
  return s.settings.horizon>=56?p:calculerPlan({...s,settings:{...s.settings,horizon:56}},today,now)
 }
 function loadDot(used,cap){
  const r=used/cap
  return !cap?'⛔':r<s.settings.normal?'🟢':r<s.settings.busy?'🟡':r>=s.settings.critical&&(p.late.length||p.missing.length)?'🔴':'🟠'
 }
 function oldWeek(){
  const ext=extended(),monday=n-wd(n)+offset*7,base=s.settings.start
  const days=Array.from({length:7},(_,i)=>ext.days[monday+i-n])
  const metrics=days.filter(Boolean),done=sum(p.done.filter(x=>day(x.event.doneDate)>=monday&&day(x.event.doneDate)<monday+7)),total=done+metrics.reduce((a,x)=>a+x.used,0)
  const headers=days.map((x,i)=>'<th>'+['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'][i]+' '+fmt(iso(monday+i))+'<small>'+(x?loadDot(x.used,x.cap)+' '+dur(x.used)+' / '+dur(x.cap):'Passé')+'</small></th>').join('')
  const block=(a,b,t,bg,id)=>'<'+(id?'button data-op="info" data-v="'+id+'"':'div')+' class="block" style="top:'+((a-base)*2)+'px;height:'+((b-a)*2)+'px;background:'+bg+'">'+t+'</'+(id?'button':'div')+'>'
  const columns=days.map((x,i)=>{
   let html=''
   if(x){
    html=x.slots.map(([a,b])=>block(a,b,'','#fff3bf')).join('')+x.fixed.filter(f=>f.state!=='annulee').map(f=>block(f.start,f.end,esc(f.label),'#dce1ea')).join('')+x.breaks.map(([a,b])=>block(a,b,'☕','#eee')).join('')
    html+=x.tasks.map(t=>block(t.start,t.start+t.len,clock(t.start)+' '+(t.manual?'📌':'')+(t.projected?'◌ ':'')+groups[t.group].split(' ')[0]+' '+esc(t.stage.name)+' '+name(t)+(t.out?' ⚠ hors créneau':''),color(t.c),t.id)).join('')
   }
   return '<td><div class="track" style="height:'+((1440-base)*2)+'px">'+html+'</div></td>'
  }).join('')
  let times=''
  for(let i=base;i<1440;i+=15)times+='<small style="height:30px">'+clock(i)+'</small>'
  return '<h1>Planning</h1><div class="line">'+b('week','‹ 7 jours',-1)+b('week','Cette semaine',0)+b('week','7 jours ›',1)+'</div><p>'+dur(done)+' réalisées sur '+dur(total)+'</p><progress value="'+done+'" max="'+(total||1)+'"></progress><small>Jaune · libre　 Gris · occupé　 ◌ projection</small>'+
  (monday+6>=n+s.settings.horizon?'<p>Prévision au-delà de l’horizon de calcul.</p>':'')+'<div class="scroll"><table class="grid"><thead><tr><th>Heure</th>'+headers+'</tr></thead><tbody><tr><th>'+times+'</th>'+columns+'</tr></tbody></table></div>'+metrics.filter(x=>x.used>=s.settings.cap).map(x=>'<p class="warn">Journée très chargée · '+fmt(x.date)+' · '+dur(x.used)+'</p>').join('')
 }
 function oldStats(){
  const ext=extended(),all=[...p.done,...p.all],list=s.courses.filter(c=>!c.archived)
  const weeks=Array.from({length:8},(_,i)=>{
   const a=ext.days.slice(i*7,i*7+7),used=a.reduce((t,x)=>t+x.used,0),cap=a.reduce((t,x)=>t+x.cap,0)
   return '<tr><th>'+loadDot(used,cap)+' '+fmt(a[0].date)+'</th>'+a.map(x=>'<td>'+fmt(x.date)+'<small>'+dur(x.used)+' / '+dur(x.cap)+'</small></td>').join('')+'</tr>'
  }).join('')
  const summary=s.subjects.map(sub=>{
   const a=all.filter(x=>x.c.subjectName===sub.name),done=a.filter(t=>t.event),m=done.map(t=>t.event.mastery).filter(Boolean)
   const avg=m.reduce((t,x)=>t+x,0)/m.length
   return '<tr><th style="background:'+color({subjectName:sub.name})+';color:#142742">'+esc(sub.name)+'</th><td>'+list.filter(c=>c.subjectName===sub.name).length+'</td><td>'+Math.round(done.length*100/(a.length||1))+' %</td><td>'+(m.length?(avg<=3.5?'🔴':avg<8?'🟠':'🟢')+avg.toFixed(1):'—')+'</td><td>'+a.filter(x=>x.late&&!x.event).length+'</td><td>'+a.filter(x=>!x.stageIndex&&!x.event).length+'</td></tr>'
  }).join('')
  const index=new Map(all.map(t=>[t.id,t]))
  const cols=Math.max(s.stages.length,...list.map(c=>c.cycle?.length||0))
  const matrix=list.map(c=>split(c.durationMinutes,s.settings).map((_,i)=>{
   const a=(c.cycle||s.stages).map((_,j)=>index.get(c.id+'.'+(i+1)+'.'+j)),active=a.find(x=>!x.event)
   return '<tr><th>'+esc(c.title)+' · '+(i+1)+'</th><td>'+(active?esc(active.stage.name)+' '+delay(active):'Terminé')+'</td><td>'+(a.filter(x=>x.event?.mastery).at(-1)?.event.mastery||'—')+'</td>'+a.map(x=>'<td>'+b('info',esc(x.stage.name)+' · '+(x.event?'✓ '+fmt(x.event.doneDate):(x.projected?'◌ ':x.late?'⏰ ':'▶ ')+fmt(iso(x.due))),x.id)+'</td>').join('')+'</tr>'
  }).join('')).join('')
  return '<h1>Stats</h1><h2>Charge sur huit semaines</h2><div class="scroll"><table>'+weeks+'</table></div><h2>Par matière</h2><div class="scroll"><table><tr><th>Matière</th><th>Cours</th><th>Progression</th><th>Maîtrise</th><th>Retards</th><th>J0</th></tr>'+summary+'</table></div><h2>Tous les cours</h2><div class="scroll"><table><thead><tr><th>Cours</th><th>Prochain J</th><th>Maîtrise</th>'+Array.from({length:cols},(_,i)=>'<th>Étape '+(i+1)+'</th>').join('')+'</tr></thead><tbody>'+matrix+'</tbody></table></div>'
 }
 function week(){
  const base=n-wd(n)+offset*7,ext=extended()
  const dates=Array.from({length:7},(_,i)=>base+i)
  const cur=dates.includes(picked)?picked:Math.max(base,n)
  const selected=ext.days[cur-n]
  return '<div class="line"><h1>Semaine</h1>'+(wide.matches?b('grid',grid?'Agenda':'Grille horaire','','link'):'')+'</div><div class="calActions">'+b('appointment',ico('plus')+' Indisponibilité',iso(Math.max(cur,n))+'|','primary')+b('calendar',ico('week')+' Mon agenda')+'</div>'+(wide.matches&&grid?oldWeek().replace('<h1>Planning</h1>',''):
  '<div class="weekSplit"><div class="pickDay"><div class="line">'+b('week','‹ 7 j',-1)+b('week','Aujourd’hui',0)+b('week','7 j ›',1)+'</div><div class="days">'+dates.map((dd,i)=>{
    const a=ext.days[dd-n],pct=a?ratio(a.used,a.cap):0
    return '<button data-op="pick" data-v="'+dd+'" '+(dd===cur?'aria-current="date"':'')+'><small>'+names[i].slice(0,3)+'</small><b>'+iso(dd).slice(8)+'</b><span class="hours">'+(a?dur(a.used):'Passé')+'</span>'+meter(pct,a&&a.used>a.cap?'#ea7942':'var(--accent)')+'</button>'
  }).join('')+'</div></div><div><div class="line"><h2>'+dayLabel(iso(cur))+'</h2><small>'+(selected?dur(selected.used)+' / '+dur(selected.cap):'Passé')+'</small></div>'+
  (cur-n>=s.settings.horizon?'<small>Projection hors horizon</small>':'')+(selected?meter(ratio(selected.used,selected.cap)):'')+'<div class="agenda">'+
  (selected?[...selected.tasks.map(x=>[x.start,row(x)]),...selected.breaks.map(([a,b])=>[a,'Pause · '+dur(b-a)]),...selected.fixed.map(f=>[f.start,b(f.imported?'calendar':'appointment',esc(f.label)+'<small>'+(f.end-f.start===1440?'Toute la journée':clock(f.start)+' – '+clock(f.end))+' · '+(f.imported?'Agenda':f.state==='annulee'?'Créneau libéré':f.type==='Flexible'?'Facultatif':'Obligatoire')+'</small>',selected.date+'|'+f.id,'eventJ')])].sort((a,b)=>a[0]-b[0]).map(([a,t])=>'<div class="moment"><time>'+clock(a)+'</time><div>'+t+'</div></div>').join('')||'<p>Journée libre</p>':'')+'</div>'+cardsDone(cur)+'</div></div>')
 }
 function cardsDone(cur){const a=p.done.filter(x=>x.event.doneDate===iso(cur));return a.length?'<h2>Terminées</h2>'+cards(a):''}
 function stats(){
  const weekStart=n-wd(n),wk=p.done.filter(x=>day(x.event.doneDate)>=weekStart&&x.event.doneDate<=today)
  const all=[...p.done,...p.all],progress=ratio(p.done.length,all.length)
  return '<h1>Mes progrès</h1><div class="hero"><div><small>Cette semaine</small><strong>'+dur(sum(wk))+'</strong>'+wk.length+' révisions faites</div><div class="ring" style="--v:'+progress+'%"><b>'+progress+' %</b></div></div><small>Progression globale · '+p.done.length+' étapes sur '+all.length+'</small><h2>Les 7 prochains jours</h2><div class="bars">'+p.days.slice(0,7).map((a,i)=>'<button data-op="pick" data-v="'+(n+i)+'"><small>'+dur(a.used).replaceAll(' ','')+'</small><div><i style="height:'+Math.max(3,Math.min(100,a.used*100/Math.max(...p.days.slice(0,7).map(x=>x.used),1)))+'%"></i></div>'+names[wd(n+i)].slice(0,3)+'</button>').join('')+'</div><h2>Par matière</h2><div class="subjects">'+s.subjects.map(sub=>{
   const a=all.filter(x=>x.c.subjectName===sub.name)
   if(!a.length)return ''
   const finished=a.filter(x=>x.event),v=ratio(finished.length,a.length),m=finished.map(x=>x.event.mastery).filter(Boolean)
   return '<button data-op="bySubject" data-v="'+esc(sub.name)+'"><div class="line">'+tag(a[0])+'<strong>'+v+' %</strong></div>'+meter(v,color(a[0].c))+'<small>'+a.filter(x=>!x.event&&x.late).length+' retards · '+(m.length?'Maîtrise '+(m.reduce((x,y)=>x+y,0)/m.length).toFixed(1)+'/10':'Maîtrise à évaluer')+'</small></button>'
  }).join('')+'</div>'+(wide.matches?'<details><summary>Tableaux détaillés</summary>'+oldStats().replace('<h1>Stats</h1>','')+'</details>':'')
 }
 const names=['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche']
 const num=(k,t,v)=>input(k,t,v,'number','required min="0" step="any"')
 const check=(k,t,v)=>'<label><input type="checkbox" name="'+k+'" '+(v?'checked':'')+'> '+t+'</label>'
 const time=(k,t,v)=>input(k,t,v==null?'':clock(v),'time')
 const toMin=v=>+v.slice(0,2)*60+ +v.slice(3)
 const periods=['special','vacations','exams','fixed','subjects','stages']
 function settings(){
  const titles=['Exceptions à mes horaires','Vacances','Examens','Activités régulières','Matières et couleurs','Espacement des révisions']
  return '<h1>Mon planning</h1><div class="custom"><div>'+setting('guide','tune','Adapter ma méthode des J','Guide personnalisé · 5 à 10 min')+setting('tour','book','Comment utiliser le planning ?','Revoir les gestes du quotidien')+(s.previous?setting('switchPlan','arrow','Changer de planning','Retrouver mon autre planning sur cet appareil'):s.courses.length&&!s.timer?setting('newPlan','plus','Repartir de zéro','Conserver ce planning à part'):'')+setting('calendar','week','Mon agenda personnel','Connecter un calendrier ou importer un fichier')+'<h2>Personnaliser</h2>'+setting('pace','clock','Mon rythme',Math.round(s.settings.margin*100)+' % du temps disponible · Voir l’effet sur ma semaine')+setting('profile','tune','Affichage et raccourcis','Couleur, taille du texte et actions rapides')+setting('autos','book','Nouveaux cours','Choisis les matières à ajouter et leur durée')+'</div><div><h2>Quand peux-tu réviser ?</h2><section><div class="line"><strong>Ma semaine habituelle</strong>'+b('param','Jour spécial','special|-1','link')+'</div><p class="quiet">Touche un jour pour régler tes horaires ou les copier sur plusieurs jours.</p><div class="schedule">'+names.map((a,i)=>b('slots','<b>'+a.slice(0,3)+'</b><small>'+dur(s.slots[i].reduce((t,[l,r])=>t+r-l,0))+'</small>',i)).join('')+'</div>'+b('rest','Libérer aujourd’hui')+' '+b('bonus','Ajouter du temps')+'</section><h2>Adapter mon programme</h2>'+
  periods.slice(0,5).map((k,i)=>'<details><summary>'+titles[i]+' · '+s[k].length+'</summary><small>'+['Change les horaires pour une date seulement.','Allège ton programme sur une période.','Donne la priorité aux matières à préparer.','Réserve du temps pour les cours, les repas ou le sport.','Choisis la couleur de chaque matière.','J0 correspond à la découverte du cours. J2 indique une révision deux jours après le début du cycle.'][i]+'</small>'+s[k].map((x,j)=>'<p>'+b('param',esc(x.name||x.date||x.label||x.semester||'Période')+' '+(x.weekday?names[x.weekday-1]+' '+clock(x.start):x.startDate?fmt(x.startDate)+' – '+fmt(x.endDate):''),k+'|'+j)+'</p>').join('')+b('param','＋ Ajouter',k+'|-1')+'</details>').join('')+
  '<details><summary>Rappels et sauvegarde</summary><div class="row">'+b(s.notify?'mute':'notify',s.notify?'Désactiver les rappels':'Résumé du matin · planning ouvert')+'</div><section><strong>Sauvegarde locale</strong><p>Les modifications restent sur cet appareil.</p>'+b('export','Exporter')+' '+b('import','Restaurer')+'<input type="file" id="json" accept=".json" hidden></section></details></div></div>'
 }
 const colorsJ=['Sapin','Océan','Myrtille','Framboise','Terre cuite']
 const accents=['#10695e','#245bb2','#6944ac','#a12c65','#a24328']
 const times=['Automatique','30 min','45 min','60 min','90 min','120 min']
 function profile(){
  const u=pref()
  pop('Mon espace',select('landing','Écran à l’ouverture',tabs.slice(0,4),tabs[u.landing||0])+'<fieldset class="swatches"><legend>Couleur principale</legend>'+colorsJ.map((c,i)=>'<label style="--sw:'+accents[i]+'"><input type="radio" name="accent" value="'+c+'" '+(i===(u.accent||0)?'checked':'')+'><span>'+c+'</span></label>').join('')+'</fieldset>'+select('layout','Affichage',['Confort','Compact','Grand texte'],u.layout)+(wide.matches?select('weekView','Vue de la semaine',['Agenda','Grille horaire'],u.weekView):'')+check('focus','Afficher une seule priorité à la fois',u.focus)+'<details><summary>Contenu de ma journée</summary>'+check('advice','Conseil du jour',u.advice!==false)+check('extra','Propositions pour prendre de l’avance',u.extra!==false)+check('flex','Activités flexibles sur l’accueil',u.flex!==false)+'</details>'+check('quick','Valider en un geste avec la coche',u.quick)+'<small>La coche rapide ne donne aucune note de maîtrise. Tu peux annuler pendant 10 secondes.</small>','profile')
 }
 function autos(){
  const u=pref()
  pop('Cours automatiques',check('autoAdd','Planifier les nouvelles séries de cours',u.autoAdd!==false)+check('useWeek','Utiliser la semaine du cours, même si elle est passée',u.useWeek)+check('learn','Estimer la durée par matière',u.learn!==false)+'<p class="quiet">'+(s.prefs?.fresh?'Un nouveau cours commence le jour de son ajout.':'Par défaut, un nouveau cours commence le jeudi de sa semaine d’arrivée.')+' Après trois cours saisis dans la même matière, QCMed peut estimer la durée des suivants. Les annales et les cours hors examen sont exclus.</p>'+num('duration','Durée par défaut en minutes',s.settings.duration)+'<details><summary>Choisir les matières et les durées</summary>'+s.subjects.map((sub,i)=>'<div class="line">'+check('sub'+i,esc(sub.name),!u.excluded?.includes(sub.name))+select('time'+i,'Durée',times,u.durations?.[sub.name]?u.durations[sub.name]+' min':times[0])+'</div>').join('')+'</details>','autos')
 }
 function personalise(kind,v){
  return save(z=>{
   z.prefs??={}
   const u=z.prefs
   if(kind==='profile'){
    Object.assign(u,{landing:tabs.indexOf(v.landing),accent:colorsJ.indexOf(v.accent),layout:v.layout,weekView:v.weekView||u.weekView||'Agenda'})
    for(const k of ['focus','scores','advice','flex','extra','quick'])u[k]=!!v[k]
    grid=u.weekView==='Grille horaire';expanded=false
   }else{
    if(+v.duration<1)throw Error('Indique une durée positive.')
    z.settings.duration=+v.duration;u.useWeek=!!v.useWeek;u.learn=!!v.learn;u.autoAdd=!!v.autoAdd;u.excluded=[];u.durations={}
    z.subjects.forEach((sub,i)=>{if(!v['sub'+i])u.excluded.push(sub.name);if(parseInt(v['time'+i]))u.durations[sub.name]=parseInt(v['time'+i])})
    syncBank(z,api.bank(),realDay())
   }
  },'Préférences enregistrées')
 }
 const realDay=()=>{const t=new Date();return Math.floor((+t-t.getTimezoneOffset()*60000)/86400000)}
 async function adapt(a,v){
  if(a==='profile')return profile()
  if(a==='autos')return autos()
  if(a==='rest'){
   if(!confirm('Libérer les créneaux du jour ? Les reports fixés manuellement restent en place.'))return
   return save(z=>{z.special=z.special.filter(f=>f.date!==today);z.special.push({date:today,slots:[]});delete z.bonus[today]},'Créneaux libérés')
  }
  if(a==='begin'){
   if(s.timer&&s.timer.id!==v&&!confirm('Changer de révision en cours ?'))return
   tab=0;shell.scrollTop=0;return save(z=>z.timer={id:v,start:Date.now()},'Chronomètre lancé')
  }
  if(a==='stop')return save(z=>delete z.timer,'Chronomètre arrêté')
  if(a==='expand'){expanded=true;render();return}
  if(a==='grid'){grid=!grid;render();return}
  if(a==='pick'){picked=+v;tab=1;offset=Math.floor((picked-n+wd(n))/7);grid=false;render();return}
  if(a==='bySubject'){subject=v;search=filter='';tab=2;render();shell.scrollTop=0;return}
  if(a==='inbox')return pop('Séries à vérifier','<p>Relie une série à un cours existant ou ajoute-la comme nouveau cours.</p>'+pending.map((c,i)=>{
    const matches=s.courses.filter(x=>!x.archived&&c.matiere.toLowerCase().startsWith(x.subjectName.toLowerCase())).sort((a,b)=>Number(!!a.links?.length)-Number(!!b.links?.length))
    return '<label>'+esc(c.matiere+' · '+c.nom)+'<select name="pending'+i+'"><option value="">Plus tard</option><option value="add">Nouveau cours</option><option value="ignore">Ignorer</option>'+matches.map(x=>'<option value="'+x.id+'">'+esc(x.title)+'</option>').join('')+'</select></label>'
   }).join(''),'pending')
 }
 const ranges=slots=>[0,1,2].map(i=>'<div class="row">'+time('a'+i,'Début '+(i+1),slots[i]?.[0])+time('b'+i,'Fin '+(i+1),slots[i]?.[1])+'</div>').join('')
 function getRanges(v){
  let a=[]
  for(let i=0;i<3;i++){
   const x=v['a'+i],y=v['b'+i]
   if(!x&&!y)continue
   if(!x||!y)throw Error('Complète les deux horaires')
   a.push([toMin(x),toMin(y)])
  }
  return a.sort((a,b)=>a[0]-b[0])
 }
 async function controls(a,v,el){
  if(a==='slots')return pop(names[v],check('yes','Commencer de nouveaux cours ce jour-là',s.allowed[v])+ranges(s.slots[v])+'<details><summary>Copier sur d’autres jours</summary>'+names.map((a,i)=>+v===i?'':check('copy'+i,a,false)).join('')+'</details>','slots',v)
  if(a==='export'){
   const link=document.createElement('a')
   link.href=URL.createObjectURL(new Blob([JSON.stringify(s,(key,value)=>key==='feed'?undefined:value)],{type:'application/json'}));link.download='Mes-J-'+today+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);return
  }
  if(a==='import'){q('#json').click();return}
  if(a==='param'){
   if(v.startsWith('fixed|')){const f=s.fixed[+v.split('|')[1]];return appointment((f?.date||f?.since||(f?.weekday?iso(n+(f.weekday-1-wd(n)+7)%7):today))+'|'+(f?.id??''))}
   const [k,i]=v.split('|'),z=s[k][i]||{},sem=select('semester','Semestre',k==='subjects'?['','S3','S4','Tous']:['S3','S4','Tous'],z.semester)
   const title=input('name','Nom',z.name||z.label||'','text','required')
   let body=''
   if(k==='subjects')body=title+select('colorName','Couleur',Object.keys(palette),z.colorName)+sem
   if(k==='fixed')body=title+select('weekday','Jour',names,names[z.weekday-1])+time('start','Début',z.start)+time('end','Fin',z.end)+select('type','Type',['Obligatoire','Flexible'],z.type)+num('order','Ordre de report',z.postponeOrder||1)
   if(k==='special')body=input('date','Jour',z.date||today,'date','required')+'<p>Sans créneau, la journée est libre de révisions.</p>'+ranges(z.slots||[])
   if(k==='exams'||k==='vacations')body=(k==='exams'?sem:title)+input('startDate','Du',z.startDate||today,'date','required')+input('endDate','Au',z.endDate||today,'date','required')
   return pop('Réglages',body+(i>=0?b('delete','Supprimer',v,'warn'):''),'param',v)
  }
  if(a==='delete'){
   const [k,i]=v.split('|')
   if(k==='stages'&&[...s.events,...s.reports].some(x=>x.stageIndex>=+i))throw Error('Cette suppression décalerait un historique existant.')
   if(k==='subjects'&&s.courses.some(c=>c.subjectName===s[k][i].name))throw Error('Matière liée à un cours.')
   if(confirm('Supprimer ce réglage ?'))return save(z=>z[k].splice(+i,1))
   return
  }
  if(['quiz','link','bank','notify','mute'].includes(a))return quiz(a,v)
  return adapt(a,v)
 }
 root.addEventListener('change',async e=>{
  if(e.target.id!=='json'||!e.target.files[0])return
  try{
   const next=restore(JSON.parse(await e.target.files[0].text(),(key,value)=>key==='feed'?undefined:value))
   calculerPlan(next,today,now)
   if(confirm('Restaurer '+next.courses.length+' cours et '+next.events.length+' validations à la place du planning actuel ?'))await save(z=>{for(const k of Object.keys(z))delete z[k];Object.assign(z,next)},'Copie restaurée')
  }catch{toast('Sauvegarde incompatible. Planning conservé.')}
 })
 async function prefs(kind,id,v,f){
  if(kind==='pending')return save(z=>{
   pending.forEach((c,i)=>{
    const id=v['pending'+i]
    if(!id)return
    if(id==='add')addFromBank(z,c,realDay())
    else if(id!=='ignore'){
     const entry=z.courses.find(x=>x.id===+id)
     entry.links=[...new Set([...(entry.links||[]),c.id])];entry.manualLinks=true
    }
    z.processed=[...new Set([...(z.processed||[]),c.id])]
   })
  })
  if(['profile','autos'].includes(kind))return personalise(kind,v)
  if(kind==='links'||kind==='bank')return links(kind,id,f)
  return save(z=>{
   if(kind==='sim'){z.sim=v.date;z.simMin=toMin(v.time||'00:00')}
   if(kind==='slots'){names.forEach((a,i)=>{if(+id===i||v['copy'+i]){z.slots[i]=getRanges(v);z.allowed[i]=!!v.yes}})}
   if(kind==='param'){
    const [k,i]=id.split('|'),arr=z[k],old=arr[i]
    let r
    if(k==='subjects'){
     if(old)for(const c of z.courses)if(c.subjectName===old.name)c.subjectName=v.name
     r={name:v.name,colorName:v.colorName,importance:old?.importance||1,semester:v.semester}
    }
    if(k==='fixed')r={id:old?.id??Date.now(),weekday:names.indexOf(v.weekday)+1,start:toMin(v.start),end:toMin(v.end),label:v.name,type:v.type,postponeOrder:+v.order}
    if(k==='special')r={date:v.date,slots:getRanges(v),maxJ0Minutes:old?.maxJ0Minutes??null}
    if(k==='exams'||k==='vacations')r={startDate:v.startDate,endDate:v.endDate,...(k==='exams'?{semester:v.semester}:{label:v.name})}
    if(arr.some(x=>x!==old&&(r.date&&x.date===r.date||r.name&&x.name===r.name)))throw Error('Cette entrée existe déjà.')
    if(old)arr[i]=r;else arr.push(r)
   }
  })
 }
 function quiz(a,v){
  const x=find(v),bank=api.bank()
  if(a==='quiz'){
   const cs=bank.filter(c=>x.c.links?.includes(c.id))
   if(cs.length){dlg.close();api.launch(cs,x.id);return}
   a='link'
  }
  if(a==='link'||a==='bank'){
   const list=bank.filter(c=>a==='link'||eligible(c)&&!s.courses.some(y=>y.links?.includes(c.id))).map(c=>'<label class="game"><input type="checkbox" name="game" value="'+esc(c.id)+'" '+(x?.c.links?.includes(c.id)?'checked':'')+'> '+esc(c.matiere+' · '+c.nom)+'</label>').join('')
   pop(a==='bank'?'Ajouter depuis la banque':'Associer les séries',input('query','Rechercher un cours','','search')+(list||'<p>Aucun cours dans ce semestre.</p>'),a==='bank'?'bank':'links',v)
  }
  if(a==='notify'){
   if(!('Notification' in window)||!navigator.serviceWorker)throw Error('Notifications non disponibles dans ce navigateur')
   return Notification.requestPermission().then(r=>r==='granted'?save(z=>z.notify=true):toast('Autorisation refusée'))
  }
  if(a==='mute')return save(z=>z.notify=false)
 }
 root.addEventListener('input',e=>{
  if(e.target.name==='query')for(const el of root.querySelectorAll('.game'))el.hidden=!el.textContent.toLowerCase().includes(e.target.value.toLowerCase())
 })
 async function links(kind,id,f){
  const games=new FormData(f).getAll('game')
  const bank=api.bank().filter(c=>games.includes(c.id))
  const cid=find(id)?.courseId
  await save(z=>{
   if(kind==='links'){
    Object.assign(z.courses.find(c=>c.id===cid),{links:games,manualLinks:true,autoLinks:false})
    z.processed=[...new Set([...(z.processed||[]),...games])]
   }
   else{
    for(const c of bank){
     if(z.courses.some(a=>a.links?.includes(c.id)))continue
     addFromBank(z,c,realDay())
     z.processed=[...new Set([...(z.processed||[]),c.id])]
    }
   }
  })
 }
 async function result(id,pct,run){
  await open()
  const x=find(id)
  if(!x||x.projected||x.event||s.scores.some(r=>r.run===run))return
  const mastery=Math.min(10,Math.max(1,Math.round(pct/10)))
  const auto=s.settings.auto&&pct>=s.settings.threshold
  await save(z=>{
   z.scores.push({run,courseId:x.courseId,task:id,pct,mastery,date:today})
   if(auto){event(z,x,today,mastery,null,Date.now());if(z.timer?.id===x.id)delete z.timer}
  },auto?'J validé après le QCM':'Score enregistré',auto)
  if(!auto)done(x,mastery)
 }
 async function notify(){
  if(!s?.notify||s.sim||!('Notification' in window)||Notification.permission!=='granted'||s.lastNotice===today||now<s.settings.start||now>=720)return
  const reg=await navigator.serviceWorker?.getRegistration()
  if(!reg)return
  await reg.showNotification('QCMed · Mes J',{body:d.tasks.length+' révisions · '+p.late.filter(x=>x.late>=3).length+' retards de 3 jours ou plus',tag:'planning-'+today})
  await save(z=>z.lastNotice=today,'Résumé envoyé',false)
 }
 function refresh(){
  if(!shell.open||!s||busy||dlg.open||document.hidden||s.sim)return
  if(setup)return
  checkFeed();const old=today,t=now;calc()
  if(old!==today||tab<2&&t!==now)render()
  notify().catch(error)
 }
 document.addEventListener('visibilitychange',refresh)
 setInterval(refresh,60000)
 setInterval(()=>{if(shell.open)elapsed()},1000)
 return {open,result}
}
