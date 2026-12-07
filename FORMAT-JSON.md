# Format JSON stable — version 1

Un fichier UTF-8 contient **un cours** et une banque complète ou un lot complémentaire (application 1.2). Pour plusieurs cours, importer plusieurs fichiers. Aucun code Markdown autour du JSON. Exemple complet : `exemple-banque.json`.

```json
{
  "version": 1,
  "cours": {"id":"p2-physio-001", "ue":"UE 1", "matiere":"Physiologie", "nom":"Membranes"},
  "questions": [
    {
      "id":"p2-physio-001-q001",
      "ue":"UE 1", "matiere":"Physiologie", "cours":"Membranes",
      "chapitre":"Transport", "notion":"Diffusion simple",
      "difficulte":"facile", "type":"unique",
      "enonce":"Quelle molécule diffuse facilement à travers une bicouche lipidique ?",
      "propositions":[
        {"id":"A","texte":"O₂","explication":"Petite molécule apolaire."},
        {"id":"B","texte":"Na⁺","explication":"Ion chargé nécessitant une voie de passage."},
        {"id":"C","texte":"ADN","explication":"Polymère chargé."},
        {"id":"D","texte":"Une protéine","explication":"Trop volumineuse."},
        {"id":"E","texte":"Glucose","explication":"Transporteur généralement nécessaire."}
      ],
      "reponsesCorrectes":["A"],
      "correction":"Les petites molécules apolaires traversent la bicouche par diffusion simple.",
      "source":"Ronéo Membranes, p. 4 (référence fictive à remplacer)"
    }
  ]
}
```

## Champs et contraintes

- `version`: nombre entier 1, obligatoire.
- `cours`: `id`, `ue`, `matiere`, `nom` : textes non vides. ID de cours stable (≤ 200 caractères).
- `questions`: tableau non vide, maximum 20 000 questions par banque. L'ordre est l'ordre du cours.
- Chaque question : `id` unique dans toute la bibliothèque (≤ 200 caractères), `chapitre`, `notion`, `enonce`, `correction` (textes non vides). `ue`, `matiere`, `cours` sont recommandés dans chaque question ; s'ils sont absents, hérités du cours, sinon doivent être identiques aux métadonnées du cours.
- `difficulte`: exactement `facile`, `moyen`, `difficile` ou `piège`.
- `type`: exactement `unique`, `multiple` ou `cas clinique`. Un cas clinique exige `modeReponse` égal à `unique` ou `multiple`. Pour les autres types, `modeReponse` est facultatif et doit correspondre au type s'il est fourni.
- `propositions`: 2 à 5 objets ordonnés A, B, C, D, E (sans saut de lettre), chacun avec `id` et `texte` non vide. `explication` facultative, texte ; justifier chaque proposition fausse lorsque le support le permet, sans inventer d'information.
- `reponsesCorrectes`: tableau de lettres présentes dans les propositions, sans doublon et non vide ; exactement une lettre pour une réponse unique. Plusieurs réponses possibles pour le mode multiple (y compris une seule proposition vraie).
- `source`: texte facultatif (page, chapitre, section) ; chaîne vide si non disponible. Une source absente ou une explication fausse absente déclenche un avertissement, pas un refus.
- `image`: facultatif, `null` ou objet `{"data":"data:image/png;base64,...","alt":"Description du schéma"}`. PNG/JPEG/WebP/GIF encodé en base64, maximum environ 5 Mo par image, texte alternatif obligatoire. Pas de lien externe ni SVG. Pour limiter le stockage, compresser les images et éviter les longues banques illustrées. L'image doit être utilisable sans Internet. Le validateur vérifie le format de la chaîne, pas la qualité ou la véracité de son contenu.
- Taille maximale par banque importée : 100 Mio. La restauration d’une sauvegarde dépend de la mémoire et du stockage disponibles sur l’appareil.

## Images dans le dépôt (depuis l’application 1.1)

Ajouter à une question un champ facultatif `images` :

```json
"images": [
  {"src":"images/derm/q001.jpg","alt":"Vue rapprochée de la peau","legende":"Photo 1"},
  {"src":"images/derm/q001-detail.webp","alt":"Détail de la lésion"}
]
```

- `images` : tableau de 0 à 6 objets ; six illustrations maximum au total, y compris une éventuelle ancienne `image` base64. Omettre le champ ou fournir `[]` si aucune photo.
- `src` : chemin relatif à la racine du dépôt/site, commençant exactement par `images/`, extension `.jpg`, `.jpeg`, `.png` ou `.webp` (majuscules admises). Longueur maximale 512 caractères. Chaque segment commence par lettre ASCII, chiffre, `_` ou `-` ; ensuite lettres, chiffres, `_`, `-`, `.` sont autorisés. Pas d'espaces, accents, `%`, `?`, `#`, `\`, `:`, `..`, `//`, ni `http` (même en majuscules). Pas de chemin absolu, URL externe ou SVG. Respecter les majuscules/minuscules du nom réel sur GitHub.
- `alt` : texte non vide obligatoire, descriptif et neutre, sans révéler le diagnostic. `legende` : texte facultatif, sans réponse ni indice involontaire.
- Le champ historique `image` reste accepté sans modification des anciennes banques ou sauvegardes. Si les deux champs coexistent, l'image historique s'affiche d'abord, puis les chemins dans l'ordre du tableau. Les chemins et métadonnées seuls sont enregistrés dans IndexedDB ; les fichiers restent dans le dépôt et dans le cache du navigateur après chargement réussi.
- L'import vérifie la syntaxe, pas l'existence des fichiers : une photo manquante affiche « Image introuvable : chemin » sans bloquer la question. En entraînement, examen et bilan, toucher la photo pour l'agrandir, pincer ou utiliser les boutons de zoom.

