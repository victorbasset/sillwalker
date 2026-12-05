// Succès. `id` doit correspondre exactement à l'« API Name » déclaré dans
// Steamworks (Stats & Achievements). Ajouter un succès = une ligne ici.
import { EVENTS } from "./events.js";
import { DAY_MOD_KEYS } from "./daymods.js";
import { TREES } from "./talents.js";
import { PETS, PET_MAX_LVL } from "./pets.js";
/** (it. 4118) familiers au niveau maximum (valeurs abîmées ignorées) */
const petsMaxed = (S) => Object.values((S.pets && S.pets.owned) || {}).filter((o) => o && +o.lvl >= PET_MAX_LVL).length;
import { MONSTERS, ZONES, ELITE_AFFIXES, affixWins } from "./data.js";
import { UNLOCKS } from "./unlocks.js";
import { CLASS_KEYS, duoSynergy } from "./classes.js";
import { setCounts } from "./sets.js";
import { codexCounts } from "./codex.js";
import { POWERS } from "./powers.js";
import { bestiaryTiersTotal } from "./bestiary.js";
import { SKILL_TREE, activeSkillSet } from "./skilltree.js";
import { activeGraphSet, GRAPH_MAX_TAKE } from "./skillgraph.js";
import { CHRONICLES } from "./story.js";
import { RELIC_IDS, RELIC_MAX_LV, hasRelic, relicLevel, ECHO_BOSSES } from "./relics.js";
import { classSpells, spellRank } from "./spells.js";

/** (it. 1232) Bénédictions du jour déjà vécues (succès « Toutes les bénédictions du jour »), parmi celles qui existent. */
const blessingsSeenCount = (S) => DAY_MOD_KEYS.filter((k) => ((S.daily && S.daily.seen) || {})[k]).length;
/** Le plus de sorts appris par un même héros (0 à 3). */
const spellsBest = (S) => Math.max(0, ...CLASS_KEYS.map((c) => classSpells(c).filter((x) => spellRank(S, x.id) > 0).length));
/** Événements rares déjà vus (succès « Chasseur d’événements »), parmi ceux qui existent encore. */
const eventsSeenCount = (S) => Object.keys((S.stats && S.stats.eventsSeen) || {}).filter((id) => EVENTS[id]).length;

/** (it. 943) Sortes d'élites vaincues (succès « Tueur d'élites »), parmi celles qui existent encore. */
const affixesSeenCount = (S) => Object.keys((S.stats && S.stats.affixesSeen) || {}).filter((id) => ELITE_AFFIXES[id]).length;

/** Chroniques lues (annoncées), sans « Le ciel rallumé » qui suit la victoire finale. */
const chronRead = (S) => CHRONICLES.filter((c) => c.id !== "dawn" && S.story && S.story.read && S.story.read[c.id]).length;

const ULTIMATES = new Set(Object.values(TREES).flatMap((tree) => tree.flatMap((b) => b.talents.filter((t) => t.tier === 3).map((t) => t.id))));

/** (it. 3689) Espèces vaincues en chatoyant (it. 3686). */
/** (it. 3819) meilleure série de critiques d'affilée (game.js critChainStep), valeur abîmée comptée 0 */
const critChainBest = (S) => { const v = +(S.stats && S.stats.critChain); return Number.isFinite(v) && v > 0 ? Math.floor(v) : 0; };

