# Reprise de Piano Libre avec Claude Code

@AGENTS.md
@DESIGN.md

La base pédagogique de la refonte est la version de `main` au commit `c3fe365` : l’entraînement de Codex (`c691799`) avec la correction de la cohérence note–accord (`46cf9b5`), la règle qui garde les douze touches éligibles comme note prioritaire (`d3b0f79`), puis l’en-tête sous la barre d’état de l’iPhone, le bouton Retour et l’enchaînement des notes (`11b23ab`), puis le clavier immobile et agrandi de l’exercice de notes (`503c3a1`, `f30d551`), puis le retrait du lien de crédit du piano (`c3fe365`). Le clavier de notes est validé par l’élève. Le commit `aecc941` applique le design Studio sombre et installe les trois skills du projet. `de72c68` fait occuper toute la largeur aux tablettes (détail dans `AGENTS.md` et `DESIGN.md`). Les consignes communes se trouvent dans `DESIGN.md`. Le projet utilise React, Vite et une fonction Vercel pour l’analyse de morceaux.

La phase actuelle est la recette : l’élève teste l’application et transmet ses retours progressivement. Corriger les défauts signalés, sans fonctionnalité nouvelle non demandée, et préserver le travail de Codex. L’élève préfère le tutoiement.

**Publication.** L’élève a donné une autorisation permanente de publier directement sur `main` après validation des tests de logique et du build, sans la redemander à chaque correction. Suivre la vérification d’`AGENTS.md`, publier, puis contrôler le statut Vercel du commit avec `gh api repos/Joadm973/ChordMind/commits/<sha>/status`. Mettre à jour ce fichier et `AGENTS.md` à chaque intervention.

Pour reprendre le parcours utilisateur, ouvrir **Commencer ma séance** dans l’onglet initial **S’entraîner** avec un profil neuf. La première séance relie A, l’accord Am et la progression Am–F–C–G. Les exercices libres partagent l’historique de la séance. Le carnet permet de relire une idée enregistrée et de l’exporter en MIDI. Pour essayer le Casio sans branchement, sélectionner **Piano physique**.

Dans la séance du jour, la note à réviser n’est pas toujours liée à l’accord : pour C#, D# et G#, aucune des six tonalités n’en a, donc le bloc de notes les garde et la tonalité et l’accord sont choisis séparément (règle dans `AGENTS.md`). Le bouton Retour de l’en-tête passe par `useBack` ; chaque nouvelle sous-page doit le déclarer (détail dans `AGENTS.md`). Les prochaines validations sont, sur un véritable iPhone en web app, l’en-tête sous l’horloge, le bouton Retour, la latence et le multitouch, puis la saisie et la déconnexion du Casio en USB. Les tests navigateur actuels exercent un instrument MIDI simulé. L’assertion du nom de fichier `.mid` échoue dans l’environnement de Claude Code, comme sur la version précédente : le détail est dans `AGENTS.md`.

**Séance express (`6c3e8f3`).** Sous *S’entraîner*, utiliser *Démarrer la séance express* ou *Sur mon piano* pour pratiquer les notes blanches, un accord et l’improvisation en cinq minutes ; la séance de 30 minutes et l’historique sont conservés. Voir AGENTS.md.

**Analyser par MIDI (`b5df8ea`).** Dans *Analyser → Fichier MIDI*, choisir un fichier local, régler les bornes, la vitesse et la boucle, puis observer les notes pendant la lecture. La recherche par titre reste à part. Aucun envoi, aucune persistance après la sortie de cet écran et pas de détermination automatique des mains.

**Navigation par icônes (`775b13d`).** De gauche à droite : Apprendre, S’entraîner (vue initiale), Analyser. Le logo seul est centré dans l’en-tête principal ; le bouton Retour et les titres des sous-pages ne changent pas.

**Mini-leçons pratiques (`1d4180f`).** Dans Apprendre, les trois mini-leçons et leur clavier sont accessibles dès l’accueil, sans déverrouiller la théorie. Le modèle de contenu et le minutage sont dans `src/components/learn/workshops.js`.

**Tonalités libres (`9dc0f77`).** Les exercices avec sélecteur proposent 12 tonalités majeures et 12 mineures naturelles. La séance du jour, l’express et le carnet gardent leur sélection historique.

**Tirage des notes (`1ca23d6`).** Chaque série mélange les notes activées et les propose toutes avant d’en répéter une. Cette règle vaut aussi pour le défilement sur piano physique. Les conseils de révision et les notes d’ouverture d’une séance guidée sont préservés.

**Enchaînement des accords (`c4e037f`).** Dans Construire et Renverser, le piano physique passe au prochain accord après l’autoévaluation, et le clavier tactile/MIDI après une réponse juste. Reconnaître, la correction au clavier et le passage au bloc suivant restent manuels.

**Variété du tirage (`a4fee8e`).** En entraînement libre, le mélange renouvelle la première note et évite les suites de quatre notes dans le même sens ou trois petits écarts consécutifs. Toutes les touches activées sont toujours couvertes par passage ; les notes d’ouverture du parcours guidé restent en place.

**Écran allumé (`1b8f866`).** Le hook `useScreenWakeLock` s’applique à toute l’app visible, se libère en arrière-plan et reprend au retour. Le refus ou l’absence de l’API ne bloque pas la pratique. Voir AGENTS.md.

**Octave C5 (`c8bc138`).** Le sélecteur Clavier dans Accords → Construire ou Renverser permet de jouer jusqu’à B5, sans modifier la taille du clavier par défaut. Les notes déjà choisies restent sélectionnées au changement de plage.

**Gammes guidées.** Dans Ma séance → Gammes et tonalités, la première gamme garde le choix du plan, puis les gammes s'enchaînent. Les 24 sont accessibles via le sélecteur Gamme, sans changer l'accompagnement de la séance.

**Leçon suivante et quiz (`9220cdc`).** La prochaine leçon s’ouvre au titre, sans score hérité. Les réponses se mélangent à chaque tentative et gardent leur place pendant la question. La progression enregistrée n’est pas remise à zéro.

**Application au piano (`f09b9f8`).** Chaque leçon théorique a une raison concrète (`usage`) et un essai à jouer (`tryOnPiano`). Garder les deux courts et privilégier les notes en lettres anglaises.
