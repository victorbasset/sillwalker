# Ce qui attend Victor

Tenu à jour par les itérations automatiques (it. 1386). Les décisions et les gestes que seul Victor peut faire ; le
détail est dans `docs/JOURNAL.md` et `steam/checklist.md`.


## Prochaine version 0.1.20 (en préparation)

- Sortie préparée dans la nuit du 4 au 5 (it. 4277-4279) : scripts/release-wire-0120.py et docs/release-0120.json (6 nouveautés : le défi de la semaine), répétés
  dans un worktree (npm test 511) ; devlog en brouillon (titre « Sillwalker 0.1.20 – the weekly challenge »), accroches 10 langues, couverture.
- Victoire parfaite sur un boss (aucun PV perdu : +50 % de son or, « Parfait ! », bannière aux paliers ; édition 319, it. 4302) et succès Sans une égratignure
  (100 victoires parfaites, PERFECT_BOSS_100 : 99 succès, it. 4303) ; Steam, si déjà configuré : créer ce succès et son icône (steam/achievement-icons).
- Fin d'après-midi du 5 (it. 4394-4404) : contrôles d'avant-sortie tous propres (stall-check avec bénédictions, save-fuzz semaine et fin, --crawl, mem-watch
  10 min plat, texte russe de la fin de partie, session itch.io et butler prêts) ; grandes séries de 100, 250, 500… au Carnet de route ; record de série en vue
  aussi en mode mini ; astuce sur le bonus de la série de victoires ; édition 330. Perf : une mesure à 21,4 % pendant une charge de la machine, comparée aussitôt
  à l'ancien commit : 19,4 contre 19,6 %, aucun écart dû au code.
- Début d'après-midi du 5 (it. 4383-4392) : records personnels datés au survol (Statistiques) et en vert pendant 24 h après avoir été battus ; record de série
  de victoires : « Record de série en vue : encore 5 victoires ! », puis « Nouveau record de série ! » (bande et mode mini), et « (record !) » quand la série
  record s'arrête ; série en cours et son bonus d'or dans la bulle de « Meilleure série de victoires ». Éditions 328-329. Répétition de la 0.1.20 refaite sur
  ce code (it. 4390) : propre. Revues générales 4381 et 4391 propres.
- Relecture de code de la 0.1.20 (it. 4379, /code-review sur v0.1.19..HEAD) : 5 bugs corrigés avant la sortie. Défi de la semaine : la progression faite pendant
  l'absence manquait au « 📅 +N » du résumé pour 4 sortes sur 8 et un défi accompli hors ligne était fêté au retour ; l'annonce du lundi pouvait être sautée (le
  dessin caché de l'onglet Quêtes réécrivait le défi). Victoire parfaite : plus accordée si le venin ou le miroir du boss ont pris des PV ; série remise à zéro
  par une défaite contre un boss. Or des étoiles attrapées en jeu compté dans l'or gagné. Test ; autotest, fuzz, stall-check, save-fuzz propres.
- Fin de matinée, suite (it. 4374-4377) : collection des capacités de boss (+0,25 % de dégâts contre les boss par capacité vaincue, bannière, « (N / 16) » dans
  le Bestiaire) ; ÉQUILIBRE : le coffre des victoires parfaites passe de 5 à 10 d'affilée (à 5, les 20 héros s'écartaient : gardien des étoiles au-delà de +5) ;
  éditions 326-327.
