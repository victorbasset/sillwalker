// Simulation du jeu. Aucune référence au DOM ni au canvas : le rendu et
// l'interface s'abonnent aux événements émis (game.on("kill", ...)).
//
// Événements : log(msg), change(), spawn(mon), heroAttack({dmg,crit,mon,extra,first}),
// heroHurt({dmg}), dodge(), riposte({dmg}), potion({heal}), secondWind(),
// kill({mon,gold}), loot({item}), levelUp({lvl}), heroDown(), respawn(), classChange(),
// flee({mon}) (gobelin enfui), egg(), petLevel({pet}), petMax({pet}), questDone({quest}), ascend(),
// shield({amount}), absorb({amount}), minion({dmg}), event({id}), eventEnd({id}),
// feather({speed}), star(), starCaught({gold}), starMissed(), zoneUp({zone, record}),
// bossSkill({id}), telegraph(), smash({dmg}), bossShieldHit({amount}).
import { SKILL_GRAPH, takeGraphNode, nextGraphNode, graphSpendable, graphPointsFree, flowerComplete, GRAPH_MAX_TAKE, canTakeGraph, graphPathTo } from "./skillgraph.js";
import { RELICS, RELIC_IDS, DRONE, RELIC_POWER, RELIC_MAX_LV, hasRelic, majorBoss, relicLevel, relicPow } from "./relics.js";
/** Dégâts subis avec le Cœur de l'aube (sa protection grandit avec son niveau), 1 sans lui. */
const heartGuard = (S) => (hasRelic(S, "heart") ? 1 - (1 - RELIC_POWER.heartGuard) * relicPow(S, "heart") : 1);
import { itemName } from "../i18n/data.js";
import { openTabs, tabReady, eggsAllowed, fixQuestEgg, statsFull } from "./tabs.js";
import { takeNewChronicles, FINAL_BOSS, isFinalZone, storyWon } from "./story.js";
const JOURNEY_MAX = 120, JOURNEY_LEVELS = [10, 25, 50, 100, 250, 500, 1000, 2000, 5000];
// (it. 4097) grands paliers de victoires notés dans le Carnet de route (parmi KILL_STEPS : les plus ronds seulement, pour ne pas noyer le carnet)
export const JOURNEY_KILLS = [1000, 10000, 100000, 1e6, 1e7];
/** Record de zone noté au carnet : tous les 5 jusqu'à la zone 50, puis tous les 10. */
export const journeyZoneStep = (z) => z % (z <= 50 ? 5 : 10) === 0;
import { t as tx, txn, tr, fsp, colon, lc, csep, cend, wsp } from "../i18n/index.js";
import { codexRecord, SET_CODEX_BONUS, powersFound, CODEX_ENTRIES } from "./codex.js";
import { activeDayMod, dayModFor, DAY_MODS, DAY_MOD_KEYS, BLESSING_SEEN_BONUS } from "./daymods.js";
import {
  RARITIES, LEGENDARY, DROP_CHANCE, KILLS_PER_ZONE, ZONE_COUNT, MAX_PLUS, OFFLINE_CAP_S, LOG_SIZE, LOG_MERGE, ELITE, ELITE_AFFIXES, relentlessMul, affixWins, AFFIX_SEEN_BONUS, GOBLIN, POUPOUCE, MONSTERS,
  SLOT_KEYS, SLOTS, WALK_SPEED, MONSTER_SPEED, SPAWN_DIST, SPAWN_DELAY, SIM_STEP, BAG_MAX,
  CHAMPION,
} from "./data.js";
import {
  power, xpNeed, earlyPace, rollItem, rollRarity, sellValue, forgeCost, reforgeCost, rerollAffixes, levelUpItem, levelUpCost, heroStats, heroDps, upgradeDelta,
  zoneDef, zoneName, monsterBase, approachTime,
  itemScore,
} from "./rules.js";
import { CLASSES, classDef, CLASS_UNLOCK_ZONE, isClassUnlocked, canPartner, duoGuard } from "./classes.js";
import { TALENT_INDEX, cannotLearn, classTalents, talentPointsFree, TREES, branchSpent, MASTERIES, describeEffects, masteryMilestones, TIER_REQ, talentPointsSpent, VOIE_REQ, MASTERY_REQ } from "./talents.js";
import {
  CONSUMABLES, BUFF_EFFECTS, CHESTS, UPGRADES, BUFF_CAP_S, POTION_MAX, POTION_HEAL, POTION_THRESHOLD, POTION_COOLDOWN,
  SHOP_REFRESH_S, SHOP_SLOTS, consumablePrice, chestPrice, upgradePrice, rerollPrice,
  WORKSHOP, workshopPrice, eggPrice, DEAL_DISCOUNT,
} from "./shop.js";
import { POWERS, POWER_INDEX } from "./powers.js";
import { SETS, SET_KEYS, setCounts } from "./sets.js";
import { PET_INDEX, PET_MAX_LVL, PET_MAX_BONUS, EGG_CHANCE, DUPLICATE_XP, petXpNeed, rollPet, EXPEDITIONS, expeditionMin, EXPEDITION_FIND } from "./pets.js";
import { ASCEND_MIN_ZONE, CONSTELLATIONS, shardsFor, constellationCost, prestigeEffects } from "./prestige.js";
import { goblinCatchable, QUEST_SLOTS, QUEST_TEMPLATES, makeQuest, questDone, questGold, questRerollPrice , guildRank, guildRankName } from "./quests.js";
import { SKILL_TREE, canTakeSkill, ascensionSkillPoints, skillPointsFree, skillSpendable, activeSkillSet, skillPathTo } from "./skilltree.js";
import { HERALD_PARADE, EVENT_COMBO, EVENT_PITY, EVENTS, FEATHER, STAR, SPEED_CAP, CHEST, GOLDEN_CHEST, goldenChestIn, SHIMMER, SHARDFALL_CHANCE, NEST_CHANCE, HOARD_CHANCE, STARFALL_GAP, EVENT_SEEN_BONUS, GOBLIN_RUSH, PALE_MOON, SPRING, REGAL_MIN, PET_FEST, SKYFORGE_PLUS, GREAT_HUNT, JACKPOT, PERFECT_BOSS, STREAK, streakGold, HIT_RECORD, NUGGET, KILL_STEPS, SURGE, surgeGap } from "./events.js";
import { bossMechanics, bossName, bossGender, agreeDefeated, SCALES, FURY, CURSE, bossWear, BULWARK, TENACIOUS, VENOM, PURE_PARRIES, CHAINS, ASHES, ECLIPSE, SHARDS, FIREPROOF, GOLDSHELL, BOSS_MECHANICS, UNIQUE_MECHS, MECH_SEEN_BONUS, mechsBeaten } from "./bosses.js";
import { rand, rnd, pick, shuffled } from "./util.js";
import { monSkillOf } from "./monskills.js";
/** (it. 1854) Une compétence change la façon de se battre d'un monstre, pas sa force : un coup en plus (bond, piqué…)
 *  baisse d'autant son attaque de base (mêmes dégâts au total, plus marqués) ; ce qui empêche le héros de frapper (spores,
 *  gel d'une variante de givre) baisse d'autant ses PV (même durée de combat). Sans cela, chaque famille rendait le jeu
 *  plus dur (balance 12 h : −1,7 zone avec trois familles). */
/** (it. 1904) Espèces grégaires (dessin de base) : elles vont souvent par deux ou trois dans une série. */
export const PACK_ARTS = new Set(["wolf", "bat", "rat", "crow", "wasp", "harpy", "slime", "boar"]);

export function skillBalance(m, sk) {
  if (sk.mult) m.atk /= 1 + sk.mult * (sk.el === "fire" ? 1.2 : 1) * (m.interval || 1) / sk.every;
  // (it. 1863) rage : coups plus forts pendant un temps, autant d'attaque en moins
  if (sk.rage) m.atk /= 1 + (sk.rage.k - 1) * sk.rage.s / sk.every;
  // (it. 1856) accélération (hurlement) : autant de coups en plus, autant d'attaque en moins
  if (sk.haste) m.atk /= 1 + sk.haste.s * (1 / sk.haste.k - 1) / sk.every;
  // (it. 1855) se relever avec une part de ses PV : autant de PV en moins au départ
  if (sk.back) { m.hp = Math.max(1, Math.round(m.hp / (1 + sk.back))); m.max = m.hp; }
  let lost = 0; // part du combat où le héros ne frappe pas (ou au ralenti)
  if (sk.stun) lost += sk.stun / sk.every;
  if (sk.phase) lost += sk.phase / sk.every; // (it. 1857) intangible
  if (sk.slow) lost += 0.4 * sk.slow / sk.every; // (it. 1858) toile : attaques du héros 40 % plus lentes
  if (sk.freeze) lost += 0.4 * sk.freeze / sk.every; // (it. 1859) bloc de glace : gel
  if (sk.dodge) lost += 0.5 * sk.dodge / sk.every; // (it. 1864) vol erratique : un coup sur deux raté
  if (sk.hide) lost += sk.hide / sk.every; // (it. 1864) caché : hors d'atteinte
  if (sk.blind) lost += ECLIPSE.miss * sk.blind / sk.every; // (it. 1864) aveuglé : un coup sur deux raté
  // (it. 1886) venin (dard, toile de la veuve, racines pourries, variantes toxiques) et malédiction des variantes d'ombre :
  // jusqu'ici sans compensation (balance −0,8 zone en moyenne sur trois graines)
  if (sk.venom || sk.el === "poison") lost += 0.04;
  if (sk.el === "shadow") lost += 0.02;
  if (sk.guard) lost += sk.cut * sk.guard / sk.every; // (it. 1860) garde : part des dégâts bloqués
  if (sk.heal) lost += sk.heal * 0.5; // (it. 1860) soin (≈ la moitié en moyenne : il vient souvent avant la fin du combat)
  if (sk.curse) m.atk /= 1 + CURSE.hurt * sk.curse / sk.every; // (it. 1859) malédiction : 15 % de dégâts en plus, le temps qu'elle dure
  if (sk.el === "frost") lost += 0.4 * 1.5 / sk.every;
  if (lost > 0) { m.hp = Math.max(1, Math.round(m.hp * (1 - lost))); m.max = m.hp; }
}
/** (it. 1852) Nombre de monstres d'une nouvelle série : 7 à 13, en triangle autour de 10 (moyenne inchangée). */
export const zoneCount = () => Math.max(ZONE_COUNT.min, Math.min(ZONE_COUNT.max,
  Math.round(KILLS_PER_ZONE + (rand() + rand() - 1) * (ZONE_COUNT.max - KILLS_PER_ZONE + 0.5))));
import { freshState } from "./state.js";
import { fmt, fmtFull, durText, uH, uMin, dec, unit, fmtRound } from "./format.js";
import { BESTIARY_TIERS, BESTIARY_BONUS, bestiaryTiersTotal, SHIMMER_BONUS } from "./bestiary.js";
import { SPELL_INDEX, SPELL_MAX, classSpells, spellPrice, spellRank, spellValue, spellCd, spellScale, PARTNER_SPELL, pierceTargets, PIERCE_FALLOFF } from "./spells.js";
import { UNLOCK_INDEX, hasUnlock, unlockAvailable, nextUnlock, recordZone } from "./unlocks.js";
import { weeklyProgress, weeklyFor, localDayOf, weekKey } from "./weekly.js";

const TAP_DMG = 0.25, TAP_INTERVAL = 0.25; // coup bonus au clic sur le monstre

const AUTO_POTIONS = 5; // stock visé par l'achat automatique de potions

const UPGRADE_EPS = 0.005;
const BURN_TIME = 3;

/** Zone de départ après une ascension : 1 + bonus de La Route, sans dépasser 5 zones sous le record. */
export const ascendStartZone = (eff, best) => Math.max(1, Math.min(1 + (eff.startZone || 0), best - 5));

/** Pièces de panoplie gardées au plus par « vendre l'inutile » et la transmutation (voir uselessItems). */
const SET_KEEP_MAX = 6;

/** (it. 3650) Coup démesuré : dépassement des PV max par le dernier coup (en multiples des PV max). */
export const OVERKILL = { smash: 10, annihilate: 100 };

/** (it. 3720) Poids de la sorte d'élite demandée par une quête « Vaincre N élites X » en cours. */
export const PREY_QUEST_BOOST = 3;

/** (it. 3814) paliers fêtés de la série de critiques record */
export const CRIT_CHAIN_STEPS = [3, 5, 10, 20, 50, 100, 200, 500];

export class Game {
  constructor(state) {
    this.listeners = {};
    this.load(state || freshState());
  }

  /* ---------- Événements ---------- */
  on(type, fn) { (this.listeners[type] ||= []).push(fn); return () => this.off(type, fn); }
  off(type, fn) { this.listeners[type] = (this.listeners[type] || []).filter((f) => f !== fn); }
  emit(type, payload) { for (const fn of this.listeners[type] || []) fn(payload); }
  changed() { this._upgrade = null; this._upd = null; this.emit("change"); }

  load(state) {
    this.S = state;
    this._stats = null;
    this.R = { mode: "walk", hp: 0, mon: null, corpse: null, spawnT: 1, atkT: 0, scroll: 0, time: 0, deadT: 0, deaths: 0,
      legT: 0, legDur: 1, lineup: null, lineupZone: 0, firstHit: true, windUsed: false, potionCd: 0,
      events: {}, star: null, starT: STAR.minS + rand() * (STAR.maxS - STAR.minS), nugget: null, nuggetT: NUGGET.minS + rand() * (NUGGET.maxS - NUGGET.minS) };
    this.startLeg(1);
    this.R.hp = this.stats().hp;
    this.ensureQuests();
    this.changed();
  }

  /* ---------- Lecture ---------- */
  stats() { return (this._stats ||= heroStats(this.S)); }
  invalidateStats() { this._stats = null; this._upd = null; }
  classDef() { return classDef(this.S.cls); }
  zoneName(z = this.S.zone) { return zoneName(z); }
  zoneDef(z = this.S.zone) { return zoneDef(z); }
  xpNeed() { return xpNeed(this.S.lvl); }
  /** (it. 1054) mémorisé par objet jusqu'au prochain changement d'état, base = statistiques déjà en cache : chaque
      affichage du sac l'appelait plusieurs fois par objet (cases, objets inutiles, pièces gardées), et chaque appel
      recalculait deux fois les statistiques complètes du héros (Aventure : 27 ms par affichage, sac 7 ms). */
  upgradeDelta(it) {
    const m = (this._upd ||= new Map());
    if (m.has(it)) return m.get(it);
    const v = power(heroStats(this.S, { ...this.S.equip, [it.slot]: it })) / power(this.stats()) - 1;
    m.set(it, v);
    return v;
  }
  isUpgrade(it) { return this.upgradeDelta(it) > UPGRADE_EPS; }
  hasUpgrade() { return this.S.bag.some((it) => this.isUpgrade(it)); }
  /** Version mise en cache (recalculée après chaque changement d'état). */
  hasUpgradeCached() { return (this._upgrade ??= this.hasUpgrade()); }
  talentPointsFree() { return talentPointsFree(this.S); }
  /** Carnet de route (onglet Statistiques) : grandes étapes datées, gardées à l'ascension (120 au plus). */
  milestone(k, v) {
    const J = Array.isArray(this.S.journey) ? this.S.journey : (this.S.journey = []);
    J.push(v === undefined ? { t: Date.now(), k } : { t: Date.now(), k, v });
    if (J.length > JOURNEY_MAX) J.splice(0, J.length - JOURNEY_MAX);
  }
  // (it. 2322) une seule fois par niveau : à chaque ascension le niveau repart de 1 et « Niveau 10 / 25 / 50 / 100 » revenaient,
  // la moitié des 30 étapes affichées en fin de partie (chroniques, héros libérés, records noyés)
  noteLevels(from, to) {
    const J = Array.isArray(this.S.journey) ? this.S.journey : [];
    for (const l of JOURNEY_LEVELS) if (l > from && l <= to && !J.some((e) => e && e.k === "lvl" && e.v === l)) this.milestone("lvl", l);
  }
  bagFull() { return this.S.bag.length >= this.S.bagSize; }
  findBagItem(id) { return this.S.bag.find((i) => i.id === id) || null; }

  /* ---------- Parcours de la zone ----------
     Une zone = une série de monstres (7 à 13, zoneCount ; KILLS_PER_ZONE en moyenne) puis le boss. Le trajet entre deux
     combats est une « étape » (leg) : délai d'apparition + approche. */
  /** Monstres de la zone en cours, dans l'ordre (hors boss) : [{ type, elite }]. */
  lineup() {
    const R = this.R;
    if (!R.lineup || R.lineupZone !== this.S.zone) {
      const Z = zoneDef(this.S.zone);
      const dm = activeDayMod(this.S);
      // Les monstres de la zone sont tirés « comme des cartes » : tous passent avant qu'un type revienne.
      let deck = [], last = null, run = 0;
      const draw = () => {
        // (it. 1904, journée des monstres) espèces grégaires : un loup, un rat, une chauve-souris… vient souvent avec un ou
        // deux congénères (meute, nuée ; la bande les fait se déplacer ensemble, strip.js packSeed)
        if (last && run < 3 && PACK_ARTS.has(MONSTERS[last]?.art || last) && rand() < 0.35) { run++; return last; }
        run = 1;
        if (!deck.length) { deck = shuffled(Z.monsters); if (deck.length > 1 && deck[deck.length - 1] === last) deck.unshift(deck.pop()); }
        return (last = deck.pop());
      };
      // Première course : pas d'élite dans les toutes premières zones (ELITE.minZone), le joueur découvre d'abord
      // les monstres simples. Après une ascension, élites partout comme avant.
      const elitesHere = this.S.zone >= ELITE.minZone || (this.S.prestige.count || 0) > 0;
      const eliteMul = elitesHere ? (dm?.elite || 1) * (1 + (this.stats().elites || 0) / 100) : 0; // Appât des champions
      // (it. 1852, journée des monstres, demande de Victor : « plus ou moins de monstres dans une zone, au hasard »)
      // chaque série compte de 7 à 13 monstres, plus souvent autour de 10 (tirage en triangle) : même moyenne qu'avant
      // jamais plus courte que ce qui est déjà fait (série retirée au rechargement d'une partie en cours de zone)
      const count = Math.max(zoneCount(), Math.min(this.S.kills, ZONE_COUNT.max));
      R.lineup = Array.from({ length: count }, () => (rand() < GOBLIN.chance * (dm?.goblin || 1)
        ? { type: "goblin", elite: false, goblin: true }
        : (() => {
          const champion = this.S.zone >= CHAMPION.minZone && rand() < CHAMPION.chance * (dm?.champion || 1), elite = champion || rand() < ELITE.chance * eliteMul;
          const poupouce = !elite && this.S.zone >= POUPOUCE.minZone && rand() < POUPOUCE.chance * (dm?.poupouce || 1); // (it. 1586) Jour de Poupouce
          // (it. 1730, demande de Victor) Poupouce est un monstre à part : un chat blanc tacheté de noir (art.js)
          if (poupouce) return { type: "poupouce", elite: false, champion: false, affix: null, poupouce };
          // (it. 3635) un champion n'est jamais Fugitif : long à abattre, il filerait presque toujours avec son butin épique
          let affix = elite ? this.pickAffix() : null;
          for (let i = 0; champion && affix === "fugitive" && i < 20; i++) affix = this.pickAffix();
          // (it. 3686) monstre chatoyant (jamais une élite)
          return elite || rand() >= this.shimmerChance() ? { type: draw(), elite, champion, affix } : { type: draw(), elite, champion, affix, shimmer: true };
        })()));
      if ((R.events.bloodmoon || 0) > 0) this.bloodMoon(R.lineup, 0); // Lune de sang : la nouvelle série naît élite
      if ((R.events.goblinrush || 0) > 0) this.goblinRush(R.lineup, 0); // (it. 954) Ruée des gobelins
      if ((R.events.tourney || 0) > 0) this.tourney(R.lineup, 0); // (it. 3270) Défi des champions
      R.lineupZone = this.S.zone;
      R.bossPierced = 0; // nouvelle série : le boss de la zone n'a encore rien reçu
    }
    return R.lineup;
  }
  startLeg(spawnT) {
    const R = this.R;
    R.spawnT = spawnT;
    R.legT = 0;
    R.legDur = spawnT + SPAWN_DIST / (WALK_SPEED + MONSTER_SPEED);
  }
  /** Avancement (0..1) vers le prochain combat ; 1 pendant le combat. */
  legProgress() { return this.R.mode === "walk" ? Math.min(1, this.R.legT / this.R.legDur) : 1; }

  /**
   * Le journal est enregistré en texte déjà traduit : après un changement de langue, on
   * repart d'un journal neuf plutôt que de mélanger deux langues. (Ancienne sauvegarde : rien n'est effacé.)
   */
  syncLogLang(lang) {
    const S = this.S;
    if (S.logLang && S.logLang !== lang && S.log.length) { S.log = [tx("Langue changée : le journal reprend ici.")]; S.logT = [Date.now()]; }
    S.logLang = lang;
  }

  /**
   * Message qui peut se répéter souvent (défaites quand le héros bloque) : tant que la même ligne est
   * parmi les LOG_MERGE dernières du journal, elle devient « … (×N) » au lieu d'une nouvelle ligne.
   */
  logRepeat(msg) {
    const L = this.S.log, reps = (this.R.repLines ||= {}), rep = reps[msg]; // suivi par message (ils alternent)
    const at = rep ? L.indexOf(rep.text) : -1;
    if (at >= 0 && at < LOG_MERGE) {
      rep.n++;
      L[at] = rep.text = `${msg} (×${rep.n})`; this.logTimes()[at] = Date.now();
      this.emit("log", L[at]);
      return;
    }
    reps[msg] = { n: 1, text: msg };
    this.log(msg);
  }

  /**
   * Message qui remplace sa version précédente (même `key`) si elle est encore parmi les LOG_MERGE dernières
   * lignes : un familier qui gagne quatre niveaux d'un coup (expéditions ramenées au retour) n'écrit plus
   * « niveau 2 », « niveau 3 »… mais une seule ligne, la plus récente, en tête du journal.
   */
  logReplace(key, msg) {
    const L = this.S.log, last = (this.R.replLines ||= {}), at = last[key] != null ? L.indexOf(last[key]) : -1;
    if (at >= 0 && at < LOG_MERGE) { const T = this.logTimes(); L.splice(at, 1); T.splice(at, 1); } // heures alignées AVANT de couper
    last[key] = msg;
    this.log(msg);
  }

  /** (it. 1800) Heure de chaque ligne du journal (S.logT, parallèle à S.log ; null pour les lignes d'avant). */
  logTimes() {
    const S = this.S, L = S.log;
    if (!Array.isArray(S.logT)) S.logT = [];
    const T = S.logT;
    if (T.length > L.length) T.length = L.length;
    while (T.length < L.length) T.push(null);
    return T;
  }

  log(msg) {
    const L = this.S.log, T = this.logTimes();
    L.unshift(msg); T.unshift(Date.now());
    if (L.length > LOG_SIZE) { L.length = LOG_SIZE; T.length = LOG_SIZE; }
    this.emit("log", msg);
  }

  /* ---------- Simulation ---------- */
  /** Avance la simulation de `dt` secondes (découpées en petits pas). */
  advance(dt) {
    this._offline = false; // (it. 3463) filet : une absence interrompue par une erreur ne coupe pas la fête des objets parfaits pour toujours
    while (dt > 0) {
      const st = Math.min(dt, SIM_STEP);
      this.step(st);
      dt -= st;
    }
    this.autoClaimQuests();
  }

  tickBuffs(dt) {
    const B = this.S.buffs;
    for (const id in B) {
      if (B[id] <= 0) continue;
      B[id] -= dt;
      if (B[id] <= 0) {
        B[id] = 0;
        this.invalidateStats();
        const c = CONSUMABLES.find((x) => x.id === id);
        this.log((c ? c.name : id) + tx(" : effet terminé."));
        this.changed();
      }
    }
  }

  step(dt) {
    const R = this.R, hs = this.stats();
    R.time += dt;
    // (it. 2017) outil de mesure (mises en scène --stage, autotest) : R.devFreeze suspend la partie (ni combat, ni marche, ni
    // victoire) ; le temps continue, donc la vie de la file aussi. Jamais posé par le jeu lui-même.
    if (R.devFreeze) return;
    // Onglets débloqués au fur et à mesure (tabs.js) : vérifié une fois par seconde, annoncé par l'interface.
    if ((R.tabT = (R.tabT || 0) + dt) >= 1) { R.tabT = 0; const fresh = openTabs(this.S); if (fresh.includes("quests")) this.freshenQuests(); if (fresh.length) this.emit("tabOpen", { ids: fresh }); // (it. 1105) le grand graphe s'ouvre : annoncé une fois
      // (it. 1740) Statistiques ouvert tôt pour le Journal (it. 1729) : chiffres, succès et carnet de route arrivent à la zone 40,
      // annoncés une fois (pastille « new » de l'onglet et bulle)
      if (!this.S.statsFullSeen && statsFull(this.S)) { this.S.statsFullSeen = true; if (this.S.tabsOpen && this.S.tabsOpen.stats) { this.S.tabsOpen.stats = "new"; this.emit("statsFull"); } }
      // (it. 1117) déjà rempli (ancienne partie) : pas de « N points à y dépenser », l'annonce du graphe complet suit
      if (!this.S.skills.graphSeen && flowerComplete(this.S)) { this.S.skills.graphSeen = true; if ((this.S.skills.outer || []).length < GRAPH_MAX_TAKE) this.emit("graphOpen", { points: graphPointsFree(this.S) }); }
      // (it. 1117) grand graphe rempli (une voie par région) : annoncé une fois, les points suivants deviennent un bonus
      if (!this.S.skills.graphFullSeen && (this.S.skills.outer || []).length >= GRAPH_MAX_TAKE) { this.S.skills.graphFullSeen = true; this.emit("graphFull", {}); }
      const chron = takeNewChronicles(this.S, recordZone(this.S));
      if (chron.length) { for (const c of chron) this.milestone("chron", c.id); this.emit("chronicle", { ids: chron.map((c) => c.id) }); }
      // (it. 884) Grand intendant : aussi pendant un long combat de boss (avant, seulement après une victoire : œufs et
      // expéditions finies attendaient tant que le héros restait bloqué) ; il garde son propre délai de 5 s.
      this.autoPets(); }
    this.S.stats.playTime = (this.S.stats.playTime || 0) + dt;
    if (typeof this.S.runTime === "number") this.S.runTime += dt; // (it. 3498) durée de la course
    this.goldStepCheck();
    // (it. 3559) déferlement échu (zone suivante pas franchie à temps) : sa fin est dite tout de suite, pas au prochain passage de zone
    if (this.R.surge > 0 && this.R.surgeT != null && this.R.time - this.R.surgeT > surgeGap(this.stats().surge)) { this.surgeEnd(); this.R.surge = 0; this.R.surgeT = null; }
    this.tickBuffs(dt);
    if (R.potionCd > 0) R.potionCd -= dt;
    if (R.corpse) {
      R.corpse.t -= dt;
      R.corpse.mon.dist -= WALK_SPEED * dt;
      if (R.corpse.t <= 0) R.corpse = null;
    }
    this.tickEvents(dt);
    // (it. 1375) Source de vie : soin rapide, en marche comme en combat
    if ((R.events.spring || 0) > 0 && R.hp > 0) { const h0 = R.hp; R.hp = Math.min(hs.hp, R.hp + hs.hp * SPRING * dt); R.springHeal = (R.springHeal || 0) + R.hp - h0; }
    if (R.mode === "walk") {
      // La vitesse de déplacement accélère tout le trajet (apparition + approche).
      const mv = this.moveMul();
      R.scroll += WALK_SPEED * dt * mv;
      R.legT += dt * mv;
      R.hp = Math.min(hs.hp, R.hp + hs.hp * hs.regen / 100 * dt);
      // Cœur de l'aube : soigne aussi en marchant (relecture it. 638 : le texte promet « chaque seconde »)
      if (hasRelic(this.S, "heart")) R.hp = Math.min(hs.hp, R.hp + hs.hp * RELIC_POWER.heartRegen * relicPow(this.S, "heart") * dt);
      if (!R.mon) {
        R.spawnT -= dt * this.moveMul();
        if (R.spawnT <= 0) {
          R.mon = this.makeMonster(this.S.kills >= this.lineup().length); // (it. 1852) longueur de la série
          // Sort perçant (demandes H et R) : ce monstre a déjà été frappé dans la file ; il arrive blessé (jamais tué).
          const slot = !R.mon.boss && this.lineup()[this.S.kills];
          if (slot && slot.pierced > 0) { R.mon.hp -= Math.min(slot.pierced, R.mon.hp - 1); slot.pierced = 0; }
          if (R.mon.boss && R.bossPierced > 0) { R.mon.hp -= Math.min(R.bossPierced, R.mon.max * 0.25); R.bossPierced = 0; }
          // (it. 1242) Lune pâle : le monstre arrive affaibli (sa barre de vie le montre à moitié vide)
          if ((R.events.palemoon || 0) > 0) R.mon.hp = Math.max(1, Math.min(R.mon.hp, R.mon.max * PALE_MOON));
          this.emit("spawn", R.mon);
          if (R.mon.boss) this.charmSwap(R.mon);
        }
      } else {
        R.mon.age += dt;
        R.mon.dist -= (WALK_SPEED + MONSTER_SPEED) * dt * this.moveMul();
        if (R.mon.dist <= 0) {
          R.mon.dist = 0; R.mode = "fight"; R.atkT = 0.25;
          R.firstHit = true; R.windUsed = false; R.combo = 0; R.minionT = 0; R.hits = 0; R.frozen = 0; R.cursed = 0; R.silenced = 0; R.venomT = 0; R.chained = 0; R.eclipse = 0;
          R.spellT = {}; // sorts : premier lancer après une demi-recharge (pas tous d'un coup à l'arrivée)
          for (const sp of classSpells(this.S.cls)) if (spellRank(this.S, sp.id)) R.spellT[sp.id] = spellCd(sp, spellRank(this.S, sp.id)) * 0.5;
          // (le compagnon : ses recharges repartent aussi, décalées de 3/4)
          if (this.S.partner) for (const sp of classSpells(this.S.partner)) if (spellRank(this.S, sp.id)) R.spellT["p:" + sp.id] = spellCd(sp, spellRank(this.S, sp.id)) * 0.75;
          R.shield = hs.shield > 0 ? hs.hp * hs.shield / 100 : 0;
          if (R.shield > 0) this.emit("shield", { amount: R.shield });
        }
      }
    } else if (R.mode === "fight" && R.mon) {
      const m = R.mon;
      m.age += dt;
      // (it. 1309) venin d'une élite venimeuse (celui des boss s'écoule dans bossTick) : n'achève jamais le héros
      if (!m.boss && R.venomT > 0) {
        R.venomT -= dt;
        if (R.hp > 1) R.hp = Math.max(1, R.hp - hs.hp * VENOM.pct * dt);
        if (R.hp < hs.hp * POTION_THRESHOLD) this.drinkPotion(hs);
      }
      // (it. 1250) élite régénérante : regagne une part de sa vie chaque seconde
      // (it. 1256) comme la Régénération des boss : la brûlure et le poison l'empêchent de se soigner
      if (m.affix === "regen" && m.hp > 0 && m.hp < m.max && !(m.burnT > 0) && !(m.poisonT > 0)) {
        const before = m.hp; m.hp = Math.min(m.max, m.hp + m.max * ELITE_AFFIXES.regen.regen * dt);
        // (it. 1254) le soin se voit : un « +N » par seconde au plus (événement « monRegen »)
        m.regenAcc = (m.regenAcc || 0) + m.hp - before; m.regenT = (m.regenT || 0) + dt;
        if (m.regenT >= 1) { this.emit("monRegen", { amount: m.regenAcc }); m.regenAcc = 0; m.regenT = 0; }
      }
      // Attaques du héros
      if (R.frozen > 0) R.frozen -= dt;
      if (R.cursed > 0) R.cursed -= dt;
      if (R.chained > 0) R.chained -= dt; // (it. 1849) Chaînes du Geôlier : le héros ne frappe plus
      if (R.eclipse > 0) R.eclipse -= dt; // (it. 1849) Éclipse : la moitié de ses coups ratent (heroStrike)
      // (sorts, demande Q : accélération du héros et soin continu)
      if (R.hasteT > 0) R.hasteT -= dt;
      if (R.regenT > 0) { R.regenT -= dt; R.hp = Math.min(hs.hp, R.hp + hs.hp * (R.regenPct || 0) / 100 * dt); }
      R.atkT -= dt * ((R.events.frenzy || 0) > 0 ? 2 : 1) * (R.frozen > 0 ? 0.6 : 1) * (R.hasteT > 0 ? 1.5 : 1) * (R.chained > 0 ? 0 : 1);
      if (R.atkT <= 0) {
        R.atkT = 1 / (1 + hs.spd / 100);
        this.heroStrike(m, hs, R.firstHit, false);
        R.firstHit = false;
        if (m.hp <= 0) { this.killMonster(); return; }
        // (it. 1304) Écho des lames : la frappe double est garantie (le tirage reste fait : même suite de hasard)
        const dbl = hs.doubleShot > 0 && rand() < hs.doubleShot / 100;
        if (dbl || (R.events.echo || 0) > 0) {
          this.heroStrike(m, hs, false, true);
          if (m.hp <= 0) { this.killMonster(); return; }
        }
      }
      // Reliques (demande S) : le Drone stellaire tire ses missiles ; le Cœur de l'aube régénère.
      if (hasRelic(this.S, "heart")) {
        const before = R.hp;
        R.hp = Math.min(hs.hp, R.hp + hs.hp * RELIC_POWER.heartRegen * relicPow(this.S, "heart") * dt);
        // (it. 621) soin visible : cumulé, annoncé toutes les 3 s (la bande l'affiche en vert au-dessus du héros)
        R.heartAcc = (R.heartAcc || 0) + (R.hp - before); R.heartT = (R.heartT || 0) + dt;
        if (R.heartT >= 3) { if (R.heartAcc >= 1) this.emit("relicHeal", { amount: R.heartAcc }); R.heartAcc = 0; R.heartT = 0; }
      }
      if (hasRelic(this.S, "drone")) {
        R.droneT = (R.droneT ?? DRONE.every) - dt;
        if (R.droneT <= 0) {
          R.droneT += DRONE.every;
          // (it. 638, relecture) rempart et carapace des boss retiennent aussi les missiles, comme coups et sorts
          let dmg = (m.max * (m.boss ? DRONE.bossPct : DRONE.pct) + hs.atk * DRONE.atk) * relicPow(this.S, "drone") * this.bulwarkFactor(m);
          if (m.shell > 0) { const a = Math.min(m.shell, dmg); m.shell -= a; dmg -= a; }
          m.hp -= dmg; this.emit("droneShot", { dmg, mon: m });
          if (m.hp <= 0) { this.killMonster(); return; }
        }
      }
      // Sorts (demande D) : chacun se lance tout seul quand il est rechargé, en plus de l'attaque de base.
      if (R.silenced > 0) R.silenced -= dt; // Silence (échos) : les sorts attendent
      else if (this.castSpells(m, hs, dt)) return;
      // Brûlure, poison, serviteur
      // (it. 3383) boss Ignifugé : brûlure et poisons à moitié
      const dotK = m.mech && m.mech.includes("fireproof") ? FIREPROOF.keep : 1;
      if (m.burnT > 0) {
        const t = Math.min(dt, m.burnT);
        m.burnT -= dt;
        m.hp -= m.burnDps * t * dotK;
        if (m.hp <= 0) { this.killMonster(); return; }
      }
      if (m.poisonT > 0) {
        const t = Math.min(dt, m.poisonT);
        m.poisonT -= dt;
        m.hp -= hs.atk * hs.poison / 100 * m.poisonStacks * t * dotK;
        if (m.poisonT <= 0) m.poisonStacks = 0;
        if (m.hp <= 0) { this.killMonster(); return; }
      }
      // Poison des sorts (cumulable, demande Q)
      if (m.venomT > 0) {
        const t = Math.min(dt, m.venomT);
        m.venomT -= dt;
        m.hp -= (m.venomDps || 0) * t * dotK;
        if (m.venomT <= 0) m.venomDps = 0;
        if (m.hp <= 0) { this.killMonster(); return; }
      }
      // Compagnon du duo (demande 17) : frappe en continu ; un signal par seconde pour l'animation et le son.
      if (hs.duo > 0) {
        m.hp -= hs.atk * hs.duo / 100 * dt;
        R.duoT = (R.duoT || 0) + dt;
        if (R.duoT >= 1) { R.duoT -= 1; this.emit("partnerHit", { dmg: hs.atk * hs.duo / 100 }); }
        if (m.hp <= 0) { this.killMonster(); return; }
      }
      if (hs.minion > 0) {
        m.hp -= hs.atk * hs.minion / 100 * dt;
        R.minionT += dt;
        if (R.minionT >= 1) { R.minionT -= 1; this.emit("minion", { dmg: hs.atk * hs.minion / 100 }); }
        if (m.hp <= 0) { this.killMonster(); return; }
      }
      // (it. 3604) Fugitif : il se bat, mais s'enfuit s'il tient assez longtemps
      if (m.affix === "fugitive" && m.fleeT > 0 && !m.goblin) {
        // (it. 3605) prévenu 5 s avant : il reste un instant pour l'achever
        if (m.fleeT > 5 && m.fleeT - dt <= 5) this.emit("fleeSoon", { mon: m });
        m.fleeT -= dt;
        if (m.fleeT <= 0) { this.monsterFlees(); return; }
      }
      // Le gobelin doré ne se bat pas : il s'enfuit s'il survit assez longtemps.
      if (m.goblin) {
        m.fleeT -= dt;
        if (m.fleeT <= 0) this.monsterFlees();
        return;
      }
      // (it. 1958) impasse : un boss qui se régénère plus vite que le héros ne le blesse, contre un héros qui encaisse tout,
      // et le combat ne finissait jamais (dev-data, zone 57 : 10 min de jeu sans un PV perdu de part et d'autre, le héros ne
      // reculait jamais). Après 90 s de combat, le boss s'emporte (Fureur croissante) toutes les 10 s, sans plafond : l'un
      // des deux finit par tomber et la progression reprend (recul après deux défaites).
      // (it. 1959) tout monstre, pas seulement les boss : un élite « Régénérant » pouvait figer la partie de la même façon ;
      // hors boss, l'accélération est discrète (pas de mot de capacité de boss)
      m.fightT = (m.fightT || 0) + dt;
      // (it. 1964) dernier recours : 3 min du même combat (le serviteur du nécromancien encaissait tous les coups d'une
      // grenouille qui se régénérait : l'emportement n'y pouvait rien), le héros, épuisé, abandonne : compté comme une
      // défaite (recul après deux), la progression reprend
      if (m.fightT > 180) { this.log(tx("Épuisé par un combat sans fin, ton héros renonce.")); this.heroDown(); return; }
      if (m.fightT > 90) {
        m.wrathT = (m.wrathT ?? 0) - dt;
        if (m.wrathT <= 0) { m.wrathT = 10; m.interval *= FURY.speed; if (m.boss) { m.fury = (m.fury || 0) + 1; this.emit("bossSkill", { id: "fury", n: m.fury }); } }
      }
      // Capacités spéciales des boss
      if (m.boss && this.bossTick(m, hs, dt)) return;
      // (it. 1853) compétence du monstre (monskills.js) ; étourdi : il ne peut pas s'en servir
      if (m.skill && !(m.stunT > 0) && this.monSkillTick(m, hs, dt)) return;
      // Attaques du monstre (sorts, demande Q : étourdi, il n'attaque plus ; ralenti, deux fois moins vite)
      if (m.weakT > 0) m.weakT -= dt;
      if (m.slowT > 0) m.slowT -= dt;
      if (m.stunT > 0) m.stunT -= dt;
      else m.t -= dt * (m.slowT > 0 ? 0.5 : 1) / (m.hasteT > 0 ? m.hasteK : 1); // (it. 1856) hurlement : plus rapide
      if (m.hasteT > 0) m.hasteT -= dt;
      if (m.t <= 0) {
        m.t = m.interval;
        if (this.monsterAttack(m, hs, 1)) return;
      }
    } else if (R.mode === "dead") {
      R.deadT -= dt;
      if (R.deadT <= 0) { R.hp = hs.hp; R.mode = "walk"; this.startLeg(1); this.emit("respawn"); }
    }
  }

