import {day,iso,wd} from '../engine/index.mjs'
const aliases={
 "p2-s44-tumeurs-cutanees": "tumeur",
 "p2-s41-pediatrie": "pediatr",
 "p2-s42-histologie-cutanee": "histo.*cutan",
 "p2-annales-2026-cardio": "-",
 "p2-s45-semiologie-neuro1": "semio.*neurolog",
 "p2-s42-atherosclerose": "athero",
 "p2-s41-sraa": "angiotensine",
 "p2-s43-radiotraceurs-applications": "radiotraceur.*application",
 "p2-annales-2026-neuro": "-",
 "p2-s41-mvte": "thromboemboli",
 "p2-s43-ic": "\\bic\\b|insuffisance cardiaque",
 "p2-s38-consultation": "consultation.*1",
 "p2-s46-arythmies": "!",
 "p2-annales-2026-dermato": "-",
 "p2-s48-pharmacologie": "pharmaco.*cardio",
 "p2-annales-2026-biopath": "-",
 "p2-s43-nucleaire": "imagerie nucleaire",
 "p2-s39-somesthesie": "somesthes",
 "p2-s38-macules": "macule",
 "p2-s42-tronc-cerebral": "tronc cerebral|\\btc\\b",
 "p2-s37-traceurs": "traceur.*radiotrac",
 "p2-s40-immunite": "immu.*peau",
 "p2-s40-irm": "irm",
 "p2-s41-cerveau": "cerveau",
 "p2-s46-audition": "fonctionnelle.*audition",
 "p2-s39-consultation": "!",
 "p2-s39-nerfs-craniens": "nerfs cran",
 "p2-s41-semiologie-vasculaire": "arterielle.*veineuse",
 "p2-s38-histologie-cardio": "histo.*coeur",
 "p2-s43-oculomotricite": "oculomotric",
 "p2-s44-imagerie-cerveau": "imagerie.*cerveau",
 "p2-s43-maladies-bulleuses": "bulleuse",
 "p2-s40-embryologie-encephale": "encephale",
 "p2-s40-embryologie-moelle": "spina",
 "p2-s48-cardiologie-isotopique": "isotop",
 "p2-s45-examen-coeur": "exam.*coeur",
 "p2-s45-peau-uv": "peau.*uv",
 "p2-s48-attention-executif": "attentionnelle",
 "p2-s45-exanthemes": "exantheme",
 "p2-s39-electrophysiologie": "couplage.*excitation",
 "p2-s44-valves": "valve",
 "p2-s47-vestibulaire": "vestibulaire",
 "p2-s43-lesions-elementaires": "vesicule",
 "p2-s38-scanner": "scanner",
 "p2-s46-biophysique-audition": "biophys.*audition",
 "p2-s44-radioprotection": "!",
 "p2-s40-physiologie-vasculaire": "physio.*vascul",
 "p2-s42-echographie": "ultrason",
 "p2-s46-ecg": "ecg",
 "p2-s37-motricite": "motricite",
 "p2-s37-physiologie-cutanee": "intro",
 "p2-s44-effets-rayonnements": "ionisant",
 "p2-s43-annexes-cutanees": "annexe",
 "p2-s45-topographie": "topogra",
 "p2-s47-glandes-sudoripares": "glande.*sudor",
 "p2-s46-cognition": "fonctions cognitives",
 "p2-s38-prurit": "prurit",
 "p2-s44-moelle": "moelle",
 "p2-s47-metabolisme-myocarde": "metabolisme",
 "p2-s47-cicatrisation": "cicatrisation.*normale",
 "p2-s45-cheveux-ongles": "cheveux",
 "p2-s40-maladie-coronaire": "coronaire",
 "p2-s40-nerfs-craniens": "!",
 "p2-s42-radiologie": "conventionnelle",
 "p2-s47-exploration-audition": "!",
 "p2-s49-flore": "flore",
 "p2-s39-conduction": "conduction",
 "p2-s45-vascularisation": "!",
 "p2-s37-anatomie-cardio": "anat.*cardio",
 "p2-s47-semiologie-audition": "semio.*audition",
 "p2-s46-tca": "alimentaire",
 "p2-s48-imagerie-cardiaque": "thoracique",
 "p2-s38-imagerie": "formation.*imagerie",
 "p2-s44-marqueurs": "marqueur",
 "p2-s48-memoire": "memoire",
 "p2-s49-doppler": "doppler",
 "p2-s40-hemostase": "hemostase",
 "p2-s42-cervelet": "cervelet",
 "p2-s45-semiologie-neuro2": "semio.*neurolog",
 "p2-s47-echo-cardiaque": "echo.*sain",
 "p2-s50-anticonvulsivants": "anticonvuls",
 "p2-s49-tnd": "neurodevelop",
 "p2-s45-comas-syncopes": "semio.*cognitive",
 "p2-s50-antithromb": "antithrom",
 "p2-s43-sclerose-ulceres": "sclerose",
 "p2-s49-humeur": "humeur",
 "p2-s50-anxieux": "anxieux",
 "p2-s50-emb1": "embryo.*coeur 1",
 "p2-s43-thromboses-suite": "thrombose",
 "p2-s49-psychiatrie": "psychiatr",
 "p2-s50-emb2": "embryo.*coeur 2",
 "p2-s50-antimigraineux": "migraine",
 "p2-s39-radiologie-interventionnelle": "-",
 "p2-s50-desorganisation": "desorganisation",
 "p2-s50-delire": "delirant",
 "p2-s50-suicide": "suicide",
 "p2-s46-addictions": "!",
 "p2-s51-signes-cardio-1": "interrogatoire",
 "p2-s51-signes-cardio-2": "interrogatoire",
 "p2-s51-psychotropes-1": "psychotrope",
 "p2-s51-psychotropes-2": "psychotrope"
}
const norm=v=>String(v||'').toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'').replaceAll('œ','oe').replace(/[^a-z0-9]+/g,' ').trim()
export const eligible=a=>a.nom&&a.matiere&&a.origin!=='annale'&&!/\bannales?\b|hors (programme|examen)/.test(norm(a.id+' '+a.nom))
const week=a=>Number(a.week||a.id.match(/-s(\d{1,2})-/i)?.[1]||0)
const title=c=>norm(c.title.replace(/^S\d{1,2}\s*/i,''))
export function arrival(a,n){
 const w=week(a),thu=n-wd(n)+3
 if(!w||w<1||w>53)return iso(thu)
 const years=[-1,0,1].map(k=>Number(iso(n).slice(0,4))+k)
 const options=years.map(y=>day(y+'-01-04')).map(j=>j-wd(j)+3+7*(w-1)).sort((a,b)=>Math.abs(a-thu)-Math.abs(b-thu))
 return iso(options[0])
}
function subject(s,a){
 const t=norm(a.matiere)
 return s.subjects.find(x=>t===norm(x.name))||s.subjects.find(x=>norm(x.name).length>=4&&t.startsWith(norm(x.name)))
}
export function addFromBank(s,a,n){
 const sub=subject(s,a),name=sub?.name||a.matiere
 if(!sub)s.subjects.push({name,colorName:'Gris clair',importance:1,semester:a.sem===2?'S4':'S3'})
 const history=s.courses.filter(c=>c.subjectName===name&&!c.archived&&!c.generated).map(c=>c.durationMinutes).sort((a,b)=>a-b)
 const learned=history.length>=3&&s.prefs?.learn!==false?history[Math.floor((history.length-1)/2)]:0
 const durationMinutes=s.prefs?.durations?.[name]||learned||s.settings.duration
 const id=s.courses.reduce((i,c)=>Math.max(i,c.id),0)+1
 s.courses.push({id,title:a.nom,subjectName:name,durationMinutes,addedDate:s.prefs?.useWeek?arrival(a,n):iso(s.prefs?.fresh?n:n-wd(n)+3),links:[a.id],generated:true,bankSemester:a.sem||1})
 return id
}
export function syncBank(s,bank,n){
 const changes={added:[],linked:[],pending:[],changed:false}
 const seen=new Set(s.processed||[]),linked=new Set(s.courses.flatMap(c=>c.links||[]))
 for(const a of bank.filter(eligible)){
  if(seen.has(a.id))continue
  if(linked.has(a.id)){seen.add(a.id);continue}
  const name=subject(s,a)?.name||a.matiere
  if(s.prefs?.excluded?.includes(name))continue
  const tag=Object.hasOwn(aliases,a.id)?aliases[a.id]:null
  const candidates=s.courses.filter(c=>c.subjectName===name&&(!c.bankSemester||c.bankSemester===(a.sem||1)))
  const exact=candidates.filter(c=>title(c)===norm(a.nom))
  const possible=exact.length?exact:candidates.filter(c=>tag&&tag!=='!'&&tag!=='-'&&Number(c.title.match(/^S(\d+)/i)?.[1])===week(a)&&new RegExp(tag).test(title(c)))
  if(possible.length===1&&!possible[0].archived&&!possible[0].manualLinks){
   const c=possible[0]
   if(!c.links?.length||c.autoLinks){
    c.links=[...new Set([...(c.links||[]),a.id])];c.autoLinks=true
    changes.linked.push(a.id);seen.add(a.id);continue
   }
  }
  if(possible.length||tag||s.prefs?.autoAdd===false){changes.pending.push(a);continue}
  const similar=candidates.some(c=>{
   const t=title(c),u=norm(a.nom)
   return t.length>6&&u.length>6&&(t.includes(u)||u.includes(t))
  })
  if(similar){changes.pending.push(a);continue}
  changes.added.push(addFromBank(s,a,n));seen.add(a.id)
 }
 changes.changed=seen.size!==(s.processed||[]).length
 s.processed=[...seen]
 return changes
}
