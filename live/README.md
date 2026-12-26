# Live automatique : combat de toupies

`index.html` s'ouvre dans Chrome, sans installation. Garder `three.min.js` (three.js r128, licence MIT, moteur 3D) dans le meme dossier. Les combats s'enchainent seuls.

- Nouvel abonne : sa toupie entre au prochain combat et reste pour tout le live (30 toupies au plus, les plus recentes). Toutes les toupies de depart sont identiques.
- Cadeau : la toupie de l'envoyeur change de forme et de couleurs, et devient plus forte (niveau 1 a 10). L'effet dure 3 manches (`KEEP`), puis la toupie redevient normale. Un nouveau cadeau relance les 3 manches. S'il n'a pas encore de toupie, il en recoit une.
- Objectif de likes : 8 secondes de turbo.
- Gagnant : sa photo de profil en grand. Aucun lot.

## Lancer un live
1. Ouvrir TikFinity Desktop sur le meme ordinateur et le relier au compte (adresse attendue : `ws://localhost:21213/`).
2. Ouvrir `index.html` dans Chrome, verifier "TikFinity : connecte", cacher les reglages (touche H).
3. Capturer la fenetre dans TikTok LIVE Studio ou OBS, en vertical 1080x1920. La fenetre doit rester visible, sinon le navigateur met le jeu en pause.

La liaison a ete testee avec des messages simules, pas encore avec un vrai live.

Obstacles : 6 plots contre le mur et 3 plots mobiles au milieu (`BUMP` dans `index.html`). `EJ` regle la difficulte des ejections, donc la duree des combats.
