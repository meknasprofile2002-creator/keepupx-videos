# Live automatique : combat de toupies

`index.html` s'ouvre dans Chrome, sans installation. Tout est dans ce seul fichier (three.js r128, licence MIT, inclus). Si la 3D est bloquee, un dessin 2D de secours prend le relais (`soft`) ; pour le forcer, ajouter `#simple` a l'adresse. Les combats s'enchainent seuls.

- Participer : ecrire n'importe quoi en commentaire a chaque manche, abonne ou non (30 toupies par combat, les suivantes passent au prochain). Un cadeau inscrit aussi, pour une manche. Un abonnement affiche seulement un message de bienvenue.
- Cadeau : la toupie de l'envoyeur change de forme et de couleurs, et devient plus forte (niveau 1 a 10). L'effet dure 3 manches (`KEEP`), puis la toupie redevient normale. Un nouveau cadeau relance les 3 manches. S'il n'a pas encore de toupie, il en recoit une.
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

Cadeau : le donateur (anneau bleu) ne sort pas dans la premiere moitie du combat, puis evite chaque elimination avec une probabilite qui monte avec les pieces (`GUARD`). Mesure a 10 toupies, un seul donateur : environ 10 % de victoires sans cadeau, 30 % avec 1 piece, 50 % avec 10, 80 % avec 20, 86 % avec 100. Ce sont des moyennes de simulation, a ne pas promettre aux spectateurs.

Turbo : 8 secondes de combat plus rapide avec toupies lumineuses et projecteurs. Il est garde pour le combat suivant si l'objectif de likes tombe entre deux combats. Pas de clignotement rapide.

Commentateur (ouvrir le jeu avec Microsoft Edge pour une voix d'homme naturelle, Internet necessaire) : voix de synthese (`LINES`), en anglais par defaut ou en francais, reglable ou coupee dans les reglages. Elle explique les regles a chaque compte a rebours (ecrire un commentaire), puis annonce debut, cadeaux, eliminations, duel final, turbo et podium des trois premiers. Il faut avoir clique une fois dans la page, et LIVE Studio doit capturer le son de l'ordinateur.

Decors : 8 mondes (`WORLDS`) qui changent a chaque manche, dans l'ordre. Purement visuel. Bouton "Decor suivant" pour les voir.

Pendant le combat, le commentateur reagit en direct (`direct`) : gros chocs, toupie qui vacille, sauvetage, suspense, avantage dans le duel, series de victoires.

Son de fond (`FONDS`) : une ambiance synthetisee par monde (aucun fichier audio), volume dans les reglages, plus basse quand la voix parle. Elle demarre au premier clic. Pendant le turbo, le rythme devient rapide.

Turbo (`BOOST`) : chaque monde a le sien (nom, mouvement, lumieres, son), identique pour toutes les toupies.
