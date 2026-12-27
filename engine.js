'use strict';
const Engine=(()=>{
const randomize=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function select(groups,count,seen){
 let out=[]
 for(const already of [false,true]){
 if(out.length>=count)break
 let pools=randomize(groups.map(g=>randomize(g.filter(q=>seen.has(q.id)===already))).filter(g=>g.length))
 while(pools.length&&out.length<count){
  for(const p of pools){if(out.length>=count)break;out.push(p.pop())}
  pools=pools.filter(p=>p.length)
 }
 }
 return randomize(out)
}
function addAttempt(seen,errors,a){
 if(a.neutral)return
 let r=seen.get(a.questionId)||{total:0,n:0,correct:0}
 r.unsure=!!a.unsure
 r.last=Date.parse(a.at)||0
 r.score=a.points
 r.total+=a.points;r.n++;r.correct+=Number(a.correct)
 seen.set(a.questionId,r)
 if(a.points===1)errors.delete(a.questionId)
 else if([0,.2].includes(a.points))errors.add(a.questionId)
}
function analytics(attempts){
 const seen=new Map(),errors=new Set()
 for(const a of attempts)addAttempt(seen,errors,a)
 return {seen,errors}
}
function stats(qs,seen){
 let done=0,points=0,n=0,good=0
 for(const q of qs){let v=seen.get(q.id);if(v){done++;n+=v.n;points+=v.total;good+=v.correct}}
 return {done,count:qs.length,progress:qs.length?Math.round(done/qs.length*1000)/10:0,grade:n?20*points/n:null,mastery:n?Math.round(100*good/n):null}
}
// References to an option's letter or position depend on the source order.
const optionReference=/\b(?:propositions?|réponses?|items?|options?)\s+(?:[«“"']\s*)?[A-E](?![\p{L}\p{M}\p{N}_-])/iu
const relativeOption=/ci-dessus|précédentes?|toutes les autres|^[A-E] (et|ou) [A-E]/i
function order(q,official){
 const ids=q.propositions.map(p=>p.id)
 const dependsOnOrder=optionReference.test(q.enonce)||q.propositions.some(p=>optionReference.test(p.texte)||relativeOption.test(p.texte))
 return official||dependsOnOrder?ids:randomize(ids)
}
function summary(s){
 const a=Object.values(s.answers), n=a.length
 return {n,grade:n?20*a.reduce((sum,v)=>sum+v.points,0)/n:null,good:a.filter(v=>v.points===1).length,bad:a.filter(v=>!v.points).length,partial:a.filter(v=>v.points>0&&v.points<1).length}
}
function plan(pool,seen,errors,later,limit,now=Date.now()){
 const priority=q=>{
  const v=seen.get(q.id)
  if(!v)return later.has(q.id)?1:3
  const days=Math.max(0,(now-v.last)/86400000)
  if(errors.has(q.id))return 0
  if(v.unsure||later.has(q.id))return 1
  if(v.score<1||days>=7)return 2
  return 4
 }
 const groups=Array.from({length:5},()=>[])
 for(const q of pool)groups[priority(q)].push(q)
 return groups.flatMap((g,i)=>i===3?randomize(g):g.sort((a,b)=>(seen.get(a.id)?.last||0)-(seen.get(b.id)?.last||0))).slice(0,limit)
}
function misses(q,order,answer){
 return answer?order.filter(id=>q.reponsesCorrectes.includes(id)!==answer.selected.includes(id)):[]
}
return {plan,misses,select,addAttempt,analytics,stats,order,summary}
})()
if(typeof module!=='undefined')module.exports=Engine
