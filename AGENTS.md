# ChordMind

## Projet et version de référence

ChordMind accompagne un pianiste qui souhaite reconnaître les notes, construire ses accords et improviser. Il travaille sur iPhone en déplacement et sur un Casio Privia PX-S1100 chez lui. Le commit `c691799` contient la version de référence de l’entraînement. L’interface et les explications sont en français, les noms d’accords en notation anglaise.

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

Playwright démarre un aperçu sur le port 4173 ou réutilise le serveur local déjà présent. Si Chromium est installé par le système, `CHROMIUM_PATH=/usr/bin/chromium npx playwright test` permet de l’utiliser. Les quatre tests de logique et les deux scénarios navigateur ont réussi sur `c691799`. Les scénarios couvrent la séance tactile, le piano physique, le carnet et le MIDI simulé.

La branche de production est `main`. Pour vérifier une publication, comparer le SHA GitHub au SHA de production Vercel, puis ouvrir *S’entraîner* sur le domaine public et démarrer une séance. [Application](https://chord-mind.vercel.app/)

## Problème reproduit et prochaines vérifications

1. **Cohérence note–accord.** Dans `dailyPlan`, partir d’un historique où les sept touches blanches ont été notées « Fluide » et C# « À revoir », sans historique des gammes. La séance peut choisir C# et la tonalité C, puis revenir à l’accord C majeur (C, E, G). La note prioritaire est alors étrangère à l’accord proposé. Commencer une éventuelle correction par un test de régression dans `tests/practice.test.js`.
2. **Recette matérielle à faire.** Vérifier sur iPhone le déclenchement audio au premier geste, les accords tactiles, le relâchement des touches et la reprise après interruption. Vérifier une séance complète en défilement devant le Casio, puis les événements MIDI et la déconnexion du PX-S1100 en USB sur ordinateur compatible. Safari sur iPhone utilise le mode tactile ou piano physique.
3. **Validation pédagogique.** Après plusieurs journées sur le même appareil, comparer les recommandations aux hésitations réellement ressenties et vérifier que les renversements et les exercices à deux mains restent jouables au tempo choisi.