- Fin de matinée du 5 (it. 4354-4365) : un coffre toutes les 5 victoires parfaites d'affilée ; Bestiaire : boss vaincus par capacité (✓ ×N) ; le Filet à étoiles
  attrape aussi pendant l'absence (≈ 1 étoile / 130 min, 10 au plus : or et vitesse, « ★ N » sur la ligne des plumes du résumé) ; éditions 324-325. Liste de la
  0.1.20 au maximum (12 nouveautés), répétée dans un worktree : npm test 517, lang-overflow 10 langues propre. Vérifications : fight-odds (élites, champions,
  boss stables ; l'élite la plus dure dépend du héros), save-fuzz fin / 6h, crawl coréen.
- Matin du 5 (it. 4337-4352) : astuce de la Carapace dorée (les clics comptent aussi) ; la Carapace en or parmi les capacités du boss (Aventure) et dans
  le Bestiaire ; meilleure série de victoires parfaites au survol de « Boss vaincus » ; devlog : couverture « 100 achievements » ; liste de la 0.1.20 : 11
  nouveautés, répétée dans un worktree (npm test, lang-overflow 10 langues à 1920 / 1366 / 1280 : propre). Défi de la semaine des filons étudié et reporté
  (0,5 à 5 filons par heure selon l'endroit : objectif impossible à régler ; idée P3 du Journal).
- 100e succès, Orpailleur (25 filons de Carapace dorée épuisés, GOLD_VEINS_25, it. 4343) ; Steam, si déjà configuré : créer ce succès et son icône.
- Petit matin du 5 (it. 4319-4334) : victoires parfaites d'affilée (« Parfait ×3 ! ») et leur nombre au survol de « Boss vaincus » ; Carapace dorée :
  « Filon épuisé ! » avec le total du combat, contour or en mode mini, réplique du héros la toute première fois ; édition 322. Vérifications : semaine
  simulée record 374, crawl, ⓘ, mémoire du Bestiaire, perf bande et mode mini avec la carapace (aucun coût), texte japonais, stall-check avec bénédictions.
- Fin de nuit du 5 (it. 4304-4317) : quête « Vaincre N boss sans perdre un PV » (32e sorte, après une ascension) ; réplique du héros à la première victoire
  parfaite ; 21e capacité de boss, la Carapace dorée (zones 5, 15, 25… : chaque coup pendant la carapace fait jaillir de l'or ; d'abord avec la moitié des
  dégâts, retirée : les boss 65 et 75 devenaient des murs) ; Bestiaire des capacités en rangée latérale sur écran de portable ; npm test refuse désormais
  une clé en double dans un objet (scripts/check-dupkeys.cjs, après une réplique écrasée sans erreur) ; devlog : titre « … the weekly challenge and flawless
  victories » (à relire), couverture « 3 achievements ». Liste de la 0.1.20 : 10 nouveautés ; 20 héros 66,4 de moyenne, écart 7,3.
- Nuit du 4 au 5 (it. 4282-4299) : 37e pouvoir légendaire, la Clé du trésorier (coffres +30 %, or +10 % ; balance 12 h : bruit), édition 318 et liste de la 0.1.20
  (7 nouveautés) ; bannière « Série de défis : N semaines ! » ; page du magasin : « un défi chaque semaine » (10 langues) ; vérifications (hero-table 20 héros dans
  ±5, semaine simulée record 361, stall-check avec bénédictions, save-fuzz, crawl, mémoire, early-pace) toutes propres.
- Défi de la semaine (it. 4214-4223, branche defi-semaine, à fusionner) : un objectif tiré chaque lundi, le même pour tous (élites, champions,
  événements rares, gobelins, monstres chatoyants ou coffres ; ≈ 2,5 jours de jeu), barre dans les Quêtes (panneau de la Guilde), coffre doré, bannière et son.
- Succès Défi relevé et Un mois de défis (1 et 4 défis de la semaine, WEEKLY_1 et WEEKLY_4 : 98 succès, it. 4232) ; Steam, si déjà saisi : les créer et
  téléverser leurs icônes (steam/achievement-icons/WEEKLY_*.png).
- Défi de la semaine, suite (it. 4226-4237) : nom du défi visible sous la barre ; « à mi-chemin ! » (bannière et Journal, une fois) ; premier défi au Carnet de route ;
  accompli pendant l'absence : coffre sans fête au retour ; calcul de la date mis en cache (la simulation avait ralenti de 17 %) ; éditions « Quoi de neuf » 314-315.
  Fin de soirée (it. 4240-4264) : bulle explicative ; progression dans la bulle du mode mini et le résumé d'absence ; tirage par réservoir (comme les
  bénédictions) et deux défis de plus (pulvériser, pépites) ; objectifs plus bas pour ce qui n'avance qu'en jeu ; annonce du nouveau défi le lundi ; compte à
  rebours du suivant ; SÉRIE de semaines d'affilée : un coffre doré de plus par semaine (3 au plus) ; éditions 316.
  Fusionné dans master le 04/12 au soir ; incident : la fusion a remplacé node_modules du serveur par un lien (réinstallé par npm ci, rien côté jeu).

## Version 0.1.19 (envoyée le 04/12 vers 18 h 50, it. 4224, devlog https://victor-basset.itch.io/sillwalker/devlog/1831706)

- Fichiers et empreintes dans Médias/dist-itch (SHA256-0.1.19.txt) ; Windows et Linux en ligne à 18 h 51, Mac encore en traitement chez itch.io.

- Événements rares (it. 4020-4029) : pouvoir légendaire Boussole des merveilles (36e), Double prodige (deux événements en même temps durent 10 s de plus),
  événement garanti après 8 min sans événement, succès Prodige sur prodige (10 Double prodiges, EVENT_COMBOS_10 : 93 succès ; Steam, si déjà saisi : le créer
  et téléverser son icône).
- Succès Dresseur accompli (10 familiers au niveau maximum, PETS_MAX_10 : 94 succès, it. 4118) ; Steam, si déjà saisi : le créer et téléverser son icône
  (steam/achievement-icons/PETS_MAX_10.png et _gray).
- Succès Reliques parfaites (les quatre reliques au niveau 5, RELICS_MAX_ALL : 95 succès, it. 4142) ; Steam, si déjà saisi : le créer et téléverser son icône.
- Succès Ménagerie parfaite (tous les familiers au niveau maximum, PETS_MAX_ALL : 96 succès, it. 4145) ; Steam, si déjà saisi : le créer et téléverser son icône.
- 16e sorte d’élite, le Héraut (it. 4033) : aucun danger de plus ; vaincu, il déclenche un événement rare, annoncé à son arrivée (it. 4044-4047). Page du magasin : 16 sortes d’élites.
- Échéance de l’événement garanti (« 🌠 ≤ N min ») dans les bulles du mode mini et des Statistiques (it. 4037).
- 12e panoplie, la Fanfare des merveilles (it. 4063) : événements rares +30 % / +90 %, or puis expérience.
- 31e sorte de quête, « Vivre N Double prodiges » (it. 4072), après un premier Double prodige ; page du magasin : 31 sortes de quêtes.
- 25e événement rare, le Cortège des hérauts (it. 4079, réglé aux it. 4081 et 4085) : le prochain monstre est un Héraut, puis un sur huit, pendant 30 s ;
  page du magasin : 25 événements rares. « Un sur cinq » donnait +2 zones au Gardien des étoiles ; « un sur huit » seul ne donnait souvent aucun Héraut.
- Matin du 4/12 (it. 4092-4130), d'autres sortes de nouveautés que les événements :
  Carnet de route : paliers de victoires (1 000, 10 000…) et le prochain en bas ; familier, relique et sort au MAXIMUM fêtés (bannière, mode mini, son) ;
  familiers au maximum comptés (« ★ N / 30 », le plus proche en bulle) et dans le résumé d'absence ; CHACUN DONNE +1 % D'EXPÉRIENCE POUR TOUJOURS (it. 4128,
  seul changement d'équilibre du jour : +0,8 zone en 12 h, bruit) ; fanions dans le ciel pendant le Cortège. Éditions « Quoi de neuf » 305 à 308.
  Équilibre avant la sortie (it. 4127) : 20 héros, moyenne 66,3 ; samouraï 70,6 sur 7 graines (+4,3, dans la tolérance).
  Fin de matinée (it. 4133-4143) : « ★ max » doré sur les cartes de familiers, victoires restantes jusqu'au maximum (bulle de la barre d'expérience),
  premier familier au maximum au Carnet de route, annonce du bonus au Journal ; succès Reliques parfaites ; éditions 309 ; devlog : couverture
  (« Maxed-out pets »), titre proposé « … a compass of wonders, the Herald and maxed-out pets », accroches à jour (quatre nouveaux succès).
  Début d'après-midi (it. 4145-4162) : succès Ménagerie parfaite (96 succès) ; le héros salue familier, relique et sort au maximum ; éditions 310-311 ;
  contrôles avant la sortie (fuzz 1200 parties, stall-check 120, save-fuzz, quest-pace, first-minutes, mémoire et CPU de l'onglet Familiers : ≈ +0,3 point panneau ouvert).
  Fin d'après-midi (it. 4166-4179) : construction à blanc des trois versions réussie ; nouvelles premières au Carnet de route (premier champion vaincu,
  premier coffre doré, premier Double prodige) ; éditions 312-313 ; répétition complète de la sortie réussie (it. 4170).
  Gel à 16 h 30 (it. 4184-4205) : vérifications seulement (mémoire, textes des 10 langues, crawl, sondes, lang-overflow, autotest 353/353) ;
  itch-devlog.cjs --check contrôle la session web d'itch.io (valable le 4/12), itch-push.sh le fait avant de construire ; deux défauts du devlog
  qui auraient bloqué la sortie corrigés (remarque collée au titre, « BROUILLON » cité dans la consigne) ; répétition complète réussie à 16 h 47.
- Sortie préparée : liste de version (10 nouveautés, dont les maximums fêtés : familier, relique, sort ; it. 4112), script de branchement, couverture, titre et accroches ; répétée dans un worktree sur l'état actuel
  (npm test 501, autotest 353/353, lang-overflow propre). Équilibre vérifié (20 héros ; Gardien et berserker ≈ 69 sur 7 graines).

- Équilibre vérifié (it. 4009, 12 h, 7 graines) : les 20 héros dans ±5 zones de la moyenne (samouraï +3,6, Gardien des étoiles +3,4, mage −3,3) ; pas de réglage.

## Version 0.1.18 (envoyée le 03/12 vers 19 h 05, it. 4018, devlog https://victor-basset.itch.io/sillwalker/devlog/1828791)

- Fichiers dans Médias/dist-itch (Sillwalker-0.1.18-win.zip, -linux.AppImage, -mac-arm64.zip, SHA256-0.1.18.txt) ; canaux windows, linux, mac.
- Contrôles : npm test 492, autotest 353/353, lang-overflow propre (10 langues), essai de l'AppImage construite (2 monstres vaincus en 30 s).

- Équilibre : Gardien des étoiles ramené dans la moyenne (attaque ×1,1 → ×1,0 : 70,4 → 66,1 zones en 12 h sur 7 graines) ; berserker
  (67,9) et chaman (63,7) vérifiés sur 7 graines, dans l'écart toléré.
- Prime de record : chaque record de zone multiple de 10 offre un coffre au trésor (it. 3802).
  Annoncée par la pastille de zone (« 🎁 zone 60 » quand elle approche), le mode mini et le héros (it. 3805-3813).
- Série de critiques : les critiques d'affilée sont comptés ; records fêtés aux paliers 3, 5, 10, 20, 50… (au plus une annonce par 15 s),
  meilleure série dans les Statistiques (it. 3814-3817).
- 35e pouvoir légendaire, la Lame en cascade : +3 % de dégâts par critique d'affilée (10 au plus), +5 % de critiques (it. 3832).
- Brouillon du devlog : docs/devlog-0.1.18.md (it. 3818).
- Prime de record des grands paliers (zone 50, 100, 150…) : toujours un coffre doré (it. 3839).
- Quête « enchaîner des coups critiques d'affilée » (30e sorte, it. 3823) et succès Déluge critique (CRIT_CHAIN_20, it. 3819).
- Nuit du 2 au 3 décembre : halo doré derrière le héros pendant une série de 10 critiques ou plus (it. 3872), astuce du « ⚡7 » (it. 3858), prochaine
  prime de record dans la bulle du mode mini (it. 3859), primes comptées (bulle de la ligne des coffres, it. 3862), trois répliques au repos (it. 3857).
- Matinée du 3 décembre : un record de série battu entre deux paliers est fêté quand la série se brise (it. 3912) et inscrit au Journal (it. 3915) ;
  au-delà du record, le compte prend une étincelle « ⚡38✦ » (it. 3920) ; le héros commente une longue série brisée (it. 3922) ; 92e succès,
  Tempête critique (50 d'affilée, CRIT_CHAIN_50, it. 3907). Sortie répétée dans un worktree (it. 3909-3910) : la liste de version, trop courte
  pour le test (5 au lieu de 6 au moins), est passée à 7 nouveautés ; branchement par scripts/release-wire-0118.py.
- Fin de matinée du 3 décembre, « objectifs en vue » : au survol de 21 lignes des Statistiques, le prochain succès et la progression (it. 3932-3940) ;
  sur la Carte, « 🎁 60 » marque la zone de la prochaine prime de record (it. 3936-3937) ; un succès chiffré à 90 % est annoncé une fois, sur la bande
  ou en mode mini (« ☆ Succès à portée », it. 3942-3947). Liste de version : 8 nouveautés (it. 3946). Performance de la partie d'une semaine
  inchangée (it. 3948).
- Midi du 3 décembre : petit son du succès à portée (it. 3952), astuce du 🎁 de la Carte (it. 3953), succès le plus proche dans la bulle du mode mini
  (it. 3955), ☆ sur les valeurs des Statistiques proches de leur prochain succès (it. 3959-3960), succès les plus proches en tête de leur liste
  (it. 3963), bordure verte des quêtes presque accomplies (it. 3965). Construction à blanc réussie à 11 h (it. 3958).
- Après-midi du 3 décembre : clic sur une valeur ☆ des Statistiques → liste des succès (it. 3982) ; étincelles dorées d'un succès obtenu (it. 3985) ;
  le mode mini fête enfin les succès obtenus (avant : aucun signe à l'écran), reliques, records d'anéantissement, quêtes accomplies et nouveaux sorts
  (it. 3986-3988) ; son des pièces : plus de partiel au-delà de 18 kHz (it. 3974). Liste de version : 9 nouveautés (it. 3990).
- Fin d'après-midi : œuf trouvé annoncé en mode mini (it. 3993), le héros se réjouit d'un succès obtenu (it. 3995) ; passe de robustesse complète
  avant la sortie (it. 3997 : fuzz, stall-check, save-fuzz dev et semaine, tous propres). Gel des nouveautés à 16 h 30 : petites corrections seulement.
- Sortie préparée d'avance : couverture (steam/itch/cover-0.1.18.png), accroches (intros-0.1.18.json), liste de la fenêtre de version traduite
  (docs/release-0118.json), brouillon du devlog ; construction à blanc réussie à 1 h 38 (it. 3865).
- **À écouter** (rendu sans erreur par l'autotest) : le petit son du « succès à portée », deux notes douces qui montent (it. 3952) ; le son du record de série de critiques, trois coups secs qui montent puis un éclat aigu (it. 3842).
- Steam (si déjà saisi) : page du magasin à 30 sortes de quêtes (it. 3823) et un point de plus dans « Une vraie progression » (primes de record, coffres dorés,
  séries de critiques ; 10 langues, it. 3897).
- Équilibre : 20 héros sur 7 graines (it. 3889) tous dans ±5 zones de la moyenne (65,8) ; Gardien des étoiles et samouraï +3,6, prêtresse −2,6. Pas de réglage.
- Reste à voir : débordement intermittent des Panoplies (fr 1920, vu une fois, non reproduit).

## Version 0.1.17 (envoyée le 02/12 vers 17 h 17, it. 3793, devlog https://victor-basset.itch.io/sillwalker/devlog/1825836)

- Fichiers dans Médias/dist-itch (SHA256-0.1.17.txt) ; les trois canaux itch.io en 0.1.17 (traités, vérifié à 17 h 20 par butler status).

- Combat : coup démesuré (« Pulvérisé ! » à 10 fois les PV max, « Anéanti ! » à 100 fois : le monstre est projeté, avec son choc) ;
  86e succès, Démolisseur (1 000 monstres pulvérisés) ; record du plus gros coup fêté ; 28e sorte de quête (pulvériser N monstres).
- Butin : coffre doré (un coffre au trésor sur 15 : cinq fois l'or, trois potions, objet épique ou mieux), le tout premier coffre doré, puis garanti
  au plus tard au 25e, annoncé un coffre à l'avance (« Le prochain coffre sera doré ! ») ; succès Trésor doré et Orfèvre (5 coffres dorés) ;
  11e panoplie, la Fortune du corsaire.
- Familiers : trouvaille d'expédition (une sur 12 : quatre fois l'or et un coffre au trésor), signalée aussi par le Grand intendant.
- Monstres chatoyants (un sur 400 : contour doré, dix fois l'or) et leur collection dans le Bestiaire (filtre d'un clic) ; chaque nouvelle espèce
  donne +2 % d'or pour toujours ; « Chatoyant inédit ! » quand l'espèce manque ; succès Œil chatoyant (10) et Prisme vivant (25) ; 24e événement
  rare, l'Aurore chatoyante (un monstre sur dix chatoyant pendant 30 s, aurore dans le ciel) ; 29e sorte de quête (vaincre un monstre chatoyant) ;
  34e pouvoir légendaire, le Prisme chatoyant, et 30e familier, le Paon (chatoyants plus fréquents).
- Quêtes : plus justes (paliers du Bestiaire, déferlement et pulvériser proposés seulement quand faisables) et plus rapides (chatoyants et élites
  d'une sorte ×3 tant que leur quête attend ; « 🎯 Cible de quête ! » à l'arrivée de l'élite recherchée).
- **À écouter** (impossible sur le serveur ; rendus sans erreur par l'autotest) : le tintement d'un monstre chatoyant qui entre au combat, celui de
  l'annonce du coffre doré, les deux notes de la cible de quête, l'arpège de l'Aurore chatoyante.
- Équilibre (après la sortie) : écart des héros à 11 zones en 12 h (chaman 61 → berserker 72) ; Gardien des étoiles +5,7 sur 7 graines. À régler
  demain, sur 7 graines.
- Steam (si déjà saisi) : page du magasin à 24 événements rares, 29 sortes de quêtes et les monstres chatoyants à collectionner.
- Steam (si déjà saisi) : créer les succès SMASH_1000, GOLDEN_CHEST, GOLDEN_CHESTS_5, SHIMMER_10, SHIMMER_25, CRIT_CHAIN_20 et CRIT_CHAIN_50 (92 succès) et téléverser leurs icônes.

## Version 0.1.16 (envoyée le 01/12 vers 17 h 48, it. 3648, devlog https://victor-basset.itch.io/sillwalker/devlog/1823057)

- Fichiers dans Médias/dist-itch (SHA256-0.1.16.txt) ; les trois canaux itch.io en 0.1.16.

- Récompenses : Déferlement (zones franchies d'affilée en moins de 40 s, après une ascension surtout : paliers 5, 10, 25, 50… fêtés, avec de l'or) ;
  81e succès, Raz-de-marée (25 zones d'affilée) ; course précédente rattrapée (après une ascension, bannière avec le temps mis contre celui d'avant) ;
  31e pouvoir légendaire, le Sablier du torrent (déferlements plus faciles à prolonger) ; paliers du Bestiaire fêtés (× 10, × 100…) ;
  82e succès, Érudit (100 paliers du Bestiaire) ; 25e sorte de quête (franchir des paliers du Bestiaire) ; or total fêté à chaque
  puissance de 10 (1 M, 1 Md, 1 T…) ; 14e sorte d'élite, le Prodigue (sans danger, objet épique garanti) ; 32e pouvoir, la Corne
  du Prodigue ; 29e familier, le Lévrier (déferlements plus longs) ; record de déferlement fêté ; ascension : Lueur stellaire gagnée
  chiffrée (survol et bannière) ; 23e événement rare, la Battue (chaque victoire compte triple au Bestiaire) ; forge à +10 fêtée et 84e succès,
  Maître de l'enclume ; 33e pouvoir légendaire, le Marteau du maître (objets trouvés parfois déjà forgés) ; 23e bénédiction du jour, le
  Jour du torrent (premier le 07/12) ; 27e quête (forger jusqu'à +10) ; 15e élite, le Fugitif (s'enfuit au bout de 15 s).
- Steam (si déjà saisi) : page du magasin à 15 sortes d'élites (avec le Fugitif).
- Steam (si déjà saisi) : page du magasin à 27 sortes de quêtes (avec la quête du déferlement et celle de la forge à +10).
- Steam (si déjà saisi) : page du magasin à 23 événements rares (avec la Battue).
- Steam (si déjà saisi) : créer les succès SURGE_25, BESTIARY_TIERS_100, LAVISH_25, FORGE_MAX_10 et FUGITIVE_25 (85 succès) et téléverser leurs icônes.

## Version 0.1.15 (envoyée le 30/11 vers 18 h 15, it. 3494, devlog https://victor-basset.itch.io/sillwalker/devlog/1820152)

- Récompenses (ta demande du 28/11) : objets parfaits (1 objet sur 50, statistiques au maximum, ✦, bannière) et leur collection dans le Bestiaire
  (+0,5 % de PV par type, pour toujours) ; grosses pépites (1 sur 10, 5 fois l'or) ; victoires rondes (100e, 1 000e, 10 000e… : bannière et coffre),
  la prochaine visible dans les Statistiques ; le héros encourage face à un boss affaibli.
- Contenu : 28e déblocage, le Tamis d'orpailleur (zone 92 : ramasse les pépites oubliées) ; 24e sorte de quête (trouver un objet parfait) ; 80e succès,
  Perfectionniste (10 objets parfaits).
- Steam (si déjà saisi) : page du magasin à 28 automatismes et 24 sortes de quêtes ; créer le succès PERFECT_10 (80 succès) et téléverser son icône.

## Version 0.1.14 (envoyée le 29/11 vers 19 h, it. 3454, devlog https://victor-basset.itch.io/sillwalker/devlog/1817487)

- Récompenses (ta demande du 28/11) : pépites d'or à cliquer sur la bande (touche F, aussi en mode mini) ; coffre aux paliers de séries dès 50
  victoires ; compteurs qui défilent dans le résumé d'absence ; « ▲ +N % » quand un objet rend plus fort ; niveaux ronds fêtés (25, 100…) ;
  jauge d'expérience dorée à 90 % ; son des pièces qui monte pendant une série.
- Ta demande du 29/11 : l'onglet Familiers sur deux rangées qui défilent ensemble (cartes compactes, détails en bulle).
- Contenu : 23e sorte de quête (ramasser des pépites d'or) ; succès Inarrêtable (100 victoires d'affilée) et Chercheur d'or (25 pépites).
- Fichiers dans Médias/dist-itch (SHA256-0.1.14.txt) ; les trois canaux itch.io en 0.1.14.
- Steam (si déjà saisi) : page du magasin à 23 sortes de quêtes ; créer les succès STREAK_100 et NUGGETS_25 (79 succès ; puis PERFECT_10, 80e, dans la 0.1.15) et téléverser leurs icônes.

## Version 0.1.13 (envoyée le 28/11 vers 19 h 30, it. 3418, devlog https://victor-basset.itch.io/sillwalker/devlog/1814920)

- Récompenses (ta demande du 28/11, la dopamine d'abord) : Jackpot (une victoire sur 250 rapporte 20 fois son or), séries de victoires
  fêtées (+1 % d'or par tranche de 10, jusqu'à +30 %), record de coup célébré ; aussi en mode mini.
- Contenu : 27e déblocage, le Contremaître (l'Atelier tout seul) ; 20e capacité de boss, Ignifugé (les capacités tournent autrement) ;
  22e bénédiction, le Jour du marché (première le 10/12) ; 22e sorte de quête (dépenser de l'or) ; succès Grand dépensier et Main en or.
- Steam (si déjà saisi) : page du magasin à 27 automatismes, 20 capacités de boss, 22 sortes de quêtes ; créer les succès SPEND_1B et
  JACKPOT_10 (77 succès) et téléverser leurs icônes.
- Fichiers dans Médias/dist-itch (SHA256-0.1.13.txt) ; les trois canaux itch.io en 0.1.13.

## Version 0.1.12 (envoyée le 27/11 vers 19 h 30, it. 3374, devlog https://victor-basset.itch.io/sillwalker/devlog/1812000)

- Contenu : 13e élite, le Maléfique (ses coups peuvent maudire le héros) ; 27e et 28e familiers, la Mante (vitesse d'attaque) et la Pieuvre
  (frappe double) ; 22e événement rare, la Forge céleste (objets trouvés déjà forgés +2) ; 21e sorte de quête (expérience du familier) ;
  21e bénédiction, le Jour des voyages (expéditions deux fois plus courtes, première le 02/12).
- Confort : liste des 75 succès sur 7 colonnes à 1280 px ; durée des expéditions en bulle sur les boutons du Grand intendant.
- Steam (si déjà saisi) : page du magasin à 22 événements, 13 sortes d'élites ; créer le succès HEXER_25 et téléverser ses deux icônes.
- Fichiers dans Médias/dist-itch (SHA256-0.1.12.txt) ; les trois canaux itch.io en 0.1.12.

## Version 0.1.11 (envoyée le 26/11 vers 19 h 30, it. 3332, devlog https://victor-basset.itch.io/sillwalker/devlog/1809159)

- Contenu : 25e et 26e familiers, la Guêpe (premier coup renforcé) et le Pivert (coups d'affilée) ; 21e événement rare, la Fête des
  familiers (expérience du familier ×10 pendant 30 s) ; 20e bénédiction, le Jour de la forge (forge à moitié prix, première le 29/11).
- Collection : le Bestiaire compte chaque événement rare vécu (et leur total) et les jours passés sous chaque bénédiction ; 74e succès,
  « Témoin des prodiges » (100 événements rares).
- Steam (si déjà saisi) : créer le succès EVENTS_100 et téléverser ses deux icônes.
- Fichiers dans Médias/dist-itch (SHA256-0.1.11.txt) ; les trois canaux itch.io en 0.1.11.

## Version 0.1.10 (envoyée le 25/11 vers 19 h, it. 3289, devlog https://victor-basset.itch.io/sillwalker/devlog/1806596)

- Contenu : 24e familier, la Pie-grièche (dégâts contre les cibles sous 30 % de vie) ; 19e bénédiction, le Jour du zèle (quêtes ×2,
  premier le 19/12) ; 20e événement rare, le Défi des champions (les élites deviennent des champions pendant 30 s).
- Confort : bulles du mode mini pour les élites, boss, champions et Poupouce ; le résumé d'absence annonce la bénédiction du nouveau jour.
- Équilibre : le Mage, le plus faible, a 0,95 de PV au lieu de 0,85 (62,6 → 64,0 sur 7 graines).
- Traductions : noms qui se confondaient corrigés (de, pl, ko, zh) ; nouvel outil scripts/i18n-collisions.mjs dans npm test.
- Steam (si déjà saisi) : page du magasin à 20 événements, 20 quêtes, 12 élites ; succès RELENTLESS_25 et icônes de Poupouce refaites.

## Version 0.1.9 (envoyée le 24/11 vers 19 h, it. 3245, devlog publié) : contenu ci-dessous

- Fichiers dans Médias/dist-itch (SHA256-0.1.9.txt) ; étiquette v0.1.9 ; devlog : https://victor-basset.itch.io/sillwalker/devlog/1804086
- Ajouts après ce bilan : bulles du mode mini (élite, boss), icône chat du Jour de Poupouce, 73e succès (25 Acharnés).

### Contenu (it. 3185-3243)

- Contenu : 18e bénédiction du jour, le Jour des étoiles (+50 % d'éclats à l'ascension, ✨ à côté du gain ; premier le 17/12) ;
  12e sorte d'élite, l'Acharné (ses coups montent avec la vie perdue, jusqu'à +60 %, affiché sur son étiquette ; 15 % de vie en moins) ;
  familiers 22 et 23 : la Belette (esquive, riposte) et le Colibri (coups au clic) ; 20e sorte de quête, attraper des étoiles filantes.
- Corrections : Bestiaire qui défilait sur portable en fr, es, pt, pl, ru (noms sur deux lignes ; aucune mesure ne le voyait, l'outil
  est corrigé) ; étiquette d'élite et nom de sort qui passaient sur la rangée du haut de la bande ; secondes d'un événement visibles en
  mode mini ; mots des grandes annonces mieux espacés.
- Équilibre vérifié : 20 héros sur 12 h (moyenne 64,8, inchangée), première heure sur 10 graines (inchangée), élites 16-43 % de défaites.
- Outils : sortie entièrement automatique (devlog compris), gardien qui relance la boucle (scripts/veille-relais.sh), texte du devlog
  en 10 langues généré (scripts/devlog-html.mjs). Si tu as saisi la page Steam : 12 sortes d'élites et 20 sortes de quêtes (steam/checklist.md).

## Version 0.1.8 (envoyée sur itch.io le 23/11, it. 3193) : devlog publié automatiquement (it. 3194)

- Sorties désormais tout automatiques : butler, dépôt dans Médias et devlog (scripts/itch-devlog.cjs, avec ta session web itch.io
  rangée dans ~/.config/itch/web_session). Si elle expire (déconnexion), je te redemanderai le cookie « itchio ».

- Envoyée par butler sur les trois canaux (windows #2478740, linux #2478741, mac #2478742, version 0.1.8) ; fichiers et empreintes
  dans Médias/dist-itch (SHA256-0.1.8.txt) ; étiquette git v0.1.8. Essayée construite (Linux, dossier personnel temporaire).
- Devlog prêt : `docs/devlog-0.1.8.md` (titre, tags, langues) ; texte en 10 langues `steam/itch/devlog-0.1.8.html` ; couverture
  Médias/dist-itch/promo/cover-0.1.8.png.
- Au premier lancement, un joueur de la 0.1.7 voit la fenêtre « Nouveautés de la version 0.1.8 » (dix nouveautés).

## Du 21 au 23/11 (it. 3161-3183) : bande sur portable, 19e événement, et la prochaine version

- Bande à 1280 px (it. 3164-3170) : étiquettes d'élite (surtout les monstres volants), nombres près du boss, éclairs des sorts
  (nécromancien, chaman, cryomancien) et bulle de parole du héros ne passent plus sur la rangée du haut. Annoncé dans l'édition 176.
- Nouveau : 19e événement rare, la « Faveur royale » (it. 3180) : 30 s pendant lesquelles chaque objet trouvé au combat est au moins
  rare. Aussi fréquent que la Lune de sang ; page Steam et dossier de presse disent 19 événements. Annoncé dans l'édition 176.
- Contrôles sans défaut : parties de 6 h passées par tous les outils (sauvegardes abîmées, parties figées, 489 clics en allemand,
  texte russe), mémoire et JavaScript de la bande mesurés (≈ 1,3 % d'un cœur : le coût est dans le rendu), robustesse après la
  Faveur royale (2 400 parties, 0 bloquée). Revues it. 3171 et 3181 : perf stable (bande ≈ 19,8 %), records 12 h dans la norme.
- 0.1.8 (envoyée, voir plus haut) : 24 éditions de « Quoi de neuf » depuis la 0.1.7 (153-176 : champions battables, absence plus riche, sac plein protégé,
  achats d'un clic, grands nombres en lettres, écrans de portable, Faveur royale). Quand tu veux la sortir, dis-le : je prépare les
  notes de version (news.js, after: 152), la version de package.json, les constructions et l'envoi par butler (`--dry-run` d'abord).

## Matin du 21/11 (it. 3060-3088) : textes coupés, relecture d'une partie avancée

- Carte, au-delà de la zone 200 : « Le ciel rallumé » et « Au-delà du Rebord : zone N » sortaient du cadre à gauche, coupés dans toutes
  les langues (it. 3069). Corrigé.
- Carte du héros (Aventure) : avec six sorts appris (héros et compagnon), « Compagnon : Rôdeur » était coupé net en « Compag » (it. 3083).
  Maintenant le nom seul si la phrase ne tient pas, avec « … » au besoin ; phrase entière dans l'infobulle. Voir la décision 10.
- « Zone suivante » grisée dit maintenant pourquoi ; le choix du bonus d'un palier de maîtrise se fait aussi au clavier (it. 3102).
  Annoncé avec les deux corrections ci-dessus dans l'édition 173 de « Quoi de neuf ».
- Avant la première ascension (19 constellations au rang 0), l'onglet Ascension défilait sur un écran de portable, dans toutes les langues
  (it. 3114) : sous 1920 px, l'effet du rang suivant passe dans la bulle de chaque constellation. Talents en russe (nom d'ultime sur deux
  lignes, it. 3115), nom de l'héroïne et pastilles des totaux coupés net (it. 3118), « Zone précédente » et « Réinitialiser » grisés
  sans explication (it. 3113, 3115) : corrigés. Annoncé dans l'édition 174. Ces cas venaient de parties NEUVES ou d'une heure, qu'aucune
  sauvegarde de test ne couvrait : les mesures automatiques les couvrent maintenant (partie neuve, partie d'une heure, première ascension).
- Ensuite (it. 3122-3136) : Statistiques > Succès défilait de 18 px en polonais à 1600 px (liste resserrée) ; Héros > Sorts de la
  danseuse de lames défilait de 8 px en russe avant le Grimoire des sorts (titre sur une ligne). Balayage des parties d'une heure des
  20 héros dans les 10 langues : plus rien. Partie d'une heure ajoutée aux autres outils (sauvegardes abîmées, parties figées).
- Puis (it. 3138-3159) : balayage des parties de 1 h, 6 h, 12 h et 24 h des 20 héros dans les 10 langues (et 1366, 1600, 1920 × 130 %) :
  quatre défilements trouvés et corrigés (Aventure en russe quand le héros est bloqué devant un boss majeur, Sorts et Quêtes en espagnol,
  Sorts en russe, Succès en polonais à 130 %). Annoncés dans l'édition 175. Parties de 1 h et 6 h ajoutées aux mesures automatiques.
- Nouvel outil scripts/stage/clip-probe.js : textes coupés par leur cadre dans tous les onglets (it. 3070, 3084) ; 0 partout.
- Contrôles sans défaut : tous les onglets de la partie d'une semaine relus dans 9 langues ; aucune partie bloquée ni figée ; sauvegardes
  abîmées tolérées ; 926 clics sans erreur ; aucun débordement dans les 10 langues ; rythme du début de partie inchangé.

## Nuit du 21/11 (it. 3016-3059) : la bande sur un écran de portable

- À 1280 px, le héros combat sous la pastille de gauche (zone, record) : les icônes de sorts, des nombres décalés de côté, les bannières
  de succès et la bulle de parole passaient dessus. Corrigé (it. 3035, 3037, 3039, 3042) ; la bulle ne s'affiche plus une image en haut à
  gauche avant sa place, ni coupée par le haut au-dessus d'un héros grand. Outil de contrôle : scripts/stage/hud-probe.js (0 élément
  fautif sur partie neuve, dev-data et partie d'une semaine, avec guerrier, arbalétrier, nécromancien).
- Nombres flottants en fin de partie (it. 3052, 3056) : sans place libre, ils retombaient sur la bulle de parole ou le nom du boss
  (rafales de 8 à 11 en 15 s) et s'empilaient ; maintenant ils évitent bulle et nom, et se chevauchent moins qu'avant (5-18 paires très
  chevauchées en 15 s contre 20-53). Outil : scripts/stage/float-probe.js. Annoncé dans l'édition 172 de « Quoi de neuf ».
- Partie de DEUX semaines simulée (zone 401) : rien de cassé (débordements, texte, absence, parcours).
- Décision 8 : cas concret ajouté (vendre 48 objets de niveau 350 rapporte 123 k d'or pour 2e39 en poche ; le prix suit le niveau en ligne
  droite, l'or des zones est exponentiel).

## Soirée du 20/11 (it. 2961-3015) : une partie d'une semaine passée au crible

- **Plantage corrigé** (it. 2978, introduit le matin même à l'it. 2944, jamais publié) : le retour d'absence d'un héros avancé (bonus de
  coffres) plantait. Et désormais, une erreur dans ce calcul ne peut plus bloquer le démarrage du jeu (it. 2979).
- Très grands nombres : l'or d'une semaine de jeu (≈ 1e39) ne s'affiche plus « 1.97e39 » mais « 1.97Dd » (suffixes jusqu'à 1e63, it. 2972) ;
  les bulles « valeur exacte » des tuiles du héros ne montrent plus 20 à 40 chiffres faux (it. 2974).
- Débordements d'une partie avancée : PV et attaque en milliards coupés en russe, allemand, polonais (it. 2975) ; Ascension en espagnol
  quand toutes les constellations sont au maximum (it. 2976). Une partie d'une semaine fait maintenant partie des mesures automatiques.
- Filets de sécurité : une erreur au démarrage (absence, succès, bénédiction du jour) n'empêche plus le jeu de s'ouvrir (it. 2979, 2997) ;
  à la fermeture, une erreur des succès n'empêche plus l'enregistrement final (it. 2998 : sinon jusqu'à 15 s de partie perdues).
  Aussi : un onglet ou le dessin de la bande en erreur n'arrête plus le reste ni ne se répète 30 fois par seconde (it. 3002, 3010) ;
  le journal errors.log n'écrit plus 30 fois par seconde la même erreur (it. 3003) ; une page qui plante en boucle n'est plus rechargée
  sans fin (3 fois par minute au plus, it. 3012). Rien de visible en jeu normal ; l'autotest dure 157 s au lieu de 166 (it. 3007).
- **À vérifier chez toi (Windows), seulement si l'occasion se présente** : si le jeu cesse de se recharger après des plantages en série,
  l'infobulle de l'icône de notification dit « Sillwalker s'est arrêté : quitte-le puis relance-le » (it. 3014 ; impossible à voir
  sur le serveur, les essais tournent sans icône).
- Édition 171 de « Quoi de neuf » (grands nombres lisibles). Mesures automatiques étendues à la partie d'une semaine : débordements,
  parties figées, sauvegardes abîmées, performance (PERF_SAVE) ; mémoire stable.

## Tes décisions en attente, en une ligne chacune (it. 2962) — ma recommandation entre crochets

1. Sac plein : un légendaire (et l'épique d'un champion) prend-il la place de l'objet inutile le moins cher ? (it. 2744, 2950) [oui, sans
   toucher aux objets précieux ; sinon garder « tant pis », ta demande n° 14]
   Cas concret (it. 2983, partie d'une semaine simulée) : sac plein 48/48, retour après 8 h : 36 objets laissés au sol, dont le légendaire
   de Poupouce (« Légendaire · non gardé ») et les épiques des 4 champions ; 0 objet gardé.
2. Absence : 27-53 % de l'or d'une heure de jeu, la note dit « un peu moins » (it. 2886-2888) [garder l'écart, écrire « moins »]
3. Chasses lentes après la Carte du voyageur (69 min contre 11 pour « vaincre N monstres », it. 2869) [cible qui suit la zone, avancée gardée]
   Mesure du 01/12 (it. 3660, après une ascension, sans retour en arrière par la Carte) : 4 chasses sur 6 et 5 sur 9 non finies, en attente
   depuis 3 à 4 h. Les autres quêtes qui restaient bloquées ainsi (paliers du Bestiaire, déferlement) sont corrigées.
4. « 15 % » espacé en portugais et polonais, alors que l'usage local colle « 15% » (it. 2859) [usage local : coller en pt et pl]
5. Suffixes russes « k, M, T » latins, sauf « млрд » (revue it. 2771) [garder : plus court]
6. Creuset et vente automatique consomment les objets FORGÉS devenus inutiles (it. 19/11) [garder : sinon le sac se bouche]
7. Points du grand graphe en surplus : où les placer (it. 2352) ; boutons des cartes de héros à 1280 px (it. 2236) [à voir en jouant]
8. Étoiles filantes pendant l'absence avec le Filet à étoiles (it. 3226) : aujourd'hui aucune n'est attrapée hors ligne. Les compter donnerait
   or, quête et +2 % de vitesse permanente par étoile (≈ 11 en 12 h d'absence) [oui, mais plafonnées : l'absence rapporterait plus]
8. Écart entre sortes d'élites (18 à 50 % de défaites) et or inutile en fin de course (Idées, it. 2877, 2896) [pas urgent]
   Cas concret (it. 3033, partie d'une semaine) : vendre les 48 objets inutiles du sac (niveau 345-353) rapporte 123 k d'or en tout, pour
   2,26 Dd (≈ 2e39) d'or en poche : en fin de partie la vente ne compte plus. Cause (vérifiée it. 3034) : le prix suit le niveau de l'objet
   en ligne droite (rules.js sellValue : 5 × niveau × rareté² × améliorations), l'or des zones croît de façon exponentielle. Piste : prix
   de vente qui suit l'or de la zone.
   Même cause pour le Marchand (it. 3798) : son prix = 6 × valeur de revente (game.js), donc lui aussi en ligne droite ; dev-data (zone 57)
   a 447 Md d'or pour des objets à 13-90 M : acheter n'est plus un choix. Un prix qui suit l'or rendrait le Marchand intéressant, mais le
   Marchand attitré (achat automatique) dépenserait alors bien plus (une dépense automatique a déjà plafonné la progression, it. 486) :
   à décider avec toi, mesures balance.mjs et semaine à l'appui. [prix qui suit l'or, Marchand attitré plafonné à une part de l'or]
9. Partie avancée plus gourmande : après une semaine, la bande prend ≈ 26 % d'un cœur (contre ≈ 20 % en début de partie ; chez toi, le
   Gestionnaire des tâches donnait 19,8 % à l'it. 763). Aucune source dominante (it. 2984-2985) : nombres flottants 1-2 points, effets
   de combat ≈ 3, compagnon/serviteur/drone ≈ 3. Alléger (moins de nombres quand plusieurs sources frappent, effets du compagnon plus
   sobres) ? [oui pour regrouper les nombres flottants ; le reste fait le spectacle de la fin de partie. « Économie d'énergie » existe déjà]
10. Ligne du compagnon (carte du héros, ta demande F) à 1280 px avec six sorts appris : 141 px d'icônes sur 237, le nom du compagnon finit
   par « … » pour 12 héros sur 19 en allemand (« Armbrus… »), 10 en russe (it. 3087). [sorts du compagnon seulement au survol ; ou garder :
   le portrait suffit à le reconnaître]


## Journée du 20/11 en bref (it. 2857-2948)

- **Changé dans le jeu** (l'édition 166 de « Quoi de neuf » annonce les champions, les chasses et les pourcentages) : champions battables (95 % → 23-46 % de défaites, it. 2874) ; plus de quête de
  chasse avant la Carte du voyageur (+25 % de quêtes accomplies en 2 h, it. 2873) ; quêtes renouvelées à l'ouverture de l'onglet Quêtes
  (it. 2868) ; élites et champions de l'absence payés comme en jeu (it. 2886) ; « 15 % » espacé en pt, pl, ru (it. 2858-2860).
- **Changé ensuite** (édition 167) : chaque champion vaincu pendant l'absence laisse son objet épique (it. 2905). Retour d'absence : la
  liste « À faire » n'avait pas de plafond et faisait défiler le résumé dès 10 lignes (cause des dépassements « intermittents ») : elle
  s'ajuste à la place (8 lignes au plus, moins si un libellé est long ; une note compte les autres, it. 2919, 2927) ; dans la carte du
  héros, deux colonnes au-delà de 8 (it. 2920). lang-overflow mesure ce pire cas dans les 10 langues (it. 2924).
- **Puis** (éditions 168-169) : la note « N autres choses à faire → » ouvre la liste entière (it. 2934) ; le déblocage à acheter suit les
  quêtes (it. 2936). Sac plein : pendant l'absence, rangement par valeur (Poupouce, épiques des champions, coffres, puis butin du plus rare
  au moins rare, it. 2943-2945 ; rien n'est vendu). Le coffre trouvé en chemin a fait place quelques itérations (it. 2947), ANNULÉ à
  l'it. 2956 : contraire à ta demande n° 14 (« plus de vente ni d'échange automatique ») ; l'édition 170 corrige l'annonce de la 169. Un sac déjà plein au départ : toujours ta question (it. 2744).
- **À toi de dire** (détails plus bas) : chasses lentes après la Carte (it. 2869) ; combien doit rapporter une absence (it. 2886-2888) ;
  pourcentages collés en pt et pl (it. 2859) ; écart entre sortes d'élites et or en fin de course (Idées du journal, it. 2877, 2896).
- **Nouveaux outils** : scripts/quest-pace.mjs (rythme des quêtes), scripts/fight-odds.mjs (défaites par adversaire).


## Version 0.1.7 (envoyée sur itch.io le 18/11, it. 2346) : reste à publier le devlog

- En ligne (butler) : windows #2430814, linux #2430816, mac #2430820 ; fichiers et SHA256-0.1.7.txt dans Médias/dist-itch.
- Devlog prêt : titre, couverture (steam/itch/cover-0.1.7.png, aussi Médias/dist-itch/promo/), tags, langues et texte en
  10 langues (steam/itch/devlog-0.1.7.html) : tout est en tête de docs/devlog-0.1.7.md.
- Corrigé après l'envoi (pour la 0.1.8) : « La Dernière Étoile » épinglée (📌, Réglages > Son) était oubliée au redémarrage (it. 2361).

## Nuit du 19 au 20/11 (it. 2737-2811) : le retour d'absence ne se perd plus, bande plus lisible

**À toi de dire** :
- **(it. 2744)** : un débutant (10 min de jeu, sac plein) absent 8 h a vaincu 40 fois Poupouce : ses 40 légendaires sont
  TOUS restés au sol (« Légendaire · pas gardé »). Proposition : un légendaire prend la place de l'objet inutile ordinaire le moins cher
  (vendu), comme un coffre de la boutique. Pas changé sans ton accord.
  (it. 2943-2945, sans toucher au sac plein d'avance : pendant l'absence, les objets se rangent maintenant par ordre de valeur
  (légendaires de Poupouce, épiques des champions, coffres, puis le butin ordinaire du plus rare au moins rare) : ils prennent les
  places LIBRES avant l'ordinaire. Un sac déjà plein au départ garde le même comportement : ta décision reste à prendre.)
  (it. 2950) Même question en jeu ouvert pour l'épique garanti d'un champion : sac plein, il reste au sol (ta demande n° 14 ; le coffre
  trouvé en chemin aussi, depuis l'annulation de l'it. 2956). Si tu dis oui pour les légendaires, l'épique suivrait la même règle.
- **(revue it. 2771)** : en russe, le milliard s'écrit « млрд » mais les autres suffixes restent latins (« k », « M », « T », « Qa ») ;
  passer à « тыс. », « млн », « трлн »… est plus long. Pas changé.
- **(it. 2886-2887) Question : combien rapporte une absence ?** Le jeu dit qu'elle rapporte « un peu moins que de laisser le jeu ouvert ».
  Mesuré (une heure d'absence contre une heure de jeu, 3 parties) : 74-83 % des victoires, mais 27-53 % de l'or (après l'it. 2886, qui
  paie enfin les élites et champions de l'absence comme en jeu ; 22-46 % avant). L'écart restant vient des boss, événements et coffres,
  exclus hors ligne par choix. Garder ainsi (et dire « moins » plutôt que « un peu moins ») ou rapprocher l'or ?
  (it. 2888 : expérience 51-68 % ; objets tirés à 30 % du taux de jeu, au plus 30 par absence.)
- **(it. 2874) Fait, à relire : champions rééquilibrés.** Ils étaient plus forts que le boss de leur zone (PV ×7,5 et attaque ×1,95 d'un
  monstre normal) : le héros perdait 94-96 % de ces combats, chaque champion remettait la zone à zéro et la quête « Vaincre un champion »
  n'avançait presque qu'hors ligne. Maintenant PV ×3,9 et attaque ×1,5 (élite + 30 % de PV) : défaites 23 % (2 h) à 46 % (12 h), contre
  25-31 % pour une élite. Équilibrage général inchangé (−0,4 zone ; semaine 361). Pour revenir en arrière : data.js, CHAMPION hp 2.5, atk 1.3.
  Nouvel outil : scripts/fight-odds.mjs (taux de défaite par adversaire).
- **(it. 2869) Question : quêtes de chasse.** Un monstre ne vit en général que dans une zone : une chasse (« Chasser 25 crapauds »)
  n'aboutit que si le héros piétine ou revient en arrière. Sur 3 parties de 12 h : 69 min en moyenne, contre 11 min pour « Vaincre N
  monstres ». C'est voulu (aller chercher le monstre, Carte du voyageur) ou faut-il que la cible suive la zone ?
  (it. 2873, fait sans attendre : plus de chasse AVANT la Carte du voyageur, zone 22 ; en 2 h, 9 chasses sur 38 aboutissaient et les
  quêtes accomplies passent de 309 à 385 sur 24 parties. La question reste ouverte pour la suite de la partie.)
- **(it. 2858)** : pourcentages harmonisés sur la règle du projet (« 15 % » espacé en fr, es, pt, de, pl, ru) : 667 textes traduits
  collaient « 15% » (surtout pt, pl, ru) à côté de « +30 % » du formateur. En portugais du Brésil et en polonais, l'usage courant est
  plutôt « 15% » collé : si tu préfères l'usage local, il suffit de retirer pt et pl de la liste SPACED (format.js) et d'inverser le test.

**Retour d'absence** (le résumé se perdait dans plusieurs cas) :
- Sac plein : la bulle « Sac plein : une amélioration est restée au sol » passait devant la bulle d'absence pendant 12 s ; ouvrir le
  panneau à ce moment ne montrait pas le résumé. La bulle d'absence passe en premier (it. 2742).
- Jeu lancé en MODE MINI, lancé AVEC WINDOWS (réduit en icône), ou bande cachée par un jeu en plein écran (au réveil du PC ou au
  lancement) : le résumé partait sur la bande cachée et expirait. Il attend maintenant que la bande revienne ; en mini, le voyant
  l'annonce (« Ton résumé d'absence t'attend ») (it. 2746-2753).
- « À faire maintenant » : acheter l'Œil du connaisseur rend aussitôt « ✦ Un objet plus puissant… » faisable d'un clic, à la même place ;
  une ligne devenue sans objet passe à « ✓ » ; la fenêtre « À faire » de la carte du héros reste ouverte après un achat (it. 2764-2769).
- Note de plafond : un débutant ne lit plus « La constellation de la Lune l'allonge » avant d'avoir ouvert l'Ascension (it. 2826).
- Liens « Acheter : X » des onglets (Carte, Familiers, Compétences, forge) : le ✦ des actions d'un clic, comme dans « À faire » (it. 2847).
  Pas sur « Acheter et équiper » du marchand : en allemand, la ligne passait sur deux lignes et le résumé d'absence défilait (it. 2848-2849).

**Bande et mode mini** :
- Les annonces (« Nouveau record », butin légendaire, événement) ne se chevauchent plus entre elles ni sur la bulle de parole du héros
  (it. 2775-2777) ; avec un nom de zone long, l'événement en cours s'abrège en « ⏳ 27 s » au lieu d'être rogné (it. 2788).
- Sur un écran de 1280 ou 1366 px (à 1600 px la place suffit), la bulle de parole du héros se tait quand elle n'a pas de place entre les
  barres de vie et le nom du boss (avant : elle passait sur la barre du héros, it. 2797) : le héros parle un peu moins en fin de zone.
- Mode mini : deux moments simultanés (« ★ Légendaire ! » puis « Nouveau record ») s'affichent l'un après l'autre (it. 2782).

**Langues** : portugais harmonisé en brésilien (guillemets “ ”, « você », « clique »), npm test le garde (it. 2756-2758) ; espagnol
« ordenador » → « PC » (it. 2760) ; chinois : plus d'espace parasite dans l'en-tête du résumé d'absence (it. 2843) ; npm test vérifie aussi les 10 langues du menu de l'icône (it. 2829) ; Familiers et Boutique : hors français, le temps restant garde ses unités (« 7 Std. 59 Min. »,
it. 2786-2787). Durées sans partie nulle : « Depuis ta dernière visite (2 h) » et Statistiques « 3 j » au lieu de
« 2 h 0 min » / « 3 j 0 h » (it. 2817-2818).

Éditions « Quoi de neuf » 161 à 164 publiées pour tout cela. Contrôles de la nuit : autotest 337 vérifications, npm test 380, aucune
partie bloquée, sauvegardes abîmées tenues, mémoire et performance stables.

## Journée du 19/11 (it. 2514-2613) : sac plein à juger, moins de clics, lisibilité

**Sac plein** : ta règle « l'objet reste au sol, tant pis » est gardée pour le butin. Ce qui change autour :
- « À faire maintenant » (résumé d'absence, carte du héros, bulle du ☰, mode mini) : « Agrandir le sac » puis « Sac plein : N objets
  à vendre » passent EN TÊTE (avant : 8e ligne sur 8 dans dev-data, après 3 h d'absence avec un légendaire perdu).
- Boutique : un coffre s'achète sac plein ; l'objet inutile ORDINAIRE le moins cher est vendu pour lui faire place (sa bulle le nomme).
- Coffre de quête : même choix (avant, il pouvait vendre une pièce forgée ou de panoplie en surplus).
- Valet d'armes : l'ancienne pièce était PERDUE, même légendaire, de panoplie ou forgée. Maintenant une pièce précieuse est gardée
  (un objet ordinaire est vendu pour elle, « Vendu : … » au journal) ; s'il n'y a rien à vendre, c'est la nouvelle qui reste au sol.
- Atelier : « Sac plus grand » a son bouton « max » comme les autres lignes.
- Ce qui reste au sol se voit : nom du meilleur objet perdu en bulle dans le résumé d'absence, ligne au journal après une absence,
  total dans Statistiques > Chiffres (« Laissés au sol (sac plein) »).
- **À toi de dire** : le Creuset et la vente automatique des inutiles consomment les objets FORGÉS devenus inutiles (le Marchand vend
  des objets déjà forgés : les garder boucherait le sac). Pas changé.

**Moins de clics, lisibilité** :
- Liens « 🔒 déblocage · prix » (Carte, Familiers, Compétences, forge) : quand tu as l'or, « Acheter : X (N or) » l'achète sur place.
- « À faire » : « ✦ Sort à apprendre : X » apprend le sort d'un clic.
- Mode mini, bulle de la 💡 : « Prochain déblocage : X · 90 k or · prêt à acheter ! » (avant « 447 Md / 90 k or »).
- Japonais : compteur « つ » remplacé là où le nombre dépasse 9 (« マスタリーの段階 18 件 »).

**Au prochain lancement** : « Quoi de neuf » montre d'abord les éditions 156 à 158 (moins de clics, sac et lisibilité, tout relire) ;
« … et N nouveautés plus anciennes → » mène aux 154-155 (accessibilité, sac plein) et au-delà, page par page ; « ← Plus récentes »
y ramène (it. 2594, 2612). Les notes des versions 0.1.3 à 0.1.7 se relisent aussi (Réglages > Version, « ← / → », it. 2614).

**Outils** : le joueur simulé agrandit maintenant son sac (avant, jamais : sac de 24 en fin de partie) ; équilibrage inchangé
(64,7 → 65,1 sur 12 h, bruit ; semaine du guerrier toujours au palier 350).

**Fin d'après-midi (it. 2614-2679)** : surtout des contrôles (Bestiaire en entier, chaque onglet en anglais à 1280 px, parties
bloquées, mémoire, performance), rien de cassé. Six retouches visibles :
- Bande sur un écran de portable (1280 px) : la barre de vie du monstre s'affiche quand le nom du boss laisse la place (avant : jamais).
- Bande avec les informations « au milieu » sur un écran étroit : le nom du boss ne passe plus sous les boutons. Sur ton écran très
  large, rien ne change (mesuré : même charge, 27 % d'un cœur à 3840 px).
- Pastille de la bénédiction du jour sans point final (« 🍄 Poupouce ×10 »), comme les autres pastilles.
- « À faire » : « ✦ Acheter : … » porte le ✦ des actions d'un clic.
- Boutique > Atelier : le prix et le bouton « max » sont alignés sur chaque ligne (le prix tombait 4 px plus bas) ; l'autotest
  vérifie maintenant l'alignement des boutons voisins dans tous les onglets (it. 2653-2656).
- Statistiques et Réglages : sur un portable (1280-1366 px), les titres des cartes tiennent sur une ligne (« Richesse et butin »,
  « Language / Langue » passaient à la ligne) ; « Gold und Beute » / « Золото и добыча » plus courts (it. 2675-2677).
Édition « Quoi de neuf » 159 publiée pour ces retouches (it. 2679).

**Bug corrigé, présent dans la 0.1.7 distribuée (it. 2730)** : un TOUT NOUVEAU joueur voyait, à son deuxième lancement, la fenêtre
« Nouveautés de la version 0.1.7 » (sans objet pour lui). Corrigé pour la prochaine version : à la première visite, toutes les nouveautés
comptent comme lues.
Dans la même veine : au retour d'une courte absence, un débutant ne rapportait JAMAIS d'objet (54 monstres en 10 min, « Objets gardés :
0 », arrondi par défaut). Arrondi au hasard, même moyenne : environ un retour sur deux rapporte maintenant un objet (it. 2731).

**Soirée (it. 2684-2689)** : l'outil qui vérifie les 10 langues (lang-overflow) mesurait certains onglets avant le chargement de
leur police, avec une police de secours plus étroite : un texte trop long pouvait sembler tenir. Corrigé (l'outil et l'autotest
attendent les polices) ; deux défauts cachés sont apparus et sont corrigés :
- Ascension en russe sur un portable (1280 px) : l'onglet défilait de 5 px (liste « gardé / perdu » resserrée).
- Japonais : un titre de panneau ne se coupe plus entre deux caractères (« 戦 / 士 » dans les Talents).
Mesure complète relancée ensuite (10 langues, 4 largeurs, fin de partie, 130 %, état maximal) : plus rien.
- Équipement : un emplacement vide s'affiche sur deux lignes (« Gants » / « vide »), comme un objet porté ; en allemand sur un
  portable, « Handschuhe: le… » était coupé dès le premier écran d'une partie neuve (it. 2697).
- Familiers : une expédition en cours affiche « ⏳ 7 h 59 » (son nom au survol) ; « Große Expedition » était coupé sur chaque carte (it. 2716).
- Nom de zone : le signe + d'une zone bouclée ne passe plus seul à la ligne (it. 2701-2702).
Édition « Quoi de neuf » 160 publiée pour ces retouches (it. 2718).
- Bande : la bulle de parole du héros ne passe plus sur les barres de vie de la rangée (partie neuve) ni sur le nom du boss
  (repoussée par la pastille de l'or) ; l'autotest le vérifie pour le nom du boss (it. 2737-2739).

**Linux (prochaine version)** : « desktopName » ajouté pour que la fenêtre se relie à son raccourci sous Wayland (icône de la barre
des tâches) ; sauvegarde toujours dans ~/.config/Sillwalker (vérifié). Les versions Windows et Linux se construisent (vérifié, non
livrées).

## Nuit du 18 au 19/11 (it. 2369-2500) : petites retouches à voir en jouant

- **Compétences** : les noms des nœuds passent toujours au-dessus des nœuds (un nœud voisin en cachait le début, « Охотник за
  сокровищами » en russe) et un peu plus grands (11 px, 12 pour le texte sous les pétales) : en russe à 1280 px, les mots avec « ж »
  (« Жажда », « Сердце зажжено ») étaient flous.
- **Astuce** : une fois, à 5 points de compétence libres, la bande rappelle qu'un clic sur un nœud lointain prend le chemin le plus court.
- **Ta partie (grand graphe)** : si tu avais rempli l'ancien grand graphe, l'annonce « grand graphe complet » reviendra quand tu
  auras repris tous les nouveaux nœuds (avant, elle restait marquée « vue » pour toujours ; it. 2405).
- **Libération (zone 200)** : jamais par-dessus un jeu ou une vidéo en plein écran, ni quand tu as réduit le jeu à son icône, ni
  session verrouillée : elle
  attend ton retour et se joue alors en entier ; 15 images/s en économie d'énergie et sur batterie ; pas de vol automatique si
  Windows est réglé sur « réduire les animations » (rejouable par le ▶ de la chronique).
- **Boutons grisés** : chacun dit pourquoi au survol (« Équiper le meilleur » : rien de mieux dans le sac ; « Tout réinitialiser » :
  rien de pris ; « Écouter » : effets sonores coupés ; Boutique, sac plein : une amélioration reste bloquée quand ta pièce actuelle
  est précieuse, la bulle la nomme). L'autotest vérifie qu'aucun bouton grisé ne reste muet.
- **Accessibilité** : les puces de la carte du héros (bénédiction, panoplies, reliques, effets) se parcourent au clavier (Tab) et
  montrent leur bulle ; l'autotest vérifie aussi : texte de remplacement des images, nom de chaque bouton, bulle sur tout texte coupé,
  tout élément cliquable atteignable au clavier, aucun identifiant en double ; la fenêtre de confirmation lit aussi ce qui sera perdu,
  la cinématique déclare la langue du joueur.
  À vérifier chez toi si tu joues au clavier : le contour doré autour d'une puce ne doit pas être rogné (impossible à capturer ici).
- **Thème clair** : l'orange des objets légendaires est un peu plus foncé (il passait sous le contraste minimal sur les cartes) ;
  un test vérifie désormais le contraste de toutes les couleurs de texte dans les deux thèmes.
- **Talents** : la colonne « Rang 400 » des bonus des paliers est assez large en chinois, japonais et coréen.
- Contrôles de la nuit, tous propres : les 10 langues parcourues (clics), aucun défilement à 1920 et 1280 px, sauvegardes abîmées,
  parties bloquées ou figées, performance inchangée (bande ≈ 19,5 %).

## Mi-journée du 18/11 (it. 2205-2249) : à regarder en jouant

- **Familiers** : « Emmener » sur une expédition en cours la rappelle (sans butin) et équipe le familier ; niveau sous le nom.
- **Quêtes** : un lien « → Aventure » / « → Familiers » sur les quêtes de forge, de transmutation et d'expéditions ; la quête
  d'expéditions n'apparaît plus avant leur déblocage (elle était impossible entre les zones 25 et 50).
- **Carte** : « En vente : … » et un lien vers la boutique quand la Carte du voyageur est achetable (avant : « Bientôt »).
- **Traductions** : les cases d'automatisme disaient « moi-même » au lieu d'« automatiquement » en anglais, allemand, espagnol,
  portugais, polonais et russe (« Spend on my own ») : corrigé.
- **Linux** : Réglages sans « Windows » ni case de démarrage (sans effet sous Linux).
- **Après-midi (it. 2266-2277)** : « À faire » propose d'agrandir le sac d'un clic quand il est plein (et une astuce le dit dans la
  bande) ; il rappelle l'Atelier quand ses améliorations ne coûtent presque rien pour ton or (ta partie de dev : 447 Md, tout à 0) ; les
  liens des quêtes se cachent quand un automatisme fait le geste ; résumé d'absence : plus de défilement en allemand et polonais.
- **Fin d'après-midi (it. 2286-2297)** : Statistiques > Succès : les neuf succès au nom obscur (Clé de voûte, Cœur pur, Écho
  dissipé…) disent au survol ce qu'il faut faire ; les trois plus proches d'être obtenus ressortent en or (ta partie : Alchimiste
  48/50, Dix héros libérés 9/10, Fidèle 5/7) ; une astuce le signale une fois quand l'un d'eux atteint 90 %. Édition 148 de
  « Quoi de neuf ». Pour Steamworks : steam/achievements.md donne aussi ces neuf descriptions dans les 10 langues.
- **Soir (it. 2303-2310)** : Bestiaire : ce qui reste à découvrir dit au survol où le trouver (monstre : sa première zone, nommée
  seulement si la Carte la nomme déjà ; pouvoir : sur les légendaires ; bénédiction : revenir d'autres jours). Édition 149.
- **Carnet de route (it. 2315-2329)** : « Prochaine étape : zone 60 » sur ta partie (une seule étape depuis la zone 51 : elles
  viennent toutes les 10 zones après la 50) ; « Niveau 10 / 25 / 50 / 100 » n'y revient plus à chaque ascension. Édition 150.
- **Grand graphe (ta demande, it. 2332)** : 222 nœuds au lieu de 618, plus espacés ; les trois voies de chaque pétale se prennent
  (tes points en surplus servent) ; clic sur un nœud lointain = chemin le plus court pris d'un coup si tu as les points (la bulle dit
  combien ; au survol, le chemin s'allume en or, en rouge s'il manque des points) ; clés de voûte sans malus (valeurs positives réduites d'autant). Ta partie : les nœuds des anciennes voies longues qui
  n'existent plus repartent, leurs points redeviennent libres (« Dépenser automatiquement » les replace). Même rythme mesuré sur
  une semaine simulée (350 / 350). Édition 151. À toi de dire si la densité te plaît (voies de 10 nœuds, anneau de 6).
- **Son des coups (ta demande, it. 2333)** : il suit la vitesse de frappe jusqu'à ≈ 18 coups par seconde (avant 7), chaque coup plus
  bref et doux quand ça va vite. Dis-moi si c'est trop présent.
- **Mac (ta remarque, it. 2334)** : fermer le panneau par la croix ne devrait plus cacher la bande (cause : le jeu « rendait la main »
  à l'appli précédente, ce qui sous macOS passe la fenêtre derrière les autres un instant). À vérifier chez toi.
- **Zone 200 (tes demandes, it. 2341-2342)** : musique « La Dernière Étoile » (à écouter : Médias/dist-itch/musique/07-…-v1.mp3,
  aussi dans Réglages > Son) ; à la première victoire sur le Briseur, ton héros quitte la bande et vole sur tout ton écran (≈ 26 s,
  clics traversants ; rejouable par le ▶ de la chronique « Le ciel rallumé »). À vérifier chez toi : départ depuis la bande, Mac,
  deux écrans. Talents : bonus des paliers alignés, Voie de la hauteur des Maîtrises, voie affichée au clic. Édition 152.
- **Question (grand graphe, it. 2352)** : une fois les 222 nœuds pris, les points restants (140 sur la partie de fin de partie)
  donnent toujours un bonus automatique (+0,1 % d'attaque et de PV chacun). Veux-tu pouvoir les placer toi-même (par exemple des
  rangs supplémentaires sur les 6 couronnes, au choix) ? Je n'y touche pas sans ta réponse.

## Matin du 18/11 (it. 2200-2204) : à vérifier chez toi

- ~~Mac : menu du clic droit sur le Dock au-dessus de la bande~~ : VÉRIFIÉ par Victor le 18/11 (« c'est bon sur mac »).
- **Windows : clic droit sur la barre des tâches** (liste des raccourcis d'une appli) : il devrait déjà passer devant la bande
  (rien changé sous Windows) ; dis-moi s'il passe dessous.
- Partie neuve : effets 10 %, ambiance 100 %, musique 20 %, volume général 50 % (vérifié sur un dossier vide).
- **Question (pas urgente) : boutons des cartes de héros.** À 1280 px (écran de portable), « Jouer à l'ascension » et « Prendre en duo »
  passent sur deux lignes (en allemand aussi : « Beim Aufstieg / spielen »). Ni une police plus petite (essayée jusqu'à 11 px) ni le
  déplacement des icônes de sorts ne suffisent : il faudrait des libellés plus courts. Propositions (la bulle garde la phrase complète) :
  (a) « Jouer ensuite » / « En duo » ; (b) « Prochain héros » / « Compagnon » ; (c) laisser tel quel. Dis-moi lequel.

## Nuit du 17 au 18/11 (it. 2094-2171) : Talents refaits et ergonomie, à essayer chez toi

Détail et principes : `docs/TALENTS-UX.md`. Ce que le serveur ne peut pas vérifier (fenêtre sans focus, pas de vraie souris) :
- **Talents à la souris** : la fiche suit le survol sans délai et revient au talent cliqué quand tu vas vers elle ; le design
  (seul le cliquable en vert, Voie en or, total des talents, « ↶ » pour annuler le dernier clic) te convient-il enfin ?
- **Talents au clavier** : Tab sur les talents (la fiche suit le focus), Maj + Entrée (un rang), Z (annuler), Échap (annule une
  demande de réinitialisation).
- **Fenêtres de confirmation** : réinitialisations, ascension, vente d'un objet précieux, effacement de la partie (là, Entrée
  ANNULE) ; un clic sur le fond annule. Dis-moi si l'une gêne au quotidien (trop de confirmations ?).
- **Retour d'absence** : ouvre le panneau pendant la bulle « Pendant ton absence » (le résumé détaillé doit s'ouvrir), et plus
  tard (la carte du héros doit dire « Depuis ta dernière visite »).
- **Boutique, sac plein** : une amélioration du Marchand s'achète quand même (l'ancienne pièce est vendue, jamais une précieuse ;
  la bulle du bouton le dit). Vente d'un légendaire / panoplie / forgé et changement d'une quête 3 étoiles : confirmés.
- **Maîtrises** : « Garder les bonus actuels » éteint le rappel des paliers d'un clic.
- **Clavier** : flèches dans la grille des Talents, Tab sur les ⓘ, Échap qui revient d'abord au sac, focus rendu après une fenêtre.
- Ces nouveautés sont dans les éditions 136 à 139 de « Quoi de neuf » et dans le brouillon du devlog 0.1.7.

## Depuis la 0.1.6 (soir du 17/11, it. 2058-2087) : à regarder en jouant (prochaine version)

- Mode mini (ton signalement) : le monstre suivant s'avance depuis sa place d'attente ; le boss attend lui aussi au fond ; un
  monstre qu'on n'a pas vu attendre entre par le bord droit ; après une défaite, le vainqueur s'efface. Dis-moi si un passage
  te paraît encore saccadé.
- Bande : après une défaite, les monstres vaincus reviennent en courant du bord (avant : le vainqueur sautait hors de l'écran).
- Carte de la zone : le vrai boss (lieutenant, écho, Briseur) avec ses vrais PV ; piste « renforce tes reliques » quand le héros
  bloque devant eux.
- Ces nouveautés sont dans les éditions 133 à 135 de « Quoi de neuf » ; elles partiront avec la 0.1.7 (docs/devlog-0.1.7-brouillon.md).

## Version 0.1.6 (envoyée sur itch.io le 17/11, it. 2056) : reste à publier le devlog

- Fichiers dans Médias/dist-itch : Sillwalker-0.1.6-win.zip, -linux.AppImage, -mac-arm64.zip (empreintes : SHA256-0.1.6.txt) ;
  version Linux essayée (HOME temporaire) : partie neuve, aucun souci. Étiquette git v0.1.6.
- Envoyée sur itch.io par butler (REF=v0.1.6) : canaux windows, linux, mac en 0.1.6 (l'application itch met le jeu à jour).
- Devlog : docs/devlog-0.1.6.md (titre, tags, langues) ; texte à coller : steam/itch/devlog-0.1.6.html ; couverture :
  steam/itch/cover-0.1.6.png (aussi dans Médias/dist-itch/promo).
- Équilibrage à juger en jouant : Chevalier de l'éclipse et Briseur bien plus coriaces, Cœur de l'aube −30 % de dégâts subis.

## Journée des monstres (16-17/11, it. 1847-1901) : à regarder en jouant

Détail : `docs/MONSTRES-VIVANTS.md`. Vidéo envoyée le 17/11 vers 4 h 30 (zone 26, de nuit).
- **La bande vit-elle assez ?** En attendant, les monstres flânent, planent, sautillent, se tournent vers le héros,
  bavardent par deux, dorment la nuit (bêtes de jour, « z »), sursautent quand un voisin tombe, s'avancent quand le héros
  faiblit. Trop, pas assez, trop agité ? Tout se règle dans `render/monlife.js` et `strip.js`.
- **Meutes et instincts** (17/11 matin, vidéo des meutes envoyée vers 6 h) : loups, rats, chauves-souris… vont à deux ou
  trois et se suivent ; la meute s'emporte quand l'un des siens tombe, les proies fuient les prédateurs, le boss s'impatiente.
- **Gestes (17/11 matin)** : chaque espèce a son geste en attendant (l'araignée remonte sur son fil, l'ours se dresse, le
  bandit fait le guet, les plantes se balancent…) ; les loups hurlent à la lune ; bandits et gobelins convoitent les
  légendaires. Trop de choses qui bougent ? Décoche « Effets complets » : la file reste alors calme (et c'est automatique si
  Windows demande moins d'animations).
- **Mode mini** : le monstre suivant attend au fond de la scène, à demi effacé. À garder ?
- **Arrivée des séries (17/11 midi, vidéo envoyée vers 12 h 35)** : chaque nouvelle série accourt du bord droit ; le boss attend.
- **Outil** : `scripts/stall-check.mjs` cherche les parties figées dans des sauvegardes avancées (il a trouvé deux impasses).
- **Compétences** : chaque famille a la sienne, annoncée par un « ! » (bond du gluant, piqué, toile, charge, poing de
  pierre…), décrite au survol de sa carte du Bestiaire. Lisibles ? Trop fréquentes ? (élites −15 %, champions −25 %,
  boss −20 % d'intervalle).
- **Séries de 7 à 13 monstres** par zone (10 en moyenne) : la bande paraît-elle naturelle, serrée ou clairsemée ?
- **Lieutenants et Briseur** : dessin propre (Carte comprise) et pouvoir unique (Chaînes, Cendres, Éclipse, Ciel brisé).
- **Équilibre** : ≈ 1 % de progression en moins sur 12 h (−0,8 zone), la semaine inchangée ; je l'ai gardé (monstres un
  peu plus coriaces). Dis-moi si tu préfères revenir exactement à avant.
- **Bogue corrigé (it. 1958-1959)** : un boss (ou un élite) qui se régénère plus vite que le héros ne le blesse, contre un
  héros qui encaisse tout, figeait la partie (combat sans fin, jamais de recul). Après 90 s, le monstre s'emporte
  désormais jusqu'à ce que l'un des deux tombe. Si tu as déjà vu ton héros bloqué très longtemps devant un boss, c'était ça.
- **Performance sous Windows** : sur le serveur, rien n'a bougé (bande 18 %, fin de partie 25 %) ; à confirmer dans ton
  Gestionnaire des tâches.

## Nuit du 15 au 16/11 (it. 1546-1633), en bref

- Retours de Kreen traités : jauge d'XP (bande, mini, éclat au niveau gagné, astuce), « Atteindre la zone N (record M) »,
  Réglages à droite, cadre de sélection clair, coffres de quête ouverts sous les yeux (fanfare, fermeture seule s'il n'y a
  rien à équiper), astuce « Œil du connaisseur », Poupouce (monstre rare, contour rose, ✦, succès, Jour de Poupouce),
  Rebord plus léger, Briseur d'Étoiles en synthwave.
- Musique : bulle « ♪ » au changement de morceau, 📌 pour garder son morceau, morceau libéré de la mémoire (bande cachée,
  curseur à 0 %), bande-annonce branchée sur la bande originale (le montage reste à refaire : voir plus bas).
- Contenu : 11e élite, le Colossal (taille de boss), succès « Tombeur de colosses » ; éditions 102 à 107 de « Quoi de neuf ».
- Matin (it. 1634-1650) : assassin un peu plus fort (+15 % d'attaque, il était le plus faible des 20) ; Poupouce peut
  tomber pendant l'absence et se remarque (bannière rose, pièces, son) ; le résumé d'absence montre enfin les gobelins
  attrapés ; édition 108 de « Quoi de neuf ».
- Fin de matinée (it. 1651-1673) : Boutique, « Sac plein » ouvre le sac au lieu d'être grisé ; Statistiques, Poupouce a sa
  ligne dans « Moments rares » ; bande, les nombres ne sortent plus par le haut et évitent la bulle du héros ; édition 109.
  Mesuré sans rien changer : le mur des zones 18-21 avant l'Ascension se passe en 20-30 min en suivant l'alerte « héros
  bloqué » (forge), jusqu'à 56 min sans la suivre.
- Début d'après-midi (it. 1675-1689, tes demandes) : Journal dans Statistiques > Journal ; Aventure en 4 colonnes (héros,
  équipement, sac à 16 cases par rangée, zone) ; Réglages à gauche de « Mode mini » ; menu toujours sur une ligne ;
  volumes d'une partie neuve (général 50 %, effets 20 %, musique 50 %, ambiance 100 % ; les sauvegardes existantes
  gardent les leurs) ; bandes-annonces (30 vidéos) et captures (300) refaites, musique « Le Rebord », son discret ;
  bande originale en MP3 dans steam/promo/bande-originale ; éditions 110 et 111 de « Quoi de neuf ».
- Après-midi (it. 1691-1709) : 17e bénédiction du jour, le Jour des familiers (bonus du familier ×2, premier jour le
  22/11 ; la carte du familier montre le bonus doublé, une précision si aucun familier n'est actif) ; touche J =
  Statistiques > Journal ; captures promo refaites ; devlog 0.1.5 complété (10 langues, 11 points) ; édition 112.
- À décider : sortir la 0.1.5 (devlog prêt, 10 langues : docs/devlog-0.1.5-brouillon.md, et sa version HTML pour itch : steam/itch/devlog-0.1.5.html) ; déclarer POUPOUCE et COLOSSAL_25 dans Steamworks.
## Steamworks (si la page ou les succès sont déjà saisis)

- **Version 0.1.5 (quand tu veux)** : brouillon du devlog prêt (`docs/devlog-0.1.5-brouillon.md`, fr et en) : bande
  originale, volumes séparés, jauge d'XP, coffres ouverts, Poupouce, retours de Kreen. Dis « sors la 0.1.5 » et je
  fais le reste (notes de version, constructions, butler).
- **Bande-annonce et nouvelle musique** : FAIT (it. 1684, à ta demande) : 30 vidéos (10 langues × complète 70 s, 30 s,
  verticale) refilmées et montées sur « Le Rebord », son discret (≈ −46 LUFS) ; dans steam/promo/videos et sur le partage.
- **Page du magasin** : recopier `steam/store-page.md` (10 langues). Elle cite maintenant 21 événements rares (Fête des familiers, it. 3318),
  11 sortes d'élites (le Colossal, it. 1617) et 19 sortes de quêtes (it. 1375, 1382, 1406, 1452 et 1617).
- **Succès** : déclarer `CHAMPIONS_25` « Fléau des champions » (it. 1266) et `EXPLOSIVE_25` « Démineur (25 explosifs) »
  (it. 1395), `CHESTS_50` « Pilleur de coffres (50 coffres) » (it. 1430), `POUPOUCE` « Poupouce ?! » (it. 1576), `COLOSSAL_25` « Tombeur de colosses (25 colossaux) » (it. 1622), chacun avec ses deux icônes (`steam/achievement-icons/`) ; renommer `BLESSINGS_ALL` en « Toutes les bénédictions du jour » (était « Dix jours bénis », it. 1293).
  Liste complète : `steam/achievements.md` (86 succès).

## Version 0.1.4 (sortie le 15/11)

- Construite et envoyée sur itch.io par butler (canaux windows, linux, mac ; it. 1541). Devlog à publier :
  `docs/devlog-0.1.4.md` (anglais et français). Copies dans `\\192.168.1.25\Médias\dist-itch`.
- Les joueurs de la 0.1.3 voient au lancement la fenêtre « Nouveautés de la version 0.1.4 » (10 nouveautés majeures).

## Page itch.io (thème proposé le 15/11, couleurs du panneau sombre)

- Color : BG `#18121f`, BG 2 `#231a2d`, Text `#efe6d2`, Link `#e8b14a`, Headers `#e8b14a`, Buttons `#e8b14a` (ou `#a3600c`
  si le texte des boutons se lit mal), BG2 Alpha 100 %.
- Text : Font Lato, Size Large, Header font Pixel. Layout : Screenshots Auto (sidebar).
- Images : Banner `steam/capsules/header-capsule.png` ; Background : `steam/itch/background-tile-large.png` (ciel
  étoilé du jeu, 384 px, se répète sans raccord ; « Repeat » / mosaïque). Variantes : `background-tile.png` (la trame
  exacte du panneau, très discrète) et `background-tile-visible.png` (la même, étoiles plus visibles).
- Widget (à coller dans un site) : `steam/itch/widget.html` (page https://victor-basset.itch.io/sillwalker, jeu n° 5341716).

## Fin de partie (à décider, pas urgent)

- Une semaine simulée finit toujours vers la zone 350 (guerrier et mage), l'écho de boss suivant : la progression
  ralentit fortement au-delà (chaque zone est ×1,04 plus dure après la 70). Garder ce rythme lent, ou adoucir la courbe
  au-delà de 250 (≈ +30-40 zones en 2 semaines) ? Détail : `docs/JOURNAL.md` > Idées > « À PROPOSER À VICTOR (it. 1029) ».

## À vérifier sous Windows (impossible sur le serveur)

- Voir `docs/JOURNAL.md` > Idées > « À VÉRIFIER PAR VICTOR SOUS WINDOWS » (premier plan, son, carte graphique).
- (it. 1538) Version construite, première partie (dossier de sauvegarde neuf) : le jeu doit démarrer dans la langue
  de Windows / macOS (vérifié sous Linux seulement).

## Nouveautés du 14 au 15 novembre (it. 1328-1531)

**Contenu**
- Familiers : Lucane (dégâts contre les boss), Pie (+6 % de coffres au trésor par niveau), Grillon (+5 % d'événements
  rares par niveau) : 21 familiers.
- Événements rares : Source de vie (soin), Trésor enfoui (coffres pendant 30 s) : 18 événements.
- Bénédictions du jour : Jour du sang, Jour des arcanes (sorts rechargés 50 % plus vite).
- Élite Explosive ; Encens de chasse (boutique, deux fois plus d'élites 10 min).
- Quêtes : « Gagner N niveaux » et « Attraper N gobelins dorés » (19 sortes) ; les gobelins sont aussi attrapés pendant
  l'absence, avec leur or, quand le héros est assez rapide.
- Succès : « Démineur » (25 Explosifs) et « Pilleur de coffres » (50 coffres) : 70 succès.

**Confort**
- Temps estimé sur presque toutes les cartes de quête (exact pour les expéditions ; aucun quand le héros bute).
- Une quête qui ne peut pas avancer le dit : monstre absent de la zone (où il vit, un clic y emmène avec la Carte du
  voyageur), gobelins trop rapides, avancée automatique coupée (un bouton la reprend).
- Sur la bande, un ◆ marque les monstres visés par une quête en cours.
- Bestiaire : un clic (ou Entrée) sur un monstre emmène là où il vit (Carte du voyageur).
- Héros bloqué : pistes visibles dans la carte de la zone et la bulle du mode mini ; nouvelle piste « forger avec ton
  or » (un héros simulé butait une heure avec 400 k d'or).
- Mode mini : effets actifs, bénédiction de demain, pistes du héros bloqué ; Statistiques > Probabilités : chances
  du jour (Pie, prodiges, champions) ; recharge réelle des sorts le Jour des arcanes.
- « Quoi de neuf » montre jusqu'à 11 nouveautés quand les éditions sont courtes.
- Ta demande : Héros > Sorts et attaque montre les sorts du compagnon en grandes cartes, à droite de ceux du héros ;
  la carte du héros (Aventure) montre aussi ses sorts appris, et le compteur du sous-onglet les compte.
  (Le mode « Automatique (très grands écrans) » était déjà le réglage par défaut.)
- Ta demande : après la fleur, « Dépenser automatiquement » suit la ligne la plus avancée (la région où tu as le plus
  de nœuds, sa voie jusqu'au bout puis son anneau) au lieu d'ouvrir les six portes et de sauter d'une région à
  l'autre. Fin de semaine simulée inchangée (350).
- Tes demandes : cadres de sorts du héros et du compagnon à la même hauteur, même espace au-dessus du style
  d'attaque ; Carte : la tête du héros (celle de l'icône) posée sur le carré de sa zone, textes (niveau des reliques
  sous le drone…) dans la police des textes, avec un contour, lisibles.
- Ta demande : un objet acheté à la Boutique qui renforce le héros est équipé tout de suite.
- Ta demande : sur la bande, le serviteur (squelette du nécromancien, loup du druide) passe devant le héros et le
  compagnon (le familier aussi).
- Tes demandes : duo, un compagnon au corps à corps encaisse pour un héros à distance (dégâts subis −15 %), un
  compagnon à distance couvre un héros au corps à corps (attaque +15 %). Équilibre 12 h : dans le bruit (+0,2 / −0,3).
- « Quoi de neuf » : éditions 99 et 100.
- Tes demandes (Talents) : bouton « Choisir un bonus » sur chaque maîtrise dont un palier attend son choix (ouvre la
  fenêtre), signalé aussi dans « À faire » ; la Voie sur une colonne (description au survol), les Maîtrises sur deux ;
  sorts : boutons d'amélioration alignés en bas.
- Tes demandes : les tirs à distance passent devant le compagnon ; le russe s'affiche dans une version cyrillique de
  la police du texte anglais (66 lettres dessinées pour le jeu), au lieu de Tiny5.
- Tes demandes : bulle d'objet bornée (plus de défilement au survol) ; bouton « Bonus » permanent sur chaque maîtrise ;
  barres de vie du héros et du monstre dans la rangée d'informations de la bande (tête du héros, miniature du monstre,
  bouclier en bleu-blanc, nombres), réglage « Barres de vie en haut de la bande » (Réglages > Fenêtre, activé).
- « Quoi de neuf » : édition 98 (tes demandes de cet après-midi, 4 nouveautés).

**Corrections**
- Parchemins de fortune et de savoir enfin comptés pendant l'absence ; « tout dépenser » du grand graphe sans gel
  (400 → 40 ms) ; pluriels russes et polonais ; termes cohérents d'une langue à l'autre.

**Vérifié** : équilibre inchangé (3 graines ; tableau des 20 héros 63,6 de moyenne), mémoire et performance stables,
parcours complets sans erreur (10 langues, état maximal, fin de partie). Le contrôle des traductions signale
maintenant aussi une phrase oubliée dans toutes les langues.

### Poupouce : trois questions en attente de ta réponse (it. 1732-1775)

1. **Bestiaire :** Poupouce (chat) compte au Bestiaire et au succès « Bestiaire complet » ; les Poupouce vaincus avant la
   mise à jour comptent pour sa carte. Le garder dans le total, ou l'en sortir ?
2. **Sac plein :** son légendaire garanti reste au sol et se perd (ta règle « tant pis ») ; le héros prévient maintenant à
   temps, et le Journal signale la perte. Faut-il une vraie exception (rangé quand même, ou vendu) ?
3. **Jour de Poupouce (×10) :** 1 monstre sur 100 ce jour-là, ≈ +100 % d'or et un légendaire tous les 100 monstres (Jour de
   fortune : +50 %). Garder ×10 ou passer à ×5 ?

### 0.1.5 (envoyée sur itch.io le 2026-11-16, it. 1759)

- Devlog : titre, couverture, tags et langues en tête de docs/devlog-0.1.5-brouillon.md ; texte steam/itch/devlog-0.1.5.html.
- À vérifier sous Windows (impossible sur le serveur) : la fenêtre « Nouveautés de la version 0.1.5 » s'ouvre une fois au
  lancement ; la musique joue et Réglages > Son règle Effets, Musique et Ambiance ; Statistiques > Journal (couleurs,
  symboles, « Lignes importantes seulement ») ; le miaulement de Poupouce (au niveau du butin légendaire : trop fort, trop
  faible, pas assez chat ?).
- Version suivante : la 0.1.6 se prépare dans docs/devlog-0.1.6-brouillon.md.