Structure à créer dans le dépôt :

```text
qcm-medecine/
  index.html
  images/
    derm/
      q001.jpg
      q001-detail.webp
    demo/
      exemple.jpg
```

Le fichier `images/demo/exemple.jpg` de la question 7 de la banque d'exemple n'est pas fourni : ajoutez vous-même un JPEG à ce chemin. Préférer JPEG, 1600 px maximum sur le côté le plus long, qualité 80–85 %, environ 200–400 Ko par photo (préserver les détails médicaux utiles). Le cache des images fonctionne seulement après chargement effectif en ligne sous le contrôle du service worker ; les photos non encore chargées ne sont pas garanties hors connexion. Utiliser un nouveau nom de fichier si une photo change pour éviter l'ancienne version en cache. Les sauvegardes ne contiennent pas les fichiers référencés : conserver une copie indépendante du dossier `images/`.

Attention : GitHub Pages et un dépôt public rendent ces photos accessibles à d'autres personnes. Ne jamais publier de photos de patients identifiables, données de santé personnelles ou illustrations sans autorisation de diffusion.

## Réimportation et identifiants

À partir de l’application 1.2, un fichier ayant le même `cours.id` propose deux modes :

- **Ajouter les nouvelles questions** (recommandé) : conserve toutes les anciennes questions, métadonnées du cours, images et résultats. Ignore les IDs déjà présents, même si leur contenu diffère, et les questions de contenu identique (énoncé, propositions dans le même ordre, réponses, mode et fichiers images ; casse et espaces du texte normalisés). Les nouvelles questions sont ajoutées à la fin. Les variantes et doublons reformulés ne sont pas automatiquement détectés. Un cours ne peut pas dépasser 20 000 questions au total.
- **Remplacer la banque** : remplace intégralement le contenu après confirmation supplémentaire. Les questions absentes du fichier disparaissent de la bibliothèque, mais leurs tentatives restent dans l’historique. Conserver les IDs des questions inchangées. Un ID dont le contenu ou la correction change conserve son historique ; donner un nouvel ID à une question substantiellement nouvelle.

Un ID déjà utilisé dans un autre cours ou son historique est refusé. Un doublon d’ID dans le fichier fait échouer tout l’import. Un titre identique avec un autre ID déclenche un avertissement mais peut désigner un autre cours : l’identité repose sur les IDs, pas les titres. Pour compléter un cours, reprendre exactement son `cours.id` et attribuer des IDs jamais utilisés aux nouvelles questions. La version JSON reste 1.

## Prompt à donner à ChatGPT pour générer une banque

> À partir uniquement du ronéo fourni, génère une banque de QCM de médecine au format JSON version 1 suivant la spécification jointe. Crée un fichier JSON UTF-8 téléchargeable, sans Markdown autour du contenu. Un seul cours par fichier. Attribue des IDs stables et uniques : préfixe du cours puis numéro de question. Pour compléter un cours avec l’application 1.2, reprends exactement son ID et attribue des IDs inédits aux nouvelles questions ; fournis uniquement le nouveau lot, sans répéter les anciennes questions. Pour remplacer un cours, fournis la banque complète et conserve les IDs des questions inchangées. Alterne réponses uniques, multiples et cas cliniques si pertinents, varie les difficultés, utilise 5 propositions A–E, précise les réponses correctes, explique la correction et les propositions fausses en te fondant exclusivement sur le ronéo. N'invente ni page, ni source, ni justification ; laisse la source vide si inconnue. Vérifie la cohérence du JSON et des réponses avant de rendre le fichier. N'invente pas de données cliniques présentées comme réelles. Si je fournis une liste de chemins d’images, utilise exclusivement ces chemins exacts dans le champ facultatif images (0 à 6 illustrations au total, src, alt neutre obligatoire, legende facultative). N’invente jamais de chemin ni de diagnostic visible dans alt ou legende ; n’encode pas ces fichiers en base64. Omet images si aucun chemin n’est fourni. L’ancien champ image base64 reste possible uniquement si je fournis réellement une image compatible et le demande explicitement. Utilise exactement les noms de champs et valeurs définis dans la spécification.

Les réponses générées par une IA peuvent être erronées : vérifie les corrections médicales dans le ronéo. La banque d'exemple n'est pas un cours officiel de Tours.