  /** Un coup du monstre (mult > 1 : coup spécial). Renvoie true si le combat est fini. */
  monsterAttack(m, hs, mult) {
    const R = this.R;
    if (hs.dodge > 0 && rand() < hs.dodge / 100) { this.emit("dodge"); return false; }
    // (it. 3199) élite acharnée : jusqu'à +60 % de dégâts quand sa vie baisse (proportionnel à la vie perdue)
    let dmg = m.atk * relentlessMul(m) * (m.rageT > 0 ? m.rageK : 1) * mult * rnd(0.85, 1.15) * 40 / (40 + hs.def) * (R.cursed > 0 ? 1 + CURSE.hurt : 1) * ((R.events.ward || 0) > 0 ? 0.5 : 1) * (m.weakT > 0 ? 0.7 : 1) * heartGuard(this.S) * (1 - duoGuard(this.S)); // (it. 1515 : compagnon qui encaisse) Malédiction : plus de dégâts subis ; Voile protecteur : moitié moins
    if (hs.thorns > 0) {
      m.hp -= dmg * hs.thorns / 100;
      if (m.hp <= 0) { this.killMonster(); return true; }
    }
    if (R.shield > 0) {
      const absorbed = Math.min(R.shield, dmg);
      R.shield -= absorbed; dmg -= absorbed;
      this.emit("absorb", { amount: absorbed });
    }
    R.hp -= dmg;
    // (it. 4302) un boss qui touche le héros ne donne plus de victoire parfaite
    if (dmg > 0) m.touched = true;
    if (dmg > 0) this.emit(mult > 1 ? "smash" : "heroHurt", { dmg });
    if (m.affix === "vampiric" && dmg > 0) m.hp = Math.min(m.max, m.hp + dmg * ELITE_AFFIXES.vampiric.lifesteal);
    // (it. 1309) élite venimeuse : le venin des boss (même durée, réduit par la pureté)
    if (m.affix === "venomous" && dmg > 0 && !(R.venomT > 0) && rand() < ELITE_AFFIXES.venomous.venom.chance) {
      const d = VENOM.s * (1 - (hs.purity || 0) / 100);
      if (d > 0.05) { R.venomT = d; this.emit("bossSkill", { id: "venom" }); } else this.emit("bossSkill", { id: "venomBlocked" });
    }
    // (it. 3338) élite maléfique : la malédiction des boss (même durée, réduite par la pureté)
    if (m.affix === "hexer" && dmg > 0 && !(R.cursed > 0) && rand() < ELITE_AFFIXES.hexer.hex.chance) {
      const d = CURSE.s * (1 - (hs.purity || 0) / 100);
      if (d > 0.05) { R.cursed = d; this.emit("bossSkill", { id: "curse" }); } else this.emit("bossSkill", { id: "curseBlocked" });
    }
    if (m.affix === "frosty" && dmg > 0 && rand() < ELITE_AFFIXES.frosty.freeze.chance) { // gel : attaques du héros ralenties
      R.frozen = Math.max(R.frozen || 0, ELITE_AFFIXES.frosty.freeze.s);
      this.emit("bossSkill", { id: "frost" });
    }
    if (dmg > 0 && m.mech && m.mech.includes("drain")) m.hp = Math.min(m.max, m.hp + dmg * 0.4);
    if (hs.riposte > 0 && R.hp > 0 && rand() < hs.riposte / 100) {
      const rd = hs.atk * 0.5;
      m.hp -= rd;
      this.emit("riposte", { dmg: rd });
      if (m.hp <= 0) { this.killMonster(); return true; }
    }
    if (R.hp > 0 && R.hp < hs.hp * POTION_THRESHOLD) this.drinkPotion(hs);
    if (R.hp <= 0) {
      if (hs.secondWind && !R.windUsed) {
        R.windUsed = true;
        R.hp = hs.hp * 0.3;
        this.emit("secondWind");
      } else { this.heroDown(); return true; }
    }
    return false;
  }

  /** (it. 1853) Compétence d'un monstre ordinaire (monskills.js) : annonce (« tell »), puis effet. True : combat fini. */
  monSkillTick(m, hs, dt) {
    const sk = m.skill, R = this.R;
    if (m.phaseT > 0) m.phaseT -= dt; // (it. 1857) spectre intangible
    if (m.rageT > 0) m.rageT -= dt; // (it. 1863) rage de l'orc
    if (m.dodgeT > 0) m.dodgeT -= dt; // (it. 1864) vol erratique de la guêpe
    // (it. 1864) embuscade (lézard), fouissement (ver) : caché tant que phaseT court, puis il surgit et frappe
    if (m.ambush && !(m.phaseT > 0)) {
      m.ambush = false;
      this.emit("monSkill", { id: sk.id, el: sk.el, phase: "out", mon: m });
      if (this.monsterAttack(m, hs, sk.mult * (sk.el === "fire" ? 1.2 : 1))) return true;
      this.elementHit(sk.el, hs);
    }
    if (m.guardT > 0) { // (it. 1860) garde (carapace, parade) ; à la fin d'une parade, la riposte
      m.guardT -= dt;
      if (m.guardT <= 0 && m.riposte) { m.riposte = false; this.emit("monSkill", { id: "riposte", el: sk.el, phase: "go", mon: m }); if (this.monsterAttack(m, hs, sk.mult)) return true; }
    }
    // (it. 1955) compétences réfléchies : le sylvain garde son Enracinement (soin) tant qu'il a plus de 70 % de ses PV ; le
    // cultiste ne se sacrifie pas sous 15 % (il en mourrait presque) : la compétence attend, prête, le bon moment
    const hpR = m.max > 0 ? m.hp / m.max : 1;
    if (m.skillT <= sk.tell + 0.05 && ((sk.heal && hpR > 0.7) || (sk.self && hpR < 0.15))) { m.skillT = sk.tell + 0.3; return false; }
    const before = m.skillT;
    m.skillT -= dt * (m.slowT > 0 ? 0.5 : 1);
    if (before > sk.tell && m.skillT <= sk.tell) this.emit("monSkill", { id: sk.id, el: sk.el, phase: "tell", mon: m });
    if (m.skillT > 0) return false;
    m.skillT = sk.every * rnd(0.8, 1.2); // (it. 1884) rythme irrégulier : un monstre n'est pas une horloge (même moyenne)
    this.emit("monSkill", { id: sk.id, el: sk.el, phase: "go", mon: m });
    R.skillsSeen = (R.skillsSeen || 0) + 1; // (it. 1887) pour l'astuce des compétences (hints.js)
    switch (sk.id) {
      case "leap": { // Gluants : bond sur le héros
        if (this.monsterAttack(m, hs, sk.mult * (sk.el === "fire" ? 1.2 : 1))) return true;
        this.elementHit(sk.el, hs);
        break;
      }
      case "dive": { // (it. 1854) Chauves-souris : piqué ; le vampire boit une part du sang versé
        const h0 = R.hp;
        if (this.monsterAttack(m, hs, sk.mult * (sk.el === "fire" ? 1.2 : 1))) return true;
        if (sk.drain && h0 > R.hp) m.hp = Math.min(m.max, m.hp + (h0 - R.hp) * sk.drain);
        this.elementHit(sk.el, hs);
        break;
      }
      case "reassemble": break; // (it. 1855) squelettes : déclenché à leur chute (killMonster), pas à la minuterie
      case "roots": { // (it. 1857) Plantes : le héros enlacé ne frappe plus ; la plante se nourrit
        R.chained = Math.max(R.chained || 0, sk.stun);
        m.hp = Math.min(m.max, m.hp + m.max * sk.regen);
        this.elementHit(sk.el, hs);
        break;
      }
      case "scream": { // (it. 1857) Mandragore : étourdit et réduit au silence (plus de sorts)
        R.chained = Math.max(R.chained || 0, sk.stun);
        R.silenced = Math.max(R.silenced || 0, sk.silence);
        break;
      }
      case "phase": { // (it. 1857) Spectres : intangibles, les coups du héros les traversent (heroStrike)
        m.phaseT = sk.phase;
        break;
      }
      case "chomp": case "bomb": // (it. 1865) Mimiques (claquement), gobelins pillards (bombe) : un gros coup
      case "charge": // (it. 1863) Sangliers : charge (un gros coup, esquivable)
      case "tongue": // (it. 1862) Crapauds : coup de langue (même règle qu'une boule de feu : un coup, puis l'élément)
      case "fireball": { // (it. 1858) Diablotins : boule de feu lancée de loin (même coup, esquivable)
        if (this.monsterAttack(m, hs, sk.mult * (sk.el === "fire" ? 1.2 : 1))) return true;
        this.elementHit(sk.el, hs);
        break;
      }
      case "swarm": { // (it. 1858) Rats : trois morsures rapides (chacune esquivable), puis l'élément (peste : poison)
        for (let i = 0; i < sk.bites; i++) if (this.monsterAttack(m, hs, sk.mult / sk.bites)) return true;
        this.elementHit(sk.el, hs);
        break;
      }
      case "pollen": // (it. 1865) Champignons errants : pollen, le héros engourdi frappe moins vite (comme la toile)
      case "roar": // (it. 1863) Ours : rugissement, le héros intimidé frappe moins vite (même effet que la toile)
      case "web": { // (it. 1858) Araignées : toile, attaques du héros ralenties ; la veuve noire mord (venin)
        R.frozen = Math.max(R.frozen || 0, sk.slow);
        if (sk.venom) {
          const d = sk.venom * (1 - (hs.purity || 0) / 100);
          if (d > 0.05) { R.venomT = Math.max(R.venomT || 0, d); this.emit("bossSkill", { id: "venom" }); } else this.emit("bossSkill", { id: "venomBlocked" });
        }
        this.elementHit(sk.el, hs);
        break;
      }
      case "tombcurse": { // (it. 1859) Momies : malédiction (la pureté la raccourcit, comme celle des boss)
        const d = sk.curse * (1 - (hs.purity || 0) / 100);
        if (d > 0.05) { R.cursed = Math.max(R.cursed || 0, d); this.emit("bossSkill", { id: "curse" }); } else this.emit("bossSkill", { id: "curseBlocked" });
        break;
      }
      case "boulder": { // (it. 1859) Yétis : bloc de glace (esquivable) qui gèle le héros
        if (this.monsterAttack(m, hs, sk.mult)) return true;
        R.frozen = Math.max(R.frozen || 0, sk.freeze);
        break;
      }
      case "breath": case "strike": // (it. 1862) Wyvernes (souffle), serpents (frappe éclair) : plusieurs coups rapides
      case "feathers": { // (it. 1859) Harpies : rafale de plumes, chacune esquivable
        for (let i = 0; i < sk.bites; i++) if (this.monsterAttack(m, hs, sk.mult / sk.bites)) return true;
        this.elementHit(sk.el, hs);
        break;
      }
      case "flare": { // (it. 1860) Élémentaires de feu : explosion
        if (this.monsterAttack(m, hs, sk.mult)) return true;
        this.elementHit(sk.el, hs);
        break;
      }
      case "shell": case "parry": { // (it. 1860) garde : dégâts reçus réduits (bulwarkFactor) ; la parade finit en riposte
        m.guardT = sk.guard; m.guardCut = sk.cut; m.riposte = sk.id === "parry";
        break;
      }
      case "rootdeep": { // (it. 1860) Sylvains : se nourrissent du sol ; le pourri empoisonne
        m.hp = Math.min(m.max, m.hp + m.max * sk.heal);
        if (sk.venom) {
          const d = sk.venom * (1 - (hs.purity || 0) / 100);
          if (d > 0.05) { R.venomT = Math.max(R.venomT || 0, d); this.emit("bossSkill", { id: "venom" }); } else this.emit("bossSkill", { id: "venomBlocked" });
        }
        break;
      }
      case "rage": { // (it. 1863) Orcs : rage, coups plus forts quelques secondes (monsterAttack : m.rageK)
        m.rageT = sk.rage.s; m.rageK = sk.rage.k;
        break;
      }
      case "sacrifice": { // (it. 1864) Cultistes : magie de sang (se blessent, puis frappent fort)
        m.hp = Math.max(1, m.hp - m.max * sk.self);
        if (this.monsterAttack(m, hs, sk.mult * (sk.el === "fire" ? 1.2 : 1))) return true;
        this.elementHit(sk.el, hs);
        break;
      }
      case "flutter": { m.dodgeT = sk.dodge; break; } // (it. 1864) Guêpes : vol erratique (heroStrike)
      case "shock": { // (it. 1864) Méduses : décharge, le héros secoué ne frappe plus
        if (this.monsterAttack(m, hs, sk.mult * (sk.el === "fire" ? 1.2 : 1))) return true;
        R.chained = Math.max(R.chained || 0, sk.stun);
        this.elementHit(sk.el, hs);
        break;
      }
      case "ambush": case "burrow": { m.phaseT = sk.hide; m.ambush = true; break; } // (it. 1864) caché, puis surgit (plus haut)
      case "peck": { // (it. 1864) Corbeaux : bec à l'œil, le héros aveuglé rate la moitié de ses coups
        if (this.monsterAttack(m, hs, sk.mult)) return true;
        R.eclipse = Math.max(R.eclipse || 0, sk.blind);
        this.elementHit(sk.el, hs);
        break;
      }
      case "pickpocket": { // (it. 1865) Bandits : coup et vol d'un peu d'or (rendu à leur chute : killMonster)
        if (this.monsterAttack(m, hs, sk.mult)) return true;
        const take = Math.min(this.S.gold, Math.round(m.gold * sk.steal));
        if (take > 0) { this.S.gold -= take; m.stolen = (m.stolen || 0) + take; this.emit("goldStolen", { amount: take }); }
        break;
      }
      case "thrust": { // (it. 1865) Chevaliers errants : l'estoc traverse le bouclier (mis de côté le temps du coup)
        const sh = R.shield || 0; R.shield = 0;
        const end = this.monsterAttack(m, hs, sk.mult);
        if (R.shield === 0) R.shield = sh;
        if (end) return true;
        break;
      }
      case "howl": { // (it. 1856) Loups : hurlement, puis attaques plus rapides quelques secondes
        m.hasteT = sk.haste.s; m.hasteK = sk.haste.k;
        this.elementHit(sk.el, hs);
        break;
      }
      case "slam": { // (it. 1856) Golems : coup de poing lourd (esquivable : monsterAttack tire l'esquive du héros)
        if (this.monsterAttack(m, hs, sk.mult * (sk.el === "fire" ? 1.2 : 1))) return true;
        this.elementHit(sk.el, hs);
        break;
      }
      case "sting": { // (it. 1855) Scorpions : dard empoisonné (la pureté le raccourcit), puis l'élément de la variante
        if (this.monsterAttack(m, hs, sk.mult * (sk.el === "fire" ? 1.2 : 1))) return true;
        const d = sk.venom * (1 - (hs.purity || 0) / 100);
        if (d > 0.05) { R.venomT = Math.max(R.venomT || 0, d); this.emit("bossSkill", { id: "venom" }); } else this.emit("bossSkill", { id: "venomBlocked" });
        if (sk.el !== "poison") this.elementHit(sk.el, hs);
        break;
      }
      case "pinch": { // (it. 1863) Scarabées : coup, puis le héros coincé ne frappe plus
        if (this.monsterAttack(m, hs, sk.mult * (sk.el === "fire" ? 1.2 : 1))) return true;
        R.chained = Math.max(R.chained || 0, sk.stun);
        break;
      }
      case "gaze": // (it. 1862) Tyrannœils : regard pétrifiant (le héros ne frappe plus, comme sous les spores)
      case "spores": { // (it. 1854) Champignards : nuage de spores, le héros étourdi ne frappe plus
        R.chained = Math.max(R.chained || 0, sk.stun);
        this.elementHit(sk.el, hs);
        break;
      }
    }
    return false;
  }

  /** (it. 1853) Effet de l'élément d'une variante (monskills.js, ELEMENT_TEXT) après sa compétence. */
  elementHit(el, hs) {
    const R = this.R;
    if (el === "frost") { R.frozen = Math.max(R.frozen || 0, 1.5); this.emit("bossSkill", { id: "frost" }); }
    else if (el === "poison") {
      const d = 1.5 * (1 - (hs.purity || 0) / 100); // la pureté (Talisman de pureté…) le raccourcit, comme le venin des boss
      if (d > 0.05) { R.venomT = Math.max(R.venomT || 0, d); this.emit("bossSkill", { id: "venom" }); } else this.emit("bossSkill", { id: "venomBlocked" });
    } else if (el === "shadow") {
      const d = 2 * (1 - (hs.purity || 0) / 100);
      if (d > 0.05) { R.cursed = Math.max(R.cursed || 0, d); this.emit("bossSkill", { id: "curse" }); } else this.emit("bossSkill", { id: "curseBlocked" });
    }
  }

  /** Capacités du boss (voir bosses.js). Renvoie true si le combat est fini. */
  bossTick(m, hs, dt) {
    const mech = m.mech || [];
    if (mech.includes("enrage") && !m.enraged && m.hp < m.max * 0.3) {
      m.enraged = true; m.interval *= 0.6; m.atk *= 1.2;
      this.emit("bossSkill", { id: "enrage" });
    }
    if (mech.includes("shell") && !m.shelled && m.hp < m.max * 0.5) {
      m.shelled = true; m.shell = m.max * 0.25;
      this.emit("bossSkill", { id: "shell" });
    }
    if (mech.includes("regen") && !(m.burnT > 0) && !(m.poisonT > 0) && m.hp < m.max) {
      m.hp = Math.min(m.max, m.hp + m.max * 0.02 * dt);
    }
    if (mech.includes("silence")) { // (it. 644) échos : plus de sorts pendant 4 s, toutes les 15 s
      m.silT = (m.silT ?? 6) - dt;
      if (m.silT <= 0) { m.silT = 15; this.R.silenced = 4; this.emit("bossSkill", { id: "silence" }); }
    }
    if (mech.includes("frost")) {
      m.frostT = (m.frostT ?? 5) - dt;
      if (m.frostT <= 0) { m.frostT = 7; this.R.frozen = 3; this.emit("bossSkill", { id: "frost" }); }
    }
    if (mech.includes("venom")) { // (it. 878) Venin : traverse défense et bouclier, n'achève jamais le héros
      m.venomT = (m.venomT ?? VENOM.first) - dt;
      if (m.venomT <= 0) {
        m.venomT = VENOM.every;
        // (it. 879) Pureté (Talisman de pureté, Phalène pâle, talent) : venin raccourci, voire repoussé
        const d = VENOM.s * (1 - (hs.purity || 0) / 100);
        if (d > 0.05) { this.R.venomT = d; this.emit("bossSkill", { id: "venom" }); }
        else this.emit("bossSkill", { id: "venomBlocked" });
      }
      if (this.R.venomT > 0) {
        this.R.venomT -= dt;
        // (it. 4379, relecture de code) des PV perdus au venin du boss : plus de victoire parfaite
        if (this.R.hp > 1) { this.R.hp = Math.max(1, this.R.hp - hs.hp * VENOM.pct * dt); m.touched = true; }
        if (this.R.hp < hs.hp * POTION_THRESHOLD) this.drinkPotion(hs);
      }
    }
    if (mech.includes("curse")) {
      m.curseT = (m.curseT ?? CURSE.first) - dt;
      if (m.curseT <= 0) {
        m.curseT = CURSE.every;
        // Pureté (pouvoir « Talisman de pureté ») : malédiction raccourcie, voire évitée
        const d = CURSE.s * (1 - (hs.purity || 0) / 100);
        if (d > 0.05) { this.R.cursed = d; this.emit("bossSkill", { id: "curse" }); }
        else this.emit("bossSkill", { id: "curseBlocked" }); // le Talisman de pureté a joué : le montrer
      }
    }
    if (mech.includes("fury") && (m.fury || 0) < FURY.max) {
      m.furyT = (m.furyT ?? FURY.every) - dt;
      if (m.furyT <= 0) { m.furyT = FURY.every; m.fury = (m.fury || 0) + 1; m.interval *= FURY.speed; this.emit("bossSkill", { id: "fury", n: m.fury }); }
    }
    if (mech.includes("goldshell")) { // (it. 4312) Carapace dorée
      m.goldShellT = (m.goldShellT ?? GOLDSHELL.first) - dt;
      if (m.goldShellT <= 0 && !(m.goldShell > 0)) {
        m.goldShell = GOLDSHELL.s; m.goldShellT = GOLDSHELL.every;
        // (it. 4334) la toute première carapace de la partie : le héros explique (strip.js, SPEECH.goldshellFirst)
        const n = this.S.stats.goldShells = (+this.S.stats.goldShells || 0) + 1;
        this.emit("bossSkill", { id: "goldshell", first: n === 1 });
      }
      if (m.goldShell > 0) m.goldShell = Math.max(0, m.goldShell - dt);
    }
    if (mech.includes("mirror")) {
      m.mirrorT = (m.mirrorT ?? 6) - dt;
      if (m.mirrorT <= 0 && !(m.mirror > 0)) { m.mirror = 2; this.emit("bossSkill", { id: "mirror" }); }
      if (m.mirror > 0) { m.mirror -= dt; if (m.mirror <= 0) { m.mirror = 0; m.mirrorT = 8; } }
    }
    // (it. 1849) pouvoirs uniques des lieutenants et du Briseur (bosses.js)
    if (mech.includes("chains")) {
      m.chainT = (m.chainT ?? CHAINS.first) - dt;
      if (m.chainT <= 0) { m.chainT = CHAINS.every; this.R.chained = CHAINS.s; this.emit("bossSkill", { id: "chains" }); }
    }
    if (mech.includes("ashes") && !m.reborn && m.hp < m.max * ASHES.at) {
      m.reborn = true; m.hp = Math.min(m.max, m.hp + m.max * ASHES.heal); m.atk *= ASHES.atk;
      this.emit("bossSkill", { id: "ashes" });
    }
    if (mech.includes("eclipse")) {
      m.eclT = (m.eclT ?? ECLIPSE.first) - dt;
      if (m.eclT <= 0) { m.eclT = ECLIPSE.every; this.R.eclipse = ECLIPSE.s; this.emit("bossSkill", { id: "eclipse" }); }
    }
    if (mech.includes("shards")) {
      m.shardT = (m.shardT ?? SHARDS.first) - dt;
      if (m.shardT <= 0) {
        m.shardT = SHARDS.every;
        this.emit("bossSkill", { id: "shards" });
        for (let k = 0; k < SHARDS.n; k++) if (this.monsterAttack(m, hs, SHARDS.mult)) return true;
      }
    }
    if (mech.includes("smash")) {
      const before = m.smashT;
      m.smashT -= dt;
      if (before > 1 && m.smashT <= 1) this.emit("telegraph");
      if (m.smashT <= 0) {
        m.smashT = 6;
        this.emit("bossSkill", { id: "smash" });
        if (this.monsterAttack(m, hs, 2.5)) return true;
      }
    }
    return false;
  }

  /**
   * Clic du joueur sur le monstre combattu : coup bonus (25 % de l'attaque,
   * 4 par seconde au plus). Récompense le jeu actif sans rendre l'inactif inutile.
   */
  tapMonster() {
    const R = this.R, m = R.mon;
    if (R.mode !== "fight" || !m || m.hp <= 0) return false;
    if (R.time - (R.lastTap ?? -1) < TAP_INTERVAL) return false;
    R.lastTap = R.time;
    const hs = this.stats();
    let dmg = hs.atk * TAP_DMG * (1 + (hs.tapDmg || 0) / 100) * rnd(0.9, 1.1);
    if (m.boss) dmg *= 1 + hs.bossDmg / 100;
    dmg *= this.bulwarkFactor(m);
    dmg = this.goldShellHit(m, dmg, hs); // (it. 4312) Carapace dorée
    if (m.shell > 0) { const a = Math.min(m.shell, dmg); m.shell -= a; dmg -= a; this.emit("bossShieldHit", { amount: a }); }
    m.hp -= dmg;
    this.S.stats.taps = (this.S.stats.taps || 0) + 1;
    this.questProgress("tap", 1); // quête « Frapper au clic »
    this.emit("tap", { dmg, mon: m });
    if (m.hp <= 0) this.killMonster();
    return true;
  }

  /** Cuirasse du boss (bosses.js) : dégâts réduits tant qu'il a beaucoup de PV ; annoncée quand elle se brise. */
  bulwarkFactor(m) {
    if (m.guardT > 0) return 1 - m.guardCut; // (it. 1860) carapace du crabe, parade du chevalier noir
    if (!m.mech || !m.mech.includes("bulwark")) return 1;
    if (m.hp > m.max * BULWARK.above) return 1 - BULWARK.cut;
    if (!m.bulwarkBroken) { m.bulwarkBroken = true; this.emit("bossSkill", { id: "bulwark" }); }
    return 1;
  }

  /** Sorts appris : recharge et lancer. Renvoie true si le monstre est tombé (le combat s'arrête là). */
  castSpells(m, hs, dt) {
    const S = this.S, R = this.R;
    if (!S.spells) return false;
    R.spellT ||= {};
    // Le compagnon du duo (it. 513) lance aussi les sorts appris pour sa classe, à moitié de leur puissance (et ses
    // propres recharges) : apprendre les sorts d'un autre héros sert aussi quand il accompagne.
    const casters = [[S.cls, 1, ""]];
    // Marée arcanique (événement) : les recharges filent deux fois plus vite.
    // (it. 1412) Jour des arcanes : recharge ×1,5 (cumulable avec la Marée arcanique)
    const cdt = ((R.events.arcane || 0) > 0 ? dt * 2 : dt) * (activeDayMod(this.S)?.spellCdr || 1);
    if (S.partner && hs.duo > 0) casters.push([S.partner, PARTNER_SPELL, "p:"]);
    for (const [cls, pow, pre] of casters) for (const sp of classSpells(cls)) {
      const r = spellRank(S, sp.id), key = pre + sp.id;
      if (!r) continue;
      R.spellT[key] = (R.spellT[key] ?? spellCd(sp, r) * (pre ? 0.75 : 0.5)) - cdt;
      if (R.spellT[key] > 0) continue;
      R.spellT[key] = spellCd(sp, r);
      const partner = !!pre;
      S.stats.spells = (+S.stats.spells || 0) + 1; // statistique et succès « Mage de bataille »
      this.questProgress("spell", 1); // quête « Lancer N sorts »
      const v = spellValue(sp, r) * pow;
      // Effets propres du sort (demande Q) : ceux qui touchent le monstre ou le héros, quel que soit le type de sort.
      this.spellEffects(sp, r, m, hs, pow);
      if (sp.kind === "heal") { const a = Math.min(hs.hp - R.hp, hs.hp * v / 100); if (a > 0) R.hp += a; this.emit("spell", { id: sp.id, tpl: sp.tpl, amount: Math.max(0, a), partner }); continue; }
      if (sp.kind === "shield") { const a = hs.hp * v / 100; R.shield = Math.max(R.shield || 0, a); this.emit("spell", { id: sp.id, tpl: sp.tpl, amount: a, partner }); continue; }
      let total = 0, crit = false;
      const casts = sp.echo && rand() < sp.echo ? 2 : 1; // écho : se relance aussitôt
      for (let c = 0; c < casts; c++) for (let h = 0; h < sp.hits; h++) {
        let dmg = hs.atk * v * (m.boss ? 1 + hs.bossDmg / 100 : 1) * this.bulwarkFactor(m);
        if (sp.execute && m.hp < m.max * sp.execute / 100) dmg *= 2; // achève les blessés
        if (sp.crit && rand() < hs.crit / 100) { dmg *= this.critMul(m, hs); crit = true; } // peut être critique
        if (m.shell > 0) { const a = Math.min(m.shell, dmg); m.shell -= a; dmg -= a; }
        m.hp -= dmg; total += dmg;
      }
      if (sp.leech && total > 0) R.hp = Math.min(hs.hp, R.hp + total * sp.leech / 100); // vol de vie
      // Record du plus gros sort (Statistiques)
      if (total > (+S.stats.bestSpell || 0)) { S.stats.bestSpell = total; this.recAt("bestSpell"); }
      // Transperce (demande R) : les monstres suivants de la file sont frappés tout de suite.
      if (sp.pierce) this.pierceAhead(sp, r, total * sp.pierce);
      this.emit("spell", { id: sp.id, tpl: sp.tpl, dmg: total, mon: m, pierce: !!sp.pierce, partner, crit, echo: casts > 1 });
      if (m.hp <= 0) { this.killMonster(); return true; }
    }
    return false;
  }

  /** Effets durables d'un sort (demande Q) : sur le monstre (étourdi, ralenti, affaibli, brûlure, poison) ou le héros
   *  (accélération, soin continu, recharge des autres sorts). Durées en secondes ; dégâts en multiple de l'attaque. */
  spellEffects(sp, r, m, hs, pow = 1) {
    const R = this.R, k = spellScale(r) * pow;
    if (sp.stun) m.stunT = Math.max(m.stunT || 0, sp.stun * (m.boss ? 0.5 : 1)); // un boss se reprend deux fois plus vite
    if (sp.slow) m.slowT = Math.max(m.slowT || 0, sp.slow);
    if (sp.weaken) m.weakT = Math.max(m.weakT || 0, sp.weaken);
    if (sp.burn) { m.burnT = Math.max(m.burnT || 0, 3); m.burnDps = Math.max(m.burnDps || 0, hs.atk * sp.burn * k); }
    if (sp.venom) { m.venomT = 5; m.venomDps = (m.venomT > 0 && m.venomDps || 0) + hs.atk * sp.venom * k; }
    if (sp.haste) R.hasteT = Math.max(R.hasteT || 0, sp.haste);
    if (sp.regen) { R.regenT = 5; R.regenPct = Math.max(R.regenPct || 0, sp.regen); }
    if (sp.cdr && R.spellT) for (const key in R.spellT) if (key !== sp.id && !key.endsWith(":" + sp.id)) R.spellT[key] -= sp.cdr;
  }

