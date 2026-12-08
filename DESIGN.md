# Piano Libre · Studio corail

## Usage

Piano Libre accompagne le jeu au piano sur iPhone, dans la PWA en portrait et devant un instrument physique. À l’ouverture, présenter la séance du jour, les accords de son accompagnement et les exercices libres. Utiliser le français pour les consignes et les lettres anglaises pour les notes.

## Couleurs et typographie

| Rôle | Valeur |
| --- | --- |
| Fond, surface | #101112, #25211D |
| Surface en relief, séparateurs | #302A24, #423A32 |
| Texte, texte secondaire | #F6EEE3, #B9AEA3 |
| Action principale, focus | #F0A38B |
| Réussite, difficulté | #8CD4AE, #FFB680 |

Garder le fond graphite neutre et les surfaces légèrement chaudes ; la couleur des touches et les états du clavier validé restent indépendants de la palette d’interface. Employer du texte graphite sur les boutons corail. Accompagner les états de jeu d’un mot ou d’un symbole. Viser un contraste de 4,5:1 pour les textes. Employer la police système de l’appareil, avec titres de page 32/36 px, sections 22/28, texte courant 17/24, légendes 13/18. Réserver les chiffres tabulaires aux temps, mesures et scores. Donner à la note demandée la première place pendant le jeu.

## Composition

Utiliser des espacements de 4, 8, 12, 16, 24 et 32 px et une marge latérale de 16 px sur téléphone. Aligner les listes et leurs titres. Distinguer les lignes par des séparateurs fins. Réserver la surface principale à la séance du jour. Ses quatre diagrammes représentent les accords réels de la boucle, en ordre de lecture. Les commandes ont un rayon de 12 px et une cible courante de 44 px minimum, 48 px pour l’action principale.

Sur tablette (768 px et plus), la page occupe toute la largeur, jusqu’à 96 rem, avec une marge latérale de 24 à 56 px (variable `--gutter`). À partir de 900 px, l’accueil passe en deux colonnes : la séance du jour à gauche, les exercices libres à droite. Les diagrammes d’accords gardent leurs proportions. Les claviers grandissent avec l’écran sans dépasser 52 % de la hauteur de la fenêtre, pour rester entiers en paysage. Les paragraphes gardent une longueur de ligne lisible (75 caractères). Le téléphone ne change pas.

## Navigation et jeu

Centrer le logo seul dans l’en-tête des vues principales. Dans la barre du bas, afficher uniquement les icônes : Apprendre (livre), S’entraîner (clavier), Analyser (onde). Garder un nom accessible pour chacune et l’onglet actif en corail. L’app s’ouvre toujours sur S’entraîner. Sur une sous-page, le retour appelle le parent enregistré par la vue. Libérer le bas de l’écran dans un exercice. Garder les réglages accessibles sans quitter le jeu. Conserver une octave pour la reconnaissance de notes et deux par défaut pour les accords, gammes et renversements. En construction et renversement, le sélecteur Clavier propose deux octaves plus aiguës ou trois octaves jusqu’à B5, sans toucher à la taille du clavier par défaut. Les touches de piano suivent la géométrie musicale. Sur les petites touches noires, protéger la précision des zones tactiles et le multitouch.

Dans Apprendre, séparer les mini-leçons jouables des bases théoriques. Les mini-leçons restent ouvertes sans quiz : une idée, un exemple à écouter, puis les touches à jouer en lettres anglaises. Garder les accords, les temps et les mains lisibles sans partition.

Dans les réglages des exercices libres, présenter les 24 tonalités dans le sélecteur natif : Pour commencer (les six tonalités d’origine), Majeures, Mineures. Les séances guidées restent centrées sur les six tonalités d’origine pour le plan et l’accompagnement. Le bloc Gammes propose un sélecteur indépendant avec les 24 tonalités, visible sans ouvrir les réglages.

## Animation et iOS

Colorer immédiatement la touche à l’appui sans la déplacer. Réserver l’espace du compteur, de la piste et du commentaire pendant toute la série. Garder les transitions d’interface entre 120 et 180 ms. Respecter la réduction des animations, avec maintien de l’information temporelle. Appliquer les marges de sécurité haute, basse et latérales une fois par bord. Préserver le zoom, le focus visible et la sélection du texte. Champs à 16 px minimum. Limiter le survol aux pointeurs compatibles.

## Recette

Comparer position et largeur de la même touche au premier appui, pendant la correction et à la question suivante. Tester à 402 × 874 px, sur écran court et en paysage, avec textes agrandis. Vérifier tactile, autoévaluation, déconnexion MIDI, export du carnet et données préexistantes. Valider sur iPhone la barre d’état, le premier son, les accords simultanés et les interruptions audio.

## Skills du projet

Les deux agents disposent de distributions locales dans leurs répertoires de skills. Impeccable 4.13.0 provient de pbakaus/impeccable au commit 3add5520cf13306c1a421e95aec7ceeebebf40c4. Les deux distributions incluent le lanceur du moteur 0.1.34 et son manifeste de sommes SHA-256. mobile-native et apple-design proviennent de emilkowalski/skills au commit cdc447ac47ade70daa931b5134a56f9ba0b26e95. Les licences accompagnent les copies.
