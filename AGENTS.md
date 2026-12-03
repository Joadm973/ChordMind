# Piano Libre

## Projet et version de référence

Piano Libre accompagne un pianiste qui souhaite reconnaître les notes, construire ses accords et improviser. Il travaille sur iPhone en déplacement et sur un Casio Privia PX-S1100 chez lui. Le commit `c691799` contient la version de référence de l’entraînement, et `46cf9b5` y ajoute la correction de la cohérence note–accord. `d3b0f79` en ajuste la règle pour que les douze touches puissent être la note prioritaire. `11b23ab` corrige l’en-tête en web app sur iPhone, ajoute le bouton Retour et enchaîne les notes sans clic. `503c3a1` fixe le clavier de l’exercice de notes et l’agrandit, et `f30d551` réserve la place du commentaire. `c3fe365` retire le lien de crédit du piano de l’accueil de l’entraînement. Aucune de ces interventions n’ajoute de fonctionnalité qui n’ait été demandée. L’interface et les explications sont en français, les noms d’accords en notation anglaise.

## Ce qui fonctionne

| Entrée | Fonctionnalités |
| --- | --- |
| Analyser | Recherche d’un morceau, structure, progression, visualisation des accords, quiz et passage à l’entraînement pour les symboles d’accord pris en charge. |
| Apprendre | Leçons progressives sur les notes, intervalles et accords. Les quiz débloquent les leçons suivantes. |
| S’entraîner | Séance quotidienne de 30 minutes, séance express de 5 minutes et exercices libres. Séries de 20 notes, délais de 5 à 1,5 s, accords et renversements, gammes, oreille, indépendance des mains, métronome et boucles d’improvisation. |
| Mon parcours | Quatre étapes sur douze semaines indicatives. Le bilan pratique est déclaré par l’élève sur deux journées distinctes. |
| Carnet de composition | Sections A/B, mélodie, accords et basses, écoute, sauvegarde locale et export MIDI. |

Les exercices acceptent le clavier tactile, le piano physique avec autoévaluation ou défilement, et le MIDI sur navigateur compatible. L’entrée MIDI est facultative. Le piano échantillonné Salamander est distribué avec les crédits et la licence dans `public/piano/CREDITS.txt`. À la demande de l’élève, l’accueil de l’entraînement n’affiche plus de lien vers ce fichier. Il reste servi à `/piano/CREDITS.txt`. La licence, Creative Commons BY 3.0, impose de citer l’auteur, Alexander Holm : ne pas supprimer ce fichier, et prévoir une mention si l’application est un jour diffusée plus largement.

## Repères pour modifier le code

- Le client React et Vite démarre dans `src/App.jsx`. L’onglet initial est *S’entraîner*. Le service worker est généré par le plugin PWA de Vite.
- L’entraînement se trouve dans `src/components/practice/`. Commencer par `Practice.jsx` pour la navigation, `session.js` et `history.js` pour les recommandations, `useInstrument.js` pour les entrées et `song.js` pour l’export MIDI.
- Les scores et les idées utilisent le stockage du navigateur sur chaque appareil. Conserver les données existantes de `chordmind.practice.v1`, `chordmind.ideas.v1` et `chordmind:progress`. Un temps de réponse mesuré et un bilan autoévalué ont des sens différents.
- `dailyPlan` choisit la note prioritaire parmi les douze touches : l’élève veut maîtriser tout le clavier. Quand une tonalité contient la note, la séance les relie : la tonalité est choisie parmi celles qui ont un accord avec cette note, puis l’accord parmi ceux qui la contiennent. C#, D# et G# n’appartiennent à aucun accord des six tonalités (C, G, F, Am, Em, Dm). Pour eux, la note reste dans le bloc de notes, puis la tonalité et l’accord de l’improvisation sont choisis séparément, d’après leurs propres révisions, et le texte de la séance ne prétend pas que la note fait partie de l’accord. Les exercices d’une séance n’ont pas tous à être liés harmoniquement. Ne pas ajouter de tonalité uniquement pour résoudre ce cas.
- **Interface Studio sombre.** La référence visuelle est [DESIGN.md](DESIGN.md). Le commit `aecc941` renomme ChordMind en Piano Libre et conserve le domaine et les clés de stockage. La barre d’onglets basse se retire pendant les exercices. La classe `studio-header` tient compte de la barre d’état et `studio-nav` de la zone de sécurité basse. Les sélecteurs d’instrument sont accessibles par *Réglages* pendant le jeu.
- **Bouton Retour.** Le bouton de l’en-tête appelle le parent enregistré par `useBack`. Un exercice lancé depuis Mon parcours revient à Mon parcours. La navigation interne utilise l’état React.
- **Exercice de notes.** Dans `Drill.jsx`, la note suivante arrive seule après le résultat (0,6 s si « Fluide », 1,2 s sinon). La 20e note ouvre le récapitulatif de la série. « Continuer » reste pour les autres exercices. Le clavier ne doit jamais bouger pendant la série. La piste de la barre de temps garde sa place après la réponse (elle disparaissait avant, et le clavier remontait de 24 px), et la place du commentaire « Fluide » ou « À revoir » est réservée dès le départ : sans cela la page grandissait de 40 px à chaque réponse, ce qui se ressent sur iPhone comme un décalage du clavier. Le scénario navigateur mesure la hauteur de la page sur un écran court. L’exercice affiche une seule octave, C4 à B4, avec des touches de 46 px sur un écran de 390 px, car une note est reconnue dans n’importe quelle octave. `PianoKeyboard` accepte pour cela la propriété facultative `octave`. Les gammes et les accords gardent deux octaves : une gamme dépasse l’octave et un renversement compare la note la plus grave. La « Série classique » garde aussi deux octaves.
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