  /** Relique gagnée (boss majeur ou Briseur vaincu) : gardée pour toujours ; annonce la première fois seulement. */
  gainRelic(id, echo = false) {
    const S = this.S, r = RELICS[id], track = echo ? "relicRunEcho" : "relicRun"; // (it. 634) un écho compte à part
    if (!r) return false;
    if (hasRelic(S, id)) { // (it. 608) déjà gagnée : nouvelle victoire contre son gardien, la relique se renforce
      const lv = relicLevel(S, id), run = (S.prestige && S.prestige.count) || 0;
      // (it. 617) une fois par course : rester en zone 50 pour battre le gardien en boucle ne renforce plus rien
      if (lv >= RELIC_MAX_LV || (S[track] || {})[id] === run) return false;
      (S.relicLv ||= {})[id] = lv + 1; (S[track] ||= {})[id] = run;
      this.invalidateStats();
      this.log(tx("Relique renforcée : {0}, niveau {1} / {2} (effet +{3} %).", { 0: tx(r.name), 1: lv + 1, 2: RELIC_MAX_LV, 3: Math.round((relicPow(S, id) - 1) * 100) }));
      this.emit("relicUp", { id, lv: lv + 1 });
      this.changed();
      return true;
    }
    (S.relics ||= {})[id] = Date.now(); (S.relicRun ||= {})[id] = (S.prestige && S.prestige.count) || 0;
    this.invalidateStats();
    this.log(tx("Relique obtenue : {0} ! {1}", { 0: tx(r.name), 1: tx(r.effect) }));
    this.emit("relic", { id });
    this.changed();
    return true;
  }

  /** Dégâts moyens par seconde des sorts de dégâts appris (estimation pour le temps hors ligne : sans les effets). */
  spellDps(hs) {
    const S = this.S; let d = 0;
    const add = (cls, pow) => { for (const sp of classSpells(cls)) { const r = spellRank(S, sp.id); if (r && sp.kind === "dmg") d += hs.atk * spellValue(sp, r) * pow * sp.hits * (sp.echo ? 1 + sp.echo : 1) / spellCd(sp, r); } };
    add(S.cls, 1);
    if (S.partner && hs.duo > 0) add(S.partner, PARTNER_SPELL);
    return d;
  }

  /** Dégâts par seconde du Drone stellaire (relique) sur un monstre ordinaire de la zone ; 0 sans lui. */
  droneDps(hs) {
    if (!hasRelic(this.S, "drone")) return 0;
    return (hs.atk * DRONE.atk + monsterBase(this.S.zone, false).hp * DRONE.pct) / DRONE.every * relicPow(this.S, "drone");
  }

  /** (it. 1539, demande de Victor) Prochain monstre de la file (ou le boss) : { type, boss, hp, max } (PV de base, perçage
   *  déduit) ; affiché par la barre de vie du haut de la bande entre deux combats. */
  nextFoe() {
    const line = this.lineup(), i = this.S.kills;
    if (i >= line.length) {
      const Z = zoneDef(this.S.zone), max = monsterBase(this.S.zone, true, Z.boss, false, false).hp;
      return { type: Z.boss, boss: true, max, hp: max * this.slotHealth(line.length) };
    }
    const s = line[i]; if (!s) return null;
    const max = monsterBase(this.S.zone, false, s.type, s.elite, !!s.champion).hp;
    return { type: s.type, boss: false, max, hp: max * this.slotHealth(i) };
  }

  /** Part de vie restante d'un monstre de la file (barre de la bande après un perçage ; estimation : PV de base). */
  slotHealth(i) {
    if (i === this.lineup().length) { // le boss (estimation : PV de base, plafond d'un quart)
      if (!(this.R.bossPierced > 0)) return 1;
      const Z = zoneDef(this.S.zone), max = monsterBase(this.S.zone, true, Z.boss, false, false).hp;
      return max > 0 ? Math.max(0.75, 1 - this.R.bossPierced / max) : 1;
    }
    const s = this.lineup()[i]; if (!s || !(s.pierced > 0)) return 1;
    const max = monsterBase(this.S.zone, false, s.type, s.elite, !!s.champion).hp;
    return max > 0 ? Math.max(0.02, 1 - s.pierced / max) : 1;
  }

  /** Perçage : dégâts sur les monstres qui attendent dans la file (gardés sur leur place, appliqués à leur arrivée,
   *  jamais mortels) ; un signal par monstre touché pour la bande (le trait et le nombre s'affichent sur eux). */
  pierceAhead(sp, r, dmg) {
    const line = this.lineup(), n = pierceTargets(r);
    for (let k = 1; k <= n; k++) {
      const i = this.S.kills + k;
      if (i > line.length || dmg <= 0) break;
      // Le boss, au bout de la file (it. 556) : touché aussi, mais il n'en gardera qu'un quart de sa vie au plus.
      if (i === line.length) { this.R.bossPierced = (this.R.bossPierced || 0) + dmg; this.emit("pierced", { id: sp.id, dmg, slot: i, k }); break; }
      line[i].pierced = (line[i].pierced || 0) + dmg;
      this.emit("pierced", { id: sp.id, dmg, slot: i, k });
      dmg *= PIERCE_FALLOFF;
    }
  }

  /** Sort : apprendre (rang 1) ou améliorer, si la zone record le permet et qu'il y a l'or. */
  learnSpell(id, { quiet = false } = {}) {
    const sp = SPELL_INDEX[id], S = this.S;
    // les sorts du héros actuel, ou ceux de son compagnon (it. 558 : il les lance à moitié de leur puissance)
    if (!sp || (sp.cls !== S.cls && sp.cls !== S.partner) || recordZone(S) < sp.zone) return false;
    const r = spellRank(S, id);
    if (r >= SPELL_MAX || !this.pay(spellPrice(sp, r))) return false;
    (S.spells ||= {})[id] = r + 1;
    if (!quiet) this.log(r ? tx("Sort {0} : rang {1}.", { 0: tr(sp.name), 1: r + 1 }) : tx("Nouveau sort appris : {0} !", { 0: tr(sp.name) }));
    this.emit("spellLearned", { id, rank: r + 1 });
    this.changed();
    return true;
  }

  /** Grimoire des sorts (déblocage, actif sauf refus) : le rang le moins cher du héros, tant qu'il coûte moins d'un
   *  dixième de l'or (la règle prudente de la simulation) ; au plus 3 rangs par minute de jeu. */
  autoSpells({ force = false } = {}) {
    const S = this.S;
    if (!hasUnlock(S, "spellBook") || S.settings.autoSpells === false) return 0;
    // Au plus une fois par minute de jeu (it. 486 : à chaque victoire, il vidait l'or et freinait Atelier et déblocages).
    if (!force && this.R.time - (this.R.spellBookT ?? -1e9) < 60) return 0;
    this.R.spellBookT = this.R.time;
    const rec = recordZone(S);
    let n = 0;
    for (; n < 3; n++) {
      let best = null, bp = Infinity;
      // (it. 561) les sorts du compagnon aussi (il les lance à moitié de leur puissance)
      for (const sp of [...classSpells(S.cls), ...(S.partner ? classSpells(S.partner) : [])]) { const r = spellRank(S, sp.id); if (rec >= sp.zone && r < SPELL_MAX) { const p = spellPrice(sp, r); if (p < bp) { bp = p; best = sp; } } }
      if (!best || bp > S.gold * 0.1 || !this.learnSpell(best.id, { quiet: true })) break;
    }
    return n;
  }

  /** (it. 3376) Contremaître (déblocage, actif sauf refus) : l'amélioration d'atelier la moins chère, tant qu'elle coûte moins
   *  d'un dixième de l'or ; au plus 3 niveaux par minute de jeu (même prudence que le Grimoire des sorts, it. 486). */
  autoWorkshop({ force = false } = {}) {
    const S = this.S;
    if (!hasUnlock(S, "foreman") || !hasUnlock(S, "workshop") || S.settings.autoWorkshop === false) return 0;
    if (!force && this.R.time - (this.R.foremanT ?? -1e9) < 60) return 0;
    this.R.foremanT = this.R.time;
    let n = 0;
    for (; n < 3; n++) {
      const W = S.workshop || {};
      const ws = WORKSHOP.filter((w) => !(w.max && (W[w.id] || 0) >= w.max)).sort((a, b) => workshopPrice(a, S) - workshopPrice(b, S))[0];
      if (!ws || workshopPrice(ws, S) > S.gold * 0.1 || !this.buyWorkshop(ws.id, 1, { quiet: true })) break;
    }
    return n;
  }

  /** « max » : autant de rangs que l'or le permet, une seule ligne au journal. Renvoie le nombre de rangs achetés. */
  learnSpellMax(id) {
    let n = 0;
    while (n < SPELL_MAX && this.learnSpell(id, { quiet: true })) n++;
    const sp = SPELL_INDEX[id];
    if (n && sp) this.log(tx("Sort {0} : rang {1}.", { 0: tr(sp.name), 1: spellRank(this.S, id) }));
    return n;
  }

  /** (it. 3409) Plus gros coup : record gardé ; battu d'au moins 25 %, il est célébré (une fois par minute au plus, les records
   *  tombent vite au début de partie). */
  /** (it. 4383) date de chaque record personnel (Statistiques > Records : « Record établi le … » au survol) ; lecture tolérante */
  recAt(k) {
    const st = this.S.stats;
    if (!st.recAt || typeof st.recAt !== "object" || Array.isArray(st.recAt)) st.recAt = {};
    st.recAt[k] = Date.now();
  }
  noteHit(dmg) {
    const prev = this.S.stats.maxHit || 0;
    if (!(dmg > prev)) return;
    this.S.stats.maxHit = Math.round(dmg); this.recAt("maxHit");
    if (prev > 0 && dmg >= prev * HIT_RECORD.factor && this.R.time - (this.R.hitRecordT ?? -1e9) >= HIT_RECORD.gap) { this.R.hitRecordT = this.R.time; this.emit("hitRecord", { dmg: Math.round(dmg) }); }
  }

  /** (it. 4312) Carapace dorée : chaque coup (clics compris) fait jaillir de l’or, GOLDSHELL.cap × l’or du boss au plus par combat (dégâts ×(1 − GOLDSHELL.cut), cut 0). */
  goldShellHit(m, dmg, hs) {
    if (!(m && m.goldShell > 0 && dmg > 0)) return dmg;
    const unitGold = (+m.gold || 0) * (1 + (+hs.gold || 0) / 100), room = unitGold * GOLDSHELL.cap - (+m.goldShellGot || 0);
    // (it. 4379) au moins une pièce par coup tant qu'il reste de l'or à donner (boss pauvres du début : 5 % arrondissait à 0)
    const got = Math.round(Math.min(Math.max(1, unitGold * GOLDSHELL.gold), room));
    if (got > 0 && Number.isFinite(got)) {
      m.goldShellGot = (+m.goldShellGot || 0) + got; this.S.gold += got; this.S.stats.goldTotal = (this.S.stats.goldTotal || 0) + got;
      this.emit("goldShellHit", { gold: got });
      // (it. 4326) plafond atteint : le filon est épuisé, une gerbe et le total du combat
      if (room - got < 1) { this.S.stats.goldVeins = (+this.S.stats.goldVeins || 0) + 1; this.emit("goldShellMax", { total: m.goldShellGot }); } // (it. 4343) succès Orpailleur
    }
    return dmg * (1 - GOLDSHELL.cut);
  }

  heroStrike(m, hs, first, extra) {
    if (m.mech && m.mech.includes("evasive") && rand() < 0.2) { this.emit("bossDodge"); return; }
    if (this.R.eclipse > 0 && rand() < ECLIPSE.miss) { this.emit("bossDodge"); return; } // (it. 1849) Éclipse du Chevalier
    if (m.phaseT > 0) { this.emit("bossDodge"); return; } // (it. 1857) spectre intangible : le coup le traverse
    if (m.dodgeT > 0 && rand() < 0.5) { this.emit("bossDodge"); return; } // (it. 1864) guêpe en vol erratique
    if (m.affix === "elusive" && rand() < ELITE_AFFIXES.elusive.dodge) { this.emit("bossDodge"); return; } // élite fuyante (it. 934)
    // Iaijutsu (samouraï) : chaque 4e coup est un critique garanti renforcé.
    const iai = !extra && hs.iai > 0 && (this.R.hits = (this.R.hits || 0) + 1) % 4 === 0;
    const crit = iai || (this.R.events.hawkeye || 0) > 0 || rand() < hs.crit / 100; // Œil du faucon : critiques garantis
    let dmg = hs.atk * rnd(0.9, 1.1) * (crit ? this.critMul(m, hs) : 1);
    if (iai) dmg *= 1 + hs.iai / 100;
    // (it. 3832) Lame en cascade : un critique gagne +chainCrit % par critique déjà enchaîné (10 au plus)
    if (crit && hs.chainCrit > 0) dmg *= 1 + hs.chainCrit / 100 * Math.min(this.R.critChain || 0, 10);
    if (m.boss) dmg *= 1 + hs.bossDmg / 100;
    if (hs.execute > 0 && m.hp < m.max * 0.3) dmg *= 1 + hs.execute / 100;
    if (first && hs.firstStrike > 0) dmg *= 1 + hs.firstStrike;
    if (extra) dmg *= 0.6;
    if (hs.combo > 0) { dmg *= 1 + hs.combo / 100 * Math.min(this.R.combo, 10); this.R.combo++; }
    dmg *= this.bulwarkFactor(m);
    dmg = this.goldShellHit(m, dmg, hs); // (it. 4312) Carapace dorée
    if (m.shell > 0) {
      const a = Math.min(m.shell, dmg);
      m.shell -= a; dmg -= a;
      this.emit("bossShieldHit", { amount: a });
    }
    const hpBefore = m.hp;
    m.hp -= dmg;
    // Élite épineuse (data.js) : renvoie une part des dégâts vraiment reçus (pas l'excédent du coup fatal), sans achever
    if (m.affix === "thorny" && dmg > 0) {
      const back = Math.min(Math.min(dmg, Math.max(0, hpBefore)) * ELITE_AFFIXES.thorny.thorns, Math.max(0, this.R.hp - 1));
      if (back > 0) { this.R.hp -= back; this.emit("mirrorHit", { dmg: back }); }
    }
    if (m.mirror > 0 && dmg > 0) { // miroir du boss : renvoie une partie des dégâts, sans achever le héros
      const back = Math.min(dmg * 0.4, Math.max(0, this.R.hp - 1));
      if (back > 0) { this.R.hp -= back; m.touched = true; this.emit("mirrorHit", { dmg: back }); } // (it. 4379) le miroir aussi
    }
    this.noteHit(dmg);
    if (hs.poison > 0) { m.poisonStacks = Math.min(5, (m.poisonStacks || 0) + 1); m.poisonT = 4; }
    if (hs.lifesteal > 0 && !(this.R.cursed > 0)) this.R.hp = Math.min(hs.hp, this.R.hp + dmg * hs.lifesteal / 100);
    if (hs.burn > 0) { m.burnDps = hs.atk * hs.burn / 100; m.burnT = BURN_TIME; }
    if (crit) { this.S.stats.crits = (+this.S.stats.crits || 0) + 1; this.questProgress("crit", 1); }
    // (it. 3823) critique garanti (Iaijutsu, que le grand graphe donne aussi à d'autres héros ; Œil du faucon) : neutre, il ne compte pas et
    // ne casse pas la série (avant, il la remettait à zéro tous les quatre coups : séries plafonnées à 8-10 pour 80 % de critiques)
    if (!(iai || (this.R.events.hawkeye || 0) > 0)) this.critChainStep(crit);
    this.emit("heroAttack", { dmg, crit, mon: m, extra, iai, first: first && hs.firstStrike > 0 });
  }

  /** (it. 3814) Série de critiques : critiques tirés au hasard d'affilée (ni ceux garantis du samouraï, ni l'Œil du faucon). La meilleure
   *  série est retenue (S.stats.critChain) ; un record n'est fêté qu'à un palier (CRIT_CHAIN_STEPS) : en fin de partie, presque tout est
   *  critique et la série monte à ×40-50 en 12 h (simulate.js) : une annonce par record en aurait fait cinquante. */
  critChainStep(natural) {
    const R = this.R, st = this.S.stats;
    // (it. 3884) une série d'au moins 15 qui se brise : son total est montré (conclusion de la série)
    if (!natural) {
      if ((R.critChain || 0) >= 15) this.emit("critChainEnd", { n: R.critChain });
      // (it. 3912) une série qui a battu le record entre deux paliers (21 à 49…) n'était jamais fêtée : son total l'est quand elle se brise
      if (R.critChainNew && R.critChain >= 10 && !CRIT_CHAIN_STEPS.includes(R.critChain) && R.time - (R.critChainT ?? -1e9) >= 15) {
        this.critChainRecord(R.critChain);
      }
      R.critChain = 0; R.critChainNew = false; return;
    }
    R.critChain = (R.critChain || 0) + 1;
    if (R.critChain >= 3) this.questProgress("critchain", R.critChain); // (it. 3823) quête : plus longue série depuis le tirage
    // (it. 3815) annonces espacées d'au moins 15 s : une sauvegarde d'avant la série (aucun record) avec 90 % de critiques franchissait
    // 3, 5, 10 et 20 en quelques secondes (quatre bannières d'affilée) ; le record est toujours retenu
    // (it. 3817) valeur sauvegardée illisible ou infinie (sauvegarde abîmée) : comptée 0, sinon le record restait bloqué à jamais
    if (!(Number.isFinite(+st.critChain) && +st.critChain >= 0)) st.critChain = 0;
    if (R.critChain > +st.critChain) {
      st.critChain = R.critChain; R.critChainNew = true; this.recAt("critChain");
      if (CRIT_CHAIN_STEPS.includes(R.critChain) && R.time - (R.critChainT ?? -1e9) >= 15) this.critChainRecord(R.critChain);
    }
  }

  /** (it. 3915) record de série fêté : bannière, son, réplique (événement) et une ligne du Journal, qui en garde la trace. */
  critChainRecord(n) {
    this.R.critChainT = this.R.time;
    this.log(tx("Série de critiques record : ×{0} !", { 0: n }));
    this.emit("critChain", { n });
  }

  drinkPotion(hs) {
    const R = this.R;
    if (this.S.potions <= 0 || R.potionCd > 0) return;
    this.S.potions--;
    this.S.stats.potionsUsed = (this.S.stats.potionsUsed || 0) + 1;
    R.potionCd = POTION_COOLDOWN;
    const heal = hs.hp * POTION_HEAL;
    R.hp = Math.min(hs.hp, R.hp + heal);
    this.emit("potion", { heal });
    if (this.S.potions === 0) this.log(tx("Dernière potion de soin bue : passe à la boutique !"));
    this.changed();
  }

  makeMonster(boss) {
    const Z = zoneDef(this.S.zone);
    const slot = boss ? { type: Z.boss, elite: false } : this.lineup()[Math.min(this.S.kills, this.lineup().length - 1)];
    // (it. 4079) Cortège des hérauts : un monstre ordinaire sur cinq devient un Héraut (avant monsterBase : ses statistiques d'élite)
    // (it. 4085) le premier garanti : à 1 sur 8 seul, un Cortège à la zone 39 (3 monstres en 30 s) ne donnait le plus souvent aucun Héraut
    if (!boss && !slot.elite && !slot.goblin && !slot.poupouce && !slot.shimmer && (this.R.events.heralds || 0) > 0 && (this.R.heraldNext || rand() < HERALD_PARADE)) { slot.elite = true; slot.affix = "herald"; this.R.heraldNext = false; }
    const b = monsterBase(this.S.zone, boss, slot.type, slot.elite, !boss && slot.champion);
    const mon = Object.assign(b, { type: slot.type, boss, elite: slot.elite, champion: !boss && !!slot.champion, goblin: !!slot.goblin, fleeT: slot.goblin ? GOBLIN.flee : slot.elite && !slot.champion && slot.affix === "fugitive" ? ELITE_AFFIXES.fugitive.flee : 0,
      max: b.hp, t: 0.7, dist: SPAWN_DIST, age: 0, burnT: 0, burnDps: 0, poisonT: 0, poisonStacks: 0,
      mech: boss ? bossMechanics(this.S.zone) : null, smashT: 6, shell: 0, affix: slot.affix || null, heraldEv: this.heraldEvent(slot), // (it. 4044)
      name: boss ? bossName(this.S.zone) : null, fem: boss && bossGender(this.S.zone) === "f", gender: boss ? bossGender(this.S.zone) : null });
    if (!boss && slot.poupouce) { mon.poupouce = true; mon.gold *= POUPOUCE.gold; }
    // (it. 3734) Aurore chatoyante : un monstre ordinaire sur dix devient chatoyant (la file le montre aussi : slot marqué)
    if (!boss && !slot.elite && !slot.goblin && !slot.poupouce && !slot.shimmer && (this.R.events.shimmerstorm || 0) > 0 && rand() < SHIMMER.storm) slot.shimmer = true;
    if (!boss && slot.shimmer && !slot.elite) { mon.shimmer = true; mon.gold *= SHIMMER.gold; } // (it. 3686) chatoyant
    // (it. 1853) compétence de sa famille (monskills.js) : monstres ordinaires, ni gobelin ni Poupouce
    // (it. 1899) élites et champions : plus aguerris, leur compétence revient plus vite (−15 % / −25 %, compensée)
    if (!boss && !slot.goblin && !slot.poupouce) { const s0 = monSkillOf(slot.type); if (s0) { const k = slot.champion ? 0.75 : slot.elite ? 0.85 : 1; const sk = k < 1 ? { ...s0, every: s0.every * k } : s0; mon.skill = sk; mon.skillT = sk.first * rnd(0.7, 1.3); skillBalance(mon, sk); } }
    if (boss && isFinalZone(this.S.zone)) { // le Briseur d'Étoiles (story.js) : but final de l'histoire
      mon.hp = mon.max = Math.round(mon.hp * FINAL_BOSS.hp); mon.atk *= FINAL_BOSS.atk; mon.final = true;
    }
    const mb = boss && majorBoss(this.S.zone); // boss majeur (relics.js) : plus coriace, porte sa relique
    if (mb) { mon.hp = mon.max = Math.round(mon.hp * mb.hp); mon.atk *= mb.atk; mon.major = mb.id; mon.art = mb.art; mon.relic = mb.relic; mon.echo = !!mb.echo; }
    // (it. 1866) boss de zone : la compétence de sa famille (monskills.js), en plus de ses capacités tournantes ; les
    // lieutenants et le Briseur ont leurs pouvoirs uniques (bosses.js), sans elle
    // (it. 1874) version de boss : plus fréquente (−20 %) et plus tôt ; compensée comme les autres (skillBalance)
    if (boss && !mb && !mon.final) { const s0 = monSkillOf(slot.type); if (s0) { const sk = { ...s0, every: s0.every * 0.8, first: s0.first * 0.6, boss: true }; mon.skill = sk; mon.skillT = sk.first * rnd(0.7, 1.3); skillBalance(mon, sk); } }
    const wear = boss ? bossWear(this.S, this.S.zone) : 0;
    if (wear) { mon.hp *= 1 - wear; mon.max = mon.hp; mon.worn = wear; } // usure : défaites précédentes contre ce boss
    this.applyAffix(mon);
    return mon;
  }

  /** (it. 3534) Sorte d'élite tirée au hasard ; la Corne du Prodigue (effet `lavish`, %) rend le Prodigue plus fréquent. */
  /** (it. 3718) Chance qu'un monstre soit chatoyant : triplée tant qu'une quête « Vaincre un monstre chatoyant » attend. */
  shimmerChance() {
    const slots = this.S.quests && Array.isArray(this.S.quests.slots) ? this.S.quests.slots : [];
    const hunting = slots.some((q) => q && q.kind === "shimmer" && !((+q.progress || 0) >= (+q.goal || 0)));
    // (it. 3782) Prisme chatoyant (pouvoir légendaire) : +N % de chances
    return SHIMMER.chance * (hunting ? SHIMMER.quest : 1) * (1 + Math.max(0, +this.stats().shimmer || 0) / 100);
  }

  pickAffix() {
    const keys = Object.keys(ELITE_AFFIXES), w = 1 + Math.max(0, +this.stats().lavish || 0) / 100;
    // (it. 3720) quête « Vaincre N élites X » : la sorte demandée tirée trois fois plus souvent tant qu'elle attend
    // (quest-pace 12 h : 102-155 min, quêtes non finies depuis plus de 4 h) ; le nombre d'élites ne change pas
    const slots = this.S.quests && Array.isArray(this.S.quests.slots) ? this.S.quests.slots : [];
    const wanted = new Set(slots.filter((q) => q && q.kind === "prey" && ELITE_AFFIXES[q.type] && !((+q.progress || 0) >= (+q.goal || 0))).map((q) => q.type));
    if (w <= 1 && !wanted.size) return pick(keys);
    const weight = (k) => (k === "lavish" ? w : 1) * (wanted.has(k) ? PREY_QUEST_BOOST : 1);
    let r = rand() * keys.reduce((t, k) => t + weight(k), 0);
    for (const k of keys) { r -= weight(k); if (r < 0) return k; }
    return keys[keys.length - 1];
  }

  /** Affixe d'élite : modifie les statistiques du monstre (le vampirisme agit au combat). */
  applyAffix(m) {
    const a = m.affix && ELITE_AFFIXES[m.affix];
    if (!a) return;
    if (a.interval) m.interval *= a.interval;
    if (a.hp) { m.hp = Math.round(m.hp * a.hp); m.max = m.hp; }
    if (a.atk) m.atk *= a.atk;
    if (a.goldMul) m.gold *= a.goldMul; // (it. 3522) Prodigue
  }

  gainXp(x) {
    const S = this.S;
    S.xp += x; this.R.xpGot = (this.R.xpGot || 0) + x; // (it. 1399) compteur en mémoire (bilan des événements)
    let up = false;
    const lvlBefore = S.lvl;
    while (S.xp >= xpNeed(S.lvl)) { S.xp -= xpNeed(S.lvl); S.lvl++; up = true; }
    if (up) { this.noteLevels(lvlBefore, S.lvl); this.questProgress("level", S.lvl - lvlBefore); } // (it. 1406) quête « Gagner N niveaux »
    if (up) {
      this.invalidateStats();
      this.R.hp = this.stats().hp;
      this.emit("levelUp", { lvl: S.lvl });
      if (hasUnlock(S, "autoLevel")) {
        if (S.settings.autoTalents) this.autoSpendTalents();
        if (S.settings.autoSkills) this.autoSpendSkills();
      }
      this.log(tx("Ton héros passe au niveau ") + S.lvl + tx(" (+1 point de talent)."));
      this.changed();
    }
  }

  /** Nouvel objet obtenu (combat, hors ligne, coffre). */
  newItem(minRarity, zone = this.S.zone, deferCodex = false) {
    const it = this.decorate(rollItem(this.S.nextId++, zone, minRarity));
    this.S.stats.items = (this.S.stats.items || 0) + 1;
    if (it.r === LEGENDARY && ++this.S.stats.legendaries === 1) this.milestone("leg");
    // (it. 3458) objet parfait (rules.js PERFECT) : compté et fêté (bannière, son, mode mini)
    if (it.perfect) { this.S.stats.perfects = (+this.S.stats.perfects || 0) + 1; this.questProgress("perfect", 1); if (!this._offline) this.emit("perfectItem", { item: it }); }
    const newPower = it.power && !(this.S.powersSeen || {})[it.power];
    const fresh = codexRecord(this.S, it);
    if (newPower) {
      this.log(`${tx("Nouveau pouvoir légendaire découvert : {0} !", { 0: POWER_INDEX[it.power]?.name || it.power })}`);
      // (it. 3538) fêté sur la bande (la collection des pouvoirs se remplit : +1 % d'attaque et de PV chacun)
      if (!this._offline && POWER_INDEX[it.power]) this.emit("powerNew", { id: it.power, name: POWER_INDEX[it.power].name, n: powersFound(this.S), total: POWERS.length });
    }
    if (fresh) {
      this.invalidateStats();
      if (fresh === "new") {
        const nm = tr((it.base || "").split(":")[1]) || itemName(it);
        // (it. 958) butin d'une victoire : l'annonce rejoint la ligne « Butin rare : … ! » (addToBag) au lieu d'en
        // ajouter une (début de partie : un nouveau type presque à chaque objet, le journal en débordait)
        if (deferCodex) this._codexNext = { id: it.id, nm }; else this.log(`${tx("Nouveau type d’objet pour la collection : {0} !", { 0: nm })}`);
        this.emit("codex", { item: it });
        // (it. 3543) tous les types d'un emplacement trouvés (toutes les armes, tous les casques…) : un palier de la collection, fêté
        const slot = (it.base || "").split(":")[0] || it.slot;
        if (!this._offline && SLOTS[slot] && CODEX_ENTRIES.filter((e) => e.slot === slot).every((e) => (this.S.codex || {})[e.key] != null)) {
          this.log(tx("Collection d’objets : {0} au complet !", { 0: SLOTS[slot].name }));
          this.emit("codexSlot", { slot, name: SLOTS[slot].name });
        }
      }
    }
    return it;
  }

  /** Ajoute un pouvoir aux objets légendaires. */
  decorate(it) {
    if (it.r === LEGENDARY && !it.power) {
      // Coup de pouce : bloqué (3 défaites ou plus) par un boss qui maudit, sans Talisman de pureté en main, le
      // prochain légendaire a une chance sur deux de le porter.
      const S = this.S, stuck = ((S.bossDefeats && S.bossDefeats[S.zone]) || 0) >= 3 && bossMechanics(S.zone).some((id) => PURE_PARRIES.includes(id));
      const has = [...S.bag, ...Object.values(S.equip)].some((x) => x && x.power === "p_pure");
      it.power = stuck && !has && rand() < 0.5 ? "p_pure" : pick(POWERS).id;
    }
    return it;
  }

  /** Ventes automatiques regroupées en une seule ligne du journal (au lieu d'une ligne par objet). */
  logSale(kind, label, v) {
    const L = this.S.log, lines = (this.R.saleLines ||= {}), cur = lines[kind];
    // Ligne cumulée (ventes, élites) tant qu'elle est parmi les dernières du journal, suivie par sorte
    // (sinon chaque élite ou boss vaincu relançait une nouvelle ligne : des centaines par heure).
    const at = cur ? L.indexOf(cur.text) : -1;
    if (at >= 0 && at < LOG_MERGE) {
      cur.n++; cur.gold += v;
      L[at] = cur.text = `${label}${fsp()}${tx(": {0} (+{1} or).", { 0: cur.n, 1: fmt(cur.gold) })}`; this.logTimes()[at] = Date.now();
      this.emit("log", L[at]);
      return;
    }
    lines[kind] = { n: 1, gold: v, text: `${label}${fsp()}${tx(": 1 (+{0} or).", { 0: fmt(v) })}` };
    this.log(lines[kind].text);
  }


  /** Sac plein : objets laissés au sol, une ligne cumulée tant qu'elle est récente (comme logSale, sans or). */
  logLeft() {
    const L = this.S.log, lines = (this.R.saleLines ||= {}), cur = lines.left;
    const at = cur ? L.indexOf(cur.text) : -1;
    if (at >= 0 && at < LOG_MERGE) { cur.n++; L[at] = cur.text = tx("Sac plein, objets laissés au sol : {0}.", { 0: cur.n }); this.logTimes()[at] = Date.now(); this.emit("log", L[at]); return; }
    lines.left = { n: 1, text: tx("Sac plein, objets laissés au sol : {0}.", { 0: 1 }) };
    this.log(lines.left.text);
  }

  addToBag(it, quiet) {
    const S = this.S, r = RARITIES[it.r];
    // (it. 958) nouveau type pour la collection, annoncé avec le butin (newItem, deferCodex) ; sinon une ligne à part
    const cx = this._codexNext && this._codexNext.id === it.id ? this._codexNext.nm : null;
    if (cx) this._codexNext = null;
    const codexLine = () => { if (cx) this.log(tx("Nouveau type d’objet pour la collection : {0} !", { 0: cx })); };
    if (S.autoSell[r.id] && hasUnlock(S, "autoSell")) {
      const v = sellValue(it); S.gold += v;
      if (!quiet) this.logSale("auto", tx("Vendus automatiquement"), v);
      codexLine();
      return false;
    }
    if (this.bagFull()) {
      // Sac plein : l'objet reste au sol, perdu (demande de Victor : « tant pis »). Exception : le Valet d'armes
      // (déblocage acheté) équipe une amélioration ; c'est alors l'ancienne pièce qui reste au sol.
      // (it. 2518) ancienne pièce PRÉCIEUSE (légendaire, de panoplie, forgée) : jamais perdue d'office. Un objet inutile ordinaire
      // est vendu pour lui garder une place dans le sac ; s'il n'y en a pas, c'est le nouvel objet qui reste au sol.
      const old0 = S.equip[it.slot], precious = !!old0 && (old0.r >= LEGENDARY || !!old0.set || old0.plus > 0);
      const room = precious ? this.chestRoom() : null;
      if (hasUnlock(S, "armsValet") && S.settings.autoEquipDrops !== false && this.isUpgrade(it) && (!precious || room)) {
        const old = S.equip[it.slot];
        // (it. 2606) en jeu, la vente se lit au journal (« Vendu : … », comme pour un coffre) ; pendant une absence, en silence
        if (room) { if (quiet) { S.gold += sellValue(room); S.bag = S.bag.filter((b) => b.id !== room.id); } else this.sell(room); }
        S.bag.push(it); this.equip(it);
        if (old && !room) S.bag = S.bag.filter((b) => b.id !== old.id);
        if (!quiet) this.log(tx("Valet d’armes : ") + itemName(it) + tx(" équipé."));
        codexLine();
        this.changed();
        return true;
      }
      this.R.grounded = it.id;
      S.stats.grounded = (+S.stats.grounded || 0) + 1; // (it. 2567) total pour Statistiques > Chiffres
      codexLine();
      if (!quiet) {
        const up = this.isUpgrade(it);
        if (it.r >= LEGENDARY || up) this.log(tx("Sac plein : {0} est resté au sol !", { 0: itemName(it) }));
        else this.logLeft();
        this.emit("bagFull");
        // Une amélioration perdue : l'interface prévient (sinon un joueur qui ne trie pas son sac stagne sans le savoir).
        if (up) this.emit("lostUpgrade", { item: it });
      }
      return false;
    }
    S.bag.push(it);
    if (hasUnlock(S, "armsValet") && S.settings.autoEquipDrops !== false && this.isUpgrade(it)) { this.equip(it); if (!quiet) this.log(tx("Valet d’armes : ") + itemName(it) + tx(" équipé.")); codexLine(); return true; }
    if (!quiet && it.r >= 2) this.log(tx("Butin ") + r.name.toLowerCase() + colon() + itemName(it) + fsp() + "!" + (cx ? wsp() + tx("Nouveau type pour la collection.") : ""));
    else codexLine();
    this.changed();
    return true;
  }

