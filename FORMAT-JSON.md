# Format JSON stable — version 1

Un fichier UTF-8 contient **un cours** et sa banque complète. Pour plusieurs cours, importer plusieurs fichiers. Aucun code Markdown autour du JSON. Exemple complet : `exemple-banque.json`.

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

## Réimportation et identifiants

Un même ID de cours remplace le contenu complet du cours après aperçu et confirmation. Conserver les IDs des questions inchangées. Les questions retirées disparaissent de la bibliothèque, mais leurs tentatives restent dans les statistiques historiques. Une question substantiellement nouvelle doit recevoir un nouvel ID : les anciennes tentatives attachées au même ID sont conservées même si la correction change (un avertissement apparaît). Un ID déjà utilisé dans un autre cours ou son historique est refusé. Un doublon dans la banque fait échouer tout l'import. Un titre identique avec un autre ID peut désigner un autre cours : l'identité repose sur les IDs, pas les titres. L’aperçu signale aussi les mêmes nom/UE/matière avec un autre ID, ainsi que les énoncés identiques dans une banque. Ces similarités sont des avertissements non bloquants.

## Prompt à donner à ChatGPT pour générer une banque

> À partir uniquement du ronéo fourni, génère une banque de QCM de médecine au format JSON version 1 suivant la spécification jointe. Crée un fichier JSON UTF-8 téléchargeable, sans Markdown autour du contenu. Un seul cours par fichier. Attribue des IDs stables et uniques : préfixe du cours puis numéro de question. Pour une mise à jour, conserve les IDs des questions inchangées et fournis la banque complète. Alterne réponses uniques, multiples et cas cliniques si pertinents, varie les difficultés, utilise 5 propositions A–E, précise les réponses correctes, explique la correction et les propositions fausses en te fondant exclusivement sur le ronéo. N'invente ni page, ni source, ni justification ; laisse la source vide si inconnue. Vérifie la cohérence du JSON et des réponses avant de rendre le fichier. N'invente pas de données cliniques présentées comme réelles. N'inclus une image que si elle est réellement fournie sous forme base64 compatible. Utilise exactement les noms de champs et valeurs définis dans la spécification.

Les réponses générées par une IA peuvent être erronées : vérifie les corrections médicales dans le ronéo. La banque d'exemple n'est pas un cours officiel de Tours.
