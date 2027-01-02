# Studio KeepUpX

`python3 studio/create.py spec.json /tmp/travail NN_nom.mp4` cree une video verticale (1080x1920, 60 i/s, 18 a 24 s) et la verifie. Code de sortie 0 = tout est bon. Toujours regarder `sheet.png` avant de publier.

Besoins : node + playwright (Chromium), ffmpeg, `pip install numpy scipy soundfile`.

## Regles du compte
- Aucune musique ni instrument : seulement des bruits fabriques par code.
- Aucun visage, aucun symbole religieux ou de type talisman (oeil seul, main de Fatma), aucun geste vulgaire (majeur seul leve, cornes).
- Gestes faciles, faisables allonge : mains, doigts, epaules. Pas de sourcils (video refusee par l'utilisateur).
- Texte a l'ecran en anglais, sans promesse fausse.

## Jeux (`seed` = numero de la video, `theme` = 0 a 3, `scene` = bed ou sofa)
- `{"game":"rhythm","seed":21,"theme":1,"kind":"thumb","hook":["THUMBS","READY?"],"only":"STAY IN BED."}` ; kind : hand, thumb, finger, sh, snap (brow existe mais ne pas l'utiliser). hook : 2 lignes de 10 caracteres max.
- `{"game":"count","seed":22,"theme":2,"n":[4,10,19]}` (ajouter `"sync":true` : les mains ne bougent pas, les pouces se levent et se replient tous en meme temps, on cherche combien de mains levent le pouce) ; la derniere reponse n'est pas donnee dans la video.
- `{"game":"code","seed":23,"theme":3,"codes":[[1,0,2],[2,1,2,0],[0,2,0,1,2]]}` ; 0 a 2 = doigts 1 a 3.

- rhythm accepte aussi `"kind":"mix"` (clap a gauche, pouce a droite, jamais ensemble).
- `{"game":"beat","seed":22,"theme":0,"grid":[[8 gestes],[8],[8],[8]]}` ; 0 poing, 1 main ouverte, 2 pouce. On copie le geste allume, de plus en plus vite.

## Ce qui fait rester les gens (statistiques du 25/12/2026)
- Le jeu commence des la premiere image, titre par-dessus ; premiere action avant 1 s.
- 18 a 24 s ; mains et doigts d'abord (pieds et epaules : moins bonne retention).
- Difficulte qui monte vite, question finale qui se repond par un chiffre, fin qui boucle sur le debut.
- Repere a battre : 62 % encore la a 3 s (Clap or tap).

`journal.json` liste les videos creees et publiees.

## Demandes de l'utilisateur pour les prochaines videos

- 29/12/2026, jeu « compter les pouces » : tous les POUCES se levent et se replient EN MEME TEMPS (mains fixes, geste filme par l'utilisateur), et on cherche combien de mains levent le pouce : option "sync".
- Constat au 28/12 : « ne melange pas deux gestes » (21 : 62 % a 3 s, « Clap or tap » : 59 %) retient le mieux. S'en inspirer pour les nouvelles videos.
- Video 23 = spec {"game":"count","seed":23,"theme":1,"n":[5,9,17],"sync":true} (reponse du niveau 3 : 17), acceptee le 29/12 pour la publication de 20h11. Refuses : mains entieres qui bougent, pouces l'un apres l'autre.
- Constat au 02/01/2027 : « Clap or thumb » (21) 7375 vues, 53 % a 3 s ; pouces ensemble (23) 7406 vues, 35 % a 3 s ; les autres 250 a 3000. Refaire ces deux formats en priorite. 11 abonnes : renforcer l'invitation a s'abonner.
- 02/01/2027 : chaque video finit par l'invitation commune `cta` (LIKE IF YOU TRIED / FOLLOW TO SEE THE NEXT GAME), et la legende la reprend en quelques mots. Demande de l'utilisateur, a garder.
