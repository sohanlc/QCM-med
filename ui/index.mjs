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
 function toast(t,allow=false){clearTimeout(timer);q('#notice').innerHTML=esc(t)+(allow?' '+b('undo','Annuler'):'');timer=setTimeout(()=>{undo=null;q('#notice').textContent=''},10000)}
 function pop(title,body,kind='',id=''){
  dlg.innerHTML='<div class="line"><strong>'+title+'</strong>'+b('close','Fermer')+'</div><form data-kind="'+kind+'" data-id="'+esc(id)+'">'+body+'<p class="warn" role="alert"></p>'+(kind?'<button class="primary">Valider</button>':'')+'</form>'
  if(!dlg.open)dlg.showModal();dlg.scrollTop=0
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
 function row(x){
  const done=!!x.event
  return '<article data-task="'+x.id+'"><div class="row">'+(done?'✓':x.projected?'◌':b('done','☐',x.id))+'<button type="button" class="tag" style="background:'+color(x.c)+'" data-op="info" data-v="'+x.id+'">'+(x.manual?'📌 ':'')+esc(x.stage.name)+' · '+name(x)+'</button></div><small>'+dur(x.len)+' · '+(done?fmt(x.event.doneDate)+' · '+(delay(x)||'À l’heure'):x.value.toFixed(1).replace('.',',')+'/10 '+delay(x)+' · '+(x.at===null?'Échéance '+fmt(iso(x.due)):fmt(p.days[x.at].date)+' à '+clock(x.start)+(x.out?' ⚠ hors créneau':'')))+'</small><div class="row">'+(done?b('done','Corriger',x.id):x.projected?'Projection':b('done','J’ai fini',x.id,'primary')+b('later','Reporter',x.id)+(x.stage.qcm?b('quiz',s.settings.catchup&&s.events.some(e=>e.courseId===x.courseId&&e.partIndex===x.partIndex&&e.stageIndex===x.stageIndex-1&&e.mastery&&e.mastery<=3)?'QCM de rattrapage':'▶ QCM',x.id):''))+'</div></article>'
 }
 const cards=a=>a.map(row).join('')||'<p>Rien à afficher.</p>'
 const future=()=>p.active.filter(x=>x.at>0).sort((a,b)=>a.at-b.at)
 function home(){
  const flex=d.fixed.filter(x=>x.type==='Flexible').sort((a,b)=>a.postponeOrder-b.postponeOrder)
  const open=flex.filter(x=>x.state==='prevue'),ratio=p.demand/d.available,wait=p.j0.filter(x=>x.at!==0&&x.due<=n)
  const pick=ratio>1?open:ratio>s.settings.busy?open.slice(0,1):open
  const late=p.off.slice(0,3).map(x=>name(x)+' '+esc(x.stage.name)+' '+delay(x)).join(' • ')
  const metric=(t,v)=>'<div><small>'+t+'</small>'+v+'</div>'
  return '<h1>'+new Date(today+'T12:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})+'</h1><progress value="'+d.done.length+'" max="'+(d.done.length+d.tasks.length||1)+'"></progress><div class="metrics">'+metric('Reste',dur(d.used))+metric('Semaine',p.status)+metric('Retards',p.late.length)+metric('J0 restant',dur(sum(p.j0)))+'</div>'+
  '<div class="tip"><strong>'+p.advice+'</strong><br>'+'Charge avec les retards · '+dur(p.demand)+' pour '+dur(d.available)+' disponibles. '+(!d.available?'Utilise « + de temps » pour travailler.':(ratio>s.settings.busy?'Report conseillé pour ':'Activités possibles')+' '+pick.map(x=>esc(x.label)+' ('+dur(x.end-x.start)+')').join(', ')+(ratio>1?(p.demand>d.available+pick.reduce((a,f)=>a+f.end-f.start,0)?' · Charge encore élevée, commence par les urgences.':' · Charge réalisable après report.'):''))
  +'<br>'+s.stages.slice(0,2).map(a=>esc(a.name)+' × '+d.tasks.filter(t=>t.stage===a).length).join(' · ')+(wait.length?' · '+wait.length+' J0 repoussés pour préserver les révisions.':'')+'</div>'+
  (late?b('late','⚠ '+p.off.length+' retards hors liste · '+late):'')+
  (d.exam?'<p>Mode examen · priorité au semestre concerné</p>':'')+(d.vac?'<p>Vacances · rythme allégé</p>':'')+
  (p.missing.length?b('missing',p.missing.length+' sans créneau'):'')+(p.invalid.length?'<p>'+p.invalid.length+' cours à corriger</p>':'')+
  '<p>'+b('bonus','+ de temps ? '+(s.bonus[today]?dur(s.bonus[today]):''),'','primary')+'</p>'+
  groups.map((g,i)=>{let a=d.tasks.filter(x=>x.group===i);return a.length?'<h2>'+g+'</h2>'+cards(a):''}).join('')+
  (!d.tasks.length?'<section>Aucune révision restante aujourd’hui.</section>':'')+
  (d.done.length?'<h2>✓ Terminé aujourd’hui</h2>'+cards(d.done):'')+
  '<h2>Si tu veux continuer</h2>'+cards(future().slice(0,4))+b('future','À venir')+' '+b('reports','Reportées')+' '+b('history','Historique')+
  '<h2>Activités flexibles</h2>'+(flex.map(x=>'<section>'+esc(x.label)+' · '+clock(x.start)+' – '+clock(x.end)+'<div class="row">'+['Prévue','Faite','Annulée'].map((t,i)=>b('flex',t,x.id+'|'+i,['prevue','faite','annulee'][i]===x.state?'primary':'')).join('')+'</div></section>').join('')||'Aucune aujourd’hui.')
 }
 function done(x,m){
  if(!x||x.projected)return
  pop(esc(x.stage.name)+' · '+name(x),input('date','Date de réalisation',x.event?.doneDate||today,'date','required max="'+today+'"')+input('minutes','Minutes réelles (facultatif)',x.event?.actualMinutes,'number','min="1"')+'<p>Maîtrise sur 10</p><div class="row">'+Array.from({length:10},(_,i)=>b('level',i+1,i+1,(m??x.event?.mastery)===i+1?'primary':'')).join('')+'</div><input type="hidden" name="level" value="'+(m??x.event?.mastery??'')+'"><p>'+b('skip','Valider sans maîtrise')+'</p>','done',x.id)
 }
 function validate(x,date,m,len){
  const late=Math.max(0,day(date)-x.due-(x.stageIndex?0:s.settings.tolerance))
  return save(z=>event(z,x,date,m||null,len||null,Date.now()),late?'⏰ +'+late+' j':'✓ À l’heure')
 }
 function render(){
  calc()
  main.innerHTML='<header><strong>QCMed · Mes J</strong>'+b('exit','← Mode QCM')+'</header>'+(s.sim?'<div class="tip">Simulation · '+today+' '+clock(now)+' · '+b('live','Date réelle')+'</div>':'')+[home,week,courses,stats,settings][tab]()+b('add','＋','','add')+'<nav>'+tabs.map((x,i)=>b('tab',x,i,i===tab?'primary':'')).join('')+'</nav>'
  q('.add').id='plus';q('#plus').setAttribute('aria-label','Ajouter des cours')
 }
 async function open(){
  storeJ=store(api.db(),api.scope(),api.read,api.completed)
  s=await storeJ.load(api.seed)
  if(!s.rev)s=await storeJ.save(s,0)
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
   case 'close':return dlg.close()
   case 'exit':return shell.close()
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
   case 'done':return done(x)
   case 'level':q('[name=level]').value=v;root.querySelectorAll('[data-op=level]').forEach(y=>y.classList.toggle('primary',y===el));return
   case 'skip':q('[name=level]').value='';return q('form').requestSubmit()
   case 'later':return pop('Reporter · '+name(x),select('type','Placement',['Demain au plus tôt','Dans 2 jours','Date précise'])+input('date','Date précise',iso(n+1),'date','min="'+today+'"')+input('len','Durée forcée (min)','','number','min="1"'),'later',v)
   default:return more(a,v,el)
  }
 }
 async function submit(f,v){
  const {kind,id}=f.dataset,x=find(id)
  if(kind==='done')return validate(x,v.date,+v.level,+v.minutes)
  if(kind==='later'){
   if(v.type==='Date précise'&&!v.date)throw Error('Choisis une date')
   return save(z=>z.reports.push({courseId:x.courseId,partIndex:x.partIndex,stageIndex:x.stageIndex,createdDate:today,targetDate:v.type==='Date précise'?v.date:v.type==='Dans 2 jours'?iso(n+2):null,durationOverride:+v.len||null}),'Report enregistré')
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
  return [...weeks].map(([date,list])=>'<h2 id="w'+date+'">Jeudi '+fmt(date)+' · '+list.length+' cours · '+dur(list.reduce((t,c)=>t+c.durationMinutes,0))+'</h2>'+list.map(c=>'<section><div class="line"><strong class="tag" style="background:'+color(c)+'">'+esc(c.subjectName)+' · '+esc(c.title)+'</strong>'+b('edit','Modifier',c.id)+'</div><small>'+dur(c.durationMinutes)+' '+('★'.repeat(c.importanceOverride||s.subjects.find(x=>x.name===c.subjectName)?.importance||1))+'</small>'+split(c.durationMinutes,s.settings).map((_,i)=>{
   const a=p.active.find(x=>x.courseId===c.id&&x.partIndex===i+1)
   return '<div class="line"><span style="color:var(--green)">'+s.stages.map((_,j)=>!a||j<a.stageIndex?'▪':'▫').join('')+'</span>'+(!a?'✓ Terminé':b('info',esc(a.stage.name)+' · '+fmt(iso(a.due))+' '+delay(a),a.id))+'</div>'
  }).join('')+'</section>').join('')).join('')||'<section>Aucun cours pour cette sélection.</section>'
 }
 function courses(){
  return '<h1>Cours</h1>'+b('jump','Semaine en cours')+' '+b('bank','Depuis les QCM')+input('search','Rechercher',search,'search')+select('subject','Matière',['Toutes',...s.subjects.map(x=>x.name)],subject||'Toutes')+select('filter','Afficher',['Tous','En retard','Terminés'],filter)+'<div id="list">'+courseList()+'</div>'
 }
 root.addEventListener('input',e=>{
  if(q('#rows'))preview()
  if(q('#list')&&!dlg.open){search=q('[name=search]').value;subject=q('[name=subject]').value;filter=q('[name=filter]').value;if(subject==='Toutes')subject='';q('#list').innerHTML=courseList()}
 })
 async function more(a,v,el){
  if(a==='week'){offset=+v?Math.min(7,Math.max(0,offset+(+v))):0;render();return}
  if(a==='add')return courseForm()
  if(a==='edit')return courseForm(s.courses.find(c=>c.id===+v))
  if(a==='another'){q('#rows').insertAdjacentHTML('beforeend',courseRow());preview();q('#rows fieldset:last-child input').focus();return}
  if(a==='jump'){const h=q('#w'+iso(thursday(n)));if(h)h.scrollIntoView();else toast('Aucun cours visible cette semaine.');return}
  if(a==='archive'){if(confirm('Archiver le cours et conserver ses validations ?'))return save(z=>z.courses.find(c=>c.id===+v).archived=true);return}
  if(a==='info'){
   const x=find(v)
   return pop(name(x),row(x)+b('edit','Modifier le cours',x.courseId)+b('link','Associer des QCM',v)+s.scores.filter(r=>r.courseId===x.courseId).map(r=>'<p>'+fmt(r.date)+' · '+Math.round(r.pct)+' %</p>').join(''))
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
 function week(){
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
 function stats(){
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
 const names=['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche']
 const labels={margin:'Capacité utilisée',j0:'Maximum de J0 (min)',cap:'Plafond quotidien (min)',maxPart:'Durée maximum par partie',min:'Minimum par révision',pauseAfter:'Pause après (min)',pause:'Durée de pause',block:'Bloc maximal',vacation:'Capacité en vacances',urgent:'Seuil urgent',soon:'Seuil à faire bientôt',start:'Début de grille',tolerance:'Tolérance J0 (j)',duration:'Durée par défaut',horizon:'Horizon (j)',retention:'Rétention visée',age:'Points d’ancienneté',tau:'Ancienneté (jours)',exam:'Bonus examen',importance:'Bonus importance',mastery:'Bonus maîtrise',reserve:'Réserve urgent / bientôt',fallback:'Départ sans créneau',normal:'Seuil confortable',busy:'Seuil soutenu',critical:'Seuil critique',threshold:'Validation automatique dès (%)'}
 const stageLabels={name:'Nom',gapFromPrev:'Écart (j)',minSpacing:'Minimum (j)',reductionPct:'Réduction (%)',baseScore:'Score initial',retardWeight:'Poids du retard'}
 const num=(k,t,v)=>input(k,t,v,'number','required min="0" step="any"')
 const check=(k,t,v)=>'<label><input type="checkbox" name="'+k+'" '+(v?'checked':'')+'> '+t+'</label>'
 const time=(k,t,v)=>input(k,t,v==null?'':clock(v),'time')
 const toMin=v=>+v.slice(0,2)*60+ +v.slice(3)
 const periods=['special','vacations','exams','fixed','subjects','stages']
 function settings(){
  const titles=['Jours particuliers','Vacances','Examens','Activités fixes','Matières','Étapes']
  return '<h1>Réglages</h1>'+b(s.notify?'mute':'notify',s.notify?'Désactiver les rappels':'Résumé du matin · planning ouvert')+'<section><strong>Compte personnel · hors ligne</strong><p>Les données restent sur cet appareil. Exporte une copie avant de changer d’appareil.</p>'+b('export','Exporter')+' '+b('import','Restaurer')+'<input type="file" id="json" accept=".json" hidden></section><div class="row">'+b('general','Moteur et QCM')+b('simulation','Simulation')+'</div><details><summary>Disponibilités</summary>'+names.map((a,i)=>b('slots',a,i)).join(' ')+'</details>'+periods.map((k,i)=>'<details><summary>'+titles[i]+' · '+s[k].length+'</summary>'+s[k].map((x,j)=>'<p>'+b('param',esc(x.name||x.date||x.label||x.semester||'Période')+' '+(x.weekday?names[x.weekday-1]+' '+clock(x.start):x.startDate?fmt(x.startDate)+' – '+fmt(x.endDate):''),k+'|'+j)+'</p>').join('')+b('param','＋ Ajouter',k+'|-1')+'</details>').join('')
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
  if(a==='slots')return pop(names[v],check('yes','Autoriser les J0',s.allowed[v])+ranges(s.slots[v]),'slots',v)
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
  return quiz(a,v)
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
  if(kind==='links'||kind==='bank')return links(kind,id,f)
  return save(z=>{
   if(kind==='sim'){z.sim=v.date;z.simMin=toMin(v.time||'00:00')}
   if(kind==='slots'){z.slots[id]=getRanges(v);z.allowed[id]=!!v.yes}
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
   const list=bank.map(c=>'<label class="game"><input type="checkbox" name="game" value="'+esc(c.id)+'" '+(x?.c.links?.includes(c.id)?'checked':'')+'> '+esc(c.matiere+' · '+c.nom)+'</label>').join('')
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
   if(kind==='links')z.courses.find(c=>c.id===cid).links=games
   else{
    let next=z.courses.reduce((a,c)=>Math.max(a,c.id),0)
    for(const c of bank){
     if(z.courses.some(a=>!a.archived&&a.links?.includes(c.id)))continue
     const sub=z.subjects.find(x=>c.matiere.toLowerCase().startsWith(x.name.toLowerCase()))
     z.courses.push({id:++next,title:c.nom,subjectName:sub?.name||c.matiere,durationMinutes:z.settings.duration,addedDate:iso(thursday(n)),links:[c.id]})
     if(!sub&&!z.subjects.some(x=>x.name===c.matiere))z.subjects.push({name:c.matiere,colorName:'Gris clair',importance:1,semester:''})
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
   z.scores.push({run,courseId:x.courseId,task:id,pct,date:today})
   if(auto)event(z,x,today,mastery,null,Date.now())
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
 return {open,result}
}
