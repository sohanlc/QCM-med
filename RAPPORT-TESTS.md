# Rapport de vérification — QCM Médecine 1.0

## Tests exécutés avec succès

- `node --check app.js`, `node --check core.js`, `node --check sw.js` : syntaxe JavaScript.
- `node tests/core.test.cjs` : 9 groupes de tests métier (banque valide, image, doublon interne, réponses invalides, conflits inter-cours, réimport, filtres, entraînement, pénalité, examen, calcul des statistiques, sauvegarde/restauration, corruption, suppression, séance en cours).
- `node tests/render.test.cjs` : rendu simulé de la bibliothèque, progression, masquage de la correction en mode examen, bilan, statistiques, correction immédiate. Exécute les fonctions de rendu réelles avec un DOM minimal simulé.
- `node tests/shell.test.cjs` : précache de toutes les ressources, navigation et ressources hors ligne simulées, suppression des anciens caches de l'application sans toucher aux autres caches. Exécute le service worker réel avec des API de cache simulées.
- Distribution HTTP locale : toutes les ressources du shell et les icônes répondent correctement au serveur HTTP local.

## Limite importante

Le test de bout en bout `tests/browser_test.py` a été lancé avec Chromium et Playwright, mais le navigateur a refusé la navigation vers le serveur localhost (`ERR_BLOCKED_BY_ADMINISTRATOR`) en raison de la politique de sécurité de l'environnement. Aucun contournement de cette politique n'a été tenté. Les tests de clics, de stockage IndexedDB dans un navigateur réel, de téléchargement, de cycle de vie réel du service worker et d'affichage tactile n'ont donc pas pu être terminés. Aucun test sur un iPad/iPhone physique ou Safari n'a été effectué. L'application n'est pas encore publiée en ligne.

Le script de test de bout en bout est fourni afin de reproduire la vérification sur un ordinateur autorisant localhost. Installer Playwright avec `pip install playwright`, puis `playwright install chromium` si Chromium n'est pas déjà présent. Exécuter `python tests/browser_test.py`.

## Recette sur iPad/iPhone après hébergement

1. Ouvrir la PWA installée, vérifier le statut hors connexion dans les réglages.
2. Importer `exemple-banque.json`, annuler une première fois et confirmer ensuite. Réimporter le même fichier, vérifier qu'un seul cours de 6 QCM existe.
3. Lancer deux questions en entraînement, ordre du cours : sélectionner A à la première, A seul à la deuxième ; valider les deux, vérifier 1 bonne réponse et 1 mauvaise. Vérifier la correction détaillée et la navigation arrière.
4. Lancer une question en examen, vérifier que les bonnes réponses n'apparaissent qu'après la fin. Modifier une réponse validée et revalider.
5. Exporter une sauvegarde JSON et un CSV. Supprimer le cours avec confirmation puis restaurer la sauvegarde. Vérifier les résultats.
6. Passer en mode avion, fermer puis rouvrir l'application. Démarrer une séance, valider une réponse, fermer et reprendre, vérifier également la question 6 illustrée.
7. Vérifier l'interface en portrait et paysage et sur les deux appareils. Les données ne doivent pas se synchroniser automatiquement.

## Choix et limites de version

Pas de crédit partiel dans le barème initial, pas de fusion de sauvegardes, pas de synchronisation automatique, pas de test de charge sur une bibliothèque de plusieurs milliers de questions illustrées. L'application utilise une écriture transactionnelle d'un instantané IndexedDB. Les sauvegardes régulières restent nécessaires. La prochaine migration de schéma devra être développée et testée si le format change.
