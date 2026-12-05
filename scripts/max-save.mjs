// Sauvegarde « tout au maximum » (it. 1063) à partir de la fin de partie : 10 000+ victoires par monstre, collection,
// pouvoirs, panoplies, succès, héros, reliques au niveau 5, record 400. Pour voir les états que les sauvegardes de
// test n atteignent jamais (« (complet) » du Bestiaire restait en français, it. 1062).
// Usage : node --experimental-default-type=module scripts/max-save.mjs <dossier>/save.json
import fs from "node:fs";
const R = new URL("../src/renderer/game/", import.meta.url).href;
const { MONSTERS } = await import(R + "data.js");
const { CODEX_ENTRIES } = await import(R + "codex.js");
const { POWERS } = await import(R + "powers.js");
const { SET_KEYS } = await import(R + "sets.js");
const { ACHIEVEMENTS } = await import(R + "achievements.js");
const { BOSS_MECHANICS } = await import(R + "bosses.js"); // (it. 4359)
const { CLASSES } = await import(R + "classes.js");
const { RELIC_IDS } = await import(R + "relics.js");
const s = JSON.parse(fs.readFileSync(new URL("./fixtures/endgame-save.json", import.meta.url), "utf8"));
s.bestiary = Object.fromEntries(Object.keys(MONSTERS).map((k) => [k, 12345]));
s.codex = Object.fromEntries(CODEX_ENTRIES.map((e) => [e.key, 4]));
s.codexPerfect = Object.fromEntries(CODEX_ENTRIES.map((e) => [e.key, 1])); // (it. 3472) collection parfaite complète
// (it. 4021) POWERS est un tableau : Object.keys donnait « 0 », « 1 »… et aucun pouvoir n'était découvert (grille du Bestiaire jamais mesurée)
s.powersSeen = Object.fromEntries(POWERS.map((p) => [p.id, true]));
s.setsDone = Object.fromEntries(SET_KEYS.map((k) => [k, true]));
s.achievements = ACHIEVEMENTS.map((a) => a.id);
s.classesUnlocked = Object.keys(CLASSES);
s.relics = Object.fromEntries(RELIC_IDS.map((id) => [id, Date.now()]));
s.relicLv = Object.fromEntries(RELIC_IDS.map((id) => [id, 5]));
s.best = s.zone = 400; s.prestige.bestRun = 400;
s.lang = undefined;
// (it. 1137) grand graphe rempli (points en surplus compris) et choix des paliers de maîtrise : tous les paliers
// atteints (rang 420), option « b » partout (les plus longues dans certaines langues)
const { nextGraphNode } = await import(R + "skillgraph.js");
const { MASTERY_STEPS, MASTERY_ALT } = await import(R + "talents.js");
s.lvl = Math.max(s.lvl, 1200); s.skills.outer = [];
for (let id; (id = nextGraphNode(s));) s.skills.outer.push(id);
s.skills.graphSeen = s.skills.graphFullSeen = true;
for (const id of Object.keys(MASTERY_ALT)) { s.talents[s.cls][id] = 420; for (const at of MASTERY_STEPS) (s.masteryPicks ||= {})[id + ":" + at] = "b"; }
// (it. 1285) collections ajoutées depuis : tous les familiers (niveau 10), toutes les sortes d'élites, tous les événements
// rares, toutes les bénédictions vécues, et des compteurs à plusieurs chiffres (champions, élites)
const { PETS } = await import(R + "pets.js");
const { ELITE_AFFIXES } = await import(R + "data.js");
const { EVENTS } = await import(R + "events.js");
const { DAY_MOD_KEYS } = await import(R + "daymods.js");
s.pets.owned = Object.fromEntries(PETS.map((p) => [p.id, { lvl: 10, xp: 0 }]));
s.stats.affixesSeen = Object.fromEntries(Object.keys(ELITE_AFFIXES).map((k) => [k, 9999]));
// (it. 4359) boss vaincus par capacité (Bestiaire > Capacités des boss : « ✓ ×N »), au pire cas
s.stats.mechWins = Object.fromEntries(Object.keys(BOSS_MECHANICS).map((k) => [k, 99999]));
s.stats.events = 999999; s.stats.eventCombos = 99999; // (it. 4027) bulle des événements // (it. 3305) total vécu, pire cas du titre
s.stats.eventsSeen = Object.fromEntries(Object.keys(EVENTS).map((k) => [k, 9999])); // (it. 3296) comptes (×9 999 : le pire cas affiché)
s.daily.seen = Object.fromEntries(DAY_MOD_KEYS.map((k) => [k, 9999])); // (it. 3297) comptes de jours (pire cas)
s.stats.champions = 12345; s.stats.elites = Math.max(s.stats.elites || 0, 987654);
s.stats.poupouce = 4242; // (it. 1553) ligne « Poupouce vaincus » des Statistiques
// (it. 3490) Records : série et déferlement au pire cas
s.stats.bestStreak = 99999; s.stats.bestSurge = 9999;
// (it. 3583) Or et butin : objets forgés à +10 ; (it. 3630) Fugitifs attrapés (avant l'it. 3650, cette ligne était avalée par le commentaire ci-dessus)
s.stats.forgeMax = 99999; (s.stats.affixesSeen ||= {}).fugitive = 99999;
// (it. 3650) coups démesurés
s.stats.smashes = 9999999; s.stats.annihilations = 99999; s.stats.bestOverkill = 9.99e15; s.stats.critChain = 999; s.stats.recordPrizes = 99999;
// (it. 3868) quête « série de critiques » au pire cas (objectif plafonné à 60, 3 étoiles ; or, potions, œuf et une récompense spéciale : quatre au plus, comme le jeu) : absente des sauvegardes de test
if (s.quests && Array.isArray(s.quests.slots) && s.quests.slots.length) { const q0 = s.quests.slots[0]; s.quests.slots[0] = { ...q0, kind: "critchain", goal: 60, progress: 59, stars: 3, reward: { gold: 9.99e15, potions: 20, egg: true, shards: 3 } }; delete s.quests.slots[0].type; } s.stats.goldenChests = 99999; s.stats.chestsSinceGolden = 3; s.stats.shimmers = 99999; s.stats.petFinds = 99999; s.stats.shimmerSeen = Object.fromEntries(Object.keys(JSON.parse(JSON.stringify(s.bestiary || {}))).map((k) => [k, 9]));
s.prestige.lastRun = { best: 9999, time: 3600 * 99 + 59 * 60 }; // (it. 3499) Records : course précédente au pire cas
s.stats.grounded = 987654; // (it. 2567) ligne « Laissés au sol (sac plein) » des Statistiques
// (it. 2973) montants des suffixes prolongés (it. 2972 : Ud à Vg), parmi les plus larges : « 888.00Qid », « 888.00Sxd »,
// « 888.00Qad » (or, or gagné au total, plus gros coup ; une semaine de jeu en est à ≈ 2e39 d'or)
s.gold = 8.88e50; s.stats.goldTotal = 8.88e53; s.stats.maxHit = 8.88e47;
// (it. 4219) défi de la semaine presque accompli (la semaine en cours, à un près de son objectif)
{ const { weeklyFor, weekKey, localDayOf } = await import("../src/renderer/game/weekly.js");
  const day = localDayOf(Date.now()); s.weekly = { key: weekKey(day), n: weeklyFor(day).goal - 1, done: false }; }
fs.writeFileSync(process.argv[2], JSON.stringify(s));
console.log("ok", s.skills.outer.length + " nœuds", Object.keys(s.bestiary).length, CODEX_ENTRIES.length, POWERS.length, ACHIEVEMENTS.length);
