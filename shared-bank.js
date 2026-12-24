/* QCM Médecine V1.5 : bibliothèque commune, sans données personnelles. */
(function(root){
  'use strict';
  function merge(core,local,incoming,revision=null){
    if(local.active)throw Error('Terminez la séance en cours avant de mettre à jour la bibliothèque.');
    if(!Array.isArray(incoming)||!incoming.length)throw Error('Bibliothèque commune vide ou invalide.');
    const owners=new Map(), incomingIds=new Set(), courseIds=new Set();
    for(const c of local.courses)for(const q of c.questions)owners.set(q.id,c.id);
    for(const a of local.attempts)if(!owners.has(a.questionId))owners.set(a.questionId,a.courseId);
    const merged=local.courses.slice(), positions=new Map(merged.map((c,i)=>[c.id,i])), date=core.now();
    let added=0;
    for(const raw of incoming){
      if(!raw||typeof raw!=='object')throw Error('Cours commun invalide.');
      const v=core.validateBank({version:1,cours:raw,questions:raw.questions});
      if(v.errors.length)throw Error(v.errors[0]);
      const c=v.course;
      if(courseIds.has(c.id))throw Error('Cours en doublon : '+c.id);
      courseIds.add(c.id);
      for(const q of c.questions){
        if(incomingIds.has(q.id))throw Error('Question en doublon : '+q.id);
        incomingIds.add(q.id);
        if(owners.has(q.id)&&owners.get(q.id)!==c.id)throw Error('Identifiant déjà utilisé dans un autre cours : '+q.id);
      }
      const i=positions.get(c.id);
      if(i===undefined){merged.push({...c,importedAt:date,updatedAt:date});added+=c.questions.length;}
      else{
        const old=merged[i],ids=new Set(old.questions.map(q=>q.id));
        const extra=c.questions.filter(q=>!ids.has(q.id)).map(q=>({...q,ue:old.ue,matiere:old.matiere,cours:old.nom}));
        if(old.questions.length+extra.length>20000)throw Error('Trop de questions dans '+old.nom);
        if(extra.length){merged[i]={...old,questions:[...old.questions,...extra],updatedAt:date};added+=extra.length;}
      }
      for(const q of c.questions)owners.set(q.id,c.id);
    }
    return {next:{...local,courses:merged,...(revision===null?{}:{sharedBankVersion:revision})},added};
  }
  async function getJson(path,timeout,optional=false){
    const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),timeout);
    try{
      const r=await fetch('./'+path,{cache:'no-store',signal:ctrl.signal});
      if(optional&&r.status===404)return null;
      if(!r.ok)throw Error('Fichier indisponible : '+path);
      if(!path.endsWith('.gz'))return await r.json();
      const bytes=new Uint8Array(await r.arrayBuffer());
      // Certains serveurs décompressent déjà le contenu HTTP.
      if(bytes[0]!==31||bytes[1]!==139)return JSON.parse(new TextDecoder().decode(bytes));
      if(typeof DecompressionStream!=='function')throw Error('Votre navigateur ne prend pas en charge les banques compressées.');
      return await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
    }finally{clearTimeout(timer);}
  }
  async function fetchBank(local,onProgress=()=>{}){
    if(local.active)return {status:'active'};
    if(typeof navigator!=='undefined'&&navigator.onLine===false)return {status:'offline'};
    const m=await getJson('banque-p2-index.json',6000,true);
    if(!m)return {status:'unpublished'};
    if(m.format!=='qcm-shared-bank'||m.version!==1||typeof m.revision!=='string'||!m.revision||!Array.isArray(m.parts)||!m.parts.length||m.parts.length>100||!Number.isInteger(m.courses)||!Number.isInteger(m.questions))throw Error('Index de bibliothèque invalide.');
    if(local.sharedBankVersion===m.revision&&local.courses.length>=m.courses&&local.courses.reduce((n,c)=>n+c.questions.length,0)>=m.questions)return {status:'current'};
    const incoming=[],names=new Set();
    for(let i=0;i<m.parts.length;i++){
      const p=m.parts[i];
      if(!p||typeof p.file!=='string'||!/^banque-p2-\d{2,3}\.json(?:\.gz)?$/.test(p.file)||names.has(p.file)||!Number.isInteger(p.courses)||!Number.isInteger(p.questions))throw Error('Index de fichiers invalide.');
      names.add(p.file);onProgress(i+1,m.parts.length);
      const part=await getJson(p.file,120000,true);
      if(!part)return {status:'unpublished'};
      if(part.format!=='qcm-shared-bank-part'||part.version!==1||part.revision!==m.revision||!Array.isArray(part.courses)||part.courses.length!==p.courses||part.courses.reduce((n,c)=>n+(Array.isArray(c?.questions)?c.questions.length:0),0)!==p.questions)throw Error('Fichier incomplet : '+p.file);
      incoming.push(...part.courses);
    }
    if(incoming.length!==m.courses||incoming.reduce((n,c)=>n+(Array.isArray(c?.questions)?c.questions.length:0),0)!==m.questions)throw Error('Bibliothèque incomplète.');
    return {status:'available',courses:incoming,revision:m.revision};
  }
  const api={merge,fetchBank};
  if(typeof module!=='undefined'&&module.exports){module.exports=api;return;}
  root.QCMShared=api;
  if(typeof C==='undefined'||typeof render!=='function'||typeof renderLibrary!=='function'||typeof action!=='function'||typeof showImport!=='function'||typeof write!=='function')return;
  let started=false,inFlight=false,progress='',pendingShared=null;
  function displayProgress(message){
    progress=message;
    const old=view.querySelector('#shared-bank-status');
    if(!message){old?.remove();return;}
    if(route!=='library')return;
    const el=old||document.createElement('div');
    el.id='shared-bank-status';el.className='notice';el.setAttribute('role','status');el.textContent=message;
    if(!old)view.prepend(el);
  }
  async function sync(manual=false){
    if(!state||inFlight||busy)return;
    if(state.active){if(manual)toast('Terminez la séance avant d’actualiser la bibliothèque.');return;}
    if(navigator.onLine===false){if(manual)toast('Reconnectez-vous pour récupérer la banque commune.');return;}
    inFlight=true;busy=true;
    let resultMessage='';
    try{
      if(!state.courses.length||manual)displayProgress('Recherche de la bibliothèque commune…');
      const b=await fetchBank(state,(i,total)=>displayProgress('Téléchargement de la banque commune : '+i+' / '+total+'…'));
      if(b.status==='available'){
        const expected=state.revision||0;
        const plan=merge(C,state,b.courses,b.revision);
        await write(plan.next,expected);state=plan.next;
        resultMessage=plan.added?plan.added+' question(s) de la banque commune ajoutée(s).':(manual?'Bibliothèque déjà complète.':'');
        if(route==='setup')config=null;
        render();
      }else if(manual){resultMessage=b.status==='current'?'La banque commune est à jour.':b.status==='unpublished'?'La banque commune n’est pas encore publiée.':'Bibliothèque non actualisée.';}
    }catch(e){resultMessage='Banque commune non actualisée : '+(e.message||'connexion indisponible')+'. Les données locales sont intactes.';}
    finally{inFlight=false;busy=false;displayProgress('');if(resultMessage)toast(resultMessage);}
  }
  const oldRenderLibrary=renderLibrary;
  renderLibrary=function(...args){
    const ret=oldRenderLibrary.apply(this,args);
    const actions=view.querySelector('.head .actions');
    if(actions){const el=document.createElement('button');el.type='button';el.className='btn small ghost';el.dataset.action='sync-shared-bank';el.textContent='Actualiser la banque commune';actions.appendChild(el);}
    if(progress)displayProgress(progress);
    return ret;
  };
  const oldRender=render;
  function startOnce(){if(!started){started=true;Promise.resolve().then(()=>sync(false));}}
  render=function(...args){const ret=oldRender.apply(this,args);startOnce();return ret;};
  if(state&&document.querySelector('#nav')?.children.length){render();}
  const oldSettings=renderSettings;
  renderSettings=function(...args){
    const ret=oldSettings.apply(this,args),sub=view.querySelector('.head .subtitle');
    if(sub)sub.textContent='Version 1.5 · Résultats et réglages conservés sur cet appareil. La bibliothèque commune est actualisée à l’ouverture.';
    return ret;
  };
  const oldShowImport=showImport;
  showImport=function(raw){
    pendingShared=null;
    if(raw?.format!=='qcm-medecine-backup')return oldShowImport(raw);
    if(lockManagement())return;
    if(raw.version!==1||!raw.data||!Array.isArray(raw.data.courses))throw Error('Format de sauvegarde invalide.');
    const plan=merge(C,state,raw.data.courses);
    pendingShared={...plan,expected:state.revision||0};
    showModal('<h2 id="modal-title">Importer la bibliothèque complète</h2><p>'+plan.added+' nouvelle(s) question(s). Les cours existants, les résultats et le barème de cet appareil restent conservés. Les résultats présents dans le fichier ne seront pas importés.</p><div class="actions">'+btn('Annuler','close')+btn('Ajouter les questions','commit-shared-import','primary',plan.added?'':'disabled')+'</div>');
  };
  async function commitShared(){
    if(!pendingShared||!pendingShared.added||busy||lockManagement())return;
    busy=true;
    try{
      const p=pendingShared;
      if((state.revision||0)!==p.expected)throw Error('La bibliothèque a changé. Réimportez le fichier.');
      await write(p.next,p.expected);state=p.next;pendingShared=null;
      closeModal();filters={text:'',ue:'',matiere:''};go('library');toast(p.added+' question(s) ajoutée(s).');
    }catch(e){toast(e.message||'Import impossible.');}finally{busy=false;}
  }
  const oldAction=action;
  action=async function(el){
    if(el.dataset.action==='sync-shared-bank')return sync(true);
    if(el.dataset.action==='commit-shared-import')return commitShared();
    if(el.dataset.action==='close')pendingShared=null;
    return oldAction(el);
  };
})(typeof globalThis!=='undefined'?globalThis:this);