Résultats sur `de72c68` : les neuf tests de logique et le build réussissent, ainsi que cinq des six scénarios navigateur : MIDI simulé, bouton Retour avec enchaînement des notes et stabilité du clavier, Studio sombre, correction des accords, et mise en page tablette. Dans le scénario de la séance tactile, l’assertion `suggestedFilename()` du fichier `.mid` échoue dans l’environnement de Claude Code (Chrome for Testing 158 sur Linux) : le navigateur renvoie « download ». L’échec est identique sur `11de38c` sans la correction, avec un lien ajouté ou non à la page. Le reste du scénario réussit quand cette assertion est assouplie. Ce n’est donc pas lié à la correction. Il reste à confirmer dans l’environnement de Codex ou sur un navigateur réel ; ne pas modifier le code d’export sans avoir reproduit le défaut.

La branche de production est `main`. Pour vérifier une publication, comparer le SHA GitHub au SHA de production Vercel, puis ouvrir *S’entraîner* sur le domaine public et démarrer une séance. [Application](https://chord-mind.vercel.app/)

## Corrections et prochaines vérifications

1. **Cohérence note–accord : corrigée dans `46cf9b5`, règle ajustée dans `d3b0f79`.** Le défaut venait de `dailyPlan` : quand aucun accord de la tonalité du jour ne contenait la note prioritaire, la séance revenait silencieusement à l’accord du premier degré. Le cas documenté (sept touches blanches « Fluide », C# « À revoir », séance sur C majeur) n’était pas le seul : B avec la tonalité F ou F avec Em donnaient le même résultat. Le premier correctif écartait C#, D# et G# de la note prioritaire ; l’élève a demandé de les conserver. Dans le cas documenté, la séance garde désormais C# dans le bloc de notes, avec l’accord Am et la tonalité C choisis séparément. Cinq tests de régression dans `tests/practice.test.js` couvrent le cas documenté, le choix indépendant de la tonalité et de l’accord, le texte de la séance, chaque note avec chaque tonalité en retard, et 400 historiques aléatoires reproductibles.
2. **Recette matérielle à faire.** Vérifier sur iPhone le déclenchement audio au premier geste, les accords tactiles, le relâchement des touches et la reprise après interruption. Vérifier une séance complète en défilement devant le Casio, puis les événements MIDI et la déconnexion du PX-S1100 en USB sur ordinateur compatible. Safari sur iPhone utilise le mode tactile ou piano physique. Vérifier aussi sur iPhone, en web app installée sur l’écran d’accueil, que l’en-tête est entièrement sous l’horloge, que « Retour » ramène bien d’une page à la précédente, que les notes s’enchaînent à un rythme confortable, et que le clavier de l’exercice de notes reste immobile avec des touches assez grandes pour le pouce. L’émulation des marges de sécurité dans Chromium (`Emulation.setSafeAreaInsetsOverride`, 59 px en haut) a montré l’en-tête sous la barre d’état, mais ne remplace pas l’appareil.
3. **Validation pédagogique.** Après plusieurs journées sur le même appareil, comparer les recommandations aux hésitations réellement ressenties et vérifier que les renversements et les exercices à deux mains restent jouables au tempo choisi.

## Design partagé

Lire [DESIGN.md](DESIGN.md) avant de toucher à la présentation. Les skills locaux sont `impeccable`, `mobile-native` et `apple-design`. Les variantes de chaque agent, leurs licences et les révisions d’origine figurent dans le dépôt. Le lanceur Impeccable peut télécharger son moteur dans un cache utilisateur. L’éditeur indique que le moteur peut recueillir des choix de direction artistique. Les hooks automatiques sont désactivés.

## Collaboration entre Claude Code et Codex

- **Phase actuelle : recette par l’élève.** Il teste l’application et transmet ses retours progressivement. Corriger les défauts signalés, sans ajouter de fonctionnalité qui n’a pas été demandée, et conserver le travail déjà réalisé.
- **Publication.** La production est déployée depuis `main`. L’élève a donné une autorisation permanente de publier directement sur `main` après validation des tests de logique et du build de production, sans la redemander à chaque correction. Un test navigateur qui régresse, ou un échec nouveau, interdit la publication ; l’échec connu du nom de fichier `.mid` en environnement Claude Code est décrit plus haut. Cette autorisation ne vaut pas pour une fonctionnalité non demandée. Après la publication, vérifier le déploiement : `gh api repos/Joadm973/ChordMind/commits/<sha>/status` renvoie l’état « Vercel » du commit, qui doit être `success`. Le domaine public peut être inaccessible depuis l’environnement de Claude Code.
- **Fin d’intervention.** Commiter le code et les tests, puis la documentation avec le SHA du commit de code. Mettre à jour ce fichier, et `CLAUDE.md` si la reprise par Claude Code change.
- **Mise à jour de la web app.** Le fichier `registerSW.js` généré par le plugin PWA (`autoUpdate`) se contente d’enregistrer le service worker. Après un déploiement, la première ouverture de la web app affiche encore l’ancienne version ; la nouvelle n’apparaît qu’à la seconde ouverture, après avoir fermé complètement l’app. Avant de conclure qu’un défaut persiste, vérifier que l’élève voit bien la nouvelle version (par exemple une particularité visible de ce déploiement). Un rechargement automatique quand le nouveau service worker prend le relais n’est pas implémenté : à proposer à l’élève, car il peut recharger la page en pleine séance.
- **Échanges.** L’élève préfère le tutoiement.
- **Recette Studio sombre ( `aecc941`).** Neuf tests de logique et quatre scénarios navigateur ont réussi sous Chromium système. Le scénario mobile contrôle le mode standalone déclaré, la zone de sécurité basse, l’accueil en portrait et paysage avec texte à 125 %. Le scénario de reconnaissance contrôle toujours la géométrie des touches pendant et après le retour de réponse. La recette iPhone physique reste à faire.

- **Mise en page tablette** (`de72c68`). L’élève utilise aussi une tablette Android en paysage : la colonne de 44 rem laissait de grandes marges vides. Voir la section tablette de [DESIGN.md](DESIGN.md). Techniquement : `.studio-header-inner` et `.studio-main` montent à 96 rem avec `--gutter`. Dans `Practice.jsx`, l’accueil est découpé en `.practice-primary` (séance du jour) et `.practice-secondary` (exercices, parcours, historique), côte à côte dès 900 px. `PianoKeyboard` limite sa hauteur à `52vh`. Les largeurs maximales des claviers dans `Drill.jsx` valent 1000 px pour les notes et 1400 px pour le reste. Le téléphone est inchangé : positions identiques à 0,1 px à 390 px, et le scénario le vérifie. Le formulaire d’Analyser débordait déjà de 16 px sur téléphone, corrigé dans la même intervention. Tester de préférence à 1340 × 838 (paysage) et 800 × 1280 (portrait), en plus de 390 et 402 px. La recette sur la tablette de l’élève reste à faire.
- **Correction des accords** (5fd13d0). Dans *Construire*, une erreur montre les notes attendues en vert et les touches en trop en orange. Réessayer efface la sélection et garde la même consigne. Une réussite après correction utilise le bilan « Avec hésitation ». Le scénario navigateur reprend F3, G#3 et B3 pour F majeur. Neuf tests de logique et cinq scénarios navigateur ont réussi.

- **Séance express** (`6c3e8f3`). Depuis *S’entraîner*, à côté de la séance du jour : huit consignes sur les touches blanches (1 min), un accord (2 min), puis une boucle dont le premier accord est celui qui vient d’être travaillé (2 min). Les minuteries sont indicatives ; l’élève passe au bloc suivant lui-même. *Sur mon piano* active le piano physique sans MIDI ; les résultats partagent l’historique existant. Les 10 tests de logique, le build et les 8 scénarios Chromium passent, dont les deux nouveaux parcours express (tactile et piano physique). Le composant du clavier et le moteur audio sont inchangés.

- **Bouton Continuer à droite** (`e0949bb`). Dans *S’entraîner → Accords → Reconnaître*, le bouton apparaît à droite des choix après la réponse. Sa place est réservée pour garder le clavier immobile. Le scénario mobile vérifie que le bouton peut être touché sans défilement et disparaît à la question suivante.

- **Studio corail** (`05eb3a7`). La palette choisie par Josué réchauffe le fond, les surfaces et le texte de l’interface et adoucit l’accent. Les couleurs Safari et PWA suivent le fond. Le clavier, le moteur audio, la disposition et les règles des exercices ne changent pas. Voir [DESIGN.md](DESIGN.md).
