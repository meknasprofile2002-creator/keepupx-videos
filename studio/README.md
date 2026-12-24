# Studio KeepUpX

`python3 studio/create.py spec.json /tmp/travail NN_nom.mp4` cree une video verticale (1080x1920, 60 i/s, 19 a 24 s) et la verifie. Code de sortie 0 = tout est bon. Toujours regarder `sheet.png` avant de publier.

Besoins : node + playwright (Chromium), ffmpeg, `pip install numpy scipy soundfile`.

## Regles du compte
- Aucune musique ni instrument : seulement des bruits fabriques par code.
- Aucun visage, aucun symbole religieux ou de type talisman (oeil seul, main de Fatma), aucun geste vulgaire (majeur seul leve, cornes).
- Gestes faciles, faisables allonge : mains, doigts, epaules. Pas de sourcils (video refusee par l'utilisateur).
- Texte a l'ecran en anglais, sans promesse fausse.

## Jeux (`seed` = numero de la video, `theme` = 0 a 3, `scene` = bed ou sofa)
- `{"game":"rhythm","seed":21,"theme":1,"kind":"thumb","hook":["THUMBS","READY?"],"only":"STAY IN BED."}` ; kind : hand, thumb, finger, sh, snap (brow existe mais ne pas l'utiliser). hook : 2 lignes de 10 caracteres max.
- `{"game":"count","seed":22,"theme":2,"n":[4,10,19]}` ; la derniere reponse n'est pas donnee dans la video.
- `{"game":"code","seed":23,"theme":3,"codes":[[1,0,2],[2,1,2,0],[0,2,0,1,2]]}` ; 0 a 2 = doigts 1 a 3.

`journal.json` liste les videos creees et publiees.
