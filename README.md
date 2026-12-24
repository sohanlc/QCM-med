# QCM Médecine — version 1.2

Application personnelle de QCM, sans compte dans l'application, sans abonnement, sans IA intégrée, sans calendrier. PWA statique en français, conçue pour iPad et iPhone.

## Installation gratuite sur GitHub Pages

1. Décompresser l'archive ZIP dans Fichiers (iPad/iPhone) ou sur ordinateur. Le dossier `qcm-medecine` contient `index.html`.
2. Créer un compte gratuit sur https://github.com si nécessaire, confirmer son e-mail. Aller sur https://github.com/new et créer un dépôt **public** nommé `qcm-medecine` (GitHub Free impose un dépôt public pour Pages). Cocher « Add a README file » si proposé pour initialiser la branche `main`.
3. Dans le dépôt, choisir **Add file → Upload files**. Importer le contenu du dossier `qcm-medecine`, pas le ZIP. `index.html`, `style.css`, `core.js`, `app.js`, `sw.js`, `manifest.webmanifest`, `exemple-banque.json`, `FORMAT-JSON.md` doivent se trouver à la racine du dépôt. Le dossier `icons` doit contenir `icon-192.png` et `icon-512.png`. `README.md`, `tests` et `.nojekyll` sont facultatifs pour le fonctionnement. Sur ordinateur, glisser-déposer le dossier `icons` avec les fichiers à la racine. Sur iPad, si le sélecteur ne permet pas de conserver le dossier, utiliser Add file → Create new file, saisir `icons/.keep`, enregistrer, puis ouvrir le dossier `icons` et y téléverser les deux PNG. Valider chaque envoi par **Commit changes**. Ne jamais téléverser ses ronéos, banques personnelles ou sauvegardes dans le dépôt public.
4. Aller dans **Settings → Pages → Build and deployment**, Source = **Deploy from a branch**, branche **main**, dossier **/(root)**, puis **Save**.
5. Lorsque GitHub indique le déploiement terminé, ouvrir l'adresse affichée dans Settings → Pages, du type `https://VOTRE-PSEUDO.github.io/qcm-medecine/`. Vérifier que HTTPS est activé. Si la page est introuvable, vérifier l'emplacement de `index.html` et l'état du déploiement. La publication n'est pas réalisée par cette archive : vous devez effectuer ces étapes avec votre compte.

Documentation officielle : https://docs.github.com/fr/pages/getting-started-with-github-pages/creating-a-github-pages-site et https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## Installer sur iPad et iPhone

