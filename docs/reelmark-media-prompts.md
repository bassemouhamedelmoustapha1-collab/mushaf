# Reelmark — prompts média

Le hero utilise deux fichiers qui partagent la même grille :

| Fichier | Format | Rôle |
|---|---|---|
| Poster (image fixe) | 1920×1080, 16:9, WebP ou JPG | Affiché avant la vidéo, et de repli si le mouvement est réduit |
| Boucle (vidéo) | 1920×1080, 16:9, 5 s, sans son, boucle parfaite, MP4 H.264 | Joue dans les dix cartes |

La grille fait 5 colonnes × 2 lignes : dix tuiles de 384×540 px, sans espace, lues de gauche à droite puis de haut en bas.

## Ordre des tuiles (ligne par ligne)

1. Baskets
2. Crème de soin, éclaboussure
3. Latte versé
4. Casque
5. Boutique de plantes
6. Bouquet de fleuriste
7. Tour de potier
8. Sérum, éclaboussure
9. Latte vu de dessus
10. Casque sur support

## Style commun (à coller dans chaque prompt)

> Studio minimal, fond vert sauge doux et ivoire chaud (#F5F8EF), lumière du jour diffuse, photographie produit premium, faible profondeur de champ, cadrage vertical 9:16 pour chaque tuile. Aucun texte, aucun logo, aucune marque, aucun visage, aucune main.

## Prompt 1 — Poster (image fixe, 16:9)

> Une grille 5 × 2 de dix photos produit verticales, sans espace entre elles, cadrage 9:16 par tuile. Ordre de gauche à droite, de haut en bas : 1) baskets blanches en cuir sur un socle vert sauge ; 2) pot de crème avec une éclaboussure laiteuse en plein mouvement ; 3) latte versé dans un verre transparent ; 4) casque sans fil sur fond sauge pâle ; 5) petites plantes grasses sur une étagère en bois ; 6) bouquet de roses crème tournant lentement ; 7) vase en argile sur un tour de potier ; 8) flacon de sérum avec une éclaboussure de liquide clair ; 9) latte vu de dessus avec une mousse décorative ; 10) casque posé sur un support minimal. Style commun ci-dessus. Lumière douce, rendu net.

**Négatif :** texte, logo, filigrane, visage, main, fond chargé, ombres dures, couleurs saturées.

## Prompt 2 — Boucle (vidéo, 5 s, 16:9)

> Une boucle vidéo de 5 secondes, parfaitement répétable, de la même grille 5 × 2 que le poster. Chaque tuile a son propre mouvement lent et continu : 1) rotation à 360° des baskets ; 2) éclaboussure de crème au ralenti ; 3) latte qui se verse ; 4) casque qui dérive doucement ; 5) léger mouvement de caméra sur les plantes ; 6) rotation lente du bouquet ; 7) tour de potier ; 8) éclaboussure du sérum ; 9) rotation lente de la tasse vue de dessus ; 10) rotation du casque sur son support. Style commun ci-dessus. Pas de coupure, la dernière image rejoint la première.

**Négatif :** texte, logo, filigrane, visage, main, fond chargé, coupure brutale, scintillement.

## Prompts par tuile (si votre générateur ne produit qu'un clip à la fois)

Chaque clip : vertical 9:16, 5 secondes, boucle parfaite, sans son, sans texte ni logo. Ajoutez le style commun.

1. Baskets blanches en cuir sur un socle vert sauge, rotation lente à 360°, lumière douce.
2. Pot de crème avec une éclaboussure laiteuse qui jaillit, au ralenti, fond menthe.
3. Latte qui se verse dans un verre transparent, fond sauge, lumière matinale.
4. Casque sans fil qui dérive lentement sur un fond sauge pâle.
5. Petites plantes grasses sur une étagère en bois, léger travelling avant.
6. Bouquet de roses crème qui tourne lentement sur un papier sauge.
7. Vase en argile qui tourne sur un tour de potier, texture céramique.
8. Flacon de sérum avec une éclaboussure de liquide clair, au ralenti, fond menthe.
9. Latte vu de dessus avec une mousse décorative, tasse qui tourne lentement.
10. Casque posé sur un support minimal, rotation lente sur plateau.

## Assemblage en une seule vidéo (PowerShell + ffmpeg)

Placez les dix clips dans le même dossier sous les noms `t1.mp4` à `t10.mp4`, puis lancez :

```powershell
ffmpeg -i t1.mp4 -i t2.mp4 -i t3.mp4 -i t4.mp4 -i t5.mp4 -i t6.mp4 -i t7.mp4 -i t8.mp4 -i t9.mp4 -i t10.mp4 -filter_complex '[0:v]scale=384:540,setsar=1[v0];[1:v]scale=384:540,setsar=1[v1];[2:v]scale=384:540,setsar=1[v2];[3:v]scale=384:540,setsar=1[v3];[4:v]scale=384:540,setsar=1[v4];[5:v]scale=384:540,setsar=1[v5];[6:v]scale=384:540,setsar=1[v6];[7:v]scale=384:540,setsar=1[v7];[8:v]scale=384:540,setsar=1[v8];[9:v]scale=384:540,setsar=1[v9];[v0][v1][v2][v3][v4][v5][v6][v7][v8][v9]xstack=inputs=10:layout=0_0|384_0|768_0|1152_0|1536_0|0_540|384_540|768_540|1152_540|1536_540[out]' -map '[out]' -t 5 -r 30 -an -c:v libx264 -pix_fmt yuv420p -movflags +faststart reelmark-loop.mp4
```

Puis l'image fixe :

```powershell
ffmpeg -i reelmark-loop.mp4 -frames:v 1 -q:v 2 reelmark-poster.jpg
```

## Remplacer les médias dans le site

Les deux URL sont dans `lib/reelmark/media.ts` (`REELMARK_MEDIA.poster` et `REELMARK_MEDIA.loop`). Remplacez-les par vos fichiers hébergés, en gardant la même grille 5 × 2.

## Notes

- La spécification demande une boucle en 1280×720, mais la grille est en 16:9 avec des tuiles de 384×540. Générez en 1920×1080 pour garder la netteté ; 1280×720 fonctionne aussi, avec des tuiles plus petites.
- Les URL actuelles pointent vers des fichiers hébergés sur un CDN externe. Ils restent accessibles tant que ce compte les héberge.
