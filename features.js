'use strict'
let wantedWeeks=new Set(),pendingMock=null,installOffer=null,searchTimer=0
function weekLabel(){
 return wantedWeeks.size===0?'Toutes les semaines':wantedWeeks.size<3?[...wantedWeeks].sort().map(x=>'S'+x).join(' · '):wantedWeeks.size+' semaines'
}
function weeksPanel(){
 const values=uniq(current().map(wk).filter(Boolean)).sort((a,b)=>a-b)
 pop('Semaines de ronéo',values.length?`<p>Choisis une ou plusieurs semaines.</p><div class="weekset">${values.map(x=>`<label><input type="checkbox" value="${esc(x)}" ${wantedWeeks.has(x)?'checked':''}> S${esc(x)}</label>`).join('')}</div><div class="line">${btn('Toutes','weekReset')}${btn('Appliquer','weekApply','','primary')}</div>`:'Aucune semaine disponible.')
}
function paperList(){
 const available=current().filter(official),repetitions=Atelier.repeats(available)
 const overview=repetitions.length?`<details><summary>Questions répétées sur plusieurs années · ${repetitions.length}</summary><small>Mêmes énoncés et propositions, même matière. Les reformulations ne sont pas comptées.</small>${repetitions.map(x=>`<p><b>${esc(x.subject)} · ${esc([...x.years].sort().join(' · '))}</b><br>${esc(x.stem)}</p>`).join('')}</details>`:''
 pop('Annales et examens blancs',available.length?`${overview}<p>Refais un sujet dans l’ordre original ou entraîne-toi avec les questions de cours de la même matière.</p>${available.map(c=>{
 let t=Study.themes(c)
 return `<section><b>${esc(c.nom)}</b><small>${c.questions.length} questions dont ${c.questions.filter(unique).length} QRU</small><div class="tools">${btn('Sujet original','paper',c.id,'primary')}${c.custom?'':btn('Examen blanc','mock',c.id)}</div>${t.length?`<details><summary>Thèmes du sujet</summary><small>Classement indicatif des questions de janvier 2026. Classement limité à cette session.</small>${t.map((a,i)=>btn(`<div>${esc(a.label)}<small>${a.ids.length} question(s) · ${pc(Math.round(100*a.ids.length/c.questions.length))}</small>${meter(100*a.ids.length/c.questions.length)}</div>›`,'themeRun',c.id+'|'+i,'row')).join('')}</details>`:''}</section>`
 }).join('')}`:'Aucun sujet disponible pour ce semestre.')
}
function mockPanel(c){
 const items=Study.mock(c,current(),seen,E),n=items.filter(unique).length,officialCount=c.questions.filter(unique).length
 pendingMock=items
 pop('Examen blanc',`<h3>${esc(c.matiere)}</h3><p>${items.length} questions de cours · ${n} QRU et ${items.length-n} QCM. Aucune question d’annale.</p>
 ${n!==officialCount||items.length!==c.questions.length?`<p>Le sujet de référence comporte ${officialCount} QRU sur ${c.questions.length}. La banque de cours ne permet pas de reproduire exactement cette répartition sans doublons.</p>`:'<p>Même nombre de QCM et de QRU que le sujet de référence. Les thèmes peuvent différer.</p>'}
 <label>Chronomètre en minutes<input type="number" min="0" max="600" step="1" value="0" id="mockTime"></label><small>0 pour désactiver le chrono. Durée officielle non indiquée.</small>${btn('Démarrer l’examen','mockStart','','primary full',items.length?'':'disabled')}`)
}
function reportPanel(id){
 const report=state.reports?.find(x=>x.id===id)
 pop('Signaler une erreur',`<p>${esc(byId.get(id).enonce)}</p><label>Problème<select id="issueType">${opts(['Correction','Formulation','Image','Source','QRU ou QCM','Autre'],report?.type)}</select></label>
 <label>Précision facultative<textarea maxlength="800" rows="4" id="issueNote" placeholder="Indique le passage à vérifier.">${esc(report?.note)}</textarea></label>
 <small>Enregistré sur cet appareil. Tu peux exporter tes signalements depuis Mes révisions, sans transmettre tes notes.</small>
 ${btn('Enregistrer','saveIssue',id,'primary full')}${report?btn('Marquer comme résolu','resolve',id,'full'):''}`)
}
function showReports(){
 const a=state.reports||[]
 pop('Mes signalements',a.length?btn('Exporter les signalements','exportIssues','','full')+a.map(x=>btn(`<div><b>${esc(x.type)} · ${esc(byId.get(x.id)?.cours)}</b><small>${esc(byId.get(x.id)?.enonce)}<br>${esc(x.note)}</small></div>›`,'report',x.id,'row')).join(''):'Aucun signalement en attente.')
}
function fileJSON(name,data){
 const el=document.createElement('a')
 el.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}))
 el.download=name+'-'+C.now().slice(0,10)+'.json';el.click();setTimeout(()=>URL.revokeObjectURL(el.href),30000)
}
function historyPanel(id){
 pop('Historique des corrections',(state.changes||[]).filter(x=>x.id===id).reverse().map(x=>`<section><b>${date(x.at)}</b><p>${x.changedKey?'Anciennes tentatives exclues des statistiques. La note d’origine reste visible dans l’historique.':'Explication ou source mise à jour.'}</p>${[x.before,x.after].map((v,i)=>`<h3>${i?'Après':'Avant'} · ${esc(v.answers.join(', '))}</h3><p>${esc(v.correction||v.why.map(t=>t.join(' · ')).join(' '))}</p><small>${esc(v.source)}</small>`).join('')}</section>`).join(''))
}
function issueButtons(q){
 const flagged=state.reports?.some(x=>x.id===q.id)
 return `<div class="tools">${btn(flagged?'Signalement enregistré':'Signaler une erreur','report',q.id,'plain')}${state.changes?.some(x=>x.id===q.id)?btn('Question corrigée · Historique','changes',q.id):''}</div>`
}
function installHelp(){
 const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1
 const android=/Android/.test(navigator.userAgent)
 let standalone=window.matchMedia('(display-mode: standalone)').matches||navigator.standalone
 const help=apple?'Dans Safari, appuie sur Partager, puis « Sur l’écran d’accueil » et « Ajouter ».':android?'Dans Chrome, ouvre le menu ⋮ et choisis « Ajouter à l’écran d’accueil » puis « Installer ».':'Dans Chrome ou Edge, utilise l’icône d’installation dans la barre d’adresse si elle apparaît. Sur Mac, Safari propose aussi Fichier puis « Ajouter au Dock ».'
 return standalone?'QCMed est déjà ouvert en mode application.':help+(installOffer?btn('Installer QCMed','install','','full'):'')
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installOffer=e})
function maintenance(){
 return `<section><h2>Sauvegardes et accès hors connexion</h2>
 <p id="offlineInfo">Les questions sont conservées sur cet appareil. Les explications détaillées disponibles sont intégrées à QCMed. ChatGPT nécessite une connexion.</p>
 <div class="tools">${btn('Vérifier le stockage','storage')}${btn('Vérifier les mises à jour','checkBank')}${btn('Sauvegardes de secours','copies')}</div>
 <small>Un export dans tes fichiers protège aussi contre la suppression des données du navigateur.</small></section>`
}
function specialAction(a,v){
 switch(a){
 case 'weeks':weeksPanel();break
 case 'weekReset':case 'weekApply':
 wantedWeeks=new Set(a==='weekReset'?[]:[...document.querySelectorAll('.weekset input:checked')].map(e=>e.value))
 modal.close();$('#weeksBtn').textContent=weekLabel();list();break
 case 'papers':paperList();break
 case 'mock':mockPanel(current().find(c=>c.id===v));break
 case 'mockStart':if($('#mockTime').reportValidity()){const items=pendingMock;pendingMock=null;if(items)start(items,true,+$('#mockTime').value)}break
 case 'themeRun':{const [key,i]=v.split('|'),c=current().find(c=>c.id===key);configure([c],'all',false,false,new Set(Study.themes(c)[i].ids));break}
 case 'firstCopy':read('local','firstAccountCopy').then(x=>x?fileJSON('QCMed-avant-compte',x):toast('Aucune copie avant transfert sur cet appareil.'));break
 case 'copyAccount':{const tab=window.open('https://qcmed-signalements.mossy-squid-4659.chatgpt.site/study/index.html?receive=1','_blank');if(tab)offerCopy(tab);else toast('Autorise les nouveaux onglets ou passe par ton compte QCMed.');break}
 case 'report':reportPanel(v);break
 case 'resolve':case 'saveIssue':{
 const items=(state.reports||[]).filter(x=>x.id!==v)
 if(a==='saveIssue')items.unshift({id:v,note:$('#issueNote').value.trim(),type:$('#issueType').value,at:C.now()})
 state.reports=items;save();modal.close()
 if(screen==='Révisions')go(screen)
 else if(session){const y=view.scrollTop;drawAnswers();view.scrollTop=y}
 toast(a==='resolve'?'Signalement résolu':'Signalement enregistré sur cet appareil');break}
 case 'reports':showReports();break
 case 'exportIssues':fileJSON('QCMed-signalements',(state.reports||[]).map(x=>({...x,source:byId.get(x.id)?.source,enonce:byId.get(x.id)?.enonce})));break
 case 'changes':historyPanel(v);break
 case 'install':if(installOffer){installOffer.prompt();installOffer=null}break
 case 'storage':showStorage();break
 case 'copies':listCopies();break
 case 'copyFile':exportCopy(v);break
 case 'checkBank':checkBank(true);break
 case 'resetList':wantedWeeks.clear();subject=week=search='';deep=false;go('Bibliothèque');break
 case 'rangeStep':{const el=$('#count');el.value=+el.value+Number(v);update(false);break}
 case 'indexMore':showMatches(v);break
 default:return false
 }
 return true
}