export const shimmerKinds = (S) => { const c = S.stats && S.stats.shimmerSeen; return c && typeof c === "object" ? Object.values(c).filter((n) => +n > 0).length : 0; };
export const ACHIEVEMENTS = [
  { id: "FIRST_BOSS",      name: "Premier boss",       test: (S) => S.stats.bosses >= 1 },
  { id: "LEVEL_10",        name: "Niveau 10",          test: (S) => S.lvl >= 10 },
  { id: "FIRST_LEGENDARY", name: "Premier légendaire", test: (S) => S.stats.legendaries >= 1 },
  { id: "ZONE_10",         name: "Zone 10",            test: (S) => S.best >= 10 },
  { id: "ZONE_25",         name: "Zone 25",            test: (S) => S.best >= 25 },
  { id: "LEVEL_50",        name: "Niveau 50",          test: (S) => S.lvl >= 50 },
  { id: "ELITE_HUNTER",    name: "Chasseur d’élites (10)", test: (S) => (S.stats.elites || 0) >= 10 },
  { id: "FIRST_PURCHASE",  name: "Premier achat",      test: (S) => (S.stats.purchases || 0) >= 1 },
  { id: "TALENT_ULTIMATE", name: "Talent ultime",      test: (S) => Object.values(S.talents || {}).some((r) => Object.keys(r || {}).some((id) => ULTIMATES.has(id) && r[id] > 0)) },
  { id: "ASCENSION",       name: "Première ascension", test: (S) => (S.prestige?.count || 0) >= 1 },
  { id: "ASCENSION_5",     name: "Cinq ascensions",    test: (S) => (S.prestige?.count || 0) >= 5 },
  { id: "PET_FIRST",       name: "Premier familier",   test: (S) => Object.keys(S.pets?.owned || {}).length >= 1 },
  { id: "PETS_ALL",        name: "Ménagerie complète", test: (S) => PETS.every((p) => S.pets?.owned?.[p.id]) },
  { id: "PETS_MAX_10",     name: "Dresseur accompli (10 familiers au niveau maximum)", test: (S) => petsMaxed(S) >= 10 }, // (it. 4118)
  { id: "PETS_MAX_ALL",    name: "Ménagerie parfaite (tous les familiers au niveau maximum)", test: (S) => PETS.every((p) => +(S.pets?.owned?.[p.id]?.lvl) >= PET_MAX_LVL) }, // (it. 4145)
  { id: "WEEKLY_1",        name: "Défi relevé (un défi de la semaine accompli)", test: (S) => (+S.stats.weeklies || 0) >= 1 }, // (it. 4232)
  { id: "WEEKLY_4",        name: "Un mois de défis (4 défis de la semaine accomplis)", test: (S) => (+S.stats.weeklies || 0) >= 4 }, // (it. 4232)
  { id: "QUESTS_25",       name: "25 quêtes accomplies", test: (S) => (S.quests?.completed || 0) >= 25 },
  { id: "GOBLIN",          name: "Attrape-gobelin",    test: (S) => (S.stats.goblins || 0) >= 1 },
  { id: "POUPOUCE",        name: "Poupouce ?!",        desc: "Vaincre Poupouce, un monstre très rare qui laisse un objet légendaire.", test: (S) => (+S.stats.poupouce || 0) >= 1 }, // (it. 1576) monstre rare (data.js)
  { id: "BESTIARY_ALL",    name: "Bestiaire complet",  test: (S) => Object.keys(MONSTERS).every((k) => (S.bestiary?.[k] || 0) > 0) },
  { id: "SKILL_KEYSTONE",  name: "Clé de voûte",       desc: "Apprendre une clé de voûte dans les Compétences.", test: (S) => [...activeSkillSet(S)].some((id) => SKILL_TREE.nodes[id].kind === "keystone") },
  { id: "SKILL_100",       name: "100 compétences",    test: (S) => activeSkillSet(S).size - 1 >= 100 },
  // (it. 1136) grand graphe autour de la fleur : premier nœud, puis rempli (une voie par région, 258 nœuds)
  { id: "GRAPH_FIRST",     name: "Au-delà de la fleur", desc: "Apprendre un premier nœud du grand graphe, autour de la fleur des Compétences.", test: (S) => activeGraphSet(S).size > 0 },
  { id: "GRAPH_FULL",      name: "Le grand graphe accompli", test: (S) => activeGraphSet(S).size >= GRAPH_MAX_TAKE },
  { id: "FEATHER",         name: "Plume du vent",      desc: "Trouver une plume du vent, rare après une victoire : de la vitesse pour toujours.", test: (S) => (S.stats.feathers || 0) >= 1 },
  { id: "SHOOTING_STAR",   name: "Vœu exaucé (étoile filante)", test: (S) => (S.stats.stars || 0) >= 1 },
  { id: "SPEED_25",        name: "Rapide comme le vent (+25 % de vitesse)", test: (S) => (S.speed || 0) >= 25 },
  // (it. 1008) ou une panoplie déjà complétée : la tâche « … complètent la panoplie » remet aussitôt l'équipement d'avant
  // s'il était plus fort (it. 1007) ; les 4 pièces n'étaient alors jamais portées au moment du contrôle des succès
  { id: "FULL_SET",        name: "Panoplie complète (4 pièces)", test: (S) => Object.keys(S.setsDone || {}).length > 0 || Object.values(setCounts(S.equip || {})).some((n) => n >= 4) },
  { id: "MASTER_OF_ALL",   name: "Maître de tous les héros", test: (S) => CLASS_KEYS.every((c) => (S.stats.classes || []).includes(c)) },
  { id: "ALL_CLASSES",     name: "Polyvalent : jouer 3 héros", test: (S) => (S.stats.classes || []).length >= 3 },
  // Duo et héros (demande 17)
  { id: "DUO_FIRST",       name: "Premier duo",        test: (S) => !!S.partner },
  { id: "HEROES_10",       name: "Dix héros libérés",  test: (S) => (S.classesUnlocked || []).length >= 10 },
  { id: "EVENTS_ALL",      name: "Chasseur d’événements", test: (S) => eventsSeenCount(S) >= Object.keys(EVENTS).length },
  // (it. 1293) nom sans nombre : « Dix jours bénis » devenait faux à chaque nouvelle bénédiction (12 à l'it. 1292)
  { id: "BLESSINGS_ALL",   name: "Toutes les bénédictions du jour", test: (S) => blessingsSeenCount(S) >= DAY_MOD_KEYS.length }, // (it. 1232)
  { id: "ELITES_ALL",      name: "Tueur d’élites",     test: (S) => affixesSeenCount(S) >= Object.keys(ELITE_AFFIXES).length },
  { id: "PURE_HEART",      name: "Cœur pur",           desc: "Vaincre un boss qui maudit avec 100 % de pureté.", test: (S) => (S.stats.pureBoss || 0) > 0 },
  { id: "DUO_SYNERGY",     name: "Duo parfait",        desc: "Former un duo de deux héros qui partagent une synergie.", test: (S) => !!duoSynergy(S.cls, S.partner) },
  { id: "CHRONICLER",      name: "Chroniqueur",        test: (S) => chronRead(S) >= CHRONICLES.length - 1 },
  { id: "HEROES_ALL",      name: "Tous les héros libérés", test: (S) => CLASS_KEYS.every((c) => c === "warrior" || (S.classesUnlocked || []).includes(c)) },
  { id: "STARBREAKER",     name: "Le ciel rallumé",    desc: "Vaincre le Briseur d’Étoiles.", test: (S) => !!(S.story && S.story.won) }, // Briseur d'Étoiles vaincu
  { id: "ZONE_50",         name: "Zone 50",            test: (S) => S.best >= 50 },
  { id: "LEVEL_100",       name: "Niveau 100",         test: (S) => S.lvl >= 100 },
  { id: "KILLS_1000",      name: "Mille victoires",    test: (S) => (S.stats.kills || 0) >= 1000 },
  { id: "KILLS_10000",     name: "Dix mille victoires", test: (S) => (S.stats.kills || 0) >= 10000 },
  { id: "BOSSES_100",      name: "Tueur de boss (100)", test: (S) => (S.stats.bosses || 0) >= 100 },
  { id: "GOLD_VEINS_25",   name: "Orpailleur (25 filons épuisés)", test: (S) => (+S.stats.goldVeins || 0) >= 25 }, // (it. 4343) Carapace dorée
  { id: "PERFECT_BOSS_100", name: "Sans une égratignure (100 boss vaincus sans perdre un PV)", test: (S) => (+S.stats.perfectBoss || 0) >= 100 }, // (it. 4303)
  { id: "GOLD_MILLION",    name: "Millionnaire (1 M d’or gagnés)", test: (S) => (S.stats.goldTotal || 0) >= 1e6 },
  { id: "NUGGETS_25",      name: "Chercheur d’or (25 pépites)", test: (S) => (+S.stats.nuggets || 0) >= 25 }, // (it. 3442)
  { id: "PERFECT_10",      name: "Perfectionniste (10 objets parfaits)", test: (S) => (+S.stats.perfects || 0) >= 10 }, // (it. 3460)
  { id: "STREAK_100",      name: "Inarrêtable (100 victoires d’affilée)", test: (S) => (+S.stats.bestStreak || 0) >= 100 }, // (it. 3432)
  { id: "BESTIARY_TIERS_100", name: "Érudit (100 paliers du Bestiaire)", test: (S) => bestiaryTiersTotal(S) >= 100 }, // (it. 3512) paliers fêtés depuis l'it. 3506
  { id: "SURGE_25",        name: "Raz-de-marée (25 zones d’affilée)", test: (S) => (+S.stats.bestSurge || 0) >= 25 }, // (it. 3493) déferlement (events.js SURGE)
  { id: "JACKPOT_10",      name: "Main en or (10 jackpots)", test: (S) => (+S.stats.jackpots || 0) >= 10 }, // (it. 3412)
  { id: "SPEND_1B",        name: "Grand dépensier (1 milliard d’or dépensé)", test: (S) => (+S.stats.spent || 0) >= 1e9 }, // (it. 3393)
  { id: "SPELLS_1000",     name: "Mage de bataille (1 000 sorts lancés)", test: (S) => (+S.stats.spells || 0) >= 1000 },
  { id: "SPELLS_ALL3",     name: "Grimoire complet (les trois sorts d’un héros)", test: (S) => spellsBest(S) >= 3 },
  { id: "CRITS_10000",     name: "Lame affûtée (10 000 coups critiques)", test: (S) => (+S.stats.crits || 0) >= 10000 },
  { id: "BIG_HIT",         name: "Coup monstrueux (10 000 dégâts)", test: (S) => (S.stats.maxHit || 0) >= 10000 },
  { id: "PHOENIX",         name: "Renaissance (obtenir le phénix)", test: (S) => !!S.pets?.owned?.phoenix },
  { id: "DAILY_7",         name: "Fidèle : 7 jours d’affilée", test: (S) => (S.daily?.streak || 0) >= 7 },
  { id: "PLAY_10H",        name: "Compagnon de route (10 h de jeu)", test: (S) => (S.stats.playTime || 0) >= 36000 },
  { id: "REFORGE_10",      name: "Forgeron (10 reforges)", test: (S) => (S.stats.reforges || 0) >= 10 },
  { id: "FORGE_MAX_10",    name: "Maître de l’enclume (10 objets forgés à +10)", test: (S) => (+S.stats.forgeMax || 0) >= 10 }, // (it. 3582)
  { id: "EVENTS_10",       name: "Chanceux (10 événements rares)", test: (S) => (S.stats.events || 0) >= 10 },
  { id: "EVENTS_100",      name: "Témoin des prodiges (100 événements rares)", test: (S) => (S.stats.events || 0) >= 100 }, // (it. 3300)
  { id: "EVENT_COMBOS_10", name: "Prodige sur prodige (10 Double prodiges)", test: (S) => (+S.stats.eventCombos || 0) >= 10 }, // (it. 4029)
  { id: "CHEST",           name: "Chasseur de trésors (un coffre)", test: (S) => (S.stats.chests || 0) >= 1 },
  // (it. 1430) 50 coffres au trésor (la Pie et le Jour des trésors y aident)
  { id: "CHESTS_50",       name: "Pilleur de coffres (50 coffres)", test: (S) => (S.stats.chests || 0) >= 50 },
  // (it. 3668) coffre doré (un coffre sur 15, it. 3664) : ≈ un toutes les 9 à 10 h de jeu ; le premier fait découvrir la nouveauté
  { id: "GOLDEN_CHEST",    name: "Trésor doré (un coffre doré)", test: (S) => (+S.stats.goldenChests || 0) >= 1 },
  // (it. 3716) la suite : cinq coffres dorés (le premier est offert, puis ≈ un toutes les 9-10 h, au plus tard au 25e coffre) : ≈ deux jours de jeu
  { id: "GOLDEN_CHESTS_5", name: "Orfèvre (5 coffres dorés)", test: (S) => (+S.stats.goldenChests || 0) >= 5 },
  // (it. 3689) monstres chatoyants (it. 3686, un sur 400) : dix espèces différentes, un à deux jours de jeu
  { id: "SHIMMER_10",      name: "Œil chatoyant (10 espèces chatoyantes)", test: (S) => shimmerKinds(S) >= 10 },
  // (it. 3749) la suite, avec l'Aurore chatoyante et le bonus d'or de la collection (it. 3734, 3739) : 25 espèces sur 84
  { id: "SHIMMER_25",      name: "Prisme vivant (25 espèces chatoyantes)", test: (S) => shimmerKinds(S) >= 25 },
  // (it. 3819) série de critiques (it. 3814) : 20 d'affilée, ×18 à ×53 en 12 h selon le héros (simulate.js)
  { id: "CRIT_CHAIN_20",   name: "Déluge critique (20 critiques d’affilée)", test: (S) => critChainBest(S) >= 20 },
  // (it. 3907) la suite, objectif lointain : série record 35-45 en 12 h selon le héros (it. 3825)
  { id: "CRIT_CHAIN_50",   name: "Tempête critique (50 critiques d’affilée)", test: (S) => critChainBest(S) >= 50 },
  { id: "CODEX_HALF",      name: "Collectionneur (la moitié des objets)", test: (S) => { const c = codexCounts(S); return c.found * 2 >= c.total; } },
  { id: "CODEX_ALL",       name: "Grand collectionneur (tous les objets)", test: (S) => { const c = codexCounts(S); return c.found >= c.total; } },
  { id: "EXPEDITIONS_10",  name: "Explorateurs (10 expéditions)", test: (S) => (S.stats.expeditions || 0) >= 10 },
  { id: "CHAMPION",        name: "Tueur de champion", test: (S) => (S.stats.champions || 0) >= 1 },
  // (it. 1266) un objectif lointain après le premier champion (≈ 5000 monstres ; la quête de champion y aide)
  { id: "CHAMPIONS_25",    name: "Fléau des champions (25 champions)", test: (S) => (S.stats.champions || 0) >= 25 },
  // (it. 1395) 25 élites explosives vaincues (Bestiaire > Élites les compte)
  { id: "EXPLOSIVE_25",    name: "Démineur (25 explosifs)", test: (S) => affixWins(S.stats && S.stats.affixesSeen && S.stats.affixesSeen.explosive) >= 25 },
  { id: "COLOSSAL_25",     name: "Tombeur de colosses (25 colossaux)", test: (S) => affixWins(S.stats && S.stats.affixesSeen && S.stats.affixesSeen.colossal) >= 25 }, // (it. 1622)
  { id: "RELENTLESS_25",   name: "Plus acharné que lui (25 acharnés)", test: (S) => affixWins(S.stats && S.stats.affixesSeen && S.stats.affixesSeen.relentless) >= 25 }, // (it. 3239)
  { id: "HEXER_25",        name: "Briseur de maléfices (25 maléfiques)", test: (S) => affixWins(S.stats && S.stats.affixesSeen && S.stats.affixesSeen.hexer) >= 25 }, // (it. 3355)
  { id: "LAVISH_25",       name: "Chasseur de Prodigues (25 prodigues)", test: (S) => affixWins(S.stats && S.stats.affixesSeen && S.stats.affixesSeen.lavish) >= 25 }, // (it. 3547)
  { id: "FUGITIVE_25",     name: "Rattrapeur (25 fugitifs attrapés)", test: (S) => affixWins(S.stats && S.stats.affixesSeen && S.stats.affixesSeen.fugitive) >= 25 }, // (it. 3613)
  // (it. 3653) coup démesuré (≥ 10 fois les PV max) : ≈ 600 en 12 h de jeu, un objectif d'une journée
  { id: "SMASH_1000",      name: "Démolisseur (1 000 monstres pulvérisés)", test: (S) => (+(S.stats && S.stats.smashes) || 0) >= 1000 },
  { id: "POWERS_ALL",      name: "Tous les pouvoirs légendaires", test: (S) => Object.keys(S.powersSeen || {}).length >= POWERS.length },
  { id: "POTIONS_50",      name: "Alchimiste (50 potions bues)", test: (S) => (S.stats.potionsUsed || 0) >= 50 },
  { id: "UNLOCK_FIRST",    name: "Premier déblocage", test: (S) => Object.keys(S.unlocks || {}).length >= 1 },
  { id: "UNLOCK_ALL",      name: "Tout débloqué", test: (S) => UNLOCKS.every((u) => S.unlocks && S.unlocks[u.id]) },
  { id: "TAPS_1000",       name: "Mille clics (coups bonus)", test: (S) => (S.stats.taps || 0) >= 1000 },
  { id: "WORLD_TOUR",      name: "Tour du monde (toutes les zones)", test: (S) => Math.max(S.best, (S.prestige && S.prestige.bestRun) || 0) >= ZONES.length },
  // Reliques des boss majeurs (demande S, it. 583)
  { id: "RELIC_FIRST",     name: "Première relique",   test: (S) => RELIC_IDS.some((id) => hasRelic(S, id)) },
  { id: "RELICS_ALL",      name: "Les quatre reliques", test: (S) => RELIC_IDS.every((id) => hasRelic(S, id)) },
  { id: "RELIC_MAX",       name: "Relique parfaite (niveau 5)", test: (S) => RELIC_IDS.some((id) => relicLevel(S, id) >= RELIC_MAX_LV) },
  { id: "RELICS_MAX_ALL",  name: "Reliques parfaites (les quatre au niveau 5)", test: (S) => RELIC_IDS.every((id) => relicLevel(S, id) >= RELIC_MAX_LV) }, // (it. 4142)
  // (it. 803) échos des lieutenants au-delà du Rebord (zones 250, 300, 350) : battu = record au-delà de sa zone
  { id: "ECHO_FIRST",      name: "Écho dissipé",       desc: "Vaincre le premier écho d’un boss majeur (zone 250).", test: (S) => rec(S) > ECHO_BOSSES[0].zone },
  { id: "ECHOES_ALL",      name: "Les trois échos",    desc: "Vaincre les trois échos des boss majeurs (zones 250, 300 et 350).", test: (S) => rec(S) > ECHO_BOSSES[ECHO_BOSSES.length - 1].zone },
];

