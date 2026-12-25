'use strict'
const Notions=(()=>{
const cards=[
 {
  "ref": "Ronéo S37 · p. 70–71",
  "explanation": "Distingue le corps cellulaire et le trajet de l’axone. Le corps du motoneurone est dans la corne ventrale de la moelle. Son axone sort par la racine ventrale. Les fibres sensitives entrent par la racine dorsale. Les deux racines se rejoignent dans le nerf spinal mixte."
 },
 {
  "ref": "Ronéo S37 · p. 71",
  "explanation": "Quand le muscle se raccourcit, le fuseau risque de se détendre et de moins bien détecter un étirement. Les motoneurones α font contracter les fibres musculaires qui produisent la force. Les γ ajustent la tension du fuseau pour qu’il reste sensible."
 },
 {
  "ref": "Ronéo S37 · p. 70",
  "explanation": "Dans la corne ventrale, les groupes de motoneurones sont organisés selon les muscles commandés. Pour les muscles des doigts, très éloignés de l’axe du corps, cherche le groupe latéral. Les groupes médiaux commandent surtout les muscles proches de cet axe."
 },
 {
  "ref": "Ronéo S42 · p. 15",
  "explanation": "L’image échographique traduit l’intensité des échos reçus. Une zone qui renvoie peu ou pas d’écho apparaît sombre, tandis qu’une interface qui en renvoie beaucoup paraît claire. La luminosité décrit donc le signal reçu par la sonde."
 },
 {
  "ref": "Ronéo S46 · partie 1 · p. 7 et 18",
  "explanation": "L’ECG enregistre une activité électrique. L’onde P traduit la dépolarisation des oreillettes, le QRS celle des ventricules et l’onde T la repolarisation ventriculaire. La contraction mécanique suit l’activation électrique, ce qui explique le décalage entre les deux phénomènes."
 },
 {
  "ref": "Ronéo S39 · p. 116",
  "explanation": "Les informations de douleur et de température entrent dans la moelle du côté stimulé. Le neurone relais envoie ensuite son axone de l’autre côté de la moelle. Ainsi, le faisceau qui monte à droite transporte des informations venues du côté gauche du corps."
 },
 {
  "ref": "Ronéo S40 · p. 46",
  "explanation": "Le fibrinogène est soluble dans le plasma. La thrombine détache de petits peptides du domaine central E du fibrinogène, ce qui permet aux molécules de fibrine de s’assembler en réseau. Ce réseau consolide le clou plaquettaire déjà formé."
 },
 {
  "ref": "Ronéo S50 · p. 53",
  "explanation": "Une plaquette activée change la conformation de son récepteur GPIIb/IIIa. Le fibrinogène peut alors se fixer à deux plaquettes voisines et former un pont. Cette liaison entre plaquettes correspond à l’agrégation."
 },
 {
  "ref": "Ronéo S42 · p. 13",
  "explanation": "À vitesse de propagation constante, augmenter la fréquence réduit la longueur d’onde. En échographie, cela aide à distinguer des détails fins mais le signal s’atténue davantage en profondeur. On privilégie donc une fréquence plus basse pour une cible profonde."
 },
 {
  "ref": "Ronéo S42 · p. 129",
  "explanation": "La pression d’une lame de verre déplace le sang encore contenu dans les petits vaisseaux. Une rougeur liée à leur dilatation pâlit donc sous la pression. Dans le purpura, les globules rouges sont sortis des vaisseaux et restent dans le tissu. La coloration persiste."
 },
 {
  "ref": "Ronéo S42 · p. 129",
  "explanation": "L’absence de vaisseaux dans l’épiderme ne signifie pas que ses cellules vivantes sont privées de nutriments. Les capillaires du derme s’approchent de sa base. L’oxygène et les nutriments franchissent ensuite la courte distance restante par diffusion."
 },
 {
  "ref": "Ronéo S47 · p. 37",
  "explanation": "Au début de la systole, les valves mitrale et tricuspide se ferment, ce qui contribue au premier bruit cardiaque. Les valves aortique et pulmonaire sont encore fermées. La pression ventriculaire monte donc sans changement de volume, jusqu’à ce que l’éjection puisse commencer. À la fin de l’éjection, la fermeture des valves aortique et pulmonaire contribue au deuxième bruit."
 },
 {
  "ref": "Ronéo S46 · partie 2 · p. 58",
  "explanation": "Suis le trajet du son. Le tympan vibre et les osselets transmettent le mouvement à l’oreille interne. Dans la cochlée, les cellules ciliées convertissent les mouvements en signal électrique. Transmettre une vibration et la transformer en message nerveux sont deux étapes différentes."
 },
 {
  "ref": "Ronéo S47 · p. 94",
  "explanation": "Le son transmis par l’air traverse l’oreille externe et l’oreille moyenne avant d’atteindre la cochlée. La vibration de l’os contourne ces deux étapes. Si seule la transmission est atteinte, le seuil par voie aérienne augmente alors que la voie osseuse reste préservée."
 },
 {
  "ref": "Ronéo S43 · partie 2 · p. 118",
  "explanation": "Pour distinguer ces deux lésions, imagine que tu fermes les yeux et passes un doigt sur la peau. Une macule modifie la couleur sans créer de relief. Une papule est une petite élévation solide que tu peux sentir, quelle que soit sa couleur."
 },
 {
  "ref": "Ronéo S37 · p. 54",
  "explanation": "La couche cornée fonctionne comme un mur. Les cornéocytes en sont les briques et les lipides entre les cellules forment le mortier. Les deux éléments limitent ensemble les pertes d’eau vers l’extérieur et la pénétration de substances étrangères."
 },
 {
  "ref": "Ronéo S43 · partie 1 · p. 26",
  "explanation": "L’activité d’un traceur dans l’organisme diminue à la fois par décroissance radioactive et par élimination biologique. Les deux processus agissent en parallèle. Si chacun divise la quantité par deux en six heures, il reste un quart au bout de six heures, soit une demi-vie effective de trois heures."
 },
 {
  "ref": "Ronéo S41 · p. 48",
  "explanation": "Le foie fournit la molécule de départ, l’angiotensinogène. La rénine libérée par le rein la découpe pour former l’angiotensine I. L’enzyme de conversion transforme ensuite l’angiotensine I en II. Pour identifier l’enzyme, regarde quelle étape est décrite."
 },
 {
  "ref": "Ronéo S41 · p. 46",
  "explanation": "Dans les cellules principales du néphron distal, l’aldostérone favorise le passage du sodium de l’urine en formation vers le sang. Elle favorise aussi le passage du potassium vers l’urine. Une réabsorption accrue de sodium peut donc aller avec une perte accrue de potassium."
 },
 {
  "ref": "Ronéo S46 · partie 2 · p. 41 et 51",
  "explanation": "Pense à un vélo. Savoir ce qu’est un vélo relève de la mémoire sémantique. Te souvenir du jour où tu as appris à en faire relève de la mémoire épisodique. Garder l’équilibre en pédalant mobilise la mémoire procédurale."
 },
 {
  "ref": "Ronéo S37 · p. 93–95",
  "explanation": "Les ganglions de la base freinent en permanence le thalamus. La voie directe lève ce frein, la voie indirecte le renforce. La dopamine stimule les neurones D1 de la voie directe et inhibe les neurones D2 de la voie indirecte. Ces deux effets facilitent le mouvement."
 },
 {
  "ref": "Ronéo S37 · p. 74–78",
  "explanation": "La majorité des fibres corticospinales croisent la ligne médiane en bas du bulbe. Une lésion au-dessus de ce croisement donne donc un déficit moteur du côté opposé. En dessous, une atteinte du faisceau latéral touche le même côté que la lésion."
 },
 {
  "ref": "Repère de cours",
  "explanation": "Dans une artère, le flux rapide favorise le recrutement de plaquettes sur une plaque rompue. Dans une veine, la stase favorise la coagulation. Un thrombus veineux contient donc souvent davantage de fibrine et de globules rouges. Ces compositions sont relatives."
 },
 {
  "ref": "Ronéo S40 · Hémostase",
  "explanation": "Pour distinguer adhésion et agrégation, regarde ce qui est relié. Le facteur von Willebrand accroche les plaquettes à la paroi lésée via GPIb. Après activation, le fibrinogène relie les plaquettes entre elles via GPIIb/IIIa. La fibrine consolide ensuite ce clou plaquettaire."
 },
 {
  "ref": "Repère de cours",
  "explanation": "Le thromboxane A2 amplifie le recrutement plaquettaire. L’aspirine inhibe irréversiblement la COX-1 plaquettaire, ce qui réduit sa production. Une plaquette sans noyau ne peut pas renouveler efficacement cette enzyme. L’effet persiste donc après la disparition du médicament du sang."
 },
 {
  "ref": "Ronéo S40 · p. 7–14",
  "explanation": "Prends le liquide cérébrospinal des ventricules comme repère. Il apparaît sombre en T1 et clair en T2 classique. En FLAIR, on supprime le signal du liquide libre. Une anomalie proche d’un ventricule peut donc rester claire sur un fond sombre."
 },
 {
  "ref": "Repère de cours",
  "explanation": "À la frontière de deux milieux, une partie de l’onde revient à la sonde. À incidence normale, plus leurs impédances acoustiques diffèrent, plus la réflexion est forte. Le gel chasse l’air entre la sonde et la peau pour que les ultrasons pénètrent dans les tissus."
 },
 {
  "ref": "Repère de cours",
  "explanation": "La sonde attend le retour des échos avant de sonder la ligne suivante. Explorer plus profond allonge cette attente. Multiplier les lignes allonge aussi la construction de chaque image. À réglages comparables, ces deux changements réduisent le nombre d’images par seconde."
 },
 {
  "ref": "Ronéo S42 · p. 17–18",
  "explanation": "En émission, une tension déforme le cristal de la sonde et engendre une onde ultrasonore. En réception, l’écho déforme à son tour le cristal et produit un signal électrique. La même sonde peut donc émettre puis écouter."
 },
 {
  "ref": "Repère de cours",
  "explanation": "Une ischémie apparaît quand l’apport en oxygène devient insuffisant pour les besoins du myocarde. Elle peut être réversible. Si elle entraîne la mort de cellules myocardiques, il y a infarctus. Une cause fréquente est un thrombus dans une artère coronaire après rupture de plaque."
 },
 {
  "ref": "Repère de cours",
  "explanation": "L’influx part normalement du nœud sinusal et traverse les oreillettes. Le ralentissement au nœud atrioventriculaire laisse le temps aux ventricules de se remplir. Le faisceau de His et le réseau de Purkinje distribuent ensuite rapidement l’influx aux ventricules."
 },
 {
  "ref": "Ronéo S43 · partie 2 · p. 119",
  "explanation": "Regarde d’abord le relief, puis le contenu. Une macule est plane. Une papule est une petite surélévation solide. Une vésicule contient du liquide clair, une pustule du pus. La présence de pus ne suffit pas à prouver une infection."
 },
 {
  "ref": "Repère de cours",
  "explanation": "La palpation renseigne sur la profondeur. Une papule donne un petit relief superficiel. Un nodule forme une masse solide plus profonde, dans le derme ou l’hypoderme. Il peut donc être plus facile à sentir qu’à voir."
 },
 {
  "ref": "Repère de cours",
  "explanation": "Une zone hypopigmentée contient encore du pigment, en quantité réduite. Une zone achromique en est dépourvue. Le critère est donc la perte partielle ou complète de pigmentation, indépendamment du relief."
 },
 {
  "ref": "Repère de cours",
  "explanation": "Le scanner mesure l’atténuation des rayons X. L’eau sert de référence à 0 UH. L’air atténue beaucoup moins et se situe vers −1 000 UH. L’os dense atténue davantage et prend des valeurs positives élevées."
 },
 {
  "ref": "Repère de cours",
  "explanation": "Un pixel est une case de l’image en deux dimensions. En lui associant l’épaisseur de coupe, on obtient un volume, le voxel. Si plusieurs tissus occupent ce volume, la valeur affichée peut être intermédiaire. C’est l’effet de volume partiel."
 },
 {
  "ref": "Repère de cours",
  "explanation": "Le niveau choisit le centre de la plage de densités affichées et la largeur fixe son étendue. Une fenêtre centrée sur 40 UH et large de 80 UH va de 0 à 80 UH. La rétrécir augmente le contraste dans cette plage sans changer les mesures."
 },
 {
  "ref": "Ronéo S46 · partie 2 · p. 44–45",
  "explanation": "Pour distinguer les profils classiques, écoute la fluidité puis teste la compréhension. Dans l’aphasie de Broca, la parole est laborieuse et la compréhension simple relativement préservée. Dans celle de Wernicke, le discours reste fluide mais souvent incohérent et la compréhension est perturbée."
 },
 {
  "ref": "Repère de cours",
  "explanation": "Pour rechercher une apraxie, on peut demander de mimer l’utilisation d’un peigne. La personne comprend la consigne et dispose de la force nécessaire, mais elle ne parvient pas à organiser le geste appris. Il faut donc distinguer ce trouble d’une paralysie."
 },
 {
  "ref": "Repère de cours",
  "explanation": "Dans une agnosie visuelle, la personne voit l’objet sans parvenir à le reconnaître par la vue. Si elle l’identifie en le touchant, cela montre que la connaissance de l’objet est conservée. Une simple difficulté à le nommer relève d’un autre mécanisme."
 },
 {
  "ref": "Repère de cours",
  "explanation": "Les fonctions exécutives permettent d’adapter une action au but visé. Préparer un trajet demande de planifier les étapes, de renoncer à un automatisme si une rue est barrée et de changer d’itinéraire. On mobilise ainsi planification, inhibition et flexibilité."
 },
 {
  "ref": "Ronéo S47 · p. 134–138",
  "explanation": "Les otoémissions reflètent surtout l’activité des cellules ciliées externes de la cochlée. Les potentiels évoqués auditifs du tronc cérébral explorent la réponse électrique des voies auditives. Des otoémissions présentes ne garantissent donc pas une transmission nerveuse normale."
 },
 {
  "ref": "Repère de cours",
  "explanation": "La membrane basilaire est plus rigide à la base de la cochlée et plus souple vers l’apex. Les sons aigus la font surtout vibrer à la base et les graves vers l’apex. La position du maximum de vibration renseigne ainsi sur la fréquence."
 },
 {
  "ref": "Repère de cours",
  "explanation": "La TEP repère la répartition du traceur, tandis que le scanner montre les structures anatomiques. La superposition permet d’identifier la structure qui fixe le traceur. Le scanner fournit aussi une carte pour corriger l’atténuation des photons."
 },
 {
  "ref": "Ronéo S43 · partie 1 · p. 6–9",
  "explanation": "En TEMP, la gamma-caméra détecte des photons individuels. En TEP, le positon émis rencontre un électron. Leur annihilation produit généralement deux photons de 511 keV presque opposés. Leur détection en coïncidence situe l’événement sur une ligne entre deux détecteurs."
 },
 {
  "ref": "Repère de cours",
  "explanation": "Un photon peut être absorbé ou dévié en traversant les tissus. Une source profonde risque donc de paraître moins active. La correction d’atténuation tient compte des tissus traversés pour mieux estimer la répartition du traceur."
 },
 {
  "ref": "Ronéo S46 · partie 1 · p. 64",
  "explanation": "Suis chaque onde P et cherche son QRS. Au premier degré, toutes les impulsions passent mais le PR dépasse 200 ms chez l’adulte. Au deuxième, certaines ne passent pas. Au troisième, oreillettes et ventricules battent indépendamment."
 },
 {
  "ref": "Repère de cours",
  "explanation": "Quand une branche du faisceau de His est bloquée, le ventricule opposé est activé en premier. La dépolarisation gagne ensuite plus lentement le côté atteint. Cette désynchronisation élargit le QRS dans un bloc complet."
 }
]
const items={
 "p2-s37-motricite-ron-p080-n01|A": [
  0,
  "Le motoneurone trouve son origine dans la partie dorsale de la moelle épinière"
 ],
 "p2-s37-motricite-ron-p080-n01|B": [
  1,
  "Il existe 2 types de motoneurones, un alpha responsable de la partie sensitive du fuseau neuro-musculaire et un gamma responsable de la partie motrice du muscle"
 ],
 "p2-s37-motricite-ron-p080-n01|C": [
  2,
  "Les motoneurones situés sur la partie latérale de la corne ventrale de la moelle épinière sont pour les muscles distaux"
 ],
 "p2-s37-motricite-ron-p080-n01|E": [
  0,
  "Le nerf rachidien est formé du motoneurone uniquement"
 ],
 "p2-s37-motricite-v6-ref-002|B": [
  1,
  "Les motoneurones alpha innervent les fibres musculaires responsables de la contraction."
 ],
 "p2-s37-motricite-v6-ref-002|C": [
  1,
  "La fibre Ia constitue la voie efférente qui maintient la sensibilité du fuseau lors du raccourcissement musculaire."
 ],
 "p2-s37-motricite-v13-001|C": [
  2,
  "Les motoneurones intermédiaires contrôlent les muscles distaux de la main."
 ],
 "p2-s37-motricite-v13-001|E": [
  2,
  "Les motoneurones médiaux contrôlent la musculature du tronc."
 ],
 "p2-s37-motricite-v13-002|A": [
  1,
  "Le motoneurone gamma innerve directement la plaque motrice des fibres responsables de la contraction globale."
 ],
 "p2-s38-imagerie-v7-018|B": [
  3,
  "Un liquide homogène peut apparaître anéchogène en échographie."
 ],
 "p2-s39-conduction-ron-p059-n06|D": [
  4,
  "L’onde P correspond à la contraction des ventricules."
 ],
 "p2-s39-somesthesie-ron-p122-n04|C": [
  5,
  "Ils décussent au niveau de la ligne médiane."
 ],
 "p2-s40-embryologie-moelle-v22-013|D": [
  0,
  "Les axones issus de la substance grise ventrale gagnent la racine ventrale."
 ],
 "p2-s40-hemostase-ron-p050-n04|E": [
  6,
  "Le fibrinogène est coupé par la thrombine"
 ],
 "p2-s40-hemostase-v6-ref-041|C": [
  7,
  "Le fibrinogène peut se lier à GPIIbIIIa."
 ],
 "p2-s40-hemostase-v20-005|D": [
  7,
  "GPIIbIIIa est le récepteur plaquettaire de l'ADP."
 ],
 "p2-s40-hemostase-v20-006|B": [
  6,
  "Il est transformé par la thrombine en fibrine."
 ],
 "p2-s40-hemostase-v20-007|B": [
  6,
  "La thrombine clive le fibrinogène au niveau des domaines D distaux."
 ],
 "p2-s40-hemostase-v20-007|E": [
  7,
  "Le fibrinogène assure l'adhésion à la lésion par interaction avec le complexe GPIbIXV."
 ],
 "p2-s40-hemostase-v20-010|B": [
  7,
  "L'agrégation finale précède obligatoirement l'activation."
 ],
 "p2-s40-hemostase-v20-010|E": [
  7,
  "L'activation ferme GPIIbIIIa et empêche l'agrégation."
 ],
 "p2-s40-hemostase-v20-012|D": [
  7,
  "L'activation plaquettaire permet le dépliement de GPIIbIIIa avant l'agrégation."
 ],
 "p2-s42-echographie-ron-p028-n05|C": [
  8,
  "Une fréquence élevée permet généralement une meilleure résolution, mais une exploration moins profonde."
 ],
 "p2-s42-echographie-ron-p028-n06|E": [
  3,
  "Les milieux homogènes (sang, urine, bile, liquide amniotique) sont hyperéchogènes."
 ],
 "p2-s42-echographie-v26-007|B": [
  3,
  "L’anéchogénicité implique une forte réflexion des ultrasons."
 ],
 "p2-s42-echographie-v26-007|C": [
  3,
  "Un contenu liquidien est nécessairement blanc à l’écran."
 ],
 "p2-s42-histologie-cutanee-v27-020|A": [
  9,
  "Un purpura peut s'expliquer par une extravasation d'hématies."
 ],
 "p2-s42-histologie-cutanee-v27-020|B": [
  9,
  "Une altération de la paroi des capillaires dermiques peut expliquer le purpura."
 ],
 "p2-s42-histologie-cutanee-v27-020|C": [
  9,
  "La vitropression chasse les hématies extravasées comme les hématies intravasculaires."
 ],
 "p2-s42-histologie-cutanee-v27-020|D": [
  9,
  "L'érythème congestif résulte de la présence d'hématies exclusivement extravasées."
 ],
 "p2-s42-histologie-cutanee-v27-020|E": [
  9,
  "Une simple congestion capillaire explique nécessairement l'absence d'effacement."
 ],
 "p2-s42-histologie-cutanee-v27-027|D": [
  10,
  "Les vaisseaux de l'épiderme possèdent une média musculaire épaisse."
 ],
 "p2-s47-echo-cardiaque-ron-p043-n06|E": [
  11,
  "Le bruit B2 correspond à la fermeture des valves mitrale et tricuspide"
 ],
 "p2-s47-vestibulaire-ron-p170-n11|A": [
  12,
  "Un cholestéatome détruisant les osselets peut provoquer une surdité de transmission."
 ],
 "p2-s47-vestibulaire-ron-p170-n11|B": [
  13,
  "Dans une surdité de transmission isolée, la conduction osseuse est généralement conservée."
 ],
 "p2-s47-vestibulaire-ron-p171-n14|A": [
  12,
  "Une lyse de la chaîne ossiculaire provoque habituellement une surdité de transmission."
 ],
 "p2-s44-valves-v5-inedit-004|B": [
  11,
  "Pendant la contraction isovolumétrique, le volume ventriculaire ne varie pas."
 ],
 "p2-s44-valves-v5-inedit-004|D": [
  11,
  "L'ouverture des valves atrioventriculaires marque le début de la contraction isovolumétrique."
 ],
 "p2-s44-valves-v32-014|C": [
  11,
  "La fermeture des valves sigmoïdes marque le début de l’éjection maximale."
 ],
 "p2-s45-examen-coeur-v4-ron-p024-n08|B": [
  11,
  "B2 correspond principalement à la fermeture des valves aortique et pulmonaire."
 ],
 "p2-s45-examen-coeur-v5-inedit-006|D": [
  11,
  "B1 correspond à la fermeture des valves sigmoïdes."
 ],
 "p2-s45-vascularisation-v4-004|B": [
  9,
  "Un purpura thrombotique s’efface à la vitropression."
 ],
 "p2-s45-vascularisation-v7-004|E": [
  9,
  "La vitropression fait disparaître le purpura thrombotique."
 ],
 "p2-s45-vascularisation-v36-003|C": [
  9,
  "Les plages purpuriques s'effacent sous la pression d'un verre de montre."
 ],
 "p2-s43-lesions-elementaires-v8-001|C": [
  14,
  "Une papule est une lésion solide, palpable, de petite taille."
 ],
 "p2-s43-lesions-elementaires-v31-002|A": [
  14,
  "L'inspection suffit toujours à distinguer une macule d'une nouure."
 ],
 "p2-s43-thromboses-suite-v8-001|E": [
  6,
  "Elle consolide le thrombus plaquettaire par un réseau de fibrine."
 ],
 "p2-s43-thromboses-suite-v9-001|A": [
  6,
  "Le fibrinogène est un substrat soluble."
 ],
 "p2-s43-thromboses-suite-v9-004|B": [
  6,
  "La thrombine transforme la fibrine en fibrinogène."
 ],
 "p2-s50-antithromb-v53-002|B": [
  7,
  "Le récepteur GPIIbIIIa subit un changement de conformation."
 ],
 "p2-s50-antithromb-v53-008|C": [
  7,
  "L'abciximab bloque directement la formation de ponts plaquettaires impliquant le fibrinogène."
 ],
 "p2-s50-antithromb-v53-011|C": [
  6,
  "La thrombine transforme la fibrine en fibrinogène."
 ],
 "p2-s37-physiologie-cutanee-ron-p063-n03|B": [
  15,
  "La fonction de barrière est assurée par la couche cornée de la peau."
 ],
 "p2-s37-physiologie-cutanee-v6-ref-005|B": [
  15,
  "Les lipides de la couche cornée participent à la fonction de barrière cutanée."
 ],
 "p2-s37-physiologie-cutanee-v14-004|D": [
  15,
  "La barrière contre la pénétration des agents infectieux est attribuable au derme plutôt qu’à la couche cornée."
 ],
 "p2-s37-traceurs-ron-p015-n06|B": [
  16,
  "La période physique résulte de la période effective et de la période biologique."
 ],
 "p2-s37-traceurs-v15-009|D": [
  16,
  "La période effective combine les composantes physique et biologique."
 ],
 "p2-s38-macules-q002|C": [
  9,
  "Il disparaît à la vitropression"
 ],
 "p2-s38-macules-q006|D": [
  9,
  "Il persiste à la vitropression"
 ],
 "p2-s38-macules-ron-p081-n03|A": [
  9,
  "Le purpura disparaît à la vitropression"
 ],
 "p2-s38-macules-iconoweb-007|D": [
  9,
  "Vitropression : effacement complet"
 ],
 "p2-s38-macules-iconoweb-007|E": [
  9,
  "Vitropression : absence de disparition"
 ],
 "p2-s38-macules-iconoweb-008|E": [
  9,
  "Effacement complet obligatoire à la vitropression"
 ],
 "p2-s38-macules-iconoweb-009|C": [
  9,
  "Effacement complet obligatoire à la vitropression"
 ],
 "p2-s38-macules-v6-ref-016|E": [
  9,
  "Un érythème s’efface complètement à la vitropression."
 ],
 "p2-s38-macules-v6-cours-001|A": [
  14,
  "Une macule primitive est visible mais non palpable."
 ],
 "p2-s38-macules-v6-cours-001|C": [
  14,
  "Une macule est définie par une infiltration palpable du derme."
 ],
 "p2-s38-macules-v6-cours-005|A": [
  9,
  "La persistance des lésions à la vitropression est compatible avec un purpura."
 ],
 "p2-s38-macules-v6-cours-007|A": [
  9,
  "Les pétéchies disparaissent à la vitropression."
 ],
 "p2-s40-immunite-v21-002|C": [
  15,
  "Les cornéocytes constituent la barrière physique du quatrième niveau."
 ],
 "p2-s41-sraa-rev2-001|B": [
  17,
  "Elle est synthétisée principalement par le foie."
 ],
 "p2-s41-sraa-rev2-001|C": [
  17,
  "Elle clive l’angiotensinogène en angiotensine I."
 ],
 "p2-s41-sraa-rev2-004|E": [
  17,
  "Elle transforme l’angiotensine I en angiotensine II."
 ],
 "p2-s41-sraa-v6-ref-061|A": [
  17,
  "L’enzyme de conversion transforme directement l’angiotensinogène en angiotensine II."
 ],
 "p2-s41-sraa-v6-ref-061|E": [
  17,
  "L’angiotensinogène est synthétisé exclusivement par le cœur."
 ],
 "p2-s41-sraa-v6-ref-062|D": [
  18,
  "L’aldostérone favorise la réabsorption rénale de sel et d’eau."
 ],
 "p2-s41-sraa-v23-001|C": [
  17,
  "Les cellules granulaires synthétisent principalement l’angiotensinogène hépatique."
 ],
 "p2-s41-sraa-v23-002|D": [
  17,
  "La rénine est une enzyme protéolytique."
 ],
 "p2-s41-sraa-v23-011|D": [
  17,
  "Elle transforme l’aldostérone en angiotensine II."
 ],
 "p2-s41-sraa-v24-001|C": [
  17,
  "Le récepteur AT1 assure lui-même le clivage de l’angiotensinogène."
 ],
 "p2-s42-tronc-cerebral-v7-005|E": [
  5,
  "La sensibilité thermo-algique du corps emprunte un faisceau n'ayant pas encore décussé à ce niveau."
 ],
 "p2-s42-tronc-cerebral-v28-021|B": [
  5,
  "Le faisceau spinothalamique a déjà décussé dans la moelle."
 ],
 "p2-s44-moelle-rev2-004|A": [
  0,
  "Les axones des motoneurones quittent la moelle par la racine postérieure."
 ],
 "p2-s44-moelle-v34-015|E": [
  5,
  "Le déficit thermo-algique gauche s’explique par une décussation bulbaire du faisceau spinothalamique."
 ],
 "p2-s46-audition-ron-p078-n03|D": [
  13,
  "Dans une surdité de transmission, la conduction osseuse est nécessairement altérée."
 ],
 "p2-s46-cognition-q008|A": [
  19,
  "La mémoire sémantique concerne exclusivement les événements personnels vécus"
 ],
 "p2-s46-cognition-q008|B": [
  19,
  "Mémoire procédurale : savoir-faire"
 ],
 "p2-s46-cognition-q008|C": [
  19,
  "Mémoire sémantique : connaissances"
 ],
 "p2-s46-cognition-q008|D": [
  19,
  "La mémoire procédurale est une sous-catégorie de la mémoire déclarative"
 ],
 "p2-s46-cognition-q008|E": [
  19,
  "Mémoire épisodique : événements vécus"
 ],
 "p2-s46-cognition-ron-p053-n07|A": [
  19,
  "La mémoire épisodique appartient à la mémoire non déclarative."
 ],
 "p2-s46-cognition-ron-p053-n07|D": [
  19,
  "La mémoire sémantique correspond aux souvenirs des événements vécus."
 ],
 "p2-s47-semiologie-audition-rev2-009|E": [
  13,
  "La conduction osseuse est normale."
 ],
 "p2-s47-semiologie-audition-v44-007|A": [
  13,
  "La conduction osseuse est conservée."
 ],
 "p2-s47-semiologie-audition-v44-008|A": [
  13,
  "Surdité de transmission isolée avec conduction osseuse normale."
 ],
 "p2-s47-semiologie-audition-v47-001|B": [
  13,
  "La lyse ossiculaire entraîne une diminution de la conduction osseuse comparable à celle de la conduction aérienne."
 ],
 "p2-s47-semiologie-audition-v47-005|E": [
  13,
  "La disparition des osselets abolit la perception par conduction aérienne sur l'audiogramme."
 ],
 "p2-s43-radiotraceurs-applications-v4-001|B": [
  16,
  "Elle est égale à la somme des deux périodes."
 ],
 "p2-s43-radiotraceurs-applications-v4-001|C": [
  16,
  "Si les périodes physique et biologique valent chacune 6 heures, la période effective est de 3 heures."
 ],
 "p2-s43-radiotraceurs-applications-v4-001|E": [
  16,
  "La période effective peut dépasser chacune des deux périodes."
 ],
 "p2-s45-exanthemes-v4-007|A": [
  9,
  "Un érythème s’efface à la vitropression."
 ],
 "p2-s45-exanthemes-v4-007|B": [
  9,
  "Le purpura correspond à une simple dilatation vasculaire sans extravasation d’hématies."
 ],
 "p2-s46-ecg-v39-011|D": [
  4,
  "Le QRS précède l’onde de pouls systolique."
 ],
 "p2-annales-2026-dermato-bloc01-q15|C": [
  9,
  "La vitropression fait disparaître les lésions de purpura"
 ],
 "p2-annales-2026-neuro-bloc08-q02|A": [
  19,
  "mettent en jeu la mémoire procédurale"
 ],
 "p2-annales-2026-neuro-bloc09-q04|B": [
  19,
  "La mémoire sémantique est déclarative"
 ],
 "p2-s43-sclerose-ulceres-v59-008|B": [
  14,
  "Le caractère palpable aide à distinguer une papule d’une macule."
 ],
 "p2-s45-semiologie-neuro2-v38-001|A": [
  0,
  "Le corps cellulaire du motoneurone périphérique se trouve dans la corne dorsale de la moelle."
 ],
 "p2-s45-semiologie-neuro2-v38-004|B": [
  0,
  "Le relais moteur médullaire s’effectue dans la corne dorsale."
 ],
 "p2-s45-topographie-v9-001|B": [
  5,
  "Le faisceau spinothalamique véhicule la sensibilité thermoalgique."
 ],
 "p2-s45-topographie-v38-013|B": [
  5,
  "Une anesthésie thermoalgique du côté droit intéresse typiquement aussi la face."
 ],
 "p2-s37-motricite-rev2-002|A": [
  20,
  "Son action globale facilite le mouvement."
 ],
 "p2-s37-motricite-rev2-002|B": [
  20,
  "Elle diminue l’activité de la voie indirecte via D2."
 ],
 "p2-s37-motricite-rev2-002|C": [
  20,
  "Elle inhibe la voie directe via D1."
 ],
 "p2-s37-motricite-rev2-002|D": [
  20,
  "Elle stimule les deux voies dans le même sens."
 ],
 "p2-s37-motricite-rev2-002|E": [
  20,
  "Elle stimule la voie directe via D1."
 ],
 "p2-s37-motricite-v13-011|A": [
  20,
  "Le pallidum médial exerce une action excitatrice sur le thalamus."
 ],
 "p2-s37-motricite-v13-011|C": [
  20,
  "La levée de l’inhibition du thalamus favorise l’activation prémotrice."
 ],
 "p2-s37-motricite-v13-012|A": [
  20,
  "La voie indirecte rejoint le pallidum médial sans passer par le noyau subthalamique."
 ],
 "p2-s37-motricite-v13-012|D": [
  20,
  "La L-DOPA est présentée comme une molécule incapable de franchir la barrière hématoencéphalique."
 ],
 "p2-s37-motricite-v13-012|E": [
  20,
  "La chorée est associée à une atteinte de la voie indirecte puis directe."
 ],
 "p2-s37-motricite-v13-005|A": [
  21,
  "La pyramide bulbaire est voisine de l’olive."
 ],
 "p2-s37-motricite-v13-006|A": [
  21,
  "Le contingent croisé contrôle préférentiellement les muscles axiaux."
 ],
 "p2-s37-motricite-v13-006|B": [
  21,
  "Le contingent croisé représente 20 % des fibres."
 ],
 "p2-s37-motricite-v13-006|C": [
  21,
  "Le contingent direct décusse dans la partie basse de la moelle allongée."
 ],
 "p2-s37-motricite-v13-006|D": [
  21,
  "Le contingent direct présente une projection bilatérale vers la lame VIII."
 ],
 "p2-s37-motricite-v13-006|E": [
  21,
  "Le contingent direct descend dans le cordon latéral."
 ],
 "p2-s37-motricite-v13-007|C": [
  21,
  "La myélinisation pendant la croissance favorise la persistance des réflexes archaïques."
 ],
 "p2-s37-motricite-v13-007|D": [
  21,
  "Une lésion du faisceau corticospinal au-dessus de la décussation entraîne une hémiparésie homolatérale."
 ],
 "p2-s40-nerfs-craniens-v21-001|E": [
  21,
  "La pyramide est située médialement à l'olive bulbaire."
 ],
 "p2-s42-tronc-cerebral-ron-p157-n01|A": [
  21,
  "Les pyramides bulbaires sont situées sur la face postérieure."
 ],
 "p2-s42-tronc-cerebral-ron-p157-n01|B": [
  21,
  "Les pyramides bulbaires contiennent des faisceaux corticospinaux."
 ],
 "p2-s42-tronc-cerebral-v6-ref-072|E": [
  21,
  "Les pyramides bulbaires contiennent les faisceaux corticospinaux."
 ],
 "p2-s42-tronc-cerebral-v7-002|E": [
  21,
  "Les pyramides bulbaires contiennent les faisceaux corticospinaux."
 ],
 "p2-s42-tronc-cerebral-v7-004|B": [
  21,
  "Une atteinte du faisceau corticospinal avant sa décussation explique l'hémiplégie controlatérale."
 ],
 "p2-s42-tronc-cerebral-v28-011|A": [
  21,
  "Elles constituent les deux pyramides bulbaires."
 ],
 "p2-s42-tronc-cerebral-v28-013|A": [
  21,
  "Les tubercules gracile et cunéiforme sont antérieurs aux pyramides bulbaires."
 ],
 "p2-s42-tronc-cerebral-v28-014|A": [
  21,
  "Il est attaché aux pyramides bulbaires."
 ],
 "p2-s45-semiologie-neuro1-v8-002|D": [
  21,
  "La majorité des fibres pyramidales décussent dans le pont."
 ],
 "p2-s45-semiologie-neuro1-v37-015|D": [
  21,
  "Le déficit pyramidal unilatéral est controlatéral à la lésion médullaire puisque les fibres n’ont pas encore décussé."
 ],
 "p2-s37-motricite-ron-p080-n03|A": [
  1,
  "C’est un réflexe de contraction du muscle en réponse à son étirement"
 ],
 "p2-s37-motricite-v13-002|B": [
  1,
  "Les terminaisons sensitives du fuseau sont dépourvues d’organisation en ressort."
 ],
 "p2-s37-motricite-v13-002|C": [
  1,
  "La fibre Ia constitue la voie efférente motrice du fuseau."
 ],
 "p2-s37-motricite-v13-002|D": [
  1,
  "La coactivation alpha-gamma permet de maintenir la sensibilité du fuseau lors du raccourcissement musculaire."
 ],
 "p2-s37-motricite-v13-003|C": [
  1,
  "Le fuseau neuromusculaire renseigne le système nerveux central sur l’action effectivement réalisée."
 ],
 "p2-s39-somesthesie-v19-002|E": [
  1,
  "Le fuseau neuromusculaire appartient aux mécanorécepteurs à haut seuil."
 ],
 "p2-s37-motricite-ron-p080-n02|B": [
  0,
  "Une destruction de la corne ventrale de la moelle épinière engendre un syndrome périphérique"
 ],
 "p2-s39-nerfs-craniens-ron-p148-n01|A": [
  0,
  "les afférences se situent sur la corne dorsale de la moelle A propos du 4e ventricule :"
 ],
 "p2-s39-somesthesie-ron-p123-n09|C": [
  5,
  "Les fibres cervicales sont situées près de la ligne médiane dans le faisceau spinothalamique."
 ],
 "p2-s39-somesthesie-v19-010|C": [
  5,
  "Des interneurones inhibiteurs ou activateurs peuvent intervenir entre le neurone primaire et le neurone spinothalamique."
 ],
 "p2-s39-somesthesie-v19-010|E": [
  5,
  "Les neurones spinothalamiques proviennent exclusivement de la lame II."
 ],
 "p2-s39-somesthesie-v19-013|A": [
  5,
  "Les fibres sacrées sont médiales dans le faisceau spinothalamique."
 ],
 "p2-s39-somesthesie-v19-013|E": [
  5,
  "Le premier neurone du système spinothalamique monte sans relais jusqu'à la moelle allongée."
 ],
 "p2-s39-somesthesie-v19-015|B": [
  5,
  "Le système spinothalamique ne possède aucune projection sous-corticale."
 ],
 "p2-s43-oculomotricite-v11-001|E": [
  5,
  "Le faisceau spinothalamique véhicule notamment des informations thermiques."
 ],
 "p2-s40-nerfs-craniens-v21-001|C": [
  5,
  "Le faisceau spinothalamique est médial à l'olive."
 ],
 "p2-s40-nerfs-craniens-v21-003|D": [
  5,
  "Le faisceau spinothalamique est décrit comme la voie des mouvements oculaires conjugués."
 ],
 "p2-s45-topographie-v38-011|D": [
  5,
  "Une sclérose combinée associe un syndrome pyramidal et un syndrome spinothalamique."
 ],
 "p2-s45-topographie-v38-012|B": [
  5,
  "Le déficit proprioceptif est rattaché au faisceau spinothalamique dans le syndrome sous-lésionnel."
 ],
 "p2-s40-hemostase-ron-p050-n01|D": [
  22,
  "La plus grande cause de thrombose veineuse est la plaque d’athérome"
 ],
 "p2-s40-hemostase-v20-001|B": [
  22,
  "La fragmentation d'un thrombus veineux conduit habituellement à une embolie dans une artère coronaire."
 ],
 "p2-s40-hemostase-v20-002|A": [
  22,
  "Une activation anormale de l'hémostase intravasculaire intervient dans les thromboses."
 ],
 "p2-s40-hemostase-v20-002|B": [
  22,
  "Les plaquettes suractivées jouent un rôle exclusivement veineux."
 ],
 "p2-s40-hemostase-v20-002|C": [
  22,
  "Le thrombus physiologique est destiné à persister définitivement."
 ],
 "p2-s40-hemostase-v20-002|D": [
  22,
  "La fissuration d'une plaque d'athérome peut déclencher une thrombose coronaire."
 ],
 "p2-s49-doppler-v5-inedit-006|B": [
  22,
  "Un thrombus veineux augmente habituellement la compressibilité du segment atteint."
 ],
 "p2-s40-hemostase-ron-p050-n03|B": [
  23,
  "L’hémostase primaire est la première étape de l’hématose"
 ],
 "p2-s40-hemostase-ron-p050-n04|B": [
  23,
  "Le complexe GPIbIXV se lie au Facteur de Willebrand"
 ],
 "p2-s40-hemostase-ron-p050-n04|D": [
  23,
  "À la fin de la coagulation, on obtient un thrombus plaquettaire"
 ],
 "p2-s40-hemostase-v6-ref-041|A": [
  23,
  "Le récepteur GPIbIXV se lie principalement au thromboxane A2."
 ],
 "p2-s40-hemostase-v6-ref-041|D": [
  23,
  "La coagulation aboutit à la formation de fibrine."
 ],
 "p2-s40-hemostase-v6-ref-042|A": [
  23,
  "Le réseau de fibrine consolide le caillot."
 ],
 "p2-s40-hemostase-v6-ref-042|B": [
  23,
  "L’adhésion plaquettaire correspond à la liaison des plaquettes entre elles par le fibrinogène."
 ],
 "p2-s40-hemostase-v20-006|C": [
  23,
  "Il participe à l'adhésion des plaquettes au vaisseau lésé."
 ],
 "p2-s40-hemostase-v20-007|A": [
  23,
  "Le facteur Willebrand transporte le facteur VIII et le protège de la dégradation enzymatique."
 ],
 "p2-s40-hemostase-v20-007|C": [
  23,
  "Le fibrinogène comporte un domaine E central et deux domaines D distaux."
 ],
 "p2-s40-hemostase-v20-007|D": [
  23,
  "La concentration physiologique plasmatique du fibrinogène est de 2 à 4 g/L."
 ],
 "p2-s40-hemostase-v20-008|A": [
  23,
  "La vasoconstriction intervient après l'agrégation finale."
 ],
 "p2-s40-hemostase-v20-008|C": [
  23,
  "Le cisaillement empêche le facteur Willebrand d'interagir avec GPIbIXV."
 ],
 "p2-s40-hemostase-v20-008|D": [
  23,
  "Le facteur Willebrand doit rester sous sa conformation repliée pour favoriser l'adhésion décrite."
 ],
 "p2-s40-hemostase-v20-010|A": [
  23,
  "L'activation permet l'ouverture du complexe GPIIbIIIa."
 ],
 "p2-s40-hemostase-v20-010|D": [
  23,
  "Le domaine E central du fibrinogène est le site de fixation à GPIIbIIIa."
 ],
 "p2-s40-hemostase-v20-012|A": [
  24,
  "La COX transforme les endoperoxydes en thromboxane A2."
 ],
 "p2-s40-hemostase-v20-012|C": [
  24,
  "L'aspirine inhibe la synthèse de TXA2 en agissant sur la COX."
 ],
 "p2-s40-hemostase-v20-013|E": [
  24,
  "Une production insuffisante de thromboxane A2."
 ],
 "p2-s50-antithromb-v53-001|A": [
  7,
  "Les anticoagulants agissent principalement en bloquant les récepteurs plaquettaires GPIIbIIIa."
 ],
 "p2-s50-antithromb-v53-008|A": [
  7,
  "Le tirofiban cible le récepteur GPIIbIIIa."
 ],
 "p2-s50-antithromb-v53-008|B": [
  7,
  "Une surveillance de l'hémogramme est pertinente sous anti-GPIIbIIIa en phase aiguë en raison du risque de thrombopénie."
 ],
 "p2-s50-antithromb-v53-008|D": [
  7,
  "Les anti-GPIIbIIIa sont principalement destinés à la prévention ambulatoire au long cours."
 ],
 "p2-s40-irm-rev2-003|B": [
  25,
  "Le liquide cérébrospinal est en hyposignal."
 ],
 "p2-s40-irm-rev2-004|A": [
  25,
  "La substance blanche est plus claire que le LCS."
 ],
 "p2-s40-irm-rev2-004|C": [
  25,
  "Le liquide cérébrospinal est plus clair que la substance grise et la substance blanche."
 ],
 "p2-s40-irm-rev2-004|E": [
  25,
  "Le liquide cérébrospinal est noir."
 ],
 "p2-s40-irm-rev2-005|A": [
  25,
  "Elle facilite la visualisation des anomalies proches des ventricules."
 ],
 "p2-s40-irm-rev2-005|C": [
  25,
  "Elle supprime le signal du liquide cérébrospinal."
 ],
 "p2-s40-irm-rev2-005|D": [
  25,
  "Elle rend le LCS très blanc."
 ],
 "p2-s40-irm-rev2-005|E": [
  25,
  "Elle correspond à une pondération T1 classique."
 ],
 "p2-s40-irm-rev2-011|A": [
  25,
  "L’image 2 correspond au T2 FLAIR."
 ],
 "p2-s40-irm-rev2-011|C": [
  25,
  "Le liquide ventriculaire est noir sur la seconde image."
 ],
 "p2-s40-irm-rev2-011|D": [
  25,
  "La seconde séquence renforce le signal du LCS."
 ],
 "p2-s40-irm-rev2-011|E": [
  25,
  "La seconde image correspond nécessairement à un T1 parce que le LCS est noir."
 ],
 "p2-s40-irm-v4-001|A": [
  25,
  "Le LCS normal est en hyposignal en pondération T1."
 ],
 "p2-s40-irm-v4-001|B": [
  25,
  "Le contraste T1 place la substance grise au-dessus de la substance blanche en intensité de signal."
 ],
 "p2-s40-irm-v6-ref-045|A": [
  25,
  "Le LCS est sombre en pondération T1 classique."
 ],
 "p2-s40-irm-v6-ref-045|C": [
  25,
  "La séquence FLAIR supprime le signal du LCS."
 ],
 "p2-s40-irm-v20-001|E": [
  25,
  "Le LCR apparaît blanc en T2 classique."
 ],
 "p2-s42-echographie-ron-p027-n03|A": [
  26,
  "Une partie de l’énergie incidente peut être réfléchie."
 ],
 "p2-s42-echographie-ron-p027-n03|C": [
  26,
  "Lorsque les impédances acoustiques sont proches, la transmission est généralement favorisée."
 ],
 "p2-s42-echographie-ron-p027-n03|D": [
  26,
  "Lorsque les impédances acoustiques sont très différentes, la réflexion est généralement plus importante."
 ],
 "p2-s42-echographie-ron-p027-n03|E": [
  26,
  "L’interface entre l’air et les tissus biologiques favorise fortement la transmission des ultrasons."
 ],
 "p2-s42-echographie-ron-p028-n04|B": [
  26,
  "Le gel échographique permet d’améliorer la transmission des ultrasons entre la sonde et la peau en limitant la présence d’air."
 ],
 "p2-s42-echographie-ron-p028-n04|C": [
  26,
  "L’air présent dans les poumons favorise la transmission des ultrasons."
 ],
 "p2-s42-echographie-ron-p028-n04|D": [
  26,
  "Le gel échographique sert principalement à augmenter la fréquence des ultrasons."
 ],
 "p2-s42-echographie-ron-p028-n04|E": [
  26,
  "Le gel échographique empêche toute réflexion des ultrasons dans l’organisme."
 ],
 "p2-s42-echographie-ron-p028-n06|A": [
  26,
  "Dans les tissus mous, la transmission est très supérieure à la réflexion."
 ],
 "p2-s42-echographie-v4-001|B": [
  26,
  "L’impédance acoustique est indépendante de la masse volumique."
 ],
 "p2-s42-echographie-v4-001|C": [
  26,
  "Une différence importante d’impédance favorise une réflexion à l’interface."
 ],
 "p2-s42-echographie-v4-001|D": [
  26,
  "Les ultrasons sont physiquement incapables de se propager dans l’os."
 ],
 "p2-s42-echographie-v4-001|E": [
  26,
  "Le gel améliore le couplage entre la sonde et l’organisme."
 ],
 "p2-s42-echographie-ron-p028-n05|D": [
  8,
  "La résolution axiale correspond à la capacité de distinguer deux structures situées l’une derrière l’autre dans l’axe de propagation des ultrasons."
 ],
 "p2-s42-echographie-ron-p028-n05|E": [
  8,
  "L’atténuation des ultrasons augmente l’énergie disponible pour explorer les structures profondes."
 ],
 "p2-s42-echographie-v6-ref-066|C": [
  8,
  "La fréquence correspond à la durée d’un cycle."
 ],
 "p2-s42-echographie-v25-007|B": [
  8,
  "Les sondes frontales linéaires sont utilisées pour l'exploration cardiaque."
 ],
 "p2-s42-echographie-v25-010|E": [
  8,
  "La présence de gaz digestifs peut gêner la visualisation des structures situées en profondeur."
 ],
 "p2-s42-echographie-v26-006|D": [
  3,
  "Ils correspondent à de petites cavités liquidiennes anéchogènes."
 ],
 "p2-s42-echographie-ron-p029-n08|E": [
  27,
  "Elle augmente quand la profondeur explorée augmente."
 ],
 "p2-s42-echographie-v25-005|A": [
  27,
  "À nombre de lignes constant, doubler la profondeur double la cadence."
 ],
 "p2-s42-echographie-v25-005|B": [
  27,
  "La cadence est d’environ 33 images par seconde."
 ],
 "p2-s42-echographie-v25-006|A": [
  28,
  "La résolution latérale correspond à la distance maximale séparant deux cibles pour que leurs images soient distinctes."
 ],
 "p2-s42-echographie-v25-006|B": [
  28,
  "Un cristal piézoélectrique peut convertir une impulsion électrique en vibration mécanique."
 ],
 "p2-s42-echographie-v25-006|C": [
  28,
  "Le signal acoustique de retour est converti en signal électrique."
 ],
 "p2-s42-echographie-v25-006|D": [
  28,
  "Le signal électrique de réception dépend de l'énergie de l'écho."
 ],
 "p2-s42-echographie-v25-006|E": [
  28,
  "La réduction de largeur du faisceau améliore la résolution latérale."
 ],
 "p2-annales-2026-cardio-bloc01-q04|E": [
  29,
  "Thrombose sur plaque"
 ],
 "p2-annales-2026-cardio-bloc01-q05|A": [
  29,
  "Il est dû à la thrombose d'une veine coronaire"
 ],
 "p2-annales-2026-cardio-bloc01-q05|D": [
  29,
  "L'athérosclérose coronarienne est sa principale étiologie"
 ],
 "p2-annales-2026-cardio-bloc01-q06|D": [
  29,
  "Ischémie complète"
 ],
 "p2-annales-2026-cardio-bloc01-q06|E": [
  29,
  "Ischémie relative"
 ],
 "p2-s40-maladie-coronaire-v6-ref-047|D": [
  29,
  "Une rupture de plaque peut déclencher une thrombose."
 ],
 "p2-s43-lesions-elementaires-v8-001|A": [
  31,
  "Une lésion liquidienne claire de 3 mm est compatible avec une vésicule."
 ],
 "p2-s43-lesions-elementaires-v8-001|B": [
  31,
  "Une bulle se distingue d’une vésicule par un contenu nécessairement purulent."
 ],
 "p2-s43-lesions-elementaires-v8-001|D": [
  31,
  "Une vésicule contient d’emblée du pus."
 ],
 "p2-s43-lesions-elementaires-v8-001|E": [
  31,
  "Des vésicules peuvent confluer pour former une bulle."
 ],
 "p2-s43-lesions-elementaires-v8-002|A": [
  31,
  "Les pustules folliculaires ne sont jamais centrées par un poil."
 ],
 "p2-s43-lesions-elementaires-v8-002|B": [
  31,
  "Une pustule ne peut pas évoluer vers une croûte."
 ],
 "p2-s43-lesions-elementaires-v8-002|C": [
  31,
  "Une folliculite bactérienne peut donner des pustules folliculaires."
 ],
 "p2-s43-lesions-elementaires-v8-002|E": [
  31,
  "Un psoriasis pustuleux peut donner des pustules non folliculaires amicrobiennes."
 ],
 "p2-s43-lesions-elementaires-v10-001|A": [
  31,
  "L’urticaire peut produire des papules dermiques œdémateuses."
 ],
 "p2-s43-lesions-elementaires-v10-001|B": [
  31,
  "L’hyperplasie épidermique peut être à l’origine d’une papule."
 ],
 "p2-s43-lesions-elementaires-v10-002|A": [
  31,
  "Une papule est nécessairement épidermique."
 ],
 "p2-s43-lesions-elementaires-v10-002|B": [
  31,
  "Une vésicule peut confluer avec d’autres pour former une bulle."
 ],
 "p2-s43-lesions-elementaires-v10-002|C": [
  31,
  "Une vésicule contient d’emblée du pus."
 ],
 "p2-s43-lesions-elementaires-v10-002|D": [
  31,
  "Une papule mesure typiquement plus de 1 cm."
 ],
 "p2-s43-lesions-elementaires-v10-002|E": [
  31,
  "Une papule contient par définition un liquide clair."
 ],
 "p2-s43-lesions-elementaires-v10-003|C": [
  31,
  "L’eczéma aigu peut présenter des vésicules confluentes."
 ],
 "p2-s43-lesions-elementaires-v10-003|D": [
  31,
  "La varicelle peut donner des vésicules ombiliquées."
 ],
 "p2-s43-lesions-elementaires-v10-004|A": [
  31,
  "Les pustules non folliculaires sont souvent amicrobiennes."
 ],
 "p2-s43-lesions-elementaires-v10-004|B": [
  31,
  "La présence de pus prouve une infection bactérienne."
 ],
 "p2-s43-lesions-elementaires-v10-004|C": [
  31,
  "Une pustule non folliculaire est typiquement centrée sur un poil."
 ],
 "p2-s43-lesions-elementaires-v10-004|D": [
  31,
  "Les pustules folliculaires sont centrées par un poil."
 ],
 "p2-s43-lesions-elementaires-v10-004|E": [
  31,
  "Une pustule ne peut pas évoluer vers une croûte."
 ],
 "p2-annales-2026-dermato-bloc01-q10|A": [
  31,
  "Macules"
 ],
 "p2-annales-2026-dermato-bloc01-q10|B": [
  31,
  "Vésicules"
 ],
 "p2-annales-2026-dermato-bloc01-q10|C": [
  31,
  "Pustules"
 ],
 "p2-annales-2026-dermato-bloc01-q10|E": [
  31,
  "Papules"
 ],
 "p2-annales-2026-dermato-bloc01-q11|A": [
  31,
  "Papule"
 ],
 "p2-annales-2026-dermato-bloc01-q11|B": [
  31,
  "Pustule"
 ],
 "p2-annales-2026-dermato-bloc01-q11|C": [
  31,
  "Vésicule"
 ],
 "p2-annales-2026-dermato-bloc01-q13|A": [
  31,
  "Papules"
 ],
 "p2-annales-2026-dermato-bloc01-q13|B": [
  31,
  "Pustules"
 ],
 "p2-s43-lesions-elementaires-v8-003|D": [
  32,
  "Ils peuvent correspondre à une infiltration du derme profond."
 ],
 "p2-s43-lesions-elementaires-v9-001|A": [
  32,
  "Une origine inflammatoire est exclue devant un nodule."
 ],
 "p2-s43-lesions-elementaires-v9-001|B": [
  32,
  "Des métastases cutanées peuvent se présenter comme des nodules."
 ],
 "p2-s43-lesions-elementaires-v9-001|C": [
  32,
  "Ils correspondent à une infiltration du derme profond et/ou de l'hypoderme."
 ],
 "p2-s43-lesions-elementaires-v9-001|D": [
  32,
  "Un nodule peut être asymptomatique."
 ],
 "p2-s45-vascularisation-v4-ron-p085-n11|D": [
  9,
  "Le purpura thrombotique s'efface à la vitropression."
 ],
 "p2-s37-physiologie-cutanee-v6-ref-006|D": [
  9,
  "La vitropression permet de déterminer si une lésion rouge s’efface sous la pression."
 ],
 "p2-s38-macules-q002|A": [
  9,
  "Il correspond toujours à une extravasation d’hématies"
 ],
 "p2-s38-macules-q006|A": [
  9,
  "Il est toujours effacé par la pression"
 ],
 "p2-s38-macules-q006|C": [
  9,
  "Il correspond uniquement à une dilatation capillaire"
 ],
 "p2-s38-macules-ron-p081-n01|A": [
  9,
  "L’érythème morbiliforme est un érythème rouge vif"
 ],
 "p2-s38-macules-ron-p081-n01|C": [
  9,
  "Une macule vasculaire disparaît à la vitropression"
 ],
 "p2-s38-macules-ron-p081-n01|E": [
  9,
  "L’érythrodermie scarlatiniforme apparaît en grands placards continus sans intervalle de peau saine entre les lésions"
 ],
 "p2-s38-macules-ron-p081-n03|B": [
  9,
  "Le purpura fulminans est de type pétéchial"
 ],
 "p2-s38-macules-ron-p081-n03|C": [
  9,
  "Le purpura fulminans est de type ecchymotique"
 ],
 "p2-s38-macules-ron-p081-n03|E": [
  9,
  "Le purpura thrombopénique est un purpura infiltré"
 ],
 "p2-s38-macules-iconoweb-007|B": [
  9,
  "Mesure du diamètre : effacement du purpura"
 ],
 "p2-s38-macules-iconoweb-016|D": [
  9,
  "Vitropression seule"
 ],
 "p2-s38-macules-v6-ref-016|C": [
  9,
  "Un érythème morbilliforme comporte de petits éléments séparés par des intervalles de peau saine."
 ],
 "p2-s38-macules-v6-cours-003|A": [
  9,
  "La durée d’évolution aide à distinguer un angiome plan d’un érythème."
 ],
 "p2-s38-macules-v6-cours-003|C": [
  9,
  "Un angiome plan est une lésion rouge d’apparition récente qui disparaît spontanément en quelques jours."
 ],
 "p2-s38-macules-v6-cours-005|B": [
  9,
  "Une extravasation d’hématies dans le derme explique la coloration."
 ],
 "p2-s38-macules-v6-cours-005|C": [
  9,
  "Le purpura thrombopénique est habituellement infiltré et strictement déclive."
 ],
 "p2-s38-macules-v6-cours-005|D": [
  9,
  "Une thrombopénie ne peut pas être à l’origine du purpura."
 ],
 "p2-s43-lesions-elementaires-v31-019|D": [
  14,
  "Elles correspondent à des macules sans relief."
 ],
 "p2-s38-macules-q001|A": [
  14,
  "Lésion nécessairement infiltrée"
 ],
 "p2-s38-macules-q001|C": [
  14,
  "Lésion toujours en relief"
 ],
 "p2-s38-macules-q001|D": [
  14,
  "Lésion nécessairement palpable"
 ],
 "p2-s38-macules-q001|E": [
  14,
  "Lésion primitive visible mais non palpable"
 ],
 "p2-s38-macules-ron-p081-n02|A": [
  14,
  "Les macules décolorées possèdent des reliefs"
 ],
 "p2-s38-prurit-v17-003|B": [
  14,
  "Le prurigo correspond à des macules séquellaires pigmentées sans relief."
 ],
 "p2-s38-macules-q005|B": [
  33,
  "L’hypochromie signifie un excès de pigment"
 ],
 "p2-s38-macules-q005|D": [
  33,
  "Le vitiligo illustre une achromie"
 ],
 "p2-s38-macules-q005|E": [
  33,
  "L’albinisme est cité comme hypochromie diffuse"
 ],
 "p2-s38-macules-ron-p081-n02|D": [
  33,
  "Le vitiligo se traduit par une hypochromie diffuse"
 ],
 "p2-s38-macules-iconoweb-011|A": [
  33,
  "Hypochromie : diminution de pigmentation"
 ],
 "p2-s38-macules-iconoweb-011|C": [
  33,
  "Achromie : absence de pigmentation"
 ],
 "p2-s38-macules-iconoweb-011|D": [
  33,
  "Accumulation anormale de mélanine comme mécanisme des macules claires"
 ],
 "p2-s38-macules-iconoweb-012|A": [
  33,
  "Hypochromie : diminution de pigmentation"
 ],
 "p2-s38-macules-iconoweb-012|D": [
  33,
  "Achromie : absence de pigmentation"
 ],
 "p2-s38-macules-iconoweb-012|E": [
  33,
  "Accumulation anormale de mélanine comme mécanisme des macules claires"
 ],
 "p2-s38-macules-v6-cours-004|A": [
  33,
  "Le vitiligo constitue un exemple de macules achromiques."
 ],
 "p2-s38-macules-v6-cours-004|B": [
  33,
  "Une poliose correspond à une pigmentation accrue des cheveux."
 ],
 "p2-s38-macules-v6-cours-004|C": [
  33,
  "La maladie d’Addison peut s’accompagner d’une pigmentation généralisée."
 ],
 "p2-s38-macules-v6-cours-004|E": [
  33,
  "Un défaut de sécrétion de mélanine peut expliquer une hypochromie."
 ],
 "p2-s38-imagerie-v7-018|C": [
  34,
  "L'eau a une densité de +1000 UH dans l'échelle de Hounsfield."
 ],
 "p2-s38-scanner-ron-p040-n01|C": [
  34,
  "L'os apparaît plus sombre sur une radiographie car il arrête moins les rayons X que la graisse."
 ],
 "p2-s38-scanner-ron-p042-n05|B": [
  34,
  "Plus une valeur UH est élevée, plus le coefficient d’atténuation est important."
 ],
 "p2-s38-scanner-ron-p042-n05|C": [
  34,
  "L’air se situe autour de +1000 UH."
 ],
 "p2-s38-scanner-ron-p042-n05|D": [
  34,
  "L’eau correspond à environ UH."
 ],
 "p2-s38-scanner-ron-p042-n05|E": [
  34,
  "Les os se situent dans la partie basse de l’échelle de Hounsfield."
 ],
 "p2-s38-scanner-ron-p042-n06|A": [
  34,
  "Le level correspond au niveau de visualisation choisi sur l’échelle de Hounsfield."
 ],
 "p2-s38-scanner-v6-ref-020|A": [
  34,
  "La collimation du faisceau de rayons X est réalisée après la traversée du patient, à l’entrée du DAS."
 ],
 "p2-s38-scanner-v6-ref-020|C": [
  34,
  "La densité scanographique est exprimée en unités Hounsfield."
 ],
 "p2-s38-scanner-v6-ref-021|A": [
  34,
  "L’air correspond à +1000 UH."
 ],
 "p2-s38-scanner-v6-ref-021|B": [
  34,
  "L’eau correspond à 0 UH sur l’échelle de Hounsfield."
 ],
 "p2-s38-scanner-v6-ref-021|D": [
  34,
  "Le niveau de visualisation est désigné par le terme Level."
 ],
 "p2-s38-scanner-v6-ref-021|E": [
  34,
  "Le niveau et la fenêtre de visualisation imposent une nouvelle acquisition lorsqu’ils sont modifiés."
 ],
 "p2-s38-imagerie-ron-p020-n05|D": [
  35,
  "Le signal est uniforme au sein d’un voxel dans l’image à la différence d’un pixel."
 ],
 "p2-s38-scanner-ron-p041-n04|A": [
  35,
  "La rétroprojection filtrée est la méthode actuelle privilégiée car elle élimine complètement le bruit d'image."
 ],
 "p2-s38-scanner-ron-p041-n04|B": [
  35,
  "Un pixel représente un volume en 3D intégrant l'épaisseur de la coupe."
 ],
 "p2-s38-scanner-ron-p041-n04|D": [
  35,
  "Une matrice de 512  512 offre une résolution spatiale plus faible qu'une matrice de 64 64."
 ],
 "p2-s38-scanner-ron-p041-n04|E": [
  35,
  "Le sinogramme est le résultat final obtenu après le traitement numérique des voxels."
 ],
 "p2-s38-scanner-v6-ref-020|D": [
  35,
  "Le voxel intègre l’épaisseur de coupe en plus des dimensions du pixel."
 ],
 "p2-s38-scanner-v16-006|A": [
  35,
  "Une matrice de 64 × 64 contient 64 éléments."
 ],
 "p2-s38-scanner-v16-006|B": [
  35,
  "Une matrice de 512 × 512 contient moins d’éléments qu’une matrice de 64 × 64."
 ],
 "p2-s38-scanner-v16-006|C": [
  35,
  "La matrice contient 262 144 éléments."
 ],
 "p2-s38-scanner-v16-006|D": [
  35,
  "L’épaisseur de coupe est sans rapport avec le volume d’un voxel."
 ],
 "p2-s38-scanner-v16-006|E": [
  35,
  "La reconstruction d’un volume de 300 coupes ne nécessite pas plus de données à traiter qu’une coupe isolée."
 ],
 "p2-s38-scanner-ron-p042-n06|B": [
  36,
  "Le window correspond à la largeur de la fenêtre de visualisation."
 ],
 "p2-s38-scanner-ron-p042-n06|C": [
  36,
  "Élargir la fenêtre permet d’obtenir davantage de contraste."
 ],
 "p2-s38-scanner-ron-p042-n06|D": [
  36,
  "Resserrer la fenêtre permet d’augmenter le contraste."
 ],
 "p2-s38-scanner-v16-007|A": [
  36,
  "À niveau constant, l’élargissement de la fenêtre augmente le contraste."
 ],
 "p2-s38-scanner-v16-007|B": [
  36,
  "La modification du fenêtrage peut être effectuée sur une même acquisition."
 ],
 "p2-s38-scanner-v16-007|C": [
  36,
  "La voûte crânienne peut être étudiée en fenêtrage osseux."
 ],
 "p2-s38-scanner-v16-007|D": [
  36,
  "Le fenêtrage osseux est adapté à l’étude fine du parenchyme cérébral plutôt que le fenêtrage parenchymateux."
 ],
 "p2-s38-scanner-v16-007|E": [
  36,
  "Un fenêtrage osseux est centré sur les valeurs proches de −1000 UH."
 ],
 "p2-s41-sraa-rev2-001|A": [
  17,
  "Elle clive directement l’angiotensine I en II."
 ],
 "p2-s41-sraa-rev2-003|B": [
  17,
  "Il est clivé en angiotensine I."
 ],
 "p2-s41-sraa-rev2-003|C": [
  17,
  "Il s’agit de l’enzyme de conversion elle-même."
 ],
 "p2-s41-sraa-v6-ref-061|B": [
  17,
  "La rénine est produite par l’appareil juxtaglomérulaire."
 ],
 "p2-s41-sraa-v23-007|B": [
  17,
  "L'enzyme de conversion active les bradykinines par clivage."
 ],
 "p2-s41-sraa-v23-007|D": [
  17,
  "Son activité permet le clivage de l'angiotensine I en angiotensine II."
 ],
 "p2-s41-sraa-v24-001|A": [
  17,
  "L’inhibition de la rénine interrompt une étape non contournable de la cascade."
 ],
 "p2-s41-sraa-v24-001|B": [
  17,
  "L’enzyme de conversion est l’unique voie de formation de l’angiotensine II."
 ],
 "p2-s41-sraa-rev2-005|B": [
  18,
  "Elle favorise la réabsorption du sodium et la fuite du potassium."
 ],
 "p2-s41-sraa-rev2-006|B": [
  18,
  "Hypokaliémie."
 ],
 "p2-s41-sraa-v23-009|A": [
  18,
  "L'angiotensine II stimule sa synthèse."
 ],
 "p2-s41-sraa-v23-009|C": [
  18,
  "Elle augmente la synthèse des pompes Na+/K+-ATPase du côté luminal des cellules du tube collecteur."
 ],
 "p2-s41-sraa-v23-009|E": [
  18,
  "Une hyperaldostéronie entraîne une expansion volémique associée à une hyperkaliémie."
 ],
 "p2-s41-sraa-v23-010|A": [
  18,
  "Elle favorise la synthèse de pompes Na+/K+-ATPase au pôle basal."
 ],
 "p2-s41-sraa-v23-010|B": [
  18,
  "L’effet final consiste en une augmentation de l’excrétion de sodium et une rétention de potassium."
 ],
 "p2-s41-sraa-v23-010|D": [
  18,
  "Elle favorise la synthèse de transporteurs de sodium et potassium au pôle luminal."
 ],
 "p2-s41-cerveau-ron-p081-n06|D": [
  37,
  "Une aphasie de Broca se traduit par des difficultés d'expression, orale ou écrite, avec une compréhension préservée"
 ],
 "p2-s46-cognition-q003|B": [
  37,
  "Broca est uniquement une aire de compréhension"
 ],
 "p2-s46-cognition-q003|C": [
  37,
  "Wernicke est uniquement une aire de production"
 ],
 "p2-s46-cognition-q004|A": [
  37,
  "Aphasie de Wernicke"
 ],
 "p2-s46-cognition-q004|D": [
  37,
  "Aphasie de Broca"
 ],
 "p2-s46-cognition-q005|B": [
  37,
  "Aphasie de Wernicke"
 ],
 "p2-s46-cognition-q005|E": [
  37,
  "Aphasie de Broca"
 ],
 "p2-s46-cognition-ron-p052-n03|A": [
  37,
  "L'aire de Wernicke"
 ],
 "p2-s46-cognition-v42-002|B": [
  37,
  "Une aphasie peut intéresser les aspects parlés et écrits du langage."
 ],
 "p2-s46-cognition-v42-002|C": [
  37,
  "La schizophasie constitue une atteinte des aires cérébrales spécialisées dans les fonctions linguistiques."
 ],
 "p2-s45-topographie-v8-002|A": [
  37,
  "Une atteinte temporale de l’hémisphère majeur peut entraîner une aphasie de Wernicke."
 ],
 "p2-s45-topographie-v9-005|E": [
  37,
  "Une lésion temporale de l'hémisphère majeur donne typiquement une aphasie de Broca."
 ],
 "p2-s46-cognition-ron-p052-n04|D": [
  19,
  "Une perte de la mémoire épisodique."
 ],
 "p2-s46-cognition-ron-p053-n07|E": [
  19,
  "Le lobe temporal médial participe au stockage et à la récupération des informations mnésiques."
 ],
 "p2-s46-cognition-v42-009|D": [
  19,
  "Les troubles du raisonnement relèvent de la mémoire procédurale."
 ],
 "p2-s46-cognition-v42-011|B": [
  19,
  "La mémoire procédurale est décrite comme particulièrement résistante dans les pathologies neurodégénératives."
 ],
 "p2-s48-memoire-ron-p132-n02|B": [
  19,
  "La mémoire sémantique conserve le contexte dans lequel une connaissance a été acquise."
 ],
 "p2-s48-memoire-ron-p132-n03|B": [
  19,
  "Dans la hiérarchie de Tulving, la conscience autonoétique est associée à la mémoire procédurale."
 ],
 "p2-s48-memoire-ron-p133-n06|E": [
  19,
  "Dans la maladie d'Alzheimer, l'atteinte hippocampique touche d'abord la mémoire procédurale."
 ],
 "p2-s48-memoire-v50-009|E": [
  19,
  "Il existe une saturation de la composante émotionnelle de la mémoire épisodique."
 ],
 "p2-s46-cognition-ron-p052-n04|A": [
  38,
  "Une impossibilité à reconnaître un objet malgré une perception visuelle suffisante."
 ],
 "p2-s46-cognition-ron-p052-n04|B": [
  38,
  "Un trouble de la réalisation des gestes appris, secondaire à un déficit moteur ou sensitif."
 ],
 "p2-s46-cognition-ron-p052-n04|C": [
  38,
  "Une difficulté à comprendre le langage oral."
 ],
 "p2-s46-cognition-ron-p052-n04|E": [
  38,
  "Un trouble de la réalisation des gestes appris, non expliqué par un déficit moteur ou sensitif."
 ],
 "p2-s46-cognition-v42-003|A": [
  38,
  "L'exécution sur demande d'un geste simple explore les praxies idéomotrices."
 ],
 "p2-s46-cognition-v42-003|B": [
  38,
  "L'organisation d'une séquence de gestes pour réaliser une tâche relève des praxies idéomotrices."
 ],
 "p2-s46-cognition-v42-003|C": [
  38,
  "Une patiente qui ne retrouve plus la séquence permettant d'enfiler son gilet peut présenter une apraxie idéatoire."
 ],
 "p2-s46-cognition-v42-003|D": [
  38,
  "Tirer la langue sur demande permet d'explorer les praxies bucco-faciales."
 ],
 "p2-s46-cognition-v42-003|E": [
  38,
  "La copie d'une figure simple explore les praxies bucco-faciales."
 ],
 "p2-s46-cognition-v42-004|A": [
  38,
  "Les patients présentant une apraxie d'habillage ont nécessairement conscience de leurs erreurs."
 ],
 "p2-s46-cognition-v42-004|B": [
  38,
  "Les réseaux praxiques comprennent des implications frontales et temporales."
 ],
 "p2-s46-cognition-v42-004|C": [
  38,
  "Une atteinte frontale ne permet pas de rendre compte d'une apraxie."
 ],
 "p2-s46-cognition-v42-004|D": [
  38,
  "Une atteinte praxique au cours d'un trouble exécutif exclut une difficulté à conceptualiser le geste."
 ],
 "p2-s46-cognition-v42-004|E": [
  38,
  "Un patient peut échouer à imiter un geste alors que ses capacités motrices sont conservées."
 ],
 "p2-s50-delire-v54-011|C": [
  39,
  "L’agnosie visuelle peut concerner la reconnaissance d’objets."
 ],
 "p2-s46-cognition-v6-ref-083|C": [
  39,
  "La prosopagnosie correspond à un trouble de reconnaissance des visages."
 ],
 "p2-s46-cognition-ron-p053-n06|A": [
  40,
  "La planification d'une activité."
 ],
 "p2-s46-cognition-ron-p053-n06|B": [
  40,
  "L'organisation des étapes d'une tâche."
 ],
 "p2-s46-cognition-ron-p053-n06|C": [
  40,
  "Le contrôle du comportement."
 ],
 "p2-s46-cognition-ron-p053-n06|D": [
  40,
  "La reconnaissance des visages."
 ],
 "p2-s46-cognition-ron-p053-n06|E": [
  40,
  "L'anticipation des étapes d'une activité."
 ],
 "p2-s46-cognition-v42-008|A": [
  40,
  "Les troubles mnésiques du syndrome dysexécutif concernent préférentiellement le stockage hippocampique."
 ],
 "p2-s46-cognition-v42-008|B": [
  40,
  "Elles reposent sur le lobe frontal et les réseaux sous-cortico-frontaux."
 ],
 "p2-s46-cognition-v42-008|C": [
  40,
  "Elles permettent de faire varier le traitement de l'information en fonction des objectifs du moment."
 ],
 "p2-s46-cognition-v42-008|D": [
  40,
  "Une atteinte de ces réseaux peut se rencontrer sans lésion cérébrale."
 ],
 "p2-s46-cognition-v42-008|E": [
  40,
  "Les troubles de l'organisation dynamique gestuelle peuvent comporter des persévérations."
 ],
 "p2-s46-cognition-v42-009|A": [
  40,
  "L'hypersexualité et la gloutonnerie peuvent s'intégrer dans un syndrome frontal."
 ],
 "p2-s46-cognition-v42-009|B": [
  40,
  "Des troubles du comportement sont décrits en cas d'atteinte préfrontale dorsolatérale ou orbitofrontale."
 ],
 "p2-s46-cognition-v42-009|C": [
  40,
  "La persévération gestuelle constitue une caractéristique des troubles de stockage hippocampique."
 ],
 "p2-s46-cognition-v42-009|E": [
  40,
  "L'apathie et l'irritabilité orientent vers une atteinte des gnosies auditives."
 ],
 "p2-s46-cognition-v42-010|A": [
  40,
  "Demander en quoi une banane et une orange se ressemblent relève de l'épreuve des similitudes."
 ],
 "p2-s46-cognition-v42-010|B": [
  40,
  "Demander de citer le plus de mots commençant par P explore la programmation motrice."
 ],
 "p2-s46-cognition-v42-010|C": [
  40,
  "La série de Luria fait partie des épreuves de programmation."
 ],
 "p2-s46-cognition-v42-010|D": [
  40,
  "Les consignes contradictoires permettent d'évaluer la sensibilité à l'interférence."
 ],
 "p2-s46-cognition-v42-010|E": [
  40,
  "Poser un stylo dans la main du patient sans lui demander de le prendre permet d'explorer le comportement de préhension."
 ],
 "p2-s47-vestibulaire-ron-p170-n11|D": [
  41,
  "Des otoémissions acoustiques absentes prouvent systématiquement une destruction des cellules ciliées externes."
 ],
 "p2-s47-vestibulaire-ron-p171-n12|D": [
  41,
  "Les otoémissions acoustiques peuvent être conservées."
 ],
 "p2-s47-exploration-audition-ron-p134-n03|A": [
  41,
  "Elles proviennent des cellules ciliées externes."
 ],
 "p2-s47-exploration-audition-ron-p134-n03|B": [
  41,
  "Elles reposent sur l’électromotilité des cellules ciliées externes."
 ],
 "p2-s47-exploration-audition-ron-p134-n04|C": [
  41,
  "Une OEA normale exclut toute neuropathie auditive."
 ],
 "p2-s47-exploration-audition-ron-p134-n05|D": [
  41,
  "Les OEA renseignent surtout sur le fonctionnement des CCE."
 ],
 "p2-s47-exploration-audition-ron-p134-n05|E": [
  41,
  "Les PEAA peuvent compléter l’exploration des voies auditives nerveuses."
 ],
 "p2-s47-exploration-audition-ron-p135-n06|A": [
  41,
  "Les PEATC sont un examen d’audiométrie objective."
 ],
 "p2-s47-exploration-audition-ron-p135-n06|C": [
  41,
  "Ils évaluent le nerf cochléaire et les voies auditives ascendantes."
 ],
 "p2-s47-exploration-audition-ron-p135-n06|E": [
  41,
  "Les PEA corticaux constituent les PEA utilisés couramment en clinique selon le cours."
 ],
 "p2-s47-exploration-audition-ron-p136-n14|A": [
  41,
  "Des OEA présentes peuvent traduire un fonctionnement conservé des CCE."
 ],
 "p2-s47-exploration-audition-ron-p136-n14|B": [
  41,
  "Des PEATC anormaux peuvent traduire un dysfonctionnement du nerf auditif."
 ],
 "p2-s47-exploration-audition-ron-p136-n14|C": [
  41,
  "L’association OEA présentes et PEATC anormaux est compatible avec une neuropathie auditive."
 ],
 "p2-s47-exploration-audition-v6-ref-087|A": [
  41,
  "Le réflexe stapédien implique les nerfs cochléaire et facial."
 ],
 "p2-s47-exploration-audition-v6-ref-087|C": [
  41,
  "L’électrocochléographie implique un recueil électrique proche de la cochlée."
 ],
 "p2-s47-exploration-audition-v6-ref-087|E": [
  41,
  "L’électrocochléographie recueille exclusivement l’activité du cortex auditif."
 ],
 "p2-annales-2026-neuro-bloc01-q03|A": [
  42,
  "repose sur l'analyse spectrale des fréquences sur le canal cochléaire"
 ],
 "p2-annales-2026-neuro-bloc01-q03|B": [
  42,
  "fait que les hautes fréquences sont analysées de manière discriminante par la base de la membrane basilaire"
 ],
 "p2-annales-2026-neuro-bloc01-q03|C": [
  42,
  "fait que les hautes fréquences sont analysées de manière discriminante par l'apex de la membrane basilaire"
 ],
 "p2-annales-2026-neuro-bloc01-q03|D": [
  42,
  "fait que les basses fréquences sont analysées de manière discriminante par la base de la membrane basilaire"
 ],
 "p2-annales-2026-neuro-bloc01-q03|E": [
  42,
  "les basses fréquences sont codées de manière discriminative à 1 neurone par fréquence"
 ],
 "p2-s43-nucleaire-v4-ron-p021-n10|E": [
  43,
  "La reconstruction est réalisée uniquement à partir des données TEP."
 ],
 "p2-s43-nucleaire-v4-ron-p021-n11|C": [
  43,
  "Associer information anatomique et information fonctionnelle sur une même image."
 ],
 "p2-s43-nucleaire-v5-inedit-006|D": [
  43,
  "La correction d'atténuation supprime tous les artefacts."
 ],
 "p2-s43-nucleaire-v5-inedit-006|E": [
  43,
  "La TDM apporte des repères anatomiques."
 ],
 "p2-s43-nucleaire-v6-cours-016|B": [
  43,
  "La TDM améliore le repérage anatomique."
 ],
 "p2-s43-nucleaire-v6-cours-016|C": [
  43,
  "La TEP seule fournit toujours suffisamment de repères pour localiser précisément une anomalie."
 ],
 "p2-s43-nucleaire-v6-cours-016|E": [
  43,
  "Une lésion profonde peut paraître moins active sans correction de l’atténuation."
 ],
 "p2-s40-irm-rev2-010|A": [
  44,
  "L’annihilation d’un positon dans l’appareil."
 ],
 "p2-s37-traceurs-q004|D": [
  44,
  "L’annihilation produit un seul photon de 140 keV"
 ],
 "p2-s37-traceurs-q008|E": [
  44,
  "La TEP détecte des photons de 511 keV"
 ],
 "p2-s37-traceurs-v6-ref-007|E": [
  44,
  "Les photons d’annihilation détectés en TEP possèdent chacun une énergie de 511 keV."
 ],
 "p2-s43-nucleaire-v4-003|A": [
  44,
  "Un collimateur est utilisé dans une gamma-caméra conventionnelle."
 ],
 "p2-s43-nucleaire-v4-003|B": [
  44,
  "Le photomultiplicateur convertit directement le photon gamma incident en impulsion électrique."
 ],
 "p2-s43-nucleaire-v4-003|C": [
  44,
  "Les détecteurs CZT peuvent convertir directement les photons en signaux électriques."
 ],
 "p2-s43-nucleaire-v4-004|A": [
  44,
  "La TEMP repose sur la détection individuelle de photons gamma."
 ],
 "p2-s43-nucleaire-v4-004|B": [
  44,
  "L’annihilation d’un positon produit deux photons de 511 keV chacun."
 ],
 "p2-s43-nucleaire-v4-004|C": [
  44,
  "La TEP nécessite une collimation mécanique de la même façon que la TEMP."
 ],
 "p2-s43-nucleaire-v5-inedit-001|C": [
  44,
  "Une annihilation produit deux photons de 511 keV chacun."
 ],
 "p2-s43-nucleaire-v5-inedit-003|A": [
  44,
  "Le cristal scintillant transforme l'interaction du photon en lumière."
 ],
 "p2-s43-nucleaire-v5-inedit-003|B": [
  44,
  "Le collimateur sélectionne la direction des photons incidents."
 ],
 "p2-s43-nucleaire-v5-inedit-003|D": [
  44,
  "Une caméra à semi-conducteurs nécessite systématiquement des photomultiplicateurs."
 ],
 "p2-s43-nucleaire-v6-cours-010|A": [
  44,
  "Les deux photons issus de l’annihilation ont chacun une énergie de 511 keV."
 ],
 "p2-s43-nucleaire-v6-cours-010|D": [
  44,
  "La gamma-caméra utilise un collimateur pour sélectionner la direction des photons."
 ],
 "p2-s43-nucleaire-v6-cours-010|E": [
  44,
  "La TEP détecte directement les positons au moyen d’un collimateur en plomb."
 ],
 "p2-s43-nucleaire-v6-cours-012|C": [
  44,
  "Le collimateur sélectionne la direction des photons incidents."
 ],
 "p2-s43-nucleaire-v6-cours-012|D": [
  44,
  "Les gamma-caméras à semi-conducteurs nécessitent une batterie de photomultiplicateurs."
 ],
 "p2-s43-nucleaire-v6-cours-012|E": [
  44,
  "Le cristal scintillant classique transforme directement le photon en signal électrique."
 ],
 "p2-s43-nucleaire-v6-cours-015|A": [
  44,
  "Les systèmes modernes peuvent mesurer la différence de temps d’arrivée des photons."
 ],
 "p2-s43-nucleaire-v6-cours-015|C": [
  44,
  "Les photons d’annihilation sont émis selon deux directions perpendiculaires."
 ],
 "p2-s43-nucleaire-v6-cours-015|E": [
  44,
  "La TEP exploite la détection en coïncidence des deux photons."
 ],
 "p2-s43-nucleaire-v4-005|A": [
  45,
  "Sans correction, le foyer profond peut paraître moins actif."
 ],
 "p2-s43-nucleaire-v4-005|B": [
  45,
  "Le scanner ne peut fournir aucune information utile à la correction."
 ],
 "p2-s43-nucleaire-v4-005|C": [
  45,
  "La fusion avec une TDM aide à localiser anatomiquement une hyperfixation."
 ],
 "p2-s43-nucleaire-v4-005|D": [
  45,
  "Les prothèses métalliques ne peuvent générer d’artéfacts qu’en IRM."
 ],
 "p2-s43-nucleaire-v4-005|E": [
  45,
  "La correction d’atténuation garantit un recalage parfait."
 ],
 "p2-s43-nucleaire-v5-inedit-005|A": [
  45,
  "Un matériel prothétique peut générer des artefacts."
 ],
 "p2-s43-nucleaire-v5-inedit-005|B": [
  45,
  "L'acquisition TDM apporte des repères anatomiques complémentaires de l'information métabolique."
 ],
 "p2-s43-nucleaire-v5-inedit-005|C": [
  45,
  "Sans correction, la lésion profonde peut paraître moins active."
 ],
 "p2-s43-nucleaire-v5-inedit-005|D": [
  45,
  "La TDM peut fournir une carte d'atténuation."
 ],
 "p2-s43-nucleaire-v5-inedit-005|E": [
  45,
  "Le recalage des deux acquisitions est nécessairement parfait."
 ],
 "p2-annales-2026-cardio-bloc01-q27|A": [
  46,
  "A est un BAV du premier degré, B est un BAV du second degré et C est un BAV du troisième degré"
 ],
 "p2-annales-2026-cardio-bloc01-q27|B": [
  46,
  "A est un BAV du premier degré, C est un BAV du second degré et B est un BAV du troisième degré"
 ],
 "p2-annales-2026-cardio-bloc01-q27|C": [
  46,
  "B est un BAV du premier degré, A est un BAV du second degré et C est un BAV du troisième degré"
 ],
 "p2-annales-2026-cardio-bloc01-q27|D": [
  46,
  "B est un BAV du premier degré, C est un BAV du second degré et A est un BAV du troisième degré"
 ],
 "p2-annales-2026-cardio-bloc01-q27|E": [
  46,
  "C est un BAV du premier degré, A est un BAV du second degré et B est un BAV du troisième degré"
 ],
 "p2-s46-arythmies-v4-ron-p064-n07|A": [
  46,
  "Le BAV du Ier degré se définit par un intervalle PR supérieur à 200 ms."
 ],
 "p2-s46-arythmies-v4-ron-p064-n07|B": [
  46,
  "Le BAV du Ier degré est asymptomatique."
 ],
 "p2-s46-arythmies-v4-ron-p064-n07|C": [
  46,
  "Le Mobitz 1 correspond à un allongement progressif du PR jusqu’au blocage d’une onde P."
 ],
 "p2-s46-arythmies-v4-ron-p064-n07|E": [
  46,
  "Le BAV de haut grade associe au moins 2 ondes P consécutives bloquées et des ondes P conduites."
 ],
 "p2-s46-arythmies-v4-ron-p064-n08|A": [
  46,
  "Certaines ondes P restent conduites aux ventricules."
 ],
 "p2-s46-arythmies-v4-ron-p064-n08|E": [
  46,
  "Le rythme d’échappement est commandé par le nœud sinusal."
 ],
 "p2-s46-arythmies-v5-inedit-001|A": [
  46,
  "Dans un BAV du troisième degré, aucune onde P n'est conduite aux ventricules."
 ],
 "p2-s46-arythmies-v5-inedit-001|C": [
  46,
  "Un Mobitz I comporte un allongement progressif du PR avant une onde P bloquée."
 ],
 "p2-s46-arythmies-v5-inedit-001|D": [
  46,
  "Un BAV du premier degré correspond à un ralentissement de la conduction."
 ],
 "p2-s46-arythmies-v5-inedit-001|E": [
  46,
  "Un bloc sino-atrial du deuxième degré peut se manifester par des ondes P manquantes."
 ],
 "p2-s46-arythmies-v40-009|D": [
  46,
  "Le BAV du premier degré est de siège nodal dans 90 % des cas."
 ],
 "p2-s46-arythmies-v40-011|A": [
  46,
  "La stabilité du PR avant le blocage oriente vers un Mobitz II."
 ],
 "p2-s46-arythmies-v40-011|B": [
  46,
  "Le bloc peut être classé comme haut grade en raison d’au moins deux ondes P consécutives bloquées sur l’exemple."
 ],
 "p2-s46-arythmies-v40-011|D": [
  46,
  "Les cycles précédant l’onde P bloquée présentent un allongement progressif du PR."
 ],
 "p2-s46-arythmies-v40-012|C": [
  46,
  "Un PR constant sur les ondes P conduites suffit à le classer comme Mobitz II."
 ],
 "p2-s46-arythmies-v40-012|E": [
  46,
  "Une onde P conduite sur deux suffit à qualifier le bloc de BAV complet."
 ],
 "p2-s46-arythmies-v40-013|A": [
  46,
  "La présence d’ondes P conduites permet de le classer parmi les BAV du deuxième degré."
 ],
 "p2-s46-arythmies-v40-013|B": [
  46,
  "Le bloc de haut grade est caractérisé par une alternance stricte d’une onde P conduite et d’une onde P bloquée."
 ],
 "p2-s46-arythmies-v40-013|E": [
  46,
  "Au moins deux ondes P consécutives peuvent être bloquées dans ce type de bloc."
 ],
 "p2-s46-arythmies-v40-014|B": [
  46,
  "La persistance des ondes P pendant la pause ventriculaire est compatible avec ce mécanisme."
 ],
 "p2-s46-arythmies-v40-014|C": [
  46,
  "Un rythme d’échappement peut assurer une activité ventriculaire indépendante de celle des oreillettes."
 ],
 "p2-s39-conduction-ron-p060-n09|D": [
  47,
  "En cas de bloc de branche gauche, le QRS s’élargit, avec un délai d’activation pouvant atteindre 140 ms, voire 200 ms."
 ],
 "p2-s46-arythmies-v4-ron-p063-n02|A": [
  47,
  "Un bloc de branche isolé entraîne une bradycardie."
 ],
 "p2-s46-arythmies-v4-ron-p063-n02|B": [
  47,
  "Un QRS supérieur à 120 ms oriente vers un bloc de branche complet."
 ],
 "p2-s46-arythmies-v4-ron-p063-n02|C": [
  47,
  "Dans le bloc de branche droite, on retrouve un aspect rSR’ en V1-V2."
 ],
 "p2-s46-arythmies-v4-ron-p063-n02|D": [
  47,
  "Dans le bloc de branche droite, le retard de la déflexion intrinsécoïde se voit en V5-V6."
 ],
 "p2-s46-arythmies-v4-ron-p064-n11|C": [
  47,
  "L’activation du ventricule situé du côté du bloc est retardée."
 ],
 "p2-s46-arythmies-v40-027|A": [
  47,
  "Une tachycardie supraventriculaire chez un patient porteur d’un bloc de branche peut être à QRS larges."
 ],
 "p2-s46-arythmies-v4-ron-p063-n01|B": [
  4,
  "Lors du rythme sinusal, l’onde P est négative en DII."
 ],
 "p2-s46-arythmies-v5-inedit-002|A": [
  4,
  "Un BAV du deuxième degré implique l'absence permanente de toute conduction atrioventriculaire."
 ],
 "p2-s46-arythmies-v5-inedit-002|E": [
  4,
  "Un échappement ventriculaire peut donner des QRS larges."
 ],
 "p2-s46-arythmies-v40-008|E": [
  4,
  "L’onde P rétrograde est une dépolarisation qui part du nœud sinusal et descend vers le NAV."
 ],
 "p2-s46-arythmies-v40-010|C": [
  4,
  "Le blocage de l’onde P survient sans modification du PR des cycles précédents."
 ],
 "p2-s45-examen-coeur-v35-013|B": [
  11,
  "Un claquement d’ouverture mitrale au moment de la fermeture des valves sigmoïdes précédant B1."
 ]
}
function detail(q,p){const entry=items[q.id+'|'+p.id];return entry&&entry[1]===p.texte?cards[entry[0]]:null}
return {detail}
})()
if(typeof module!=='undefined')module.exports=Notions