// Copies are opt-in. The original profile remains usable without an account.
function offerCopy(target){
 const origin='https://qcmed-signalements.mossy-squid-4659.chatgpt.site'
 let sent=false,offered=false
 const stop=()=>{clearInterval(check);window.removeEventListener('message',receive)}
 function receive(e){
  if(e.origin!==origin||e.source!==target)return
  if(e.data?.action==='copy-done'&&sent){
   stop();pop('Copie terminée','<p>Les données d’origine restent accessibles ici.</p>');return
  }
  if(e.data?.action!=='copy-ready'||offered||!readyApp||blocked)return
  offered=true
  pop('Copier ma progression',`<p>Compte destinataire <b>${esc(e.data.name)}</b></p><p>${state.attempts.length} réponses · ${state.runs.length} séances · ${state.fav.length} favoris · ${state.later.length} à revoir · ${state.reports?.length||0} signalements</p><p>Vérifie que ce compte est le tien. Les résultats de la banque commune seront synchronisés. L’administrateur recevra les signalements. Les séances en cours et cours personnels seront copiés localement. Les documents joints restent ici.</p><button class="primary full" id="sendPrivate">Copier sans supprimer</button>${btn('Annuler','close','','full')}`)
  $('#sendPrivate').onclick=async()=>{
   try{
    if(target.closed||blocked)throw Error()
    $('#sendPrivate').disabled=true
    const raw=structuredClone({format:'qcmed-beta-2',state,custom:courses.filter(c=>c.custom)})
    const t=db.transaction('local','readwrite'),o=t.objectStore('local'),done=completed(t)
    const exists=o.getKey('firstAccountCopy')
    exists.onsuccess=()=>{if(exists.result===undefined)o.add(raw,'firstAccountCopy')}
    await done
    target.postMessage({action:'copy-profile',raw},origin)
    sent=true
    pop('Copie préparée','<p>Reviens dans ton compte QCMed pour valider la fusion. Les données de cet appareil sont conservées.</p>')
   }catch{pop('Copie interrompue','<p>Les données restent ici. Tu peux conserver une copie dans Fichiers.</p>'+btn('Exporter ma sauvegarde','export'))}
  }
 }
 window.addEventListener('message',receive)
 const check=setInterval(()=>{
  if(target.closed)return stop()
  if(!offered&&readyApp&&!blocked)target.postMessage({action:'copy-check'},origin)
 },650)
 setTimeout(stop,600000)
}
if(location.hash==='#qcmed-copy'&&window.opener)offerCopy(window.opener)
