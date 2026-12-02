# Devlog itch.io : version 0.1.17

Publié automatiquement par scripts/itch-push.sh (scripts/itch-devlog.cjs). Reprend les éditions « Quoi de neuf » parues depuis la
0.1.16 (259 et suivantes), réduites aux nouveautés majeures (NEWS_RELEASES, news.js : RELEASE_0117, after: 258).
BROUILLON préparé dans la nuit du 1er au 2 décembre (it. 3673) : à compléter le 2 décembre avec les éditions parues dans la journée, puis
RELIRE LE TITRE ET LES TAGS et retirer cette mention (itch-push.sh refuse de partir tant qu'elle reste, it. 3649).

## Publication sur itch.io

- **Titre :** Sillwalker 0.1.17 – overwhelming blows, golden chests and shimmering monsters
- **Image de couverture :** steam/itch/cover-0.1.17.png (1920 × 1080 ; `ONLY=update-0.1.17 electron scripts/steam-capsules/make.js <dossier>`)
- **Tags :** Sillwalker, idle game, idle RPG, incremental game, pixel art, indie game, desktop game, taskbar game,
  cozy game, gamedev
- **Langues du jeu :** English, French, Spanish, Portuguese (Brazil), German, Polish, Russian, Chinese (Simplified),
  Japanese, Korean
- **Texte :** steam/itch/devlog-0.1.17.html (`scripts/devlog-html.mjs 0.1.17 steam/itch/intros-0.1.17.json`)

---

## Français

**Titre :** Sillwalker 0.1.17 : coups démesurés, coffres dorés et monstres chatoyants

Éditions parues depuis la 0.1.16 (nuit du 1er au 2 décembre, it. 3650-3672) :
- 259·0 coup démesuré (« Pulvérisé ! » à 10 fois les PV, « Anéanti ! » à 100 fois, le monstre projeté) ; 259·1 succès Démolisseur et compteurs.
- 260·0 multiplicateur « Anéanti ! ×N » et record d'anéantissement fêté ; 260·1 quête « Pulvériser » (28e sorte) ; 260·2 quêtes plus justes
  (paliers du Bestiaire, déferlement et pulvériser proposés seulement quand faisables).
- 261·0 coffre doré (un coffre sur 15 : cinq fois l'or, trois potions, objet épique ou mieux ; compté au retour d'absence).
- 262·0 panoplie « Fortune du corsaire » (11e) ; 262·1 succès « Trésor doré ».
- 263·0 coffres dorés : le premier coffre d'une partie est doré, puis un coffre doré garanti au 25e (échéance dans les Statistiques).
- 264·0 trouvaille d'expédition (une sur 12 : quatre fois l'or et un coffre) ; 264·1 montant des coffres lisible.
- 265·0 monstres chatoyants (un sur 400 : contour doré, dix fois l'or) et leur collection dans le Bestiaire.
- 266·0 succès Œil chatoyant ; 266·1 liste des succès en colonnes (tient toujours dans le panneau).
- 267·0 monstres chatoyants aussi pendant l'absence.
- 268·0 quête « vaincre un monstre chatoyant » (29e sorte).
- 269·0 tintement du monstre chatoyant ; 269·1 succès Orfèvre (5 coffres dorés).
- 270·0 quêtes plus rapides (chatoyants et élites d'une sorte ×3 tant qu'elles attendent).
- 271·0 coffre doré garanti annoncé un coffre à l'avance.
- 272·0 événement rare « Aurore chatoyante » (24e) ; 272·1 compteurs des Statistiques.
- 273·0 collection des chatoyants : +2 % d'or par espèce ; 273·1 le héros les remarque, le familier s'en réjouit.
- 274·0 cible de quête annoncée ; 274·1 succès Prisme vivant.
- 275·0 aurore dans le ciel ; 275·1 son de la cible ; 275·2 trouvailles du Grand intendant.
- 276·0 filtre de la collection (Bestiaire) ; 276·1 « Chatoyant inédit ! ».
- 277·0 chance des chatoyants (Probabilités) ; 277·1 aurore en mode mini ; 277·2 répliques des coffres dorés.
- 278·0 pouvoir légendaire Prisme chatoyant ; 278·1 bonus des nouvelles espèces au retour d'absence.
- 279·0 familier, le Paon.

Proposition de sélection (≤ 10 lignes) : 1 coup démesuré (259·0), 2 multiplicateur et record (260·0), 3 coffre doré (261·0, avec 263·0 : premier coffre doré et garantie), 4 panoplie du
corsaire (262·0), 5 quête Pulvériser (260·1), 6 quêtes plus justes (260·2) ; succès (Démolisseur, Trésor doré) dans l'accroche. Compléter
avec les éditions du 2 décembre.

Accroches prêtes (it. 3708) : steam/itch/intros-0.1.17.json.
Liste prête (it. 3692, revue it. 3736) : docs/release-0117.json (éditions 259·0, 260·0, 261·0, 263·0, 262·0, 265·0, 272·0, 273·0, 264·0, 270·0 ; it. 3743 : 273·0 remplace la quête Pulvériser ;
10 langues ; « quêtes plus justes » et Démolisseur cèdent la place à l'Aurore chatoyante et aux quêtes plus rapides).

Couverture (make.js, entrée update-0.1.17) : tags « Overwhelming blows|Golden chests|Shimmering monsters|A corsair's set » (it. 3707).
