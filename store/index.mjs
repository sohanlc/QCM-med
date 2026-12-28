import {day,iso,settings,stages,slots,split,key} from '../engine/index.mjs'
export function restore(raw){
 const s=structuredClone(raw)
 if(s.version!==1)throw Error('Version de sauvegarde inconnue')
 s.rev??=0
 s.settings={...settings,...s.settings}
 s.stages??=structuredClone(stages)
 s.slots??=structuredClone(slots)
 s.allowed??=Array(7).fill(true)
 for(const k of ['flex','bonus'])s[k]??={}
 for(const k of ['archive','special','vacations','exams','scores'])s[k]??=[]
 const fail=()=>{throw Error('Données de planning invalides')}
 const valid=d=>typeof d==='string'&&Number.isInteger(day(d))&&iso(day(d))===d
 const p=s.settings
 if(!Number.isInteger(s.rev)||!s.stages.length||!(p.retention>0&&p.retention<1)||!Number.isInteger(p.horizon)||p.horizon<1||p.maxPart<1||p.tau<=0||p.margin<0||p.margin>1)fail()
 for(const k in settings)if(typeof settings[k]==='number'&&(!Number.isFinite(p[k])||p[k]<0))fail()
 for(const c of s.courses)if(c.cycle&&(!Array.isArray(c.cycle)||!c.cycle.length))fail()
 for(const a of [...s.stages,...s.courses.flatMap(c=>c.cycle||[])])if((a.reference&&(!(a.reference>0)||!(a.target>0)||a.target>a.reference))||!a.name||!Number.isInteger(a.gapFromPrev)||a.gapFromPrev<0||!Number.isInteger(a.minSpacing)||a.minSpacing<0||a.reductionPct<0||a.reductionPct>100)fail()
 const ids=new Map()
 for(const c of s.courses){
  if(!Number.isSafeInteger(c.id)||ids.has(c.id)||!valid(c.addedDate)||!c.title||!Number.isSafeInteger(c.durationMinutes)||c.durationMinutes<1)fail()
  ids.set(c.id,c)
 }
 for(const x of [...s.events,...s.reports]){
  if(!ids.has(x.courseId)||!Number.isInteger(x.partIndex)||x.partIndex<1||!Number.isInteger(x.stageIndex)||!(ids.get(x.courseId).cycle||s.stages)[x.stageIndex]||!valid(x.doneDate||x.createdDate)||x.targetDate&&!valid(x.targetDate)||x.mastery!=null&&!(x.mastery>=1&&x.mastery<=10))fail()
 }
 if(s.slots.length!==7)fail()
 for(const ranges of [...s.slots,...s.special.map(x=>x.slots)]){
  if(ranges.length>3)fail()
  let end=0
  for(const [a,b] of ranges){if(!(a>=end&&a<b&&b<=1440))fail();end=b}
 }
 for(const f of s.fixed)if(!(f.start>=0&&f.end>f.start&&f.end<=1440))fail()
 for(const x of [...s.vacations,...s.exams])if(!valid(x.startDate)||!valid(x.endDate)||x.endDate<x.startDate)fail()
 return s
}
export function event(s,x,d,mastery,actualMinutes,createdAt){
 const old=s.events.filter(e=>key(e)===x.id)
 s.archive.push(...old)
 s.events=s.events.filter(e=>key(e)!==x.id)
 s.events.push({courseId:x.courseId,partIndex:x.partIndex,stageIndex:x.stageIndex,doneDate:d,mastery,actualMinutes,createdAt})
}
export function store(db,scope,read,completed){
 if(!scope)throw Error('Compte requis')
 const id='planningJ:1:'+scope
 return {
 async load(seed){return restore(await read('local',id)??seed)},
 async save(s,expected){
  const next=restore(s);next.rev=expected+1
  const tx=db.transaction('local','readwrite'),o=tx.objectStore('local'),done=completed(tx),r=o.get(id)
  r.onsuccess=()=>{
   if((r.result?.rev??0)!==expected)return tx.abort()
   if(r.result)o.put(r.result,id+':previous')
   o.put(next,id)
  }
  await done
  return next
 }}
}