  killMonster() {
    const S = this.S, R = this.R, m = R.mon;
    // Tenace : une fois par combat, le boss se relève au lieu de tomber (brûlure et poison s'éteignent).
    // (it. 1855) squelettes : la première fois, ils s'écroulent en tas d'os (étourdis le temps de se remonter), puis se
    // relèvent avec une part de leurs PV
    if (m && m.skill && m.skill.id === "reassemble" && !m.risen) {
      m.risen = true; m.hp = m.max * m.skill.back; m.burnT = 0; m.poisonT = 0; m.poisonStacks = 0; m.stunT = Math.max(m.stunT || 0, m.skill.down);
      this.emit("monSkill", { id: "reassemble", el: m.skill.el, phase: "go", mon: m });
      return;
    }
    if (m && m.mech && m.mech.includes("tenacious") && !m.risen) {
      m.risen = true; m.hp = m.max * TENACIOUS.back; m.burnT = 0; m.poisonT = 0; m.poisonStacks = 0;
      this.emit("bossSkill", { id: "tenacious" });
      return;
    }
    const hs = this.stats();
    // (it. 3404, demande de Victor : le circuit de la récompense) Jackpot : de temps en temps, une victoire rapporte JACKPOT.mul fois son or
    const jackpot = !m.boss && !m.poupouce && rand() < 1 / JACKPOT.oneIn;
    // (it. 3406) Série de victoires : une de plus ; bonus d'or selon la série ; paliers célébrés (bande, journal au-delà de 100)
    R.winStreak = (R.winStreak || 0) + 1;
    const prevBestStreak = +S.stats.bestStreak || 0;
    if (R.winStreak > prevBestStreak) { S.stats.bestStreak = R.winStreak; this.recAt("bestStreak"); }
    // (it. 4386) record de série dépassé : fêté une fois par série (au premier dépassement), à partir d'un ancien record de 25 ; un palier le même coup l'emporte
    // (it. 4387) anticipation : à 5 victoires du record (au moins 25), une fois (valeur exacte), sauf un palier le même coup
    if (prevBestStreak >= 25 && R.winStreak === prevBestStreak - 5 && !STREAK.steps.includes(R.winStreak) && !this._offline) this.emit("streakNear", { left: 5, best: prevBestStreak });
    if (prevBestStreak >= 25 && R.winStreak === prevBestStreak + 1 && !R.streakRecSaid) {
      R.streakRecSaid = true;
      if (!STREAK.steps.includes(R.winStreak) && !this._offline) this.emit("streakRecord", { n: R.winStreak, prev: prevBestStreak });
    }
    if (STREAK.steps.includes(R.winStreak)) {
      // (it. 4399) Carnet de route : une série de 100, 250, 500… victoires atteinte pour la PREMIÈRE fois
      if (R.winStreak >= 100 && prevBestStreak < R.winStreak && !(S.journey || []).some((e) => e && e.k === "streak" && e.v === R.winStreak)) this.milestone("streak", R.winStreak);
      this.emit("streak", { n: R.winStreak });
      if (R.winStreak >= 100) this.log(txn(R.winStreak, "{n} victoire d’affilée !|{n} victoires d’affilée !", { n: fmt(R.winStreak) }));
      // (it. 3419) à partir de 50 victoires d'affilée, chaque palier ouvre un coffre au trésor (une récompense qu'on voit tomber)
      if (R.winStreak >= STREAK.chestFrom) this.openChest();
    }
    const gold = Math.round(m.gold * earlyPace(this.S) * rnd(0.8, 1.2) * (1 + hs.gold / 100) * ((R.events.goldrain || 0) > 0 ? 3 : 1) * (jackpot ? JACKPOT.mul : 1) * (1 + streakGold(R.winStreak) / 100));
    S.gold += gold;
    if (jackpot) { S.stats.jackpots = (+S.stats.jackpots || 0) + 1; this.log(tx("Jackpot ! {0} or d’un coup.", { 0: fmt(gold) })); this.emit("jackpot", { gold }); }
    S.stats.goldTotal = (S.stats.goldTotal || 0) + gold;
    // (it. 4302) victoire parfaite : boss vaincu sans que le héros perde un PV (esquives et boucliers comptent) : or en plus, un mot
    // sur la bande, une bannière aux paliers (PERFECT_BOSS.steps). Fréquente en remontant après une ascension (≈ 60 % des boss,
    // simulate 12 h : la puissance gagnée se sent), rare au record (≈ 0 passé les 20 premières minutes)
    // (it. 4328) série de victoires parfaites d'affilée (remise à zéro par un boss qui touche le héros) : le mot de la bande la montre
    if (m.boss) R.perfectRun = m.touched ? 0 : (R.perfectRun || 0) + 1;
    if (R.perfectRun > (+S.stats.bestPerfectRun || 0)) S.stats.bestPerfectRun = R.perfectRun; // (it. 4352) meilleure série, dans la bulle des boss vaincus
    if (m.boss && !m.touched) {
      const bonus = Math.round(gold * PERFECT_BOSS.gold); S.gold += bonus; S.stats.goldTotal = (S.stats.goldTotal || 0) + bonus;
      S.stats.perfectBoss = (+S.stats.perfectBoss || 0) + 1;
      this.questProgress("flawless", 1); // (it. 4304)
      if (!this._offline) this.emit("perfectBoss", { gold: bonus, n: S.stats.perfectBoss, run: R.perfectRun });
      // (it. 4357) toutes les PERFECT_BOSS.chestEvery victoires parfaites d'affilée : un coffre au trésor (bannière, juice.js)
      if (R.perfectRun > 0 && R.perfectRun % PERFECT_BOSS.chestEvery === 0) { this.emit("perfectRunChest", { n: R.perfectRun }); this.openChest(); }
    }
    if (m.stolen > 0) { S.gold += m.stolen; this.emit("goldBack", { amount: m.stolen }); } // (it. 1865) le bandit rend ce qu'il a volé
    // (it. 926) rythme récent (60 dernières victoires) : estimation du temps restant des quêtes (questEta)
    (R.pace ||= []).push([R.time, gold]); if (R.pace.length > 60) R.pace.shift();
    // Pluie d'éclats : un éclat d'étoile de temps en temps (compte aussi dans la lueur stellaire).
    if ((R.events.shardfall || 0) > 0 && rand() < SHARDFALL_CHANCE) { S.prestige.shards++; S.prestige.total++; this.emit("shardDrop"); this.autoConstellations(); }
    if (m.boss && S.zone > (S.stats.biggestBoss || 0)) { S.stats.biggestBoss = S.zone; this.recAt("biggestBoss"); }
    if (m.boss) this.charmRestore(); // Porte-talisman : l'objet d'avant revient
    // Boss à Malédiction vaincu sous la protection du Talisman de pureté (succès « Cœur pur »)
    if (m.boss && m.mech && m.mech.includes("curse") && hs.purity >= 100) S.stats.pureBoss = (S.stats.pureBoss || 0) + 1;
    S.stats.kills++;
    if (S.stats.kills === 1) this.emit("firstKill"); // (it. 3548) toute première victoire de la partie : un petit moment (dix premières minutes)
    // (it. 3464) victoire ronde (100e, 1 000e, 10 000e…) : fêtée, avec un coffre au trésor
    if (KILL_STEPS.includes(S.stats.kills)) {
      this.log(txn(S.stats.kills, "{n} victoire au total : un coffre au trésor en récompense !|{n} victoires au total : un coffre au trésor en récompense !", { n: fmtFull(S.stats.kills) }));
      this.emit("killStep", { n: S.stats.kills });
      if (JOURNEY_KILLS.includes(S.stats.kills)) this.milestone("kills", S.stats.kills);
      this.openChest();
    }
    if (m.elite) S.stats.elites++;
    // (it. 1382) élite explosive : une part des PV max du héros, sans jamais l'achever
    // (it. 4033) Héraut : vaincu, il déclenche un événement rare
    // (it. 4044) l'événement qu'il annonçait ; déjà en cours : un autre
    if (m.affix === "herald") { const id = m.heraldEv && EVENTS[m.heraldEv] && !(R.events[m.heraldEv] > 0) ? m.heraldEv : this.randomEvent(); if (id) this.startEvent(id); }
    if (m.affix === "explosive" && R.hp > 1) { const d = Math.min(R.hp - 1, hs.hp * ELITE_AFFIXES.explosive.explode); R.hp -= d; this.emit("bossSkill", { id: "explode", dmg: d }); }
    // (it. 943) sortes d'élites vaincues (Bestiaire > Élites, succès « Tueur d'élites »)
    // (it. 956) un compteur par sorte (true des versions précédentes = 1)
    if (m.elite && m.affix && ELITE_AFFIXES[m.affix]) {
      const A = (S.stats.affixesSeen ||= {}), was = affixWins(A[m.affix]);
      A[m.affix] = was + 1;
      if (!was) { // (it. 944) la première victoire sur une sorte est annoncée ; (it. 956) le héros s'en réjouit
        const won = Object.keys(ELITE_AFFIXES).filter((k) => A[k]).length;
        // (it. 984) avec son bonus, comme « Événement découvert » (it. 933)
        this.log(tx("Nouvelle sorte d’élite vaincue : {0} ({1} / {2}), {3} pour toujours.", { 0: ELITE_AFFIXES[m.affix].name, 1: won, 2: Object.keys(ELITE_AFFIXES).length, 3: describeEffects(AFFIX_SEEN_BONUS) }));
        this.emit("eliteNew", { affix: m.affix });
        this.invalidateStats(); // (it. 983) bonus de la collection des élites
      }
    }
    if (m.poupouce) { S.stats.poupouce = (S.stats.poupouce || 0) + 1; this.log(tx("{0} vaincu : {1} or et un objet légendaire !", { 0: POUPOUCE.name, 1: fmt(gold) })); }
    if (m.goblin) { S.stats.goblins = (S.stats.goblins || 0) + 1; this.questProgress("goblin", 1); this.log(`${tx("Gobelin doré attrapé : {0} or !", { 0: fmt(gold) })}`); }
    // (it. 3576) Battue : la victoire compte plusieurs fois (palier franchi, pas seulement atteint pile)
    const beast0 = S.bestiary[m.type] || 0, beastAdd = (this.R.events.greathunt || 0) > 0 ? GREAT_HUNT : 1;
    S.bestiary[m.type] = beast0 + beastAdd;
    if (beastAdd > 1) this.R.huntGot = (this.R.huntGot || 0) + beastAdd - 1;
    // (it. 3506) palier du Bestiaire (10, 100, 1 000, 10 000 victoires d'un monstre) : bonus permanent, autrefois gagné en silence
    if (BESTIARY_TIERS.some((t) => beast0 < t && S.bestiary[m.type] >= t) && MONSTERS[m.type]) {
      const n = BESTIARY_TIERS.find((t) => beast0 < t && S.bestiary[m.type] >= t), name = MONSTERS[m.type].name;
      this.invalidateStats();
      this.questProgress("beast", 1); // (it. 3514)
      if (n >= 100) this.log(tx("Bestiaire : {0} × {1} ! +{2} d’attaque et +{3} d’or pour toujours.", { 0: name, 1: fmt(n), 2: dec(String(BESTIARY_BONUS.atkPct)) + unit("%"), 3: dec(String(BESTIARY_BONUS.gold)) + unit("%") }));
      this.emit("bestiaryTier", { type: m.type, name, n });
    }
    this.questProgress("kill", 1);
    this.questProgress("hunt", 1, m.type);
    if (m.elite) this.questProgress("elite", 1);
    if (m.elite && m.affix) this.questProgress("prey", 1, m.affix); // (it. 946) proie : la bonne sorte d'élite
    if (m.boss) this.questProgress("boss", 1);
    this.questProgress("gold", gold);
    this.petGainXp(m.boss ? 10 : m.elite ? 5 : 1);
    if (eggsAllowed(S) && ((m.boss && rand() < EGG_CHANCE.boss) || (m.elite && rand() < EGG_CHANCE.elite))) this.gainEgg();
    else if ((R.events.nest || 0) > 0 && eggsAllowed(S) && rand() < NEST_CHANCE) this.gainEgg(); // Nichée (events.js)
    if ((R.events.hoard || 0) > 0 && rand() < HOARD_CHANCE) this.openChest(); // (it. 1439) Trésor enfoui
    // (it. 3650) coup démesuré : le dernier coup dépasse de loin les PV du monstre (≥ 10 fois ses PV max : pulvérisé ;
    // ≥ 100 fois : anéanti). Mesure sur 12 h : 6 à 13 % des victoires, 0,5 à 0,9 % ; surtout en remontant après une ascension
    const over = !m.boss && m.max > 0 ? -m.hp / m.max : 0;
    const smash = over >= OVERKILL.annihilate ? 2 : over >= OVERKILL.smash ? 1 : 0;
    if (smash) this.questProgress("smash", 1); // (it. 3658) quête « Pulvériser N monstres »
    if (smash) { S.stats.smashes = (+S.stats.smashes || 0) + 1; if (smash === 2) S.stats.annihilations = (+S.stats.annihilations || 0) + 1; }
    // (it. 3657) plus gros dépassement : record fêté quand un anéantissement le bat (pas le tout premier ; mesure 48 h : 7 à 13 records, max ×1 862 à ×4 179)
    if (smash && over > (+S.stats.bestOverkill || 0)) {
      const before = +S.stats.bestOverkill || 0; S.stats.bestOverkill = Math.round(over); this.recAt("bestOverkill");
      if (smash === 2 && before >= OVERKILL.annihilate) this.emit("overkillRecord", { x: Math.round(over) });
    }
    R.smash = smash;
    this.emit("kill", { mon: m, gold, smash, over });
    // (it. 3686) monstre chatoyant vaincu : compté, et son espèce entre dans la collection
    if (m.shimmer) {
      S.stats.shimmers = (+S.stats.shimmers || 0) + 1;
      const col = (S.stats.shimmerSeen && typeof S.stats.shimmerSeen === "object") ? S.stats.shimmerSeen : (S.stats.shimmerSeen = {});
      const first = !col[m.type]; col[m.type] = (+col[m.type] || 0) + 1;
      this.log(tx("Monstre chatoyant vaincu : {0} ! Dix fois l’or.", { 0: m.name || MONSTERS[m.type]?.name || m.type }));
      // (it. 3739) nouvelle espèce de la collection : +2 % d'or pour toujours (bestiary.js SHIMMER_BONUS)
      if (first) { this.invalidateStats(); this.log(tx("Nouvelle espèce chatoyante : +{0} d’or pour toujours.", { 0: SHIMMER_BONUS.gold + unit("%") })); }
      this.questProgress("shimmer", 1); // (it. 3709) quête « Vaincre un monstre chatoyant »
      this.emit("shimmer", { mon: m, first });
    }
    this.rollRareThings(m);
    this.autoBuyPotions();
    this.autoBuffs();
    this.autoSpells();
    this.autoWorkshop(); // (it. 3376) Contremaître
    this.autoForge();
    this.autoAnvil();
    this.autoTrade();
    this.autoPets();
    this.autoTransmute();
    const pace = earlyPace(this.S); // tout début de partie : plus tranquille (rules.js)
    this.gainXp(Math.max(1, Math.round(m.xp * pace * (1 + hs.xp / 100) * ((R.events.wisdom || 0) > 0 ? 3 : 1)))); // Souffle de sagesse : ×3
    if (m.boss || m.elite || m.poupouce || (R.events.bounty || 0) > 0 || rand() < DROP_CHANCE * pace * (1 + hs.drop / 100)) { // Corne d’abondance : butin à chaque victoire
      // (it. 1730, demande de Victor) Poupouce : un objet légendaire garanti
      // (it. 3180) Faveur royale : au moins rare pendant l'événement
      const regal = (R.events.regal || 0) > 0;
      const it = this.newItem(Math.max(regal ? REGAL_MIN : 0, m.poupouce ? LEGENDARY : m.champion ? CHAMPION.minRarity : m.boss ? 2 : m.elite ? Math.max(ELITE.minRarity, ELITE_AFFIXES[m.affix]?.minRarity || 0) : 0), this.S.zone, true);
      if (regal) this.R.regalGot = (this.R.regalGot || 0) + 1;
      // (it. 3361) Forge céleste : l'objet arrive déjà forgé
      if ((R.events.skyforge || 0) > 0 && (it.plus || 0) < SKYFORGE_PLUS) { it.plus = SKYFORGE_PLUS; this.R.skyforgeGot = (this.R.skyforgeGot || 0) + 1; }
      // (it. 3584) Marteau du maître : un cran de forge en plus, parfois
      const pf = +hs.preforge || 0;
      if (pf > 0 && (it.plus || 0) < MAX_PLUS && rand() * 100 < pf) it.plus = (it.plus || 0) + 1;
      if (it.r >= 2) this.questProgress("loot", 1);
      this.addToBag(it);
      this.emit("loot", { item: it, mon: m, ground: this.R.grounded === it.id }); // ground : resté au sol (sac plein)
      // (it. 1779) le Journal ne promet pas un légendaire perdu (sac plein, règle de Victor)
      if (m.poupouce && this.R.grounded === it.id) this.log(tx("Le légendaire de Poupouce est resté au sol : sac plein."));
    }
    // (it. 4174) le premier champion vaincu : une étape du Carnet de route
    if (m.champion && !(S.stats.champions > 0) && !(S.journey || []).some((e) => e && e.k === "champ")) this.milestone("champ");
    if (m.champion) { S.stats.champions = (S.stats.champions || 0) + 1; this.questProgress("champion", 1); this.log(`${tx("Champion vaincu : {0} or et un butin épique !", { 0: fmt(gold) })}`); }
    else if (m.elite) this.logSale("elite", tx("Élites vaincues"), gold); // cumul : une ligne au lieu d'une par élite
    if (m.boss) {
      S.stats.bosses++;
      // (it. 4359) boss vaincus par capacité (Bestiaire > Capacités des boss : « ✓ ×N », une collection qui se remplit)
      if (Array.isArray(m.mech)) {
        const W = (S.stats.mechWins && typeof S.stats.mechWins === "object" && !Array.isArray(S.stats.mechWins)) ? S.stats.mechWins : (S.stats.mechWins = {});
        for (const id of m.mech) {
          if (typeof id !== "string") continue;
          const first = !(+W[id] > 0); W[id] = (+W[id] || 0) + 1;
          // (it. 4374) première victoire sur une capacité : un bonus pour toujours (bosses.js MECH_SEEN_BONUS), annoncé comme les élites
          if (first && BOSS_MECHANICS[id] && !UNIQUE_MECHS.includes(id)) {
            const won = mechsBeaten(S), all = Object.keys(BOSS_MECHANICS).filter((k) => !UNIQUE_MECHS.includes(k)).length;
            this.log(tx("Nouvelle capacité de boss vaincue : {0} ({1} / {2}), {3} pour toujours.", { 0: BOSS_MECHANICS[id].name, 1: won, 2: all, 3: describeEffects(MECH_SEEN_BONUS) }));
            if (!this._offline) this.emit("mechNew", { id });
            this.invalidateStats();
          }
        }
      }
      const tries = (S.bossDefeats && S.bossDefeats[S.zone]) || 0;
      if (tries) { // boss qui avait mis le héros K.O. : enfin vaincu (un moment à marquer)
        delete S.bossDefeats[S.zone]; // il retrouve toute sa force
        this.emit("bossNemesis", { name: m.name || tx("Boss"), tries, fem: !!m.fem, gender: m.gender }); // (it. 960) accord du message
      }
      this.freeHero(S.zone);
      R.deaths = 0;
      if (m.final) { // le Briseur d'Étoiles vaincu : fin de l'histoire la première fois (le jeu continue)
        const first = !storyWon(S);
        (S.story ||= { intro: true, read: {} }).won = true;
        if (first) { S.story.wonAt = Date.now(); this.milestone("final", 1); }
        this.log(first ? tx("Le Briseur d’Étoiles est vaincu ! Le ciel se rallume.") : tx("Le Briseur d’Étoiles, vaincu une fois de plus."));
        this.emit("starbreaker", { first });
        this.gainRelic("crown");
      }
      if (m.relic) { S.stats.majors = (+S.stats.majors || 0) + 1; this.gainRelic(m.relic, !!m.echo); } // boss majeur (ou écho) vaincu : sa relique
      if (S.autoAdvance) {
        // Vrai record : au-delà de la meilleure zone de TOUTES les courses (pas seulement de celle-ci,
        // sinon chaque boss d'une course après ascension annonçait « Nouveau record ! »).
        const record = S.zone + 1 > recordZone(S);
        S.zone++;
        if (S.zone > S.best && typeof S.runTime === "number") S.bestTime = Math.round(S.runTime); // (it. 3498) moment où la course atteint sa zone record
        if (S.zone > S.best) R.wallDeaths = []; // il avance : plus bloqué (fin de l'alerte, demande 22)
        S.best = Math.max(S.best, S.zone);
        this.emit("zoneUp", { zone: S.zone, record });
        // (it. 3802) prime de record : chaque record de zone multiple de 10 offre un coffre au trésor (qui peut être doré)
        // (it. 3839) grand palier (zone 50, 100, 150…, déjà « Cap franchi ») : la prime est un coffre doré
        if (record && S.zone % 10 === 0) { S.stats.recordPrizes = (+S.stats.recordPrizes || 0) + 1; this.log(tx("Prime de record : un coffre au trésor pour la zone {0} !", { 0: S.zone })); this.openChest({ golden: S.zone % 50 === 0 }); }
        this.surgeStep(gold);
        this.caughtUpCheck();
        // Carnet : record tous les 5 zones jusqu'à 50, puis tous les 10 (sinon 40 entrées d'ici la zone 200).
        if (record && journeyZoneStep(S.zone)) this.milestone("zone", S.zone);
        this.questProgress("zone", 0);
        // (it. 959) accord ; (it. 966) neutre et pluriel (russe, polonais)
        this.log(`${m.name || tx("Boss")} ${agreeDefeated(tx(m.fem ? "vaincue ! En route vers : {0}." : "vaincu ! En route vers : {0}.", { 0: zoneName(S.zone) }), m.gender)}`);
      } else this.log(tx("Boss vaincu ! Ton héros reste farmer ici."));
      S.kills = 0;
      R.lineupZone = 0; // nouvelle série de monstres
    } else S.kills++;
    R.corpse = { mon: m, t: 0.45, smash: R.smash || 0 }; R.smash = 0;
    R.mon = null;
    R.mode = "walk";
    this.startLeg(rnd(SPAWN_DELAY[0], SPAWN_DELAY[1]));
    this.changed();
  }

  /** Le monstre quitte le combat sans récompense (gobelin enfui). */
  monsterFlees() {
    const S = this.S, R = this.R, m = R.mon;
    this.emit("flee", { mon: m });
    this.log(m.affix === "fugitive" ? tx("Le Fugitif s’est échappé…") : tx("Le gobelin doré s’est enfui avec son or…")); // (it. 3604)
    S.kills++;
    R.corpse = { mon: m, t: 0.45, fled: true }; // (it. 3617) fuite : le mode mini le fait partir vers la droite
    R.mon = null;
    R.mode = "walk";
    this.startLeg(rnd(SPAWN_DELAY[0], SPAWN_DELAY[1]));
    this.changed();
  }

  /** (it. 3516) Or gagné au total (toutes sources, gardé à l'ascension) : chaque puissance de 10 (1 k, 10 k… 1 Md…) est fêtée une fois ;
   *  plusieurs franchies d'un coup (retour d'absence, ancienne sauvegarde) : une seule annonce, la plus haute. */
  goldStepCheck() {
    const st = this.S.stats, gt = +st.goldTotal || 0;
    if (!(gt >= 1000)) return;
    const e = Math.min(300, Math.floor(Math.log10(gt) + 1e-9));
    if (!(e > (+st.goldStep || 0))) return;
    st.goldStep = e;
    const n = 10 ** e;
    this.log(tx("{0} d’or gagnés au total !", { 0: fmtRound(n) }));
    this.emit("goldStep", { n });
  }

  /** (it. 3498) La course rejoint la zone record de la course précédente : fêté une fois, avec le temps mis et celui d'avant. */
  caughtUpCheck() {
    const S = this.S, L = S.prestige && S.prestige.lastRun;
    if (!L || S.caughtUp || !(+L.best > 1) || S.zone < L.best || typeof S.runTime !== "number") return;
    S.caughtUp = true;
    const time = Math.round(S.runTime), prev = +L.time || 0;
    this.log(prev > 0 ? tx("Course précédente rattrapée : zone {0} en {1} (avant : {2}) !", { 0: L.best, 1: durText(time), 2: durText(prev) }) : tx("Course précédente rattrapée : zone {0} en {1} !", { 0: L.best, 1: durText(time) }));
    this.emit("caughtUp", { zone: L.best, time, prev });
  }

  /** (it. 3555) Fin d'un beau déferlement (10 zones ou plus) : dite sobrement, comme une série de victoires perdue. */
  surgeEnd() {
    const n = this.R.surge || 0;
    // (it. 3567) record personnel battu pendant cette série : fêté à sa fin (une fois, pas à chaque zone)
    if (n >= 10) {
      if (this.R.surgeRec) this.log(txn(n, "Record de déferlement : {n} zone d’affilée !|Record de déferlement : {n} zones d’affilée !", { n: fmt(n) })); // (it. 3568) gardé au Journal
      this.emit("surgeEnd", { n, record: !!this.R.surgeRec });
    }
    this.R.surgeRec = false;
  }

  /** (it. 3490) Déferlement : une zone franchie moins de SURGE.gap s après la précédente prolonge la série ; paliers fêtés et payés. */
  surgeStep(bossGold) {
    const S = this.S, R = this.R, t = R.time;
    const keep = R.surgeT != null && t - R.surgeT <= surgeGap(this.stats().surge);
    if (!keep) this.surgeEnd();
    R.surge = keep ? (R.surge || 1) + 1 : 1;
    R.surgeT = t;
    // (it. 3567) record d'avant la série : le battre (si on en avait un) sera fêté à la fin
    if (R.surge === 1) { R.surgeRec = false; R.surgeBest0 = +S.stats.bestSurge || 0; }
    if (R.surge > (+R.surgeBest0 || 0) && (+R.surgeBest0 || 0) >= 2) R.surgeRec = true;
    if (R.surge > (+S.stats.bestSurge || 0)) { S.stats.bestSurge = R.surge; this.recAt("bestSurge"); }
    this.questProgress("surge", R.surge); // (it. 3557)
    if (!SURGE.steps.includes(R.surge)) return;
    const gold = Math.round(Math.max(0, +bossGold || 0) * SURGE.goldMul * R.surge / 5 * (activeDayMod(S)?.surgeGold || 1)); // (it. 3587) Jour du torrent
    S.gold += gold; S.stats.goldTotal = (S.stats.goldTotal || 0) + gold;
    this.log(txn(R.surge, "Déferlement : {n} zone d’affilée ! +{0} or|Déferlement : {n} zones d’affilée ! +{0} or", { n: R.surge, 0: fmt(gold) }));
    this.emit("surge", { n: R.surge, gold });
  }

  heroDown() {
    const S = this.S, R = this.R;
    if (R.mon && R.mon.boss) (S.bossDefeats ||= {})[S.zone] = (S.bossDefeats[S.zone] || 0) + 1; // usure du boss
    if (R.mon && R.mon.boss) R.perfectRun = 0; // (it. 4379, relecture de code) une défaite contre un boss rompt la série de victoires parfaites
    R.mode = "dead"; R.deadT = 2.5; R.mon = null;
    S.stats.deaths++; R.deaths++;
    // Défaites près du record : sert à suggérer une ascension quand le héros bloque.
    if (S.zone >= S.best - 1) (R.wallDeaths ||= []).push(R.time);
    this.R.pierce = 0; // héros à terre : les dégâts perçants en réserve se perdent
    // (it. 3406) la série de victoires s'arrête (dite si elle était belle)
    if ((R.winStreak || 0) >= 25) this.emit("streakLost", { n: R.winStreak, record: !!R.streakRecSaid && R.winStreak >= (+S.stats.bestStreak || 0) }); // (it. 4389) série record
    R.winStreak = 0; R.streakRecSaid = false;
    this.surgeEnd(); R.surge = 0; R.surgeT = null; // (it. 3490) le déferlement s'arrête aussi
    this.emit("heroDown");
    // Bloqué depuis peu : prévenir une fois par record (l'interface affiche aussi un repère tant que ça dure).
    const st = this.stuckInfo();
    if (st && R.stuckWarned !== S.best) { R.stuckWarned = S.best; this.emit("stuck", st); }
    if (this.autoAscend()) return;
    if (R.deaths >= 2 && S.zone > 1) {
      S.zone--; R.deaths = 0; S.kills = 0;
      this.logRepeat(tx("Trop dur : ton héros recule vers ") + zoneName(S.zone) + cend());
    } else {
      S.kills = 0;
      // Impossible de reculer (zone 1) : nouvelle série de monstres, sinon un monstre trop fort en tête bloquerait tout.
      if (R.deaths >= 2) { R.lineupZone = 0; R.deaths = 0; }
      this.logRepeat(tx("Ton héros est tombé. La progression de la zone repart à zéro."));
    }
    this.changed();
  }

  /* ---------- Progression hors ligne ---------- */
  /** Applique `sec` secondes d'absence. Renvoie un résumé, ou null si rien. */
  /** Plafond de la progression hors ligne, en secondes (8 h + constellation de la Lune). */
  /** Zone de départ de la prochaine course (constellation La Route, au plus 5 zones sous le record de la course). */
  nextStartZone() { return ascendStartZone(prestigeEffects(this.S), this.S.best); }

  /** Élites parmi `kills` victoires hors ligne (mêmes règles que la série de monstres, lineup()). */
  /** (it. 976) Chance qu'une victoire soit une élite (bénédiction, Appât des champions), sans tirage. */
  eliteChancePerKill(hs) {
    const S = this.S;
    if (S.zone < ELITE.minZone && !(S.prestige.count > 0)) return 0;
    return Math.min(1, ELITE.chance * (activeDayMod(S)?.elite || 1) * (1 + (hs.elites || 0) / 100));
  }

  offlineElites(kills, hs) {
    const x = kills * this.eliteChancePerKill(hs);
    return Math.floor(x) + (rand() < x % 1 ? 1 : 0);
  }

  offlineCapS() { return OFFLINE_CAP_S + (prestigeEffects(this.S).offlineH || 0) * 3600; }

