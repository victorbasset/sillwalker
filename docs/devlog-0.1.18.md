# Devlog itch.io : version 0.1.18 (BROUILLON)

Publié automatiquement par scripts/itch-push.sh (scripts/itch-devlog.cjs). Reprend les éditions « Quoi de neuf » parues depuis la
0.1.17 (280 et suivantes), réduites aux nouveautés majeures (NEWS_RELEASES, news.js : RELEASE_0118, after: 279).
Brouillon commencé le 2 décembre au soir (it. 3818) ; à compléter avec les éditions du 3 décembre, puis retirer « BROUILLON »
et relire titre et tags le jour même (it. 3649).

## Publication sur itch.io

- **Titre :** Sillwalker 0.1.18 – record bonuses, critical streaks and a cascading blade
- **Image de couverture :** steam/itch/cover-0.1.18.png (1920 × 1080 ; `ONLY=update-0.1.18 electron scripts/steam-capsules/make.js <dossier>`)
- **Tags :** Sillwalker, idle game, idle RPG, incremental game, pixel art, indie game, desktop game, taskbar game,
  cozy game, gamedev
- **Langues du jeu :** English, French, Spanish, Portuguese (Brazil), German, Polish, Russian, Chinese (Simplified),
  Japanese, Korean
- **Texte :** steam/itch/devlog-0.1.18.html (`scripts/devlog-html.mjs 0.1.18 steam/itch/intros-0.1.18.json`)

---

## Français

Éditions parues depuis la 0.1.17 (soir du 2 décembre, it. 3802-3815) :
- 280·0 prime de record (chaque nouveau record de zone multiple de 10 offre un coffre, qui peut être doré) ; 280·1 Gardien des étoiles un peu moins fort.
- 281·0 série de critiques (records fêtés aux paliers 3, 5, 10, 20, 50…, meilleure série dans les Statistiques) ; 281·1 🎁 de la pastille de zone
  et répliques du héros.
- 282·0 quête « enchaîner des coups critiques d'affilée » (30e sorte) ; 282·1 succès Déluge critique (91e).
- Hors édition : succès Tempête critique (92e, 50 d'affilée, it. 3907).
- 283·0 pouvoir légendaire Lame en cascade (35e) ; 283·1 compte de la série sur les nombres des coups (⚡7, ⚡8…).
- 284·0 prime de record dorée aux grands paliers (zone 50, 100…), annoncée par « 🎁✨ ».
- 285·0 son du record de série ; 285·1 prochaine prime dans la bulle du mode mini ; 285·2 primes de record comptées (bulle des coffres).
- 286·0 halo doré des longues séries ; 286·1 total d'une série qui se brise ; 286·2 astuce du 🎁✨.
- 287·0 « Cap franchi » avec 🎁✨ ; 287·1 la file sursaute à un record de série ; 287·2 coffre doré garanti dans la bulle du mode mini.
- 288·0 record de série battu entre deux paliers fêté à la fin ; 288·1 records de série inscrits au Journal.
- 289·0 ⚡N✦ au-delà du record ; 289·1 le héros commente une longue série brisée.
- 290·0 Statistiques : prochain succès et progression au survol des lignes.
- 291·0 Carte : 🎁 sur la zone de la prochaine prime de record.
- 292·0 succès à portée (90 %) annoncé une fois, bande et mode mini.
- 293·0 son du succès à portée ; 293·1 succès le plus proche dans la bulle du mode mini (astuce du 🎁 de la Carte, it. 3953, sans ligne).
- 294·0 ☆ sur les valeurs des Statistiques proches de leur prochain succès.
- 295·0 succès les plus proches en tête de la liste ; 295·1 bordure verte des quêtes presque accomplies.
- 296·0 clic sur une valeur ☆ des Statistiques : la liste des succès.
- 297·0 étincelles dorées d'un succès obtenu ; 297·1 mode mini : succès, reliques, anéantissement, quêtes, sorts fêtés.
- 298·0 le héros se réjouit d'un succès ; 298·1 œuf trouvé annoncé en mode mini.

Autres changements de la soirée, non annoncés à part : prime de record en mode mini, ligne « Meilleure zone » des Statistiques (« 57 · 🎁 60 »),
astuce du 🎁, autotest stabilisé (bulle de musique, passage du mode mini, moments du mode mini).

Titre anglais proposé à l'it. 3898 (ligne « Titre » ci-dessus) : à confirmer ce soir avec les nouveautés du jour.
Titre français (pour mémoire) : Sillwalker 0.1.18 : primes de record, séries de critiques et lame en cascade.
Couverture (it. 3853) : steam/itch/cover-0.1.18.png, tags « Record bonuses|Critical streaks|Cascading Blade|A new quest » (make.js, update-0.1.18) ;
à refaire si les nouveautés du 3 décembre changent les thèmes.
Accroches (it. 3854) : steam/itch/intros-0.1.18.json, 10 langues ; à relire si les nouveautés du 3 décembre changent le propos.

Liste de la fenêtre de version : docs/release-0118.json, 9 nouveautés traduites en 10 langues (it. 3909, 3946, 3990) ; branchement le soir de la sortie : `python3 scripts/release-wire-0118.py .` (répété en worktree, it. 3909-3910).
