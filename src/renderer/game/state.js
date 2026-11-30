// Format de la sauvegarde + migrations. Toute nouvelle donnée persistante
// doit avoir une valeur par défaut ici et, si besoin, une étape de migration.
import { RELICS } from "./relics.js";
import { SLOT_KEYS, SLOTS, LEGENDARY, BAG_SIZE, RARITIES, ZONE_COUNT } from "./data.js";
import { CLASSES, CLASS_UNLOCK_ZONE, canPartner } from "./classes.js";
import { codexRecord } from "./codex.js";
import { grandfatherUnlocks } from "./unlocks.js";
import { PET_INDEX } from "./pets.js";
import { SKILL_TREE } from "./skilltree.js";
import { SKILL_GRAPH, sanitizeOuter } from "./skillgraph.js";
import { LANGS } from "../i18n/index.js";
import { seedTabs } from "./tabs.js";
import { SPELL_INDEX, SPELL_MAX } from "./spells.js";
import { chroniclesUnlocked } from "./story.js";

export const SAVE_VERSION = 8;

export function freshState(now = Date.now()) {
  return {
    v: SAVE_VERSION,
    lvl: 1, xp: 0, gold: 0,
    zone: 1, best: 1, kills: 0,
    equip: Object.fromEntries(SLOT_KEYS.map((k) => [k, null])),
    bag: [],
    autoAdvance: true,
    autoSell: { common: false, uncommon: false, rare: false },
    spells: {},         // sorts appris (game/spells.js) : id -> rang, gardés à l'ascension
    relicRunEcho: {},   // idem pour les échos des lieutenants (it. 634)
    relicRun: {},       // n° de course du dernier renforcement (it. 617 : un niveau par course)
    relicLv: {},        // niveau des reliques (it. 608) : id -> 1..5, gardé à l'ascension
    relics: {},         // reliques des boss majeurs (game/relics.js) : id -> date d'obtention, gardées pour toujours
    autoPotions: false, // rachète des potions automatiquement sous AUTO_POTIONS
    last: now,
    nextId: 1,
    stats: { kills: 0, deaths: 0, bosses: 0, legendaries: 0, elites: 0, purchases: 0, classes: ["warrior"], goldStep: 2 }, // (it. 3516) goldStep : puissance de 10 de l'or total déjà fêtée
    achievements: [],   // identifiants déjà signalés à Steam
    log: [],
    logT: [],               // (it. 1800) heure de chaque ligne du journal (parallèle à log)
    bossDefeats: {},    // { zone: défaites contre son boss } jusqu’à sa victoire (usure des boss, bosses.js)
    logLang: null,      // langue dans laquelle le journal est écrit (repart à zéro si elle change)
    cls: "warrior",     // classe active (voir classes.js)
    classesUnlocked: ["warrior"], // héros libérés (classes.js > CLASS_UNLOCK_ZONE)
    nextCls: null,      // classe choisie pour la prochaine ascension
    partner: null,      // héros compagnon du duo (demande 17) : autre portée que le héros principal
    nextPartner: null,  // compagnon choisi pour la prochaine ascension
    talents: {},        // { classe: { idTalent: rang } } : chaque classe garde ses talents
    masteryChosen: {},  // (it. 1522) paliers où le joueur a cliqué un bonus (les autres sont signalés « à choisir »)
    masteryPicks: {},   // (it. 1107) option choisie à chaque palier de maîtrise : { "ms_power:10": "b" } ("a" par défaut)
    buffs: {},          // { elixir: secondes restantes, ... }
    potions: 3,
    runTime: 0,         // (it. 3498) durée de la course (s) ; absente d'une course commencée avant : pas de comparaison
    bagSize: BAG_SIZE,
    upgrades: {},       // améliorations achetées { bag: 2 }
    unlocks: {},        // déblocages achetés (game/unlocks.js), conservés à l'ascension
    workshop: {},       // atelier : { ws_atk: niveau, ... } (conservé à l'ascension)
    shop: null,         // { items: [...], next: horodatage du prochain renouvellement }
    // v4
    prestige: { shards: 0, total: 0, count: 0, ranks: {} }, // ascension et constellations
    quests: { slots: [], completed: 0, nextUid: 1, auto: false },
    guild: { rep: 0 },      // réputation de la guilde (quests.js), conservée à l'ascension
    pets: { owned: {}, active: null, eggs: 0, exp: {} },     // owned : { id: { lvl, xp } } ; exp : expéditions en cours
    bestiary: {},                                            // { typeDeMonstre: victoires }
    // v5
    skills: { order: [], outer: [] },  // arbre de compétences : nœuds choisis, dans l'ordre (conservé à l'ascension)
    // v6
    speed: 0,               // vitesse de déplacement permanente (%), voir events.js
    // (it. 1679, demande de Victor ; it. 2200, nouvelle demande) partie neuve : volume général 50 %, effets 10 %, musique 20 %,
    // ambiance 100 % ; les sauvegardes existantes gardent leurs réglages (migrate : 1 par défaut pour un réglage absent)
    settings: { hudBars: true, sound: true, soundOn2: true, music: true, muted: false, volume: 0.5, dayNight: true, damageNumbers: true, fullEffects: true, weather: true, eco: false, cinematics: true, zoneAmbience: true, musicVol: 0.2, ambVol: 1, fxVol: 0.1, newsSeen: 1, lang: null, theme: null }, // theme : null = sombre (défaut), "auto" (Windows), "light" ou "dark"
    daily: { last: null, streak: 0, seen: {} }, // récompense quotidienne (série de jours consécutifs) ; seen : bénédictions vécues (it. 1224)
    codex: {},              // collection d'objets { "slot:Type": meilleure rareté }, voir codex.js
    powersSeen: {},         // pouvoirs légendaires découverts { id: true }
    tabsOpen: {},
    statsFullSeen: false,   // (it. 1740) déblocage complet des Statistiques (zone 40) déjà annoncé
    story: { intro: false, read: { sky: true }, won: false }, // « sky » : c'est l'intro // histoire (story.js) : intro vue, chroniques annoncées
    journey: [],            // carnet de route : grandes étapes datées [{ t, k: lvl|zone|leg|cls|asc, v }] (game.milestone)           // onglets du panneau déjà ouverts { id: true | "new" } (tabs.js : déblocage progressif)
    setsDone: {},
    codexPerfect: {},       // (it. 3472) types d'objets trouvés parfaits { "slot:Type": 1 }, voir codex.js           // panoplies complétées (4 pièces portées) au moins une fois { id: true }, voir codex.js
  };
}

