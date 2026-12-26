# Live automatique : combat de toupies

`index.html` s'ouvre dans Chrome, sans installation. Garder `three.min.js` (three.js r128, licence MIT, moteur 3D) dans le meme dossier. Les combats s'enchainent seuls.

- Participer : s'abonner, puis ecrire n'importe quoi en commentaire a chaque manche (30 toupies par combat, les suivantes passent au prochain). Un nouvel abonnement ou un cadeau inscrit aussi, pour une manche. Toutes les toupies de depart sont identiques.
- Pour voir : un commentaire est refuse seulement si TikFinity indique que la personne n'est pas abonnee.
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
Une personne sans aucune activite (commentaire, like, cadeau, arrivee) pendant 5 minutes (`AWAY`) disparait du classement ; ses victoires reviennent avec elle. TikTok ne signale pas les departs directement.

Cadeau : donne aussi un bouclier (anneau bleu) a chaque combat, qui evite une elimination (`SAVES`). `GRIP` et `tough` reglent l'avantage par niveau.
