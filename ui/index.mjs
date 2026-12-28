import {eligible,addFromBank,syncBank} from './catalog.mjs'
import {day,iso,wd,calculerPlan,split,duration,dues,key} from '../engine/index.mjs'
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
 const styles=[
  ['today','Une chose à la fois','Une révision en priorité. La suite reste repliée jusqu’à ce que tu la demandes.'],
  ['tick','Ma liste du jour','Toutes les révisions d’aujourd’hui, avec les plus urgentes en premier.'],
  ['week','Ma semaine','L’agenda s’ouvre directement sur le jour en cours. Touche une date pour préparer la suite.']
 ]
 function modes(){
  const u=pref(),current=u.landing===1&&u.weekView!=='Grille horaire'?2:!u.landing?+!u.focus:-1
  return '<h2>Comment veux-tu commencer ?</h2><div class="modes">'+styles.map(([icon,t,h],i)=>'<button data-op="mode" data-v="'+i+'" aria-pressed="'+(current===i)+'"><span>'+ico(icon)+'</span><div><strong>'+t+'</strong><small>'+h+'</small></div>'+(current===i?ico('tick'):'')+'</button>').join('')+'</div><small>Ce choix change seulement l’affichage. Tes dates et ta progression restent intactes.</small>'
 }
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
  '<button class="taskBody" type="button" data-op="info" data-v="'+x.id+'"><span class="row">'+tag(x)+stage(x)+(x.manual?'📌':'')+'<small>'+when+'</small></span><strong>'+title(x)+'</strong><small>'+dur(x.len)+(x.projected?' · Projection':done?' · Validé':(x.late?' · <span class="warn">+'+x.late+' j</span>':'')+(pref().scores?' · '+x.value.toFixed(1)+'/10':''))+(x.out?' · Hors créneau':'')+'</small></button></div>'+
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
 function render(){
  const keep=Array.from(main.querySelectorAll('.custom details'),el=>el.open)
  calc()
  dlg.style.setProperty('--accent',accents[pref().accent]||accents[0])
  main.style.setProperty('--accent',accents[pref().accent]||accents[0])
  main.dataset.layout=pref().layout||'Confort'
  pending=syncBank(structuredClone(s),api.bank(),realDay()).pending
  main.innerHTML='<header><strong>QCMed · Mes J</strong>'+b('exit',ico('back')+' QCM')+'</header>'+(s.sim?'<div class="tip">Simulation · '+today+' '+clock(now)+' · '+b('live','Date réelle')+'</div>':'')+[home,week,courses,stats,settings][tab]()+(tab===2?b('add',ico('plus'),'','add'):'')+'<nav>'+tabs.map((x,i)=>b('tab',ico(['today','week','book','chart','tune'][i])+x,i,i===tab?'primary':'')).join('')+'</nav>'
  if(tab===4)main.querySelectorAll('.custom details').forEach((el,i)=>el.open=!!keep[i])
  elapsed();if(tab!==2)return
  q('.add').id='plus';q('#plus').setAttribute('aria-label','Ajouter des cours')
 }
 async function open(){
  storeJ=store(api.db(),api.scope(),api.read,api.completed)
  s=await storeJ.load(api.seed)
  const diff=syncBank(s,api.bank(),realDay())
  if(!s.rev||diff.changed)s=await storeJ.save(s,s.rev)
  if(firstOpen){tab=s.timer?0:pref().landing||0;grid=pref().weekView==='Grille horaire';firstOpen=false}
  if(diff.added.length)toast(diff.added.length+' nouveaux cours planifiés')
  else if(diff.linked.length)toast(diff.linked.length+' séries reliées aux cours')
  render();if(!shell.open)shell.showModal();notify().catch(error)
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
   case 'mode':{
    expanded=false;grid=false;offset=0;picked=n
    return save(z=>{z.prefs??={};Object.assign(z.prefs,{landing:+v===2?1:0,weekView:'Agenda',focus:+v===0})},'Écran d’ouverture modifié')
   }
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
  if(kind==='pace')return save(z=>z.settings.margin=+v.pace/100,'Rythme enregistré')
  if(kind==='done')return validate(x,v.date,+v.level,+v.minutes)
  if(kind==='later'){
   if(v.type==='Date précise'&&!v.date)throw Error('Choisis une date')
   return save(z=>{if(z.timer?.id===id)delete z.timer;z.reports.push({courseId:x.courseId,partIndex:x.partIndex,stageIndex:x.stageIndex,createdDate:today,targetDate:v.type==='Date précise'?v.date:v.type==='Dans 2 jours'?iso(n+2):null,durationOverride:+v.len||null})},'Report enregistré')
  }
  return edit(kind,id,v,f)
 }
 function courseRow(c={}){
  return '<fieldset>'+input('sub','Matière',c.subjectName,'text','list="subjects"')+input('title','Cours',c.title,'text','required')+input('duration','Durée · 1h30 ou 90',c.durationMinutes?c.durationMinutes+' min':'')+select('imp','Importance',['Matière','★','★★','★★★'],c.importanceOverride?'★'.repeat(c.importanceOverride):'Matière')+'<small class="preview"></small></fieldset>'
 }
 function courseForm(c){
  pop(c?'Modifier le cours':'Ajouter des cours',input('date',c?'Date d’ajout':'Semaine du jeudi',c?.addedDate||iso(n-wd(n)+3),'date','required')+'<datalist id="subjects">'+s.subjects.map(a=>'<option>'+esc(a.name)+'</option>').join('')+'</datalist><div id="rows">'+courseRow(c)+'</div>'+(c?b('archive','Archiver',c.id):b('another','＋ Ligne')),'course',c?.id||'')
  preview()
 }
 const thursday=d=>d-wd(d)+3
 function preview(){
  const f=q('form'),base=day(f.elements.date.value)
  if(!Number.isInteger(base))return
  const days=dues(f.dataset.id?base:thursday(base),[],n,s.stages)
  for(const field of f.querySelectorAll('fieldset')){
   const el=field.querySelector('.preview')
   try{
    const len=duration(field.querySelector('[name=duration]').value,s.settings)
    el.textContent=dur(len)+' · '+split(len,s.settings).length+' partie(s) · '+days.slice(0,3).map((a,i)=>s.stages[i].name+' '+fmt(iso(a))).join(' · ')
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
  return [...weeks].map(([date,list])=>'<h2 id="w'+date+'">Jeudi '+fmt(date)+' · '+list.length+' cours · '+dur(list.reduce((t,c)=>t+c.durationMinutes,0))+'</h2>'+list.map(c=>'<section><div class="line"><strong class="tag" style="background:'+color(c)+'">'+esc(c.subjectName)+' · '+esc(c.title)+'</strong>'+b('edit','Modifier',c.id)+'</div><small>'+dur(c.durationMinutes)+(c.generated?' · Auto':'')+(c.links?.length?' · '+c.links.length+' série(s) liée(s)':' · Sans QCM')+' '+('★'.repeat(c.importanceOverride||s.subjects.find(x=>x.name===c.subjectName)?.importance||1))+'</small>'+split(c.durationMinutes,s.settings).map((_,i)=>{
   const a=p.active.find(x=>x.courseId===c.id&&x.partIndex===i+1)
   return '<div class="line"><div style="flex:1">'+meter(ratio(a?a.stageIndex:s.stages.length,s.stages.length))+'</div>'+(!a?'✓ Terminé':b('info',esc(a.stage.name)+' · '+fmt(iso(a.due))+' '+delay(a),a.id))+'</div>'
  }).join('')+'</section>').join('')).join('')||'<section>Aucun cours pour cette sélection.</section>'
 }
 function courses(){
  return '<div class="line"><h1>Mes cours</h1>'+b('autos','Automatisation','','link')+'</div><div class="tip">'+(pref().autoAdd===false?'Ajout automatique en pause':'Ajout automatique activé')+' · '+s.courses.filter(c=>!c.archived&&c.links?.length).length+' cours reliés</div><div class="row">'+(pending.length?b('inbox',pending.length+' à vérifier'):'')+b('jump','Cette semaine')+b('bank','Banque')+'</div><div class="filters">'+input('search','Rechercher',search,'search')+select('subject','Matière',['Toutes',...s.subjects.map(x=>x.name)],subject||'Toutes')+select('filter','Afficher',['Tous','En retard','Terminés'],filter)+'</div><div id="list">'+courseList()+'</div>'
 }
 root.addEventListener('input',e=>{
  if(e.target.name==='pace')return pacePreview()
  if(q('#rows'))preview()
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
    return {subjectName:get('sub')||'Autre',title:get('title'),durationMinutes:duration(get('duration'),s.settings),importanceOverride:get('imp')==='Matière'?null:get('imp').length,addedDate:id?v.date:iso(thursday(day(v.date)))}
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
  const matrix=list.map(c=>split(c.durationMinutes,s.settings).map((_,i)=>{
   const a=s.stages.map((_,j)=>index.get(c.id+'.'+(i+1)+'.'+j)),active=a.find(x=>!x.event)
   return '<tr><th>'+esc(c.title)+' · '+(i+1)+'</th><td>'+(active?esc(active.stage.name)+' '+delay(active):'Terminé')+'</td><td>'+(a.filter(x=>x.event?.mastery).at(-1)?.event.mastery||'—')+'</td>'+a.map(x=>'<td>'+b('info',x.event?'✓ '+fmt(x.event.doneDate):(x.projected?'◌ ':x.late?'⏰ ':'▶ ')+fmt(iso(x.due)),x.id)+'</td>').join('')+'</tr>'
  }).join('')).join('')
  return '<h1>Stats</h1><h2>Charge sur huit semaines</h2><div class="scroll"><table>'+weeks+'</table></div><h2>Par matière</h2><div class="scroll"><table><tr><th>Matière</th><th>Cours</th><th>Progression</th><th>Maîtrise</th><th>Retards</th><th>J0</th></tr>'+summary+'</table></div><h2>Tous les cours</h2><div class="scroll"><table><thead><tr><th>Cours</th><th>Prochain J</th><th>Maîtrise</th>'+s.stages.map(x=>'<th>'+esc(x.name)+'</th>').join('')+'</tr></thead><tbody>'+matrix+'</tbody></table></div>'
 }
 function week(){
  const base=n-wd(n)+offset*7,ext=extended()
  const dates=Array.from({length:7},(_,i)=>base+i)
  const cur=dates.includes(picked)?picked:Math.max(base,n)
  const selected=ext.days[cur-n]
  return '<div class="line"><h1>Semaine</h1>'+(wide.matches?b('grid',grid?'Agenda':'Grille horaire','','link'):'')+'</div>'+(wide.matches&&grid?oldWeek().replace('<h1>Planning</h1>',''):
  '<div class="weekSplit"><div class="pickDay"><div class="line">'+b('week','‹ 7 j',-1)+b('week','Aujourd’hui',0)+b('week','7 j ›',1)+'</div><div class="days">'+dates.map((dd,i)=>{
    const a=ext.days[dd-n],pct=a?ratio(a.used,a.cap):0
    return '<button data-op="pick" data-v="'+dd+'" '+(dd===cur?'aria-current="date"':'')+'><small>'+names[i].slice(0,3)+'</small><b>'+iso(dd).slice(8)+'</b><span class="hours">'+(a?dur(a.used):'Passé')+'</span>'+meter(pct,a&&a.used>a.cap?'#ea7942':'var(--accent)')+'</button>'
  }).join('')+'</div></div><div><div class="line"><h2>'+dayLabel(iso(cur))+'</h2><small>'+(selected?dur(selected.used)+' / '+dur(selected.cap):'Passé')+'</small></div>'+
  (cur-n>=s.settings.horizon?'<small>Projection hors horizon</small>':'')+(selected?meter(ratio(selected.used,selected.cap)):'')+'<div class="agenda">'+
  (selected?[...selected.tasks.map(x=>[x.start,row(x)]),...selected.breaks.map(([a,b])=>[a,'Pause · '+dur(b-a)]),...selected.fixed.filter(f=>f.state!=='annulee').map(f=>[f.start,esc(f.label)+' · '+dur(f.end-f.start)])].sort((a,b)=>a[0]-b[0]).map(([a,t])=>'<div class="moment"><time>'+clock(a)+'</time><div>'+t+'</div></div>').join('')||'<p>Journée libre</p>':'')+'</div>'+cardsDone(cur)+'</div></div>')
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
 const labels={margin:'Capacité utilisée',j0:'Maximum de J0 (min)',cap:'Plafond quotidien (min)',maxPart:'Durée maximum par partie',min:'Minimum par révision',pauseAfter:'Pause après (min)',pause:'Durée de pause',block:'Bloc maximal',vacation:'Capacité en vacances',urgent:'Seuil urgent',soon:'Seuil à faire bientôt',start:'Début de grille',tolerance:'Tolérance J0 (j)',duration:'Durée par défaut',horizon:'Horizon (j)',retention:'Rétention visée',age:'Points d’ancienneté',tau:'Ancienneté (jours)',exam:'Bonus examen',importance:'Bonus importance',mastery:'Bonus maîtrise',reserve:'Réserve urgent / bientôt',fallback:'Départ sans créneau',normal:'Seuil confortable',busy:'Seuil soutenu',critical:'Seuil critique',threshold:'Validation automatique dès (%)'}
 const stageLabels={name:'Nom',gapFromPrev:'Écart (j)',minSpacing:'Minimum (j)',reductionPct:'Réduction (%)',baseScore:'Score initial',retardWeight:'Poids du retard'}
 const num=(k,t,v)=>input(k,t,v,'number','required min="0" step="any"')
 const check=(k,t,v)=>'<label><input type="checkbox" name="'+k+'" '+(v?'checked':'')+'> '+t+'</label>'
 const time=(k,t,v)=>input(k,t,v==null?'':clock(v),'time')
 const toMin=v=>+v.slice(0,2)*60+ +v.slice(3)
 const periods=['special','vacations','exams','fixed','subjects','stages']
 function settings(){
  const titles=['Exceptions à mes horaires','Vacances','Examens','Activités régulières','Matières et couleurs','Espacement des révisions']
  return '<h1>Mon planning</h1><div class="custom"><div>'+modes()+'<h2>Personnaliser</h2>'+setting('pace','clock','Mon rythme',Math.round(s.settings.margin*100)+' % du temps disponible · Voir l’effet sur ma semaine')+setting('profile','tune','Affichage et raccourcis','Couleur, taille du texte et actions rapides')+setting('autos','book','Nouveaux cours','Choisis les matières à ajouter et leur durée')+'</div><div><h2>Quand peux-tu réviser ?</h2><section><div class="line"><strong>Ma semaine habituelle</strong>'+b('param','Jour spécial','special|-1','link')+'</div><p class="quiet">Touche un jour pour régler tes horaires ou les copier sur plusieurs jours.</p><div class="schedule">'+names.map((a,i)=>b('slots','<b>'+a.slice(0,3)+'</b><small>'+dur(s.slots[i].reduce((t,[l,r])=>t+r-l,0))+'</small>',i)).join('')+'</div>'+b('rest','Libérer aujourd’hui')+' '+b('bonus','Ajouter du temps')+'</section><h2>Adapter mon programme</h2>'+
  periods.map((k,i)=>'<details><summary>'+titles[i]+' · '+s[k].length+'</summary><small>'+['Change les horaires pour une date seulement.','Allège ton programme sur une période.','Donne la priorité aux matières à préparer.','Réserve du temps pour les cours, les repas ou le sport.','Choisis une couleur et une importance pour chaque matière.','J0 correspond à la découverte du cours. J2 indique une révision deux jours après le début du cycle.'][i]+'</small>'+s[k].map((x,j)=>'<p>'+b('param',esc(x.name||x.date||x.label||x.semester||'Période')+' '+(x.weekday?names[x.weekday-1]+' '+clock(x.start):x.startDate?fmt(x.startDate)+' – '+fmt(x.endDate):''),k+'|'+j)+'</p>').join('')+b('param','＋ Ajouter',k+'|-1')+'</details>').join('')+
  '<details><summary>Options avancées et sauvegarde</summary><div class="row">'+b('general','Règles de calcul')+(wide.matches?b('simulation','Simulation'):'')+b(s.notify?'mute':'notify',s.notify?'Désactiver les rappels':'Résumé du matin · planning ouvert')+'</div><section><strong>Sauvegarde locale</strong><p>Les modifications restent sur cet appareil.</p>'+b('export','Exporter')+' '+b('import','Restaurer')+'<input type="file" id="json" accept=".json" hidden></section></details></div></div>'
 }
 const colorsJ=['Sapin','Océan','Myrtille','Framboise','Terre cuite']
 const accents=['#10695e','#245bb2','#6944ac','#a12c65','#a24328']
 const times=['Automatique','30 min','45 min','60 min','90 min','120 min']
 function profile(){
  const u=pref()
  pop('Mon espace',select('landing','Écran à l’ouverture',tabs.slice(0,4),tabs[u.landing||0])+'<fieldset class="swatches"><legend>Couleur principale</legend>'+colorsJ.map((c,i)=>'<label style="--sw:'+accents[i]+'"><input type="radio" name="accent" value="'+c+'" '+(i===(u.accent||0)?'checked':'')+'><span>'+c+'</span></label>').join('')+'</fieldset>'+select('layout','Affichage',['Confort','Compact','Grand texte'],u.layout)+(wide.matches?select('weekView','Vue de la semaine',['Agenda','Grille horaire'],u.weekView):'')+check('focus','Afficher une seule priorité à la fois',u.focus)+'<details><summary>Contenu de ma journée</summary>'+check('scores','Voir la priorité sur 10',u.scores)+check('advice','Conseil du jour',u.advice!==false)+check('extra','Propositions pour prendre de l’avance',u.extra!==false)+check('flex','Activités flexibles sur l’accueil',u.flex!==false)+'</details>'+check('quick','Valider en un geste avec la coche',u.quick)+'<small>La coche rapide ne donne aucune note de maîtrise. Tu peux annuler pendant 10 secondes.</small>','profile')
 }
 function autos(){
  const u=pref()
  pop('Cours automatiques',check('autoAdd','Planifier les nouvelles séries de cours',u.autoAdd!==false)+check('useWeek','Utiliser la semaine du cours, même si elle est passée',u.useWeek)+check('learn','Estimer la durée par matière',u.learn!==false)+'<p class="quiet">Par défaut, un nouveau cours commence le jeudi de sa semaine d’arrivée. Après trois cours saisis dans la même matière, QCMed peut estimer la durée des suivants. Les annales et les cours hors examen sont exclus.</p>'+num('duration','Durée par défaut en minutes',s.settings.duration)+'<details><summary>Choisir les matières et les durées</summary>'+s.subjects.map((sub,i)=>'<div class="line">'+check('sub'+i,esc(sub.name),!u.excluded?.includes(sub.name))+select('time'+i,'Durée',times,u.durations?.[sub.name]?u.durations[sub.name]+' min':times[0])+'</div>').join('')+'</details>','autos')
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
  if(a==='general')return pop('Paramètres',Object.entries(labels).map(([k,t])=>{
   const val=s.settings[k]
   return Array.isArray(val)?val.map((x,i)=>num(k+i,t+' · '+(i+1),x)).join(''):['start','fallback'].includes(k)?time(k,t,val):num(k,t+(['margin','vacation','retention','normal','busy','critical'].includes(k)?' (fraction de 1)':''),val)
  }).join('')+check('auto','Validation automatique après QCM',s.settings.auto)+check('catchup','Proposer un rattrapage si maîtrise ≤ 3',s.settings.catchup),'general')
  if(a==='simulation')return pop('Simulation',input('date','Jour',today,'date','required')+time('time','Heure',now)+'<p>Les validations restent enregistrées.</p>','sim')
  if(a==='slots')return pop(names[v],check('yes','Commencer de nouveaux cours ce jour-là',s.allowed[v])+ranges(s.slots[v])+'<details><summary>Copier sur d’autres jours</summary>'+names.map((a,i)=>+v===i?'':check('copy'+i,a,false)).join('')+'</details>','slots',v)
  if(a==='export'){
   const link=document.createElement('a')
   link.href=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'}));link.download='Mes-J-'+today+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);return
  }
  if(a==='import'){q('#json').click();return}
  if(a==='param'){
   const [k,i]=v.split('|'),z=s[k][i]||{},sem=select('semester','Semestre',k==='subjects'?['','S3','S4','Tous']:['S3','S4','Tous'],z.semester)
   const title=input('name','Nom',z.name||z.label||'','text','required')
   let body=''
   if(k==='stages')body=Object.entries(stageLabels).map(([f,t])=>f==='name'?title:num(f,t,z[f]??0)).join('')+check('qcm','Proposer un QCM',z.qcm??true)
   if(k==='subjects')body=title+select('colorName','Couleur',Object.keys(palette),z.colorName)+select('importance','Importance',['1','2','3'],String(z.importance))+sem
   if(k==='fixed')body=title+select('weekday','Jour',names,names[z.weekday-1])+time('start','Début',z.start)+time('end','Fin',z.end)+select('type','Type',['Obligatoire','Flexible'],z.type)+num('order','Ordre de report',z.postponeOrder||1)
   if(k==='special')body=input('date','Jour',z.date||today,'date','required')+input('max','Maximum de J0 (min)',z.maxJ0Minutes,'number','min="0"')+'<p>Sans créneau, la journée est libre de révisions.</p>'+ranges(z.slots||[])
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
   const next=restore(JSON.parse(await e.target.files[0].text()))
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
   if(kind==='general'){
    for(const k in labels){
     const x=z.settings[k]
     z.settings[k]=Array.isArray(x)?x.map((_,i)=>+v[k+i]):['start','fallback'].includes(k)?toMin(v[k]):+v[k]
    }
    z.settings.auto=!!v.auto;z.settings.catchup=!!v.catchup
   }
   if(kind==='param'){
    const [k,i]=id.split('|'),arr=z[k],old=arr[i]
    let r
    if(k==='stages'){
     r={index:old?.index??arr.length,qcm:!!v.qcm}
     for(const a in stageLabels)r[a]=a==='name'?v.name:+v[a]
    }
    if(k==='subjects'){
     if(old)for(const c of z.courses)if(c.subjectName===old.name)c.subjectName=v.name
     r={name:v.name,colorName:v.colorName,importance:+v.importance,semester:v.semester}
    }
    if(k==='fixed')r={id:old?.id??Date.now(),weekday:names.indexOf(v.weekday)+1,start:toMin(v.start),end:toMin(v.end),label:v.name,type:v.type,postponeOrder:+v.order}
    if(k==='special')r={date:v.date,slots:getRanges(v),maxJ0Minutes:v.max===''?null:+v.max}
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
  const old=today,t=now;calc()
  if(old!==today||tab<2&&t!==now)render()
  notify().catch(error)
 }
 document.addEventListener('visibilitychange',refresh)
 setInterval(refresh,60000)
 setInterval(()=>{if(shell.open)elapsed()},1000)
 return {open,result}
}
