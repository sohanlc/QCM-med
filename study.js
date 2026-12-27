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
 // Only explicitly reviewed revisions may change a stem or the response mode.
 const revisions=new Map(Object.entries({"p2-s40-irm-v20-012":[["Concernant la latéralisation du langage :","multiple","multiple",[["A","L'activation montrée dans l'exemple se situe dans l'aire de Broca droite."],["B","Les tâches de langage doivent être effectuées uniquement après la sortie de l'IRM."],["C","La dominance gauche reste majoritaire chez les gauchers."],["D","La dominance gauche concerne environ 98 % des droitiers."],["E","La dominance droite est majoritaire chez les gauchers."]]],["En IRM fonctionnelle, un patient doit penser successivement à des fleurs, à un immeuble puis à une voiture. Selon le cours, quelles propositions sur cette épreuve et la latéralisation du langage sont exactes ?","multiple","multiple",[["A","Chez un patient dont le langage est latéralisé à gauche, l’aire de Broca dominante se situe à droite."],["B","Les tâches de langage doivent être effectuées uniquement après la sortie de l'IRM."],["C","La dominance gauche reste majoritaire chez les gauchers."],["D","La dominance gauche concerne environ 98 % des droitiers."],["E","La dominance droite est majoritaire chez les gauchers."]]]],"p2-s40-irm-v20-024":[["Concernant l'accueil du patient et de son accompagnateur en IRM :","multiple","multiple",[["A","Le retrait du matériel gênant n'a qu'un intérêt esthétique."],["B","Les dépôts de gadolinium ne peuvent être visibles qu'immédiatement après la première injection."],["C","Il n'est pas nécessaire d'expliquer le déroulement de l'examen."],["D","Un accompagnateur porteur d'un dispositif contre-indiqué doit également être repéré."],["E","Un conjoint peut entrer sans vérification dès lors qu'il ne passe pas lui-même l'examen."]]],["Quelle proposition concernant l’IRM, la sécurité et l’information du patient et de son accompagnateur est exacte ?","unique","unique",[["A","Le retrait du matériel gênant n'a qu'un intérêt esthétique."],["B","Les dépôts de gadolinium ne peuvent être visibles qu'immédiatement après la première injection."],["C","Il n'est pas nécessaire d'expliquer le déroulement de l'examen."],["D","Un accompagnateur porteur d'un dispositif contre-indiqué doit également être repéré."],["E","Un conjoint peut entrer sans vérification dès lors qu'il ne passe pas lui-même l'examen."]]]],"p2-s44-moelle-v34-010":[["Concernant les aspects décrits en imagerie du rachis :","multiple","multiple",[["A","La disparition de la lordose cervicale peut accompagner une dégénérescence discale."],["B","Le canal vertébral est circulaire sur la coupe lombaire et triangulaire sur la coupe cervicale présentées."],["C","Un noyau pulpeux hyperintense en T2 traduit une déshydratation discale."],["D","Le ligament longitudinal postérieur apparaît en hypersignal sur l’IRM cervicale décrite."],["E","Le débord discal postérieur traduit le respect du plan du ligament longitudinal postérieur."]]],["En imagerie du rachis, quelle proposition est exacte ?","unique","unique",[["A","La disparition de la lordose cervicale peut accompagner une dégénérescence discale."],["B","Dans les exemples du cours, la coupe axiale montrant un canal vertébral triangulaire correspond au niveau cervical."],["C","Un noyau pulpeux hyperintense en T2 traduit une déshydratation discale."],["D","En IRM cervicale, le ligament longitudinal postérieur normal apparaît en hypersignal sur la séquence T2."],["E","Des contours discaux postérieurs réguliers qui respectent le plan du ligament longitudinal postérieur indiquent un débord discal significatif dans le canal."]]]],"p2-s43-oculomotricite-v11-015":[["Concernant le nerf trochléaire :","multiple","multiple",[["A","Le nerf trochléaire assure la motricité du releveur de la paupière."],["B","Il innerve le muscle oblique inférieur."],["C","Une atteinte isolée provoque typiquement une diplopie horizontale."],["D","Son noyau est situé à la hauteur du colliculus supérieur."],["E","Une atteinte peut gêner la lecture."]]],["Quelle proposition concernant le nerf trochléaire (IV) est exacte ?","unique","unique",[["A","Le nerf trochléaire assure la motricité du releveur de la paupière."],["B","Il innerve le muscle oblique inférieur."],["C","Une atteinte isolée provoque typiquement une diplopie horizontale."],["D","Son noyau est situé à la hauteur du colliculus supérieur."],["E","Une atteinte peut gêner la lecture."]]]],"p2-s43-maladies-bulleuses-v9-007":[["Concernant les protéines constituant la jonction dermo-épidermique :","multiple","multiple",[["A","La desmogléine constitue la protéine caractéristique de la lamina densa."],["B","Le collagène IV est situé dans la plaque cytoplasmique de l'hémidesmosome."],["C","L'intégrine alpha6 bêta4 appartient aux protéines transmembranaires de l'hémidesmosome."],["D","La laminine 332 se situe dans la sublamina densa."],["E","La desmoplakine forme les fibrilles d'ancrage de la sublamina densa."]]],["Quelle proposition concernant les protéines de la jonction dermo-épidermique est exacte ?","unique","unique",[["A","La desmogléine constitue la protéine caractéristique de la lamina densa."],["B","Le collagène IV est situé dans la plaque cytoplasmique de l'hémidesmosome."],["C","L'intégrine alpha6 bêta4 appartient aux protéines transmembranaires de l'hémidesmosome."],["D","La laminine 332 se situe dans la sublamina densa."],["E","La desmoplakine forme les fibrilles d'ancrage de la sublamina densa."]]]],"p2-s47-cicatrisation-v46-002":[["Pour les items A et B, considérez la cicatrisation du fœtus durant les deux premiers mois de gestation ; pour les items C à E, celle de la personne âgée.","multiple","multiple",[["A","Le tissu de granulation se constitue vers J5 comme chez l’adulte."],["B","La cicatrisation peut se faire sans cicatrice visible à la naissance."],["C","La réponse inflammatoire est diminuée."],["D","La production de collagène est augmentée mais celui-ci est moins bien organisé."],["E","Les cicatrices hypertrophiques sont plus fréquentes que chez l'adolescent."]]],["Quelles propositions sur la cicatrisation cutanée aux différents âges de la vie sont exactes ?","multiple","multiple",[["A","Chez le fœtus durant les deux premiers mois de gestation, le tissu de granulation se constitue vers J5 comme chez l’adulte."],["B","Chez le fœtus durant les deux premiers mois de gestation, la cicatrisation peut se faire sans cicatrice visible à la naissance."],["C","Chez la personne âgée, la réponse inflammatoire est diminuée."],["D","Chez la personne âgée, la production de collagène est augmentée mais celui-ci est moins bien organisé."],["E","Chez la personne âgée, les cicatrices hypertrophiques sont plus fréquentes que chez l'adolescent."]]]],"p2-s41-sraa-v23-004":[["Concernant la régulation sympathique de la sécrétion de rénine :","multiple","multiple",[["A","Les récepteurs AT2 constituent la voie adrénergique décrite."],["B","L’activation sympathique inhibe la sécrétion de rénine."],["C","Les récepteurs bêta1-adrénergiques sont impliqués."],["D","La rénine est libérée exclusivement en réponse aux facteurs humoraux."],["E","Les bêtabloquants ne peuvent pas modifier cette sécrétion."]]],["À pression de perfusion rénale constante, quel mécanisme explique directement la diminution de la sécrétion de rénine sous bêtabloquant ?","unique","unique",[["A","Le blocage des récepteurs AT1 de l’angiotensine II."],["B","L’inhibition de l’activité enzymatique de la rénine circulante."],["C","Le blocage des récepteurs β1 des cellules juxtaglomérulaires."],["D","L’inhibition de la conversion de l’angiotensine I en angiotensine II."],["E","Le blocage des récepteurs rénaux de l’aldostérone."]]]],"p2-s41-sraa-v24-031":[["À propos des données historiques sur la mortalité dans l’insuffisance cardiaque :","multiple","multiple",[["A","Les diurétiques et la digoxine faisaient partie des traitements initiaux de l’étude."],["B","L’étude SOLVD date de 1991."],["C","L’introduction d’énalapril a entraîné une baisse de mortalité de 23 %."],["D","L’ajout de classes agissant sur le SRA et le sympathique a augmenté la mortalité annuelle de 6 à 15 %."],["E","Le risque annuel de décès sous les traitements initiaux était de 6 %."]]],["Dans l’étude SOLVD, l’énalapril a été ajouté au traitement habituel de patients insuffisants cardiaques à fraction d’éjection réduite. Quelles propositions sont exactes ?","multiple","multiple",[["A","Les diurétiques et la digoxine faisaient partie des traitements utilisés à l’époque."],["B","L’énalapril diminue la formation d’angiotensine II par l’enzyme de conversion."],["C","L’ajout d’énalapril a réduit la mortalité par rapport au placebo."],["D","La diminution de la mortalité annuelle de 15 % à 6 % est attribuable au seul énalapril."],["E","L’énalapril et les bêtabloquants agissent directement sur la même cible moléculaire."]]]],"p2-s41-mvte-v23-027":[["À propos de la scintigraphie pulmonaire de ventilation-perfusion :","multiple","multiple",[["A","Elle peut montrer une lacune de perfusion dans une zone normalement ventilée."],["B","Elle a pour objet de mesurer directement le taux plasmatique de troponine."],["C","Elle ne fournit que des informations sur la ventilation."],["D","Le mismatch décrit correspond à une ventilation absente avec perfusion conservée."],["E","Une hypofixation de perfusion n’est jamais observable dans l’EP."]]],["Une scintigraphie de ventilation-perfusion est réalisée devant une suspicion d’embolie pulmonaire. Dans un même segment pulmonaire, quel aspect est le plus évocateur d’une obstruction artérielle embolique ?","unique","unique",[["A","Une ventilation normale et une perfusion diminuée."],["B","Une ventilation et une perfusion diminuées dans les mêmes proportions."],["C","Une ventilation et une perfusion toutes deux normales."],["D","Une ventilation diminuée et une perfusion normale."],["E","Une ventilation normale et une perfusion augmentée."]]]],"p2-s39-consultation-ron-p081-n05":[["Vous examinez en service de médecine un patient de 55 ans qui présente un abdomen très volumineux. À l'inspection, vous notez que l'ombilic est déplissé. Parmi les propositions suivantes concernant l'examen physique de ce patient, laquelle ou lesquelles sont exacte(s)?","multiple","cas clinique",[["A","L’examen doit commencer par la palpation afin d’identifier rapidement la zone douloureuse."],["B","Une immobilité de l'abdomen lors de la respiration peut être un signe de péritonite, car le mouvement devient douloureux."],["C","La présence d'un ombilic déplissé et de dilatations veineuses sous-cutanées est en faveur d'une ascite."],["D","L'ascite correspond à un épanchement de liquide dans la cavité péritonéale, souvent lié à une cirrhose ou une maladie virale."],["E","Pour examiner ce patient de manière hygiénique, vous devez porter une blouse à manches longues pour éviter le contact direct avec sa peau."]]],["Un patient de 55 ans présente un abdomen très volumineux et un ombilic déplissé. Quelles propositions concernant son examen sont exactes ?","multiple","cas clinique",[["A","On observe les mouvements respiratoires de l’abdomen avant de le palper."],["B","Une paroi abdominale immobile à l’inspiration profonde peut évoquer une péritonite."],["C","Des veines sous-cutanées dilatées associées à cet aspect de l’ombilic orientent vers une ascite."],["D","Une cirrhose peut entraîner une accumulation de liquide dans la cavité péritonéale."],["E","Des manches longues couvrant les poignets limitent la transmission de microbes entre patients."]]]],"p2-s38-scanner-v16-006":[["Une coupe est reconstruite sur une matrice carrée de 512 × 512. Concernant cette acquisition :","multiple","multiple",[["A","Une matrice de 64 × 64 contient 64 éléments."],["B","Une matrice de 512 × 512 contient moins d’éléments qu’une matrice de 64 × 64."],["C","La matrice contient 262 144 éléments."],["D","L’épaisseur de coupe est sans rapport avec le volume d’un voxel."],["E","La reconstruction d’un volume de 300 coupes ne nécessite pas plus de données à traiter qu’une coupe isolée."]]],["Un scanner thoracique comporte 300 coupes reconstruites sur une matrice de 512 × 512. Quelle proposition est exacte ?","unique","unique",[["A","Chaque coupe comporte 2¹⁶ voxels."],["B","La coupe contient huit fois plus de voxels qu’avec une matrice de 64 × 64."],["C","Chaque coupe comporte 262 144 voxels."],["D","À taille de pixel constante, doubler l’épaisseur de coupe quadruple le volume du voxel."],["E","La série complète comporte 7 864 320 voxels."]]]],"p2-s38-scanner-v16-012":[["À propos du balisage digestif au scanner :","multiple","multiple",[["A","L’administration digestive impose systématiquement un passage vasculaire."],["B","Une fistule digestive empêche tout passage du produit hors du tube digestif."],["C","Le risque péritonéal a conduit à augmenter l’utilisation du baryum."],["D","Le baryum peut être nocif en cas de fuite péritonéale."],["E","Le baryto-péritoine est présenté comme une complication bénigne."]]],["Une perforation digestive avec fuite dans la cavité péritonéale est suspectée. Si une opacification digestive est envisagée au scanner, quel risque justifie d’éviter un produit baryté en première intention ?","unique","unique",[["A","Une atteinte rénale liée à l’élimination urinaire du baryum ingéré."],["B","Une opacification vasculaire précoce avant le remplissage du tube digestif."],["C","Une mauvaise détection de la fuite car le baryum atténue peu les rayons X."],["D","Une péritonite grave liée au passage de baryum hors du tube digestif."],["E","Une réaction à la molécule iodée qui assure le contraste du produit baryté."]]]],"p2-s40-maladie-coronaire-ron-p088-n07":[["A propos des risques","multiple","multiple",[["A","La consommation d’alcool est un facteur de risque."],["B","La sédentarité est un facteur de risque."],["C","L’age est un facteur de risque."],["D","L’hypertension est un facteur protecteur."],["E","L’activité physique est un facteur de risque."]]],["Concernant le risque de maladie coronaire et sa prévention, quelles propositions sont exactes ?","multiple","multiple",[["A","Les données de l’étude présentée justifient de conseiller l’alcool à une personne abstinente."],["B","La sédentarité est un facteur de risque sur lequel on peut agir."],["C","L’âge intervient dans l’évaluation du risque même en l’absence de tabagisme."],["D","L’hypertension artérielle protège le myocarde en augmentant la pression de perfusion."],["E","Une activité physique régulière d’intensité modérée augmente le risque coronaire à long terme."]]]],"p2-s40-maladie-coronaire-v21-012":[["Parmi les facteurs suivants, lesquels sont non modifiables ?","multiple","multiple",[["A","L'hypercholestérolémie."],["B","Le diabète."],["C","La sédentarité."],["D","L'obésité abdominale."],["E","L'âge."]]],["Quel facteur de risque coronaire est classé parmi les facteurs non modifiables ?","unique","unique",[["A","L’hypercholestérolémie."],["B","Le diabète."],["C","La sédentarité."],["D","L’obésité abdominale."],["E","L’âge."]]]]}))
  const stable=q=>JSON.stringify([q.enonce,q.modeReponse,q.type,q.propositions.map(p=>[p.id,p.texte])])
 function approved(a,b){
  const pair=revisions.get(a.id)
  return !!pair&&stable(a)===JSON.stringify(pair[0])&&stable(b)===JSON.stringify(pair[1])&&a.reponsesCorrectes.join()===b.reponsesCorrectes.join()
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
  const compact=q=>({mode:q.modeReponse,stem:q.enonce,items:q.propositions.map(p=>p.texte),correction:q.correction,source:q.source,answers:q.reponsesCorrectes,why:q.propositions.map(p=>[p.id,p.explication])})

  for(const c of old){
    if(c.custom){
      if(courseIds.has(c.id)||c.questions.some(q=>incoming.has(q.id)))throw Error('Conflit avec un cours personnel')
      continue
    }
    for(const q of c.questions){
     const x=incoming.get(q.id)
     if(!x||c.id!==x.c.id||(c.sem||1)!==(x.c.sem||1)||(stable(q)!==stable(x.q)&&!approved(q,x.q)))throw Error('Question déplacée ou modifiée. Banque précédente conservée.')
     const before=compact(q),after=compact(x.q)
     if(JSON.stringify(before)!==JSON.stringify(after))diff.push({id:q.id,before,after,changedKey:[...before.answers].sort().join()!==[...after.answers].sort().join()})
    }
  }
  return diff
 }
 return {themes,single,eligible,mock,delta}
})()
if(typeof module!=='undefined')module.exports=Study