/** Identifiants des succès dont la condition est remplie. */
export const reachedAchievements = (S) => ACHIEVEMENTS.filter((a) => a.test(S)).map((a) => a.id);
/** Succès obtenus : atteints maintenant ou déjà obtenus un jour (S.achievements) ; une nouveauté (un 10e événement,
 *  de nouveaux objets…) ne retire jamais une étoile. Les identifiants inconnus (autre version) sont ignorés. */
export function earnedAchievements(S) {
  const out = new Set(reachedAchievements(S)), known = new Set(ACHIEVEMENTS.map((a) => a.id));
  for (const id of Array.isArray(S.achievements) ? S.achievements : []) if (known.has(id)) out.add(id);
  return out;
}

/**
 * Progression des succès chiffrés : [actuel, objectif] (affichée dans l'onglet Statistiques tant qu'ils
 * ne sont pas obtenus). Les succès « oui / non » n'en ont pas.
 */
const rec = (S) => Math.max(S.best, (S.prestige && S.prestige.bestRun) || 0);
export const ACH_PROGRESS = {
  EVENTS_ALL: (S) => [eventsSeenCount(S), Object.keys(EVENTS).length],
  BLESSINGS_ALL: (S) => [blessingsSeenCount(S), DAY_MOD_KEYS.length],
  CHAMPIONS_25: (S) => [S.stats.champions || 0, 25],
  CHESTS_50: (S) => [Math.min(50, S.stats.chests || 0), 50],
  EXPLOSIVE_25: (S) => [Math.min(25, affixWins(S.stats && S.stats.affixesSeen && S.stats.affixesSeen.explosive)), 25],
  COLOSSAL_25: (S) => [Math.min(25, affixWins(S.stats && S.stats.affixesSeen && S.stats.affixesSeen.colossal)), 25],
  RELENTLESS_25: (S) => [Math.min(25, affixWins(S.stats && S.stats.affixesSeen && S.stats.affixesSeen.relentless)), 25],
  LAVISH_25: (S) => [Math.min(25, affixWins(S.stats && S.stats.affixesSeen && S.stats.affixesSeen.lavish)), 25],
  FUGITIVE_25: (S) => [Math.min(25, affixWins(S.stats && S.stats.affixesSeen && S.stats.affixesSeen.fugitive)), 25],
  SMASH_1000: (S) => [Math.min(1000, +(S.stats && S.stats.smashes) || 0), 1000],
  SHIMMER_10: (S) => [Math.min(10, shimmerKinds(S)), 10],
  SHIMMER_25: (S) => [Math.min(25, shimmerKinds(S)), 25],
  CRIT_CHAIN_20: (S) => [Math.min(20, critChainBest(S)), 20],
  CRIT_CHAIN_50: (S) => [Math.min(50, critChainBest(S)), 50],
  GOLDEN_CHESTS_5: (S) => [Math.min(5, Math.max(0, Math.floor(+S.stats.goldenChests || 0))), 5],
  HEXER_25: (S) => [Math.min(25, affixWins(S.stats && S.stats.affixesSeen && S.stats.affixesSeen.hexer)), 25],
  ELITES_ALL: (S) => [affixesSeenCount(S), Object.keys(ELITE_AFFIXES).length],
  HEROES_10: (S) => [(S.classesUnlocked || []).length, 10],
  CHRONICLER: (S) => [chronRead(S), CHRONICLES.length - 1],
  HEROES_ALL: (S) => [new Set(["warrior", ...(S.classesUnlocked || [])]).size, CLASS_KEYS.length],
  LEVEL_10: (S) => [S.lvl, 10], LEVEL_50: (S) => [S.lvl, 50], LEVEL_100: (S) => [S.lvl, 100],
  ZONE_10: (S) => [rec(S), 10], ZONE_25: (S) => [rec(S), 25], ZONE_50: (S) => [rec(S), 50], WORLD_TOUR: (S) => [rec(S), ZONES.length],
  ELITE_HUNTER: (S) => [S.stats.elites || 0, 10],
  ASCENSION_5: (S) => [(S.prestige && S.prestige.count) || 0, 5],
  PETS_ALL: (S) => [Object.keys((S.pets && S.pets.owned) || {}).length, PETS.length],
  RELICS_MAX_ALL: (S) => [RELIC_IDS.filter((id) => relicLevel(S, id) >= RELIC_MAX_LV).length, RELIC_IDS.length], // (it. 4142)
  PETS_MAX_10: (S) => [Math.min(10, petsMaxed(S)), 10], // (it. 4118)
  PETS_MAX_ALL: (S) => [PETS.filter((p) => +(S.pets?.owned?.[p.id]?.lvl) >= PET_MAX_LVL).length, PETS.length], // (it. 4145)
  WEEKLY_4: (S) => [Math.min(4, Math.floor(+S.stats.weeklies || 0)), 4], // (it. 4232)
  QUESTS_25: (S) => [(S.quests && S.quests.completed) || 0, 25],
  BESTIARY_ALL: (S) => [Object.keys(MONSTERS).filter((k) => (S.bestiary && S.bestiary[k]) > 0).length, Object.keys(MONSTERS).length],
  SKILL_100: (S) => [Math.max(0, activeSkillSet(S).size - 1), 100],
  GRAPH_FULL: (S) => [activeGraphSet(S).size, GRAPH_MAX_TAKE],
  SPEED_25: (S) => [Math.floor(S.speed || 0), 25],
  MASTER_OF_ALL: (S) => [CLASS_KEYS.filter((c) => (S.stats.classes || []).includes(c)).length, CLASS_KEYS.length],
  ALL_CLASSES: (S) => [(S.stats.classes || []).length, 3],
  KILLS_1000: (S) => [S.stats.kills || 0, 1000], KILLS_10000: (S) => [S.stats.kills || 0, 10000],
  BOSSES_100: (S) => [S.stats.bosses || 0, 100],
  GOLD_VEINS_25: (S) => [Math.min(25, Math.floor(+S.stats.goldVeins || 0)), 25], // (it. 4343)
  PERFECT_BOSS_100: (S) => [Math.min(100, Math.floor(+S.stats.perfectBoss || 0)), 100], // (it. 4303)
  GOLD_MILLION: (S) => [Math.floor(S.stats.goldTotal || 0), 1e6],
  NUGGETS_25: (S) => [Math.min(25, +S.stats.nuggets || 0), 25],
  PERFECT_10: (S) => [Math.min(10, +S.stats.perfects || 0), 10],
  STREAK_100: (S) => [Math.min(100, +S.stats.bestStreak || 0), 100],
  BESTIARY_TIERS_100: (S) => [Math.min(100, bestiaryTiersTotal(S)), 100],
  SURGE_25: (S) => [Math.min(25, +S.stats.bestSurge || 0), 25],
  JACKPOT_10: (S) => [Math.min(10, +S.stats.jackpots || 0), 10],
  SPEND_1B: (S) => [Math.min(1e9, Math.floor(+S.stats.spent || 0)), 1e9],
  SPELLS_1000: (S) => [Math.floor(+S.stats.spells || 0), 1000],
  SPELLS_ALL3: (S) => [spellsBest(S), 3],
  CRITS_10000: (S) => [Math.floor(+S.stats.crits || 0), 10000],
  BIG_HIT: (S) => [Math.floor(S.stats.maxHit || 0), 10000],
  DAILY_7: (S) => [(S.daily && S.daily.streak) || 0, 7],
  PLAY_10H: (S) => [Math.floor((S.stats.playTime || 0) / 3600), 10],
  REFORGE_10: (S) => [S.stats.reforges || 0, 10],
  FORGE_MAX_10: (S) => [Math.min(10, +S.stats.forgeMax || 0), 10],
  EVENTS_10: (S) => [S.stats.events || 0, 10],
  EVENTS_100: (S) => [Math.min(100, S.stats.events || 0), 100],
  EVENT_COMBOS_10: (S) => [Math.min(10, +S.stats.eventCombos || 0), 10],
  CODEX_HALF: (S) => { const c = codexCounts(S); return [c.found, Math.ceil(c.total / 2)]; },
  CODEX_ALL: (S) => { const c = codexCounts(S); return [c.found, c.total]; },
  EXPEDITIONS_10: (S) => [S.stats.expeditions || 0, 10],
  POWERS_ALL: (S) => [Object.keys(S.powersSeen || {}).length, POWERS.length],
  POTIONS_50: (S) => [S.stats.potionsUsed || 0, 50],
  UNLOCK_ALL: (S) => [UNLOCKS.filter((u) => S.unlocks && S.unlocks[u.id]).length, UNLOCKS.length],
  TAPS_1000: (S) => [S.stats.taps || 0, 1000],
  ECHOES_ALL: (S) => [ECHO_BOSSES.filter((b) => rec(S) > b.zone).length, ECHO_BOSSES.length],
};

/** (it. 2294-2296) Succès chiffrés pas encore obtenus, avancés d'au moins `min` (0-1), du plus avancé au moins avancé :
 *  [[id, ratio]…]. Statistiques > Succès (les trois premiers ressortent) et astuce « presque obtenu ». */
export function nearAchievements(S, min = 0.5) {
  const reached = earnedAchievements(S), out = [];
  for (const a of ACHIEVEMENTS) {
    if (reached.has(a.id) || !ACH_PROGRESS[a.id]) continue;
    const p = ACH_PROGRESS[a.id](S);
    const r = p && p[1] > 0 ? Math.min(1, p[0] / p[1]) : 0;
    if (r >= min && r < 1) out.push([a.id, r]);
  }
  return out.sort((x, y) => y[1] - x[1]);
}
