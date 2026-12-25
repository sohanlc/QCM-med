'use strict'
// Numérotation continue dans chaque sujet de janvier 2026, tous blocs confondus.
const Study=(()=>{
 const topics={
 cardio:{
 'Histologie et lésions vasculaires':'1-5',
 'Imagerie cardiaque':'6-7 43-45',
 'Douleur, dyspnée et examen clinique':'8-12 42 56-57',
 'Embryologie cardiaque':'13-16',
 'Conduction, ECG et troubles du rythme':'17-27',
 'Physiologie et métabolisme du cœur':'28-29 40 46-48',
 'Anatomie et valves':'30-33 52 55',
 'Vaisseaux, thrombose et coagulation':'34-39 53-54',
 'Prévention et biomarqueurs':'41 49-51'},
 neuro:{
 'Optique et réfraction':'1-2',
 'Audition et équilibre':'3-4 20-24',
 'Langage et cognition':'5 8 38-39 41-42',
 'Neurodéveloppement':'6-7',
 'Migraine':'9',
 'Sémiologie psychiatrique':'10-19',
 'Motricité et voies sensitives':'25-29 44-45',
 'Nerfs crâniens et diplopie':'30-32',
 'Système nerveux végétatif':'33',
 'Embryologie nerveuse':'34-37',
 'Examen neurologique':'40 43',
 'Neuroanatomie':'46-51'},
 dermato:{
 'Lésions élémentaires et sémiologie':'1-3 9-14 20-23 44',
 'Immunité cutanée':'4-8 33',
 'Prurit, purpura et diagnostic':'15-19',
 'Flore et infections':'24-27',
 'Tumeurs cutanées':'28-30 39-40',
 'Histologie et vascularisation':'31-32 34-36',
 'Ulcères, cicatrisation et plaies':'37-38 41-43 47',
 'Thermorégulation':'45-46'},
 biopath:{
 'Cas digestif et prélèvements':'1-5',
 'Lésions, dépôts et amylose':'6-10',
 'Tumeurs, pseudo-tumeurs et marqueurs':'11-20',
 'Infection, inflammation et fibrose':'21-25',
 'Greffe et rejet':'26-28',
 'Cancérogenèse et génétique':'29-36',
 'Traitement des prélèvements':'37-39',
 'Tumeurs gynécologiques et sarcomes':'40-45'}
 }
 function themes(c){
  if(!c.id.startsWith('p2-annales-2026-'))return []
  const data=topics[c.id.split('-').pop()]||{}
  return Object.entries(data).map(([label,seq])=>{
    let ids=seq.split(' ').flatMap(range=>{
     let [a,b=a]=range.split('-').map(Number)
     return c.questions.slice(a-1,b).map(q=>q.id)
    })
    return {label,ids,seq}
  }).sort((a,b)=>b.ids.length-a.ids.length)
 }
 const single=q=>q.modeReponse==='unique'||q.type==='unique'
 const eligible=c=>!/\bhors\s+(?:examen|programme|partiel)\b/i.test(c.nom)
 function mock(c,bank,seen,E){
  const pool=bank.filter(x=>x.matiere===c.matiere&&eligible(x)&&!x.custom&&!/annales?/i.test(x.id+' '+x.nom))
  const out=[]
  for(const kind of [true,false]){
   let n=c.questions.filter(q=>single(q)===kind).length
   const groups=pool.map(x=>x.questions.filter(q=>single(q)===kind))
   out.push(...E.select(groups,n,seen))
  }
  const used=new Set(out.map(q=>q.id))
  if(out.length<c.questions.length)out.push(...E.select(pool.map(x=>x.questions.filter(q=>!used.has(q.id))),c.questions.length-out.length,seen))
  return E.select([out],out.length,new Set())
 }
 function delta(old,next,m){
  const incoming=new Map(),courseIds=new Set(),diff=[]
  if(next.length!==m.courses)throw Error('Nombre de cours incorrect')
  for(const c of next){
   if(courseIds.has(c.id))throw Error('Cours en double')
   courseIds.add(c.id)
   for(const q of c.questions){if(incoming.has(q.id))throw Error('Question en double');incoming.set(q.id,{c,q})}
  }
  if(incoming.size!==m.questions)throw Error('Mise à jour incomplète')
  const compact=q=>({correction:q.correction,source:q.source,answers:q.reponsesCorrectes,why:q.propositions.map(p=>[p.id,p.explication])})
  const stable=q=>JSON.stringify([q.enonce,q.modeReponse,q.type,q.propositions.map(p=>[p.id,p.texte])])
  for(const c of old){
    if(c.custom){
      if(courseIds.has(c.id)||c.questions.some(q=>incoming.has(q.id)))throw Error('Conflit avec un cours personnel')
      continue
    }
    for(const q of c.questions){
     const x=incoming.get(q.id)
     if(!x||c.id!==x.c.id||(c.sem||1)!==(x.c.sem||1)||stable(q)!==stable(x.q))throw Error('Question déplacée ou modifiée. Banque précédente conservée.')
     const before=compact(q),after=compact(x.q)
     if(JSON.stringify(before)!==JSON.stringify(after))diff.push({id:q.id,before,after,changedKey:[...before.answers].sort().join()!==[...after.answers].sort().join()})
    }
  }
  return diff
 }
 return {themes,single,eligible,mock,delta}
})()
if(typeof module!=='undefined')module.exports=Study

