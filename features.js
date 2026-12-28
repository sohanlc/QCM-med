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
function reportOrder(q){
 return session?.ids[session.i]===q.id?session.orders[session.i]:q.propositions.map(p=>p.id)
}
function reportStatus(report){
 return accountSync.reportConfirmed(report)?'Envoi confirmé':'Envoi non confirmé'
}
function reportBadge(report){
 return `<span class="pill" data-report-question="${esc(report.id)}" aria-live="polite">${reportStatus(report)}</span>`
}
function reportPanel(id){
 const q=byId.get(id)
 if(!q)return toast('Question indisponible')
 const order=reportOrder(q)
 const report=state.reports?.find(x=>x.id===id)
 pop('Signaler une erreur',`<p>${esc(byId.get(id).enonce)}</p><label>Problème<select id="issueType">${opts(['Correction','Formulation','Image','Source','QRU ou QCM','Autre'],report?.type)}</select></label>
 <label>Élément concerné<select id="issueItem" aria-describedby="issuePreview"><option value="">Question entière</option>${order.map((key,i)=>`<option value="${esc(key)}" ${report?.item===key?'selected':''}>${'ABCDE'[i]} · ${esc(q.propositions.find(p=>p.id===key).texte)}</option>`).join('')}</select></label>
 <div id="issuePreview" role="status" aria-atomic="true"></div>
 <label>Précision facultative<textarea maxlength="800" rows="4" id="issueNote" placeholder="Indique le passage à vérifier.">${esc(report?.note)}</textarea></label>
 ${report?'<p>Version enregistrée · '+reportBadge(report)+'</p><small>Enregistrer remplacera le signalement de cette question sur cet appareil.</small>':''}
 <small>Après enregistrement sur cet appareil, QCMed tentera de transmettre le signalement à l’administrateur lors de la synchronisation. N’inclus aucune donnée personnelle ou médicale.</small>
 <small id="issueStatus" role="status"></small>
 ${btn('Enregistrer le signalement','saveIssue',id,'primary full')}${report?btn('Retirer de cet appareil','resolve',id,'full'):''}`)
 const select=$('#issueItem'),preview=$('#issuePreview')
 function previewItem(){
  const item=q.propositions.find(p=>p.id===select.value)
  if(!item){preview.textContent='';return}
  const letter='ABCDE'[order.indexOf(item.id)]
  const label=letter===item.id?'Proposition '+letter:'Proposition '+letter+' affichée · lettre d’origine '+item.id
  preview.innerHTML='<section><b>'+esc(label)+'</b><p>'+esc(item.texte)+'</p></section>'
 }
 select.addEventListener('change',previewItem)
 previewItem()
}
document.addEventListener('qcmed:reportsConfirmed',()=>{
 if(!modal.open)return
 for(const badge of modal.querySelectorAll('[data-report-question]')){
  const report=state.reports?.find(x=>x.id===badge.dataset.reportQuestion)
  if(!report)continue
  const label=reportStatus(report)
  if(badge.textContent!==label)badge.textContent=label
 }
})
function showReports(){
 const a=state.reports||[]
 pop('Mes signalements',a.length?'<p>« Envoi confirmé » indique que le serveur a accepté cette version depuis l’ouverture de la page. Après un rechargement, la confirmation attend la prochaine synchronisation.</p>'+btn('Exporter les signalements','exportIssues','','full')+a.map(x=>btn(`<div>${reportBadge(x)}<br><b>${esc(x.type)}${x.item?' · '+esc(byId.get(x.id)?.propositions.find(p=>p.id===x.item)?.texte):''} · ${esc(byId.get(x.id)?.cours)}</b><small>${esc(byId.get(x.id)?.enonce)}<br>${esc(x.note)}</small></div>›`,'report',x.id,'row')).join(''):'Aucun signalement enregistré sur cet appareil.')
}
function fileJSON(name,data){
 const el=document.createElement('a')
 el.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}))
 el.download=name+'-'+C.now().slice(0,10)+'.json';el.click();setTimeout(()=>URL.revokeObjectURL(el.href),30000)
}
function historyPanel(id){
 pop('Historique des corrections',(state.changes||[]).filter(x=>x.id===id).reverse().map(x=>`<section><b>${date(x.at)}</b><p>${x.changedKey?'Anciennes tentatives exclues des statistiques. La note d’origine reste visible dans l’historique.':x.before.mode&&x.before.mode!==x.after.mode?'Format de réponse corrigé. Les anciennes notes sont conservées.':'Question ou correction mise à jour.'}</p>${[x.before,x.after].map((v,i)=>`<h3>${i?'Après':'Avant'} · ${esc(v.answers.join(', '))}</h3>${v.stem?'<p>'+esc(v.stem)+'</p>'+v.items.map((t,i)=>'<small>'+'ABCDE'[i]+'. '+esc(t)+'</small>').join(''):''}<p>${esc(v.correction||v.why.map(t=>t.join(' · ')).join(' '))}</p><small>${esc(v.source)}</small>`).join('')}</section>`).join(''))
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
 case 'firstCopy':read('local','accountBackup').then(x=>x?fileJSON('QCMed-avant-compte',x):toast('Aucune copie avant transfert sur cet appareil.'));break
 case 'originalCopy':read('local','firstAccountCopy').then(x=>x?fileJSON('QCMed-premiere-copie',x):toast('Aucune copie antérieure sur cet appareil.'));break
 case 'syncNow':accountSync.sync();break
 case 'signOut':membership.logout();break
 case 'report':reportPanel(v);break
 case 'resolve':case 'saveIssue':{
 const note=$('#issueNote')
 if(!note||note.disabled)break
 const remove=a==='resolve'
 const items=(state.reports||[]).filter(x=>x.id!==v)
 if(!remove)items.unshift({id:v,revision:bankManifest.revision,item:$('#issueItem').value,note:note.value.trim(),type:$('#issueType').value,at:C.now()})
 $('#issueExit')?.remove()
 for(const field of [note,$('#issueItem'),$('#issueType'),$('#panel [data-a="saveIssue"]'),$('#panel [data-a="resolve"]')]){
  if(field)field.disabled=true
 }
 $('#issueStatus').textContent=remove?'Retrait en cours…':'Enregistrement sur cet appareil…'
 state.reports=items
 save().then(ok=>{
  // A storage error can replace this form with the recovery dialog.
  if(!ok||blocked||state.reports!==items)return
  if(modal.open&&$('#issueNote')!==note)return
  if(modal.open)modal.close()
  if(screen==='Révisions')go(screen)
  else if(session?.ids[session.i]===v){
   const button=$('#explain [data-a="report"]')
   if(button)button.textContent=remove?'Signaler une erreur':'Signalement enregistré'
  }
  toast(remove?'Retiré de cet appareil':navigator.onLine===false?
   'Enregistré sur cet appareil · Hors connexion, envoi en attente':
   'Enregistré sur cet appareil · Envoi à la synchronisation')
 })
 break}
 case 'reports':showReports();break
 case 'exportIssues':fileJSON('QCMed-signalements',(state.reports||[]).map(x=>({...x,source:byId.get(x.id)?.source,enonce:byId.get(x.id)?.enonce})));break
 case 'changes':historyPanel(v);break
 case 'install':if(installOffer){installOffer.prompt();installOffer=null}break
 case 'storage':showStorage();break
 case 'copies':listCopies();break
 case 'copyFile':exportCopy(v);break
 case 'checkBank':checkBank(true);break
 case 'resetList':wantedWeeks.clear();subject=week=search='';deep=false;go('Bibliothèque');break
 case 'rangeStep':chooseQuantity(+$('#count').value+Number(v));break
 case 'indexMore':showMatches(v);break
 default:return false
 }
 return true
}
