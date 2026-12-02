# ChordMind

## Projet et version de référence

ChordMind accompagne un pianiste qui souhaite reconnaître les notes, construire ses accords et improviser. Il travaille sur iPhone en déplacement et sur un Casio Privia PX-S1100 chez lui. Le commit `c691799` contient la version de référence de l’entraînement, et `46cf9b5` y ajoute la correction de la cohérence note–accord, sans nouvelle fonctionnalité. L’interface et les explications sont en français, les noms d’accords en notation anglaise.

## Ce qui fonctionne

| Entrée | Fonctionnalités |
| --- | --- |
| Analyser | Recherche d’un morceau, structure, progression, visualisation des accords, quiz et passage à l’entraînement pour les symboles d’accord pris en charge. |
| Apprendre | Leçons progressives sur les notes, intervalles et accords. Les quiz débloquent les leçons suivantes. |
| S’entraîner | Séance quotidienne de 30 minutes et exercices libres. Séries de 20 notes, délais de 5 à 1,5 s, accords et renversements, gammes, oreille, indépendance des mains, métronome et boucles d’improvisation. |
| Mon parcours | Quatre étapes sur douze semaines indicatives. Le bilan pratique est déclaré par l’élève sur deux journées distinctes. |
| Carnet de composition | Sections A/B, mélodie, accords et basses, écoute, sauvegarde locale et export MIDI. |

Les exercices acceptent le clavier tactile, le piano physique avec autoévaluation ou défilement, et le MIDI sur navigateur compatible. L’entrée MIDI est facultative. Le piano échantillonné Salamander est distribué avec les crédits et la licence dans `public/piano/CREDITS.txt`.

## Repères pour modifier le code

- Le client React et Vite démarre dans `src/App.jsx`. L’onglet initial est *Analyser*. Le service worker est généré par le plugin PWA de Vite.
- L’entraînement se trouve dans `src/components/practice/`. Commencer par `Practice.jsx` pour la navigation, `session.js` et `history.js` pour les recommandations, `useInstrument.js` pour les entrées et `song.js` pour l’export MIDI.
- Les scores et les idées utilisent le stockage du navigateur sur chaque appareil. Conserver les données existantes de `chordmind.practice.v1`, `chordmind.ideas.v1` et `chordmind:progress`. Un temps de réponse mesuré et un bilan autoévalué ont des sens différents.
- `dailyPlan` garantit que la note prioritaire de la séance appartient à l’accord proposé : la note est choisie parmi celles qui figurent dans un accord d’au moins une tonalité, la tonalité parmi celles qui contiennent un accord avec cette note, puis l’accord parmi ceux qui la contiennent. C#, D# et G# n’appartiennent à aucun accord des six tonalités (C, G, F, Am, Em, Dm) : ils ne sont donc jamais la note prioritaire, mais l’exercice de notes les travaille quand même. Les inclure suppose d’ajouter des tonalités, ce qui relève d’une décision de l’élève.
- L’analyse d’un morceau passe par la fonction Vercel `api/analyze.js` et la variable serveur `CLAUDE_API_KEY`. Le serveur Vite seul permet de vérifier les exercices. Un appel réel à l’analyse nécessite aussi la fonction serveur et sa configuration.

## Vérification d’une reprise

Depuis la racine du dépôt, sur un nouveau checkout avec Node et npm installés :

```sh
npm ci
node tests/practice.test.js
npm run build
npx playwright install chromium
npx playwright test
```

Playwright démarre un aperçu sur le port 4173 ou réutilise le serveur local déjà présent. Si Chromium est installé par le système, `CHROMIUM_PATH=/usr/bin/chromium npx playwright test` permet de l’utiliser. Les scénarios couvrent la séance tactile, le piano physique, le carnet et le MIDI simulé.

Résultats sur `46cf9b5` : les sept tests de logique et le build réussissent, ainsi que le scénario MIDI simulé. Dans le scénario de la séance tactile, l’assertion `suggestedFilename()` du fichier `.mid` échoue dans l’environnement de Claude Code (Chrome for Testing 158 sur Linux) : le navigateur renvoie « download ». L’échec est identique sur `11de38c` sans la correction, avec un lien ajouté ou non à la page. Le reste du scénario réussit quand cette assertion est assouplie. Ce n’est donc pas lié à la correction. Il reste à confirmer dans l’environnement de Codex ou sur un navigateur réel ; ne pas modifier le code d’export sans avoir reproduit le défaut.

La branche de production est `main`. Pour vérifier une publication, comparer le SHA GitHub au SHA de production Vercel, puis ouvrir *S’entraîner* sur le domaine public et démarrer une séance. [Application](https://chord-mind.vercel.app/)

## Corrections et prochaines vérifications

1. **Cohérence note–accord : corrigée dans `46cf9b5`.** Le défaut venait de `dailyPlan` : quand aucun accord de la tonalité du jour ne contenait la note prioritaire, la séance revenait silencieusement à l’accord du premier degré. Le cas documenté (sept touches blanches « Fluide », C# « À revoir », séance sur C majeur) n’était pas le seul : B avec la tonalité F ou F avec Em donnaient le même résultat. Trois tests de régression dans `tests/practice.test.js` couvrent le cas documenté, chaque note avec chaque tonalité en retard, et 400 historiques aléatoires reproductibles. Dans le cas documenté, la séance propose désormais B, l’accord G et la tonalité C.
2. **Recette matérielle à faire.** Vérifier sur iPhone le déclenchement audio au premier geste, les accords tactiles, le relâchement des touches et la reprise après interruption. Vérifier une séance complète en défilement devant le Casio, puis les événements MIDI et la déconnexion du PX-S1100 en USB sur ordinateur compatible. Safari sur iPhone utilise le mode tactile ou piano physique.
3. **Validation pédagogique.** Après plusieurs journées sur le même appareil, comparer les recommandations aux hésitations réellement ressenties et vérifier que les renversements et les exercices à deux mains restent jouables au tempo choisi.

## Collaboration entre Claude Code et Codex

- **Phase actuelle : recette par l’élève.** Il teste l’application et transmet ses retours progressivement. Corriger les défauts signalés, sans ajouter de fonctionnalité qui n’a pas été demandée, et conserver le travail déjà réalisé.
- **Publication.** La production est déployée depuis `main`. La publication directe sur `main` a été autorisée pour la correction `46cf9b5`, après les tests et le build ; la redemander pour les interventions suivantes.
- **Fin d’intervention.** Commiter le code et les tests, puis la documentation avec le SHA du commit de code. Mettre à jour ce fichier, et `CLAUDE.md` si la reprise par Claude Code change.
- **Dernière intervention** (2026-12-02, Claude Code) : correction de la cohérence note–accord, sans autre changement fonctionnel.