  applyOffline(sec) {
    const capped = sec > this.offlineCapS();
    sec = Math.min(sec, this.offlineCapS());
    if (sec < 30) return null;
    const S = this.S;
    // (it. 4379, relecture de code) AVANT toute progression : le défi de la semaine de départ (sinon les élites, champions, gobelins et chatoyants de
    // l'absence, comptés plus haut, manquaient au « 📅 +N » du résumé) et le mode hors ligne (sinon un défi accompli pendant l'absence était fêté au retour)
    const wk0 = S.weekly && typeof S.weekly === "object" ? { key: S.weekly.key, n: +S.weekly.n || 0 } : null;
    this._offline = true;
    // Statistiques sans élixirs : leur effet est compté au prorata de leur durée restante.
    const hs = heroStats(S, S.equip, { buffs: false }), b = monsterBase(S.zone, false);
    // (it. 839) Herboriste perpétuel : il rachète les élixirs pendant l'absence comme en jeu (avant, leur effet
    // s'épuisait hors ligne). Chaque élixir qu'il peut payer (même réserve de 4 fois le prix) couvre toute l'absence.
    const herbs = this.offlineBuffs(sec);
    // (it. 1348) parts figées AVANT de retirer l'absence aux durées : l'or et l'expérience les lisaient après, donc un
    // parchemin de 10 min comptait pour 0 pendant une heure d'absence, et ceux de l'Herboriste (couvrant toute
    // l'absence) pour ≈ 60 s seulement. Valeurs lues dans BUFF_EFFECTS (elles étaient écrites en dur).
    const shares = {};
    for (const id in BUFF_EFFECTS) shares[id] = Math.min(S.buffs[id] || 0, sec) / sec;
    const share = (id) => shares[id] || 0;
    const atkBoost = 1 + BUFF_EFFECTS.elixir.atkPct / 100 * share("elixir");
    // (it. 568) + les sorts de dégâts appris (héros, compagnon à moitié) : avant, l'absence les ignorait
    // (it. 577) + le Drone stellaire et le Cœur de l'aube (reliques) : l'absence les ignorait
    const drone = this.droneDps(hs);
    const dps = (heroDps(hs) + this.spellDps(hs)) * atkBoost * (1 + hs.burn / 100 * 1.5) + drone;
    // (it. 1349) Potion de célérité au prorata de sa durée (elle était ignorée hors ligne)
    const perKill = b.hp / dps + approachTime() / (1 + ((hs.moveSpd || 0) + BUFF_EFFECTS.haste.moveSpd * share("haste")) / 100);
    const taken = b.atk / b.interval * (b.hp / dps) * 40 / (40 + hs.def) * (1 - hs.dodge / 100) * heartGuard(S) * (1 - duoGuard(S));
    const eff = Math.min(0.9, (taken > hs.hp * 0.8 ? 0.25 : 0.6) * (1 + hs.offline / 100));
    const kills = Math.floor(sec / perKill * eff);
    for (const id in S.buffs) S.buffs[id] = Math.max(0, (S.buffs[id] || 0) - sec);
    this.invalidateStats();
    if (kills < 1) return null;
    const bagBefore = new Set(S.bag.map((i) => i.id)), lvl0 = S.lvl, journey0 = (S.journey || []).length;
    const golden0 = +S.stats.goldenChests || 0; // (it. 3665) coffres dorés trouvés pendant l'absence, comptés dans le résumé
    const qDone0 = S.quests.slots.filter(questDone).length; // (it. 970) quêtes accomplies pendant l'absence
    // (it. 1452) gobelins dorés pendant l'absence : attrapés si le héros abat un gobelin (0,7× les PV) avant sa fuite ;
    // leur or (×15) compte avec le reste
    const gx = b.hp * MONSTERS.goblin.hp / dps < GOBLIN.flee ? kills * GOBLIN.chance * (activeDayMod(S)?.goblin || 1) : 0;
    const goblins = Math.floor(gx) + (rand() < gx % 1 ? 1 : 0);
    // (it. 1643) Poupouce pendant l'absence (rare, sans défense : toujours vaincu) ; son or (×5) compte avec le reste
    const px = S.zone >= POUPOUCE.minZone ? kills * POUPOUCE.chance * (activeDayMod(S)?.poupouce || 1) : 0;
    const poupouce = Math.floor(px) + (rand() < px % 1 ? 1 : 0);
    if (poupouce) S.stats.poupouce = (+S.stats.poupouce || 0) + poupouce;
    // (it. 3700) monstres chatoyants pendant l'absence (un sur 400, dix fois l'or) : comptés, et leurs espèces entrent dans la collection
    const sx = kills * this.shimmerChance(), shimmers = Math.floor(sx) + (rand() < sx % 1 ? 1 : 0);
    let shimmersNew = 0;
    if (shimmers) {
      S.stats.shimmers = (+S.stats.shimmers || 0) + shimmers;
      const col = (S.stats.shimmerSeen && typeof S.stats.shimmerSeen === "object") ? S.stats.shimmerSeen : (S.stats.shimmerSeen = {});
      const zm = zoneDef(S.zone).monsters;
      for (let i = 0; i < shimmers; i++) { const t = pick(zm); if (!(+col[t] > 0)) shimmersNew++; col[t] = (+col[t] || 0) + 1; }
      this.questProgress("shimmer", shimmers); // (it. 3709)
    }
    // (it. 882, 1348) élites rencontrées pendant l'absence, aux mêmes chances qu'en jeu (bénédiction du jour, Appât des champions,
    // Encens de chasse au prorata)
    const elites = this.offlineElites(kills, { ...hs, elites: (hs.elites || 0) + BUFF_EFFECTS.lure.elites * share("lure") });
    // (it. 1262) champions vaincus pendant l'absence (chance par monstre, dès CHAMPION.minZone) ; (it. 1276) dans le résumé d'absence
    let champs = 0;
    if (S.zone >= CHAMPION.minZone) { const x = kills * CHAMPION.chance * (activeDayMod(S)?.champion || 1); champs = Math.floor(x) + (rand() < x % 1 ? 1 : 0); }
    // (it. 2886) comptées vaincues mais payées comme des monstres ordinaires : une élite rapporte ×4 en or et ×3 en expérience en jeu,
    // un champion ×5 et ×4 de plus ; hors ligne, l'or ne valait que 22 à 46 % de celui d'une heure en jeu (victoires : 74 à 83 %)
    const eliteGold = elites * (ELITE.gold - 1) + champs * ELITE.gold * (CHAMPION.gold - 1), eliteXp = elites * (ELITE.xp - 1) + champs * ELITE.xp * (CHAMPION.xp - 1);
    const gold = Math.round((kills + eliteGold + goblins * (MONSTERS.goblin.gold - 1) + poupouce * (POUPOUCE.gold - 1) + shimmers * (SHIMMER.gold - 1)) * b.gold * earlyPace(S) * (1 + hs.gold / 100 + BUFF_EFFECTS.fortune.gold / 100 * share("fortune")));
    if (goblins) { S.stats.goblins = (S.stats.goblins || 0) + goblins; this.questProgress("goblin", goblins); }
    S.stats.goldTotal = (S.stats.goldTotal || 0) + gold;
    S.stats.offlineTime = (S.stats.offlineTime || 0) + sec;
    const xp = Math.round((kills + eliteXp) * b.xp * earlyPace(S) * (1 + hs.xp / 100 + BUFF_EFFECTS.wisdom.xp / 100 * share("wisdom")));
    S.gold += gold;
    S.stats.kills += kills;
    // (it. 4117) paliers de victoires du Carnet de route franchis pendant l'absence (en jeu : à la victoire exacte, que l'ajout en bloc saute)
    for (const n of JOURNEY_KILLS) if (n > S.stats.kills - kills && n <= S.stats.kills) this.milestone("kills", n);
    const types = zoneDef(S.zone).monsters, tiers0 = bestiaryTiersTotal(S); // (it. 3509) paliers du Bestiaire franchis pendant l'absence
    // (it. 883) la quête « Chasser N … » avance avec les victoires du bon type (avant : figée pendant l'absence)
    types.forEach((t, i) => { const n = Math.floor(kills / types.length) + (i < kills % types.length ? 1 : 0); S.bestiary[t] = (S.bestiary[t] || 0) + n; if (n) this.questProgress("hunt", n, t); });
    const beastTiers = bestiaryTiersTotal(S) - tiers0; if (beastTiers > 0) { this.invalidateStats(); this.questProgress("beast", beastTiers); } // bonus des paliers : compté tout de suite ; quête (it. 3514)
    this.questProgress("kill", kills);
    this.questProgress("gold", gold);
    // (it. 882) Élites rencontrées pendant l'absence, aux mêmes chances qu'en jeu (bénédiction du jour, Appât des
    // champions) : avant, une quête « élites » restait à 0 toute la nuit malgré des milliers de victoires.
    // (it. 1348) l'Encens de chasse compte aussi, au prorata de sa durée restante
    if (champs && !(S.stats.champions > 0) && !(S.journey || []).some((e) => e && e.k === "champ")) this.milestone("champ"); // (it. 4174) aussi pendant l'absence
    if (champs) { S.stats.champions = (S.stats.champions || 0) + champs; this.questProgress("champion", champs); }
    if (elites) { S.stats.elites += elites; this.questProgress("elite", elites);
      // (it. 946) proies pendant l'absence : chaque élite a une sorte au hasard (1 chance sur na d'être la bonne)
      const na = Object.keys(ELITE_AFFIXES).length;
      for (const q of S.quests.slots) if (q.kind === "prey") { const x = elites / na, n = Math.floor(x) + (rand() < x % 1 ? 1 : 0); if (n) this.questProgress("prey", n, q.type); }
      // (it. 1397) compteurs par sorte (Bestiaire, succès Démineur) : avant, ils n'avançaient qu'en jeu. Seules les sortes
      // déjà vaincues comptent : la découverte d'une nouvelle sorte reste un moment du jeu en direct (annonce, bonus).
      const A = (S.stats.affixesSeen ||= {});
      for (const k of Object.keys(ELITE_AFFIXES)) { if (!affixWins(A[k])) continue; const x = elites / na, n = Math.floor(x) + (rand() < x % 1 ? 1 : 0); if (n) A[k] = affixWins(A[k]) + n; } }
    // (it. 883) coups critiques : au moins un coup par victoire, aux chances de critique du héros (estimation basse)
    const crits = Math.floor(kills * Math.min(1, Math.max(0, hs.crit) / 100));
    if (crits) { S.stats.crits = (+S.stats.crits || 0) + crits; this.questProgress("crit", crits); }
    // (it. 4114) familiers arrivés au niveau maximum pendant l'absence (combats et expéditions récupérées) : dans le résumé
    // (it. 4243) défi de la semaine avant l'absence (même semaine seulement), pour « 🗓 +N » dans le résumé
    const petMax0 = new Set(Object.keys(S.pets.owned).filter((id) => S.pets.owned[id] && S.pets.owned[id].lvl >= PET_MAX_LVL));
    this._offline = true; // (it. 4116) dès ici : un familier arrivé au maximum pendant l'absence est dans le résumé, sans bannière au retour (comme les objets parfaits)
    this.petGainXp(Math.floor(kills / 2));
    S.xp += xp;
    while (S.xp >= xpNeed(S.lvl)) { S.xp -= xpNeed(S.lvl); S.lvl++; }
    this.noteLevels(lvl0, S.lvl);
    if (S.lvl > lvl0) this.questProgress("level", S.lvl - lvl0); // (it. 1406) aussi pendant l'absence
    // Grimoire de l'éveil : les points gagnés pendant l'absence se dépensent comme en jeu (sinon ils attendaient le niveau suivant).
    if (S.lvl > lvl0 && hasUnlock(S, "autoLevel")) {
      this.invalidateStats();
      if (S.settings.autoTalents) this.autoSpendTalents();
      if (S.settings.autoSkills) this.autoSpendSkills();
    }
    this.invalidateStats();
    // (it. 1349) Trèfle à quatre feuilles au prorata de sa durée (ignoré hors ligne jusque-là)
    // (it. 2731) arrondi au hasard (même moyenne) : l'arrondi par défaut donnait toujours 0 objet à un débutant (54 monstres en 10 min
    // d'absence : 0,4 objet attendu), son retour ne rapportait jamais rien à ranger
    const dropsRaw = kills * DROP_CHANCE * earlyPace(S) * (1 + (hs.drop + BUFF_EFFECTS.luck.drop * share("luck")) / 100) * 0.3;
    const drops = Math.min(30, Math.floor(dropsRaw) + (rand() < dropsRaw % 1 ? 1 : 0));
    // (it. 3463) objets parfaits trouvés pendant l'absence : comptés pour le résumé, sans bannière ni son au retour (_offline)
    const perfects0 = +S.stats.perfects || 0, powers0 = powersFound(S); this._offline = true; // (it. 3545) pouvoirs découverts pendant l'absence
    const grounded0 = +S.stats.grounded || 0; // (it. 2567) tout ce qui reste au sol pendant l'absence (coffres compris), pas seulement le butin des combats
    let best = -1, bestItem = null, onGround = 0, bestLost = null; // (it. 2523) bestLost : le plus rare ni gardé (sol, vente auto)
    // (it. 1730) chaque Poupouce vaincu pendant l'absence laisse aussi son objet légendaire
    let ppLeg = 0; let chEpic = 0; // (it. 1780) légendaires de Poupouce vraiment rangés (sac plein : restés au sol)
    // (it. 2905) chaque champion vaincu pendant l'absence laisse aussi son objet épique garanti, comme en jeu et comme Poupouce
    // Trouvailles rares, à moitié moins fréquentes qu'en jeu : plumes du vent (vitesse permanente) et coffres.
    // (it. 2978) plafond arrondi à l'entier supérieur : celui des coffres (3 × bonus de coffres, ex. 6,6) donnait un compte décimal ;
    // Array(6.6) plantait le résumé d'absence (it. 2944) ; les anciennes boucles « for (i < 6,6) » en ouvraient 7 : même compte qu'avant
    const roll = (p, cap) => { const x = kills * p * 0.5; return Math.min(Math.ceil(cap), Math.floor(x) + (rand() < x % 1 ? 1 : 0)); };
    const dmc = (activeDayMod(S)?.chest || 1) * (1 + (hs.chests || 0) / 100), feathers = roll(FEATHER.normal, 5), chests = roll(CHEST.normal * dmc, 3 * dmc);
    if (feathers) { S.stats.feathers = (S.stats.feathers || 0) + feathers; this.gainSpeed(feathers * FEATHER.gain, tx("Plumes du vent trouvées en ton absence")); }
    // (it. 4362) Filet à étoiles : les étoiles filantes de l'absence, à moitié moins fréquentes qu'en jeu comme les plumes (10 au plus) ; même récompense
    let stars = 0, starGold = 0;
    if (hasUnlock(S, "starNet")) {
      const x = sec / ((STAR.minS + STAR.maxS) / 2) * 0.5;
      stars = Math.max(0, Math.min(10, Math.floor(x) + (rand() < x % 1 ? 1 : 0)));
      for (let i = 0; i < stars; i++) { const g1 = Math.round(3 * Math.pow(1.25, S.best - 1) * 150); if (Number.isFinite(g1)) { starGold += g1; S.gold += g1; } this.questProgress("star", 1); }
      if (stars) { S.stats.stars = (+S.stats.stars || 0) + stars; S.stats.goldTotal = (S.stats.goldTotal || 0) + starGold; this.gainSpeed(stars * STAR.speedGain, tx("Étoiles filantes attrapées en ton absence")); }
    }
    // (it. 2943) les objets garantis d'abord (légendaires de Poupouce, épiques des champions) : rangés après le butin ordinaire, ils restaient
    // au sol dès que le sac se remplissait (fin de partie, sac de 24 : 1 épique rangé sur 7 champions)
    // (it. 2944) puis les coffres (au moins un objet rare : rare, épique ou légendaire), avant le butin ordinaire : ouverts après, leur objet
    // restait au sol dès que le sac s'était rempli d'objets ordinaires
    // (it. 2945) le butin ordinaire tiré d'avance et rangé du plus rare au moins rare : tiré au fil de l'eau, un légendaire venu en
    // dernier restait au sol derrière des objets communs
    const dropItems = Array.from({ length: drops }, () => this.newItem(0)).sort((a, b) => b.r - a.r);
    const kinds = [...Array(poupouce).fill("pp"), ...Array(champs).fill("ch"), ...Array(chests).fill("chest"), ...dropItems.map(() => "drop")];
    let di = 0;
    for (const kind of kinds) {
      if (kind === "chest") { this.openChest(); continue; }
      const it = kind === "drop" ? dropItems[di++] : this.newItem(kind === "pp" ? LEGENDARY : CHAMPION.minRarity);
      best = Math.max(best, it.r);
      // Objet à montrer au retour : de préférence une amélioration, sinon le plus rare gardé.
      if (it.r >= 2) this.questProgress("loot", 1); // (it. 883) butin rare ou mieux, gardé ou non (comme en jeu)
      const autoSold = !!(S.autoSell[RARITIES[it.r].id] && hasUnlock(S, "autoSell"));
      const kept = this.addToBag(it, true);
      if (!kept && !autoSold) onGround++; // (it. 1219) sac plein : resté au sol, signalé dans le résumé d'absence
      if (kept && kind === "pp") ppLeg++;
      if (kept && kind === "ch") chEpic++; // (it. 2943) épiques des champions vraiment rangés (sac plein : au sol)
      if (!kept && (!bestLost || it.r > bestLost.r)) bestLost = it;
      if (kept && (!bestItem || (this.isUpgrade(it) && !this.isUpgrade(bestItem)) || (it.r > bestItem.r && this.isUpgrade(it) === this.isUpgrade(bestItem)))) bestItem = it;
    }
    // Automatismes achetés : ils ont « travaillé » pendant l'absence (une seule ligne de journal chacun).
    // (it. 843) Grimoire des sorts : comme en jeu, au plus 3 rangs par minute d'absence, chacun à moins d'un dixième de
    // l'or (avant, il ne faisait rien hors ligne et l'or de la nuit attendait le retour).
    let spells = 0;
    for (const max = Math.min(300, 3 * Math.floor(sec / 60)); spells < max;) {
      const n = this.autoSpells({ force: true });
      spells += n;
      if (n < 3) break;
    }
    if (spells) this.log(txn(spells, "Grimoire des sorts : {n} rang appris pendant ton absence.|Grimoire des sorts : {n} rangs appris pendant ton absence."));
    // (it. 3376) Contremaître : même rythme que le Grimoire (3 niveaux par minute d'absence au plus)
    let wsN = 0;
    for (const max = Math.min(300, 3 * Math.floor(sec / 60)); wsN < max;) { const n = this.autoWorkshop({ force: true }); wsN += n; if (n < 3) break; }
    if (wsN) this.log(txn(wsN, "Contremaître : {n} amélioration d’atelier pendant ton absence.|Contremaître : {n} améliorations d’atelier pendant ton absence."));
    const traded = this.offlineTrade(sec);
    if (traded) this.log(txn(traded, "Marchand attitré : {n} objet acheté pendant ton absence.|Marchand attitré : {n} objets achetés pendant ton absence."));
    let forged = 0;
    this._quiet = true;
    try { while (forged < 200 && this.autoForge()) forged++; } finally { this._quiet = false; }
    if (forged) this.log(txn(forged, "Maître de forge : {n} amélioration pendant ton absence.|Maître de forge : {n} améliorations pendant ton absence."));
    let anviled = 0;
    this._quiet = true;
    try { while (anviled < 50 && this.autoAnvil()) anviled++; } finally { this._quiet = false; }
    if (anviled) this.log(txn(anviled, "Forgeron des astres : {n} objet remonté pendant ton absence.|Forgeron des astres : {n} objets remontés pendant ton absence."));
    const transmuted = this.autoTransmute().length;
    this._petT = 0;
    const goldPet0 = S.gold, petWork = this.autoPets();
    // (it. 968) or des expéditions récupérées au retour par le Grand intendant : souvent la plus grosse part (la bulle
    // n'annonçait que l'or des combats : « +6,91 Md » pour +18,5 Md en tout)
    const petGold = Math.max(0, S.gold - goldPet0);
    this.R.hp = this.stats().hp;
    const h = Math.floor(sec / 3600), mn = Math.floor(sec % 3600 / 60);
    // kept : objets nouveaux dans le sac (remplacements quand il est plein et coffres compris ; avant, la différence
    // de taille du sac affichait « 0 » dès qu'il était plein).
    onGround = Math.max(onGround, (+S.stats.grounded || 0) - grounded0);
    this._offline = false;
    const summary = {
      perfects: Math.max(0, (+S.stats.perfects || 0) - perfects0),
      petMaxed: Object.keys(S.pets.owned).filter((id) => S.pets.owned[id] && S.pets.owned[id].lvl >= PET_MAX_LVL && !petMax0.has(id)).map((id) => PET_INDEX[id] && PET_INDEX[id].name).filter(Boolean), // (it. 4114)
      beastTiers, // (it. 3509)
      powers: Math.max(0, powersFound(S) - powers0), // (it. 3545)
      seconds: sec, duration: durText(sec), zone: zoneName(S.zone),
      // (it. 3257) l'absence a traversé minuit : le résumé annonce la bénédiction du nouveau jour
      newDay: new Date(Date.now() - sec * 1000).toDateString() !== new Date().toDateString(),
      stars, starGold, // (it. 4362)
      weeklyGain: S.weekly && wk0 && S.weekly.key === wk0.key ? Math.max(0, (+S.weekly.n || 0) - wk0.n) : 0, // (it. 4243)
      kills, gold, petGold, questsDone: Math.max(0, S.quests.slots.filter(questDone).length - qDone0), xp, newLevel: S.lvl > lvl0 ? S.lvl : 0, kept: S.bag.filter((i) => !bagBefore.has(i.id)).length, best, feathers, chests, goldenChests: Math.max(0, (+S.stats.goldenChests || 0) - golden0),
      steps: (S.journey || []).slice(journey0),
      capped, capH: Math.round(this.offlineCapS() / 3600), bestItemId: bestItem ? bestItem.id : null, bestLostName: bestLost ? itemName(bestLost) : null, bestLostR: bestLost ? bestLost.r : -1, onGround, forged, anviled, transmuted, petWork, herbs, traded, spells, elites, champions: champs,
      goblins, poupouce, poupouceLeg: ppLeg, champEpics: chEpic, shimmers, shimmersNew, // (it. 3700) // (it. 1780) ; (it. 1643) les gobelins n'arrivaient jamais jusqu'à la fenêtre (ligne prévue depuis l'it. 1452)
    };
    // (it. 1353) victoires accordées (« 1 monstres vaincus ») et virgule de la langue (« 、 » en japonais)
    this.log(tx("Pendant ") + summary.duration + colon() + txn(kills, "{n} monstre vaincu|{n} monstres vaincus") + csep() + "+" + tx("{0} or", { 0: fmt(gold) }) +
      (summary.newLevel ? tx(", niveau ") + S.lvl : "") +
      // (it. 844) rien gardé : pas de « 0 objet gardé » dans le journal
      (summary.kept ? tx(", ") + txn(summary.kept, "{n} objet gardé.|{n} objets gardés.") : cend()));
    // (it. 2542) sac plein pendant l'absence : la perte reste écrite au journal (avant, seul le résumé, fermé ensuite, la disait)
    if (onGround > 0) this.log(tx("Sac plein, objets laissés au sol : {0}.", { 0: onGround }));
    this.changed();
    return summary;
  }

  /* ---------- Équipement ---------- */
  /**
   * Porte-talisman (déblocage) : face à un boss qui maudit, le Talisman de pureté du sac est équipé à la place de
   * l'objet du même emplacement ; cet objet revient quand le boss tombe (ou au boss suivant s'il ne maudit pas).
   */
  charmSwap(m) {
    const S = this.S, R = this.R;
    if (!hasUnlock(S, "charmKeeper")) return;
    const curse = !!(m && m.boss && m.mech && m.mech.some((id) => PURE_PARRIES.includes(id)));
    if (curse && !R.charmBack && !Object.values(S.equip).some((it) => it && it.power === "p_pure")) {
      const charm = S.bag.find((it) => it && it.power === "p_pure");
      if (!charm) return;
      const old = S.equip[charm.slot];
      this.equip(charm);
      R.charmBack = old ? old.id : null;
      this.log(tx("Porte-talisman : ") + itemName(charm) + tx(" équipé."));
    } else if (!curse) this.charmRestore();
  }
  charmRestore() {
    const R = this.R, id = R.charmBack;
    if (id == null) return;
    R.charmBack = null;
    const it = this.S.bag.find((x) => x && x.id === id);
    if (it) this.equip(it);
  }

  equip(it, quiet) {
    const S = this.S, old = S.equip[it.slot], before = it.set ? setCounts(S.equip)[it.set] || 0 : 0;
    const p0 = power(this.stats()); // (it. 3422) gain de puissance montré sur la bande
    S.bag = S.bag.filter((i) => i.id !== it.id);
    S.equip[it.slot] = it;
    if (old) S.bag.push(old);
    this.invalidateStats();
    this.R.hp = Math.min(this.R.hp, this.stats().hp);
    if (!quiet) this.log(tx("Équipé : ") + itemName(it) + cend());
    this.emit("equipped", { r: it.r }); // son : cliquetis d'équipement
    // (it. 3422, la sensation de montée en puissance) au moins +1 % de puissance : « +N % ⚔ » au-dessus du héros
    { const p1 = power(this.stats()); if (p0 > 0 && p1 > p0 * 1.01) this.emit("powerUp", { pct: Math.round((p1 / p0 - 1) * 100) }); }
    // Palier de panoplie atteint (2 ou 4 pièces) : un moment à marquer.
    const after = it.set ? setCounts(S.equip)[it.set] || 0 : 0;
    for (const n of [2, 4]) if (before < n && after >= n && SETS[it.set]) {
      // (it. 1023) pièces équipées en lot (finishSet) : le palier le plus haut est annoncé une fois, à la fin (sinon
      // « bonus 2 pièces ! » puis « bonus 4 pièces ! » : deux bandeaux superposés, deux sons)
      const batch = this._setBatch;
      if (batch) batch[it.set] = Math.max(batch[it.set] || 0, n);
      else this.log(tx("Panoplie {0} : bonus {1} pièces !", { 0: SETS[it.set].name, 1: n }));
      if (n === 4 && !(S.setsDone ||= {})[it.set]) { // première fois : bonus de collection permanent
        S.setsDone[it.set] = true;
        this.milestone("set", it.set);
        this.invalidateStats();
        this.log(tx("Panoplie complétée pour la première fois : {0} pour toujours.", { 0: describeEffects(SET_CODEX_BONUS) }));
      }
      if (!batch) this.emit("setBonus", { id: it.set, n });
    }
    this.changed();
  }

  unequip(slot) {
    const S = this.S, it = S.equip[slot];
    if (!it || this.bagFull()) return false;
    S.equip[slot] = null;
    S.bag.push(it);
    this.invalidateStats();
    this.R.hp = Math.min(this.R.hp, this.stats().hp);
    this.changed();
    return true;
  }

  sell(it) {
    const v = sellValue(it);
    this.S.gold += v;
    this.S.bag = this.S.bag.filter((i) => i.id !== it.id);
    this.log(tx("Vendu : ") + itemName(it) + " (+" + tx("{0} or", { 0: fmt(v) }) + ").");
    this.emit("soldOne", { gold: v }); // son : pièces
    this.changed();
  }

  forge(it) {
    if (!hasUnlock(this.S, "forge")) return false;
    const c = forgeCost(it, this.S);
    if (this.S.gold < c || it.plus >= MAX_PLUS) return false;
    this.S.gold -= c;
    this.questProgress("spend", c); // (it. 3387)
    this.S.stats.spent = (+this.S.stats.spent || 0) + c; // (it. 3393)
    it.plus++;
    this.invalidateStats();
    this.questProgress("forge", 1);
    this.log(tx("Forge : ") + itemName(it) + tx(" passe à +") + it.plus + cend());
    this.forgeMaxCheck(it);
    this.changed();
    return true;
  }

  /** (it. 3579) objet arrivé à +10 par la forge : fêté ; (it. 3582) compté (succès) ; (it. 3599) quête, et aussi par la forge automatique. */
  forgeMaxCheck(it) {
    if (!it || it.plus < MAX_PLUS) return;
    this.S.stats.forgeMax = (+this.S.stats.forgeMax || 0) + 1;
    this.questProgress("forgemax", 1);
    this.emit("forgeMax", { name: itemName(it) });
  }

  /** Objets du sac qui n'améliorent pas le héros (les légendaires sont toujours gardés). */
  uselessItems() {
    // Pièces gardées pour compléter une panoplie jamais complétée : une par panoplie et par emplacement,
    // si l'emplacement ne porte pas déjà une pièce de cette panoplie (sinon « Vendre » ou le Creuset les détruisaient).
    // Seulement pour les panoplies commencées (au moins une pièce portée) : le sac ne se remplit pas de pièces dispersées.
    // Au plus SET_KEEP_MAX pièces, les panoplies les plus avancées d'abord : le sac ne doit jamais se bloquer.
    const S = this.S, done = S.setsDone || {}, worn = setCounts(S.equip), keep = new Set(), seen = new Set();
    // (it. 1004) aussi les panoplies sans pièce portée : sinon la première pièce d'une panoplie partait toujours (24 h de
    // simulation : 187 pièces trouvées, ≈ 19 par panoplie sur 5 à 7 emplacements, aucune panoplie complétée). Avancement
    // = pièces portées + emplacements différents dans le sac ; les plus avancées d'abord, toujours SET_KEEP_MAX au plus.
    const cov = {};
    for (const it of S.bag) if (it.set && SETS[it.set] && !(S.equip[it.slot] && S.equip[it.slot].set === it.set)) (cov[it.set] ||= new Set()).add(it.slot);
    const prog = (k) => (worn[k] || 0) + (cov[k] ? cov[k].size : 0);
    const cands = S.bag.filter((it) => it.set && SETS[it.set] && !done[it.set] && !(S.equip[it.slot] && S.equip[it.slot].set === it.set))
      .sort((a, b) => prog(b.set) - prog(a.set) || (worn[b.set] || 0) - (worn[a.set] || 0) || b.r - a.r);
    for (const it of cands) {
      if (keep.size >= SET_KEEP_MAX) break;
      const k = it.set + "|" + it.slot;
      if (!seen.has(k)) { seen.add(k); keep.add(it); }
    }
    return S.bag.filter((it) => it.r < LEGENDARY && !keep.has(it) && !this.isUpgrade(it));
  }

  /**
   * Transmutation : 3 objets inutiles d'une même rareté (sous légendaire)
   * donnent 1 objet de la rareté au-dessus, du niveau de ta meilleure zone.
   * De la plus basse rareté à la plus haute : les nouveaux objets inutiles
   * peuvent à leur tour être transmutés. Renvoie les objets créés.
   */
  transmutePlan() {
    const by = [0, 0, 0, 0];
    for (const it of this.uselessItems()) if (it.r < LEGENDARY) by[it.r]++;
    const made = by.reduce((a, n) => a + Math.floor(n / 3), 0);
    return { used: made * 3, made }; // (sans compter les enchaînements possibles)
  }

  /** Achète un déblocage (une fois pour toutes). */
  buyUnlock(id) {
    const u = UNLOCK_INDEX[id], S = this.S;
    if (!u || hasUnlock(S, id) || !unlockAvailable(S, u) || !this.pay(u.price)) return false;
    (S.unlocks ||= {})[id] = true;
    S.stats.purchases = (S.stats.purchases || 0) + 1;
    this.log(`${tx("Débloqué : {0} !", { 0: u.name })}`);
    this.emit("unlock", { id });
    this.changed();
    return true;
  }
  has(id) { return hasUnlock(this.S, id); }

  transmute() {
    if (!hasUnlock(this.S, "transmute")) return [];
    const out = [];
    for (let r = 0; r < LEGENDARY; r++) {
      const pool = this.uselessItems().filter((it) => it.r === r);
      while (pool.length >= 3) {
        const three = new Set(pool.splice(0, 3));
        this.S.bag = this.S.bag.filter((it) => !three.has(it));
        const it = this.newItem(r + 1, this.S.best);
        this.S.bag.push(it);
        out.push(it);
        this.emit("loot", { item: it, chest: true });
      }
    }
    if (out.length) {
      this.S.stats.transmutes = (this.S.stats.transmutes || 0) + out.length;
      this.questProgress("transmute", out.length);
      const best = out.reduce((a, b) => (b.r > a.r ? b : a));
      this.log(`${txn(out.length, "Transmutation : {n} nouvel objet, dont {3} ({4}).|Transmutation : {n} nouveaux objets, dont {3} ({4}).", { 3: itemName(best), 4: RARITIES[best.r].name.toLowerCase() })}`);
      this.emit("transmute", { items: out });
      this.changed();
    }
    return out;
  }

  /**
   * Creuset perpétuel (déblocage, option) : transmute quand le sac est aux trois quarts plein,
   * par lots (une ligne de journal pour plusieurs objets, et le sac ne déborde pas).
   */
  autoTransmute() {
    const S = this.S;
    if (!hasUnlock(S, "crucible") || S.settings.autoTransmute === false) return [];
    if (S.bag.length < S.bagSize * 0.75) return [];
    return this.transmute();
  }

  /** (it. 1096, demande de Victor) Tout ce qui n'est pas une amélioration, légendaires et pièces de panoplie compris :
   *  ce que vend le bouton « Vendre ce qui ne m'améliore pas ». */
  nonUpgradeItems() { return this.S.bag.filter((it) => !this.isUpgrade(it)); }

  /** Vend ce qui n'améliore pas le héros. all (le bouton, it. 1096) : tout ce qui n'est pas une amélioration ; sinon
   *  (automatismes : sac plein, simulation) les objets inutiles d'uselessItems (légendaires et pièces de panoplie
   *  à compléter gardés). Renvoie { n, gold }. */
  sellUseless(all = false) {
    if (!hasUnlock(this.S, "bulkEquip")) return 0;
    const sell = new Set(all ? this.nonUpgradeItems() : this.uselessItems());
    let gold = 0;
    for (const it of sell) gold += sellValue(it);
    this.S.bag = this.S.bag.filter((it) => !sell.has(it));
    this.S.gold += gold;
    if (sell.size) this.log(txn(sell.size, "{n} objet inutile vendu pour {0} or.|{n} objets inutiles vendus pour {0} or.", { 0: fmt(gold) }));
    this.emit("sold", { n: sell.size, gold });
    this.changed();
    return { n: sell.size, gold };
  }

  /** Enclume stellaire (demande 28) : l'objet au niveau du record de zone, très cher. */
  levelItem(it) {
    const S = this.S, il = S.best;
    if (!it || !hasUnlock(S, "starAnvil") || !(it.il < il)) return false;
    const c = levelUpCost(it, S);
    if (S.gold < c) return false;
    S.gold -= c;
    levelUpItem(it, il);
    this.invalidateStats();
    S.stats.itemLevels = (S.stats.itemLevels || 0) + 1;
    this.log(tx("Enclume stellaire : {0} remonté au niveau {1}.", { 0: itemName(it), 1: il }));
    this.changed();
    return true;
  }

  /** Réforge : nouveaux bonus secondaires (les communs n'en ont pas). */
  reforge(it) {
    if (!hasUnlock(this.S, "forge")) return false;
    const c = reforgeCost(it);
    if (RARITIES[it.r].affixes < 1 || this.S.gold < c) return false;
    this.S.gold -= c;
    rerollAffixes(it);
    this.invalidateStats();
    this.S.stats.reforges = (this.S.stats.reforges || 0) + 1;
    this.log(tx("Réforge : ") + itemName(it) + tx(" a de nouveaux bonus."));
    this.changed();
    return true;
  }

  sellCommons() {
    let total = 0, n = 0;
    this.S.bag = this.S.bag.filter((i) => {
      if (i.r <= 1) { total += sellValue(i); n++; return false; }
      return true;
    });
    this.S.gold += total;
    if (n) this.log(txn(n, "{n} objet vendu pour {0} or.|{n} objets vendus pour {0} or.", { 0: fmt(total) }));
    this.changed();
  }

  autoEquip() {
    if (!hasUnlock(this.S, "bulkEquip")) return;
    let n = 0;
    for (const k of SLOT_KEYS) {
      let best = null, bd = UPGRADE_EPS;
      for (const i of this.S.bag) if (i.slot === k) {
        const d = this.upgradeDelta(i);
        if (d > bd) { bd = d; best = i; }
      }
      if (best) {
        const S = this.S, old = S.equip[k];
        S.bag = S.bag.filter((i) => i.id !== best.id);
        S.equip[k] = best;
        if (old) S.bag.push(old);
        this.invalidateStats();
        n++;
      }
    }
    this.R.hp = Math.min(this.R.hp, this.stats().hp);
    if (n) this.log(txn(n, "{n} objet équipé automatiquement.|{n} objets équipés automatiquement."));
    this.changed();
  }

  /* ---------- Zone ---------- */
  setZone(z) {
    if (z < 1 || z > this.S.best || z === this.S.zone) return;
    const R = this.R;
    this.S.zone = z; this.S.kills = 0;
    R.mon = null; R.mode = "walk"; R.deaths = 0;
    this.surgeEnd(); R.surge = 0; R.surgeT = null; // (it. 3490) voyage : le déferlement repart de zéro
    this.startLeg(1);
    this.changed();
  }

  setAutoSell(rarityId, on) { this.S.autoSell[rarityId] = !!on; this.changed(); }
  setAutoAdvance(on) { this.S.autoAdvance = !!on; this.changed(); }

  /* ---------- Classe et talents ---------- */
  /** Boss de la zone z vaincu : libère le héros qui y était retenu (une seule fois). */
  freeHero(z) {
    const cls = Object.keys(CLASS_UNLOCK_ZONE).find((c) => CLASS_UNLOCK_ZONE[c] === z);
    const U = (this.S.classesUnlocked ||= ["warrior"]);
    if (!cls || U.includes(cls)) return null;
    U.push(cls);
    this.log(`${tx("Héros libéré : {0} ! Choisis-le dans l’onglet Héros pour ta prochaine ascension.", { 0: CLASSES[cls].name })}`);
    this.emit("classUnlock", { cls });
    this.milestone("cls", cls);
    this.changed();
    return cls;
  }

  /**
   * Choisir le compagnon du duo (demande 17). Le tout premier s'applique tout de suite ; ensuite, comme le héros
   * principal, le changement se fait à la prochaine ascension. null : pas de compagnon.
   */
  choosePartner(cls) {
    const S = this.S, main = S.nextCls || S.cls;
    if (cls != null && !canPartner(S, main, cls)) return false;
    if (!S.partner && cls && canPartner(S, S.cls, cls)) { S.partner = cls; S.nextPartner = null; this.invalidateStats(); this.emit("partnerChange", { cls }); }
    else S.nextPartner = cls === S.partner ? null : cls;
    this.changed();
    return true;
  }

  /** Classe de la prochaine ascension (null : on garde la classe actuelle). */
  chooseNextClass(cls) {
    if (!CLASSES[cls] || !isClassUnlocked(this.S, cls)) return false;
    this.S.nextCls = cls === this.S.cls ? null : cls;
    // Le compagnon prévu doit rester de l'autre portée que le futur héros principal.
    if (this.S.nextPartner && !canPartner(this.S, cls, this.S.nextPartner)) this.S.nextPartner = null;
    this.changed();
    return true;
  }

