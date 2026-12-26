# Live anime : combat de toupies

`index.html` s'ouvre dans Chrome, sans installation. Garder `three.min.js` (three.js r128, licence MIT, moteur 3D) dans le meme dossier. Les combats s'enchainent tant que l'animateur est present.

- Participer : ecrire n'importe quoi en commentaire a chaque manche. Ouvert a tous, abonnes ou non (30 toupies par combat, les suivantes passent au prochain).
- Toutes les toupies ont les memes chances. Un cadeau change seulement l'apparence pendant 3 combats joues (`KEEP`). Un abonnement affiche seulement un message de bienvenue.
- Animateur : Espace lance le combat, T declenche un turbo pour tous (une fois par combat). Sans action pendant 10 minutes (`HOST`), le jeu se met en pause.
- Objectif de likes : 8 secondes de turbo.
- Gagnant : sa photo de profil en grand. Aucun lot.

## Lancer un live
1. Ouvrir TikFinity Desktop sur le meme ordinateur et le relier au compte (adresse attendue : `ws://localhost:21213/`).
2. Ouvrir `index.html` dans Chrome, verifier "TikFinity : connecte", cacher les reglages (touche H).
3. Capturer la fenetre dans TikTok LIVE Studio ou OBS, en vertical 1080x1920. La fenetre doit rester visible, sinon le navigateur met le jeu en pause.

La liaison a ete testee avec des messages simules, pas encore avec un vrai live.

Obstacles : 6 plots contre le mur et 3 plots mobiles au milieu (`BUMP` dans `index.html`). `EJ` regle la difficulte des ejections, donc la duree des combats.

Si rien ne s'affiche en live : touche H, puis lire la ligne "TikFinity" et ouvrir "Diagnostic". Le titre de l'onglet indique aussi l'etat (`OK 12` = connecte, 12 messages).

Classement : nombre de victoires, podium toujours visible et top 5 entre les combats. Il survit a un rechargement et repart de zero apres 12 h sans victoire, ou avec le bouton "Effacer le classement".
Une personne qui ne joue pas 5 manches d'affilee (`MISS`) disparait du classement ; ses victoires reviennent quand elle rejoue. TikTok ne signale en general pas les departs.

Turbo : 8 secondes de combat plus rapide avec toupies lumineuses et projecteurs. Il est garde pour le combat suivant si l'objectif de likes tombe entre deux combats. Pas de clignotement rapide.