const isObj = (o) => o && typeof o === "object" && !Array.isArray(o);

/** Renvoie un état valide à partir de données brutes (ou null si inutilisables). */
export function migrate(raw) {
  if (!isObj(raw) || typeof raw.v !== "number") return null;
  let o = JSON.parse(JSON.stringify(raw));
  if (o.v === 1) {
    // v1 (prototype navigateur) -> v2 : compteur de légendaires et succès.
    const all = [...(o.bag || []), ...Object.values(o.equip || {})].filter(Boolean);
    o.stats = Object.assign({}, o.stats, { legendaries: all.some((i) => i.r === LEGENDARY) ? 1 : 0 });
    o.achievements = [];
    o.v = 2;
  }
  if (o.v === 2) {
    // v2 -> v3 : classes, talents, boutique. Les anciennes parties sont des guerriers.
    Object.assign(o, { cls: "warrior", talents: {}, buffs: {}, potions: 3, bagSize: BAG_SIZE, upgrades: {}, shop: null });
    o.stats = Object.assign({ elites: 0, purchases: 0, classes: ["warrior"] }, o.stats);
    o.v = 3;
  }
  if (o.v === 3) {
    // v3 -> v4 : ascension, quêtes, familiers, bestiaire.
    const f = freshState();
    Object.assign(o, { prestige: f.prestige, quests: f.quests, pets: f.pets, bestiary: {} });
    o.v = 4;
  }
  if (o.v === 4) {
    // v4 -> v5 : arbre de compétences.
    o.skills = { order: [] };
    o.v = 5;
  }
  if (o.v === 5) {
    // v5 -> v6 : vitesse permanente, nouveaux emplacements (amulette, gants).
    o.speed = 0;
    o.v = 6;
  }
  if (o.v === 6) {
    // v6 -> v7 : déblocages en boutique. On garde ce que le joueur utilisait déjà.
    grandfatherUnlocks(o);
    o.v = 7;
  }
  if (o.v === 7) {
    // v7 -> v8 : nouveaux déblocages (ménagerie, enclume, atelier) : même règle.
    grandfatherUnlocks(o);
    o.v = 8;
  }
  if (o.v !== SAVE_VERSION) return null;
  const def = freshState(o.last || Date.now());
  const s = Object.assign(freshState(o.last || Date.now()), o);
  s.equip = Object.assign(def.equip, isObj(o.equip) ? o.equip : {});
  // Objets illisibles (null, emplacement ou rareté inconnus) : retirés, sinon ils font planter le tri du sac,
  // « À faire », la vente… Un objet porté doit être à sa place ; ses statistiques illisibles sont écartées.
  const okItem = (it) => isObj(it) && SLOT_KEYS.includes(it.slot) && Number.isInteger(it.r) && !!RARITIES[it.r];
  const fixItem = (it) => {
    if (!isObj(it.st)) it.st = {};
    for (const k in it.st) if (!Number.isFinite(it.st[k])) delete it.st[k];
    if (typeof it.name !== "string" || !it.name) it.name = SLOTS[it.slot].name; // (it. 905) nom illisible : celui de l'emplacement
    return it;
  };
  for (const k of Object.keys(s.equip)) {
    const it = s.equip[k];
    if (!SLOT_KEYS.includes(k)) delete s.equip[k];
    else if (it != null && !(okItem(it) && it.slot === k)) s.equip[k] = null;
    else if (it) fixItem(it);
  }
  s.stats = Object.assign(def.stats, isObj(o.stats) ? o.stats : {});
  if (s.stats.eventsSeen !== undefined && !isObj(s.stats.eventsSeen)) s.stats.eventsSeen = {}; // abîmé : on repart de zéro
  if (s.stats.affixesSeen !== undefined && !isObj(s.stats.affixesSeen)) s.stats.affixesSeen = {}; // (it. 943) idem
  // (it. 904) héros joués (succès) : abîmé, l'ascension plantait (« classes.includes is not a function »)
  s.stats.classes = Array.isArray(s.stats.classes) ? s.stats.classes.filter((c) => typeof c === "string") : ["warrior"];
  s.autoSell = Object.assign(def.autoSell, isObj(o.autoSell) ? o.autoSell : {});
  s.bag = Array.isArray(s.bag) ? s.bag.filter(okItem).map(fixItem) : [];
  // Stock du marchand illisible : renouvelé (null) ; objets illisibles retirés.
  if (!isObj(s.shop) || !Array.isArray(s.shop.items) || !Number.isFinite(s.shop.next)) s.shop = null;
  else s.shop.items = s.shop.items.filter((it) => okItem(it) && Number.isFinite(it.price)).map(fixItem);
  if (!Array.isArray(s.log)) s.log = [];
  // (it. 1800) heures du journal : nombres seulement, jamais plus longues que le journal
  s.logT = Array.isArray(s.logT) ? s.logT.slice(0, s.log.length).map((t) => (Number.isFinite(t) && t > 0 ? t : null)) : [];
  if (!Array.isArray(s.achievements)) s.achievements = [];
  if (!CLASSES[s.cls]) s.cls = "warrior";
  // Héros débloqués : avant ce système, toutes les classes étaient libres ; on garde celles déjà jouées.
  // Ainsi que les héros des zones dont le boss a déjà été vaincu.
  if (!Array.isArray(o.classesUnlocked)) {
    const best = Math.max(s.best || 1, (s.prestige && s.prestige.bestRun) || 0);
    const beaten = Object.keys(CLASS_UNLOCK_ZONE).filter((c) => best > CLASS_UNLOCK_ZONE[c]);
    s.classesUnlocked = [...new Set(["warrior", s.cls, ...(s.stats.classes || []), ...beaten])].filter((c) => CLASSES[c]);
  }
  // Liste lisible : héros inconnus (autre version) ou valeurs abîmées retirés, le guerrier toujours libre.
  else s.classesUnlocked = [...new Set(["warrior", ...o.classesUnlocked.filter((c) => typeof c === "string" && CLASSES[c])])];
  if (s.nextCls && !CLASSES[s.nextCls]) s.nextCls = null;
  // Duo : compagnon inconnu, pas encore libéré ou de même portée que le héros : retiré.
  if (s.partner != null && !canPartner(s, s.cls, s.partner)) s.partner = null;
  if (s.nextPartner != null && !CLASSES[s.nextPartner]) s.nextPartner = null;
  // (it. 902) + bossDefeats et unlocks : abîmés (un nombre), la mort du héros face à un boss ou l'achat d'un déblocage
  // plantait (« Cannot create property '55' on number », vu par save-fuzz une fois sur deux)
  for (const k of ["talents", "buffs", "upgrades", "bestiary", "workshop", "bossDefeats", "unlocks"]) if (!isObj(s[k])) s[k] = {};
  // (it. 1732) Poupouce est un monstre à part depuis l'it. 1730 (avant : un monstre de la zone, compté sous son type) : ceux
  // déjà vaincus comptent pour sa carte du Bestiaire (une collection complète ne se défait pas à la mise à jour)
  { const pp = Math.floor(+s.stats.poupouce || 0); if (pp > 0 && !(+s.bestiary.poupouce > 0)) s.bestiary.poupouce = pp; }
  // Talents par classe ({ classe: { talent: rang } }) : entrées illisibles retirées (elles faisaient échouer le démarrage).
  // (it. 1107) paliers de maîtrise : seules les valeurs "a" / "b" sous une clé « id:rang » restent
  if (!isObj(s.masteryChosen)) s.masteryChosen = {};
  for (const k of Object.keys(s.masteryChosen)) if (!/^ms_\w+:\d+$/.test(k) || s.masteryChosen[k] !== true) delete s.masteryChosen[k];
  if (!isObj(s.masteryPicks)) s.masteryPicks = {};
  for (const k of Object.keys(s.masteryPicks)) if (!/^ms_\w+:\d+$/.test(k) || (s.masteryPicks[k] !== "a" && s.masteryPicks[k] !== "b")) delete s.masteryPicks[k];
  for (const c of Object.keys(s.talents)) {
    if (!isObj(s.talents[c])) { delete s.talents[c]; continue; }
    for (const id of Object.keys(s.talents[c])) if (!Number.isFinite(s.talents[c][id])) delete s.talents[c][id];
  }
  if (!isObj(o.codexPerfect)) { // (it. 3472) collection parfaite : les objets parfaits déjà possédés y entrent
    s.codexPerfect = {};
    for (const it of [...(Array.isArray(s.bag) ? s.bag : []), ...Object.values(isObj(s.equip) ? s.equip : {})]) if (it && it.perfect) codexRecord(s, it);
  }
  if (!isObj(o.setsDone)) { // apparu après coup : une panoplie complète déjà portée compte
    s.setsDone = {};
    const n = {}; for (const it of Object.values(s.equip)) if (it && it.set) n[it.set] = (n[it.set] || 0) + 1;
    for (const id in n) if (n[id] >= 4) s.setsDone[id] = true;
  }
  if (!isObj(o.powersSeen)) { s.powersSeen = {}; for (const it of [...s.bag, ...Object.values(s.equip)]) if (it && it.power) s.powersSeen[it.power] = true; }
  if (!isObj(o.codex)) { // collection apparue après coup : on y met les objets déjà possédés
    s.codex = {};
    for (const it of [...s.bag, ...Object.values(s.equip)]) if (it) codexRecord(s, it);
  }
  s.prestige = Object.assign(def.prestige, isObj(o.prestige) ? o.prestige : {});
  if (!isObj(s.prestige.ranks)) s.prestige.ranks = {};
  s.quests = Object.assign(def.quests, isObj(o.quests) ? o.quests : {});
  // Quêtes illisibles retirées (ensureQuests en propose de nouvelles) ; leur sorte inconnue est traitée là-bas.
  s.quests.slots = Array.isArray(s.quests.slots) ? s.quests.slots.filter((q) => isObj(q) && isObj(q.reward)) : [];
  for (const q of s.quests.slots) if (![1, 2, 3].includes(q.stars)) q.stars = 1; // (it. 905) étoiles illisibles
  for (const q of s.quests.slots) if (!q.stars) q.stars = 1;
  s.guild = Object.assign(def.guild, isObj(o.guild) ? o.guild : {});
  s.pets = Object.assign(def.pets, isObj(o.pets) ? o.pets : {});
  if (!isObj(s.pets.owned)) s.pets.owned = {};
  if (!isObj(s.pets.exp)) s.pets.exp = {};
  // Familiers inconnus (sauvegarde d'une autre version) : retirés, sinon leur nom manque partout (combat, journal).
  for (const id of Object.keys(s.pets.owned)) if (!PET_INDEX[id]) delete s.pets.owned[id];
  for (const id of Object.keys(s.pets.exp)) if (!PET_INDEX[id] || !s.pets.owned[id]) delete s.pets.exp[id];
  if (s.pets.active && !s.pets.owned[s.pets.active]) s.pets.active = Object.keys(s.pets.owned)[0] || null;
  s.skills = Object.assign(def.skills, isObj(o.skills) ? o.skills : {});
  // Nœuds inconnus (autre version) ou doublons retirés : skillTreeEffects lit chaque nœud.
  s.skills.order = Array.isArray(s.skills.order) ? [...new Set(s.skills.order)].filter((id) => typeof id === "string" && SKILL_TREE.nodes[id]) : [];
  // (it. 1075) grand graphe autour de la fleur : mêmes règles (nœuds inconnus ou doublons retirés)
  // (it. 2332) graphe allégé (voies de 10 nœuds) : seuls les nœuds qui existent encore ET restent reliés sont gardés
  s.skills.outer = Array.isArray(s.skills.outer) ? sanitizeOuter([...new Set(s.skills.outer)]) : [];
  // (it. 2405) graphe qui n'est plus complet (nœuds retirés par l'allègement) : l'annonce « grand graphe complet » reviendra
  // quand il le sera de nouveau (avant : vue une fois sur l'ancien graphe, plus jamais)
  if (s.skills.graphFullSeen && s.skills.outer.length < Object.keys(SKILL_GRAPH.nodes).length) s.skills.graphFullSeen = false;
  s.prestige.skillPts = Math.max(0, Math.floor(+s.prestige.skillPts || 0));
  s.speed = Math.max(0, +s.speed || 0);
  s.settings = Object.assign(def.settings, isObj(o.settings) ? o.settings : {});
  // (it. 1679) volumes réduits pour une partie NEUVE seulement : une sauvegarde existante à laquelle il manque un réglage
  // de volume (d'avant les volumes séparés, it. 1580) garde le niveau qu'elle entendait jusque-là
  if (isObj(o.settings)) { const OLD = { volume: 0.4, musicVol: 1, ambVol: 1, fxVol: 1 }; for (const k in OLD) if (!(k in o.settings)) s.settings[k] = OLD[k]; }
  // Langue inconnue (autre version, valeur abîmée) : la page se rechargeait en boucle pour l'appliquer (app.js).
  if (s.settings.lang != null && !LANGS.some((l) => l.id === s.settings.lang)) delete s.settings.lang;
  if (s.settings.hints != null && !isObj(s.settings.hints)) s.settings.hints = {};
  s.daily = Object.assign(def.daily, isObj(o.daily) ? o.daily : {});
  if (!isObj(s.daily.seen)) s.daily.seen = {}; // (it. 1224) bénédictions vécues ; absent avant, ou abîmé
  if (s.daily.mod && typeof s.daily.mod === "string") s.daily.seen[s.daily.mod] = true; // celle du jour en cours compte
  s.potions = Math.max(0, Math.floor(+s.potions || 0));
  s.bagSize = Math.max(BAG_SIZE, Math.floor(+s.bagSize || BAG_SIZE));
  for (const k of ["lvl", "zone", "best", "nextId"]) s[k] = Math.max(1, Math.floor(+s[k] || 1));
  for (const k of ["xp", "gold", "kills"]) s[k] = Math.max(0, +s[k] || 0);
  s.kills = Math.min(Math.floor(s.kills), ZONE_COUNT.max); // (it. 1852) une série compte au plus ZONE_COUNT.max monstres
  // Nombres illisibles dans les sous-objets (un NaN ou un Infinity d'un bug passé est enregistré « null ») :
  // valeur par défaut, sinon il se propagerait (éclats, réputation, statistiques…) et pourrait bloquer la partie.
  // Onglets progressifs, apparus après coup : tout ce que le joueur connaissait déjà reste ouvert.
  if (!isObj(o.tabsOpen)) seedTabs(s);
  // (it. 1740) partie déjà au-delà de la zone 40 : rien à annoncer
  if (typeof o.statsFullSeen !== "boolean") s.statsFullSeen = Math.max(s.best || 1, (s.prestige && s.prestige.bestRun) || 0) >= 40;
  s.journey = Array.isArray(s.journey) ? s.journey.filter((e) => isObj(e) && Number.isFinite(e.t) && typeof e.k === "string").slice(-120) : [];
  // Histoire apparue après coup : une partie déjà entamée ne revoit pas l'intro surgir (relisible dans les Chroniques).
  if (!isObj(o.story)) {
    s.story = { intro: (s.best > 1 || s.lvl > 1), read: {} };
    // Chroniques déjà méritées par une partie entamée : relisibles, mais pas annoncées en rafale.
    for (const c of chroniclesUnlocked(s, Math.max(s.best || 1, (s.prestige && s.prestige.bestRun) || 0))) s.story.read[c.id] = true;
  }
  else { if (typeof s.story.intro !== "boolean") s.story.intro = true; if (!isObj(s.story.read)) s.story.read = {}; }
  if (typeof s.story.won !== "boolean") s.story.won = false;
  if (typeof s.story.wonAt !== "number") delete s.story.wonAt;
  // Son activé par défaut (demande de Victor, 2026-11-09) : une seule fois pour les parties d'avant, où il était coupé
  // d'office ; ensuite le choix du joueur (bouton haut-parleur, Réglages) est respecté.
  // « Quoi de neuf » (news.js) : une sauvegarde d'avant ce réglage n'a encore rien vu (0) ; partie neuve : à jour.
  if (!isObj(o.settings) || typeof o.settings.newsSeen !== "number") s.settings.newsSeen = 0;
  // Réglages oui / non : une valeur abîmée (texte, null…) reprend le défaut (sinon « oui » activerait l'économie).
  s.settings.eco = s.settings.eco === true;
  s.settings.zoneAmbience = s.settings.zoneAmbience !== false;
  // Sorts : rangs entiers de 1 à SPELL_MAX ; un sort inconnu (autre version) ou un rang illisible est retiré.
  s.spells = Object.fromEntries(Object.entries(isObj(s.spells) ? s.spells : {}).filter(([k, v]) => SPELL_INDEX[k] && Number.isFinite(+v) && +v >= 1).map(([k, v]) => [k, Math.min(SPELL_MAX, Math.floor(+v))]));
  // Reliques (relics.js) : ids connus seulement (une autre version peut en avoir d'autres)
  s.relics = Object.fromEntries(Object.entries(isObj(s.relics) ? s.relics : {}).filter(([k, v]) => RELICS[k] && v));
  // (it. 617) course (n° d'ascension) du dernier renforcement de chaque relique
  s.relicRun = Object.fromEntries(Object.entries(isObj(s.relicRun) ? s.relicRun : {}).filter(([k, v]) => RELICS[k] && Number.isFinite(+v)).map(([k, v]) => [k, Math.floor(+v)]));
  // (it. 634) même chose pour les échos (zones 250, 300, 350)
  s.relicRunEcho = Object.fromEntries(Object.entries(isObj(s.relicRunEcho) ? s.relicRunEcho : {}).filter(([k, v]) => RELICS[k] && Number.isFinite(+v)).map(([k, v]) => [k, Math.floor(+v)]));
  // (it. 608) niveaux des reliques : entiers de 1 à 5, ids connus seulement
  s.relicLv = Object.fromEntries(Object.entries(isObj(s.relicLv) ? s.relicLv : {}).filter(([k, v]) => RELICS[k] && Number.isFinite(+v)).map(([k, v]) => [k, Math.min(5, Math.max(1, Math.floor(+v)))]));
  s.settings.autoStars = s.settings.autoStars !== false;
  s.settings.autoWorkshop = s.settings.autoWorkshop !== false; // (it. 3376) Contremaître : actif une fois acheté, sauf refus
  s.settings.autoSpells = s.settings.autoSpells !== false; // Grimoire des sorts : actif une fois acheté, sauf refus // Carte du ciel : active une fois achetée, sauf refus
  // Volumes propres de la musique et de l'ambiance (0 à 200 % du réglage d'origine)
  // Volume général (0 à 100 %) : une valeur illisible affichait « NaN % » dans Réglages.
  { const v = +s.settings.volume; s.settings.volume = s.settings.volume != null && Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0.4; }
  // Taille du panneau (100, 115 ou 130 %) : une valeur aberrante (50) agrandissait le panneau d'autant (zoom CSS).
  { const z = +s.settings.uiScale; if (s.settings.uiScale != null && !(Number.isFinite(z) && z >= 1 && z <= 1.3)) delete s.settings.uiScale; }
  for (const k of ["musicVol", "ambVol", "fxVol"]) { const v = +s.settings[k]; s.settings[k] = Number.isFinite(v) ? Math.max(0, Math.min(2, v)) : 1; } // ambiance sonore des zones : active sauf refus explicite
  // (it. 1583) morceau gardé (Réglages > Son, 📌) : -1 = selon la zone, sinon 0 à 3
  // (it. 2361) 5 morceaux depuis l'it. 2341 (render/music.js TRACKS : « La Dernière Étoile » = 4) : avant, l'épingler ne survivait pas au redémarrage
  { const v = +s.settings.musicPin; s.settings.musicPin = Number.isInteger(v) && v >= 0 && v <= 4 ? v : -1; }
  // Informations de la bande : aux bords, au milieu, ou automatique (au milieu à partir de 2400 px)
  if (!["auto", "center", "edges"].includes(s.settings.hudPos)) s.settings.hudPos = "auto";
  // (it. 1531) barres de vie en haut de la bande : activées par défaut (anciennes sauvegardes comprises)
  if (typeof s.settings.hudBars !== "boolean") s.settings.hudBars = true;
  s.settings.cinematics = s.settings.cinematics !== false;
  if (!isObj(o.settings) || o.settings.soundOn2 !== true) { s.settings.sound = true; s.settings.soundOn2 = true; }
  // Carnet apparu après coup, partie déjà entamée : une première entrée situe le point de départ.
  if (!Array.isArray(o.journey) && (s.best > 1 || s.lvl > 1)) s.journey.push({ t: Date.now(), k: "start", v: s.best, l: s.lvl });
  // (it. 3498) durée de la course : inconnue pour une course commencée avant (null, jamais comptée : sinon un temps partiel serait
  // comparé à la course suivante) ; course précédente à rattraper (zone et temps) : écartée si illisible
  if (!(typeof o.runTime === "number" && Number.isFinite(o.runTime) && o.runTime >= 0)) { s.runTime = null; delete s.bestTime; }
  if (s.bestTime != null && !(Number.isFinite(+s.bestTime) && +s.bestTime >= 0)) delete s.bestTime;
  if (s.prestige.lastRun != null && !(isObj(s.prestige.lastRun) && Number.isFinite(+s.prestige.lastRun.best) && Number.isFinite(+s.prestige.lastRun.time))) delete s.prestige.lastRun;
  s.caughtUp = s.caughtUp === true;
  const ref = freshState(); // def a été fusionné dans s : référence intacte à part
  for (const k of ["stats", "prestige", "guild", "pets", "skills", "daily"]) {
    for (const f in ref[k]) if (typeof ref[k][f] === "number" && !Number.isFinite(s[k][f])) s[k][f] = ref[k][f];
  }
  return s;
}