1. Ouvrir l'adresse HTTPS dans Safari (pas en navigation privée).
2. Toucher **Partager → Sur l'écran d'accueil** (sur certaines versions, « En voir plus » d'abord). Activer « Ouvrir comme app web » si proposé, puis Ajouter.
3. Ouvrir l'icône QCM Médecine depuis l'écran d'accueil avec Internet. Dans Réglages, vérifier « Application disponible hors connexion ». Attendre ce statut avant de passer en mode avion.
4. Importer les banques depuis cette application installée. Les données de Safari et de l'application installée peuvent être distinctes selon iOS ; exporter/restaurer si nécessaire.
5. Pour vérifier le hors connexion, couper Wi-Fi et données mobiles, fermer puis rouvrir l'icône. Les cours, séances et images intégrées doivent rester accessibles. Les fichiers relatifs déjà chargés et conservés dans le cache doivent aussi rester visibles. Le premier chargement et les mises à jour nécessitent Internet.

Apple : https://support.apple.com/fr-fr/guide/iphone/iph42ab2f3a7/ios ; https://support.apple.com/fr-ne/guide/ipad/ipad8f1f7a29/ipados

## Utilisation

- **Bibliothèque** : importer un JSON, lire l'aperçu puis confirmer. Les erreurs bloquent la totalité de l'import. La démonstration (7 questions, dont une image intégrée, un cas clinique et une démonstration de chemin relatif) peut être chargée depuis une bibliothèque vide. Modifier, supprimer ou réimporter via les détails. Les IDs stables permettent de mettre à jour un cours sans doublon. Si le cours existe déjà, choisir Ajouter les nouvelles questions (les anciennes restent intactes, les IDs et contenus identiques sont ignorés) ou Remplacer la banque (fichier complet, confirmation supplémentaire). Les résultats restent historiques.
- **Séance** : choisir cours, chapitres, difficultés, type de réponse, état de la dernière tentative, nombre et ordre. Choisir entraînement (correction immédiate, réponse verrouillée après validation) ou examen (pas de correction avant le bilan, réponse modifiable jusqu'à la fin en revalidant). Navigation libre entre questions. Toutes les réponses doivent être validées avant de terminer. Les sélections non validées et la position sont sauvegardées ; rouvrir « Reprendre ». Aucun chronomètre. Modification de bibliothèque verrouillée pendant une séance pour préserver la cohérence.
- **Barème** : correct = +1 si ensemble de réponses exact ; incorrect = 0 ou −p (p de 0 à 1). Aucun crédit partiel dans cette version. Réglage par défaut et choix par séance. Ce n'est pas le barème officiel de Tours. Le taux de réussite est indépendant des points et basé sur les tentatives exactes.
- **Statistiques** : toutes les tentatives validées en entraînement et les examens terminés, taux global et par cours/chapitre/notion. Les questions ratées et jamais faites concernent les questions présentes dans la bibliothèque et se basent sur la dernière tentative. Les anciennes tentatives restent après suppression/réimport. Les séances terminées sont consultables ; un entraînement abandonné conserve ses tentatives mais pas son bilan de séance. Un examen abandonné ne compte pas.
- **Réglages** : exporter le CSV des résultats, obtenir le JSON exemple, choisir le barème, exporter ou restaurer une sauvegarde complète.

## Mettre à jour vers 1.2 depuis un iPad et gérer les images

1. Dans l'application actuelle, Réglages → Exporter la sauvegarde, puis conserver le JSON dans Fichiers. Ne pas le publier sur GitHub.
2. Télécharger l'archive de mise à jour et la décompresser dans Fichiers. Dans Safari, ouvrir le dépôt GitHub existant, branche publiée (souvent `main`). À la racine : **Add file → Upload files**. Sélectionner les six fichiers fournis (`core.js`, `app.js`, `style.css`, `sw.js`, `FORMAT-JSON.md`, `README.md`) et faire un seul **Commit changes**. Ils remplacent les fichiers du même nom. Ne pas créer un nouveau dépôt et ne pas supprimer `index.html`, `icons/` ou le manifest. Les tests sont facultatifs pour la publication.
3. Créer le dossier `images/derm/` si absent : **Add file → Create new file**, saisir `images/derm/.keep`, enregistrer. Ouvrir ce dossier puis **Add file → Upload files** ; choisir les JPEG/PNG/WebP dans Fichiers et valider. Pour la démo, créer de même `images/demo/.keep` et y ajouter un JPEG nommé exactement `exemple.jpg` (non fourni).
4. Attendre la fin du déploiement dans l'onglet Actions ou Settings → Pages. Fermer toutes les fenêtres de l'application et de son site, rouvrir l'icône avec Internet ; fermer et rouvrir encore si l'ancien service worker est toujours actif. Ne pas effacer les données du site. Vérifier « Version 1.2 » dans Réglages. La version de banque reste 1 ; IndexedDB reste intact.
5. Importer un lot avec le même ID de cours et des IDs de questions inédits, puis choisir Ajouter les nouvelles questions. Par exemple 50 anciennes + 30 nouvelles = 80. Un fichier déjà importé ne rajoute rien. Le mode Remplacer est réservé aux banques complètes. Le champ `images` reste compatible, par exemple :

```json
"images": [{"src":"images/derm/q001.jpg","alt":"Vue rapprochée de la peau","legende":"Photo 1"}]
```

Voir `FORMAT-JSON.md` pour les contraintes (six images maximum, chemins relatifs sûrs, alt obligatoire). Préférer JPEG, côté le plus long 1600 px max, qualité 80–85 %, environ 200–400 Ko. Toucher une photo pour l'agrandir, pincer ou utiliser +/− puis Fermer. Une photo introuvable est signalée sans empêcher de répondre.

Les images relatives restent sous `images/` dans le dépôt ; le JSON/IndexedDB ne contient que les chemins et métadonnées. Le cache `qcm-medecine-images-v1` conserve les photos chargées avec succès sous contrôle du service worker lors des mises à jour du cache de l'application. Pour vérifier hors connexion, ouvrir d'abord les questions en ligne, faire défiler jusqu'aux images (chargement différé), puis passer en mode avion et les rouvrir. Une photo non encore chargée, ou évincée par iOS, peut être indisponible. Renommer une photo modifiée (ex. `q001-v2.jpg`) et mettre à jour le JSON : le cache est prioritaire. La sauvegarde JSON ne transfère pas le cache ni les fichiers relatifs ; conserver le dossier d'images séparément et charger les photos en ligne sur chaque appareil.

**Confidentialité :** le dépôt et les images GitHub Pages sont publics. Ne téléverser que des illustrations autorisées à la diffusion, jamais des photos cliniques identifiables, données personnelles ou contenus de cours non autorisés. Une suppression du dépôt ne garantit pas la disparition de copies ou caches.

## Sauvegarde, restauration et confidentialité

Toutes les données de travail sont enregistrées dans IndexedDB, localement. Les fichiers de l'application et les illustrations relatives volontairement publiées sont hébergés. Aucun envoi de banque vers un serveur, aucune télémétrie, aucune API. Les sauvegardes JSON contiennent aussi les corrections, images intégrées, chemins et métadonnées des images relatives (pas leurs fichiers), résultats et éventuellement une séance en cours : ne pas les publier.

1. Dans Réglages → Exporter la sauvegarde, enregistrer le fichier JSON dans Fichiers, idéalement iCloud Drive ou une autre copie indépendante. Faire ceci régulièrement et avant les mises à jour.
2. Sur l'autre appareil, ouvrir l'application installée → Réglages → Restaurer, choisir ce fichier, vérifier le résumé et confirmer. La restauration remplace les données locales (pas de fusion). Pour transférer dans l'autre sens, exporter d'abord la version la plus récente. Les deux appareils ne se synchronisent pas automatiquement.
3. Un changement d'adresse de site, une suppression de données de Safari, une désinstallation ou un nettoyage iOS peut entraîner une perte d'accès aux données. Le bouton de demande de persistance dépend du navigateur et n'est pas une garantie. L'espace disponible dépend du navigateur.

## Architecture et maintenance

- `index.html` : interface HTML ; `style.css` : design responsive ; `app.js` : affichage, interactions, IndexedDB et import/export ; `core.js` : validation, filtres, barème, séances, statistiques, sauvegarde ; `sw.js` : cache hors connexion ; `manifest.webmanifest` et `icons/` : installation.
- Sans dépendance ni compilation. Service worker limité à son périmètre, cache versionné, pas de suppression de l'IndexedDB lors des mises à jour. Pour une nouvelle version, changer `CACHE` dans `sw.js` et mettre en ligne les fichiers ensemble ; ne pas supprimer le cache indépendant `qcm-medecine-images-v1`. Fermer les anciennes fenêtres puis rouvrir avec Internet pour activer le nouveau service worker. Si une future version modifie le schéma, prévoir une migration explicite ; cette version ne dispose pas encore de migrations de schéma futur.
- IndexedDB utilise un enregistrement transactionnel versionné (verrou de révision en cas de fenêtres concurrentes), simple à sauvegarder. Les séances conservent leurs questions telles qu'elles existaient au moment de la séance, ce qui peut augmenter le volume au fil des années, particulièrement pour les images. Il est conseillé de compresser les images. Limite d'import : 100 Mio par banque. La restauration dépend de la mémoire et du stockage disponibles. Les corrections sont échappées à l'affichage ; les images externes sont interdites.

## Test local et tests automatiques

Sur ordinateur : dans le dossier, lancer `python3 -m http.server 8000` et ouvrir `http://localhost:8000/`. Ne pas ouvrir directement `index.html` depuis Fichiers : le service worker exige un contexte sécurisé (HTTPS ou localhost). Aucun serveur de données n'est requis.

Tests métier : `node tests/core.test.cjs` (Node.js 18+). Test d'interface : avec Python, Playwright et Chromium installés, `python tests/browser_test.py` (le script lance un serveur temporaire). Les dépendances de test ne sont pas nécessaires à l'application.

Tests complémentaires : `node tests/render.test.cjs` (rendu simulé) et `node tests/shell.test.cjs` (service worker simulé). Consulter `RAPPORT-TESTS.md` pour le périmètre et les limites des vérifications effectuées.