  setClass(cls) {
    if (!CLASSES[cls] || cls === this.S.cls) return false;
    this.S.cls = cls;
    const played = (this.S.stats.classes ||= []);
    if (!played.includes(cls)) played.push(cls);
    this.invalidateStats();
    this.R.hp = Math.min(this.R.hp, this.stats().hp);
    this.log(tx("Ton héros devient ") + lc(CLASSES[cls].name) + cend());
    this.emit("classChange");
    this.changed();
    return true;
  }

  /** Monte un talent de `n` rangs (autant que possible). Renvoie le nombre de rangs pris. */
  learnTalent(id, n = 1) {
    let done = 0;
    const r0 = classTalents(this.S)[id] || 0;
    while (done < n && !cannotLearn(this.S, id)) {
      const ranks = classTalents(this.S);
      ranks[id] = (ranks[id] || 0) + 1;
      done++;
    }
    if (done) {
      this.invalidateStats();
      this.emit("learned", { n: done }); // son : déclic de talent
      const t = TALENT_INDEX[id].talent;
      if (t.tier === 3) this.log(tx("Talent ultime débloqué : ") + t.name + fsp() + "!");
      // (it. 1122) palier de maîtrise à choix franchi : annoncé (le joueur peut choisir l'autre bonus)
      if (TALENT_INDEX[id].branch === "mastery") {
        const r1 = r0 + done;
        // annoncé une seule fois dans la partie (les talents repartent de zéro à chaque ascension) : le palier vu est
        // noté dans masteryPicks avec l'option par défaut (« a », sans effet sur le bonus)
        const P = (this.S.masteryPicks ||= {});
        for (const m of masteryMilestones(id, r1, this.S).got) if (m.b && m.at > r0 && !P[id + ":" + m.at]) { P[id + ":" + m.at] = "a"; this.emit("masteryStep", { id, at: m.at, a: m.a, b: m.b }); }
      }
      // (it. 2115) le dernier clic du joueur peut être annulé (undoTalent) ; la dépense automatique l'efface
      this.lastLearn = { cls: this.S.cls, id, n: done };
      this.changed();
    }
    return done;
  }

  /**
   * Dépense automatiquement les points libres : ultimes d'abord, puis la branche
   * la plus avancée (pour atteindre son ultime), puis les maîtrises. La voie
   * n'est jamais choisie à la place du joueur. Renvoie le nombre de points dépensés.
   */
  autoSpendTalents() {
    const S = this.S;
    let n = 0;
    for (let guard = 0; guard < 5000 && talentPointsFree(S) > 0; guard++) {
      const id = this.nextAutoTalent();
      if (!id || !this.learnTalent(id, 1)) break;
      n++;
    }
    if (n) this.lastLearn = null;
    return n;
  }

  nextAutoTalent() {
    const S = this.S, tree = TREES[S.cls] || [], ok = (t) => !cannotLearn(S, t.id);
    const ult = tree.flatMap((b) => b.talents).find((t) => t.tier === 3 && ok(t));
    if (ult) return ult.id;
    const branches = tree.map((b, bi) => ({ bi, spent: branchSpent(S, bi), next: b.talents.filter(ok).sort((x, y) => x.tier - y.tier)[0] }))
      .filter((b) => b.next).sort((x, y) => y.spent - x.spent);
    if (branches.length) return branches[0].next.id;
    const ranks = classTalents(S), ms = MASTERIES.filter(ok).sort((x, y) => (ranks[x.id] || 0) - (ranks[y.id] || 0));
    return ms.length ? ms[0].id : null;
  }

  /** (it. 2115, ergonomie : un clic dépense jusqu'à tous les points, sans retour) rend les rangs du dernier clic sur un talent,
   *  gratuitement. Refusé (false) s'il n'y a rien à annuler ou si un talent pris ensuite perdrait son palier (ultime d'une
   *  branche, voie, maîtrises). */
  canUndoTalent() { return this.undoTalent(true); }
  undoTalent(dry = false) {
    const L = this.lastLearn, S = this.S;
    if (!L || L.cls !== S.cls || !TALENT_INDEX[L.id]) return false;
    const ranks = classTalents(S), r = ranks[L.id] || 0;
    if (r < L.n) return false;
    ranks[L.id] = r - L.n;
    const spent = talentPointsSpent(S);
    const ok = Object.entries(ranks).every(([id, v]) => {
      if (!v || !TALENT_INDEX[id]) return true;
      const ix = TALENT_INDEX[id];
      if (ix.branch === "voie") return spent >= VOIE_REQ;
      if (ix.branch === "mastery") return spent >= MASTERY_REQ;
      return branchSpent(S, ix.branch) >= TIER_REQ[ix.talent.tier];
    });
    if (dry || !ok) { ranks[L.id] = r; return ok; }
    if (!ranks[L.id]) delete ranks[L.id];
    this.lastLearn = null;
    this.invalidateStats();
    this.R.hp = Math.min(this.R.hp, this.stats().hp);
    this.changed();
    return true;
  }

  talentResetCost() { return this.S.lvl < 10 ? 0 : Math.round(25 * this.S.lvl * Math.pow(1.25, this.S.best - 1) / 10); }

  resetTalents() {
    const cost = this.talentResetCost();
    if (this.S.gold < cost) return false;
    this.S.gold -= cost;
    this.S.talents[this.S.cls] = {};
    this.lastLearn = null;
    this.invalidateStats();
    this.R.hp = Math.min(this.R.hp, this.stats().hp);
    this.log(tx("Talents réinitialisés") + (cost ? " (" + tx("{0} or", { 0: fmt(cost) }) + ")." : "."));
    this.changed();
    return true;
  }

  /* ---------- Boutique ---------- */
  pay(price) {
    if (this.S.gold < price) return false;
    this.S.gold -= price;
    this.S.stats.purchases++;
    this.questProgress("spend", price); // (it. 3387) quête « Dépenser N or »
    this.S.stats.spent = (+this.S.stats.spent || 0) + price; // (it. 3393) succès « Grand dépensier »
    this.emit("spent", { price }); // son : achat (caisse)
    return true;
  }

  buyConsumable(id) {
    const c = CONSUMABLES.find((x) => x.id === id), S = this.S;
    if (!c) return false;
    if (c.kind === "stock" && S.potions >= POTION_MAX) return false;
    if (c.kind === "buff" && (S.buffs[id] || 0) + c.duration > BUFF_CAP_S) return false;
    if (!this.pay(consumablePrice(c, S))) return false;
    if (c.kind === "stock") S.potions++;
    else { S.buffs[id] = (S.buffs[id] || 0) + c.duration; this.invalidateStats(); }
    this.log(tx("Acheté : ") + c.name + cend());
    this.changed();
    return true;
  }

  /**
   * Maître de forge (déblocage, option) : forge l'objet porté le moins cher à améliorer, une fois
   * par victoire au plus, et seulement avec l'or en trop (il garde 3 fois le prix de côté).
   */
  autoForge() {
    const S = this.S;
    if (!hasUnlock(S, "masterForge") || S.settings.autoForge === false) return null;
    let best = null, cost = Infinity;
    for (const it of Object.values(S.equip)) {
      if (!it || it.plus >= MAX_PLUS) continue;
      const c = forgeCost(it, this.S);
      if (c < cost) { best = it; cost = c; }
    }
    if (!best || S.gold < cost * 3) return null;
    S.gold -= cost;
    best.plus++;
    this.invalidateStats();
    this.questProgress("forge", 1);
    this.forgeMaxCheck(best); // (it. 3599) la forge automatique aussi : comptée, fêtée
    if (!this._quiet) this.log(tx("Maître de forge : {0} passe à +{1}.", { 0: itemName(best), 1: best.plus }));
    this.changed();
    return best;
  }

  /**
   * Forgeron des astres (déblocage, it. 712, option) : remonte au niveau du record l'objet porté le moins cher à
   * remonter, une fois par victoire au plus, avec l'or en trop seulement (il garde 3 fois le prix de côté).
   */
  autoAnvil() {
    const S = this.S;
    if (!hasUnlock(S, "starSmith") || S.settings.autoAnvil === false) return null;
    let best = null, cost = Infinity;
    for (const it of Object.values(S.equip)) {
      if (!it || !(it.il < S.best)) continue;
      const c = levelUpCost(it, S);
      if (c < cost) { best = it; cost = c; }
    }
    if (!best || S.gold < cost * 3) return null;
    S.gold -= cost;
    levelUpItem(best, S.best);
    this.invalidateStats();
    S.stats.itemLevels = (S.stats.itemLevels || 0) + 1;
    if (!this._quiet) this.log(tx("Forgeron des astres : {0} remonté au niveau {1}.", { 0: itemName(best), 1: S.best }));
    this.changed();
    return best;
  }

  /**
   * Grand intendant (déblocage, option) : fait éclore les œufs, récupère les expéditions finies et
   * renvoie les familiers libres dans la dernière expédition choisie (Voyage par défaut).
   * Au plus une fois toutes les 5 s de jeu réel.
   */
  autoPets(now = Date.now()) {
    const S = this.S;
    if (!hasUnlock(S, "steward") || S.settings.autoPets === false) return 0;
    if (now - (this._petT || 0) < 5000) return 0;
    this._petT = now;
    // Une seule ligne de journal pour tout le travail (les nouveaux familiers gardent la leur).
    let hatched = 0, back = 0, gold = 0, items = 0, sent = 0, finds = 0;
    this._quiet = true;
    try {
      while (S.pets.eggs > 0 && this.hatchEgg()) hatched++;
      for (const id of this.expeditionsReady(now)) { const r = this.claimExpedition(id, now); if (r) { back++; gold += r.gold; if (r.item) items++; if (r.find) finds++; } }
      const kind = EXPEDITIONS[S.pets.lastKind] ? S.pets.lastKind : "long";
      for (const id of this.idlePets()) if (this.sendExpedition(id, kind, now)) sent++;
    } finally { this._quiet = false; }
    const parts = [];
    if (back) parts.push(txn(back, "{n} expédition récupérée|{n} expéditions récupérées") + ` (+${tx("{0} or", { 0: fmt(gold) })}${items ? csep() + txn(items, "{n} objet trouvé|{n} objets trouvés") : ""}${finds ? csep() + "✦ " + txn(finds, "{n} trouvaille|{n} trouvailles") : "" /* (it. 3758) */})`);
    if (hatched) parts.push(txn(hatched, "{n} œuf éclos|{n} œufs éclos"));
    if (sent) parts.push(txn(sent, "{n} familier reparti|{n} familiers repartis"));
    if (parts.length) this.log(tx("Grand intendant : {0}.", { 0: parts.join(csep()) }));
    return hatched + back + sent;
  }

  /** Achat automatique de potions (option de la boutique) : complète le stock jusqu'à AUTO_POTIONS. */
  /**
   * Marchand attitré (déblocage, it. 736, option) : achète et équipe l'objet de l'étal qui renforce le plus le héros
   * (> 1 %), avec l'or en trop (garde 4 fois le prix) et de la place dans le sac. Calcul refait seulement quand l'étal
   * ou l'équipement porté a changé.
   */
  autoTrade() {
    const S = this.S, shop = S.shop;
    if (!hasUnlock(S, "trader") || S.settings.autoTrade === false || !shop || !shop.items || !shop.items.length) return null;
    const key = shop.items.map((i) => i.id).join(",") + "|" + Object.values(S.equip).map((i) => (i ? i.id + ":" + i.il + ":" + i.plus : "-")).join(",") + "|" + Math.floor(Math.log10(Math.max(1, S.gold)));
    if (key === this._tradeKey) return null;
    this._tradeKey = key;
    let best = null, gain = 0.01;
    for (const it of shop.items) {
      if (!it.slot || S.gold < (it.price || 0) * 4) continue;
      const d = upgradeDelta(S, it);
      if (d > gain) { best = it; gain = d; }
    }
    if (!best) return null;
    if (!this.bagFull()) {
      if (!this.buyShopItem(best.id)) return null;
      this.equip(best);
      return best;
    }
    // (it. 738) sac plein (fréquent en fin de partie) : achat direct, l'ancien objet est vendu (jamais un légendaire)
    const old = S.equip[best.slot];
    if (old && old.r === LEGENDARY) return null;
    if (!this.pay(best.price)) return null;
    shop.items = shop.items.filter((i) => i !== best);
    delete best.price; delete best.deal;
    if (!this._quiet) this.log(tx("Acheté au marchand : ") + itemName(best) + cend());
    this.equip(best);
    if (old) { S.bag = S.bag.filter((i) => i !== old); S.gold += sellValue(old); }
    return best;
  }

  /**
   * Herboriste perpétuel (déblocage, it. 732, option) : rachète chaque élixir / parchemin dont l'effet tombe sous une
   * minute, avec l'or en trop (garde 4 fois le prix), sans ligne de journal ni son (une fois par victoire au plus).
   */
  autoBuffs() {
    const S = this.S;
    if (!hasUnlock(S, "herbalist") || S.settings.autoBuffs === false) return 0;
    let n = 0;
    for (const c of CONSUMABLES) {
      if (c.kind !== "buff" || c.manual || (S.buffs[c.id] || 0) >= 60) continue;
      const price = consumablePrice(c, S);
      if (S.gold < price * 4 || (S.buffs[c.id] || 0) + c.duration > BUFF_CAP_S) continue;
      S.gold -= price; S.stats.purchases++;
      S.buffs[c.id] = (S.buffs[c.id] || 0) + c.duration;
      n++;
    }
    if (n) { this.invalidateStats(); this.changed(); }
    return n;
  }

  /**
   * Herboriste perpétuel pendant une absence de `sec` secondes (it. 839) : pour chaque élixir / parchemin, achète
   * d'avance les doses qui couvrent toute l'absence s'il peut les payer en gardant 4 fois le prix (règle d'autoBuffs).
   * Renvoie le nombre de doses achetées (résumé d'absence).
   */
  offlineBuffs(sec) {
    const S = this.S;
    if (!hasUnlock(S, "herbalist") || S.settings.autoBuffs === false || !(sec > 0)) return 0;
    let n = 0;
    for (const c of CONSUMABLES) {
      if (c.kind !== "buff" || c.manual) continue;
      const left = S.buffs[c.id] || 0;
      if (left >= sec + 60) continue;
      const k = Math.ceil((sec + 60 - left) / c.duration), price = consumablePrice(c, S);
      if (!(S.gold >= price * (k + 4))) continue;
      S.gold -= price * k; S.stats.purchases = (S.stats.purchases || 0) + k;
      S.buffs[c.id] = left + k * c.duration;
      n += k;
    }
    if (n) this.invalidateStats();
    return n;
  }

  /**
   * Marchand attitré pendant une absence de `sec` secondes (it. 842) : l'étal s'est renouvelé toutes les 15 min
   * (au plus 32 fois) et le marchand a acheté à chaque fois ce qu'il aurait acheté en jeu (autoTrade, mêmes règles).
   * Avant, l'étal restait figé hors ligne. Renvoie le nombre d'objets achetés (résumé d'absence).
   */
  offlineTrade(sec, now = Date.now()) {
    const S = this.S;
    if (!hasUnlock(S, "trader") || S.settings.autoTrade === false || !(sec >= SHOP_REFRESH_S)) return 0;
    const n = Math.min(32, Math.floor(sec / SHOP_REFRESH_S));
    let bought = 0;
    this._quiet = true;
    try {
      for (let i = 0; i < n; i++) {
        this.restockShop(now);
        this._tradeKey = null;
        for (let k = 0; k < SHOP_SLOTS && this.autoTrade(); k++) bought++;
      }
    } finally { this._quiet = false; }
    return bought;
  }

  autoBuyPotions() {
    const S = this.S;
    if (!S.autoPotions || !hasUnlock(S, "autoPotion") || S.potions >= AUTO_POTIONS) return 0;
    const c = CONSUMABLES.find((x) => x.id === "potion"), price = consumablePrice(c, S);
    let n = 0;
    while (S.potions < AUTO_POTIONS && S.gold >= price * 4) { S.gold -= price; S.potions++; n++; } // garde de quoi en racheter
    if (n) { S.stats.purchases = (S.stats.purchases || 0) + n; this.changed(); }
    return n;
  }

  /** (it. 2515) sac plein : l'objet inutile le moins cher, vendu pour faire place au butin d'un coffre acheté (comme le coffre
      d'une quête) ; jamais un objet précieux (légendaire, de panoplie, forgé). null : sac pas plein, ou rien à vendre. */
  chestRoom() {
    if (!this.bagFull()) return null;
    return this.uselessItems().filter((it) => it.r < LEGENDARY && !it.set && !(it.plus > 0)).sort((a, b) => sellValue(a) - sellValue(b))[0] || null;
  }

  buyChest(id) {
    const c = CHESTS.find((x) => x.id === id), S = this.S, full = this.bagFull(), room = full ? this.chestRoom() : null;
    if (!c || (full && !room) || S.gold < chestPrice(c, S)) return null;
    if (room) this.sell(room); // (it. 2515) sac plein : la place d'abord (le bouton n'est plus une impasse)
    if (!this.pay(chestPrice(c, S))) return null;
    const it = this.newItem(c.minRarity, S.best);
    S.bag.push(it);
    this.log(`${c.name} ${tx("ouvert : {0} ({1}) !", { 0: itemName(it), 1: RARITIES[it.r].name.toLowerCase() })}`);
    this.emit("loot", { item: it, mon: null });
    this.changed();
    return it;
  }

  /** Atelier : un niveau de plus (illimité, sauf le cartographe). */
  buyWorkshop(id, n = 1, { quiet = false } = {}) { // quiet (it. 3376) : Contremaître, sans ligne de journal
    if (!hasUnlock(this.S, "workshop")) return 0;
    const w = WORKSHOP.find((x) => x.id === id), S = this.S, W = (S.workshop ||= {});
    let done = 0;
    while (w && done < n && !(w.max && (W[id] || 0) >= w.max) && this.pay(workshopPrice(w, S))) { W[id] = (W[id] || 0) + 1; done++; }
    if (!done) return 0;
    this.invalidateStats();
    if (!quiet) this.log(`${tx("Atelier : {0} niveau {1}.", { 0: w.name, 1: W[id] })}`);
    this.changed();
    return done;
  }

  /** Œuf de familier : un seul par étal. */
  buyEgg() {
    const S = this.S, shop = this.shopStock();
    if (shop.eggSold || !eggsAllowed(S) || !this.pay(eggPrice(S))) return false;
    shop.eggSold = true;
    this.gainEgg();
    this.changed();
    return true;
  }

  buyUpgrade(id) {
    const u = UPGRADES.find((x) => x.id === id), S = this.S;
    const have = S.upgrades[id] || 0;
    if (!u || have >= u.max || !this.pay(upgradePrice(u, S))) return false;
    S.upgrades[id] = have + 1;
    if (id === "bag") S.bagSize = Math.min(BAG_MAX, S.bagSize + 6);
    this.log(tx("Amélioration : ") + u.name + cend());
    this.changed();
    return true;
  }

  /** Stock du marchand (renouvelé toutes les 15 min). */
  shopStock(now = Date.now()) {
    const S = this.S;
    if (!S.shop || !Array.isArray(S.shop.items) || now >= S.shop.next) this.restockShop(now);
    return S.shop;
  }

  restockShop(now = Date.now()) {
    const S = this.S, items = [];
    // Le premier objet vise l'emplacement le plus faible du héros (vide, ou le moins puissant).
    const weak = SLOT_KEYS.find((k) => !S.equip[k]) || SLOT_KEYS.slice().sort((a, b) => itemScore(S.equip[a]) - itemScore(S.equip[b]))[0];
    const worn = SLOT_KEYS.map((k) => S.equip[k]).filter(Boolean);
    const eqPlus = worn.length ? Math.min(MAX_PLUS, Math.floor(worn.reduce((a, e) => a + (+e.plus || 0), 0) / SLOT_KEYS.length)) : 0;
    for (let i = 0; i < SHOP_SLOTS; i++) {
      let it = null;
      for (let t = 0; t < (i === 0 ? 40 : 1); t++) {
        it = rollItem(S.nextId, S.best, Math.min(3, rollRarity(0) + 1)); // meilleure rareté qu'au combat
        if (i !== 0 || it.slot === weak) break;
      }
      S.nextId++;
      it = this.decorate(it);
      // (it. 988) déjà forgé au niveau moyen de l'équipement porté : en fin de partie (tout à +10), l'étal ne proposait que
      // des objets plus faibles que ceux portés et ne servait plus à rien ; en début de partie (rien de forgé), inchangé
      if (eqPlus > (it.plus || 0)) it.plus = eqPlus;
      it.price = Math.round(sellValue(it) * 6);
      items.push(it);
    }
    // Bonne affaire : un objet au hasard à prix réduit.
    const deal = items[Math.floor(rand() * items.length)];
    deal.deal = true; deal.price = Math.round(deal.price * (1 - DEAL_DISCOUNT));
    S.shop = { items, next: now + SHOP_REFRESH_S * 1000 };
    this.changed();
  }

  rerollShop(now = Date.now()) {
    if (!this.pay(rerollPrice(this.S))) return false;
    this.restockShop(now);
    this.log(tx("Le marchand renouvelle son étal."));
    return true;
  }

  /** Meilleure amélioration abordable chez le marchand (ou null). */
  merchantUpgrade(now = Date.now()) {
    const S = this.S, offers = (S.shop && Array.isArray(S.shop.items) && now < S.shop.next) ? S.shop.items : [];
    // (it. 2156) sac plein : seulement les améliorations achetables quand même (l'ancienne pièce vendue, jamais une précieuse)
    const full = this.bagFull();
    let best = null, bd = 0;
    for (const it of offers) { if (S.gold < it.price || (full && !this.canBuyWhenFull(it))) continue; const d = this.upgradeDelta(it); if (d > UPGRADE_EPS && d > bd) { best = it; bd = d; } }
    return best;
  }

  /** Achète au marchand puis équipe l'objet (action directe de « À faire »). */
  buyAndEquip(id) { return this.buyFromShop(id); } // (it. 2156) même achat que la Boutique (sac plein compris)

  /** (it. 1510, demande de Victor) Achat à la main dans la Boutique : l'objet est équipé tout de suite s'il renforce le
   *  héros (même mesure que la flèche d'amélioration du sac) ; sinon il va dans le sac, comme avant. */
  /** (it. 2153-2154) sac plein : une amélioration du marchand s'achète quand même, équipée aussitôt, l'ancienne pièce VENDUE (comme
   *  le Marchand attitré, it. 738) ; refusé si l'ancienne pièce est précieuse (légendaire, panoplie, forgée : jamais vendue sans
   *  confirmation). Avant, « Sac plein » bloquait justement l'objet qu'on voulait porter. */
  canBuyWhenFull(it) {
    if (!it || !it.slot || !this.isUpgrade(it)) return false;
    const old = this.S.equip[it.slot];
    return !old || !(old.r >= LEGENDARY || old.set || old.plus > 0);
  }
  buyFromShop(id) {
    const pre = this.S.shop && this.S.shop.items.find((i) => i.id === id);
    const full = this.bagFull(), swap = full && this.canBuyWhenFull(pre), old = swap ? this.S.equip[pre.slot] : null;
    if (!this.buyShopItem(id, swap)) return false;
    const it = this.findBagItem(id);
    if (it && this.isUpgrade(it)) this.equip(it);
    if (swap && old && this.findBagItem(old.id)) this.sell(old);
    return true;
  }

  buyShopItem(id, evenIfFull = false) {
    const S = this.S, shop = S.shop;
    const it = shop && shop.items.find((i) => i.id === id);
    if (!it || (this.bagFull() && !evenIfFull) || !this.pay(it.price)) return false;
    shop.items = shop.items.filter((i) => i !== it);
    delete it.price; delete it.deal;
    if (it.r === LEGENDARY && ++S.stats.legendaries === 1) this.milestone("leg");
    S.bag.push(it);
    if (!this._quiet) this.log(tx("Acheté au marchand : ") + itemName(it) + cend());
    this.changed();
    return true;
  }

  /* ---------- Vitesse et événements rares ---------- */
  /** Multiplicateur de vitesse de déplacement (permanent + rafale de vent). */
  moveMul() {
    // (it. 1325) la Rafale de vent DOUBLE la vitesse (« ×2 » annoncé) ; avant, elle ajoutait +100 % : en fin de partie
    // (+174 % permanents), l'événement ne donnait que ×1,37
    return (1 + (this.stats().moveSpd || 0) / 100) * ((this.R.events.wind || 0) > 0 ? 2 : 1);
  }

  tickEvents(dt) {
    const R = this.R;
    // (it. 3437) Pépite d'or : brille au sol quelques secondes, un clic la ramasse (seulement en jeu, pas pendant l'absence)
    if (R.nugget) {
      R.nugget.t -= dt;
      // (it. 3456) Tamis d'orpailleur : la pépite oubliée est ramassée à mi-vie (le clic reste plus rapide)
      if (R.nugget.t <= NUGGET.life / 2 && hasUnlock(this.S, "nuggetSieve")) this.catchNugget();
      else if (R.nugget.t <= 0) { R.nugget = null; this.emit("nuggetGone"); }
    }
    else if (R.mode === "fight" || R.mode === "walk") { if ((R.nuggetT = (R.nuggetT ?? NUGGET.maxS) - dt) <= 0) { R.nuggetT = NUGGET.minS + rand() * (NUGGET.maxS - NUGGET.minS); R.nugget = { t: NUGGET.life, big: rand() < 1 / NUGGET.bigOneIn }; this.emit("nugget"); } }
    for (const id in R.events) {
      if (R.events[id] <= 0) continue;
      R.events[id] -= dt;
      if (R.events[id] <= 0) {
        R.events[id] = 0; const report = this.eventReport(id); this.emit("eventEnd", { id, report }); this.changed(); // (it. 3643) le bilan aussi sur la bande
        if (id === "starfall") R.starT = STAR.minS + rand() * (STAR.maxS - STAR.minS); // retour au rythme habituel
      }
    }
    // Étoile filante : passe de temps en temps, il faut cliquer dessus avant qu'elle disparaisse.
    if (R.star) {
      R.star.t -= dt;
      // Filet à étoiles (déblocage) : à mi-course, l'étoile pas encore cliquée est attrapée toute seule.
      if (R.star.t <= R.star.life / 2 && hasUnlock(this.S, "starNet")) this.catchStar();
      else if (R.star.t <= 0) { R.star = null; this.emit("starMissed"); }
    } else {
      if ((R.events.starfall || 0) > 0) R.starT = Math.min(R.starT, STARFALL_GAP); // Nuée d'étoiles : une étoile après l'autre
      if ((R.starT -= dt) > 0) return;
      R.starT = STAR.minS + rand() * (STAR.maxS - STAR.minS);
      R.star = { t: STAR.life, life: STAR.life };
      this.emit("star");
    }
  }

  /**
   * Lune de sang (events.js) : les monstres de la série à partir de `from` deviennent des élites (gobelins exceptés).
   * Fait sur la série elle-même, pas à l'apparition : la bande dessine le monstre combattu avec l'image de sa place
   * dans la file (contour doré, affixe), recréée seulement quand la série change (it. 890 : avant, l'élite de la Lune
   * se battait sans contour ni étiquette).
   */
  /** (it. 954) Ruée des gobelins : une partie des monstres simples à venir deviennent des gobelins dorés. */
  goblinRush(line, from) {
    for (let k = from; k < line.length; k++) {
      const sl = line[k];
      if (sl && !sl.goblin && !sl.elite && !sl.champion && rand() < GOBLIN_RUSH) line[k] = { type: "goblin", elite: false, goblin: true };
    }
  }

  /** (it. 964) Multiplicateur d'un coup critique contre m (Écailles : la moitié du bonus seulement). */
  critMul(m, hs) { return m && m.mech && m.mech.includes("scales") ? 1 + (hs.critDmg - 1) * SCALES.keep : hs.critDmg; }

  bloodMoon(line, from) {
    for (let k = from; k < line.length; k++) {
      const sl = line[k];
      if (sl && !sl.goblin && !sl.elite) { sl.elite = true; sl.affix = this.pickAffix(); }
    }
  }

  /** (it. 3270) Défi des champions : les élites à venir de la file deviennent des champions (zone des champions atteinte). */
  tourney(line, from) {
    if (this.S.zone < CHAMPION.minZone) return;
    for (let k = from; k < line.length; k++) { const sl = line[k]; if (sl && sl.elite && !sl.champion) { sl.champion = true; if (sl.affix === "fugitive") sl.affix = "furious"; } } // (it. 3635) pas de champion Fugitif
  }

  /** Compteurs relevés au début d'un événement, pour son bilan (eventReport). */
  eventSnap() {
    const st = this.S.stats;
    return { kills: st.kills || 0, gold: st.goldTotal || 0, elites: st.elites || 0, items: st.items || 0, crits: +st.crits || 0,
      spells: +st.spells || 0, shards: this.S.prestige.total || 0, stars: st.stars || 0, goblins: st.goblins || 0, bosses: st.bosses || 0,
      xp: this.R.xpGot || 0, eggs: this.R.eggsGot || 0, chests: st.chests || 0, regal: this.R.regalGot || 0, champions: st.champions || 0,
      petxp: this.R.petXpGot || 0, skyforge: this.R.skyforgeGot || 0, greathunt: this.R.huntGot || 0, shimmers: +st.shimmers || 0 };
  }

  /**
   * (it. 894) Bilan d'un événement rare qui se termine, une ligne de journal : ce qu'il a rapporté (« Lune de sang ·
   * bilan : 7 élites vaincues, +1,2 M or. »). Les monstres vaincus, plus ce qui fait le sel de l'événement.
   */
  eventReport(id) {
    const ev = EVENTS[id], s0 = this.R.evSnap?.[id];
    if (!ev || !s0) return null;
    delete this.R.evSnap[id];
    const s1 = this.eventSnap(), d = (k) => Math.max(0, s1[k] - s0[k]);
    if (!d("kills")) return null;
    const parts = [txn(d("kills"), "{n} monstre vaincu|{n} monstres vaincus", { n: fmt(d("kills")) })];
    if (id === "tourney" && d("champions")) parts.push(txn(d("champions"), "{n} champion vaincu|{n} champions vaincus", { n: fmt(d("champions")) })); // (it. 3270)
    if (id === "bloodmoon" && d("elites")) parts.push(txn(d("elites"), "{n} élite vaincue|{n} élites vaincues", { n: fmt(d("elites")) }));
    if (id === "bounty" && d("items")) parts.push(txn(d("items"), "{n} objet trouvé|{n} objets trouvés", { n: fmt(d("items")) }));
    if (id === "hawkeye" && d("crits")) parts.push(txn(d("crits"), "{n} coup critique|{n} coups critiques", { n: fmt(d("crits")) }));
    if (id === "arcane" && d("spells")) parts.push(txn(d("spells"), "{n} sort lancé|{n} sorts lancés", { n: fmt(d("spells")) }));
    if (id === "shardfall" && d("shards")) parts.push(txn(d("shards"), "{n} éclat d’étoile|{n} éclats d’étoile", { n: fmt(d("shards")) }));
    if (id === "starfall" && d("stars")) parts.push(txn(d("stars"), "{n} étoile filante attrapée|{n} étoiles filantes attrapées", { n: fmt(d("stars")) }));
    // (it. 1246) Lune pâle : les boss abattus (sa raison d'être : franchir un boss coriace)
    if (id === "palemoon" && d("bosses")) parts.push(txn(d("bosses"), "{n} boss vaincu|{n} boss vaincus", { n: fmt(d("bosses")) }));
    // (it. 1398) Source de vie : la vie rendue au héros (sa raison d'être)
    if (id === "spring" && this.R.springHeal >= 1) { const h = Math.round(this.R.springHeal); parts.push(txn(h, "+{n} PV regagné|+{n} PV regagnés", { n: fmt(h) })); this.R.springHeal = 0; }
    // (it. 1399) Souffle de sagesse et Nichée : leur raison d'être (expérience, œufs)
    if (id === "wisdom" && d("xp")) parts.push(txn(Math.round(d("xp")), "+{n} point d’expérience|+{n} points d’expérience", { n: fmt(Math.round(d("xp"))) }));
    if (id === "hoard" && d("chests")) parts.push(txn(d("chests"), "{n} coffre au trésor|{n} coffres au trésor", { n: fmt(d("chests")) })); // (it. 1439)
    if (id === "regal" && d("regal")) parts.push(txn(d("regal"), "{n} objet rare ou mieux|{n} objets rares ou mieux", { n: fmt(d("regal")) })); // (it. 3180)
    // (it. 3320) Fête des familiers : l'expérience gagnée par le familier
    if (id === "petfest" && d("petxp")) parts.push(txn(d("petxp"), "+{n} point d’expérience de familier|+{n} points d’expérience de familier", { n: fmt(d("petxp")) }));
    if (id === "greathunt" && d("greathunt")) parts.push(txn(d("greathunt"), "{n} victoire de plus au Bestiaire|{n} victoires de plus au Bestiaire", { n: fmt(d("greathunt")) })); // (it. 3576)
    if (id === "shimmerstorm" && d("shimmers")) parts.push(txn(d("shimmers"), "{n} monstre chatoyant vaincu|{n} monstres chatoyants vaincus", { n: fmt(d("shimmers")) })); // (it. 3734)
    if (id === "skyforge" && d("skyforge")) parts.push(txn(d("skyforge"), "{n} objet déjà forgé|{n} objets déjà forgés", { n: fmt(d("skyforge")) })); // (it. 3361)
    if (id === "nest" && d("eggs")) parts.push(txn(d("eggs"), "{n} œuf trouvé|{n} œufs trouvés", { n: fmt(d("eggs")) }));
    if (id === "goblinrush" && d("goblins")) parts.push(txn(d("goblins"), "{n} gobelin attrapé|{n} gobelins attrapés", { n: fmt(d("goblins")) }));
    if ((id === "goldrain" || id === "bloodmoon" || id === "goblinrush") && d("gold")) parts.push("+" + tx("{0} or", { 0: fmt(d("gold")) }));
    const line = tx("{0} · bilan : {1}", { 0: ev.name, 1: parts.join(csep()) }) + cend();
    this.log(line);
    return line;
  }

