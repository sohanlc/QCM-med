export const settings={margin:1,j0:180,cap:480,maxPart:120,min:20,pauseAfter:90,pause:15,block:120,vacation:.4,urgent:5,soon:2.8,start:420,tolerance:6,duration:60,horizon:45,retention:.7,age:3.5,tau:7,exam:1.5,importance:[0,.25,.5],mastery:[.6,.2,0],reserve:[1,.5],fallback:1080,normal:.5,busy:.8,critical:.98,auto:false,threshold:80,catchup:false}
export const stages=[[0,0,0,6.5,3.9],[2,2,0,5,2.4],[5,4,15,3.8,2],[8,6,30,2.8,1.6],[15,12,50,2,1.4],[15,12,60,1.7,1.3],[15,12,60,1.4,1.2],[15,12,75,1,1],[15,12,75,1,1]].map(([gapFromPrev,minSpacing,reductionPct,baseScore,retardWeight],index)=>({index,name:'J'+[0,2,7,15,30,45,60,75,90][index],gapFromPrev,minSpacing,reductionPct,baseScore,retardWeight,qcm:index>0}))
export const slots=[[[420,600],[840,1080],[1140,1230]],[[420,660],[990,1230]],[[420,690]],[[420,720]],[[420,660],[780,1200]],[[420,540],[900,1050],[1125,1200]],[[495,750],[840,930],[1080,1200]]]
export const day=d=>Date.parse(d+'T00:00:00Z')/86400000,iso=n=>new Date(n*86400000).toISOString().slice(0,10),wd=n=>((n+3)%7+7)%7
const up=n=>5*Math.ceil(n/5),sum=a=>a.reduce((x,y)=>x+y,0)
export function duration(raw,p=settings){
 const s=String(raw??'').trim().toLowerCase().replace(/\s/g,'').replace(',','.')
 if(!s)return p.duration
 let m=s.match(/^(\d+)h(\d{1,2})?$/),v=m&&+(m[2]||0)<60?60*m[1]+ +(m[2]||0):/^\d+min$/.test(s)?parseInt(s):/^\d+(\.\d+)?$/.test(s)?+s*(+s<=12?60:1):NaN
 if(!Number.isSafeInteger(v)||v<=0)throw Error('Durée ?')
 return v
}
export function split(d,p=settings){let n=Math.ceil(d/p.maxPart);return Array(n).fill(up(d/n))}
export const minutes=(d,s,p=settings)=>Math.max(p.min,up(s.reference?d*s.target/s.reference:d*(100-s.reductionPct)/100))
export function dues(added,done,today,S=stages,delay){
 let a=done[0]??added,c=0,r=[added]
 for(let i=1;i<S.length;i++){
  const s=S[i],prev=done[i-1]??Math.max(r[i-1],today)
  c+=s.gapFromPrev
  r.push(Math.max(prev+s.minSpacing,delay==='shift'?prev+s.gapFromPrev:delay==='target'?a+c:Math.round((a+c+prev+s.gapFromPrev)/2)))
 }
 return r
}
export function score(i,l,imp=1,m=null,exam=false,p=settings,S=stages){
 let s=S[i],gap=(i?s:S[1]||s).gapFromPrev
 return s.baseScore+s.retardWeight*(1-p.retention**(l/(gap||1)))+p.age*(1-Math.exp(-l/p.tau))+p.importance[imp-1]+(m?p.mastery[m<=3?0:m<=7?1:2]:0)+(exam?p.exam:0)
}
export const compare=(a,b)=>+b.manual-+a.manual||Math.round(1000*b.raw)-Math.round(1000*a.raw)||b.len-a.len||a.courseId-b.courseId||a.stageIndex-b.stageIndex||a.partIndex-b.partIndex
const contains=(d,a)=>a.startDate<=d&&d<=a.endDate
export const key=x=>[x.courseId,x.partIndex,x.stageIndex].join('.')
const subtract=(slots,f)=>slots.flatMap(([a,b])=>[[a,Math.min(b,f.start)],[Math.max(a,f.end),b]].filter(([x,y])=>x<y))
function capacity(s,n,now,done,p){
 const date=iso(n),w=wd(n),special=s.special?.find(x=>x.date===date)
 const vac=s.vacations?.some(x=>contains(date,x)),exam=s.exams?.some(x=>contains(date,x))
 const imported=Object.entries(s.feeds||(s.feed?{personal:s.feed}:{})).flatMap(([layer,f])=>f.rows.filter(x=>x.date===date).map(x=>({...x,layer})))
 const fixed=[...(s.fixed||[]),...imported].filter(f=>f.date?f.date===date:f.weekday===w+1&&(!f.since||f.since<=date)).map(f=>({...f,layer:f.layer||(f.meal?'meal':'fixed'),state:f.type==='Flexible'?s.flex?.[date+'|'+f.id]||'prevue':'prevue'}))
 const free=fixed.filter(f=>f.state==='annulee'),busy=fixed.filter(f=>f.state!=='annulee')
 const extra=s.bonus?.[date]||0,bonus=extra
 let ranges=special?.slots??(s.slots||slots)[w]
 const routine=s.prefs?.routine
 if(routine){
  const {wake,bed,flexible,grace}=routine,end=bed+(bed<=wake?1440:0)+(flexible?grace:0)
  const windows=[...(end>1440?[[0,end-1440]]:[]),[wake,Math.min(end,1440)]]
  ranges=ranges.flatMap(([a,b])=>windows.map(([x,y])=>[Math.max(x,a),Math.min(y,b)]).filter(([a,b])=>a<b))
 }
 let open=busy.reduce(subtract,ranges),count=r=>sum(r.map(([a,b])=>Math.max(0,b-a)))
 const clip=r=>r.map(([a,b])=>[Math.max(a,now),b]).filter(([a,b])=>a<b)
 const available=count(clip(open)),elapsed=count(open)-available
 const spent=Math.max(0,sum(done.map(x=>x.len))-elapsed)
 const cap=Math.max(0,Math.min(p.cap,available*p.margin*(vac?p.vacation:1))+bonus-spent)
 const j0=(!vac&&!exam&&s.allowed?.[w]!==false||extra)?Math.max(0,Math.min(cap,(special?.maxJ0Minutes??p.j0)+bonus-sum(done.filter(x=>!x.stageIndex).map(x=>x.len)))):0

 return {date,rank:s.priorityOff?null:s.prefs?.priority,order:s.orders?.[date],cap,j0,available,vac,exam,fixed,busy,now,slots:clip(busy.reduce(subtract,open)).sort((a,b)=>a[0]-b[0]),used:0,newTime:0,reserve:0,tasks:[],breaks:[],done}
}
function agenda(d,p){
 if(d.order?.length||d.rank?.length){
  const pos=(list,k)=>{const i=list?.indexOf(k)??-1;return i<0?1e6:i}
  d.tasks.sort((a,b)=>pos(d.order,a.id)-pos(d.order,b.id)||pos(d.rank,a.stage.name)-pos(d.rank,b.stage.name))
 }
 let cur=d.slots[0]?.[0]??Math.max(p.fallback,d.now),continuous=0,last=-1
 for(const t of d.tasks){
  let start=cur,idx=-1,pause=false
  for(const [i,[a,b]] of d.slots.entries()){
   const need=last===i&&(continuous>=p.pauseAfter||continuous+t.len>p.block)
   let x=Math.max(cur,a)+(need?p.pause:0)
   if(x+t.len<=b){idx=i;start=x;pause=need;break}
  }
  if(idx<0){
   pause=continuous>=p.pauseAfter||continuous+t.len>p.block
   start=cur+(pause?p.pause:0)
   for(const f of [...d.busy].sort((a,b)=>a.start-b.start))if(start<f.end&&start+t.len>f.start)start=f.end
  }
  if(pause&&p.pause)d.breaks.push([cur,cur+p.pause])
  if(pause||last!==idx)continuous=0
  t.start=start;t.out=idx<0;cur=start+t.len;continuous+=t.len;last=idx
 }
}
export function calculerPlan(s,date,now){
 const p={...settings,...s.settings},n=day(date),days=[],all=[],done=[],invalid=[]
 const events=new Map(),reports=new Map(),subjects=new Map((s.subjects||[]).map(x=>[x.name,x]))
 for(const e of s.events||[]){const k=key(e);if(!events.has(k)||e.createdAt>=events.get(k).createdAt)events.set(k,e)}
 for(const r of s.reports||[])reports.set(key(r),r)
 for(const c of s.courses){
  if(c.archived)continue
  const S=c.cycle||s.stages||stages
  if(!(c.durationMinutes>0)||!Number.isInteger(day(c.addedDate))){invalid.push(c);continue}
  const sub=subjects.get(c.subjectName),exam=s.exams?.some(x=>contains(date,x)&&(x.semester==='Tous'||sub?.semester==='Tous'||sub?.semester===x.semester))
  split(c.durationMinutes,p).forEach((len,j)=>{
   const partIndex=j+1,base=c.id+'.'+partIndex+'.',h=S.map((_,i)=>events.get(base+i)),active=h.findIndex(x=>!x)
   const due=dues(day(c.addedDate),h.map(e=>e?day(e.doneDate):null),n,S,s.prefs?.delay)
   S.forEach((stage,i)=>{
    const task={courseId:c.id,partIndex,stageIndex:i,id:base+i,c,stage,due:due[i],len:minutes(len,stage,p)}
    if(h[i]){done.push({...task,event:h[i],len:h[i].actualMinutes||task.len,late:Math.max(0,day(h[i].doneDate)-due[i]-(i?0:p.tolerance))});return}
    const projected=i!==active,r=!projected&&reports.get(task.id),manual=!!r?.targetDate
    const late=projected?0:Math.max(0,n-due[i]-(i?0:p.tolerance))
    const raw=score(i,late,c.importanceOverride||sub?.importance||1,!projected&&h[i-1]?.mastery,exam,p,S),value=Math.min(10,raw)
    const group=value>=p.urgent?0:value>=p.soon||late?1:2
    const first=manual?Math.max(0,day(r.targetDate)-n):Math.max(projected?1:0,due[i]-n,r?day(r.createdDate)+1-n:0)
    all.push({...task,projected,late,raw,value,group,first,manual,report:r,len:r?.durationOverride||task.len,reservable:i>0&&!!h[0],at:null})
   })
  })
 }
 const log=new Map()
 for(const x of done){const d=x.event.doneDate;if(!log.has(d))log.set(d,[]);log.get(d).push(x)}
 for(let i=0;i<p.horizon;i++){const d=iso(n+i);days.push(capacity(s,n+i,i?0:now,log.get(d)||[],p))}
 all.sort(compare)
 for(const x of all)if(x.reservable&&days[x.first])days[x.first].reserve+=x.len*(p.reserve[x.group]||0)
 const missing=[],ordered=s.prefs?.guideJ===2
 const order=ordered?[...all].sort((a,b)=>+a.projected-+b.projected||(a.projected?a.stageIndex-b.stageIndex:0)||compare(a,b)):all
 const previous=new Map(),origins=new Map()
 for(const x of order){
  const k=x.courseId+'.'+x.partIndex
  if(ordered&&x.projected){
   const prev=previous.get(k)
   if(!prev||prev.at==null)continue
   const offset=(origins.get(k)||0)+x.stage.gapFromPrev
   if(!prev.stageIndex||origins.has(k))origins.set(k,offset+(!prev.stageIndex?prev.at:0))
   x.first=Math.max(x.first,prev.at+Math.max(1,x.stage.minSpacing),s.prefs.delay==='shift'?prev.at+x.stage.gapFromPrev:origins.get(k)||0)
  }
  previous.set(k,x)
  if(x.first>=days.length)continue
  if(x.reservable)days[x.first].reserve-=x.len*(p.reserve[x.group]||0)
  for(let i=x.first;i<days.length;i++){
   const d=days[i],left=d.cap-d.used-x.len
   if(!x.manual&&(left<0||!x.stageIndex&&(d.newTime+x.len>d.j0||!x.late&&left<d.reserve)))continue
   if(d.busy.length||s.prefs?.fresh||ordered){
    const trial={...d,breaks:[],tasks:[...d.tasks,x].map(y=>({...y}))}
    agenda(trial,p)
    const last=trial.tasks.at(-1)
    if(last.start+x.len>1440||trial.tasks.some(t=>t.out&&(s.prefs?.routine||!t.manual&&!s.bonus?.[d.date])))continue
   }
   d.used+=x.len;if(!x.stageIndex)d.newTime+=x.len
   x.at=i;d.tasks.push(x);break
  }
  if(x.at===null)missing.push(x)
 }
 days.forEach(d=>agenda(d,p))
 const active=all.filter(x=>!x.projected),late=active.filter(x=>x.late).sort((a,b)=>b.raw-a.raw),off=late.filter(x=>x.at!==0)
 const j0=active.filter(x=>!x.stageIndex),severe=late.filter(x=>x.late>=3).length
 const status=missing.length||severe>=6?'🔴 Surcharge':severe||late.length>=3||j0.some(x=>x.at>(8-wd(n))%7||x.at===null)?'🟠 Attention':'🟢 Maîtrisée'
 const d=days[0],demand=d.used+sum(off.map(x=>x.len)),ratio=demand/d.available
 const advice=!d.available?'⛔ Aucun créneau':ratio<=p.normal?'🟢 Journée confortable':ratio<=p.busy?'🟡 Journée soutenue':ratio<=1?'🟠 Journée chargée':'🔴 Journée critique'
 return {days,all,done,missing,late,off,j0,status,demand,advice,invalid,active}
}
