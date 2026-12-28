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
  return '<section class="focusCard" data-sort="'+(x.at===0?today:'future')+'" data-key="'+x.id+'" style="--tone:'+color(x.c)+'" data-task="'+x.id+'"><div class="line">'+(x.at===0?handle(x.c.title):'')+'<span class="eyebrow">'+(running?'EN COURS':x.at?'EN AVANCE · '+short(p.days[x.at].date):'À FAIRE EN PREMIER')+'</span>'+stage(x)+'</div><button class="headline" data-op="info" data-v="'+x.id+'">'+title(x)+'</button><div class="row">'+tag(x)+'<small>'+dur(x.len)+(x.late?' · +'+x.late+' j':'')+(x.out?' · Hors créneau':'')+'</small></div><div class="row bigActions">'+
   (running?b('done',ico('tick')+' Terminer',x.id,'primary')+b('stop','Arrêter',x.id):b('begin',ico('play')+' Commencer',x.id,'primary')+b('done','Déjà fait',x.id))+'</div><div class="line">'+(running?'<span id="elapsed"></span>':b('later',ico('clock')+' Reporter',x.id,'link'))+(x.stage.qcm?b('quiz',x.c.links?.length?'Lancer les QCM ›':'Associer les QCM',x.id,'link'):'')+'</div></section>'
 }
 function elapsed(){const el=q('#elapsed');if(el&&s.timer){let t=Math.max(0,Math.floor((Date.now()-s.timer.start)/1000));el.textContent=Math.floor(t/60)+' min '+String(t%60).padStart(2,'0')+' s'}}
 function home(){
  if(!s.courses.some(c=>!c.archived))return '<div class="welcome"><h1>Ton planning est prêt</h1><p>Choisis un cours pour planifier tes premières révisions.</p>'+b('bank','Choisir mes cours')+'</div>'+setting('tab','week','Ouvrir mon agenda','Ajouter une indisponibilité').replace('data-v=""','data-v="1"')+setting('calendar','today','Connecter mon agenda','Importer les rendez-vous existants')+b('add','Ajouter un cours à la main')
  const flex=d.fixed.filter(x=>x.type==='Flexible').sort((a,b)=>a.postponeOrder-b.postponeOrder)
  const open=flex.filter(x=>x.state==='prevue'),load=p.demand/d.available,wait=p.j0.filter(x=>x.at!==0&&x.due<=n)
  const sorted=d.tasks.slice()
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
  (extras.length?'<div class="line"><h2>Ensuite · '+extras.length+'</h2>'+b('tab','Semaine ›',1,'link')+'</div>'+(pref().focus&&!expanded?b('expand','Afficher la suite'):extras.map(x=>taskLine(x,today)).join('')):'')+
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
 const topics=['Mon rythme','Habitudes et agendas','Mes indisponibilités','Mes rappels','Mes séances','Mon ordre de travail','Affichage','Ma semaine']
 const timelines=[[0,1,3,7,14,30],[0,2,7,15,30,45,60,75,90],[0,1,3,5,7,10,14]]
 const dayNames=['Lun','Mar','Mer','Jeu','Ven','Sam','Dim']
 const draftKey=()=> 'qcmed.j.guide3.'+api.scope()
 function remember(){
  try{if(setup?.step)sessionStorage.setItem(draftKey(),JSON.stringify({...setup,feeds:undefined,rev:s.rev}));else sessionStorage.removeItem(draftKey())}catch{}
 }
 function resumeGuide(){
  try{const g=JSON.parse(sessionStorage.getItem(draftKey()));if(g?.rev===s.rev&&g.step>=1&&g.step<=8)return {...g,feeds:g.blank?{}:structuredClone(feedsOf(s))}}catch{}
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

  const schedule=u.routine||{}
  Object.assign(setup,{wake:480,bed:1380,grace:30,flexible:false,cap:blank?240:z.settings.cap,rest:Array(7).fill(false),meals:false,food:[{on:true,a:480,b:510},{on:true,a:750,b:810},{on:true,a:1170,b:1230}],...structuredClone(schedule),
   events:structuredClone(z.fixed.filter(f=>!f.meal)),weekday:0,priority:(u.priority||[]).map(t=>+t.slice(1)),useOrder:!!u.priority?.length,feeds:structuredClone(feedsOf(z)),linkCal:!!Object.keys(feedsOf(z)).length,hidden:[...(u.hidden||['pause','meal'])],hasExam:false,
   restrict:!blank&&z.allowed.includes(false),capNew:!!u.capNew,reduce:!existing||z.stages.some(a=>a.reductionPct),quizzes:!existing||z.stages.some(a=>a.qcm),autoQuiz:z.settings.auto,pauses:!blank&&!!z.settings.pause,pause:z.settings.pause||10})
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
  const g=structuredClone(setup),z=g.blank?emptyPlan():structuredClone(s),old=known(z)
  g.slots=names.map((_,i)=>sleepRanges(g,i))
  g.allowed=names.map((_,i)=>!g.rest[i]&&(!g.restrict||g.allowed[i]))
  if(!g.pauses)g.pause=0
  if(!g.reduce)g.minutes.fill(g.minutes[0])
  if(!g.quizzes)g.quiz.fill(false)
  if(!g.capNew)g.limit=g.cap
  g.after=g.quizzes&&g.autoQuiz?'auto':'ask'
  g.keep=false
  if(!g.hasExam)g.exam=''
  z.fixed=[];delete z.feed;z.feeds=g.linkCal?g.feeds:{}
  const {wake,bed,grace,flexible,cap,rest,meals,food}=g
  if(meals)for(const [i,t] of food.entries())if(t.on)for(let w=1;w<=7;w++)z.fixed.push({id:-100-i*10-w,weekday:w,label:mealNames[i],meal:true,start:t.a,end:t.b,type:'Obligatoire'})
  z.settings.cap=g.cap;z.settings.start=Math.floor(g.wake/60)*60
  z.prefs={...z.prefs,routine:{wake,bed,grace,flexible,cap,rest,meals,food},hidden:g.hidden,priority:g.useOrder?ranked(g).map(d=>'J'+d):[],capNew:g.capNew}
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

  if(!z.courses.length){
   const perDay=Math.max(1,Math.floor(Math.min(g.limit,g.cap)/g.minutes[0])),seen=new Map()
   let date=n,count=0
   for(const a of api.bank().filter(eligible)){
    const k=a.matiere+'|'+a.nom.trim().toLowerCase()
    if(seen.has(k)){seen.get(k).links.push(a.id);continue}
    if(count&&count%perDay===0)date++
    for(let i=0;i<7&&!g.allowed[wd(date)];i++)date++
    addFromBank(z,a,date);const c=z.courses.at(-1);c.addedDate=iso(date);c.durationMinutes=g.minutes[0];seen.set(k,c);count++
   }
   z.processed=api.bank().map(a=>a.id)
   z.subjects.forEach((sub,i)=>sub.colorName=['Menthe','Violet','Bleu','Or','Rose','Turquoise'][i%6])
  }else syncBank(z,api.bank(),realDay())
  return z
 }
 const ask=(k,title,hint,body)=>'<section class="opt"><div class="line"><strong>'+title+'</strong><div class="row">'+[true,false].map(t=>gBtn(t?'Oui':'Non',k+'|'+Number(t),setup[k]===t,'optJ')).join('')+'</div></div><small>'+hint+'</small>'+(setup[k]?'<div class="reveal">'+body+'</div>':'')+'</section>'
 const mealNames=['Petit-déjeuner','Déjeuner','Dîner']
 function sleepRanges(g,i){
  if(g.rest[i])return []
  const a=g.wake,c=g.bed+(g.bed<=a?1440:0)+(g.flexible?g.grace:0)
  return [...(c>1440?[[0,c-1440]]:[]),[a,Math.min(c,1440)]]
 }
 function ranked(g){
  return [...new Set([...g.priority.filter(d=>g.days.includes(d)),...g.days])]
 }
 function wizardStart(g,k,intro,tip){
  if(k===1)return intro('À quelle heure commence ta journée ?','Indique ton rythme habituel, même approximatif. On retire ensuite tes repas et tes indisponibilités. Les heures libres ne seront pas toutes remplies.')+
    '<section><div class="row">'+time('wake','Lever',g.wake)+time('bed','Coucher',g.bed)+'</div></section>'+
    ask('flexible','Peux-tu dépasser l’heure du coucher ?','Sans dépassement, les séances finissent au plus tard à ton coucher. Le lever reste fixe.',mins('grace','Dépassement maximum',[15,30,45,60].includes(g.grace)?g.grace:30,[15,30,45,60]))+
    '<section>'+mins('cap','Combien de temps veux-tu réviser au maximum par jour ?',g.cap,[60,90,120,180,240,300,360,420,480,540,600])+'<small>Tu peux avoir 8 heures libres et ne vouloir travailler que 3 heures. Ce plafond ne compte pas les repas ni les pauses.</small></section>'+
    (!g.blank?tip('Valider ce guide remplacera tes anciennes plages de travail par ce nouveau rythme. Les activités que tu gardes resteront réservées.'):'')
  if(k===2)return intro('Que faut-il réserver dans la semaine ?','Choisis les habitudes à répéter. Tu pourras ensuite ajouter les particularités de chaque jour.')+
   ask('meals','Réserver du temps pour les repas ?','Les repas sélectionnés bloquent le même horaire chaque jour.',mealNames.map((t,i)=>'<div>'+check('meal'+i,t,g.food[i].on)+(g.food[i].on?'<div class="row">'+time('foodA'+i,'Début',g.food[i].a)+time('foodB'+i,'Fin',g.food[i].b)+'</div>':'')+'</div>').join(''))+
   ask('linkCal','Utiliser un agenda externe ?','Garde tes événements personnels et tes cours de fac séparés. Tu décideras quoi afficher.',calendarButtons(g))+
   ask('hasExam','Ajouter une date de partiel ?','Le jour de l’épreuve, pas de nouveau J0. Pour libérer toute la journée, ajoute aussi une indisponibilité.',input('exam','Date du partiel',g.exam,'date','min="'+today+'"'))
  const i=g.weekday,date=iso(n+(i-wd(n)+7)%7),list=g.events.filter(f=>f.weekday===i+1||f.date&&wd(day(f.date))===i)
  return intro('Et le '+names[i].toLowerCase()+' ?','Indique seulement les moments où tu ne peux pas réviser. Sans contrainte, passe au jour suivant.')+
   '<div class="gDays">'+dayNames.map((a,j)=>gBtn(a,j,j===i,'weekdayJ')).join('')+'</div>'+
   '<section><div class="line"><h2>'+names[i]+'</h2>'+gBtn(g.rest[i]?'Repos ✓':'Journée de repos',i,g.rest[i],'restJ')+'</div>'+
   (g.rest[i]?'<p>Aucune révision ne sera prévue ce jour.</p>':'<p>Du lever au coucher · '+clock(g.wake)+' – '+clock(g.bed)+'</p>')+
   list.map(f=>'<div class="line eventLine"><div><strong>'+esc(f.label)+'</strong><small>'+clock(f.start)+' – '+clock(f.end)+' · '+(f.date?fmt(f.date):'Chaque semaine')+' · '+(f.type==='Flexible'?'Indicatif':'Obligatoire')+'</small></div>'+b('appointment','Modifier',(f.date||f.since||date)+'|'+f.id,'link')+'</div>').join('')+
   b('appointment','＋ Indisponibilité',date+'|')+(i>0?b('copyPrev','Reprendre les activités du '+names[i-1].toLowerCase(),i,'link'):'')+'</section>'+
   tip('Exemple · « TD de bio » obligatoire bloque son créneau. « Sport » indicatif le réserve aussi, avec la possibilité de le libérer dans ton agenda.')
 }
 function wizardEnd(g,k,intro,tip){
  if(k===5)return intro('Combien de temps par séance ?','Choisis une durée pour un cours habituel. QCMed adapte les séances aux cours plus longs ou plus courts.')+
   mins('len0','Temps pour découvrir un cours à J0',g.minutes[0],[20,30,45,60,75,90,120])+
   ask('reduce','Raccourcir les rappels ?','Si tu dis non, chaque J garde la durée de J0.',g.days.slice(1).map((d,i)=>mins('len'+(i+1),'J'+d,g.minutes[i+1],[10,15,20,25,30,35,45,60,75,90,120].filter(x=>x<=g.minutes[0]))).join(''))+
   ask('pauses','Prévoir des pauses automatiques ?','Les pauses se placent entre deux séances dans un même créneau.','<div class="row">'+mins('block','Après environ',g.block,[30,45,60,90,120])+mins('pause','Durée',g.pause,[5,10,15,20,30])+'</div>')+
   ask('quizzes','Proposer des QCM dans le planning ?','Tu pourras les lancer depuis le menu de la séance.',g.days.map((d,i)=>check('quiz'+i,'À J'+d,g.quiz[i])).join('')+
   ask('autoQuiz','Valider après un bon résultat ?','Sinon, tu confirmes toi-même après chaque série.',gOpt('threshold','Résultat minimum',[60,70,75,80,85,90,95,100].map(v=>[v,v+' %']),g.threshold)))
  if(k===6)return intro('Par quoi veux-tu commencer ?','Cet ordre sert quand plusieurs révisions sont prévues le même jour. Les dates de rappel restent les mêmes.')+
   ask('useOrder','Choisir l’ordre de mes J ?','Sinon, les révisions les plus urgentes passent en premier.',
   '<div class="row">'+b('orderPreset','J0 en premier','first')+b('orderPreset','Rappels en premier','last')+'</div><p>Glisse avec la poignée ou utilise les flèches.</p><div class="rankList">'+ranked(g).map((d,i)=>'<div class="rankRow" data-sort="rank" data-key="'+d+'">'+handle('J'+d)+'<strong>J'+d+'</strong><small>'+(i?'':'En premier')+'</small>'+b('moveJ','↑',i+'|-1','link')+b('moveJ','↓',i+'|1','link')+'</div>').join('')+'</div>')+
   ask('restrict','Limiter les jours de découverte ?','Sinon, les nouveaux cours peuvent commencer tous les jours actifs.','<div class="row">'+dayNames.map((t,i)=>g.rest[i]?'':gBtn(t,i,g.allowed[i],'allowJ')).join('')+'</div>')+
   ask('capNew','Limiter le temps réservé aux J0 ?','Exemple · 1 h de découverte sur 3 h de travail laisse 2 h pour les rappels.',mins('limit','Maximum de J0 par jour',g.limit,[30,45,60,90,120,180,240,360,480]))
  return intro('Que veux-tu voir dans ton agenda ?','Les cours du semestre sont ajoutés automatiquement depuis QCMed, hors annales. Tes cours existants et leurs validations sont conservés si tu adaptes ton planning.')+
   tip('Même masqué, un événement continue à réserver son créneau. Touche son nom dans la semaine pour le revoir.')+
   Object.entries(layerNames).map(([id,t])=>check('layer_'+id,'Afficher '+t.toLowerCase(),!g.hidden.includes(id))).join('')+
   ask('quick','Valider avec une seule coche ?','Sinon, tu peux préciser la durée et ton aisance avant de valider.','<small>La validation rapide reste annulable pendant 10 secondes.</small>')
 }
 function wizardClick(a,v){
  const g=setup
  if(a==='optJ'){const [k,t]=v.split('|');g[k]=!!+t;if(['quizzes','reduce'].includes(k))g.keep=false}
  if(a==='weekdayJ')g.weekday=+v
  if(a==='restJ')g.rest[v]=!g.rest[v]
  if(a==='copyPrev'){
   for(const f of g.events.filter(f=>f.weekday===+v))if(!g.events.some(y=>y.weekday===+v+1&&y.label===f.label&&y.start===f.start&&y.end===f.end))g.events.push({...f,weekday:+v+1,since:today,id:Date.now()+g.events.length})
  }
  if(a==='orderPreset')g.priority=v==='first'?g.days.slice():[...g.days.slice(1),0]
  if(a==='moveJ'){const [i,j]=v.split('|').map(Number);g.priority=move(ranked(g),i,i+j)}
  showStep(false)
 }
 function guideView(){
  const g=setup,k=g.step
  const head='<header><strong>QCMed · Mes J</strong>'+b('exit','Retour aux QCM')+'</header><div class="guide journey">'
  if(!k)return head+'<div class="welcome">'+ico('week')+'<h1>Construisons ta méthode des J</h1><p>Prévois 5 à 10 minutes. On va choisir quand revoir tes cours, trouver de vrais créneaux et préparer ta première semaine.</p></div><p>Tu pourras revenir sur chaque choix avant de valider. Si tu hésites, pars des exemples proposés.</p>'+
   (s.courses.length?setting('guide','tune','Adapter mon planning','Je garde mes cours, mes validations et mes rendez-vous.'):'')+
   (!s.previous?setting('newPlan','plus','Créer mon planning',s.courses.length?'Je pars de zéro. Mon ancien planning reste accessible.':'Mes cours arrivent automatiquement.'):'')+
   (s.courses.length?b('gChoice','Garder mon planning tel quel','keep','link'):'')+'</div>'
  let body='<div class="line"><strong>'+topics[k-1]+'</strong><small>Étape '+k+' sur 8</small></div>'+meter(100*k/8)
  const intro=(t,h)=>'<h1 tabindex="-1">'+t+'</h1><p>'+h+'</p>'
  const tip=t=>'<div class="tip">'+t+'</div>'
  const edit=(i,t)=>b('gBack','<span><strong>'+topics[i-1]+'</strong><small>'+t+'</small></span><span>Modifier</span>',i,'summaryChoice')
  if(k<=3)body+=wizardStart(g,k,intro,tip)
  if(k===4){
   body+=intro('Quand veux-tu revoir un cours ?','J0 est le jour où tu apprends le cours pour la première fois. J3 signifie trois jours après J0. Tu comptes toujours depuis J0, même si tu as révisé à J1.')+
   '<h2>Choisis un point de départ</h2>'+timelines.map((a,i)=>gBtn('<strong>'+['Sur un mois','Sur le semestre','Sur deux semaines'][i]+'</strong><small>'+cycleText({days:a})+'</small>',i,a.join()===g.days.join(),'presetJ')).join('')+
   '<h2>Adapte tes rappels</h2><p>Retire un J en le touchant ou ajoute le jour de ton choix. J0 reste le point de départ.</p><div class="row"><strong>J0</strong>'+g.days.slice(1).map(d=>b('dropJ','J'+d+' ×',d)).join('')+'</div><div class="row">'+input('moreJ','Nombre de jours après J0','','number','min="1" max="365" placeholder="Ex. 21"')+b('addJ','Ajouter')+'</div>'+
   tip('Si tu commences le '+fmt(today)+', tu vises '+g.days.slice(1,4).map(x=>'le '+fmt(iso(n+x))+' (J'+x+')').join(', ')+'. Les dates pourront bouger selon tes disponibilités.')
   body+='<h2>Et si tu prends du retard ?</h2>'+gOpt('delay','Après une révision faite en retard',[['target','Garder mes dates cibles'],['shift','Décaler les rappels suivants']],g.delay)+tip('Exemple avec J1 et J7. Si tu fais J1 à J3, '+(g.delay==='shift'?'la prochaine révision vise J9 pour garder six jours entre les deux.':'QCMed vise J7 et peut passer à J8 pour garder cinq jours entre ces deux séances.')+' Si J0 change, toute la série repart du vrai jour de départ.')
   if(!g.blank&&s.events.length)body+='<p>Les cours déjà commencés conservent leurs étapes et leurs validations. Le nouveau calendrier des J concerne les cours à commencer. La règle de retard s’applique à tous les cours.</p>'
  }
  if(k>=5&&k<=7)body+=wizardEnd(g,k,intro,tip)
  if(k===8){
   const z=buildPlan(),plan=calculerPlan(z,today,now),week=plan.days.slice(0,7)
   body+=intro('Voici tes sept prochains jours','Vérifie les horaires avant de valider. Les rappels à venir sont des prévisions. Après chaque séance, QCMed ajuste les dates selon ce que tu as réellement fait.')+
    '<div class="welcome"><strong>'+dur(week.reduce((a,x)=>a+x.used,0))+' prévues · '+week.reduce((a,x)=>a+x.tasks.length,0)+' séances</strong><p>'+cycleText(g)+'</p></div>'+
    week.map(x=>'<details '+(x===week.find(y=>y.tasks.length)?'open':'')+'><summary>'+dayLabel(x.date)+' · '+(x.tasks.length?dur(x.used):'Aucune révision')+'</summary>'+[...x.tasks.map(t=>[t.start,'<p>'+clock(t.start)+' – '+clock(t.start+t.len)+' · <b>'+esc(t.stage.name)+'</b> · '+esc(t.c.title)+' · '+dur(t.len)+'</p>']),...x.busy.map(f=>[f.start,'<small>'+clock(f.start)+' – '+clock(f.end)+' · '+esc(f.label)+'</small>']),...x.breaks.map(([a,c])=>[a,'<small>'+clock(a)+' – '+clock(c)+' · Pause</small>'])].sort((a,b)=>a[0]-b[0]).map(y=>y[1]).join('')+'</details>').join('')+
    (plan.missing.length?'<p class="warn">'+plan.missing.length+' séances sans place sur '+z.settings.horizon+' jours. Essaie d’élargir tes horaires ou de libérer un jour pour les J0.</p>':'')+
    (g.exam?'<p>Partiel le '+fmt(g.exam)+'. Les rappels après cette date restent prévus.</p>':'')+
    edit(1,clock(g.wake)+' – '+clock(g.bed)+(g.flexible?' · +'+g.grace+' min possibles':' · strict'))+edit(2,(g.meals?'Repas · ':'')+Object.keys(z.feeds).length+' agenda(s)')+edit(3,g.events.length+' activités')+edit(4,cycleText(g))+edit(5,'J0 de '+dur(g.minutes[0]))+edit(6,g.useOrder?ranked(g).map(j=>'J'+j).join(' → '):'Urgences en premier')+edit(7,z.courses.filter(c=>!c.archived).length+' cours actifs')+
    '<small>Le planning est enregistré sur cet appareil. Tes réponses restent modifiables depuis les réglages.</small>'
  }
  return head+body+'<p class="warn" role="alert" id="guideError"></p>'+b(k===8?'gApply':'gNext',k===8?'Valider mon planning':g.revisit?'Revoir mon aperçu':k===7?'Voir ma première semaine':k===3&&g.weekday<6?'Passer à '+names[g.weekday+1].toLowerCase():'Continuer','','primary go')+'<div class="line">'+b('gBack','‹ Retour',k-1,'link')+(s.prefs?.guided?b('gCancel','Annuler','','link'):'')+'</div></div>'
 }
 function validStep(){
  const g=setup

  if(g.step===1){
   if(!Number.isFinite(g.wake)||!Number.isFinite(g.bed)||g.bed===g.wake||((g.bed-g.wake+1440)%1440)+(g.flexible?g.grace:0)>=1440)return 'Vérifie le lever et le coucher.'
  }
  if(g.step===2&&g.meals&&g.food.some(t=>t.on&&!(t.a>=0&&t.b>t.a)))return 'Vérifie les heures de début et de fin des repas.'
  if(g.step===3&&g.rest.every(Boolean))return 'Garde au moins un jour actif.'
  if(g.step===6){
   if(g.restrict&&!g.allowed.some((yes,i)=>yes&&!g.rest[i]))return 'Choisis au moins un jour de découverte.'
   if(g.capNew&&g.limit<g.minutes[0])return 'Prévois assez de temps pour un J0 de '+dur(g.minutes[0])+'.'
   if(g.cap<g.minutes[0])return 'Réduis le temps de J0 ou augmente ton plafond quotidien à la première étape.'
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
  if(a==='allowJ')g.allowed[v]=!g.allowed[v]
  if(a==='deleteJ')g.events.splice(+v,1)

  if(a==='gBack'&&g.step===3&&g.weekday>0&&!g.revisit&&+v===2){g.weekday--;return showStep()}
  if(a==='gNext'&&g.step===3&&g.weekday<6&&!g.revisit){g.weekday++;return showStep()}
  if(a==='gBack'){
   if(!+v&&pref().guided){setup=null;remember();return render()}
   g.revisit=g.step===8;g.step=+v
  }
  if(a==='gNext'){
   const err=validStep();if(err)return warn(err)
   if(g.revisit){
    const e=validStepFor(g,6)
    if(e){g.step=6;showStep();return warn(e)}
   }
   g.step=g.revisit?8:g.step+1;g.revisit=false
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

  if(['wake','bed'].includes(k))g[k]=v?toMin(v):NaN
  if(k==='exam')g.exam=v
  if(/^food[AB]/.test(k))g.food[+k.at(-1)][k[4].toLowerCase()]=v?toMin(v):-1
  if(k.startsWith('layer_')){const id=k.slice(6);g.hidden=g.hidden.filter(a=>a!==id);if(!t.checked)g.hidden.push(id)}
  if(k.startsWith('meal')){g.food[+k.slice(4)].on=t.checked;showStep(false)}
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
  if(['block','pause','limit','threshold','cap','grace'].includes(k))g[k]=+v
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
  const [date,id]=v.split('|'),f=(setup?setup.events:s.fixed).find(x=>String(x.id)===id)
  const start=f?.start??(date===today?Math.min(1350,Math.ceil(now/15)*15):540)
  pop(f?'Modifier l’activité':'Nouvelle indisponibilité',input('label','Titre',f?.label||'','text','required placeholder="Rendez-vous, sport, cours…" maxlength="80"')+
   input('on','Date',date,'date','required')+check('whole','Toute la journée',f?.start===0&&f.end===1440)+
   '<div class="row hoursEdit">'+time('beginAt','Début',start)+time('finishAt','Fin',f?.end===1440?0:f?.end??start+60)+'</div>'+
   select('repeat','Répéter',['Jamais','Chaque semaine'],f?.weekday||setup&&!f?'Chaque semaine':'Jamais')+
   select('eventType','Ce créneau est-il obligatoire ou indicatif ?',['Obligatoire','Indicatif'],f?.type==='Flexible'?'Indicatif':'Obligatoire')+'<small>Obligatoire bloque ce créneau. Indicatif le réserve, mais tu peux le libérer dans ton planning. Une modification hebdomadaire concerne la série.</small>'+
   (f?'<div class="row">'+(!setup&&f.type==='Flexible'?b('release',s.flex[date+'|'+id]==='annulee'?'Réserver ce créneau':'Libérer cette fois',v):'')+b('removeEvent','Supprimer',id,'warn')+'</div>':''),'appointment',id||'')
 }
 root.addEventListener('change',e=>{
  if(e.target.name==='beginAt'&&e.target.value)q('[name=finishAt]').value=clock((toMin(e.target.value)+60)%1440)
 })
 function saveAppointment(v,id){
  const start=v.whole?0:toMin(v.beginAt),end=v.whole||v.finishAt==='00:00'?1440:toMin(v.finishAt)
  if(!(end>start))throw Error('Choisis une fin après le début.')
  const weekly=v.repeat==='Chaque semaine',on=day(v.on)
  const entry={id:id?Number(id):Date.now(),label:v.label.trim(),start,end,postponeOrder:1,type:v.eventType==='Obligatoire'?'Obligatoire':'Flexible',...(weekly?{weekday:wd(on)+1,since:v.on}:{date:v.on})}
  if(!entry.label)throw Error('Indique un titre.')
  if(setup){setup.events=setup.events.filter(f=>String(f.id)!==id);setup.events.push(entry);dlg.close();showStep(false);return}
  return save(z=>{
   z.fixed=z.fixed.filter(x=>String(x.id)!==id);z.fixed.push(entry)
   tab=1;grid=false;picked=on;offset=Math.max(0,Math.min(7,Math.floor((on-n+wd(n))/7)))
  },'Agenda mis à jour')
 }
 let fetching=false,lastAttempt=0,source='personal',provider=''
 const calNames={personal:'Personnel',faculty:'Fac'}
 const layerNames={fixed:'Activités',meal:'Repas',personal:'Agenda perso',faculty:'Agenda fac',pause:'Pauses'}
 const feedsOf=z=>z.feeds||(z.feed?{personal:z.feed}:{})
 const sourceHelp={
  Google:'Sur ordinateur, ouvre Google Agenda → Paramètres → choisis ton agenda à gauche → Intégrer l’agenda. Copie l’adresse secrète au format iCal. Si elle est absente, utilise un export .ics.',
  Apple:'Dans Calendrier sur iPhone ou iPad, touche Calendriers puis ⓘ à côté du calendrier iCloud. « Calendrier public » puis « Partager le lien » donne un lien en lecture seule. Toute personne avec le lien pourra lire le calendrier. Pour le garder privé, utilise plutôt un fichier .ics exporté sur Mac.',
  Outlook:'Sur Outlook web, ouvre Paramètres → Calendrier → Calendriers partagés → Publier un calendrier. Si autorisé, choisis les droits minimums et copie le lien ICS. Ce lien peut être lu par toute personne qui le détient.',
  ENT:'Ouvre ton ENT → Emploi du temps. Choisis ta promo et ton groupe de TD. Cherche « Export », « iCal » ou « S’abonner ». Copie le lien de calendrier, pas la page de connexion. Si la fac fournit un fichier, choisis Fichier .ics.',
  Autre:'Cherche dans ton application « Abonnement iCal » ou « Exporter ». Colle un lien HTTPS direct qui autorise la lecture depuis QCMed, ou utilise le fichier .ics.'
 }
 function calendarButtons(z){
  return Object.entries(calNames).map(([id,t])=>setting(id==='personal'?'calPersonal':'calFaculty','week',t,feedsOf(z)[id]?feedsOf(z)[id].rows.length+' créneaux · Gérer':'Connecter ou importer')).join('')
 }
 function calendar(id='',kind=''){
  if(!id)return pop('Mes agendas',calendarButtons(setup||s)+'<p>Tu peux utiliser deux agendas en même temps. Les événements marqués libres sont ignorés.</p>')
  source=id;provider=kind
  const feed=feedsOf(setup||s)[id]
  pop('Agenda · '+calNames[id],(feed?'<section><strong>'+(feed.link?'Abonnement en lecture seule':'Import ponctuel')+'</strong><p>'+feed.rows.length+' créneaux · '+new Date(feed.at).toLocaleString('fr-FR')+'</p>'+(feed.link?b('syncFeed','Actualiser'):'')+b('disconnect','Retirer','','warn')+'</section>':'')+
   '<h2>'+(feed?'Remplacer la source':'D’où vient ton agenda ?')+'</h2><div class="row">'+(id==='faculty'?['ENT','Google','Outlook','Apple','Autre','Fichier .ics']:['Google','Apple','Outlook','Autre','Fichier .ics']).map(t=>b('provider',t,t,t===kind?'primary':'')).join('')+'</div>'+
   (kind?'<p>'+esc(sourceHelp[kind]||'Sélectionne le fichier .ics exporté. Il reste sur cet appareil. Importe-le à nouveau pour le mettre à jour.')+'</p>'+
   select('displayCal','Que veux-tu afficher ?',['Occupé uniquement','Titres et horaires','Masquer sur le planning'],feed?.show?'Titres et horaires':'Occupé uniquement')+
   (kind==='Fichier .ics'?'<input type="file" id="fileICS" accept=".ics,text/calendar">':input('address','Lien d’abonnement iCal','','password','autocomplete="off" placeholder="https://… ou webcal://…"')+
    '<small>Garde ce lien confidentiel. Il est enregistré sur cet appareil et transmis pour lecture au service QCMed pour Google, iCloud, Outlook et l’Université de Tours. Les autres liens sont lus directement si le site le permet.</small>'+b('connect','Connecter','','primary go')):'')+
   '<small>Les abonnements couvrent les 90 prochains jours et se mettent à jour à l’ouverture puis toutes les 15 minutes quand le planning est visible. QCMed ne modifie aucun rendez-vous.</small>')
 }
 function putFeed(z,id,feed,hidden){
  z.feeds={...feedsOf(z)};delete z.feed
  if(feed)z.feeds[id]=feed;else delete z.feeds[id]
  if(hidden!==undefined){
   const u=z===setup?z:(z.prefs??={})
   u.hidden=[...(u.hidden||[]).filter(k=>k!==id),...(hidden?[id]:[])]
  }
 }
 function replaceFeed(id,feed,hidden){
  if(setup){putFeed(setup,id,feed,hidden);dlg.close();showStep(false);return}
  return save(z=>putFeed(z,id,feed,hidden),feed?'Agenda ajouté':'Agenda retiré',false)
 }
 async function pull(link,file,show){
  if(file?.size>5000000)throw Error()
  let raw
  if(file)raw=await file.text()
  else{
   const u=new URL(link.trim().replace(/^webcal:/i,'https:'))
   if(u.protocol!=='https:'||u.port||u.username||u.password||u.hash)throw Error()
   link=u.href
   if(/^(calendar\.google\.com|(?:p\d+-)?caldav\.icloud\.com|outlook\.(office365|live|office)\.com)$/.test(u.hostname)||u.hostname.endsWith('.univ-tours.fr'))raw=(await api.calendar(link)).ics
   else{
    const c=new AbortController(),t=setTimeout(()=>c.abort(),15000)
    try{
     const r=await fetch(link,{signal:c.signal,credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer'})
     if(!r.ok||Number(r.headers.get('content-length'))>5000000)throw Error()
     raw=await r.text()
    }finally{clearTimeout(t)}
   }
  }
  if(!raw||raw.length>5000000)throw Error()
  return {link,at:Date.now(),rows:await parseFile(raw,show),show}
 }
 async function updateFeed(link,file){
  if(fetching||busy)return
  const id=source,form=dlg.querySelector('form'),display=q('[name=displayCal]')?.selectedIndex
  const show=display==null?feedsOf(setup||s)[id]?.show:display===1
  const active=()=>shell.open&&dlg.open&&dlg.querySelector('form')===form
  fetching=true;q('[role=alert]').textContent='Lecture en cours…'
  try{
   const feed=await pull(link,file,show)
   if(!active())return
   if(feedsOf(setup||s)[id]&&display!=null&&!confirm('Remplacer cet agenda par '+feed.rows.length+' créneaux ?')){q('[role=alert]').textContent='';return}
   await replaceFeed(id,feed,display==null?undefined:display===2)
  }catch{if(active())q('[role=alert]').textContent='Ce lien ou fichier ne peut pas être lu. Vérifie le lien d’abonnement, ou importe un fichier .ics de moins de 5 Mo.'}
  finally{fetching=false}
 }
 async function checkFeed(){
  if(setup||busy||fetching||!shell.open||dlg.open||document.hidden||Date.now()-lastAttempt<60000)return
  const entries=Object.entries(feedsOf(s)).filter(([,f])=>f.link&&Date.now()-f.at>900000)
  if(!entries.length)return
  const prev=s,rev=s.rev
  lastAttempt=Date.now();fetching=true
  try{
   const updated={}
   for(const [id,f] of entries)try{updated[id]=await pull(f.link,null,f.show)}catch{toast('Agenda '+calNames[id]+' non actualisé. Dernière copie conservée.')}
   if(s!==prev||s.rev!==rev||busy||setup||dlg.open||!shell.open||!Object.keys(updated).length)return
   const z=structuredClone(s)
   for(const [id,f] of Object.entries(updated))putFeed(z,id,f)
   const next=await storeJ.save(z,rev)
   if(s===prev){s=next;if(undo)for(const [id,f] of Object.entries(updated))putFeed(undo,id,f);if(!dlg.open&&tab<2)render()}
  }catch{toast('Actualisation différée.')}finally{fetching=false}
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
 root.addEventListener('change',e=>{if(e.target.id==='fileICS'&&e.target.files[0])updateFeed('',e.target.files[0])})
 const handle=label=>'<button type="button" class="grip" aria-label="Déplacer '+esc(label)+'" title="Glisser ou utiliser les flèches">⠿</button>'
 const move=(items,i,j)=>{const a=items.slice();if(i>=0&&j>=0&&j<a.length)a.splice(j,0,...a.splice(i,1));return a}
 const shown=id=>!pref().hidden?.includes(id)
 function layers(){
  const keys=['fixed','meal','pause',...Object.keys(feedsOf(s))]
  return '<div class="layers">'+keys.map(k=>gBtn(layerNames[k],k,shown(k),'toggleLayer')).join('')+'</div>'
 }
 function taskLine(x,date){
  const menu=!x.projected?'<details class="sideMenu"><summary aria-label="Actions pour '+title(x)+'">•••</summary><div>'+b('later','Reporter',x.id,'link')+(x.stage.qcm?b('quiz','QCM',x.id,'link'):'')+b('done','Valider',x.id,'link')+'</div></details>':''
  return '<article class="compactTask" data-sort="'+date+'" data-key="'+x.id+'" style="--tone:'+color(x.c)+'">'+handle(x.c.title)+'<button class="shortInfo" data-op="info" data-v="'+x.id+'"><span>'+tag(x)+' '+stage(x)+' <small>'+dur(x.len)+(x.projected?' · Prévision':x.late?' · +'+x.late+' j':'')+'</small></span><strong>'+title(x)+'</strong></button>'+menu+'</article>'
 }
 let dragging=null
 function reorder(date,id,to){
  if(date==='rank'){
   const a=ranked(setup);setup.priority=move(a,a.indexOf(+id),a.indexOf(+to));showStep(false);return
  }
  const plan=tab===1?extended():p,dayPlan=plan.days[day(date)-n]
  if(!dayPlan)return
  const a=dayPlan.tasks.map(t=>t.id)
  if(!a.includes(id)||!a.includes(to)||id===to)return
  const z=structuredClone(s);z.orders??={};z.orders[date]=move(a,a.indexOf(id),a.indexOf(to))
  const trial=calculerPlan({...z,settings:{...z.settings,horizon:plan.days.length}},today,now).days[day(date)-n]
  if(trial.tasks.map(x=>x.id).join()!==z.orders[date].join())return toast('Cet ordre ne tient pas entre tes rendez-vous.')
  return save(t=>t.orders=z.orders,'Ordre du jour enregistré')
 }
 root.addEventListener('pointerdown',e=>{
  const grip=e.target.closest('.grip')
  if(!grip||busy||e.button!==0)return
  const line=grip.closest('[data-sort]')
  dragging={line,grip,id:e.pointerId,over:line}
  grip.setPointerCapture(e.pointerId);line.classList.add('lifting');e.preventDefault()
 })
 root.addEventListener('pointermove',e=>{
  const a=dragging;if(!a||e.pointerId!==a.id)return
  const list=[...main.querySelectorAll('[data-sort]')].filter(el=>el.dataset.sort===a.line.dataset.sort)
  const dist=el=>{const r=(el.querySelector('.grip')||el).getBoundingClientRect();return Math.abs(r.y+r.height/2-e.clientY)}
  a.over.classList.remove('landing')
  a.over=list.sort((x,y)=>dist(x)-dist(y))[0]||a.line;a.over.classList.add('landing')
  if(e.clientY<65||e.clientY>innerHeight-90)shell.scrollBy(0,e.clientY<65?-18:18)
 })
 function endDrag(e){
  const a=dragging;if(!a||a.id!==e.pointerId)return
  dragging=null;a.over.classList.remove('landing');a.line.classList.remove('lifting')
  if(e.type==='pointerup'&&a.line!==a.over)reorder(a.line.dataset.sort,a.line.dataset.key,a.over.dataset.key)
 }
 for(const evt of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(evt,endDrag)
 root.addEventListener('keydown',e=>{
  if(!e.target.matches('.grip')||!['ArrowUp','ArrowDown'].includes(e.key))return
  e.preventDefault();const row=e.target.closest('[data-sort]'),list=[...main.querySelectorAll('[data-sort]')].filter(x=>x.dataset.sort===row.dataset.sort)
  const dest=list[list.indexOf(row)+(e.key==='ArrowUp'?-1:1)]
  if(dest)reorder(row.dataset.sort,row.dataset.key,dest.dataset.key)
 })
 root.addEventListener('click',e=>{for(const menu of main.querySelectorAll('.sideMenu[open]'))if(!menu.contains(e.target))menu.open=false})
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
  render();if(!shell.open){shell.showModal();shell.scrollTop=0;}checkFeed();if(setup)return;notify().catch(error)
 }
 root.addEventListener('touchstart',e=>startX=e.touches[0].clientX,{passive:true})
 root.addEventListener('touchend',e=>{
  const id=e.target.closest('[data-task]')?.dataset.task,dx=e.changedTouches[0].clientX-startX
  if(!e.target.closest('.grip')&&!dlg.open&&id&&Math.abs(dx)>75&&!find(id)?.projected&&!find(id)?.event)action(dx>0?'done':'later',id)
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
   case 'removeEvent':if(setup){setup.events=setup.events.filter(f=>String(f.id)!==v);dlg.close();return showStep(false)}if(confirm('Supprimer cette activité et ses répétitions ?'))return save(z=>z.fixed=z.fixed.filter(f=>String(f.id)!==v));return
   case 'release':return save(z=>z.flex[v]=z.flex[v]==='annulee'?'prevue':'annulee')
   case 'calendar':return calendar(v)
   case 'provider':return calendar(source,v)
   case 'calPersonal':return calendar('personal')
   case 'calFaculty':return calendar('faculty')
   case 'toggleLayer':return save(z=>{z.prefs??={};z.prefs.hidden=shown(v)?[...(pref().hidden||[]),v]:(pref().hidden||[]).filter(x=>x!==v)},shown(v)?'Masqué · temps réservé':'Affiché',false)
   case 'weekdayJ':case 'restJ':case 'copyPrev':case 'orderPreset':case 'moveJ':case 'optJ':return wizardClick(a,v)
   case 'syncFeed':return updateFeed(feedsOf(setup||s)[source].link)
   case 'connect':return updateFeed(q('[name=address]').value)
   case 'disconnect':if(confirm('Retirer les créneaux importés de QCMed ?'))return replaceFeed(source,null);return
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
  return [...weeks].sort(([a],[b])=>Math.abs(day(a)-thursday(n))-Math.abs(day(b)-thursday(n))).map(([date,list],index)=>'<details class="courseWeek" id="w'+date+'" '+(search||subject||filter==='En retard'||index===0?'open':'')+'><summary>Semaine du '+fmt(iso(day(date)-3))+' · '+list.length+' cours</summary><div class="courseRows">'+list.map(c=>{
   const a=p.active.find(x=>x.courseId===c.id)
   return '<section class="courseMini" style="--tone:'+color(c)+'"><button class="shortInfo" data-op="'+(a?'info':'edit')+'" data-v="'+(a?a.id:c.id)+'"><strong>'+esc(c.subjectName)+' · '+esc(c.title)+'</strong><small>'+(a?esc(a.stage.name)+' · '+fmt(iso(a.due)):'✓ Terminé')+' · '+dur(c.durationMinutes)+(c.links?.length?' · QCM':'')+'</small></button><button type="button" class="link" data-op="edit" aria-label="Modifier '+esc(c.title)+'" data-v="'+c.id+'">✎</button></section>'
  }).join('')+'</div></details>').join('')||'<section>Aucun cours pour cette sélection.</section>'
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
  if(a==='jump'){const h=q('#w'+iso(thursday(n)));if(h){h.open=true;h.scrollIntoView()}else toast('Aucun cours visible cette semaine.');return}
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
  const ext=extended(),monday=n-wd(n)+offset*7,base=s.prefs?.routine&&s.prefs.routine.bed<=s.prefs.routine.wake?0:s.settings.start
  const days=Array.from({length:7},(_,i)=>ext.days[monday+i-n])
  const metrics=days.filter(Boolean),done=sum(p.done.filter(x=>day(x.event.doneDate)>=monday&&day(x.event.doneDate)<monday+7)),total=done+metrics.reduce((a,x)=>a+x.used,0)
  const headers=days.map((x,i)=>'<th>'+['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'][i]+' '+fmt(iso(monday+i))+'<small>'+(x?loadDot(x.used,x.cap)+' '+dur(x.used)+' / '+dur(x.cap):'Passé')+'</small></th>').join('')
  const block=(a,b,t,bg,id)=>b<=base?'':'<'+(id?'button data-op="info" data-v="'+id+'"':'div')+' class="block" style="top:'+(Math.max(0,a-base)*2)+'px;height:'+((b-Math.max(a,base))*2)+'px;background:'+bg+'">'+t+'</'+(id?'button':'div')+'>'
  const columns=days.map((x,i)=>{
   let html=''
   if(x){
    html=x.slots.map(([a,b])=>block(a,b,'','#fff3bf')).join('')+x.fixed.filter(f=>f.state!=='annulee'&&shown(f.layer||'fixed')).map(f=>block(f.start,f.end,esc(f.label),'#dce1ea')).join('')+x.breaks.filter(()=>shown('pause')).map(([a,b])=>block(a,b,'☕','#eee')).join('')
    html+=x.tasks.map(t=>'<div class="gridGrab" data-sort="'+x.date+'" data-key="'+t.id+'"><span style="top:'+((t.start-base)*2)+'px">'+handle(t.c.title)+'</span>'+block(t.start,t.start+t.len,clock(t.start)+' '+(t.manual?'📌':'')+(t.projected?'◌ ':'')+groups[t.group].split(' ')[0]+' '+esc(t.stage.name)+' '+name(t)+(t.out?' ⚠ hors créneau':''),color(t.c),t.id)+'</div>').join('')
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
  return '<div class="line"><h1>Semaine</h1>'+(wide.matches?b('grid',grid?'Agenda':'Grille horaire','','link'):'')+'</div><div class="calActions">'+b('appointment',ico('plus')+' Indisponibilité',iso(Math.max(cur,n))+'|','primary')+b('calendar',ico('week')+' Agendas')+'</div>'+layers()+(wide.matches&&grid?oldWeek().replace('<h1>Planning</h1>',''):
  '<div class="weekSplit"><div class="pickDay"><div class="line">'+b('week','‹ 7 j',-1)+b('week','Aujourd’hui',0)+b('week','7 j ›',1)+'</div><div class="days">'+dates.map((dd,i)=>{
    const a=ext.days[dd-n],pct=a?ratio(a.used,a.cap):0
    return '<button data-op="pick" data-v="'+dd+'" '+(dd===cur?'aria-current="date"':'')+'><small>'+names[i].slice(0,3)+'</small><b>'+iso(dd).slice(8)+'</b><span class="hours">'+(a?dur(a.used):'Passé')+'</span>'+meter(pct,a&&a.used>a.cap?'#ea7942':'var(--accent)')+'</button>'
  }).join('')+'</div></div><div><div class="line"><h2>'+dayLabel(iso(cur))+'</h2><small>'+(selected?dur(selected.used)+' / '+dur(selected.cap):'Passé')+'</small></div>'+
  (cur-n>=s.settings.horizon?'<small>Projection hors horizon</small>':'')+(selected?meter(ratio(selected.used,selected.cap)):'')+'<div class="agenda">'+
  (selected?[...selected.tasks.map(x=>[x.start,taskLine(x,selected.date)]),...selected.breaks.filter(()=>shown('pause')).map(([a,b])=>[a,'Pause · '+dur(b-a)]),...selected.fixed.filter(f=>shown(f.layer||'fixed')).map(f=>[f.start,b(f.imported?'calendar':'appointment',esc(f.label)+'<small>'+(f.end-f.start===1440?'Toute la journée':clock(f.start)+' – '+clock(f.end))+' · '+(f.imported?(f.layer==='faculty'?'Fac':'Perso'):f.state==='annulee'?'Créneau libéré':f.type==='Flexible'?'Indicatif':'Obligatoire')+'</small>',f.imported?f.layer:selected.date+'|'+f.id,'eventJ')])].sort((a,b)=>a[0]-b[0]).map(([a,t])=>'<div class="moment"><time>'+clock(a)+'</time><div>'+t+'</div></div>').join('')||'<p>Journée libre</p>':'')+'</div>'+cardsDone(cur)+'</div></div>')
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
   link.href=URL.createObjectURL(new Blob([JSON.stringify(s,(key,value)=>['feed','feeds'].includes(key)?undefined:value)],{type:'application/json'}));link.download='Mes-J-'+today+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);return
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
   const next=restore(JSON.parse(await e.target.files[0].text(),(key,value)=>['feed','feeds'].includes(key)?undefined:value))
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