  startEvent(id) {
    const ev = EVENTS[id];
    if (!ev || (this.R.events[id] || 0) > 0) return false;
    this.R.events[id] = ev.duration;
    this.R.evLast = this.R.time; // (it. 4024) pour l'événement garanti
    (this.R.evSnap ||= {})[id] = this.eventSnap(); // bilan à la fin (eventReport)
    if (id === "spring") this.R.springHeal = 0; // (it. 1398) vie rendue, pour son bilan
    if (id === "heralds") this.R.heraldNext = true; // (it. 4085) le prochain monstre ordinaire est un Héraut
    if ((id === "bloodmoon" || id === "goblinrush" || id === "tourney") && this.R.lineup && this.R.lineupZone === this.S.zone) {
      // le monstre déjà en combat reste tel quel ; la suite de la file change, redessinée (nouvelle série)
      const R = this.R, from = this.S.kills + (R.mon && !R.mon.boss ? 1 : 0);
      R.lineup = R.lineup.map((sl) => ({ ...sl }));
      if (id === "bloodmoon") this.bloodMoon(R.lineup, from); else if (id === "tourney") this.tourney(R.lineup, from); else this.goblinRush(R.lineup, from);
    }
    this.S.stats.events = (this.S.stats.events || 0) + 1;
    const firstTime = !(this.S.stats.eventsSeen || {})[id];
    // succès « Chasseur d'événements » ; (it. 3296) un compte plutôt que « true » (affiché dans le Bestiaire ; « true » ancien = 1)
    { const E = (this.S.stats.eventsSeen ||= {}); E[id] = affixWins(E[id]) + 1; }
    if (firstTime) { // (it. 932) collection des événements : +1 % d'or par événement vécu ; (it. 933) on le dit
      this.invalidateStats();
      const seen = Object.keys(EVENTS).filter((k) => this.S.stats.eventsSeen[k]).length;
      this.log(tx("Événement découvert : {0} pour toujours ({1} / {2}).", { 0: describeEffects(EVENT_SEEN_BONUS), 1: seen, 2: Object.keys(EVENTS).length }));
    }
    this.questProgress("event", 1);
    this.log(`${ev.name}${fsp()}! ${ev.text} (${ev.duration} s)`);
    this.emit("event", { id });
    // (it. 4023) Double prodige : d'autres événements déjà en cours ; chacun (le nouveau compris) dure EVENT_COMBO.extra s de plus
    const others = Object.keys(this.R.events).filter((k) => k !== id && this.R.events[k] > 0);
    if (others.length) this.eventCombo([id, ...others]);
    this.changed();
    return true;
  }
  /** (it. 4037) Minutes au plus avant l'événement garanti (it. 4024) ; null pendant un événement (ou avant la première victoire). */
  eventPityIn() {
    const R = this.R;
    if (R.evLast == null || Object.values(R.events).some((v) => v > 0)) return null;
    return Math.max(1, Math.ceil((EVENT_PITY.gap - (R.time - R.evLast)) / 60));
  }
  /** (it. 4024, 4033) Un événement permis et pas déjà en cours, tiré selon les chances de chacun (événement garanti, Héraut). */
  randomEvent(any = false) {
    const ok = Object.keys(EVENTS).filter((id) => (!EVENTS[id].req || EVENTS[id].req(this.S)) && (any || !(this.R.events[id] > 0)));
    let x = rand() * ok.reduce((t, id) => t + EVENTS[id].chance, 0);
    return ok.find((id) => (x -= EVENTS[id].chance) < 0) || ok[0] || null;
  }
  /** (it. 4044) Événement annoncé par un Héraut (tiré une fois, gardé sur sa place dans la file : le héros le nomme à son arrivée). */
  heraldEvent(sl) {
    if (!sl || sl.affix !== "herald") return null;
    if (!sl.heraldEv || !EVENTS[sl.heraldEv]) sl.heraldEv = this.randomEvent(true);
    return sl.heraldEv;
  }
  eventCombo(ids) {
    for (const k of ids) this.R.events[k] += EVENT_COMBO.extra;
    // (it. 4179) le premier Double prodige : une étape du Carnet de route
    if (!(+this.S.stats.eventCombos > 0) && !(this.S.journey || []).some((e) => e && e.k === "combo")) this.milestone("combo");
    this.S.stats.eventCombos = (+this.S.stats.eventCombos || 0) + 1;
    this.questProgress("combo", 1); // (it. 4072)
    this.log(tx("Double prodige : {0} événements en même temps, chacun dure {1} s de plus !", { 0: ids.length, 1: EVENT_COMBO.extra }));
    this.emit("eventCombo", { n: ids.length, extra: EVENT_COMBO.extra });
  }

  gainSpeed(n, source) {
    const S = this.S, before = S.speed;
    S.speed = Math.min(SPEED_CAP, S.speed + n);
    if (S.speed === before) return;
    this.invalidateStats();
    this.log(`${source}${fsp()}${tx(": +{0} % de vitesse de déplacement, pour toujours (total +{1} %).", { 0: n, 1: S.speed })}`);
    this.emit("feather", { speed: S.speed, gain: n, source });
    this.changed();
  }

  /** Après chaque victoire : plume du vent, événements temporaires. */
  rollRareThings(m) {
    const chance = m.boss ? FEATHER.boss : m.elite ? FEATHER.elite : FEATHER.normal;
    if (rand() < chance) { this.S.stats.feathers = (this.S.stats.feathers || 0) + 1; this.gainSpeed(FEATHER.gain, tx("Plume du vent")); }
    // Jour des prodiges (it. 938) ; (it. 1485) le Grillon
    const evMul = (activeDayMod(this.S)?.events || 1) * (1 + (this.stats().events || 0) / 100);
    let started = false;
    for (const id in EVENTS) if ((!EVENTS[id].req || EVENTS[id].req(this.S)) && rand() < EVENTS[id].chance * evMul) { started = this.startEvent(id); break; }
    // (it. 4024) événement garanti après EVENT_PITY.gap s sans événement (tiré selon les chances de chacun)
    const R = this.R;
    if (R.evLast == null) R.evLast = R.time;
    if (!started && R.time - R.evLast >= EVENT_PITY.gap) { const id = this.randomEvent(); if (id) this.startEvent(id); }
    // Jour des trésors ; (it. 1427) la Pie
    if (rand() < (m.boss ? CHEST.boss : m.elite ? CHEST.elite : CHEST.normal) * (activeDayMod(this.S)?.chest || 1) * (1 + (this.stats().chests || 0) / 100)) this.openChest();
  }

  /** Coffre au trésor trouvé sur le chemin. */
  openChest({ quiet = false, golden: forceGolden = false } = {}) {
    const S = this.S, hs = this.stats();
    // (it. 3664) coffre doré, une surprise : un sur 15
    // (it. 3674) le tout premier coffre est toujours doré : un moment « wow » qui fait découvrir la nouveauté au nouveau joueur
    // (it. 3676) et garanti au 25e coffre sans coffre doré (affiché dans les Statistiques : de l'anticipation)
    // (it. 3839) forceGolden : prime de record d'un grand palier (zone 50, 100…)
    const golden = forceGolden || rand() < GOLDEN_CHEST.chance || !(+S.stats.chests > 0) || (+S.stats.chestsSinceGolden || 0) >= GOLDEN_CHEST.pity - 1;
    S.stats.chestsSinceGolden = golden ? 0 : (+S.stats.chestsSinceGolden || 0) + 1;
    const gold = Math.round(3 * Math.pow(1.25, S.best - 1) * CHEST.gold * (1 + hs.gold / 100) * (golden ? GOLDEN_CHEST.gold : 1));
    S.gold += gold;
    S.stats.goldTotal = (S.stats.goldTotal || 0) + gold;
    S.stats.chests = (S.stats.chests || 0) + 1;
    // (it. 4178) le premier coffre doré : une étape du Carnet de route (aussi pendant l'absence : openChest y passe aussi)
    if (golden && !(+S.stats.goldenChests > 0) && !(S.journey || []).some((e) => e && e.k === "golden")) this.milestone("golden");
    if (golden) S.stats.goldenChests = (+S.stats.goldenChests || 0) + 1;
    this.questProgress("chest", 1); // quête « Trouver N coffres au trésor » (aussi pendant l'absence)
    const x = rand(), item = this.newItem(golden ? (x < CHEST.legendary * GOLDEN_CHEST.legendary ? 4 : 3) : x < CHEST.legendary ? 4 : x < CHEST.epic ? 3 : 2);
    S.potions = Math.min(POTION_MAX, S.potions + (golden ? GOLDEN_CHEST.potions : 1));
    if (!quiet) this.log(golden ? tx("Coffre doré ! +{0} or, trois potions et {1}.", { 0: fmt(gold), 1: itemName(item) }) : `${tx("Coffre au trésor ! +{0} or, une potion et {1}.", { 0: fmt(gold), 1: itemName(item) })}`);
    // (it. 3727) anticipation : le coffre suivant est garanti doré (24 coffres sans coffre doré) : on l'annonce
    const nextGolden = !golden && goldenChestIn(S) <= 1;
    if (nextGolden && !quiet) this.log(tx("Le prochain coffre sera doré !"));
    this.emit("chest", { gold, item, golden, nextGolden: nextGolden && !quiet });
    // (it. 2956) PAS de place faite ici : demande 14 de Victor (it. 221), « sac plein : le butin reste au sol, perdu (plus de vente ni
    // d'échange automatique) » ; le coffre trouvé en chemin est du butin (l'it. 2947 l'avait fait vendre un objet : annulé)
    this.addToBag(item);
    this.emit("loot", { item, chest: true, ground: this.R.grounded === item.id });
    this.changed();
    return { gold, item };
  }

  /** (it. 3437) Clic sur la pépite d'or. */
  catchNugget() {
    if (!this.R.nugget) return false;
    // (it. 3469) grosse pépite (1 sur NUGGET.bigOneIn) : NUGGET.bigMul fois l'or, plus grande, fêtée à part
    const big = !!this.R.nugget.big;
    this.R.nugget = null;
    const gold = Math.round(3 * Math.pow(1.25, this.S.best - 1) * NUGGET.gold * (big ? NUGGET.bigMul : 1) * (1 + (this.stats().gold || 0) / 100));
    this.S.gold += gold; this.S.stats.goldTotal = (this.S.stats.goldTotal || 0) + gold;
    this.S.stats.nuggets = (+this.S.stats.nuggets || 0) + 1;
    this.questProgress("nugget", 1); // (it. 3450) quête « Ramasser N pépites d'or »
    this.emit("nuggetCaught", { gold, big });
    this.log(big ? tx("Grosse pépite d’or ramassée : +{0} or !", { 0: fmt(gold) }) : tx("Pépite d’or ramassée : +{0} or !", { 0: fmt(gold) }));
    this.changed();
    return true;
  }

  /** Clic sur l'étoile filante. */
  catchStar() {
    if (!this.R.star) return false;
    this.R.star = null;
    const gold = Math.round(3 * Math.pow(1.25, this.S.best - 1) * 150);
    this.S.gold += gold;
    if (Number.isFinite(gold)) this.S.stats.goldTotal = (this.S.stats.goldTotal || 0) + gold; // (it. 4379) compté dans l'or gagné, comme hors ligne
    this.S.stats.stars = (this.S.stats.stars || 0) + 1;
    this.questProgress("star", 1); // (it. 3223) quête « Attraper N étoiles filantes »
    this.emit("starCaught", { gold });
    this.gainSpeed(STAR.speedGain, tx("Étoile filante"));
    this.log(`${tx("Étoile filante attrapée : +{0} or !", { 0: fmt(gold) })}`);
    this.changed();
    return true;
  }

  /* ---------- Récompense quotidienne ---------- */
  /**
   * À appeler au lancement et au changement de jour (date locale "AAAA-MM-JJ").
   * Série de jours consécutifs : la récompense grandit, le 7e jour donne un coffre
   * royal (épique ou légendaire), puis la série repart. Renvoie la récompense ou null.
   */
  /** (it. 4215) Défi de la semaine accompli : un coffre doré, une ligne de Journal, un événement pour la fête à l'écran. */
  weeklyDone() {
    const def = weeklyFor(localDayOf(Date.now()));
    // (it. 4236) le premier défi accompli : une étape du Carnet de route
    if (!(+this.S.stats.weeklies > 0) && !(this.S.journey || []).some((e) => e && e.k === "weekly")) this.milestone("weekly");
    this.S.stats.weeklies = (+this.S.stats.weeklies || 0) + 1; // (it. 4232) pour les succès Défi relevé / Un mois de défis
    this.log(tx("Défi de la semaine accompli ! Coffre doré."));
    // (it. 4263) série de semaines d'affilée : un coffre doré de plus par semaine de série (jusqu'à 3)
    const key = weekKey(localDayOf(Date.now())), prev = weekKey(localDayOf(Date.now() - 7 * 86400000));
    const st = this.S.stats;
    st.weeklyStreak = st.weeklyLast === prev ? Math.min(99, (Math.floor(+st.weeklyStreak) || 0) + 1) : st.weeklyLast === key ? Math.max(1, Math.floor(+st.weeklyStreak) || 1) : 1;
    st.weeklyLast = key;
    const extra = Math.min(3, st.weeklyStreak - 1);
    if (extra > 0) this.log(tx("Série de défis : {0} semaines ! Coffre doré en plus.", { 0: st.weeklyStreak }));
    // (it. 4229) accompli pendant l'absence : coffre et Journal, sans la fête (pas de rafale de bannières au retour, comme petMax)
    if (!this._offline) this.emit("weeklyDone", { id: def && def.id, streak: st.weeklyStreak }); // (it. 4297) la série aussi
    this.openChest({ golden: true });
    for (let i = 0; i < extra; i++) this.openChest({ golden: true }); // (it. 4263)
  }

  claimDaily(today) {
    const D = (this.S.daily ||= { last: null, streak: 0 });
    // (it. 1238) nouvelle bénédiction : statistiques recalculées tout de suite (changed() ne vide pas le cache : à minuit,
    // le héros gardait les effets de la veille jusqu'au prochain changement d'équipement ou de niveau)
    if (D.mod !== dayModFor(today)) { D.mod = dayModFor(today); this.R.lineup = null; this.invalidateStats(); this.changed(); }
    const seenNow = D.seen && typeof D.seen === "object" ? D.seen : (D.seen = {});
    const fresh = !seenNow[D.mod] && !!DAY_MODS[D.mod];
    if (fresh) { // (it. 1224) bénédictions vécues (+1 % d'expérience) ; (it. 1239) on le dit,
      seenNow[D.mod] = 1; this.invalidateStats(); // comme « Événement découvert » ; (it. 3297) un compte de jours, pas « true »
      const n = DAY_MOD_KEYS.filter((k) => seenNow[k]).length;
      this.log(tx("Nouvelle bénédiction vécue : {0} pour toujours ({1} / {2}).", { 0: describeEffects(BLESSING_SEEN_BONUS), 1: n, 2: DAY_MOD_KEYS.length }));
    }
    if (D.last === today) return null;
    // (it. 3297) un jour de plus sous cette bénédiction (« true » des anciennes versions = 1)
    if (!fresh && DAY_MODS[D.mod]) seenNow[D.mod] = affixWins(seenNow[D.mod]) + 1;
    const yesterday = new Date(new Date(today + "T12:00:00").getTime() - 86400000).toISOString().slice(0, 10);
    // Série interrompue (au moins un jour manqué) : on le dira au joueur plutôt que de repartir à 1 en silence.
    const broken = D.last && D.last !== yesterday && D.streak >= 2 ? D.streak : 0;
    D.streak = D.last === yesterday ? (D.streak % 7) + 1 : 1;
    D.last = today;
    const day = D.streak, gold = Math.round(3 * Math.pow(1.25, this.S.best - 1) * 40 * day);
    this.S.gold += gold;
    const reward = { day, gold, potions: day >= 3 ? 2 : 0, item: null, mod: D.mod, broken };
    if (reward.potions) this.S.potions = Math.min(POTION_MAX, this.S.potions + reward.potions);
    if (day === 7 && !this.bagFull()) { reward.item = this.newItem(3, this.S.best); this.S.bag.push(reward.item); }
    this.log(`${tx("Récompense du jour {0}/7 : +{1} or{2}{3}.", { 0: day, 1: fmt(gold), 2: reward.potions ? tx(", 2 potions") : "", 3: reward.item ? csep() + itemName(reward.item) : "" })}`);
    this.emit("daily", reward);
    this.changed();
    return reward;
  }

  /* ---------- Quêtes ---------- */
  /** Complète les emplacements de quêtes vides. */
  ensureQuests() {
    const Q = this.S.quests;
    let added = false;
    // Quête illisible (type inconnu : sauvegarde d'une autre version ; chasse d'un monstre disparu) :
    // remplacée au lieu de casser l'onglet Quêtes.
    // (it. 2243) quête d'expéditions tirée avant le Chenil des explorateurs (impossible) : remplacée aussi, sauf si déjà accomplie
    const ok = Q.slots.filter((q) => q && QUEST_TEMPLATES[q.kind] && (q.kind !== "hunt" || MONSTERS[q.type]) && (q.kind !== "prey" || ELITE_AFFIXES[q.type])
      && !(q.kind === "expedition" && !hasUnlock(this.S, "expeditions") && !questDone(q)));
    if (ok.length !== Q.slots.length) { Q.slots = ok; added = true; }
    // Quêtes tirées avant la demande 19 : un œuf promis avant l'onglet Familiers devient un coffre (affichage compris).
    for (const q of Q.slots) if (q.reward && q.reward.egg && !eggsAllowed(this.S)) { fixQuestEgg(this.S, q.reward); added = true; }
    while (Q.slots.length < QUEST_SLOTS) {
      Q.slots.push(makeQuest(this.S, Q.nextUid++, Q.slots.map((q) => q.kind)));
      added = true;
    }
    if (added) this.changed();
    return Q.slots;
  }

  /** Réclame les quêtes terminées si l'option est cochée. */
  autoClaimQuests() {
    if (!this.R.autoClaim || !hasUnlock(this.S, "questDesk")) return;
    this.R.autoClaim = false;
    for (const q of [...this.S.quests.slots]) if (questDone(q)) this.claimQuest(q.uid);
  }

  /**
   * (it. 926) Temps restant estimé (secondes) d'une quête qui avance au rythme des combats (victoires, chasse, or),
   * d'après les 60 dernières victoires ; null si inconnu (trop peu de victoires, autre sorte de quête, finie).
   */
  /** (it. 928) Secondes estimées pour gagner `amount` or au rythme des 60 dernières victoires (null si inconnu). */
  goldEta(amount) {
    const P = this.R.pace || [];
    if (!(amount > 0) || P.length < 6) return null;
    const dt = P[P.length - 1][0] - P[0][0], g = P.slice(1).reduce((a, x) => a + x[1], 0) / dt;
    return dt > 0 && g > 0 ? amount / g : null;
  }

  questEta(q, now = Date.now()) {
    // (it. 1419) expéditions : l'heure exacte du n-ième retour parmi celles en cours (pas besoin du rythme des victoires)
    if (q && q.kind === "expedition" && !questDone(q)) {
      const left = q.goal - q.progress, ends = Object.values(this.S.pets.exp || {}).map((e) => e && e.end).filter((t) => t > 0).sort((a, b) => a - b);
      return ends.length >= left ? Math.max(0, (ends[left - 1] - now) / 1000) : null;
    }
    // (it. 3225) étoiles filantes : la prochaine arrive dans R.starT secondes, puis une toutes les 40 à 90 min (65 en moyenne) ;
    // optimiste sans le Filet à étoiles (une étoile non attrapée ne compte pas)
    if (q && q.kind === "star" && !questDone(q)) return Math.max(0, this.R.starT || 0) + Math.max(0, Math.ceil((q.goal - q.progress) / (activeDayMod(this.S)?.quests || 1)) - 1) * (STAR.minS + STAR.maxS) / 2;
    const P = this.R.pace || [];
    if (!q || questDone(q) || P.length < 6 || !["kill", "hunt", "gold", "elite", "prey", "champion", "level", "spell", "crit", "chest", "event", "loot", "boss", "goblin", "petxp"].includes(q.kind)) return null;
    const dt = P[P.length - 1][0] - P[0][0];
    if (!(dt > 0)) return null;
    // (it. 3248) Jour du zèle : chaque progrès compte double, il en reste deux fois moins à faire
    const left = (q.goal - q.progress) / (activeDayMod(this.S)?.quests || 1);
    if (q.kind === "gold") { const g = P.slice(1).reduce((a, x) => a + x[1], 0) / dt; return g > 0 ? left / g : null; }
    let rate = (P.length - 1) / dt; // victoires par seconde
    // (it. 1417) sorts : somme des 1 / recharge des sorts appris (héros et compagnon), Jour des arcanes compris ; les sorts
    // ne partent qu'en combat : estimation un peu optimiste
    if (q.kind === "spell") {
      const S = this.S, mul = activeDayMod(S)?.spellCdr || 1; let perSec = 0;
      for (const cls of [S.cls, S.partner].filter(Boolean)) for (const sp of classSpells(cls)) { const r = spellRank(S, sp.id); if (r) perSec += mul / spellCd(sp, r); }
      return perSec > 0 ? left / perSec : null;
    }
    // (it. 1418) critiques : attaques par seconde × chance de critique (optimiste : le héros n'attaque qu'en combat)
    if (q.kind === "crit") {
      const hs = this.stats(), perSec = (1 + (hs.spd || 0) / 100) * Math.min(1, Math.max(0, hs.crit || 0) / 100);
      return perSec > 0 ? left / perSec : null;
    }
    // (it. 1408) niveaux : l'expérience qui reste pour les niveaux demandés, au rythme des victoires de la zone
    if (q.kind === "level") {
      const S = this.S, perKill = monsterBase(S.zone, false).xp * earlyPace(S) * (1 + (this.stats().xp || 0) / 100);
      let need = -S.xp; for (let i = 0; i < left; i++) need += xpNeed(S.lvl + i);
      return perKill > 0 ? Math.max(0, need) / (rate * perKill) : null;
    }
    // (it. 3337) expérience du familier : 1 par victoire, 5 par élite, 10 par boss (petGainXp) ; Fête des familiers négligée
    if (q.kind === "petxp") {
      if (!this.S.pets.active) return null;
      const perKill = 1 + 4 * (this.eliteChancePerKill(this.stats()) || 0) + 9 / (KILLS_PER_ZONE + 1);
      return left / (rate * perKill);
    }
    if (q.kind === "hunt") { const types = this.zoneDef().monsters; if (!types.includes(q.type)) return null; rate /= types.length; }
    // (it. 976) élites : chance d'élite par victoire (mêmes règles que pendant l'absence) ; proie : une sorte sur toutes
    if (q.kind === "elite" || q.kind === "prey") {
      const p = this.eliteChancePerKill(this.stats());
      if (!(p > 0)) return null;
      rate *= p / (q.kind === "prey" ? Object.keys(ELITE_AFFIXES).length : 1);
    }
    // (it. 1263) champions : même chance par victoire que pendant l'absence (it. 1262)
    if (q.kind === "champion") { if (this.S.zone < CHAMPION.minZone) return null; rate *= CHAMPION.chance * (activeDayMod(this.S)?.champion || 1); }
    // (it. 1452) gobelins dorés : leur chance par victoire (Jour des gobelins compris ; supposés attrapés)
    if (q.kind === "goblin") { if (!goblinCatchable(this.S)) return null; rate *= GOBLIN.chance * (activeDayMod(this.S)?.goblin || 1); } // (it. 1456) trop lent : ils s'enfuient
    // (it. 1449) boss : un boss toutes les KILLS_PER_ZONE victoires (avancée automatique ou non) ; aucune estimation si le
    // héros bute sur un boss (stuckInfo)
    if (q.kind === "boss") { if (this.stuckInfo()) return null; rate /= KILLS_PER_ZONE + 1; }
    // (it. 1448) butin rare ou mieux : objet d'un monstre ordinaire (chance de butin) ou d'une élite (toujours, rareté
    // minimale), rareté selon les poids fixes de RARITIES ; champions, boss et Corne d'abondance négligés (estimation basse)
    if (q.kind === "loot") {
      const pr = (min) => { let all = 0, rare = 0; RARITIES.forEach((r, i) => { if (i >= min) { all += r.weight; if (i >= 2) rare += r.weight; } }); return all ? rare / all : 0; };
      const hs = this.stats(), pe = Math.min(1, Math.max(0, this.eliteChancePerKill(hs) || 0));
      const pDrop = Math.min(1, DROP_CHANCE * earlyPace(this.S) * (1 + (hs.drop || 0) / 100));
      rate *= (1 - pe) * pDrop * pr(0) + pe * pr(ELITE.minRarity);
    }
    // (it. 1447) événements rares : chance qu'une victoire en déclenche un (ceux permis ici, Jour des prodiges compris)
    if (q.kind === "event") {
      const evMul = (activeDayMod(this.S)?.events || 1) * (1 + (this.stats().events || 0) / 100);
      let none = 1; for (const id in EVENTS) if (!EVENTS[id].req || EVENTS[id].req(this.S)) none *= 1 - Math.min(1, EVENTS[id].chance * evMul);
      rate *= 1 - none;
    }
    // (it. 1423) coffres : chance par victoire (élites plus généreuses), Jour des trésors compris ; long et très variable
    if (q.kind === "chest") {
      const pe = Math.min(1, Math.max(0, this.eliteChancePerKill(this.stats()) || 0));
      rate *= (CHEST.normal * (1 - pe) + CHEST.elite * pe) * (activeDayMod(this.S)?.chest || 1) * (1 + (this.stats().chests || 0) / 100);
    }
    return left / rate;
  }

  questProgress(kind, n, type) {
    // (it. 4215) défi de la semaine : mêmes sortes de progression que les quêtes
    const wd = localDayOf(Date.now()), wDef = weeklyFor(wd);
    // (it. 4257) nouvelle semaine (ou tout premier défi) : on l'annonce à la première progression de la sorte du défi
    if (wDef && wDef.kind === kind && this.S.weekly?.key !== weekKey(wd)) {
      this.log(tx("Nouveau défi de la semaine : {0}", { 0: tx(wDef.name, { 0: fmt(wDef.goal) }) }));
      if (!this._offline) this.emit("weeklyNew", { id: wDef.id });
    }
    const w0 = wDef && wDef.kind === kind && this.S.weekly?.key === weekKey(wd) ? +(this.S.weekly?.n) || 0 : wDef && wDef.kind === kind ? 0 : -1;
    if (weeklyProgress(this.S, wd, kind, n)) this.weeklyDone();
    // (it. 4234) à mi-chemin : un petit signe d'anticipation (une fois par semaine ; pas pendant l'absence)
    else if (w0 >= 0 && w0 < wDef.goal / 2 && (+this.S.weekly?.n || 0) >= wDef.goal / 2) {
      this.log(tx("Défi de la semaine : à mi-chemin !"));
      if (!this._offline) this.emit("weeklyHalf", { id: wDef.id });
    }
    // (it. 4406) à 90 % : « presque accompli », une fois par semaine (pas pendant l'absence ; un bond 50 % → 100 % n'annonce que la fin)
    else if (w0 >= 0 && w0 < wDef.goal * 0.9 && (+this.S.weekly?.n || 0) >= wDef.goal * 0.9 && !this.S.weekly?.done) {
      this.log(tx("Défi de la semaine presque accompli !"));
      if (!this._offline) this.emit("weeklyNear", { id: wDef.id });
    }
    for (const q of this.S.quests.slots) {
      if (q.kind !== kind || questDone(q)) continue;
      if ((kind === "hunt" || kind === "prey") && q.type !== type) continue;
      // Zèle (événement) : les quêtes avancent deux fois plus vite
      // (it. 3247) Jour du zèle (bénédiction) : aussi deux fois plus vite, cumulable avec l'événement
      q.progress = kind === "zone" ? this.S.best : kind === "surge" || kind === "critchain" ? Math.max(q.progress, n) /* (it. 3557) plus longue série ; (it. 3823) série de critiques */ : q.progress + n * ((this.R.events.zeal || 0) > 0 ? 2 : 1) * (activeDayMod(this.S)?.quests || 1);
      if (questDone(q)) {
        this.emit("questDone", { quest: q });
        if (this.S.quests.auto && !(q.reward.chest && this.bagFull())) this.R.autoClaim = true;
        else this.log(tx("Quête accomplie ! Récompense à réclamer."));
      }
    }
  }

  questsReady() { return this.S.quests.slots.filter(questDone).length; }

  claimQuest(uid) {
    const S = this.S, Q = S.quests, i = Q.slots.findIndex((q) => q.uid === uid);
    if (i < 0 || !questDone(Q.slots[i])) return false;
    const rw = fixQuestEgg(S, Q.slots[i].reward), parts = []; // œuf promis trop tôt : un coffre à la place
    // Sac plein : la réclamation n'est jamais bloquée (avant : clic sans effet). Le coffre fait de la place en vendant
    // l'objet inutile le moins précieux ; s'il n'y en a pas, l'objet du coffre est vendu (son or est donné).
    // (it. 2517) même choix que le coffre de la boutique (chestRoom) : jamais une pièce de panoplie ni un objet forgé
    if (rw.chest && this.bagFull()) { const worst = this.chestRoom(); if (worst) this.sell(worst); }
    if (rw.gold) { const gq = questGold(S, Q.slots[i]); S.gold += gq; parts.push(tx("{0} or", { 0: fmt(gq) })); } // (it. 990)
    if (rw.chest) {
      const it = this.newItem(rw.chest, S.best);
      if (this.bagFull()) { const v = sellValue(it); S.gold += v; parts.push(tx("{0} (sac plein : vendu {1} or)", { 0: itemName(it), 1: fmt(v) })); }
      else { S.bag.push(it); parts.push(itemName(it)); this.emit("loot", { item: it, mon: null }); this.R.questChest = { item: it, min: rw.chest }; } // (it. 1546) ouverture animée (Quêtes)
    }
    // (it. 1352) le nom du vrai consommable gagné (« élixir » même pour un parchemin ou un trèfle) ; durée, plafond et
    // stock lus dans shop.js (écrits en dur) ; éclats au pluriel accordé
    const bc = rw.buff && CONSUMABLES.find((c) => c.id === rw.buff && c.kind === "buff");
    if (bc) { S.buffs[bc.id] = Math.min(BUFF_CAP_S, (S.buffs[bc.id] || 0) + bc.duration); this.invalidateStats(); parts.push(bc.name + " · " + uMin(bc.duration / 60)); }
    if (rw.potions) { S.potions = Math.min(POTION_MAX, S.potions + rw.potions); parts.push(txn(rw.potions, "{n} potion|{n} potions")); }
    if (rw.shards) { S.prestige.shards += rw.shards; S.prestige.total += rw.shards; parts.push(txn(rw.shards, "{n} éclat d’étoile|{n} éclats d’étoile")); }
    if (rw.egg) { this.gainEgg(); parts.push(tx("un œuf")); }
    if (rw.speed) { this.gainSpeed(rw.speed, tx("Quête héroïque")); parts.push(`${tx("+{0} % de vitesse pour toujours", { 0: rw.speed })}`); }
    const stars = [1, 2, 3].includes(Q.slots[i].stars) ? Q.slots[i].stars : 1; // (it. 905) illisible : 1
    Q.slots.splice(i, 1);
    Q.completed++;
    // Réputation de guilde
    const G = (S.guild ||= { rep: 0 }), before = guildRank(G.rep).rank;
    G.rep += stars;
    const after = guildRank(G.rep).rank;
    if (after > before) {
      this.invalidateStats();
      const gift = this.bagFull() ? null : this.newItem(Math.min(4, 2 + Math.floor(after / 3)), S.best);
      if (gift) { S.bag.push(gift); this.emit("loot", { item: gift, mon: null }); }
      this.log(`${tx("Guilde : tu deviens {0} ! Bonus permanent augmenté{1}.", { 0: guildRankName(after), 1: gift ? tx(", et un coffre : ") + itemName(gift) : "" })}`);
      this.emit("guildRank", { rank: after, name: guildRankName(after) }); // (it. 3539) nom du rang pour la bannière
    }
    this.log(tx("Récompense de quête : ") + parts.join(csep()) + cend());
    this.ensureQuests();
    this.changed();
    return true;
  }

  /** Range le sac : améliorations (▲) d'abord, puis rareté décroissante, puis niveau d'objet décroissant. */
  sortBag() {
    const up = new Set(this.S.bag.filter((it) => this.isUpgrade(it)).map((it) => it.id));
    this.S.bag.sort((a, b) => (up.has(b.id) - up.has(a.id)) || (b.r - a.r) || ((b.il || 0) - (a.il || 0)));
    this.changed();
  }

  /** (it. 2868) À l'ouverture de l'onglet Quêtes, les quêtes tirées dès la zone 1 sont là depuis plusieurs minutes : une chasse
   *  d'un monstre que le héros a laissé derrière lui (« absent d'ici · zone 1 ») accueillait le nouveau joueur, bloquée (graine 2 de
   *  first-minutes : 3/25, première quête accomplie 5 min 26 s après l'ouverture). Elle est retirée, gratuitement. */
  freshenQuests() {
    const Q = this.S.quests, here = this.zoneDef().monsters;
    Q.slots.forEach((q, i) => {
      if (q && q.kind === "hunt" && !questDone(q) && !here.includes(q.type)) Q.slots[i] = makeQuest(this.S, Q.nextUid++, Q.slots.map((x) => x.kind));
    });
  }

  rerollQuest(uid) {
    const Q = this.S.quests, i = Q.slots.findIndex((q) => q.uid === uid);
    if (i < 0 || questDone(Q.slots[i]) || !this.pay(questRerollPrice(this.S))) return false;
    Q.slots[i] = makeQuest(this.S, Q.nextUid++, Q.slots.map((q) => q.kind));
    this.changed();
    return true;
  }

  /* ---------- Familiers ---------- */
  gainEgg() {
    this.S.pets.eggs++;
    this.R.eggsGot = (this.R.eggsGot || 0) + 1; // (it. 1399) compteur en mémoire (bilan des événements)
    this.emit("egg");
    // (it. 884) le Grand intendant le fera éclore : pas d'invitation à le faire soi-même
    const steward = hasUnlock(this.S, "steward") && this.S.settings.autoPets !== false;
    if (steward) this._petT = 0; // (it. 908) il passe dès la seconde suivante (sinon jusqu'à 5 s d'œufs « en attente »)
    this.logRepeat(steward ? tx("Un œuf !") : tx("Un œuf ! Fais-le éclore dans l’onglet Familiers."));
    this.changed();
  }

  /** Fait éclore un œuf. Renvoie { pet, isNew }. */
  hatchEgg() {
    if (!hasUnlock(this.S, "menagerie")) return null;
    const P = this.S.pets;
    if (P.eggs <= 0) return null;
    P.eggs--;
    const pet = rollPet(rand), own = P.owned[pet.id];
    if (!own) {
      P.owned[pet.id] = { lvl: 1, xp: 0 };
      if (!P.active) P.active = pet.id;
      this.log(`${tx("L’œuf éclot : {0} !", { 0: pet.name })}`);
    } else {
      if (!this._quiet) this.log(`${tx("L’œuf éclot : encore un {0} ! Ton {1} gagne de l’expérience.", { 0: lc(pet.name), 1: lc(pet.name) })}`);
      this.petAddXp(pet.id, DUPLICATE_XP);
    }
    this.invalidateStats();
    this.changed();
    return { pet, isNew: !own };
  }

  /* ---------- Expéditions des familiers ---------- */
  /** Envoie un familier (pas le compagnon actif) en expédition. */
  sendExpedition(id, kind, now = Date.now()) {
    if (!hasUnlock(this.S, "expeditions")) return false;
    const P = this.S.pets, ex = EXPEDITIONS[kind];
    if (!ex || !P.owned[id] || P.active === id) return false;
    P.exp ||= {};
    if (P.exp[id]) return false;
    const mins = expeditionMin(this.S, ex); // (it. 3346) Jour des voyages
    P.exp[id] = { kind, start: now, end: now + mins * 60000 };
    P.lastKind = kind; // le Grand intendant reprend ce choix
    if (!this._quiet) this.log(`${PET_INDEX[id].name} ${tx("part en {0} ({1}).", { 0: lc(ex.name), 1: mins >= 60 ? uH(mins / 60) : uMin(mins) })}`);
    this.changed();
    return true;
  }

  /**
   * Ce que le joueur peut faire tout de suite (résumé d'absence) : [{ id, n, tab, name? }],
   * dans l'ordre d'intérêt. Seulement ce qui est réellement disponible (déblocages compris).
   */
  /** (it. 1522, Victor ne trouvait pas le choix des bonus) Paliers de maîtrise atteints dans cette course, à deux
   *  bonus, où le joueur n'a jamais cliqué (le bonus A s'applique en attendant) : [{ id, at }]. */
  /** (it. 2157) « Garder les bonus actuels » : les paliers en attente de la maîtrise `id` sont validés tels quels (A par défaut, ou
   *  le choix déjà fait) ; le rappel « choisis leurs bonus » s'éteint sans 18 clics. */
  keepMasteryPicks(id) {
    const C = (this.S.masteryChosen ||= {});
    let n = 0;
    for (const p of this.pendingMasteryPicks()) if (!id || p.id === id) { C[p.id + ":" + p.at] = true; n++; }
    if (n) this.changed();
    return n;
  }

  pendingMasteryPicks() {
    const S = this.S, P = S.masteryPicks || {}, C = S.masteryChosen || {}, ranks = classTalents(S), out = [];
    for (const m of MASTERIES) {
      const r = ranks[m.id] || 0;
      if (r) for (const g of masteryMilestones(m.id, r, S).got) { const k = m.id + ":" + g.at; if (g.b && P[k] !== "b" && !C[k]) out.push({ id: m.id, at: g.at }); }
    }
    return out;
  }

  todoNow(now = Date.now()) {
    const S = this.S, out = [];
    // (it. 909) réclamation automatique (Bureau des contrats) : seules restent celles qui attendent de la place (coffre)
    const autoQ = S.quests.auto && hasUnlock(S, "questDesk");
    const q = autoQ ? S.quests.slots.filter((x) => questDone(x) && x.reward && x.reward.chest && this.bagFull()).length : this.questsReady();
    if (q) out.push({ id: "quests", n: q, tab: "quests" });
    if (this.hasUpgradeCached()) out.push({ id: "upgrade", n: 1, tab: "adventure" });
    // (it. 3759) panoplie à compléter d'un clic : juste après l'amélioration d'équipement (15e sur 17 avant : le résumé d'absence, qui garde
    // 8 lignes au plus, la perdait souvent ; échec intermittent de l'autotest « pièce qui complète une panoplie »)
    const fin = this.setFinisher();
    if (fin) out.push({ id: "setFinish", n: fin.items.length, tab: "adventure", name: SETS[fin.set].name, itemId: fin.items[0].id });
    const tp = this.talentPointsFree();
    if (tp > 0) out.push({ id: "talents", n: tp, tab: "talents" });
    const mp = this.pendingMasteryPicks().length;
    if (mp) out.push({ id: "masteryPick", n: mp, tab: "talents" });
    const sp = skillPointsFree(S);
    if (sp > 0 && skillSpendable(S)) out.push({ id: "skills", n: sp, tab: "skills" });
    else if (graphSpendable(S)) out.push({ id: "skills", n: graphPointsFree(S), tab: "skills" }); // (it. 1105) le grand graphe
    const u = nextUnlock(S);
    if (u && unlockAvailable(S, u) && S.gold >= u.price) out.push({ id: "unlock", n: 1, tab: "shop", name: u.name, uid: u.id, price: u.price });
    // Sort abordable du héros, pas encore appris (Héros > Sorts et attaque)
    const rec = recordZone(S), sp1 = classSpells(S.cls).find((x) => rec >= x.zone && !spellRank(S, x.id) && S.gold >= spellPrice(x, 0));
    if (sp1) out.push({ id: "spell", n: 1, tab: "class", sec: "style", name: sp1.name, sid: sp1.id }); // (it. 2532) sid : appris d'un clic
    // (it. 565) sort du compagnon débloqué, abordable, pas encore appris
    const sp2 = !sp1 && S.partner && classSpells(S.partner).find((x) => rec >= x.zone && !spellRank(S, x.id) && S.gold >= spellPrice(x, 0));
    if (sp2) out.push({ id: "partnerSpell", n: 1, tab: "class", sec: "style", name: sp2.name, sid: sp2.id });
    // (it. 868) éclats d'étoile gagnés hors ascension (quêtes, pluie d'éclats) ou laissés : un rang de constellation abordable
    if (this.constellationAffordable()) out.push({ id: "stars", n: S.prestige.shards, tab: "ascension" });
    // (it. 908) pas quand le Grand intendant les fait éclore lui-même (comme les familiers libres, it. 876)
    if (S.pets.eggs > 0 && hasUnlock(S, "menagerie") && !(hasUnlock(S, "steward") && S.settings.autoPets !== false)) out.push({ id: "eggs", n: S.pets.eggs, tab: "pets" });
    if (this.bagFull()) out.push({ id: "bagFull", n: this.uselessItems().length, tab: "adventure" }); // le butin suivant serait vendu d'office
    // (it. 2269) sac plein et agrandissement abordable (Atelier) : le remède direct (dev-data : 447 Md d'or, sac de 24 jamais agrandi,
    // 14 objets laissés au sol pendant une absence)
    { const u = UPGRADES.find((x) => x.id === "bag"), have = S.upgrades[u.id] || 0, price = upgradePrice(u, S);
      if (this.bagFull() && hasUnlock(S, "workshop") && have < u.max && S.gold >= price) out.push({ id: "bagUp", n: 1, tab: "shop", sec: "workshop", price }); }
    // (it. 2275) Atelier délaissé : l'amélioration permanente la moins chère coûte moins de 1 % de l'or (dev-data : 447 Md d'or, tous les
    // niveaux à 0). Les prix montent vite (×1,45 à ×1,7 par niveau) : un joueur qui y investit ne voit presque jamais ce rappel.
    // pas en même temps que « Agrandir le sac » (même endroit ; une ligne de plus faisait défiler le résumé d'absence au pire cas)
    if (hasUnlock(S, "workshop") && !out.some((t) => t.id === "bagUp")) { const W = S.workshop || {}, prices = WORKSHOP.filter((w) => !(w.max && (W[w.id] || 0) >= w.max)).map((w) => workshopPrice(w, S));
      if (prices.length && Math.min(...prices) * 100 <= S.gold) out.push({ id: "workshop", n: 1, tab: "shop", sec: "workshop" }); }
    const stewardOn = hasUnlock(S, "steward") && S.settings.autoPets !== false; // (it. 909) il récupère les expéditions seul
    const ex = stewardOn ? 0 : this.expeditionsReady(now).length;
    if (ex) out.push({ id: "expeditions", n: ex, tab: "pets" });
    // (it. 876) familiers libres qui pourraient partir en expédition (sans Grand intendant actif, qui les renvoie seul)
    const idle = hasUnlock(S, "expeditions") && !(hasUnlock(S, "steward") && S.settings.autoPets !== false) ? this.idlePets().length : 0;
    if (idle) out.push({ id: "idlePets", n: idle, tab: "pets" });
    // Marchand : une amélioration abordable (sans renouveler le stock ici)
    const offer = this.merchantUpgrade(now);
    if (offer) out.push({ id: "merchant", n: 1, tab: "shop", name: itemName(offer), price: offer.price });
    // (it. 2514) sac plein : chaque butin suivant reste au sol (légendaires compris, résumé d'absence « Meilleur butin : Légendaire ·
    // pas gardé ») ; seule action qui coûte à chaque minute : en tête, le remède (agrandir) avant le tri
    // (it. 2936) le résumé d'absence ne montre que ce qui tient (5 à 8 lignes, it. 2927) : le déblocage à acheter (la progression) passait
    // 6e, après paliers et points, et disparaissait derrière la note ; il suit maintenant les quêtes (tri stable : le reste ne bouge pas)
    const full = this.bagFull(), rank = (t) => (full && t.id === "bagUp" ? 0 : full && t.id === "bagFull" ? 1 : t.id === "quests" ? 2 : t.id === "unlock" ? 3 : 4);
    out.sort((a, b) => rank(a) - rank(b));
    return out.filter((t) => !t.tab || tabReady(S, t.tab)); // pas de lien vers un onglet encore fermé
  }

  /** (it. 1007) Tâche « … complètent la panoplie » : équipe les pièces ; pour une panoplie jamais complétée, si
      l'équipement d'avant était plus fort, il est remis aussitôt (le bonus de collection reste acquis) : sans
      « Équiper le meilleur », le joueur devait rééquiper à la main jusqu'à quatre objets. Renvoie true si fait. */
  finishSet(only) {
    const f = this.setFinisher(only);
    if (!f) return false;
    const S = this.S, wasDone = !!(S.setsDone || {})[f.set], before = power(heroStats(S));
    const old = f.items.map((it) => S.equip[it.slot]).filter(Boolean);
    const batch = (this._setBatch = {});
    try { for (const it of f.items) this.equip(it, true); } finally { this._setBatch = null; }
    for (const [id, n] of Object.entries(batch)) {
      this.log(tx("Panoplie {0} : bonus {1} pièces !", { 0: SETS[id].name, 1: n }));
      this.emit("setBonus", { id, n });
    }
    if (!wasDone && (S.setsDone || {})[f.set] && power(heroStats(S)) < before) {
      for (const o of old) if (S.bag.some((b) => b.id === o.id)) this.equip(o, true);
      this.log(tx("Panoplie {0} complétée : l’équipement d’avant, plus fort, est remis.", { 0: SETS[f.set].name }));
    }
    return true;
  }

  /** Pièces du sac qui porteraient une panoplie à 4 pièces une fois équipées : { set, items } ou null. Une pièce si 3
      sont déjà portées (bonus de 4 pièces) ; (it. 1004) ou plusieurs pour une panoplie jamais complétée, quand le sac
      couvre les emplacements manquants (bonus de collection permanent : il reste acquis si l'on rééquipe ensuite mieux). */
  setFinisher(only) {
    const S = this.S, worn = setCounts(S.equip), done = S.setsDone || {};
    let best = null;
    for (const k of only ? [only] : SET_KEYS) {
      const w = worn[k] || 0;
      if (w >= 4 || (w < 3 && done[k])) continue;
      const bySlot = {};
      for (const it of S.bag) if (it.set === k && !(S.equip[it.slot] && S.equip[it.slot].set === k)) {
        const b = bySlot[it.slot]; if (!b || it.r > b.r || (it.r === b.r && (it.lvl || 0) > (b.lvl || 0))) bySlot[it.slot] = it;
      }
      const items = Object.values(bySlot).sort((a, b) => b.r - a.r || (b.lvl || 0) - (a.lvl || 0)).slice(0, 4 - w);
      if (w + items.length >= 4 && (!best || items.length < best.items.length)) best = { set: k, items };
    }
    return best;
  }

  /** Photo des compteurs à la fermeture du panneau (pour « Depuis ta dernière visite »). */
  visitSnapshot(now = Date.now()) {
    const st = this.S.stats;
    return { t: now, gold: st.goldTotal || 0, kills: st.kills || 0, lvl: this.S.lvl, asc: this.S.prestige.count, leg: st.legendaries || 0, best: recordZone(this.S),
      spells: Object.values(this.S.spells || {}).reduce((a, r) => a + (+r || 0), 0), // rangs de sorts (Grimoire, it. 557)
      relics: RELIC_IDS.reduce((a, id) => a + relicLevel(this.S, id), 0), // reliques gagnées + niveaux (it. 615)
      chests: st.chests || 0, events: st.events || 0, goblins: st.goblins || 0, poupouce: +st.poupouce || 0 }; // coffres trouvés, événements rares vécus (it. 896) ; gobelins (it. 1454) ; Poupouce (it. 1643)
  }

  /**
   * Ce qui a été gagné depuis la photo, si au moins 5 minutes ont passé et que le héros a combattu.
   * { min, gold, kills, lvl0, lvl1 (si pas d'ascension entre-temps), leg, best (nouveau record ou 0) }, ou null.
   */
  visitSummary(snap, now = Date.now()) {
    if (!snap) return null;
    const min = Math.floor((now - snap.t) / 60000), now0 = this.visitSnapshot(now);
    const kills = now0.kills - snap.kills;
    if (min < 5 || kills <= 0) return null;
    const sameRun = now0.asc === snap.asc;
    return {
      min, kills, gold: Math.max(0, now0.gold - snap.gold), leg: Math.max(0, now0.leg - snap.leg),
      lvl0: sameRun && now0.lvl > snap.lvl ? snap.lvl : 0, lvl1: now0.lvl,
      best: now0.best > snap.best ? now0.best : 0, asc: Math.max(0, now0.asc - snap.asc),
      spells: Math.max(0, (now0.spells || 0) - (snap.spells || 0)),
      relics: Math.max(0, (now0.relics || 0) - (snap.relics || 0)),
      chests: Math.max(0, now0.chests - (snap.chests ?? now0.chests)), events: Math.max(0, now0.events - (snap.events ?? now0.events)),
      goblins: Math.max(0, now0.goblins - (snap.goblins ?? now0.goblins)),
      poupouce: Math.max(0, now0.poupouce - (snap.poupouce ?? now0.poupouce)),
    };
  }

  /** Familiers revenus d'expédition (récompense à récupérer). */
  expeditionsReady(now = Date.now()) {
    const E = this.S.pets.exp || {};
    return Object.keys(E).filter((id) => E[id].end <= now);
  }

  /** Récupère le butin d'une expédition terminée. */
  claimExpedition(id, now = Date.now()) {
    const P = this.S.pets, e = P.exp && P.exp[id];
    if (!e || e.end > now) return null;
    const ex = EXPEDITIONS[e.kind], own = P.owned[id];
    delete P.exp[id];
    if (!ex || !own) { this.changed(); return null; }
    const lvlMul = 1 + 0.1 * (own.lvl - 1);
    const find = rand() < EXPEDITION_FIND.chance; // (it. 3682) trouvaille
    const gold = Math.round(3 * Math.pow(1.25, this.S.best - 1) * ex.gold * lvlMul * (find ? EXPEDITION_FIND.gold : 1));
    this.S.gold += gold;
    this.S.stats.goldTotal = (this.S.stats.goldTotal || 0) + gold;
    this.S.stats.expeditions = (this.S.stats.expeditions || 0) + 1;
    this.questProgress("expedition", 1);
    this.petAddXp(id, ex.xp);
    const out = { gold, xp: ex.xp, egg: false, item: null, pet: PET_INDEX[id], find };
    if (rand() < ex.egg) { out.egg = true; this.gainEgg(); }
    if (rand() < ex.item && !this.bagFull()) { out.item = this.newItem(ex.minRarity, this.S.best); this.addToBag(out.item, true); }
    if (!this._quiet) this.log(`${out.pet.name} ${tx("revient de {0} : +{1} or{2}{3} !", { 0: lc(ex.name), 1: fmt(gold), 2: out.egg ? tx(", un œuf") : "", 3: out.item ? csep() + itemName(out.item) : "" })}`);
    if (find) {
      this.S.stats.petFinds = (+this.S.stats.petFinds || 0) + 1;
      if (!this._quiet) this.log(tx("{0} a déniché un trésor en chemin : quatre fois l’or et un coffre !", { 0: out.pet.name }));
    }
    this.emit("expedition", out);
    if (find) this.openChest({ quiet: !!this._quiet }); // après l'annonce du retour : la bannière du coffre suit ; récolte groupée : pas de ligne à part
    this.changed();
    return out;
  }

  /** Familiers libres (ni actif, ni déjà partis). */
  idlePets() {
    const P = this.S.pets, E = P.exp || {};
    return Object.keys(P.owned).filter((id) => id !== P.active && !E[id] && PET_INDEX[id]); // familier inconnu (autre version) : ignoré
  }

  /** Envoie tous les familiers libres dans la même expédition. Renvoie leur nombre. */
  sendAllExpeditions(kind, now = Date.now()) { if (!hasUnlock(this.S, "petBulk")) return 0; return this.idlePets().filter((id) => this.sendExpedition(id, kind, now)).length; }

  /** Fait éclore tous les œufs. Renvoie les résultats. */
  hatchAll() { if (!hasUnlock(this.S, "petBulk")) return []; const out = []; while (this.S.pets.eggs > 0) { const r = this.hatchEgg(); if (!r) break; out.push(r); } return out; }

  claimAllExpeditions(now = Date.now()) { if (!hasUnlock(this.S, "petBulk")) return []; return this.expeditionsReady(now).map((id) => this.claimExpedition(id, now)).filter(Boolean); }

  /** (it. 2208, demande de Victor) rappelle un familier en expédition, sans butin (« tant pis si on gagne rien ») ; une expédition
   *  déjà terminée est récupérée, rien n'est perdu. Renvoie true si le familier est libre ensuite. */
  recallExpedition(id, now = Date.now()) {
    const P = this.S.pets, e = P.exp && P.exp[id];
    if (!e) return true;
    if (e.end <= now) return !!this.claimExpedition(id, now) || !(P.exp && P.exp[id]);
    delete P.exp[id];
    const ex = EXPEDITIONS[e.kind];
    if (!this._quiet && PET_INDEX[id]) this.log(`${PET_INDEX[id].name} ${tx("rentre plus tôt de {0}, sans butin.", { 0: ex ? lc(ex.name) : "" })}`);
    this.changed();
    return true;
  }

  /** Emmène un familier. (it. 2208) recall : s'il est en expédition, le rappelle d'abord (bouton « Emmener » de sa carte). */
  setPet(id, recall = false) {
    if (!this.S.pets.owned[id] || this.S.pets.active === id) return false;
    if (this.S.pets.exp && this.S.pets.exp[id] && !(recall && this.recallExpedition(id))) return false; // en expédition
    this.S.pets.active = id;
    this.invalidateStats();
    this.changed();
    return true;
  }

  petGainXp(n) { // (it. 3318) Fête des familiers : ×PET_FEST
    if ((this.R.events.petfest || 0) > 0) n *= PET_FEST;
    if (this.S.pets.active && n > 0) {
      this.petAddXp(this.S.pets.active, n); this.R.petXpGot = (this.R.petXpGot || 0) + n; // compteur : bilan
      this.questProgress("petxp", n); // (it. 3333) quête « Faire gagner N points d'expérience à ton familier »
    }
  }

  petAddXp(id, n) {
    const own = this.S.pets.owned[id];
    if (!own || own.lvl >= PET_MAX_LVL) return;
    own.xp += n;
    while (own.lvl < PET_MAX_LVL && own.xp >= petXpNeed(own.lvl)) {
      own.xp -= petXpNeed(own.lvl);
      own.lvl++;
      this.invalidateStats();
      this.emit("petLevel", { pet: PET_INDEX[id] });
      this.logReplace("pet:" + id, `${PET_INDEX[id].name} ${tx("passe au niveau {0}.", { 0: own.lvl })}`);
      // (it. 4105) niveau maximum atteint : un vrai palier, fêté (bannière, mode mini), pas un niveau parmi d'autres
      if (own.lvl >= PET_MAX_LVL && !this._offline) this.emit("petMax", { pet: PET_INDEX[id] });
      // (it. 4140) le premier familier au niveau maximum : une étape du Carnet de route
      if (own.lvl >= PET_MAX_LVL && !(this.S.journey || []).some((e) => e && e.k === "petmax")) this.milestone("petmax", id);
      // (it. 4129) le bonus de la collection (it. 4128), dit au moment où il est gagné
      if (own.lvl >= PET_MAX_LVL) this.log(tx("Familier au niveau maximum : {0}, {1} pour toujours ({2} / {3}).", { 0: PET_INDEX[id].name, 1: describeEffects(PET_MAX_BONUS), 2: Object.values(this.S.pets.owned).filter((o) => o && +o.lvl >= PET_MAX_LVL).length, 3: Object.keys(PET_INDEX).length }));
    }
    if (own.lvl >= PET_MAX_LVL) own.xp = 0;
  }

  /* ---------- Ascension ---------- */
  /**
   * Héros bloqué (demande 22 de Victor : prévenir quand il meurt souvent au même endroit, même sans regarder) :
   * 4 défaites près de son record en 15 min. Renvoie { zone, deaths } ou null. L'alerte tombe dès qu'il avance.
   */
  stuckInfo() {
    const R = this.R, n = (R.wallDeaths || []).filter((t) => R.time - t < 900).length;
    return n >= 4 ? { zone: this.S.best, deaths: n } : null;
  }

  /** Pistes pour débloquer le héros, dans l'ordre le plus utile (identifiants, textes dans l'interface). */
  stuckTips() {
    const S = this.S, out = [];
    if (this.hasUpgrade()) out.push("equip");
    // (it. 2062) bloqué devant un lieutenant ou le Briseur (bien plus coriaces depuis l'it. 2053) avec une relique pas au maximum :
    // la renforcer (un niveau par course en rebattant son gardien) ; (it. 2070) juste après « équipe le meilleur » : la carte de la
    // zone du Briseur n'a la place que pour une piste
    if ((majorBoss(S.zone) || isFinalZone(S.zone)) && RELIC_IDS.some((id) => hasRelic(S, id) && relicLevel(S, id) < RELIC_MAX_LV)) out.push("relics");
    if (this.talentPointsFree() > 0 && tabReady(S, "talents")) out.push("talents");
    // (it. 1463) Enclume achetée et assez d'or pour forger une pièce portée : l'or qui dort renforce le héros (le joueur
    // simulé de tab-pace butait une heure en zone 19-21 avec 400 k d'or, faute de forger)
    if (hasUnlock(S, "forge") && Object.values(S.equip).some((it) => it && it.plus < MAX_PLUS && S.gold >= forgeCost(it, S))) out.push("forge");
    if (tabReady(S, "shop") && S.potions < 3) out.push("potions");
    if (this.canAscend()) out.push("ascend");
    out.push("farm");
    return out;
  }

  // (it. 3195) Jour des étoiles : +50 % d'éclats (arrondi à l'entier inférieur)
  ascendShards() { return this.shardsAt(this.S.best); }
  /** Éclats d'une ascension avec ce record (bénédiction du jour comprise). */
  shardsAt(best) { return Math.floor(shardsFor(best) * (activeDayMod(this.S)?.shards || 1)); }
  canAscend() { return this.S.best >= ASCEND_MIN_ZONE; }

  /**
   * Astrolabe (déblocage, option décochée par défaut) : ascension automatique quand le héros bloque
   * près de son record de toutes les courses (4 défaites près du record en 15 min, comme le conseil « stuck »).
   */
  /** Carte du ciel (déblocage, actif sauf refus) : éclats placés dans la constellation la moins chère, rang par rang
   *  (la même règle que la simulation). Renvoie le nombre de rangs achetés. */
  autoConstellations() {
    const S = this.S, P = S.prestige;
    if (!hasUnlock(S, "skyChart") || S.settings.autoStars === false) return 0;
    let n = 0;
    for (let guard = 0; guard < 500; guard++) {
      let best = null, bestCost = Infinity;
      for (const c of CONSTELLATIONS) {
        const r = P.ranks[c.id] || 0, cost = constellationCost(c, r);
        if (r < c.max && cost <= P.shards && cost < bestCost) { best = c; bestCost = cost; }
      }
      if (!best || !this.buyConstellation(best.id, { quiet: true })) break;
      n++;
    }
    if (n) this.log(txn(n, "Carte du ciel : {n} rang de constellation placé.|Carte du ciel : {n} rangs de constellations placés."));
    return n;
  }

  /** Un rang de constellation au moins est payable avec les éclats en réserve (« À faire maintenant », pastille). */
  constellationAffordable() {
    const P = this.S.prestige;
    return P.shards > 0 && CONSTELLATIONS.some((c) => { const r = P.ranks[c.id] || 0; return r < c.max && constellationCost(c, r) <= P.shards; });
  }

  autoAscend() {
    const S = this.S, R = this.R;
    if (!hasUnlock(S, "astrolabe") || S.settings.autoAscend !== true || !this.canAscend()) return false;
    if (S.best < recordZone(S) - 2) return false; // course encore loin du record : elle peut progresser
    if ((R.wallDeaths || []).filter((t) => R.time - t < 900).length < 4) return false;
    const gain = this.ascendShards(), best = S.best;
    if (!this.ascend({ auto: true })) return false;
    this.log(txn(gain, "Astrolabe : le héros bloquait en zone {0}, ascension automatique (+{n} éclat d’étoile).|Astrolabe : le héros bloquait en zone {0}, ascension automatique (+{n} éclats d’étoile).", { 0: best }));
    return true;
  }

  /** `auto` : ascension faite par l'Astrolabe (joueur sans doute absent) : le tri du marchand est alors gardé. */
  ascend({ auto = false } = {}) {
    if (!this.canAscend()) return false;
    const old = this.S, gain = this.ascendShards(), f = freshState();
    const P = old.prestige, skillGain = ascensionSkillPoints(old.best);
    P.shards += gain; P.total += gain; P.count++;
    P.bestRun = Math.max(P.bestRun || 0, old.best);
    // (it. 3498) la course qui s'achève : sa zone record et le temps mis (si connu), à rattraper par la suivante
    P.lastRun = { best: old.best, time: typeof old.runTime === "number" && +old.bestTime > 0 ? Math.round(+old.bestTime) : 0 };
    P.skillPts = (P.skillPts || 0) + skillGain;
    // Ce qui est conservé
    Object.assign(f, {
      prestige: P, pets: old.pets, bestiary: old.bestiary, achievements: old.achievements, cls: old.nextCls && isClassUnlocked(old, old.nextCls) ? old.nextCls : old.cls,
      classesUnlocked: old.classesUnlocked,
      // Sorts (demande D) : gardés à l'ascension.
      spells: old.spells || {},
      // Reliques (demande S) : gardées pour toujours.
      relics: old.relics || {}, relicLv: old.relicLv || {}, relicRun: old.relicRun || {}, relicRunEcho: old.relicRunEcho || {},
      upgrades: old.upgrades, workshop: old.workshop, unlocks: old.unlocks, bagSize: old.bagSize,
      // Tri du marchand gardé à l'ascension (demande de Victor du 2026-11-10 au soir : « tu peux laisser cocher
      // commun, peu commun et rare » ; il était décoché depuis l'it. 437).
      autoSell: { ...old.autoSell }, autoAdvance: old.autoAdvance,
      // Commodités sans risque, gardées (sinon à recocher à chaque course) : rachat des potions.
      autoPotions: !!old.autoPotions,
      stats: old.stats, weekly: old.weekly /* (it. 4215) défi de la semaine : gardé à l'ascension */, bossDefeats: old.bossDefeats || {}, guild: old.guild, codex: old.codex, codexPerfect: old.codexPerfect || {}, powersSeen: old.powersSeen, setsDone: old.setsDone || {}, tabsOpen: old.tabsOpen || {}, journey: old.journey || [], story: old.story || { intro: true, read: {} }, nextId: old.nextId, log: old.log, skills: old.skills, speed: old.speed, settings: old.settings, daily: old.daily,
      // (it. 1122) choix des paliers de maîtrise : gardés (avant : perdus à chaque ascension, à refaire à chaque course)
      masteryPicks: old.masteryPicks || {},
      masteryChosen: old.masteryChosen || {},
    });
    // Duo : le compagnon prévu (ou l'actuel) suit, s'il reste de l'autre portée que le héros principal.
    f.quests.auto = !!(old.quests && old.quests.auto); // Bureau des contrats : la réclamation automatique reste cochée
    const pick = old.nextPartner || old.partner;
    f.partner = pick && canPartner(f, f.cls, pick) ? pick : null;
    const eff = prestigeEffects(f);
    f.zone = f.best = ascendStartZone(eff, old.best);
    if (f.zone >= P.lastRun.best) f.caughtUp = true; // (it. 3498) départ déjà au-delà : rien à rattraper
    f.potions += eff.potions || 0;
    if (!(f.stats.classes ||= []).includes(f.cls)) f.stats.classes.push(f.cls);
    this.load(f);
    this.log(`${tx("Ascension n° {0} : {1} et {2}. Une nouvelle aventure commence{3} !", { 0: P.count, 1: txn(gain, "+{n} éclat d’étoile|+{n} éclats d’étoile"), 2: txn(skillGain, "+{n} point de compétence permanent|+{n} points de compétence permanents"), 3: f.zone > 1 ? tx(" en zone ") + f.zone : "" })}`);
    this.milestone("asc", P.count);
    this.autoConstellations(); // Carte du ciel : les nouveaux éclats sont placés tout de suite
    this.emit("ascend", { count: P.count, gain });
    this.changed();
    return true;
  }

  buyConstellation(id, { quiet = false } = {}) {
    const c = CONSTELLATIONS.find((x) => x.id === id), P = this.S.prestige;
    if (!c) return false;
    const rank = P.ranks[id] || 0, cost = constellationCost(c, rank);
    if (rank >= c.max || P.shards < cost) return false;
    P.shards -= cost;
    P.ranks[id] = rank + 1;
    if (c.eff.potions) this.S.potions = Math.min(POTION_MAX, this.S.potions + c.eff.potions);
    this.invalidateStats();
    this.R.hp = Math.min(this.R.hp, this.stats().hp);
    if (!quiet) this.log(`${tx("Constellation {0} : rang {1}.", { 0: c.name, 1: rank + 1 })}`);
    this.changed();
    return true;
  }

  /* ---------- Arbre de compétences ---------- */
  skillPointsFree() { return skillPointsFree(this.S); }

  takeSkill(id) {
    if (!canTakeSkill(this.S, id)) return false;
    this.S.skills.order.push(id);
    this.invalidateStats();
    this.emit("learned", { n: 1, skill: true }); // son : déclic de compétence
    const n = SKILL_TREE.nodes[id];
    if (n.kind === "keystone") this.log(tx("Clé de voûte : ") + n.name + fsp() + "!");
    this.changed();
    return true;
  }

  /**
   * Dépense automatiquement les points de compétence : prolonge le secteur où
   * le joueur a le plus de nœuds (ou Force au départ), clés de voûte et nœuds
   * remarquables accessibles d'abord.
   */
  autoSpendSkills() {
    const S = this.S, active = activeSkillSet(S);
    let n = 0;
    for (let guard = 0; guard < 400 && skillPointsFree(S) > 0; guard++) {
      const count = {};
      for (const id of active) { const s = SKILL_TREE.nodes[id].sector; if (s) count[s] = (count[s] || 0) + 1; }
      const fav = Object.keys(count).sort((a, b) => count[b] - count[a])[0];
      const avail = Object.keys(SKILL_TREE.nodes).filter((id) => canTakeSkill(S, id));
      if (!avail.length) break;
      const score = (id) => { const nd = SKILL_TREE.nodes[id]; return (nd.sector === fav ? 0 : 10) + (nd.kind === "keystone" ? -3 : nd.kind === "notable" ? -2 : 0); };
      avail.sort((a, b) => score(a) - score(b));
      if (!this.takeSkill(avail[0])) break;
      active.add(avail[0]); n++;
    }
    return n + this.autoSpendGraph(); // (it. 1078) la fleur pleine, la suite va au grand graphe
  }

  /** (it. 1077) Prendre un nœud du grand graphe autour de la fleur (skillgraph.js). */
  takeGraph(id) {
    if (!takeGraphNode(this.S, id)) return false;
    this.invalidateStats();
    this.emit("learned", { n: 1, skill: true });
    const n = SKILL_GRAPH.nodes[id];
    if (n.kind === "voiekey" || n.kind === "crown") this.log(n.name + fsp() + "!");
    this.changed();
    return true;
  }

  /** (it. 2332, demande de Victor) Clic sur un nœud : relié, il est pris ; plus loin, tout le chemin le plus court est pris
   *  si les points suffisent (fleur ou grand graphe). Renvoie le nombre de nœuds pris (0 : rien). */
  takeSkillPath(id) {
    const path = canTakeSkill(this.S, id) ? [id] : skillPathTo(this.S, id);
    if (!path || path.length > skillPointsFree(this.S)) return 0;
    let n = 0;
    for (const p of path) { if (!this.takeSkill(p)) break; n++; }
    return n;
  }
  takeGraphPath(id) {
    const path = canTakeGraph(this.S, id) ? [id] : graphPathTo(this.S, id);
    if (!path || path.length > graphPointsFree(this.S)) return 0;
    let n = 0;
    for (const p of path) { if (!this.takeGraph(p)) break; n++; }
    return n;
  }

  /** (it. 1078) Dépense automatique dans le grand graphe (voie déjà choisie, sinon celle par défaut) ; renvoie le nombre. */
  autoSpendGraph() {
    let n = 0;
    for (let guard = 0; guard < 700; guard++) { const id = nextGraphNode(this.S); if (!id || !this.takeGraph(id)) break; n++; }
    return n;
  }

  /** Retire le dernier nœud choisi (seul un nœud « feuille » peut partir sans casser le chemin). */
  undoSkill() {
    // (it. 1077) le grand graphe d'abord (ses nœuds ont été pris après toute la fleur)
    const o = this.S.skills.outer?.length ? this.S.skills.outer : this.S.skills.order;
    if (!o.length) return false;
    o.pop();
    this.invalidateStats();
    this.R.hp = Math.min(this.R.hp, this.stats().hp);
    this.changed();
    return true;
  }

  /** (it. 1107) Choisit l'option d'un palier de maîtrise atteint ("a" ou "b"). */
  pickMastery(id, at, opt) {
    const r = (classTalents(this.S)[id] || 0);
    // (it. 1125) aussi un palier déjà atteint dans une course précédente (noté dans masteryPicks) : réglé d'avance
    const seen = !!(this.S.masteryPicks && this.S.masteryPicks[id + ":" + at]);
    if ((opt !== "a" && opt !== "b") || !masteryMilestones(id, seen ? Math.max(r, 400) : r, this.S).got.some((g) => g.at === at && g.b)) return false;
    (this.S.masteryPicks ||= {})[id + ":" + at] = opt;
    (this.S.masteryChosen ||= {})[id + ":" + at] = true; // (it. 1522) choisi par le joueur : plus signalé
    this.invalidateStats();
    this.changed();
    return true;
  }

  /** (it. 1099) Vide le grand graphe seulement (la fleur reste) : pour changer de voie. */
  resetGraph() {
    if (!(this.S.skills.outer || []).length) return false;
    this.S.skills.outer = [];
    this.invalidateStats();
    this.R.hp = Math.min(this.R.hp, this.stats().hp);
    this.log(tx("Grand graphe réinitialisé : tous ses points sont rendus."));
    this.changed();
    return true;
  }

  resetSkills() {
    this.S.skills.order = [];
    this.S.skills.outer = []; // (it. 1077) le grand graphe aussi
    this.invalidateStats();
    this.R.hp = Math.min(this.R.hp, this.stats().hp);
    this.log(tx("Arbre de compétences réinitialisé."));
    this.changed();
    return true;
  }

  reset() { this.load(freshState()); }
}

export { forgeCost, sellValue, monsterBase };
