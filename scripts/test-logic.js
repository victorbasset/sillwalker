// Tests rapides de la logique de jeu (sans Electron) :
//   npm test
import { logHTML as logHTML1715 } from "../src/renderer/ui/log.js";
import { dayModNotes as dayModNotes1703 } from "../src/renderer/ui/daymodnotes.js";
import { DAY_MODS as DAY_MODS_1703 } from "../src/renderer/game/daymods.js";
import assertStrict from "node:assert/strict";
// (it. 952) t() rend insécable l'espace après un nombre (« 8 h », « 20,53 M or ») : les tests comparent le texte
// avec des espaces ordinaires (les tests des espaces insécables eux-mêmes utilisent assertStrict)
const nsp = (x) => (typeof x === "string" ? x.replace(/\u00a0/g, " ") : x);
const assert = Object.assign((v, m) => assertStrict(v, m), assertStrict, {
  equal: (a, b, m) => assertStrict.equal(nsp(a), nsp(b), m),
  notEqual: (a, b, m) => assertStrict.notEqual(nsp(a), nsp(b), m),
  match: (a, re, m) => assertStrict.match(nsp(a), re, m),
  doesNotMatch: (a, re, m) => assertStrict.doesNotMatch(nsp(a), re, m),
});
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import * as M_news_js from "../src/renderer/game/news.js";
import * as M_spells_js from "../src/renderer/game/spells.js";
import { SPELL_INDEX as SPELL_INDEX_T, spellCd, pierceTargets } from "../src/renderer/game/spells.js";
import { hasRelic as hasRelic_T } from "../src/renderer/game/relics.js";
import * as M_relics_js from "../src/renderer/game/relics.js";
import { MAJOR_ART as MAJOR_ART_1847 } from "../src/renderer/render/art-monsters2.js";
import { EVENTS as EVENTS_T, EVENT_COMBO, EVENT_PITY } from "../src/renderer/game/events.js";
import * as M_hints_js from "../src/renderer/ui/hints.js";
import * as M_story_js from "../src/renderer/game/story.js";
import * as M_bosses_1849 from "../src/renderer/game/bosses.js";
import { MON_SKILLS as MON_SKILLS_1854, monSkillOf as monSkillOf1854 } from "../src/renderer/game/monskills.js";
import { skillBalance as skillBalance1854 } from "../src/renderer/game/game.js";
import { natureOf as natureOf1850, lifeSeed as lifeSeed1850, lifeOffset as lifeOffset1850 } from "../src/renderer/render/monlife.js";
import * as M_events_js from "../src/renderer/game/events.js";
import * as M_equipvis_js from "../src/renderer/render/equipvis.js";
import * as M_skillicons_js from "../src/renderer/render/skillicons.js";
import * as M_art_js from "../src/renderer/render/art.js";
import * as M_pets_js from "../src/renderer/game/pets.js";
import * as M_util_js from "../src/renderer/game/util.js";
import * as M_daymods_js from "../src/renderer/game/daymods.js";
import * as M_codex_js from "../src/renderer/game/codex.js";
import * as M_bosses_js from "../src/renderer/game/bosses.js";
import * as M_achievements_js from "../src/renderer/game/achievements.js";
import * as M_rules_js from "../src/renderer/game/rules.js";
import * as M_classes_js from "../src/renderer/game/classes.js";
import * as M_talents_js from "../src/renderer/game/talents.js";
import * as M_shop_js from "../src/renderer/game/shop.js";
import * as M_quests_js from "../src/renderer/game/quests.js";
import * as M_quests_js_3599 from "../src/renderer/game/quests.js";
import * as M_data_js_3534 from "../src/renderer/game/data.js";
import * as M_powers_3538 from "../src/renderer/game/powers.js";
import * as M_codex_3543 from "../src/renderer/game/codex.js";
import { makeQuest, isQuestTarget } from "../src/renderer/game/quests.js";
import * as M_skilltree_js from "../src/renderer/game/skilltree.js";
import { nextHint, markHint } from "../src/renderer/ui/hints.js";
import { fmt as fmtN, fmtShort as fmtS, fmtFull as fmtFullF, durText, unit as unitF, countdown, eventHudText } from "../src/renderer/game/format.js";
import { EXPEDITION_FIND, PET_MAX_LVL } from "../src/renderer/game/pets.js";
import { Game, journeyZoneStep, OVERKILL, PREY_QUEST_BOOST, JOURNEY_KILLS } from "../src/renderer/game/game.js";
import { journeyText } from "../src/renderer/ui/tabs/stats.js";
import { PACK_ARTS as PACK_ARTS1904 } from "../src/renderer/game/game.js";
import { bossHpFactor as bossHpFactor2058 } from "../src/renderer/game/story.js";
import { climateGesture as climateGesture2023, gestureOf as gestureOf2024, gestureMotion as gestureMotion2025 } from "../src/renderer/render/monlife.js";
import { MONSTERS as MONSTERS1904, ZONES as ZONES1904 } from "../src/renderer/game/data.js";
import { freshState as freshLocked, migrate, SAVE_VERSION } from "../src/renderer/game/state.js";
import { UNLOCKS, hasUnlock, nextUnlock } from "../src/renderer/game/unlocks.js";
// Les tests des mécaniques partent avec tous les déblocages (ceux-ci ont leur propre test).
const freshState = (...a) => Object.assign(freshLocked(...a), { unlocks: Object.fromEntries(UNLOCKS.filter((u) => !["armsValet", "skyChart", "spellBook", "starSmith", "herbalist", "trader", "foreman"].includes(u.id)).map((u) => [u.id, true])),
  tabsOpen: Object.fromEntries(Object.keys(TAB_GATES).map((id) => [id, true])) }); // tout débloqué, onglets compris
import { reachedAchievements, ACHIEVEMENTS as ACH_T, ACH_PROGRESS } from "../src/renderer/game/achievements.js";
import { setRandom, seeded } from "../src/renderer/game/util.js";
import { systemLang, plAgree, koJosa } from "../src/renderer/i18n/index.js";
import { INTRO, introDue, markIntro, CHRONICLES, chroniclesUnlocked, takeNewChronicles, FINAL_ZONE, FINAL_BOSS, storyWon } from "../src/renderer/game/story.js";
import { approachTime, heroStats, powerSources, heroDps, power, earlyPace, zoneMight, MONSTER_LATE_GROWTH, zoneName, loopMark, nearestZoneWith, zoneDef } from "../src/renderer/game/rules.js";
import { affixesSeenEffects as affixesSeenEffectsT } from "../src/renderer/game/data.js";
import { TREES, cannotLearn, talentPointsFree, TIER_REQ, masteryMilestones, talentEffects } from "../src/renderer/game/talents.js";
import { CLASS_KEYS, CLASS_KEYS_BY_UNLOCK, CLASS_UNLOCK_ZONE } from "../src/renderer/game/classes.js";
import { KEYS as I18N_KEYS } from "../src/renderer/i18n/keys.js";
import { TAB_GATES, tabOpen, openTabs } from "../src/renderer/game/tabs.js";
import { lockLink, LOCK_LOOKAHEAD } from "../src/renderer/ui/locks.js";
import { ZONES, MONSTERS, KILLS_PER_ZONE, LEGENDARY, ELITE_AFFIXES, relentlessMul, MAX_PLUS as MAX_PLUS_T, CHAMPION as CHAMPION_T } from "../src/renderer/game/data.js";
import { CHEST as CHEST_T, GOLDEN_CHEST, goldenChestIn, SHIMMER } from "../src/renderer/game/events.js";
import { mapPos, MapTab } from "../src/renderer/ui/tabs/map.js";
import { POUPOUCE as POUPOUCE_1730, MONSTERS as MONSTERS_1730 } from "../src/renderer/game/data.js";
import { NPCS as NPCS_1739, npcLine as npcLine1739 } from "../src/renderer/game/npcs.js";
import { eggsAllowed, fixQuestEgg, statsFull } from "../src/renderer/game/tabs.js";
import { weaponOf, materialOf, WEAPON_OF } from "../src/renderer/render/sound.js";
import { trackIndex, musicZone, TRACKS } from "../src/renderer/render/music.js";
import { MONSTER_ART } from "../src/renderer/render/art.js";
import { SETS as SETS_T, setEffects } from "../src/renderer/game/sets.js";
import { DICTS as DICTS_T } from "../src/renderer/i18n/dicts.js";
import { repairItemNames } from "../src/renderer/i18n/data.js";
import { setLang, getLang, txn, t as tT, fsp } from "../src/renderer/i18n/index.js";
import { SKILL_TREE as SKILL_TREE_T, canTakeSkill as canTakeSkillT, skillPointsFree as skillPointsFreeT, skillSpendable as skillSpendableT } from "../src/renderer/game/skilltree.js";

setRandom(seeded(42));
let pass = 0;
// (it. 955) chaque test a sa propre graine, tirée de son nom : ajouter ou retirer un test ne décale plus les tirages
// des suivants (deux tests sans rapport ont échoué ainsi aux it. 943 et 954)
const seedOf = (name) => { let h = 2166136261; for (const c of name) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const test = (name, fn) => { setRandom(seeded(seedOf(name))); fn(); pass++; console.log("ok -", name); };

/** Joue `minutes` minutes comme un joueur attentif (équipe, vend, dépense ses talents). */
function play(g, minutes) {
  for (let m = 0; m < minutes; m++) {
    g.advance(60);
    g.autoEquip(); g.sellCommons();
    for (const b of TREES[g.S.cls]) for (const t of b.talents) g.learnTalent(t.id, 99);
  }
}

test("état neuf cohérent", () => {
  const s = freshState();
  assert.equal(s.v, SAVE_VERSION);
  assert.equal(s.cls, "warrior");
});

test("migration : héros libérés abîmés ou inconnus retirés (it. 278)", () => {
  const o = freshState(); o.classesUnlocked = [null, "nope", 5, "mage", "mage"]; o.partner = "nope"; o.nextPartner = 42;
  const s = migrate(JSON.parse(JSON.stringify(o)));
  assert.deepEqual(s.classesUnlocked, ["warrior", "mage"]);
  assert.equal(s.partner, null); assert.equal(s.nextPartner, null);
});

test("réglage Économie d'énergie : désactivé par défaut, gardé à la migration (étude des concurrents)", () => {
  assert.equal(freshState().settings.eco, false);
  const o = freshState(); o.settings.eco = true;
  assert.equal(migrate(JSON.parse(JSON.stringify(o))).settings.eco, true);
  const old = freshState(); delete old.settings.eco;
  assert.equal(migrate(JSON.parse(JSON.stringify(old))).settings.eco, false, "ancienne sauvegarde : valeur par défaut");
  assert.equal(freshState().settings.cinematics, true, "cinématiques actives par défaut");
  const bad = freshState(); bad.settings.eco = "oui"; bad.settings.cinematics = null;
  const m = migrate(JSON.parse(JSON.stringify(bad)));
  assert.equal(m.settings.eco, false, "valeur abîmée : économie désactivée (défaut)");
  assert.equal(m.settings.cinematics, true, "valeur abîmée : cinématiques actives (défaut)");
});

test("réglages abîmés : volume et taille du panneau reprennent une valeur sûre (it. 873)", () => {
  const cases = [["x", 0.4], [null, 0.4], [7, 1], [-2, 0], [0.25, 0.25], ["0.6", 0.6]];
  for (const [v, want] of cases) {
    const o = freshState(); o.settings.volume = v;
    assert.equal(migrate(JSON.parse(JSON.stringify(o))).settings.volume, want, "volume " + JSON.stringify(v));
  }
  for (const [z, want] of [[50, undefined], ["x", undefined], [0.1, undefined], [1.15, 1.15], [1.3, 1.3], [undefined, undefined]]) {
    const o = freshState(); if (z !== undefined) o.settings.uiScale = z;
    assert.equal(migrate(JSON.parse(JSON.stringify(o))).settings.uiScale, want, "taille " + JSON.stringify(z));
  }
});

test("migration v1 (prototype) -> v4", () => {
  const v1 = { v: 1, lvl: 7, xp: 3, gold: 99, zone: 4, best: 5, kills: 2, equip: { weapon: { id: 1, slot: "weapon", r: 4, il: 3, plus: 0, st: { atk: 9 }, name: "x" } }, bag: [], stats: { kills: 10, deaths: 1, bosses: 3 }, log: [], last: 1 };
  const s = migrate(v1);
  assert.equal(s.v, SAVE_VERSION);
  assert.equal(s.stats.legendaries, 1);
  assert.equal(s.cls, "warrior");
  assert.equal(s.bagSize, 24);
  assert.equal(s.equip.helm, null);
  assert.equal(migrate(null), null);
  assert.equal(migrate({ v: 99 }), null);
});

test("contenu : chaque monstre a un sprite, chaque zone des monstres connus", () => {
  for (const k in MONSTERS) assert.ok(MONSTER_ART[MONSTERS[k].art || k], "sprite manquant : " + k);
  for (const k in MONSTERS) for (const c in MONSTERS[k].recolor || {}) assert.ok(c in MONSTER_ART[MONSTERS[k].art || k].pal, `${k} : couleur ${c} inconnue`);
  assert.ok(Object.keys(MONSTERS).length >= 35, "bestiaire riche : " + Object.keys(MONSTERS).length);
  for (const z of ZONES) for (const m of [...z.monsters, z.boss]) assert.ok(MONSTERS[m], z.name + " : " + m);
});

for (const cls of CLASS_KEYS) {
  test(`classe ${cls} : une heure de jeu fait progresser`, () => {
    const g = new Game(freshState());
    g.setClass(cls);
    let kills = 0;
    g.on("kill", () => kills++);
    play(g, 60);
    console.log(`   ${cls.padEnd(7)} 1 h : niveau ${g.S.lvl}, zone ${g.S.best}, ${kills} victoires, ${g.S.stats.elites} élites, ${g.S.stats.deaths} K.O., ${Math.round(g.S.gold)} or`);
    assert.ok(kills > 250, "trop peu de victoires : " + kills);
    assert.ok(g.S.lvl >= 10);
    assert.ok(reachedAchievements(g.S).includes("FIRST_BOSS"));
  });
}

test("talents : points, paliers, réinitialisation, talents par classe", () => {
  const g = new Game(freshState());
  g.S.lvl = 30; g.invalidateStats();
  assert.equal(talentPointsFree(g.S), 29);
  const [b0] = TREES.warrior;
  assert.ok(cannotLearn(g.S, b0.talents[1].id), "palier 1 verrouillé au départ");
  assert.equal(g.learnTalent(b0.talents[0].id, 99), 10);
  assert.equal(g.learnTalent(b0.talents[1].id, 99), 5);
  assert.equal(g.learnTalent(b0.talents[3].id), 0, "l'ultime demande " + TIER_REQ[3] + " points");
  const atk = g.stats().atk;
  assert.equal(g.learnTalent(b0.talents[2].id, 99), 5);
  assert.equal(g.learnTalent(b0.talents[3].id), 1);
  assert.ok(g.stats().atk > atk);
  g.setClass("mage");
  assert.equal(talentPointsFree(g.S), 29, "le mage a ses propres points");
  g.setClass("warrior");
  assert.equal(talentPointsFree(g.S), 8, "le guerrier retrouve ses talents");
  g.S.gold = 1e9;
  assert.ok(g.resetTalents());
  assert.equal(talentPointsFree(g.S), 29);
  assert.ok(reachedAchievements({ ...g.S, talents: { warrior: { w_fury: 1 } } }).includes("TALENT_ULTIMATE"));
  g.setClass("ranger");
  assert.ok(reachedAchievements(g.S).includes("ALL_CLASSES"));
});

test("boutique : potions, élixirs, coffres, marchand, sac", () => {
  const g = new Game(freshState());
  g.S.gold = 1e7; g.S.best = 5;
  const p0 = g.S.potions;
  assert.ok(g.buyConsumable("potion"));
  assert.equal(g.S.potions, p0 + 1);
  const atk = g.stats().atk;
  assert.ok(g.buyConsumable("elixir"));
  assert.ok(Math.abs(g.stats().atk / atk - 1.25) < 1e-9);
  g.S.buffs.elixir = 1;
  g.advance(2);
  assert.equal(g.S.buffs.elixir, 0, "l'élixir expire");
  const it = g.buyChest("chest_iron");
  assert.ok(it && it.r >= 2 && it.il >= 5);
  const shop = g.shopStock(0);
  assert.equal(shop.items.length, 4);
  assert.ok(g.buyShopItem(shop.items[0].id));
  assert.equal(g.S.shop.items.length, 3);
  assert.equal(g.shopStock(Date.now() + 16 * 60 * 1000).items.length, 4, "renouvelé après 15 min");
  assert.ok(g.buyUpgrade("bag"));
  assert.equal(g.S.bagSize, 30);
  assert.ok(reachedAchievements(g.S).includes("FIRST_PURCHASE"));
});

test("combat : potions automatiques, riposte, brûlure, flèche d'ouverture", () => {
  const g = new Game(freshState());
  let potions = 0, ripostes = 0;
  g.on("potion", () => potions++);
  g.on("riposte", () => ripostes++);
  g.S.zone = g.S.best = 8; // trop dur pour un héros niveau 1
  g.advance(120);
  assert.ok(potions > 0, "potion bue");
  assert.ok(ripostes > 0, "le guerrier riposte");
  const m = new Game(freshState());
  m.setClass("mage");
  let burnt = false;
  m.on("heroAttack", ({ mon }) => { if (mon.burnT > 0) burnt = true; });
  m.advance(30);
  assert.ok(burnt, "le mage enflamme");
  const r = new Game(freshState());
  r.setClass("ranger");
  let opening = 0;
  r.on("heroAttack", ({ first }) => { if (first) opening++; });
  r.advance(30);
  assert.ok(opening > 0, "tir d'ouverture");
});

test("héros bloqué : la piste « reliques » devant un lieutenant ou le Briseur (it. 2062)", () => {
  const g = new Game(freshState());
  g.S.relics = { drone: 1, heart: 1 }; g.S.relicLv = { drone: 5, heart: 3 };
  g.S.zone = 150; assert.ok(g.stuckTips().includes("relics"), "Chevalier, Cœur 3/5 : renforcer les reliques");
  g.S.zone = 149; assert.ok(!g.stuckTips().includes("relics"), "zone ordinaire : pas de piste");
  g.S.zone = 150; g.S.relicLv.heart = 5; assert.ok(!g.stuckTips().includes("relics"), "reliques au maximum : rien à renforcer");
});

test("traductions (it. 2067) : en anglais, chinois, japonais et coréen, le pourcentage se colle au nombre (« 10% »)", () => {
  // unit("%") (format.js) n'espace qu'en fr, es, pt, de, pl, ru ; l'it. 2066 a trouvé « 10 % of quests » dans la note des Quêtes
  for (const l of ["en", "zh", "ja", "ko"]) {
    const src = fs.readFileSync(new URL(`../src/renderer/i18n/lang/${l}.js`, import.meta.url), "utf8");
    const bad = src.match(/(\{[0-9a-z]+\}|[0-9]) %/g) || [];
    assert.equal(bad.length, 0, `${l} : ${bad.slice(0, 3).join(" ; ")}`);
  }
});

test("traductions (it. 2758) : le portugais reste brésilien (variante choisie à l'it. 1533)", () => {
  // it. 2756-2757 : « espera-te », « clica », « por vezes », « o teu herói » et 73 guillemets « » s'étaient glissés dans pt.js
  const src = fs.readFileSync(new URL("../src/renderer/i18n/lang/pt.js", import.meta.url), "utf8");
  const bad = src.match(/[«»]|\b(tua|teu|tuas|teus|clica|ecrã|utilizador|ficheiro|telemóvel|contigo)\b|por vezes|\w-te\b/g) || [];
  assert.equal(bad.length, 0, bad.slice(0, 5).join(" ; "));
});

test("menu de l'icône (it. 2829) : chaque texte de src/main/i18n.js existe dans les 10 langues", () => {
  // hors des contrôles i18n du panneau : un texte ajouté sans une langue retombait en silence sur l'anglais
  const m = createRequire(import.meta.url)("../src/main/i18n.js"), keep = m.getLang();
  const src = fs.readFileSync(new URL("../src/main/i18n.js", import.meta.url), "utf8");
  const keys = [...src.matchAll(/^\s+(\w+):\s*\{\s*fr:/gm)].map((x) => x[1]);
  assert.ok(keys.length >= 20, "clés lues : " + keys.length);
  const miss = [];
  try {
    for (const l of ["fr", "en", "zh", "ru", "es", "pt", "de", "ja", "pl", "ko"]) {
      m.setLang(l); if (m.getLang() !== l) { miss.push("langue " + l); continue; }
      for (const k of keys) { m.setLang(l); const v = m.L(k); m.setLang("en"); if (l !== "en" && v === m.L(k) && !/^(Position|principal|Mini|Zone|Lv\.)/.test(v)) miss.push(l + ":" + k); }
    }
  } finally { m.setLang(keep); }
  assert.equal(miss.length, 0, miss.slice(0, 6).join(", "));
});

test("quêtes (it. 2868) : à l'ouverture de l'onglet Quêtes, une chasse d'un monstre laissé derrière est retirée", () => {
  const g = new Game(freshState());
  const S = g.S;
  S.zone = S.best = 8;
  const here = g.zoneDef().monsters;
  const gone = Object.keys(MONSTERS).find((t) => !here.includes(t) && !MONSTERS[t].boss);
  g.ensureQuests();
  S.quests.slots[0] = { uid: 900, kind: "hunt", type: gone, goal: 25, progress: 3, stars: 1, reward: { gold: 10 } };
  S.quests.slots[1] = { uid: 901, kind: "hunt", type: here[0], goal: 25, progress: 3, stars: 1, reward: { gold: 10 } };
  S.quests.slots[2] = { uid: 902, kind: "hunt", type: gone, goal: 5, progress: 5, stars: 1, reward: { gold: 10 } };
  g.freshenQuests();
  assert.ok(S.quests.slots[0].uid !== 900, "chasse d'un monstre absent : retirée");
  assert.ok(!(S.quests.slots[0].kind === "hunt" && S.quests.slots[0].type === gone), "pas la même chasse");
  assert.equal(S.quests.slots[1].uid, 901, "chasse d'un monstre présent : gardée");
  assert.equal(S.quests.slots[2].uid, 902, "chasse accomplie : gardée (à réclamer)");
});

test("quêtes (it. 2873) : pas de chasse avant la Carte du voyageur", () => {
  const S = freshState();
  S.zone = S.best = 8;
  S.unlocks.travelMap = false;
  for (let i = 0; i < 300; i++) assert.notEqual(makeQuest(S, i).kind, "hunt", "chasse tirée sans la Carte");
  S.unlocks.travelMap = true;
  let hunts = 0;
  for (let i = 0; i < 300; i++) if (makeQuest(S, i).kind === "hunt") hunts++;
  assert.ok(hunts > 0, "chasses tirées avec la Carte");
});

test("champions (it. 2874) : plus coriaces qu'une élite, moins qu'un boss de leur zone", () => {
  const z = 20, el = M_rules_js.monsterBase(z, false, null, true, false), ch = M_rules_js.monsterBase(z, false, null, true, true), boss = M_rules_js.monsterBase(z, true);
  assert.ok(ch.hp > el.hp, "plus de PV qu'une élite");
  assert.ok(ch.hp < boss.hp && ch.atk <= boss.atk * 1.01, "pas plus fort que le boss de la zone");
});

test("familiers au maximum (it. 4128) : +1 % d'expérience chacun pour toujours, valeurs abîmées ignorées", () => {
  const S = freshState(); S.pets.owned = {}; S.pets.active = null;
  const base = heroStats(S, S.equip).xp;
  S.pets.owned = { cat: { lvl: 10, xp: 0 }, fox: { lvl: 10, xp: 0 }, owl: { lvl: 9, xp: 0 }, raven: { lvl: "abîmé" }, moth: null };
  assert.deepEqual(M_pets_js.petsMaxedEffects(S), { xp: 2 });
  assert.equal(heroStats(S, S.equip).xp - base, 2, "compté dans les statistiques du héros");
});
test("absence (it. 4114) : un familier arrivé au niveau maximum pendant l'absence est cité dans le résumé, pas ceux qui l'étaient déjà", () => {
  const g = new Game(freshState()); g.S.zone = g.S.best = 20; g.S.lvl = 60; g.invalidateStats();
  g.S.pets.owned = { cat: { lvl: PET_MAX_LVL - 1, xp: 0 }, fox: { lvl: PET_MAX_LVL, xp: 0 } }; g.S.pets.active = "cat";
  g.petGainXp = function (n) { this.petAddXp(this.S.pets.active, 1e12); };
  let banners = 0; g.on("petMax", () => banners++);
  const sum = g.applyOffline(3600);
  assert.equal(banners, 0, "(it. 4116) pas de bannière au retour : le résumé suffit");
  assert.equal(g.S.pets.owned.cat.lvl, PET_MAX_LVL);
  assert.equal(sum.petMaxed.length, 1, "le chaton seul (le renardeau l'était déjà)");
  const g2 = new Game(freshState()); g2.S.zone = g2.S.best = 20; g2.S.lvl = 60; g2.invalidateStats();
  g2.S.pets.owned = { cat: { lvl: 1, xp: 0 } }; g2.S.pets.active = "cat";
  assert.deepEqual(g2.applyOffline(600).petMaxed, [], "aucun : liste vide");
});
test("absence (it. 2886) : les élites vaincues hors ligne rapportent leur or et leur expérience d'élite", () => {
  const run = (n) => {
    const g = new Game(freshState());
    g.S.zone = g.S.best = 20; g.S.lvl = 60; g.invalidateStats();
    g.offlineElites = () => n;
    const g0 = g.S.gold, l0 = g.S.lvl;
    g.applyOffline(3600);
    return { gold: g.S.gold - g0, lvl: g.S.lvl };
  };
  const without = run(0), withE = run(200);
  assert.ok(withE.gold > without.gold * 1.2, `or avec élites ${withE.gold} contre ${without.gold}`);
});

test("absence (it. 2905) : chaque champion vaincu hors ligne laisse son objet épique", () => {
  const g = new Game(freshState());
  g.S.zone = g.S.best = 20; g.S.lvl = 60; g.invalidateStats();
  g.S.bag = []; g.S.bagSize = 400; g.S.autoSell = {};
  const old = CHAMPION_T.chance;
  CHAMPION_T.chance = 1; // un champion par victoire, le temps de l'absence
  let sum;
  try { sum = g.applyOffline(600); } finally { CHAMPION_T.chance = old; }
  const champs = g.S.stats.champions || 0, epics = g.S.bag.filter((it) => it.r >= CHAMPION_T.minRarity).length;
  assert.equal(sum.champEpics, champs, "(it. 2943) le résumé compte un épique rangé par champion");
  assert.ok(champs > 5, `champions ${champs}`);
  assert.ok(epics >= champs, `objets épiques ${epics} pour ${champs} champions`);
});

test("à faire (it. 2936) : le déblocage à acheter suit les quêtes, avant les points à dépenser", () => {
  const g = new Game(freshState());
  const S = g.S;
  S.zone = S.best = 60; S.lvl = 120; S.gold = 1e15;
  delete S.unlocks.travelMap; // un déblocage à acheter
  g.ensureQuests();
  const q = S.quests.slots[0]; q.progress = q.goal; // une quête à réclamer
  S.skills.points = 50; S.talentPoints = 30; g.invalidateStats();
  const ids = g.todoNow().map((t) => t.id);
  assert.ok(ids.includes("unlock") && ids.includes("quests"), ids.join(" "));
  assert.equal(ids.indexOf("unlock"), ids.indexOf("quests") + 1, ids.join(" "));
  for (const k of ["talents", "skills", "masteryPick"]) if (ids.includes(k)) assert.ok(ids.indexOf(k) > ids.indexOf("unlock"), k + " avant le déblocage : " + ids.join(" "));
});

test("absence (it. 2943) : sac presque plein, les épiques des champions passent avant le butin ordinaire", () => {
  const g = new Game(freshState());
  g.S.zone = g.S.best = 20; g.S.lvl = 60; g.invalidateStats();
  g.S.bag = []; g.S.bagSize = 3; g.S.autoSell = {};
  const old = CHAMPION_T.chance;
  CHAMPION_T.chance = 0.02; // quelques champions en 2 h
  let sum;
  try { sum = g.applyOffline(7200); } finally { CHAMPION_T.chance = old; }
  const champs = sum.champions || 0;
  assert.ok(champs >= 1, "au moins un champion");
  assert.equal(sum.champEpics, Math.min(champs, 3), `épiques rangés ${sum.champEpics} pour ${champs} champions, sac de 3`);
});

test("absence (it. 2944) : sac presque plein, l'objet d'un coffre au trésor passe avant le butin ordinaire", () => {
  const g = new Game(freshState());
  g.S.zone = g.S.best = 20; g.S.lvl = 60; g.invalidateStats();
  g.S.bag = []; g.S.bagSize = 2; g.S.autoSell = {};
  const old = CHEST_T.normal, oc = CHAMPION_T.chance;
  CHEST_T.normal = 0.05; CHAMPION_T.chance = 0; // des coffres, pas de champion
  try { g.applyOffline(7200); } finally { CHEST_T.normal = old; CHAMPION_T.chance = oc; }
  assert.ok((g.S.stats.chests || 0) >= 1, "au moins un coffre");
  const rare = g.S.bag.filter((it) => it.r >= 2).length;
  assert.equal(rare, Math.min(g.S.stats.chests, 2), `objets rares rangés ${rare} pour ${g.S.stats.chests} coffres, sac de 2`);
});

test("absence (it. 2945) : sac presque plein, le butin ordinaire le plus rare est rangé d'abord", () => {
  // plusieurs tirages : avec l'ancien ordre, les graines 2 et 4 gardaient un objet commun et laissaient un épique au sol
  for (const sd of [1, 2, 3, 4, 5]) {
    setRandom(seeded(sd));
    const g = new Game(freshState());
    // zone facile : beaucoup de butin
    g.S.zone = g.S.best = 10; g.S.lvl = 80; g.invalidateStats();
    g.S.bag = []; g.S.bagSize = 4; g.S.autoSell = {};
    const oc = CHAMPION_T.chance, ochest = CHEST_T.normal;
    CHAMPION_T.chance = 0; CHEST_T.normal = 0; // seulement le butin ordinaire
    let sum;
    try { sum = g.applyOffline(8 * 3600); } finally { CHAMPION_T.chance = oc; CHEST_T.normal = ochest; }
    const kept = g.S.bag.map((it) => it.r);
    assert.equal(kept.length, 4, "sac rempli");
    assert.ok(sum.bestLostR <= Math.min(...kept), `graine ${sd} : perdu de rareté ${sum.bestLostR}, gardés ${kept.join(",")}`);
  }
});

test("traductions (it. 2858) : en espagnol, portugais, allemand, polonais et russe, le pourcentage est espacé (« 10 % »)", () => {
  // convention du projet (format.js SPACED) ; pt, pl et ru collaient « 15% » dans 659 textes, à côté de « +30 % » du formateur
  for (const l of ["es", "pt", "de", "pl", "ru"]) {
    const src = fs.readFileSync(new URL(`../src/renderer/i18n/lang/${l}.js`, import.meta.url), "utf8");
    // « 100{0}% » : {0} porte lui-même l'espace insécable (NB) ; seul un chiffre ou une variable seule collés au % sont fautifs
    const bad = src.match(/[0-9]%|(?<![0-9])\{\d+\}%/g) || [];
    assert.equal(bad.length, 0, `${l} : ${bad.length} « % » collés`);
    assert.equal((src.match(/[0-9]\{\d+\} %/g) || []).length, 0, `${l} : espace en double après une variable d'espace`);
  }
});

test("traductions (it. 2562-2563) : en japonais, pas de compteur « つ » après un nombre variable ou à deux chiffres", () => {
  // « つ » ne compte que les petits nombres (jusqu'à 9) : « マスタリーの段階 18 つ » se lisait mal ; 件 ou 個 au-delà
  const src = fs.readFileSync(new URL("../src/renderer/i18n/lang/ja.js", import.meta.url), "utf8");
  const bad = src.match(/(\{[0-9a-z]+\}|[0-9]{2,}) ?つ/g) || [];
  assert.equal(bad.length, 0, bad.slice(0, 3).join(" ; "));
});

test("talents : annuler le dernier clic (it. 2115), refusé s'il casserait un palier", () => {
  const g = new Game(freshState()); g.S.lvl = 80; g.S.talents[g.S.cls] = {}; g.invalidateStats();
  const tree = TREES[g.S.cls][0].talents, t0 = tree.find((t) => t.tier === 0), t1 = tree.find((t) => t.tier === 1);
  const n = g.learnTalent(t0.id, 99);
  assert.ok(n > 0 && g.canUndoTalent(), "dernier clic annulable");
  assert.ok(g.undoTalent() && !(g.S.talents[g.S.cls][t0.id] || 0), "rangs rendus");
  assert.equal(g.undoTalent(), false, "une seule fois");
  g.learnTalent(t0.id, 99); const a = g.S.talents[g.S.cls][t0.id];
  if (a >= TIER_REQ[1]) { g.lastLearn = { cls: g.S.cls, id: t0.id, n: a }; g.S.talents[g.S.cls][t1.id] = 1; assert.equal(g.undoTalent(), false, "le palier 2 perdrait son accès : refusé"); assert.equal(g.S.talents[g.S.cls][t0.id], a, "rien n'a changé"); }
  g.autoSpendTalents(); assert.equal(g.canUndoTalent(), false, "la dépense automatique n'est pas annulable");
});

test("boutique, sac plein : une amélioration s'achète et s'équipe, le sac reste plein (it. 2153)", () => {
  const g = new Game(freshState()); const S = g.S; S.gold = 1e30;
  let up = g.newItem(4, S.best + 30); for (let k = 0; k < 200 && !g.isUpgrade(up); k++) up = g.newItem(4, S.best + 30);
  assert.ok(g.isUpgrade(up), "une vraie amélioration");
  while (!g.bagFull()) S.bag.push(g.newItem(0, 1));
  const n = S.bag.length; up.price = 10; S.shop = { items: [up], next: Date.now() + 600000 };
  assert.ok(g.buyFromShop(up.id), "achetée malgré le sac plein");
  assert.equal(S.equip[up.slot] && S.equip[up.slot].id, up.id, "équipée");
  assert.equal(S.bag.length, n, "sac toujours plein, pas débordé");
  // emplacement occupé par une pièce ordinaire : elle est vendue, le sac ne déborde pas ; pièce précieuse : achat refusé
  let up2 = g.newItem(4, S.best + 60); for (let k = 0; k < 400 && !g.canBuyWhenFull(up2); k++) up2 = g.newItem(4, S.best + 60);
  const oldOne = S.equip[up2.slot]; if (oldOne) { oldOne.r = 1; oldOne.set = null; oldOne.plus = 0; }
  up2.price = 10; S.shop = { items: [up2], next: Date.now() + 600000 };
  if (g.canBuyWhenFull(up2)) { assert.ok(g.buyFromShop(up2.id), "achetée"); assert.equal(S.bag.length, n, "ancienne pièce vendue, sac plein mais pas débordé"); }
  const worn = S.equip[up2.slot]; worn.r = LEGENDARY;
  let up3 = g.newItem(4, S.best + 90); up3.slot = worn.slot; up3.price = 10; S.shop = { items: [up3], next: Date.now() + 600000 };
  if (g.isUpgrade(up3)) assert.equal(g.buyFromShop(up3.id), false, "ancienne pièce légendaire : jamais vendue sans confirmation, achat refusé");
  let low = g.newItem(0, 1); for (let k = 0; k < 200 && g.isUpgrade(low); k++) low = g.newItem(0, 1);
  low.price = 10; S.shop = { items: [low], next: Date.now() + 600000 };
  assert.equal(g.buyFromShop(low.id), false, "un objet qui n'améliore pas reste bloqué");
  // (it. 2156) « À faire » : la même amélioration est proposée à sac plein et s'achète par le même chemin
  let up4 = g.newItem(4, S.best + 120); for (let k = 0; k < 400 && !g.canBuyWhenFull(up4); k++) up4 = g.newItem(4, S.best + 120);
  if (g.canBuyWhenFull(up4)) { up4.price = 10; S.shop = { items: [up4], next: Date.now() + 600000 }; const m = g.merchantUpgrade();
    assert.equal(m && m.id, up4.id, "proposée dans À faire malgré le sac plein"); assert.ok(g.buyAndEquip(up4.id), "achetée"); assert.equal(S.bag.length, n, "sac plein, pas débordé"); }
});

test("maîtrises : « Garder les bonus actuels » valide les paliers en attente sans les changer (it. 2157)", () => {
  const g = new Game(freshState()); const S = g.S; S.lvl = 2000; g.invalidateStats();
  const ranks = (S.talents[S.cls] ||= {}); ranks.ms_power = 420; S.masteryPicks = {}; S.masteryChosen = {};
  const before = g.pendingMasteryPicks().filter((p) => p.id === "ms_power").length;
  assert.ok(before > 0, "des paliers attendent un choix");
  const eff0 = JSON.stringify(M_talents_js.talentEffects(S));
  assert.equal(g.keepMasteryPicks("ms_power"), before, "tous validés");
  assert.equal(g.pendingMasteryPicks().filter((p) => p.id === "ms_power").length, 0, "plus de rappel");
  assert.equal(JSON.stringify(M_talents_js.talentEffects(S)), eff0, "les bonus n'ont pas changé");
});

test("voie gratuite (it. 2104) : choisissable sans point libre (dépense automatique à chaque niveau)", () => {
  const g = new Game(freshState()); g.S.lvl = 80; g.invalidateStats();
  g.autoSpendTalents();
  assert.equal(talentPointsFree(g.S), 0, "tout dépensé, comme avec la case « À chaque niveau, dépenser tout seul »");
  const v = M_talents_js.VOIES[g.S.cls][0].id;
  assert.equal(cannotLearn(g.S, v), null, "la voie reste choisissable");
  g.learnTalent(v, 1);
  assert.ok(M_talents_js.chosenVoie(g.S), "voie prise");
  assert.equal(talentPointsFree(g.S), 0, "elle ne coûte aucun point");
});

test("rythme indépendant de la largeur d'écran", () => {
  assert.ok(approachTime() > 2 && approachTime() < 5);
});

test("héros bloqué : la piste « forge » quand l'Enclume est là et l'or suffit (it. 1463)", () => {
  const g = new Game(freshState());
  g.S.unlocks.forge = true; g.S.gold = 0;
  assert.ok(!g.stuckTips().includes("forge"), "sans or : pas de forge");
  g.S.gold = 1e12;
  const anyEquip = Object.values(g.S.equip).some((it) => it);
  assert.equal(g.stuckTips().includes("forge"), anyEquip, "assez d'or et une pièce portée : forge");
  delete g.S.unlocks.forge; assert.ok(!g.stuckTips().includes("forge"), "sans Enclume : pas de forge");
});

test("quête des gobelins : jamais proposée ni estimée pour un héros trop lent (it. 1456)", () => {
  const g = new Game(freshState()); g.S.zone = 1;
  assert.ok(M_quests_js.goblinCatchable(g.S), "zone 1 : attrapés");
  assert.ok(M_quests_js.QUEST_TEMPLATES.goblin.ok(g.S));
  g.S.zone = 300; g.invalidateStats();
  assert.ok(!M_quests_js.goblinCatchable(g.S), "zone 300 avec l'équipement de départ : ils s'enfuient");
  assert.ok(!M_quests_js.QUEST_TEMPLATES.goblin.ok(g.S));
  g.R.pace = Array.from({ length: 10 }, (_, i) => [i * 2, 5]);
  assert.equal(g.questEta({ uid: 5, kind: "goblin", goal: 1, progress: 0, reward: {}, stars: 1 }), null);
});

test("gobelins dorés pendant l'absence : attrapés, comptés et quête « Attraper N gobelins » (it. 1452)", () => {
  const g = new Game(freshState()); g.S.zone = 1;
  g.S.quests.slots[0] = { uid: 4242, kind: "goblin", goal: 2, progress: 0, reward: { gold: 1 }, stars: 1 };
  const k0 = g.S.stats.goblins || 0;
  g.applyOffline(8 * 3600);
  const n = (g.S.stats.goblins || 0) - k0;
  assert.ok(n > 0, "gobelins attrapés : " + n);
  const q = g.S.quests.slots.find((x) => x.uid === 4242);
  assert.ok(!q || q.progress >= 2, "quête avancée : " + JSON.stringify(q));
});

test("Poupouce et gobelins pendant l'absence : comptés et transmis au résumé (it. 1643)", () => {
  const g = new Game(freshState()); g.S.zone = 5; g.S.best = Math.max(g.S.best, 5);
  const p0 = +g.S.stats.poupouce || 0, k0 = g.S.stats.goblins || 0;
  const sum = g.applyOffline(8 * 3600);
  assert.equal(sum.goblins, (g.S.stats.goblins || 0) - k0, "gobelins transmis à la fenêtre");
  assert.equal(sum.poupouce, (+g.S.stats.poupouce || 0) - p0, "Poupouce transmis à la fenêtre");
  // assez de victoires pour en croiser (0,1 % chacune depuis l'it. 1730 : au-delà de 3 000, au moins 3 garantis) ; jamais en zone 1 (minZone 2)
  if (sum.kills > 3000) assert.ok(sum.poupouce > 0, "kills " + sum.kills + " : aucun Poupouce");
  const g1 = new Game(freshState()); g1.S.zone = 1;
  assert.equal(g1.applyOffline(8 * 3600).poupouce, 0, "zone 1 : pas de Poupouce");
});

test("hors ligne : objets laissés au sol quand le sac est plein, comptés dans le résumé (it. 1219)", () => {
  const g = new Game(freshState());
  for (const k in g.S.autoSell) g.S.autoSell[k] = false;
  while (g.S.bag.length < g.S.bagSize) g.S.bag.push(g.newItem(0));
  const sum = g.applyOffline(8 * 3600);
  assert.ok(sum.onGround > 0, "sac plein : des objets restent au sol (" + sum.onGround + ")");
  const g2 = new Game(freshState());
  for (const k in g2.S.autoSell) g2.S.autoSell[k] = false;
  g2.S.bagSize = 999;
  assert.equal(g2.applyOffline(8 * 3600).onGround, 0);
});

test("hors ligne : un débutant absent 10 min rapporte parfois un objet (arrondi au hasard, it. 2731)", () => {
  // avant : arrondi par défaut de ≈ 0,4 objet attendu → jamais rien à ranger au premier retour
  let got = 0;
  for (let k = 0; k < 40; k++) {
    const g = new Game(freshState()); g.S.zone = 1; g.S.best = 1; g.S.prestige.count = 0; g.S.bag = [];
    for (const s of Object.keys(g.S.equip)) g.S.equip[s] = null;
    const sum = g.applyOffline(600);
    if (sum.kept > 0 || Object.values(g.S.equip).some(Boolean)) got++;
  }
  assert.ok(got >= 12 && got < 40, "parfois un objet, pas à chaque fois : " + got + " / 40 (avant : ≈ 4, par les coffres seuls)");
});
test("hors ligne : parchemins et encens comptés au prorata de leur durée (it. 1348)", () => {
  const run = (buffs, unlocks) => {
    const g = new Game(freshState()); g.S.zone = 5; g.S.best = Math.max(g.S.best, 5); g.S.buffs = { ...buffs };
    if (unlocks === false) g.S.unlocks.herbalist = false;
    for (const k in g.S.autoSell) g.S.autoSell[k] = true;
    // (it. 1406) l'or des victoires de l'absence (résumé), pas le total : une quête réclamée pendant l'absence (« Gagner N
    // niveaux » par exemple) y ajouterait sa récompense selon le tirage des quêtes
    // (it. 1730) Poupouce (100 fois l'or d'un monstre) rendrait la comparaison aléatoire : écarté ici
    const ch = POUPOUCE_1730.chance; POUPOUCE_1730.chance = 0;
    const sum = g.applyOffline(3600); POUPOUCE_1730.chance = ch;
    return { gold: sum ? sum.gold : 0, elites: sum ? sum.elites || 0 : 0, sum };
  };
  const none = run({}, false), fort = run({ fortune: 600 }, false);
  // 10 min sur 60 : +50 % × 1/6 de l'or (avant : la part était lue après coup, donc nulle)
  assert.ok(fort.gold > none.gold * 1.03, none.gold + " -> " + fort.gold);
  const full = run({ fortune: 3600 }, false);
  assert.ok(full.gold > fort.gold * 1.2, "toute l'absence couverte : " + fort.gold + " -> " + full.gold);
  let e0 = 0, e1 = 0;
  for (let i = 0; i < 5; i++) { e0 += run({}, false).elites; e1 += run({ lure: 3600 }, false).elites; }
  assert.ok(e1 > e0 * 1.5, "encens : élites " + e0 + " -> " + e1);
  // (it. 1349) célérité : plus de victoires
  assert.ok(run({ haste: 3600 }, false).sum.kills > none.sum.kills, "célérité : plus de victoires");
});

test("hors ligne : plafonné, élixirs consommés", () => {
  const g = new Game(freshState());
  assert.equal(g.applyOffline(10), null);
  g.S.buffs.fortune = 300;
  const a = g.applyOffline(3600);
  assert.ok(a && a.kills > 0);
  assert.equal(g.S.buffs.fortune, 0);
  const g2 = new Game(freshState());
  assert.equal(g2.applyOffline(48 * 3600).seconds, 8 * 3600);
});

test("hors ligne : élites, chasse, butin rare et critiques comptent (quêtes, statistiques ; it. 882-883)", () => {
  const g = new Game(freshState()); g.S.zone = 10;
  g.S.quests.slots = [{ uid: 1, kind: "elite", goal: 1e6, progress: 0, stars: 1, reward: { gold: 1 } }];
  const e0 = g.S.stats.elites, sum = g.applyOffline(8 * 3600);
  assert.ok(sum.elites > 0 && sum.elites < sum.kills * 0.5, "des élites parmi " + sum.kills + " victoires : " + sum.elites);
  assert.equal(g.S.stats.elites - e0, sum.elites);
  assert.equal(g.S.quests.slots[0].progress, sum.elites, "la quête « élites » avance");
  // (it. 883) « Chasser », « butin rare » et « critiques » avancent aussi pendant l'absence
  const gh = new Game(freshState()); gh.S.zone = 10;
  const type = ZONES[9].monsters[0];
  gh.S.quests.slots = [{ uid: 1, kind: "hunt", type, goal: 1e6, progress: 0, stars: 1, reward: { gold: 1 } },
    { uid: 2, kind: "crit", goal: 1e6, progress: 0, stars: 1, reward: { gold: 1 } }, { uid: 3, kind: "loot", goal: 1e6, progress: 0, stars: 1, reward: { gold: 1 } }];
  gh.S.bag = [];
  const b0 = gh.S.bestiary[type] || 0, c0 = +gh.S.stats.crits || 0, sh = gh.applyOffline(8 * 3600);
  assert.equal(gh.S.quests.slots[0].progress, gh.S.bestiary[type] - b0, "Chasser : autant que de victoires sur ce type");
  assert.ok(gh.S.quests.slots[0].progress > 0);
  assert.equal(gh.S.quests.slots[1].progress, gh.S.stats.crits - c0, "critiques comptés dans la quête et les statistiques");
  assert.ok(gh.S.quests.slots[2].progress >= 0 && gh.S.quests.slots[2].progress <= 30, "butin rare : au plus les 30 objets tirés");
  assert.ok(sh.kills > 0);
  // première course, avant les premières élites : aucune
  const g0 = new Game(freshState()); g0.S.zone = 1; g0.S.prestige.count = 0;
  assert.equal(g0.offlineElites(1000, g0.stats()), 0);
});

test("équiper, forger, vendre", () => {
  const g = new Game(freshState());
  g.S.gold = 1e6;
  const it = g.newItem(0);
  g.addToBag(it);
  g.equip(it);
  const p = power(g.stats());
  assert.ok(g.forge(it));
  assert.ok(power(g.stats()) > p);
  assert.ok(g.unequip(it.slot));
  g.sell(it);
  assert.equal(g.S.bag.length, 0);
});

test("meutes (it. 1904) : les espèces grégaires vont par deux ou trois, jamais plus ; les autres jamais deux de suite", () => {
  const g = new Game(freshState());
  // une zone dont un monstre est grégaire
  const zi = ZONES1904.findIndex((z) => z.monsters && z.monsters.some((t) => PACK_ARTS1904.has(MONSTERS1904[t]?.art || t)));
  assert.ok(zi >= 0);
  let pairs = 0;
  for (let i = 0; i < 300; i++) {
    g.S.zone = zi + 1; g.R.lineupZone = -1; g.S.kills = 0;
    const line = g.lineup().filter((m) => !m.goblin && !m.poupouce).map((m) => m.type);
    let run = 1;
    for (let k = 1; k < line.length; k++) {
      if (line[k] !== line[k - 1]) { run = 1; continue; }
      run++;
      assert.ok(PACK_ARTS1904.has(MONSTERS1904[line[k]]?.art || line[k]), "deux de suite hors espèce grégaire : " + line[k]);
      assert.ok(run <= 3, "meute de plus de trois");
      pairs++;
    }
  }
  assert.ok(pairs > 30, "des meutes se forment : " + pairs);
});

test("compétences réfléchies (it. 1955) : le sylvain se soigne blessé seulement, le cultiste ne se sacrifie pas à l'agonie", () => {
  const g = new Game(freshState()), hs = g.stats();
  const run = (type, hp) => { const sk = monSkillOf1854(type), m = { type, skill: sk, skillT: 0.01, hp, max: 100, atk: 1, interval: 1 }; let fired = false; g.on("monSkill", (e) => { if (e.mon === m && e.phase === "go") fired = true; }); for (let i = 0; i < 30; i++) g.monSkillTick(m, hs, 0.1); return fired; };
  assert.ok(!run("treant", 100), "sylvain en pleine santé : il garde son Enracinement");
  assert.ok(run("treant", 50), "sylvain blessé : il s'enracine");
  assert.ok(!run("cultist", 10), "cultiste à 10 % : pas de sacrifice");
  assert.ok(run("cultist", 80), "cultiste en forme : il se sacrifie");
});

test("impasse face à un élite qui se régénère (it. 1959) : il finit aussi par l'emporter", () => {
  const g = new Game(freshState());
  let downs = 0; g.on("heroDown", () => downs++);
  for (let i = 0; i < 600 && !g.R.mon; i++) g.advance(0.1);
  const m = g.R.mon; assert.ok(m && !m.boss);
  m.max = m.hp = 1e15; m.affix = "regen"; m.elite = true; m.atk = Math.max(1, g.stats().hp * 0.002);
  for (let i = 0; i < 6000 && !downs; i++) g.advance(0.1);
  assert.ok(downs > 0, "le héros finit par tomber");
});

test("impasse face à un boss (it. 1958) : après 90 s de combat, le boss s'emporte jusqu'à ce que l'un des deux tombe", () => {
  const g = new Game(freshState());
  g.S.kills = g.lineup().length; // le prochain monstre est le boss
  let fury = 0, downs = 0; g.on("bossSkill", (e) => { if (e.id === "fury") fury++; }); g.on("heroDown", () => downs++);
  for (let i = 0; i < 600 && !g.R.mon; i++) g.advance(0.1);
  assert.ok(g.R.mon && g.R.mon.boss, "le boss est là");
  // boss inusable (régénère tout) et faible : sans le garde-fou, le combat durerait toujours
  const m = g.R.mon; m.max = m.hp = 1e15; m.mech = ["regen"]; m.atk = Math.max(1, g.stats().hp * 0.002);
  for (let i = 0; i < 4000 && !downs; i++) g.advance(0.1);
  assert.ok(fury > 0, "Fureur croissante déclenchée");
  assert.ok(downs > 0, "le héros finit par tomber : la progression reprend");
});

test("climat des zones (it. 2023) : le geste imposé selon la météo", () => {
  assert.equal(climateGesture2023("bear", null, "snow"), "rattle");
  assert.equal(climateGesture2023("yeti", null, "snow"), null);
  assert.equal(climateGesture2023("ghost", null, "snow"), null, "le fantôme ne grelotte pas");
  assert.equal(climateGesture2023("slime", "frost", "snow"), null);
  assert.equal(climateGesture2023("yeti", null, "ember"), "still");
  assert.equal(climateGesture2023("slime", "fire", "bubble"), "still");
  assert.equal(climateGesture2023("wolf", null, "spore"), "sneeze");
  assert.equal(climateGesture2023("mush", null, "spore"), null);
  assert.equal(climateGesture2023("golem", null, "ash"), null);
  assert.equal(climateGesture2023("ghost", null, "ash"), null, "le fantôme ne tousse pas");
  assert.equal(climateGesture2023("rat", null, "ash"), "sneeze");
  assert.equal(climateGesture2023("bear", null, "leaf"), null);
  assert.equal(climateGesture2023("wolf", null, "dust"), "rattle", "le loup s'ébroue dans la poussière");
  assert.equal(climateGesture2023("bandit", null, "dust"), "sneeze");
  assert.equal(climateGesture2023("scorp", null, "dust"), null);
  assert.equal(climateGesture2023("rat", null, "drip"), "rattle", "le rat s'ébroue sous les gouttes");
  assert.equal(climateGesture2023("frog", null, "drip"), null);
  assert.equal(climateGesture2023("spider", null, "drip"), null, "l'araignée garde son fil dans les grottes");
});

test("geste au repos (it. 2024) : climat, puis espèce, puis nature", () => {
  assert.deepEqual(gestureOf2024("bear", "wander", null, null), { nat: "rear", d: 1.2 });
  assert.deepEqual(gestureOf2024("rat", "skitter", null, null), { nat: "skitter", d: 0.6 });
  assert.deepEqual(gestureOf2024("golem", "still", null, null), { nat: "still", d: 1 });
  assert.equal(gestureOf2024("bear", "wander", null, "snow").nat, "rattle", "le climat passe avant l'espèce");
  assert.equal(gestureOf2024("spider", "skitter", null, null).nat, "spider");
});

test("mouvement des gestes (it. 2025) : bornes et retour au repos", () => {
  for (const nat of ["spider", "skitter", "look", "beat", "salute", "sneeze", "paw", "rear", "rattle", "sway", "shuffle", "still", "fly", "hop", "howl", "camo", "wander"]) {
    for (let p = 0; p <= 1; p += 0.05) {
      const m = gestureMotion2025(nat, p);
      assert.ok(Number.isFinite(m.dx) && Number.isFinite(m.dy), nat);
      assert.ok(m.dy >= -24 && m.dy <= 3 && Math.abs(m.dx) <= 6, `${nat} ${p} : ${m.dx},${m.dy}`);
    }
  }
  assert.ok(gestureMotion2025("fly", 0.5).dy >= -6, "un volant reste sous la rangée d'informations");
  assert.equal(gestureMotion2025("look", 0.5).flip, true);
  assert.equal(gestureMotion2025("look", 0.9).flip, false);
  assert.equal(gestureMotion2025("rear", 0.5).dy, -6);
});

test("panneau de la zone (it. 2058) : les PV annoncés du boss comptent lieutenant, Briseur et échos", () => {
  assert.equal(bossHpFactor2058(37), 1, "boss ordinaire");
  assert.equal(bossHpFactor2058(150), M_relics_js.majorBoss(150).hp, "Chevalier de l'éclipse");
  assert.equal(bossHpFactor2058(200), FINAL_BOSS.hp, "Briseur");
  assert.ok(bossHpFactor2058(300) > 1, "écho");
});

test("parcours : file de monstres (avec élites) et étapes", () => {
  const g = new Game(freshState());
  const line = g.lineup();
  assert.ok(line.length >= 7 && line.length <= 13, "série de 7 à 13 monstres (it. 1852) : " + line.length);
  assert.ok(line.every((x) => x.type && typeof x.elite === "boolean"));
  let first = null;
  g.on("spawn", (m) => { if (!first) first = m; });
  g.advance(11);
  assert.equal(first.type, line[0].type);
  assert.equal(first.elite, line[0].elite);
});

test("sérialisation aller-retour", () => {
  const g = new Game(freshState());
  g.setClass("ranger");
  play(g, 10);
  const back = migrate(JSON.parse(JSON.stringify(g.S)));
  assert.equal(back.lvl, g.S.lvl);
  assert.equal(back.cls, "ranger");
  assert.deepEqual(back.talents, g.S.talents);
  assert.equal(heroStats(back).atk, g.stats().atk);
});

/* ---------- Contenu v4 ---------- */
import { POWERS, POWER_INDEX } from "../src/renderer/game/powers.js";
import { PETS } from "../src/renderer/game/pets.js";
import { CONSTELLATIONS, ASCEND_MIN_ZONE, constellationCost, shardsFor } from "../src/renderer/game/prestige.js";
import { bestiaryEffects, SHIMMER_BONUS } from "../src/renderer/game/bestiary.js";

test("migration v3 -> v4", () => {
  const v3 = freshState(); v3.v = 3; delete v3.prestige; delete v3.quests; delete v3.pets; delete v3.bestiary;
  const s = migrate(v3);
  assert.equal(s.v, SAVE_VERSION);
  assert.deepEqual(s.pets.owned, {});
  assert.equal(s.prestige.count, 0);
});

test("légendaires : un pouvoir qui compte dans les statistiques", () => {
  const g = new Game(freshState());
  let it;
  for (let i = 0; i < 2000 && !(it && it.r === 4); i++) it = g.newItem(3);
  assert.equal(it.r, 4);
  assert.ok(POWERS.some((p) => p.id === it.power));
  g.S.equip[it.slot] = it; g.invalidateStats();
  const withPower = JSON.stringify(g.stats());
  const saved = it.power; delete it.power; g.invalidateStats();
  assert.notEqual(withPower, JSON.stringify(g.stats()), "le pouvoir " + saved + " change les statistiques");
});

test("quête : la récompense nomme le vrai consommable et accorde les éclats (it. 1352)", () => {
  const g = new Game(freshState()); g.S.buffs = {};
  const q = g.S.quests.slots[0]; q.reward = { buff: "fortune", shards: 1 }; q.progress = q.goal;
  const n0 = g.S.log.length; assert.ok(g.claimQuest(q.uid));
  const line = g.S.log.slice(n0).map((l) => (l && l.t) || String(l)).join(" ");
  assert.ok(/Parchemin de fortune/.test(line) && !/elixir/i.test(line), line);
  assert.ok(/\b1\sstar\sshard\b/.test(line), "singulier : " + line);
  assert.equal(g.S.buffs.fortune, 600);
  const q2 = g.S.quests.slots[0]; q2.reward = { buff: "nope" }; q2.progress = q2.goal;
  assert.ok(g.claimQuest(q2.uid), "consommable inconnu (autre version) : réclamée quand même");
});

test("absence : « 1 monster defeated » au singulier dans le journal (it. 1353)", () => {
  let found = null;
  for (let z = 1; z < 80 && !found; z++) for (const sec of [40, 60, 90, 120, 200]) {
    if (found) break;
    const g = new Game(freshState()); g.S.zone = z; const n0 = g.S.log.length; const sum = g.applyOffline(sec);
    if (sum && sum.kills === 1) found = g.S.log.slice(n0).map((l) => (l && l.t) || String(l)).join(" ");
  }
  assert.ok(found, "une absence à une seule victoire");
  assert.ok(/\b1\smonster\sdefeated\b/.test(found) && !/monsters/.test(found), found);
});

test("Lucane : +3 % de dégâts contre les boss par niveau, sprite présent (it. 1363)", () => {
  const g = new Game(freshState());
  const b0 = g.stats().bossDmg || 0;
  g.S.pets.owned.stagbeetle = { lvl: 4, xp: 0 }; g.S.pets.active = "stagbeetle"; g.invalidateStats();
  assert.equal((g.stats().bossDmg || 0) - b0, 12);
});

test("Grillon : +5 % d'événements rares par niveau (temps estimé de la quête d'événements) (it. 1485)", () => {
  const g = new Game(freshState());
  g.R.pace = Array.from({ length: 10 }, (_, i) => [i * 2, 5]);
  const q = { uid: 8, kind: "event", goal: 2, progress: 0, reward: {}, stars: 1 }, e0 = g.questEta(q);
  g.S.pets.owned.cricket = { lvl: 10, xp: 0 }; g.S.pets.active = "cricket"; g.invalidateStats();
  assert.equal(g.stats().events, 50);
  assert.ok(g.questEta(q) < e0 * 0.75, "plus rapide avec le Grillon");
});

test("Belette : +0,6 % d'esquive et +1 % de riposte par niveau (it. 3198)", () => {
  const g = new Game(freshState()); g.invalidateStats();
  const d0 = g.stats().dodge || 0, r0 = g.stats().riposte || 0;
  g.S.pets.owned.weasel = { lvl: 10, xp: 0 }; g.S.pets.active = "weasel"; g.invalidateStats();
  assert.ok(Math.abs((g.stats().dodge || 0) - d0 - 6) < 1e-9, "esquive " + g.stats().dodge);
  assert.ok(Math.abs((g.stats().riposte || 0) - r0 - 10) < 1e-9, "riposte " + g.stats().riposte);
});

test("quête « Attraper N étoiles filantes » : seulement après une première étoile, avance à chaque étoile attrapée (it. 3223)", () => {
  const { QUEST_TEMPLATES } = M_quests_js, S = freshState();
  S.stats.stars = 0; assert.equal(QUEST_TEMPLATES.star.ok(S), false);
  S.stats.stars = 1; assert.equal(QUEST_TEMPLATES.star.ok(S), true);
  const g = new Game(S); g.S.quests.slots[0] = { uid: 99, kind: "star", goal: 1, progress: 0, reward: { gold: 1 }, stars: 1 };
  g.R.star = { t: 1, life: 4 }; g.catchStar();
  assert.equal(g.S.quests.slots[0].progress, 1);
  const q2 = { uid: 98, kind: "star", goal: 2, progress: 0, reward: {}, stars: 2 }; g.R.starT = 600;
  assert.equal(g.questEta(q2), 600 + 65 * 60, "temps estimé : prochaine étoile, puis 65 min en moyenne");
});

test("Pieuvre : +0,5 % de chances de frappe double par niveau (it. 3366)", () => {
  const g = new Game(freshState()); g.invalidateStats(); const d0 = g.stats().doubleShot || 0;
  g.S.pets.owned.octopus = { lvl: 10, xp: 0 }; g.S.pets.active = "octopus"; g.invalidateStats();
  assert.ok(Math.abs((g.stats().doubleShot || 0) - d0 - 5) < 1e-9, "frappe double " + g.stats().doubleShot);
});

test("Mante : +0,5 % de vitesse d'attaque par niveau (it. 3350)", () => {
  const g = new Game(freshState()); g.invalidateStats(); const v0 = g.stats().spd || 0;
  g.S.pets.owned.mantis = { lvl: 10, xp: 0 }; g.S.pets.active = "mantis"; g.invalidateStats();
  assert.ok(Math.abs((g.stats().spd || 0) - v0 - 5) < 1e-9, "vitesse " + g.stats().spd);
});

test("Pivert : +0,2 % de dégâts par coup d’affilée par niveau (it. 3315, 3328)", () => {
  const g = new Game(freshState()); g.invalidateStats(); const c0 = g.stats().combo || 0;
  g.S.pets.owned.woodpecker = { lvl: 10, xp: 0 }; g.S.pets.active = "woodpecker"; g.invalidateStats();
  assert.ok(Math.abs((g.stats().combo || 0) - c0 - 2) < 1e-9, "coups d'affilée " + g.stats().combo);
});

test("Guêpe : +6 % de dégâts du premier coup par niveau (it. 3311)", () => {
  const g = new Game(freshState()); g.invalidateStats(); const f0 = g.stats().firstStrike || 0;
  g.S.pets.owned.wasp = { lvl: 10, xp: 0 }; g.S.pets.active = "wasp"; g.invalidateStats();
  assert.ok(Math.abs((g.stats().firstStrike || 0) - f0 - 0.6) < 1e-9, "premier coup " + g.stats().firstStrike);
});

test("Pie-grièche : +3 % de dégâts contre les cibles sous 30 % de vie par niveau (it. 3246)", () => {
  const g = new Game(freshState()); g.invalidateStats(); const e0 = g.stats().execute || 0;
  g.S.pets.owned.shrike = { lvl: 10, xp: 0 }; g.S.pets.active = "shrike"; g.invalidateStats();
  assert.ok(Math.abs((g.stats().execute || 0) - e0 - 30) < 1e-9, "achèvement " + g.stats().execute);
});

test("Jour du torrent (it. 3587) : premier le 07/12/2026, du 08/11 au 06/12 inchangés ; délai +100 %, or des paliers ×2", () => {
  const { dayModFor } = M_daymods_js;
  assert.equal(dayModFor("2026-12-07"), "torrent");
  for (let t = Date.parse("2026-11-08T12:00:00Z"); t <= Date.parse("2026-12-06T12:00:00Z"); t += 864e5) assert.notEqual(dayModFor(new Date(t).toISOString().slice(0, 10)), "torrent");
  const pay = (mod) => { const g = new Game(freshState()); g.S.daily = { ...(g.S.daily || {}), mod }; g.invalidateStats(); let got = 0; g.on("surge", (e) => { got += e.gold; }); for (let i = 0; i < 5; i++) { g.R.time += 1; g.surgeStep(100); } return [got, g.stats().surge]; };
  const [g0, s0] = pay(null), [g1, s1] = pay("torrent");
  assert.ok(g0 > 0 && g1 === g0 * 2, g0 + " → " + g1);
  assert.equal(s1 - s0, 100);
});

test("Jour du marché (it. 3389) : premier le 10/12/2026, aucun jour du 08/11 au 29/11 ni le 02/12 changé ; potions, coffres, œufs à moitié prix", () => {
  const { dayModFor } = M_daymods_js;
  assert.equal(dayModFor("2026-12-10"), "market");
  assert.equal(dayModFor("2026-12-02"), "travel", "premier Jour des voyages gardé");
  for (let t = Date.parse("2026-11-08T12:00:00Z"); t <= Date.parse("2026-11-29T12:00:00Z"); t += 864e5) assert.notEqual(dayModFor(new Date(t).toISOString().slice(0, 10)), "market");
  const g = new Game(freshState()); const S = g.S; const { CONSUMABLES, consumablePrice, eggPrice, rerollPrice } = M_shop_js;
  S.daily = { ...(S.daily || {}), mod: null }; const p0 = consumablePrice(CONSUMABLES[0], S), e0 = eggPrice(S), r0 = rerollPrice(S);
  S.daily.mod = "market";
  assert.ok(Math.abs(consumablePrice(CONSUMABLES[0], S) - p0 / 2) <= 1 && Math.abs(eggPrice(S) - e0 / 2) <= 1 && Math.abs(rerollPrice(S) - r0 / 2) <= 1);
});

test("Jour des voyages (it. 3346) : premier le 02/12/2026, aucun jour du 08/11 au 28/11 changé ; expéditions deux fois plus courtes", () => {
  const { dayModFor, DAY_MODS } = M_daymods_js;
  assert.equal(dayModFor("2026-12-02"), "travel");
  for (let t = Date.parse("2026-11-08T12:00:00Z"); t <= Date.parse("2026-11-28T12:00:00Z"); t += 864e5) assert.notEqual(dayModFor(new Date(t).toISOString().slice(0, 10)), "travel");
  const g = new Game(freshState()); g.S.pets.owned.cat = { lvl: 1, xp: 0 }; g.S.pets.active = null;
  g.S.daily = { ...(g.S.daily || {}), mod: "travel" };
  const now = Date.now(); assert.ok(g.sendExpedition("cat", "short", now), "partie");
  assert.equal(g.S.pets.exp.cat.end - now, 15 * 60000, "Balade : 15 min au lieu de 30");
  assert.ok(DAY_MODS.travel.expedition === 0.5);
});

test("bénédictions : un compte de jours vécus, « true » ancien compté pour 1 (it. 3297)", () => {
  const g = new Game(freshState()); const { dayModFor } = M_daymods_js;
  g.S.daily = { last: null, streak: 0, seen: {} };
  g.claimDaily("2026-03-01"); const m1 = dayModFor("2026-03-01");
  assert.equal(g.S.daily.seen[m1], 1, "premier jour : 1");
  g.claimDaily("2026-03-01"); assert.equal(g.S.daily.seen[m1], 1, "même jour : inchangé");
  let d2 = null; for (let i = 2; i < 60 && !d2; i++) { const d = `2026-03-${String(i).padStart(2, "0")}`; if (i <= 31 && dayModFor(d) === m1) d2 = d; }
  if (d2) { g.claimDaily(d2); assert.equal(g.S.daily.seen[m1], 2, "un autre jour sous la même : 2"); }
  g.S.daily.seen[m1] = true; g.S.daily.last = null; g.claimDaily(d2 || "2026-03-01"); assert.equal(g.S.daily.seen[m1], 2, "« true » ancien = 1, + ce jour");
});

test("événements vécus : un compte par événement, « true » des anciennes versions compté pour 1 (it. 3296)", () => {
  const g = new Game(freshState()); g.S.stats.eventsSeen = { goldrain: true };
  g.startEvent("goldrain"); g.R.events.goldrain = 0; g.startEvent("goldrain");
  assert.equal(g.S.stats.eventsSeen.goldrain, 3);
  g.startEvent("wisdom"); assert.equal(g.S.stats.eventsSeen.wisdom, 1);
});

test("quête « expérience du familier » (it. 3333) : avance avec l'expérience du familier, seulement s'il peut encore monter", () => {
  const g = new Game(freshState()); const { QUEST_TEMPLATES: QUEST_KINDS } = M_quests_js;
  g.S.pets.owned.cat = { lvl: 1, xp: 0 }; g.S.pets.active = "cat";
  assert.ok(QUEST_KINDS.petxp.ok(g.S), "familier niveau 1 : permise");
  const q = { kind: "petxp", goal: 60, progress: 0, reward: { gold: 1 } }; g.S.quests.slots = [q];
  g.petGainXp(5); assert.equal(q.progress, 5);
  g.R.pace = Array.from({ length: 11 }, (_, i) => [i * 6, 10]); // une victoire toutes les 6 s
  const eta = g.questEta(q); assert.ok(eta > 0 && eta < 55 * 6, "temps estimé (it. 3337) : " + eta);
  g.S.pets.owned.cat.lvl = 10; assert.ok(!QUEST_KINDS.petxp.ok(g.S), "niveau max : exclue");
});

test("quête « Ramasser N pépites d'or » (it. 3450) : avance au ramassage, proposée seulement après une première pépite", () => {
  const { QUEST_TEMPLATES } = M_quests_js; const g = new Game(freshState());
  g.S.stats.nuggets = 0; assert.ok(!QUEST_TEMPLATES.nugget.ok(g.S), "jamais ramassé : pas proposée");
  const q = { kind: "nugget", goal: 3, progress: 0, reward: { gold: 1 } }; g.S.quests.slots = [q];
  g.R.nugget = { t: 5 }; g.catchNugget(); assert.equal(q.progress, 1); assert.ok(QUEST_TEMPLATES.nugget.ok(g.S));
});

test("pépite d'or (it. 3437) : apparaît en jeu, se ramasse d'un clic, disparaît sinon ; jamais pendant l'absence", () => {
  const { NUGGET } = M_events_js;
  const g = new Game(freshState()); let shown = 0, gone = 0; g.on("nugget", () => shown++); g.on("nuggetGone", () => gone++);
  delete g.S.unlocks.nuggetSieve; // (it. 3456) sans le Tamis d'orpailleur (testé à part)
  g.R.mode = "fight"; g.R.nuggetT = 0.01; g.tickEvents(0.05);
  assert.equal(shown, 1); assert.ok(g.R.nugget);
  const g0 = g.S.gold; assert.ok(g.catchNugget()); assert.ok(g.S.gold > g0, "or gagné"); assert.equal(g.S.stats.nuggets, 1);
  assert.equal(g.catchNugget(), false, "plus rien à ramasser");
  g.R.nuggetT = 0.01; g.tickEvents(0.05); g.tickEvents(NUGGET.life + 1); assert.equal(gone, 1, "manquée : elle disparaît");
  g.R.mode = "dead"; g.R.nugget = null; g.R.nuggetT = 0.01; const s0 = shown; g.tickEvents(0.05); assert.equal(shown, s0, "héros à terre : pas de pépite");
});

test("Tamis d'orpailleur (it. 3456) : la pépite oubliée est ramassée à mi-vie, pas avant ; rien sans le déblocage", () => {
  const { NUGGET } = M_events_js;
  for (const has of [true, false]) {
    const g = new Game(freshState()); if (!has) delete g.S.unlocks.nuggetSieve; else g.S.unlocks.nuggetSieve = true;
    g.R.mode = "fight"; g.R.nugget = { t: NUGGET.life }; g.S.stats.nuggets = 0; const g0 = g.S.gold;
    g.tickEvents(NUGGET.life / 2 - 0.5); assert.ok(g.R.nugget, "encore au sol avant la mi-vie");
    g.tickEvents(1);
    if (has) { assert.equal(g.R.nugget, null); assert.equal(g.S.stats.nuggets, 1); assert.ok(g.S.gold > g0); }
    else { assert.ok(g.R.nugget, "sans le Tamis : toujours là"); assert.equal(g.S.stats.nuggets, 0); }
  }
});

test("objet parfait (it. 3458) : statistiques au plafond, compté et fêté ; la réforge garde ses bonus au plafond", () => {
  const { PERFECT, rollItem, rerollAffixes } = M_rules_js;
  let perfect = null, normal = null, n = 0;
  for (let i = 0; i < 5000 && !(perfect && normal); i++) { const it = rollItem(i, 50, 2); if (it.perfect) { perfect ||= it; n++; } else if (it.slot === (perfect || it).slot) normal ||= it; }
  assert.ok(perfect, "au moins un objet parfait en 5000 tirages");
  for (let i = 0; i < 3000; i++) if (rollItem(i, 50, 2).perfect) n++;
  assert.ok(n > 30 && n < 120, "≈ 1 sur " + PERFECT.oneIn + " : " + n);
  // jamais un tirage ordinaire au-dessus d'un parfait de même emplacement et de même niveau
  const main = Object.keys(perfect.st)[0];
  for (let i = 0; i < 400; i++) { const it = rollItem(9000 + i, 50, perfect.r); if (!it.perfect && it.slot === perfect.slot && it.il === perfect.il && it.r === perfect.r) assert.ok(it.st[main] < perfect.st[main]); }
  const before = JSON.stringify(perfect.st); rerollAffixes(perfect); assert.ok(perfect.perfect);
  for (const [k, v] of Object.entries(perfect.st)) if (k !== main) assert.ok(v > 0);
  const g = new Game(freshState()); let fired = 0; g.on("perfectItem", () => fired++); g.S.stats.perfects = 0;
  for (let i = 0; i < 400 && !fired; i++) g.newItem(0);
  assert.equal(fired, g.S.stats.perfects); assert.ok(fired >= 1, "fêté au moins une fois en 400 objets");
  void before;
});

test("objets parfaits pendant l'absence (it. 3463) : comptés dans le résumé, sans fête au retour ; fêtés de nouveau ensuite", () => {
  const g = new Game(freshState()); let fired = 0; g.on("perfectItem", () => fired++);
  g.S.stats.perfects = 0; g.S.stats.kills = 100;
  const sum = g.applyOffline(8 * 3600);
  assert.ok(sum); assert.equal(fired, 0, "aucune bannière pour l'absence");
  assert.equal(sum.perfects, g.S.stats.perfects, "le résumé les compte");
  g.advance(0.05);
  for (let i = 0; i < 400 && !fired; i++) g.newItem(0);
  assert.ok(fired >= 1, "de retour en jeu : fêté");
});

test("victoires rondes (it. 3464) : la 1 000e victoire est fêtée et ouvre un coffre, la 1 001e non", () => {
  const g = new Game(freshState()); const steps = []; let chests = 0; g.on("killStep", ({ n }) => steps.push(n)); g.on("chest", () => chests++);
  g.S.stats.kills = 999;
  const kill = () => { g.R.mon = g.makeMonster(false); g.R.mon.boss = false; g.R.mode = "fight"; g.killMonster(); };
  kill(); assert.deepEqual(steps, [1000]); assert.ok(chests >= 1, "un coffre");
  const c = chests; kill(); assert.deepEqual(steps, [1000], "1 001e : rien"); assert.ok(chests - c <= 1);
});

test("déferlement (it. 3490) : zones franchies vite d'affilée, paliers fêtés et payés ; une zone lente, une défaite ou un voyage l'arrêtent", () => {
  const { SURGE } = M_events_js;
  const g = new Game(freshState()); const got = []; g.on("surge", (e) => got.push(e));
  const zone = (dt) => { g.R.time += dt; g.surgeStep(1000); };
  for (let i = 0; i < 5; i++) zone(SURGE.gap - 1);
  assert.equal(g.R.surge, 5); assert.equal(got.length, 1); assert.equal(got[0].n, 5);
  assert.equal(got[0].gold, Math.round(1000 * SURGE.goldMul)); assert.equal(g.S.stats.bestSurge, 5);
  zone(SURGE.gap + 1); assert.equal(g.R.surge, 1, "zone lente : repart à 1"); assert.equal(g.S.stats.bestSurge, 5, "le meilleur reste");
  zone(1); zone(1); g.heroDown(); assert.equal(g.R.surge, 0, "défaite");
  zone(1); zone(1); g.S.best = 9; g.setZone(3); assert.equal(g.R.surge, 0, "voyage");
  // vrai passage de zone par un boss vaincu
  const g2 = new Game(freshState()); g2.S.autoAdvance = true; g2.S.zone = 20; g2.S.best = 30; let n = 0; g2.on("surge", () => n++);
  for (let i = 0; i < 5; i++) { g2.R.time += 10; g2.R.mon = g2.makeMonster(true); g2.R.mode = "fight"; g2.killMonster(); }
  assert.equal(g2.R.surge, 5); assert.equal(n, 1);
});

test("victoire parfaite sur un boss (it. 4302) : aucun PV perdu = or en plus et compteur ; touché = rien", () => {
  const PB = M_events_js.PERFECT_BOSS;
  const g = new Game(freshState()); g.S.zone = 10; g.S.best = 10; const got = []; g.on("perfectBoss", (e) => got.push(e));
  g.R.mon = g.makeMonster(true); g.R.mode = "fight"; g.killMonster();
  assert.equal(got.length, 1); assert.equal(got[0].n, 1); assert.equal(g.S.stats.perfectBoss, 1); assert.ok(got[0].gold > 0, "or en plus");
  // un boss qui a touché le héros
  g.R.mon = g.makeMonster(true); g.R.mode = "fight"; g.R.mon.atk = 50; g.R.shield = 0;
  const hs = g.stats(); hs.dodge = 0; g.monsterAttack(g.R.mon, hs, 1); assert.ok(g.R.mon.touched, "touché");
  g.killMonster(); assert.equal(got.length, 1, "pas de victoire parfaite"); assert.equal(g.S.stats.perfectBoss, 1);
  // (it. 4328) série d'affilée : remise à zéro par le boss touché, puis 1, 2
  assert.equal(g.R.perfectRun, 0, "série rompue par le boss qui a touché");
  // capacités retirées : un boss Tenace se relève au premier coup fatal (killMonster ne le tue pas)
  for (let i = 0; i < 2; i++) { g.R.mon = g.makeMonster(true); g.R.mon.mech = []; g.R.mon.skill = null; g.R.mode = "fight"; g.killMonster(); }
  assert.equal(g.R.perfectRun, 2); assert.equal(got[got.length - 1].run, 2);
  assert.equal(g.S.stats.bestPerfectRun, 2, "meilleure série gardée (it. 4352)");
  // (it. 4357) coffre à la 5e victoire parfaite d'affilée
  let rc = 0; g.on("perfectRunChest", () => rc++); const ch0 = +g.S.stats.chests || 0;
  // (it. 4377) le palier vient de PERFECT_BOSS.chestEvery (10 depuis l'it. 4377) ; la série en est à 2
  const CE = PB.chestEvery;
  for (let i = 0; i < CE - 3; i++) { g.R.mon = g.makeMonster(true); g.R.mon.mech = []; g.R.mon.skill = null; g.R.mode = "fight"; g.killMonster(); }
  assert.equal(g.R.perfectRun, CE - 1); assert.equal(rc, 0, "pas encore de coffre");
  g.R.mon = g.makeMonster(true); g.R.mon.mech = []; g.R.mon.skill = null; g.R.mode = "fight"; g.killMonster();
  assert.equal(g.R.perfectRun, CE); assert.equal(rc, 1, "un coffre au palier"); assert.ok((+g.S.stats.chests || 0) > ch0, "coffre ouvert");
  // (it. 4359) boss vaincus par capacité : la capacité du boss est comptée
  { const b = g.makeMonster(true); b.mech = ["mirror"]; b.skill = null; g.R.mon = b; g.R.mode = "fight"; const w0 = +((g.S.stats.mechWins || {}).mirror) || 0; g.killMonster(); assert.equal(g.S.stats.mechWins.mirror, w0 + 1); }
  // (it. 4374) collection : la capacité vaincue donne MECH_SEEN_BONUS (dégâts contre les boss) pour toujours ; les pouvoirs uniques ne comptent pas
  { const MB = M_bosses_js; const n = MB.mechsBeaten(g.S); assert.ok(n >= 1); assert.equal(MB.mechsSeenEffects(g.S).bossDmg, n * MB.MECH_SEEN_BONUS.bossDmg);
    g.S.stats.mechWins.chains = 3; assert.equal(MB.mechsBeaten(g.S), n, "pouvoir unique ignoré"); g.S.stats.mechWins = "abîmé"; assert.equal(MB.mechsBeaten(g.S), 0); g.S.stats.mechWins = {}; }
  // un monstre ordinaire ne compte pas ; paliers de bannière croissants
  const nBefore = got.length; g.R.mon = g.makeMonster(false); g.R.mon.boss = false; g.R.mode = "fight"; g.killMonster(); assert.equal(got.length, nBefore);
  assert.deepEqual([...PB.steps].sort((a, b) => a - b), PB.steps); assert.equal(PB.steps[0], 1);
  // (it. 4303) succès Sans une égratignure : 100 victoires parfaites, progression plafonnée
  assert.ok(!reachedAchievements(g.S).includes("PERFECT_BOSS_100")); assert.deepEqual(ACH_PROGRESS.PERFECT_BOSS_100(g.S), [g.S.stats.perfectBoss, 100]);
  g.S.stats.perfectBoss = 140; assert.ok(reachedAchievements(g.S).includes("PERFECT_BOSS_100")); assert.deepEqual(ACH_PROGRESS.PERFECT_BOSS_100(g.S), [100, 100]);
});

test("Carapace dorée (it. 4312) : boss des zones 5, 15, 25… ; or qui jaillit à chaque coup, plafonné par combat", () => {
  const { bossMechanics, GOLDSHELL } = M_bosses_js;
  assert.ok(bossMechanics(5).includes("goldshell") && bossMechanics(15).includes("goldshell") && bossMechanics(25).includes("goldshell"));
  assert.ok(!bossMechanics(4).includes("goldshell") && !bossMechanics(10).includes("goldshell"), "pas ailleurs");
  for (let z = 1; z <= 30; z++) assert.equal(bossMechanics(z)[0], bossMechanics(z).filter((x) => x !== "goldshell")[0], "la capacité habituelle reste en tête");
  const g = new Game(freshState()); g.S.zone = 5; g.S.best = 5; g.R.mon = g.makeMonster(true); g.R.mode = "fight";
  const m = g.R.mon; assert.ok(m.mech.includes("goldshell"));
  const hs = g.stats(); let got = 0; g.on("goldShellHit", (e) => { got += e.gold; });
  // hors carapace : dégâts entiers, pas d'or
  assert.equal(g.goldShellHit(m, 100, hs), 100); assert.equal(got, 0);
  // minuterie : la carapace se lève après GOLDSHELL.first s
  for (let t = 0; t < GOLDSHELL.first - 0.3; t += 0.1) g.bossTick(m, hs, 0.1);
  assert.ok(!(m.goldShell > 0), "pas encore levée");
  for (let i = 0; i < 5; i++) g.bossTick(m, hs, 0.1);
  assert.ok(m.goldShell > 0, "levée après " + GOLDSHELL.first + " s");
  assert.equal(g.S.stats.goldShells, 1, "première carapace comptée (it. 4334)");
  for (let t = 0; t < GOLDSHELL.s + 0.2; t += 0.1) g.bossTick(m, hs, 0.1);
  assert.ok(!(m.goldShell > 0), "retombée après " + GOLDSHELL.s + " s");
  m.goldShell = 2;
  const gold0 = g.S.gold; assert.equal(g.goldShellHit(m, 100, hs), 100 * (1 - GOLDSHELL.cut));
  assert.ok(got > 0 && g.S.gold - gold0 === got, "or gagné");
  let maxN = 0, maxTotal = 0; g.on("goldShellMax", (e) => { maxN++; maxTotal = e.total; });
  for (let i = 0; i < 200; i++) g.goldShellHit(m, 100, hs);
  assert.equal(maxN, 1, "filon épuisé annoncé une seule fois (it. 4326)"); assert.equal(maxTotal, m.goldShellGot);
  // (it. 4343) succès Orpailleur : filons épuisés comptés
  assert.equal(g.S.stats.goldVeins, 1); assert.deepEqual(ACH_PROGRESS.GOLD_VEINS_25(g.S), [1, 25]);
  g.S.stats.goldVeins = 25; assert.ok(reachedAchievements(g.S).includes("GOLD_VEINS_25"));
  const unit = m.gold * (1 + (hs.gold || 0) / 100);
  assert.ok(got <= Math.round(unit * GOLDSHELL.cap) + 1, "plafond par combat : " + got + " / " + unit * GOLDSHELL.cap);
  // un clic sur la carapace fait aussi jaillir de l'or
  const m2 = g.makeMonster(true); g.R.mon = m2; m2.goldShell = 2; g.R.lastTap = -9; const before = got; g.tapMonster(); assert.ok(got > before, "clic");
});

test("absence et Filet à étoiles (it. 4362) : étoiles filantes attrapées hors ligne (or, vitesse, quête), aucune sans le Filet", () => {
  const g = new Game(freshState()); delete g.S.unlocks.starNet; assert.ok(!hasUnlock(g.S, "starNet"));
  const s0 = +g.S.stats.stars || 0;
  const a = g.applyOffline(10 * 3600);
  assert.equal(a.stars, 0, "sans le Filet : aucune"); assert.equal(+g.S.stats.stars || 0, s0);
  const h = new Game(freshState()); assert.ok(hasUnlock(h.S, "starNet"), "freshState de test : Filet acheté");
  const sp0 = h.S.speed, b = h.applyOffline(10 * 3600);
  assert.ok(b.stars >= 2 && b.stars <= 10, "10 h : " + b.stars + " étoiles");
  assert.ok(b.starGold > 0); assert.equal(h.S.stats.stars, b.stars); assert.ok(h.S.speed >= sp0, "vitesse");
});

test("record de série dépassé (it. 4386) : fêté une fois par série, à partir d'un ancien record de 25, jamais le même coup qu'un palier", () => {
  const g = new Game(freshState()); let ev = [];
  g.on("streakRecord", (e) => ev.push(e)); g.on("streak", () => ev.push("palier"));
  let near = []; g.on("streakNear", (e) => near.push(e));
  g.S.stats.bestStreak = 30; g.R.winStreak = 24;
  const kill0 = () => { g.R.mon = g.makeMonster(false); g.R.mon.skill = null; g.R.mode = "fight"; g.killMonster(); };
  kill0(); assert.equal(near.length, 0, "25 : palier, pas d'annonce"); g.S.stats.bestStreak = 31; g.R.winStreak = 25; kill0();
  assert.equal(near.length, 1, "26 = 31 − 5 : record en vue"); assert.equal(near[0].left, 5);
  g.S.stats.bestStreak = 30; g.R.winStreak = 29; ev = [];
  const kill = () => { g.R.mon = g.makeMonster(false); g.R.mon.skill = null; g.R.mode = "fight"; g.killMonster(); };
  kill(); assert.equal(ev.length, 0, "30 : égale le record"); kill(); assert.equal(ev.length, 1); assert.equal(ev[0].prev, 30);
  kill(); kill(); assert.equal(ev.filter((e) => e !== "palier").length, 1, "une fois par série");
  // (it. 4389) la série record s'arrête : « (record !) »
  { let lost = null; g.on("streakLost", (e) => { lost = e; }); g.heroDown(); assert.ok(lost && lost.record, "série record terminée"); assert.equal(g.R.streakRecSaid, false); }
  // (it. 4399) Carnet de route : 100 victoires d'affilée pour la première fois, une seule fois
  { const c = new Game(freshState()); c.S.stats.bestStreak = 60; c.R.winStreak = 99; const J0 = (c.S.journey || []).length;
    c.R.mon = c.makeMonster(false); c.R.mon.skill = null; c.R.mode = "fight"; c.killMonster();
    assert.equal(c.S.journey.filter((e) => e.k === "streak" && e.v === 100).length, 1, "étape au carnet");
    c.R.winStreak = 99; c.R.mon = c.makeMonster(false); c.R.mon.skill = null; c.R.mode = "fight"; c.killMonster();
    assert.equal(c.S.journey.filter((e) => e.k === "streak").length, 1, "pas deux fois"); assert.ok(c.S.journey.length >= J0 + 1); }
  // ancien record trop petit : rien
  const h = new Game(freshState()); let n = 0; h.on("streakRecord", () => n++); h.S.stats.bestStreak = 10; h.R.winStreak = 10;
  h.R.mon = h.makeMonster(false); h.R.mon.skill = null; h.R.mode = "fight"; h.killMonster(); assert.equal(n, 0);
  // palier le même coup (49 → 50) : seulement le palier
  const k = new Game(freshState()); let m = 0; k.on("streakRecord", () => m++); k.S.stats.bestStreak = 49; k.R.winStreak = 49;
  k.R.mon = k.makeMonster(false); k.R.mon.skill = null; k.R.mode = "fight"; k.killMonster(); assert.equal(m, 0);
  k.R.mon = k.makeMonster(false); k.R.mon.skill = null; k.R.mode = "fight"; k.killMonster(); assert.equal(m, 0, "51 : pas de bannière en retard");
});

test("date des records personnels (it. 4383) : notée au record battu, sauvegarde abîmée tolérée", () => {
  const g = new Game(freshState()); g.S.stats.maxHit = 10; g.S.stats.recAt = [1, 2];
  g.noteHit(5); assert.ok(Array.isArray(g.S.stats.recAt), "pas de record : rien ne change");
  g.noteHit(50); assert.ok(g.S.stats.recAt && !Array.isArray(g.S.stats.recAt) && g.S.stats.recAt.maxHit > 0, "date du plus gros coup");
  g.S.stats.recAt = "x"; g.S.stats.biggestBoss = 3; g.S.zone = 7; g.R.mon = g.makeMonster(true); g.R.mon.mech = []; g.R.mon.skill = null; g.R.mode = "fight"; g.killMonster();
  assert.equal(g.S.stats.biggestBoss, 7); assert.ok(g.S.stats.recAt.biggestBoss > 0, "date du boss le plus lointain");
});

test("défi de la semaine presque accompli (it. 4406) : annoncé une fois à 90 %, jamais avec la fin", () => {
  const day = localDayOf(Date.now()), def = weeklyFor(day);
  const g = new Game(freshState()); let near = 0, done = 0; g.on("weeklyNear", () => near++); g.on("weeklyDone", () => done++);
  g.S.weekly = { key: weekKey(day), n: Math.ceil(def.goal * 0.6), done: false };
  g.questProgress(def.kind, Math.ceil(def.goal * 0.3) + 1); assert.equal(near, 1, "90 % franchi");
  g.questProgress(def.kind, 1); assert.equal(near, 1, "une seule fois");
  const h = new Game(freshState()); let n2 = 0; h.on("weeklyNear", () => n2++);
  h.S.weekly = { key: weekKey(day), n: Math.ceil(def.goal * 0.6), done: false }; h.questProgress(def.kind, def.goal); assert.equal(n2, 0, "bond jusqu'à la fin : seulement la fin");
});

test("relecture de code (it. 4379) : défi de l'absence compté et sans fête, affichage du défi en lecture seule, venin, miroir et défaite contre un boss", () => {
  const day = localDayOf(Date.now()), def = weeklyFor(day);
  // affichage : weeklyView ne réécrit pas S.weekly (l'annonce du lundi dépend de la clé)
  { const S = freshState(); S.weekly = { key: "2000-01-03", n: 5, done: false }; const v = weeklyView(S, day);
    assert.equal(v.n, 0); assert.equal(S.weekly.key, "2000-01-03", "lecture seule"); }
  // absence : progression du défi de la sorte de cette semaine comptée dans weeklyGain, et aucune fête émise
  { const g = new Game(freshState()); g.S.weekly = { key: weekKey(day), n: 0, done: false }; let fete = 0;
    for (const e of ["weeklyNew", "weeklyHalf", "weeklyNear", "weeklyDone"]) g.on(e, () => fete++);
    const kind = def.kind; g.S.stats.kills = 50;
    const sum = g.applyOffline(8 * 3600);
    const gained = (+g.S.weekly.n || 0);
    assert.equal(sum.weeklyGain, gained, "weeklyGain = progression de l'absence (" + kind + ")"); assert.equal(fete, 0, "pas de fête au retour"); }
  // venin du boss : plus de victoire parfaite
  { const g = new Game(freshState()); const m = g.makeMonster(true); m.mech = ["venom"]; m.venomT = 99; g.R.mon = m; g.R.mode = "fight"; g.R.venomT = 2; const hs = g.stats(); g.R.hp = hs.hp;
    g.bossTick(m, hs, 0.5); assert.ok(m.touched, "venin : touché"); }
  // défaite contre un boss : la série de victoires parfaites repart à zéro
  { const g = new Game(freshState()); g.R.perfectRun = 9; g.R.mon = g.makeMonster(true); g.heroDown(); assert.equal(g.R.perfectRun, 0); }
});

test("succès Raz-de-marée (it. 3493) : obtenu à 25 zones de déferlement, progression affichée avant", () => {
  const S = freshState(); S.stats.bestSurge = 24;
  assert.ok(!reachedAchievements(S).includes("SURGE_25")); assert.deepEqual(ACH_PROGRESS.SURGE_25(S), [24, 25]);
  S.stats.bestSurge = 25; assert.ok(reachedAchievements(S).includes("SURGE_25"));
});

test("déferlement dans la pastille de zone (it. 3495) : « ⚡ 7/10 » pendant la série, rien sous 3 zones ni une fois la série rompue", () => {
  const { surgeHud, SURGE } = M_events_js;
  assert.equal(surgeHud({ surge: 2, surgeT: 0, time: 1 }), "");
  assert.equal(surgeHud({ surge: 7, surgeT: 0, time: 10 }), "⚡ 7/10");
  assert.equal(surgeHud({ surge: 7, surgeT: 0, time: SURGE.gap + 1 }), "", "trop tard : la série est rompue");
  assert.equal(surgeHud({ surge: 230, surgeT: 5, time: 6 }), "⚡ 230");
  assert.equal(surgeHud(null), "");
});

test("course précédente rattrapée (it. 3498) : fêtée une fois avec les deux temps ; course d'avant la mise à jour : pas de comparaison", () => {
  const g = new Game(freshState()); const got = []; g.on("caughtUp", (e) => got.push(e));
  g.S.zone = g.S.best = 40; g.S.runTime = 7000; g.S.bestTime = 5400; assert.ok(g.ascend());
  assert.deepEqual(g.S.prestige.lastRun, { best: 40, time: 5400 }); assert.equal(g.S.runTime, 0);
  g.S.zone = g.S.best = Math.min(g.S.zone, 30); g.S.caughtUp = false; g.S.runTime = 1200; g.S.autoAdvance = true;
  g.S.zone = 39; g.caughtUpCheck(); assert.equal(got.length, 0, "zone 39 : pas encore");
  g.S.zone = 40; g.caughtUpCheck(); assert.deepEqual(got, [{ zone: 40, time: 1200, prev: 5400 }]);
  g.S.zone = 41; g.caughtUpCheck(); assert.equal(got.length, 1, "une seule fois par course");
  // sauvegarde d'avant (sans runTime) : durée inconnue, jamais comptée ni comparée
  const o = JSON.parse(JSON.stringify(g.S)); delete o.runTime; delete o.caughtUp; o.zone = 40;
  const m = migrate(o); assert.equal(m.runTime, null);
  const g2 = new Game(m); let n = 0; g2.on("caughtUp", () => n++); g2.caughtUpCheck(); assert.equal(n, 0);
  g2.S.best = 45; g2.S.zone = 45; assert.ok(g2.ascend()); assert.equal(g2.S.prestige.lastRun.time, 0, "temps inconnu");
  // lastRun abîmé : écarté
  const o2 = JSON.parse(JSON.stringify(g.S)); o2.prestige.lastRun = "x"; assert.equal(migrate(o2).prestige.lastRun, undefined);
});

test("Sablier du torrent (it. 3502) : +50 % de délai pour prolonger un déferlement (40 → 60 s)", () => {
  const { surgeGap, SURGE } = M_events_js;
  assert.equal(surgeGap(0), SURGE.gap); assert.equal(surgeGap(50), SURGE.gap * 1.5);
  const g = new Game(freshState());
  const it = g.newItem(4); it.power = "p_torrent"; g.S.equip[it.slot] = it; g.invalidateStats();
  assert.equal(g.stats().surge, 50);
  g.R.time = 0; g.surgeStep(10); g.R.time += SURGE.gap + 10; g.surgeStep(10);
  assert.equal(g.R.surge, 2, "55 s plus tard : la série continue avec le Sablier");
  g.S.equip[it.slot] = null; g.invalidateStats(); g.R.time += SURGE.gap + 10; g.surgeStep(10);
  assert.equal(g.R.surge, 1, "sans lui : rompue");
});

test("palier du Bestiaire (it. 3506) : la 10e victoire contre un monstre est fêtée et son bonus compte tout de suite, la 11e non", () => {
  const g = new Game(freshState()); const got = []; g.on("bestiaryTier", (e) => got.push(e));
  const kill = () => { g.R.mon = g.makeMonster(false); g.R.mon.boss = false; g.R.mon.elite = false; g.R.mon.type = "slime"; g.R.mode = "fight"; g.killMonster(); };
  g.S.bestiary = { slime: 8 }; kill(); assert.equal(got.length, 0);
  const atk0 = g.stats().atk; kill();
  assert.equal(got.length, 1); assert.equal(got[0].type, "slime"); assert.equal(got[0].n, 10);
  assert.ok(g.stats().atk > atk0, "bonus du palier appliqué sans attendre");
  kill(); assert.equal(got.length, 1, "11e : rien");
});

test("absence (it. 3509) : les paliers du Bestiaire franchis pendant l'absence sont comptés dans le résumé", () => {
  const g = new Game(freshState()); g.S.zone = g.S.best = 3;
  for (const t of g.zoneDef().monsters) g.S.bestiary[t] = 9;
  const sum = g.applyOffline(3600);
  assert.ok(sum.beastTiers >= g.zoneDef().monsters.length, "chaque monstre de la zone passe son palier de 10 : " + sum.beastTiers);
});

test("succès Érudit (it. 3512) : 100 paliers du Bestiaire, progression affichée avant", () => {
  const S = freshState(); const ks = Object.keys(MONSTERS1904).slice(0, 50);
  S.bestiary = Object.fromEntries(ks.map((k) => [k, 100])); // 50 monstres × 2 paliers = 100
  assert.ok(reachedAchievements(S).includes("BESTIARY_TIERS_100"));
  S.bestiary[ks[0]] = 99; assert.ok(!reachedAchievements(S).includes("BESTIARY_TIERS_100")); assert.deepEqual(ACH_PROGRESS.BESTIARY_TIERS_100(S), [99, 100]);
});

test("quête « paliers du Bestiaire » (it. 3514) : proposée après un premier palier, avance au palier franchi (en jeu et pendant l'absence)", () => {
  const QUEST_TYPES = M_quests_js.QUEST_TEMPLATES;
  const S0 = freshState(); assert.ok(!QUEST_TYPES.beast.ok(S0), "aucun palier : pas proposée");
  const g = new Game(freshState()); g.S.bestiary = { slime: 10 }; assert.ok(QUEST_TYPES.beast.ok(g.S));
  g.S.quests.slots = [{ uid: 99, kind: "beast", goal: 2, progress: 0, reward: { gold: 1 } }];
  g.S.bestiary.slime = 99; g.R.mon = g.makeMonster(false); g.R.mon.boss = false; g.R.mon.elite = false; g.R.mon.type = "slime"; g.R.mode = "fight"; g.killMonster();
  assert.equal(g.S.quests.slots[0].progress, 1, "palier de 100 franchi en jeu");
});

test("or total (it. 3516) : chaque puissance de 10 fêtée une fois ; plusieurs d'un coup : une seule annonce", () => {
  const g = new Game(freshState()); const got = []; g.on("goldStep", (e) => got.push(e.n));
  g.S.stats.goldTotal = 999; g.goldStepCheck(); assert.deepEqual(got, []);
  g.S.stats.goldTotal = 1500; g.goldStepCheck(); g.goldStepCheck(); assert.deepEqual(got, [1000], "1 k, une fois");
  g.S.stats.goldTotal = 2.5e9; g.goldStepCheck(); assert.deepEqual(got, [1000, 1e9], "saut de 1 k à 1 Md : une annonce");
  // ancienne sauvegarde sans goldStep : une seule annonce (la plus haute), pas une rafale
  const o = JSON.parse(JSON.stringify(freshState())); delete o.stats.goldStep; o.stats.goldTotal = 3e15;
  const g2 = new Game(migrate(o)); let n = 0; g2.on("goldStep", () => n++); g2.goldStepCheck(); g2.goldStepCheck(); assert.equal(n, 1);
});

test("élite Prodigue (it. 3522) : objet épique ou mieux garanti et deux fois plus d'or, sans danger de plus", () => {
  const g = new Game(freshState()); g.S.zone = g.S.best = 10;
  for (let i = 0; i < 20; i++) {
    const m = g.makeMonster(false); m.elite = true; m.affix = null; const base = { gold: m.gold, atk: m.atk, hp: m.max };
    m.affix = "lavish"; g.applyAffix(m);
    assert.equal(m.gold, base.gold * 2); assert.equal(m.atk, base.atk); assert.equal(m.max, base.hp);
    const got = []; const off = g.on("loot", (e) => got.push(e.item)); g.R.mon = m; g.R.mode = "fight"; g.killMonster(); off();
    assert.ok(got.length >= 1 && got[0].r >= 3, "objet épique ou mieux : " + (got[0] && got[0].r));
  }
});

test("Corne du Prodigue (it. 3534) : les Prodigues trois fois plus fréquents parmi les élites", () => {
  const g = new Game(freshState()); let n0 = 0, n1 = 0; const N = 6000;
  for (let i = 0; i < N; i++) if (g.pickAffix() === "lavish") n0++;
  const it = g.newItem(4); it.power = "p_lavish"; g.S.equip[it.slot] = it; g.invalidateStats();
  assert.equal(g.stats().lavish, 200);
  for (let i = 0; i < N; i++) if (g.pickAffix() === "lavish") n1++;
  const k = Object.keys(M_data_js_3534.ELITE_AFFIXES).length;
  assert.ok(Math.abs(n0 / N - 1 / k) < 0.02, "sans : 1 sur " + k + " (" + n0 + ")");
  assert.ok(Math.abs(n1 / N - 3 / (k + 2)) < 0.03, "avec : 3 sur " + (k + 2) + " (" + n1 + ")");
});

test("nouveau pouvoir légendaire (it. 3538) : fêté une fois, avec le compte de la collection", () => {
  const g = new Game(freshState()); const got = []; g.on("powerNew", (e) => got.push(e));
  const all = M_powers_3538.POWERS.map((x) => x.id);
  g.S.powersSeen = Object.fromEntries(all.map((id) => [id, true]));
  for (let i = 0; i < 30; i++) g.newItem(4);
  assert.equal(got.length, 0, "tous déjà découverts : rien");
  delete g.S.powersSeen.p_sage;
  for (let i = 0; i < 2000 && !got.length; i++) g.newItem(4);
  assert.equal(got.length, 1); assert.equal(got[0].id, "p_sage"); assert.equal(got[0].n, all.length); assert.equal(got[0].total, all.length);
  for (let i = 0; i < 200; i++) g.newItem(4);
  assert.equal(got.length, 1, "une seule fois");
});

test("rang de guilde (it. 3539) : annoncé avec son nom", () => {
  const g = new Game(freshState()); const got = []; g.on("guildRank", (e) => got.push(e));
  g.S.guild = { rep: 0 }; g.S.quests.slots = [{ uid: 5, kind: "kill", goal: 1, progress: 1, stars: 3, reward: { gold: 1 } }];
  for (let i = 0; i < 40 && !got.length; i++) { g.S.quests.slots = [{ uid: 100 + i, kind: "kill", goal: 1, progress: 1, stars: 3, reward: { gold: 1 } }]; g.claimQuest(100 + i); }
  assert.ok(got.length >= 1, "un rang gagné"); assert.ok(got[0].name && typeof got[0].name === "string"); assert.ok(got[0].rank >= 1);
});

test("collection d'objets (it. 3543) : le dernier type d'un emplacement trouvé est fêté, une fois", () => {
  const { CODEX_ENTRIES } = M_codex_3543;
  const g = new Game(freshState()); const got = []; g.on("codexSlot", (e) => got.push(e.slot));
  const ws = CODEX_ENTRIES.filter((e) => e.slot === "weapon"); g.S.codex = {};
  for (const e of CODEX_ENTRIES) if (e.key !== ws[0].key) g.S.codex[e.key] = 0; // tout est trouvé sauf un type d'arme
  for (let i = 0; i < 3000 && !got.length; i++) { const it = g.newItem(0); if (it.slot !== "weapon") continue; }
  assert.deepEqual(got, ["weapon"]);
  for (let i = 0; i < 200; i++) g.newItem(0);
  assert.equal(got.filter((x) => x === "weapon").length, 1, "une seule fois");
});

test("absence (it. 3545) : les pouvoirs légendaires découverts pendant l'absence sont comptés dans le résumé", () => {
  const g = new Game(freshState()); g.S.zone = g.S.best = 30; g.S.powersSeen = {};
  const sum = g.applyOffline(8 * 3600);
  assert.equal(sum.powers, M_codex_3543.powersFound(g.S), "tous ceux trouvés pendant l'absence : " + sum.powers);
  assert.ok(typeof sum.powers === "number");
});

test("succès Chasseur de Prodigues (it. 3547) : 25 Prodigues vaincus", () => {
  const S = freshState(); (S.stats.affixesSeen ||= {}).lavish = 24;
  assert.ok(!reachedAchievements(S).includes("LAVISH_25")); assert.deepEqual(ACH_PROGRESS.LAVISH_25(S), [24, 25]);
  S.stats.affixesSeen.lavish = 25; assert.ok(reachedAchievements(S).includes("LAVISH_25"));
});

test("première victoire (it. 3548) : annoncée une seule fois par partie", () => {
  const g = new Game(freshState()); let n = 0; g.on("firstKill", () => n++);
  const kill = () => { g.R.mon = g.makeMonster(false); g.R.mon.boss = false; g.R.mode = "fight"; g.killMonster(); };
  kill(); kill(); kill(); assert.equal(n, 1);
});

test("fin d'un déferlement (it. 3555) : dite quand une série de 10 zones ou plus s'arrête, pas en dessous", () => {
  const { SURGE } = M_events_js;
  const g = new Game(freshState()); const got = []; g.on("surgeEnd", (e) => got.push(e.n));
  const zone = (dt) => { g.R.time += dt; g.surgeStep(10); };
  for (let i = 0; i < 4; i++) zone(1); zone(SURGE.gap + 5); assert.deepEqual(got, [], "4 zones : rien");
  for (let i = 0; i < 11; i++) zone(1); zone(SURGE.gap + 5); assert.deepEqual(got, [12], "12 zones puis une lente : annoncé");
  for (let i = 0; i < 10; i++) zone(1); g.heroDown(); assert.deepEqual(got, [12, 11], "défaite : annoncé aussi");
});

test("quête « déferlement » (it. 3557) : après une ascension seulement, la progression est la plus longue série", () => {
  const QT = M_quests_js.QUEST_TEMPLATES;
  const S0 = freshState(); assert.ok(!QT.surge.ok(S0), "sans ascension : pas proposée");
  const g = new Game(freshState()); g.S.prestige.count = 1; g.S.prestige.bestRun = 80; g.S.best = 30; assert.ok(QT.surge.ok(g.S));
  // (it. 3659) pendant la remontée seulement : au record de toutes les courses, ni déferlement ni pulvérisation (elles restaient bloquées)
  g.S.best = 60; assert.ok(!QT.surge.ok(g.S), "à 20 zones du record : plus de déferlement"); g.S.best = 30;
  // pulvériser : seulement quand le héros écrase sa zone (attaque ≥ 30 % des PV d'un monstre)
  const h = new Game(freshState()); h.S.prestige.count = 1; h.S.zone = 1; assert.ok(QT.smash.ok(h.S), "zone 1 : le héros écrase");
  h.S.zone = 80; assert.ok(!QT.smash.ok(h.S), "zone 80 avec un héros neuf : pas proposée");
  g.S.quests.slots = [{ uid: 7, kind: "surge", goal: 5, progress: 0, reward: { gold: 1 } }];
  const zone = (dt) => { g.R.time += dt; g.surgeStep(10); };
  for (let i = 0; i < 3; i++) zone(1); assert.equal(g.S.quests.slots[0].progress, 3);
  zone(999); assert.equal(g.S.quests.slots[0].progress, 3, "série rompue : la meilleure reste");
  for (let i = 0; i < 4; i++) zone(1); assert.equal(g.S.quests.slots[0].progress, 5);
});

test("quête Vaincre N boss sans perdre un PV (it. 4304) : pendant la remontée, après une première victoire parfaite ; avancée par une victoire parfaite", () => {
  const QT = M_quests_js.QUEST_TEMPLATES;
  const g = new Game(freshState()); g.S.prestige.count = 1; g.S.prestige.bestRun = 80; g.S.best = 30; g.S.zone = 30;
  assert.ok(!QT.flawless.ok(g.S), "aucune victoire parfaite encore");
  g.S.stats.perfectBoss = 1; assert.ok(QT.flawless.ok(g.S));
  g.S.best = 60; assert.ok(!QT.flawless.ok(g.S), "près du record : pas proposée"); g.S.best = 30;
  g.S.prestige.count = 0; assert.ok(!QT.flawless.ok(g.S), "sans ascension"); g.S.prestige.count = 1;
  g.S.quests.slots = [{ uid: 7, kind: "flawless", goal: 2, progress: 0, reward: { gold: 1 } }];
  g.R.mon = g.makeMonster(true); g.R.mode = "fight"; g.killMonster(); assert.equal(g.S.quests.slots[0].progress, 1);
  g.R.mon = g.makeMonster(true); g.R.mode = "fight"; g.R.mon.touched = true; g.killMonster(); assert.equal(g.S.quests.slots[0].progress, 1, "touché : rien");
  assert.ok(QT.flawless.text({ goal: 3 }).includes("3"));
});

test("fin d'un déferlement échu (it. 3559) : annoncée dès que le délai est dépassé, sans attendre la zone suivante", () => {
  const { SURGE } = M_events_js;
  const g = new Game(freshState()); const got = []; g.on("surgeEnd", (e) => got.push(e.n));
  for (let i = 0; i < 12; i++) { g.R.time += 1; g.surgeStep(10); }
  g.R.mode = "dead"; g.R.deadT = 999; // ni combat ni marche : le temps passe seulement
  for (let i = 0; i < (SURGE.gap + 5) * 10; i++) g.advance(0.1);
  assert.deepEqual(got, [12]); assert.equal(g.R.surge, 0);
});

test("record de déferlement (it. 3567) : fêté à la fin de la série qui le bat, pas la première fois ni sans le battre", () => {
  const g = new Game(freshState()); const got = []; g.on("surgeEnd", (e) => got.push([e.n, e.record]));
  const run = (n) => { g.R.time += 1000; for (let i = 0; i < n; i++) { g.R.time += 1; g.surgeStep(10); } };
  run(12); run(11); run(15); g.surgeEnd();
  assert.deepEqual(got, [[12, false], [11, false], [15, true]]);
  assert.equal(g.S.log.filter((l) => /(Record de déferlement|Surge record)\s?:\s15\szones/.test(String(l))).length, 1, "une ligne au Journal (it. 3568)");
  assert.equal(g.S.stats.bestSurge, 15);
});

test("quête série de critiques (it. 3823) : objectif selon le taux, progression = plus longue série depuis le tirage", () => {
  const { critChainGoal } = M_quests_js;
  assert.equal(critChainGoal(25), 4); assert.equal(critChainGoal(50), 8); assert.equal(critChainGoal(90), 38);
  assert.equal(critChainGoal(0), 4, "taux minuscule : borné à 25 %"); assert.equal(critChainGoal(100), 60, "taux à 100 % : borné à 95 %");
  const g = new Game(freshState());
  g.S.quests.slots = [{ uid: 1, kind: "critchain", goal: 5, progress: 0, stars: 1, reward: { gold: 10 } }];
  for (const c of [true, true, true, false, true, true, true, true]) g.critChainStep(c);
  assert.equal(g.S.quests.slots[0].progress, 4, "plus longue série (4), pas la somme");
  g.critChainStep(true);
  assert.ok(g.S.quests.slots[0].progress >= 5, "série de 5 : objectif atteint");
});

test("série de critiques (it. 3823) : un critique garanti (Œil du faucon) ne compte pas et ne casse pas la série", () => {
  const g = new Game(freshState()); const hs = { ...g.stats(), iai: 0, combo: 0, execute: 0, firstStrike: 0, bossDmg: 0, poison: 0, burn: 0, lifesteal: 0, chainCrit: 0 };
  const m = () => Object.assign(g.makeMonster(false), { hp: 1e15, max: 1e15, mech: null, affix: null, shell: 0, phaseT: 0, dodgeT: 0 });
  g.R.eclipse = 0; g.R.critChain = 5; g.R.events.hawkeye = 30;
  for (let i = 0; i < 6; i++) g.heroStrike(m(), hs, false, false);
  assert.equal(g.R.critChain, 5, "pendant l'Œil du faucon : série inchangée");
  g.R.events.hawkeye = 0;
  g.heroStrike(m(), { ...hs, crit: 100 }, false, false);
  assert.equal(g.R.critChain, 6, "critique tiré au hasard ensuite : la série reprend");
  g.heroStrike(m(), { ...hs, crit: 0 }, false, false);
  assert.equal(g.R.critChain, 0, "coup ordinaire : remise à zéro");
});

test("série de critiques (it. 3912) : un record battu entre deux paliers est fêté quand la série se brise", () => {
  const g = new Game(freshState()); const seen = []; g.on("critChain", (e) => seen.push(e.n));
  g.S.stats.critChain = 30; g.R.time = 1000;
  for (let i = 0; i < 37; i++) g.critChainStep(true);
  assert.deepEqual(seen, [], "31 à 37 : aucun palier, rien pendant la série");
  g.critChainStep(false);
  assert.deepEqual(seen, [37], "la série se brise : son total est fêté comme record");
  assert(g.S.log.some((l) => /×37/.test(l.t ?? l.text ?? l)), "(it. 3915) et inscrit au Journal");
  g.R.time += 100;
  for (let i = 0; i < 12; i++) g.critChainStep(true);
  g.critChainStep(false);
  assert.deepEqual(seen, [37], "série qui ne bat pas le record : rien");
  g.R.time += 100; g.S.stats.critChain = 15;
  for (let i = 0; i < 20; i++) g.critChainStep(true);
  g.critChainStep(false);
  assert.deepEqual(seen, [37, 20], "fin sur un palier (20) : déjà fêté en route, pas deux fois");
});

test("Lame en cascade (it. 3832) : un critique gagne 3 % par critique déjà enchaîné, 10 au plus", () => {
  assert.ok(POWER_INDEX.p_cascade && POWER_INDEX.p_cascade.eff.chainCrit === 3);
  const g = new Game(freshState()); const it = g.newItem(4); it.power = "p_cascade"; g.S.equip[it.slot] = it; g.invalidateStats();
  const hs = g.stats(); assert.equal(hs.chainCrit, 3);
  const hit = (chain) => { const m = Object.assign(g.makeMonster(false), { hp: 1e15, max: 1e15, mech: null, affix: null, shell: 0, phaseT: 0, dodgeT: 0 });
    g.R.critChain = chain; g.R.events.hawkeye = 30; g.R.eclipse = 0; let d = 0; const h = ({ dmg }) => { d = dmg; };
    g.on("heroAttack", h); g.heroStrike(m, { ...hs, iai: 0, combo: 0, execute: 0, firstStrike: 0, bossDmg: 0, poison: 0, burn: 0, lifesteal: 0 }, false, false); return d; };
  const avg = (c) => { let t = 0; for (let i = 0; i < 300; i++) t += hit(c); return t / 300; }; // ±10 % d'un coup à l'autre
  const base = avg(0), ten = avg(10), twenty = avg(20);
  assert.ok(ten / base > 1.2 && ten / base < 1.4, "10 enchaînés : ≈ +30 % (" + (ten / base).toFixed(2) + ")");
  assert.ok(twenty / base < 1.4, "plafonné à 10 (" + (twenty / base).toFixed(2) + ")");
});

test("série de critiques (it. 3814) : record retenu, fêté aux paliers seulement, remis à zéro par un coup ordinaire", () => {
  const g = new Game(freshState()); const seen = []; g.on("critChain", ({ n }) => seen.push(n));
  for (const c of [true, true, false, true, true, true, true, false, true, true, true]) g.critChainStep(c);
  assert.equal(g.S.stats.critChain, 4, "meilleure série : 4");
  assert.deepEqual(seen, [3], "fêtée à 3 (palier), pas à 4 ni à la série suivante de 3 (pas un record)");
  assert.equal(g.R.critChain, 3, "série en cours");
  g.critChainStep(true); g.critChainStep(true);
  assert.deepEqual(seen, [3], "palier 5 franchi moins de 15 s après l'annonce précédente : record retenu, pas d'annonce (it. 3815)");
  assert.equal(g.S.stats.critChain, 5);
  g.R.time += 20;
  for (let i = 0; i < 8; i++) g.critChainStep(true);
  assert.deepEqual(seen, [3, 10], "palier 10 annoncé 20 s plus tard");
  assert.equal(g.S.stats.critChain, 13);
  // (it. 3884) fin d'une série de 15 ou plus : annoncée avec son total ; une série plus courte, non
  { const h = new Game(freshState()); const ends = []; h.on("critChainEnd", ({ n }) => ends.push(n));
    for (let i = 0; i < 14; i++) h.critChainStep(true); h.critChainStep(false);
    for (let i = 0; i < 16; i++) h.critChainStep(true); h.critChainStep(false);
    assert.deepEqual(ends, [16], "seule la série de 16 est annoncée"); }
  // (it. 3817) sauvegarde abîmée : une valeur infinie ou illisible ne bloque pas le record
  for (const bad of [Infinity, "abc", -4]) { const h = new Game(freshState()); h.S.stats.critChain = bad; h.critChainStep(true); assert.equal(h.S.stats.critChain, 1, String(bad)); }
});

test("prime de record (it. 3802) : un coffre à chaque record de zone multiple de 10", () => {
  const g = new Game(freshState()); let chests = 0; g.on("chest", () => chests++);
  g.S.autoAdvance = true; g.S.zone = 9; g.S.best = 9;
  g.R.mon = Object.assign(g.makeMonster(true), { hp: 0 }); g.R.mode = "fight"; g.S.kills = g.lineup().length; g.killMonster();
  assert.equal(g.S.zone, 10, "zone franchie"); assert.equal(chests, 1, "un coffre");
  g.S.zone = 10; g.S.best = 12; g.R.mon = Object.assign(g.makeMonster(true), { hp: 0 }); g.R.mode = "fight"; g.killMonster();
  assert.equal(chests, 1, "pas de record (zone 11 déjà atteinte) : pas de coffre");
  // (it. 3839) grand palier : coffre doré
  let goldenSeen = 0; g.on("chest", (c) => { if (c && c.golden) goldenSeen++; });
  g.S.stats.chests = 5; g.S.stats.chestsSinceGolden = 0;
  g.S.zone = 49; g.S.best = 49; g.R.mon = Object.assign(g.makeMonster(true), { hp: 0 }); g.R.mode = "fight"; g.S.kills = g.lineup().length; g.killMonster();
  assert.equal(g.S.zone, 50); assert.equal(goldenSeen, 1, "prime de la zone 50 : coffre doré");
  assert.equal(g.S.stats.recordPrizes, 2, "(it. 3862) primes de record comptées (zones 10 et 50)");
});

test("Paon (it. 3790) : au niveau 10, chatoyants deux fois plus fréquents", () => {
  const g = new Game(freshState()); g.S.quests.slots = []; const base = g.shimmerChance();
  g.S.pets.owned.peacock = { lvl: 10, xp: 0 }; g.S.pets.active = "peacock"; g.invalidateStats();
  assert.equal(g.stats().shimmer, 100); assert.ok(Math.abs(g.shimmerChance() - base * 2) < 1e-12);
});

test("Lévrier (it. 3562) : au niveau 10, +30 % de délai de déferlement et +10 % de vitesse de déplacement", () => {
  const g = new Game(freshState());
  g.S.pets.owned.greyhound = { lvl: 10, xp: 0 }; g.S.pets.active = "greyhound"; g.invalidateStats();
  assert.equal(g.stats().surge, 30);
  const base = new Game(freshState()); assert.ok(g.stats().moveSpd >= base.stats().moveSpd + 10);
});

test("grosse pépite (it. 3469) : NUGGET.bigMul fois l'or d'une pépite ordinaire, annoncée comme grosse", () => {
  const { NUGGET } = M_events_js;
  const g = new Game(freshState()); const got = []; g.on("nuggetCaught", (e) => got.push(e));
  g.R.nugget = { t: 5 }; let g0 = g.S.gold; g.catchNugget(); const small = g.S.gold - g0;
  g.R.nugget = { t: 5, big: true }; g0 = g.S.gold; g.catchNugget(); const big = g.S.gold - g0;
  assert.ok(Math.abs(big / small - NUGGET.bigMul) < 0.01, big + " / " + small);
  assert.deepEqual(got.map((e) => !!e.big), [false, true]);
  // tirage : environ 1 pépite sur bigOneIn
  let n = 0; for (let i = 0; i < 2000; i++) { g.R.nugget = null; g.R.mode = "fight"; g.R.nuggetT = 0.001; g.tickEvents(0.01); if (g.R.nugget?.big) n++; }
  assert.ok(n > 100 && n < 320, "≈ 1 sur " + NUGGET.bigOneIn + " : " + n);
});

test("collection parfaite (it. 3472) : un ✦ par type trouvé parfait, +0,5 % de PV chacun, gardé à l'ascension et à la migration", () => {
  const { codexRecord, codexEffects, perfectFound, CODEX_ENTRIES } = M_codex_js;
  const S = freshState(); S.codexPerfect = {};
  const e = CODEX_ENTRIES[0], it = { slot: e.slot, base: e.key, r: 1, perfect: true, st: {} };
  const hp0 = codexEffects(S).hpPct || 0;
  assert.ok(codexRecord(S, it)); assert.equal(perfectFound(S), 1);
  assert.ok(Math.abs((codexEffects(S).hpPct || 0) - hp0 - 0.5) < 1e-9);
  assert.equal(codexRecord(S, it), false, "même type, déjà parfait : rien de neuf");
  // ancienne sauvegarde sans codexPerfect : les objets parfaits possédés y entrent
  const old = JSON.parse(JSON.stringify(S)); delete old.codexPerfect; old.bag = [{ ...it, id: 999 }];
  const m = migrate(old); assert.ok(m && m.codexPerfect[e.key]);
});

test("quête « Trouver un objet parfait » (it. 3475) : avance quand un objet parfait tombe, proposée seulement après un premier", () => {
  const { QUEST_TEMPLATES } = M_quests_js; const g = new Game(freshState());
  g.S.stats.perfects = 0; assert.ok(!QUEST_TEMPLATES.perfect.ok(g.S));
  const q = { kind: "perfect", goal: 1, progress: 0, reward: { gold: 1 } }; g.S.quests.slots = [q];
  for (let i = 0; i < 2000 && !q.progress; i++) g.newItem(0);
  assert.equal(q.progress, 1); assert.ok(QUEST_TEMPLATES.perfect.ok(g.S));
});

test("gain de puissance à l'équipement (it. 3422) : annoncé dès +1 %, pas pour un objet moins bon", () => {
  const g = new Game(freshState()); const got = []; g.on("powerUp", ({ pct }) => got.push(pct));
  const slot = "weapon"; const cur = g.S.equip[slot];
  const strong = g.newItem(4, Math.max(1, g.S.best + 20), true); strong.slot = slot; g.S.bag.push(strong); g.equip(strong, true);
  if (got.length) assert.ok(got[0] >= 1, "pourcentage : " + got[0]);
  const weak = g.newItem(0, 1, true); weak.slot = slot; weak.r = 0; g.S.bag.push(weak); const n = got.length; g.equip(weak, true);
  assert.equal(got.length, n, "objet moins bon : rien");
});

test("record de coup (it. 3409) : célébré au-delà de +25 %, une fois par minute au plus", () => {
  const g = new Game(freshState()); let n = 0; g.on("hitRecord", () => n++);
  g.S.stats.maxHit = 1000; g.R.time = 100;
  g.noteHit(1100); assert.equal(n, 0, "+10 % : record gardé, pas de fête"); assert.equal(g.S.stats.maxHit, 1100);
  g.noteHit(2000); assert.equal(n, 1, "+82 % : fêté");
  g.R.time = 130; g.noteHit(5000); assert.equal(n, 1, "30 s plus tard : pas encore"); assert.equal(g.S.stats.maxHit, 5000);
  g.R.time = 200; g.noteHit(9000); assert.equal(n, 2, "une minute plus tard : fêté");
  const h = new Game(freshState()); let k = 0; h.on("hitRecord", () => k++); h.S.stats.maxHit = 0; h.noteHit(50); assert.equal(k, 0, "tout premier coup : rien");
});

test("série de victoires (it. 3406) : paliers annoncés, bonus d'or plafonné, remise à zéro quand le héros tombe", () => {
  const { streakGold } = M_events_js;
  assert.equal(streakGold(9), 0); assert.equal(streakGold(10), 1); assert.equal(streakGold(250), 25); assert.equal(streakGold(9999), 30);
  const g = new Game(freshState()); const seen = []; g.on("streak", ({ n }) => seen.push(n));
  for (let i = 0; i < 30; i++) { g.R.mon = g.makeMonster(false); g.R.mon.boss = false; g.R.mode = "fight"; g.killMonster(); }
  assert.deepEqual(seen, [10, 25]); assert.equal(g.R.winStreak, 30); assert.ok(g.S.stats.bestStreak >= 30);
  // (it. 3419) palier de 50 : un coffre au trésor
  let chests = 0; g.on("chest", () => chests++);
  for (let i = 0; i < 20; i++) { g.R.mon = g.makeMonster(false); g.R.mon.boss = false; g.R.mode = "fight"; g.killMonster(); }
  assert.ok(chests >= 1, "coffre au palier de 50 : " + chests);
  let lost = 0; g.on("streakLost", ({ n }) => (lost = n)); g.heroDown();
  assert.equal(lost, 50, "série perdue annoncée"); assert.equal(g.R.winStreak, 0);
});

test("clés de traduction : aucun trou dans la liste (it. 3428 : une double virgule décalait toutes les clés suivantes d'un cran)", () => {
  const holes = []; for (let i = 0; i < I18N_KEYS.length; i++) if (!(i in I18N_KEYS) || typeof I18N_KEYS[i] !== "string") holes.push(i);
  assert.deepEqual(holes, []);
});

test("Jackpot (it. 3404) : une victoire sur 250 rapporte 20 fois son or, jamais sur un boss ; compté et annoncé", () => {
  const { JACKPOT } = M_events_js;
  const g = new Game(freshState()); let jp = 0, n = 0; g.on("jackpot", () => jp++);
  for (let i = 0; i < 3000; i++) { g.R.mon = g.makeMonster(false); g.R.mon.boss = false; g.R.mon.poupouce = false; g.R.mode = "fight"; g.killMonster(); n++; }
  assert.ok(jp >= 3 && jp <= 30, "jackpots sur 3000 victoires : " + jp);
  assert.equal(g.S.stats.jackpots, jp);
  assert.equal(JACKPOT.mul, 20);
});

test("quête « Dépenser N or » (it. 3387) : avance avec les achats et la forge", () => {
  const g = new Game(freshState()); g.S.gold = 1e9;
  const q = { kind: "spend", goal: 5000, progress: 0, reward: { gold: 1 } }; g.S.quests.slots = [q];
  assert.ok(g.pay(1200)); assert.equal(q.progress, 1200);
  assert.ok(g.S.stats.spent >= 1200, "succès « Grand dépensier » : compte (it. 3393)");
  const it = g.newItem(0, 1, true); it.plus = 0; const c0 = q.progress; assert.ok(g.forge(it)); assert.ok(q.progress > c0, "forge comptée");
});

test("boss Ignifugé (it. 3383) : brûlure et poison à moitié", () => {
  const run = (mech) => {
    const g = new Game(freshState()); g.R.mode = "fight";
    const m = g.makeMonster(false); m.elite = false; m.affix = null; m.mech = mech; m.hp = m.max = 1e9; m.atk = 0;
    m.burnT = 10; m.burnDps = 1000; g.R.mon = m; g.R.hp = 1e12;
    const hp0 = m.hp; g.R.heroAtkT = 1e9; g.step(0.1); return hp0 - m.hp;
  };
  const plain = run([]), fp = run(["fireproof"]);
  assert.ok(plain > 0 && fp > 0 && fp < plain, "moins de brûlure : " + plain + " / " + fp);
});

test("Contremaître (it. 3376) : achète l'amélioration d'atelier la moins chère sous un dixième de l'or ; option ; absence", () => {
  const g = new Game(freshState()); g.S.unlocks.foreman = true; g.S.workshop = {};
  g.S.gold = 1; assert.equal(g.autoWorkshop({ force: true }), 0, "pas assez d'or : rien");
  g.S.gold = 1e12; const n = g.autoWorkshop({ force: true });
  assert.ok(n >= 1 && n <= 3, "1 à 3 niveaux : " + n);
  assert.ok(Object.values(g.S.workshop).reduce((a, b) => a + b, 0) === n);
  assert.equal(g.autoWorkshop(), 0, "au plus une fois par minute");
  g.S.settings.autoWorkshop = false; assert.equal(g.autoWorkshop({ force: true }), 0, "option décochée");
  const h = new Game(freshState()); h.S.workshop = {}; h.S.gold = 1e12; assert.equal(h.autoWorkshop({ force: true }), 0, "sans le déblocage : rien");
});

test("Forge céleste (it. 3361) : les objets trouvés au combat arrivent forgés +2 ; bilan", () => {
  const g = new Game(freshState());
  g.S.autoSell = {}; g.S.bag = [];
  g.startEvent("skyforge");
  const dropped = []; g.on("loot", ({ item, mon }) => { if (mon) dropped.push(item); });
  for (let i = 0; i < 30; i++) { g.R.mon = g.makeMonster(false); g.R.events.skyforge = 30; g.R.events.bounty = 30; g.killMonster(); }
  // (it. 3404) le butin des combats seulement (un objet ôté, un coffre… peuvent aussi entrer dans le sac)
  const ps = dropped.map((it) => it.plus || 0);
  assert.ok(ps.length >= 10, "objets trouvés : " + ps.length);
  assert.ok(ps.every((p) => p >= 2), "forges : " + ps.join(","));
  const ln = g.eventReport("skyforge"); assert.ok(ln && /forged/.test(ln), "bilan : " + ln);
});

test("collection des chatoyants : +2 % d'or par espèce, pour toujours (it. 3739)", () => {
  const S = freshState(); const g0 = bestiaryEffects(S).gold || 0;
  const ks = Object.keys(MONSTERS);
  S.stats.shimmerSeen = { [ks[0]]: 3, [ks[1]]: 1, inconnu: 5 };
  assert.equal((bestiaryEffects(S).gold || 0) - g0, 2 * SHIMMER_BONUS.gold, "deux espèces connues comptent, l'inconnue non");
  S.stats.shimmerSeen = "abîmé"; assert.equal(bestiaryEffects(S).gold || 0, g0);
  const g = new Game(freshState()); const before = heroStats(g.S).gold || 0;
  g.R.mon = Object.assign(g.makeMonster(false), { shimmer: true }); g.R.mode = "fight"; g.killMonster();
  assert.equal((heroStats(g.S).gold || 0) - before, SHIMMER_BONUS.gold, "première espèce : bonus aussitôt");
});

test("Aurore chatoyante (it. 3734) : un monstre sur dix chatoyant, jamais une élite ; bilan", () => {
  const g = new Game(freshState()); g.S.quests.slots = [];
  g.startEvent("shimmerstorm"); g.R.events.shimmerstorm = 30;
  let n = 0, elites = 0;
  for (let i = 0; i < 2000; i++) { g.R.lineup = null; const m = g.makeMonster(false); if (m.shimmer) { n++; if (m.elite) elites++; } }
  assert.ok(n > 120 && n < 300, "≈ 1 sur 10 : " + n); assert.equal(elites, 0);
  g.R.mon = Object.assign(g.makeMonster(false), { shimmer: true }); g.R.mode = "fight"; g.killMonster();
  const ln = g.eventReport("shimmerstorm"); assert.ok(ln && /shimmering/.test(ln), "bilan : " + ln);
});

test("Battue (it. 3576) : victoire comptée trois fois au Bestiaire ; un palier sauté (8 → 11) est fêté quand même ; bilan", () => {
  const g = new Game(freshState()); const tiers = []; g.on("bestiaryTier", (e) => tiers.push(e.n));
  g.startEvent("greathunt");
  g.R.mon = g.makeMonster(false); const type = g.R.mon.type; g.S.bestiary[type] = 8; g.R.events.greathunt = 30; g.killMonster();
  assert.equal(g.S.bestiary[type], 11);
  assert.deepEqual(tiers, [10]);
  const ln = g.eventReport("greathunt"); assert.ok(ln && /Bestiary/.test(ln), "bilan : " + ln);
});

test("forge au maximum (it. 3579) : fêtée une fois, au passage à +10", () => {
  const g = new Game(freshState()); const got = []; g.on("forgeMax", (e) => got.push(e.name));
  const it = { ...g.newItem(0, "weapon"), plus: 8 }; g.S.bag = [it]; g.S.gold = 1e30;
  assert.ok(g.forge(it)); assert.equal(got.length, 0);
  assert.ok(g.forge(it)); assert.equal(it.plus, 10); assert.equal(got.length, 1);
  assert.ok(!g.forge(it)); assert.equal(got.length, 1);
});

test("succès Maître de l’enclume (it. 3582) : 10 objets forgés jusqu’à +10, comptés par la forge", () => {
  const g = new Game(freshState()); g.S.gold = 1e30;
  for (let i = 0; i < 10; i++) { const it = { ...g.newItem(0, "weapon"), plus: 9 }; g.S.bag = [it]; assert.ok(g.forge(it)); }
  assert.equal(g.S.stats.forgeMax, 10); assert.ok(reachedAchievements(g.S).includes("FORGE_MAX_10"));
  g.S.stats.forgeMax = 9; assert.deepEqual(ACH_PROGRESS.FORGE_MAX_10(g.S), [9, 10]); assert.ok(!reachedAchievements(g.S).includes("FORGE_MAX_10"));
});

test("Marteau du maître (it. 3584) : un objet trouvé sur quatre environ arrive forgé d’un cran de plus", () => {
  const g = new Game(freshState()); g.S.autoSell = {};
  const it = g.newItem(4); it.power = "p_anvil"; g.S.equip[it.slot] = it; g.invalidateStats();
  assert.equal(g.stats().preforge, 25);
  const got = []; g.on("loot", ({ item, mon }) => { if (mon) got.push(item.plus || 0); });
  for (let i = 0; i < 400; i++) { g.S.bag = []; g.R.mon = g.makeMonster(false); g.R.events.bounty = 30; g.killMonster(); }
  const up = got.filter((p) => p >= 1).length / got.length;
  assert.ok(got.length > 300 && up > 0.15 && up < 0.4, "part forgée : " + up.toFixed(2) + " sur " + got.length);
});

test("quête « forger jusqu’à +10 » (it. 3599) : après un premier +10 ; avancée par la forge et par la forge automatique", () => {
  const { QUEST_TEMPLATES: QUEST_KINDS } = M_quests_js_3599;
  const g = new Game(freshState()); g.S.gold = 1e30;
  assert.ok(!QUEST_KINDS.forgemax.ok(g.S)); g.S.stats.forgeMax = 1; assert.ok(QUEST_KINDS.forgemax.ok(g.S));
  g.S.quests.slots = [{ kind: "forgemax", goal: 1, progress: 0, reward: { gold: 1 } }];
  const it = { ...g.newItem(0, "weapon"), plus: 9 }; g.S.bag = [it]; assert.ok(g.forge(it));
  assert.equal(g.S.quests.slots[0].progress, 1); assert.equal(g.S.stats.forgeMax, 2);
  // forge automatique (Maître de forge) : comptée et fêtée aussi
  const h = new Game(freshState()); h.S.gold = 1e30; h.S.unlocks.masterForge = true; h.S.settings.autoForge = true; let got = 0; h.on("forgeMax", () => got++);
  for (const k of Object.keys(h.S.equip)) h.S.equip[k] = null;
  const w = { ...h.newItem(0), plus: 9 }; h.S.equip[w.slot] = w; h.invalidateStats();
  h.autoForge(); assert.equal(w.plus, 10); assert.equal(got, 1); assert.equal(h.S.stats.forgeMax, 1);
});

test("Fugitif (it. 3604) : s’enfuit après 15 s de combat sans butin ; vaincu à temps, objet rare ou mieux", () => {
  const g = new Game(freshState()); let fled = 0; g.on("flee", () => fled++);
  g.R.lineup = [{ type: "slime", elite: true, champion: false, affix: "fugitive" }]; g.R.lineupZone = g.S.zone; g.S.kills = 0;
  const m = g.makeMonster(false); assert.equal(m.affix, "fugitive"); assert.ok(m.fleeT > 14 && m.fleeT <= 15, "fleeT " + m.fleeT);
  m.hp = m.max = 1e30; g.R.mon = m; g.R.mode = "fight";
  let soon = 0; g.on("fleeSoon", () => soon++);
  for (let i = 0; i < 170 && fled === 0; i++) g.advance(0.1);
  assert.equal(fled, 1, "enfui"); assert.equal(soon, 1, "prévenu une fois (it. 3605)"); assert.equal(g.R.mon, null);
  const h = new Game(freshState()); h.S.autoSell = {}; h.S.bag = []; const got = []; h.on("loot", ({ item, mon }) => { if (mon) got.push(item.r); });
  const k = h.makeMonster(false); Object.assign(k, { elite: true, affix: "fugitive", fleeT: 15 }); h.R.mon = k; h.killMonster();
  assert.ok(got.length === 1 && got[0] >= 2, "butin : " + got.join(","));
});

test("coup démesuré (it. 3650) : pulvérisé à ≥ 10 fois les PV max, anéanti à ≥ 100 ; jamais un boss", () => {
  const g = new Game(freshState()); const seen = []; g.on("kill", ({ smash }) => seen.push(smash));
  const kill = (hp, boss = false) => { const m = g.makeMonster(boss); m.max = 100; m.hp = hp; g.R.mon = m; g.R.mode = "fight"; g.killMonster(); return g.R.corpse && g.R.corpse.smash; };
  assert.equal(kill(-500), 0, "5 fois : rien"); assert.equal(kill(-1000), 1, "10 fois : pulvérisé"); assert.equal(kill(-10000), 2, "100 fois : anéanti");
  assert.deepEqual(seen, [0, 1, 2]); assert.equal(g.S.stats.smashes, 2); assert.equal(g.S.stats.annihilations, 1);
  assert.equal(OVERKILL.smash, 10); assert.equal(OVERKILL.annihilate, 100);
  // (it. 3657) record : le plus gros dépassement est gardé ; fêté seulement quand un anéantissement bat un record d'au moins ×100
  assert.equal(g.S.stats.bestOverkill, 100); let recs = []; g.on("overkillRecord", ({ x }) => recs.push(x));
  kill(-50000); assert.deepEqual(recs, [500], "×500 bat ×100"); kill(-20000); assert.deepEqual(recs, [500], "×200 ne bat pas"); assert.equal(g.S.stats.bestOverkill, 500);
  const f = new Game(freshState()); let fr = 0; f.on("overkillRecord", () => fr++); const m1 = f.makeMonster(false); m1.max = 100; m1.hp = -30000; f.R.mon = m1; f.R.mode = "fight"; f.killMonster();
  assert.equal(fr, 0, "le tout premier anéantissement n'est pas un record fêté"); assert.equal(f.S.stats.bestOverkill, 300);
  const b = new Game(freshState()); let bs = -1; b.on("kill", ({ smash }) => { bs = smash; });
  const m = b.makeMonster(true); m.max = 100; m.hp = -1e6; b.R.mon = m; b.R.mode = "fight"; b.killMonster();
  assert.equal(bs, 0, "un boss n'est jamais pulvérisé"); assert.ok(!b.S.stats.smashes);
});

test("quête « paliers du Bestiaire » (it. 3660) : seulement si deux espèces des zones proches sont près d'un palier", () => {
  const QT = M_quests_js.QUEST_TEMPLATES, { beastTiersNear } = M_quests_js;
  const S = freshState(); S.zone = 5; const near = [...new Set([5, 6, 7, 8].flatMap((z) => zoneDef(z).monsters))];
  S.bestiary = {}; for (const k of near) S.bestiary[k] = 10000; // tous les paliers franchis près d'ici
  assert.equal(beastTiersNear(S), 0); assert.ok(!QT.beast.ok(S), "tous les paliers finis : pas proposée");
  S.bestiary[near[1]] = 950; assert.ok(!QT.beast.ok(S), "une seule espèce proche : pas encore");
  S.bestiary[near[2]] = 60; assert.equal(beastTiersNear(S), 2); assert.ok(QT.beast.ok(S), "deux espèces à 100 au plus d'un palier");
});

test("coffre doré (it. 3664) : un coffre sur 15, cinq fois l'or, trois potions, objet épique ou mieux", () => {
  const g = new Game(freshState()); g.S.autoSell = {}; let golden = 0, plain = 0, gG = 0, gP = 0, bad = 0, ev = 0;
  g.on("chest", (e) => { if (e.golden) ev++; });
  for (let i = 0; i < 600; i++) {
    g.S.bag = []; g.S.potions = 0; const r = g.openChest(); const potions = g.S.potions;
    if (g.S.stats.goldenChests > golden) { golden++; gG = r.gold; if (r.item.r < 3) bad++; if (potions !== 3) bad++; } else { plain++; gP = r.gold; if (potions !== 1) bad++; }
  }
  assert.ok(golden >= 20 && golden <= 70, "dorés : " + golden + " sur 600"); assert.equal(bad, 0); assert.equal(ev, golden, "annoncés");
  assert.ok(Math.abs(gG / gP - 5) < 0.01, "cinq fois l'or : " + gG / gP);
});

test("coffre doré (it. 3676) : garanti au 25e coffre sans coffre doré, échéance affichée", () => {
  const keep = GOLDEN_CHEST.chance; GOLDEN_CHEST.chance = 0;
  try {
    const g = new Game(freshState()); g.S.autoSell = {}; g.S.bag = []; g.openChest(); // le premier : doré
    assert.equal(g.S.stats.goldenChests, 1); assert.equal(goldenChestIn(g.S), 25);
    for (let i = 0; i < 24; i++) { g.S.bag = []; g.openChest(); } assert.equal(g.S.stats.goldenChests, 1, "24 ordinaires"); assert.equal(goldenChestIn(g.S), 1);
    g.S.bag = []; g.openChest(); assert.equal(g.S.stats.goldenChests, 2, "le 25e est doré"); assert.equal(goldenChestIn(g.S), 25);
  } finally { GOLDEN_CHEST.chance = keep; }
});

test("coffre doré (it. 3674) : le tout premier coffre d'une partie est toujours doré", () => {
  for (let i = 0; i < 5; i++) { const g = new Game(freshState()); g.S.autoSell = {}; const r = g.openChest(); assert.equal(g.S.stats.goldenChests, 1, "premier coffre doré"); assert.ok(r.item.r >= 3); }
});

test("coffre doré (it. 3665) : ceux trouvés pendant l'absence sont comptés dans le résumé", () => {
  const keep = GOLDEN_CHEST.chance; GOLDEN_CHEST.chance = 1;
  try {
    // (it. 3700) indépendant du tirage : des absences jusqu'à trouver des coffres (les chatoyants ont décalé la suite aléatoire)
    let sum = null; for (let i = 0; i < 8 && !(sum && sum.chests > 0); i++) { const S = freshState(); S.best = S.zone = 30; S.lvl = 200; sum = new Game(S).applyOffline(12 * 3600); }
    assert.ok(sum.chests > 0, "des coffres en 12 h : " + sum.chests); assert.equal(sum.goldenChests, sum.chests, "tous dorés ici");
  } finally { GOLDEN_CHEST.chance = keep; }
});

test("succès Œil chatoyant (it. 3689) : 10 espèces vaincues en chatoyant", () => {
  const S = freshState(); S.stats.shimmerSeen = Object.fromEntries(Object.keys(MONSTERS).slice(0, 9).map((k) => [k, 3]));
  assert.ok(!reachedAchievements(S).includes("SHIMMER_10")); assert.deepEqual(ACH_PROGRESS.SHIMMER_10(S), [9, 10]);
  S.stats.shimmerSeen[Object.keys(MONSTERS)[9]] = 1; assert.ok(reachedAchievements(S).includes("SHIMMER_10"));
  S.stats.shimmerSeen = "abîmé"; assert.deepEqual(ACH_PROGRESS.SHIMMER_10(S), [0, 10], "sauvegarde abîmée : 0");
  // (it. 3749) Prisme vivant : 25 espèces
  S.stats.shimmerSeen = Object.fromEntries(Object.keys(MONSTERS).slice(0, 24).map((k) => [k, 1]));
  assert.ok(!reachedAchievements(S).includes("SHIMMER_25")); assert.deepEqual(ACH_PROGRESS.SHIMMER_25(S), [24, 25]);
  S.stats.shimmerSeen[Object.keys(MONSTERS)[24]] = 1; assert.ok(reachedAchievements(S).includes("SHIMMER_25"));
});

test("succès Trésor doré (it. 3668) : un premier coffre doré", () => {
  const S = freshState(); assert.ok(!reachedAchievements(S).includes("GOLDEN_CHEST"));
  S.stats.goldenChests = 1; assert.ok(reachedAchievements(S).includes("GOLDEN_CHEST"));
  // (it. 3716) Orfèvre : 5 coffres dorés, progression lisible et sauvegarde abîmée tolérée
  assert.ok(!reachedAchievements(S).includes("GOLDEN_CHESTS_5")); assert.deepEqual(ACH_PROGRESS.GOLDEN_CHESTS_5(S), [1, 5]);
  S.stats.goldenChests = 5; assert.ok(reachedAchievements(S).includes("GOLDEN_CHESTS_5"));
  S.stats.goldenChests = "abîmé"; assert.deepEqual(ACH_PROGRESS.GOLDEN_CHESTS_5(S), [0, 5]);
  // (it. 3819) Déluge critique : 20 critiques d'affilée
  S.stats.critChain = 19; assert.ok(!reachedAchievements(S).includes("CRIT_CHAIN_20")); assert.deepEqual(ACH_PROGRESS.CRIT_CHAIN_20(S), [19, 20]);
  S.stats.critChain = 20; assert.ok(reachedAchievements(S).includes("CRIT_CHAIN_20"));
  S.stats.critChain = Infinity; assert.deepEqual(ACH_PROGRESS.CRIT_CHAIN_20(S), [0, 20]);
  // (it. 3907) Tempête critique : 50 d'affilée
  S.stats.critChain = 49; assert.ok(!reachedAchievements(S).includes("CRIT_CHAIN_50")); assert.deepEqual(ACH_PROGRESS.CRIT_CHAIN_50(S), [49, 50]);
  S.stats.critChain = 50; assert.ok(reachedAchievements(S).includes("CRIT_CHAIN_50"));
});

test("monstre chatoyant (it. 3686) : dix fois l'or, compté et collectionné par espèce ; jamais une élite", () => {
  const mk = (shimmer, elite = false) => { const g = new Game(freshState()); g.R.lineup = [{ type: "slime", elite, champion: false, shimmer }]; g.R.lineupZone = g.S.zone; g.S.kills = 0; return { g, m: g.makeMonster(false) }; };
  const a = mk(false), b = mk(true), c = mk(true, true);
  assert.ok(!a.m.shimmer && b.m.shimmer && !c.m.shimmer, "élite jamais chatoyante"); assert.ok(Math.abs(b.m.gold / a.m.gold - SHIMMER.gold) < 0.01);
  const firsts = []; b.g.on("shimmer", (e) => firsts.push(e.first));
  b.g.R.mon = b.m; b.g.R.mode = "fight"; b.g.killMonster();
  const m2 = Object.assign(b.g.makeMonster(false), { shimmer: true, type: "slime" }); b.g.R.mon = m2; b.g.R.mode = "fight"; b.g.killMonster();
  assert.equal(b.g.S.stats.shimmers, 2); assert.equal(b.g.S.stats.shimmerSeen.slime, 2); assert.deepEqual(firsts, [true, false], "nouvelle espèce annoncée une fois");
});

test("monstres chatoyants pendant l'absence (it. 3700) : comptés, collection, nouvelles espèces dans le résumé", () => {
  const keep = SHIMMER.chance; SHIMMER.chance = 0.05;
  try {
    const S = freshState(); S.best = S.zone = 30; S.lvl = 200; const g = new Game(S); const sum = g.applyOffline(4 * 3600);
    assert.ok(sum.shimmers > 0, "des chatoyants : " + sum.shimmers); assert.equal(g.S.stats.shimmers, sum.shimmers);
    const kinds = Object.keys(g.S.stats.shimmerSeen).length; assert.ok(sum.shimmersNew >= 1 && sum.shimmersNew === kinds, "nouvelles espèces " + sum.shimmersNew + " / " + kinds);
  } finally { SHIMMER.chance = keep; }
});

test("isQuestTarget (it. 3757) : élite de la sorte demandée, quête non finie", () => {
  const S = freshState(); S.quests.slots = [{ uid: 1, kind: "prey", type: "frosty", goal: 2, progress: 0 }];
  assert.equal(isQuestTarget(S, { elite: true, affix: "frosty" }), true);
  assert.equal(isQuestTarget(S, { elite: true, affix: "fast" }), false);
  assert.equal(isQuestTarget(S, { elite: false }), false);
  S.quests.slots[0].progress = 2; assert.equal(isQuestTarget(S, { elite: true, affix: "frosty" }), false, "quête accomplie");
  S.quests.slots = "abîmé"; assert.equal(isQuestTarget(S, { elite: true, affix: "frosty" }), false);
});

test("élite demandée par une quête plus fréquente (it. 3720)", () => {
  const g = new Game(freshState()); const n = Object.keys(ELITE_AFFIXES).length;
  const share = () => { let c = 0; for (let i = 0; i < 6000; i++) if (g.pickAffix() === "frosty") c++; return c / 6000; };
  g.S.quests.slots = []; const base = share();
  g.S.quests.slots = [{ uid: 1, kind: "prey", type: "frosty", goal: 2, progress: 0, reward: {} }];
  const boosted = share(), expect = PREY_QUEST_BOOST / (n - 1 + PREY_QUEST_BOOST);
  assert.ok(Math.abs(base - 1 / n) < 0.025, "sans quête : " + base);
  assert.ok(Math.abs(boosted - expect) < 0.03, "avec la quête : " + boosted + " attendu " + expect);
  g.S.quests.slots[0].progress = 2; assert.ok(Math.abs(share() - 1 / n) < 0.025, "quête accomplie : retour à la normale");
  g.S.quests.slots = [{ uid: 1, kind: "prey", type: "inconnu", goal: 2, progress: 0 }]; assert.ok(ELITE_AFFIXES[g.pickAffix()], "sorte inconnue tolérée");
});

test("coffre doré annoncé un coffre à l'avance (it. 3727)", () => {
  const g = new Game(freshState()); const keep = GOLDEN_CHEST.chance; GOLDEN_CHEST.chance = 0; const seen = [];
  g.on("chest", (e) => seen.push(e));
  try {
    g.S.stats.chests = 5; g.S.stats.chestsSinceGolden = GOLDEN_CHEST.pity - 2;
    g.openChest(); assert.equal(seen.at(-1).nextGolden, true, "24e coffre sans doré : le suivant est annoncé");
    assert.ok(g.S.log.some((l) => /prochain coffre sera doré|next chest will be golden/i.test(String(l))), "ligne de journal : " + g.S.log.slice(0, 3).join(" / "));
    g.openChest(); assert.equal(seen.at(-1).golden, true); assert.equal(seen.at(-1).nextGolden, false);
    g.S.stats.chestsSinceGolden = GOLDEN_CHEST.pity - 2; g.openChest({ quiet: true }); assert.equal(seen.at(-1).nextGolden, false, "absence : pas d'annonce");
  } finally { GOLDEN_CHEST.chance = keep; }
});

test("Prisme chatoyant (it. 3782) : pouvoir légendaire, chatoyants deux fois plus fréquents", () => {
  const g = new Game(freshState()); g.S.quests.slots = [];
  const base = g.shimmerChance();
  const it = g.newItem(4); it.power = "p_prism"; g.S.equip[it.slot] = it; g.invalidateStats();
  assert.ok(Math.abs(g.shimmerChance() - base * 2) < 1e-12, g.shimmerChance() + " / " + base);
  assert.ok(POWER_INDEX.p_prism && POWER_INDEX.p_prism.eff.shimmer === 100);
});

test("Double prodige (it. 4023) : un événement qui commence pendant un autre les prolonge tous deux", () => {
  const g = new Game(freshState()); g.S.quests.slots = [];
  let combo = null; g.on("eventCombo", (e) => { combo = e; });
  assert.ok(g.startEvent("goldrain"));
  assert.equal(combo, null, "un seul événement : pas de Double prodige");
  const d0 = g.R.events.goldrain;
  assert.ok(g.startEvent("frenzy"));
  assert.ok(combo && combo.n === 2, "deux événements : Double prodige");
  assert.equal(g.R.events.goldrain, d0 + EVENT_COMBO.extra);
  assert.equal(g.R.events.frenzy, EVENTS_T.frenzy.duration + EVENT_COMBO.extra);
  assert.equal(g.S.stats.eventCombos, 1);
  assert.ok(g.S.log.some((l) => /Double prodige|Double wonder/.test(String(l))), "ligne du Journal");
});

test("événement garanti (it. 4024) : sans événement depuis EVENT_PITY.gap s, la victoire suivante en lance un", () => {
  const g = new Game(freshState()); g.S.quests.slots = []; g.openChest = () => {};
  setRandom(() => 0.999999); // aucun tirage ordinaire ne réussit
  try {
    g.rollRareThings({ boss: false, elite: false });
    assert.equal(Object.values(g.R.events).filter((v) => v > 0).length, 0, "trop tôt : rien");
    g.R.time += EVENT_PITY.gap - 1; g.rollRareThings({ boss: false, elite: false });
    assert.equal(Object.values(g.R.events).filter((v) => v > 0).length, 0, "juste avant le délai : rien");
    g.R.time += 1; g.rollRareThings({ boss: false, elite: false });
    assert.equal(Object.values(g.R.events).filter((v) => v > 0).length, 1, "délai atteint : un événement");
    assert.equal(g.R.evLast, g.R.time, "le délai repart");
  } finally { setRandom(seeded(4024)); }
});

test("succès Prodige sur prodige (it. 4029) : 10 Double prodiges", () => {
  const S = freshState();
  // (it. 4142) Reliques parfaites : les quatre au niveau 5
  S.relics = { drone: 1, heart: 1, blade: 1, crown: 1 }; S.relicLv = { drone: 5, heart: 5, blade: 5, crown: 4 };
  assert.ok(!reachedAchievements(S).includes("RELICS_MAX_ALL")); assert.deepEqual(ACH_PROGRESS.RELICS_MAX_ALL(S), [3, 4]);
  S.relicLv.crown = 5; assert.ok(reachedAchievements(S).includes("RELICS_MAX_ALL"));
  // (it. 4118) Dresseur accompli : 10 familiers au niveau maximum
  S.pets.owned = Object.fromEntries(["cat", "fox", "owl", "turtle", "rabbit", "raven", "dragon", "fairy", "moth"].map((id) => [id, { lvl: 10, xp: 0 }]));
  S.pets.owned.slimepet = { lvl: 9, xp: 0 };
  assert.ok(!reachedAchievements(S).includes("PETS_MAX_10")); assert.deepEqual(ACH_PROGRESS.PETS_MAX_10(S), [9, 10]);
  S.pets.owned.slimepet.lvl = 10; assert.ok(reachedAchievements(S).includes("PETS_MAX_10"));
  S.pets.owned.slimepet = null; S.pets.owned.hedgehog = { lvl: "abîmé" }; assert.deepEqual(ACH_PROGRESS.PETS_MAX_10(S), [9, 10], "valeurs abîmées ignorées");
  // (it. 4145) Ménagerie parfaite : tous les familiers au niveau maximum
  assert.ok(!reachedAchievements(S).includes("PETS_MAX_ALL")); assert.deepEqual(ACH_PROGRESS.PETS_MAX_ALL(S), [9, PETS.length]);
  S.pets.owned = Object.fromEntries(PETS.map((p) => [p.id, { lvl: 10, xp: 0 }])); assert.ok(reachedAchievements(S).includes("PETS_MAX_ALL"));
  S.stats.eventCombos = 9; assert.ok(!reachedAchievements(S).includes("EVENT_COMBOS_10")); assert.deepEqual(ACH_PROGRESS.EVENT_COMBOS_10(S), [9, 10]);
  S.stats.eventCombos = 10; assert.ok(reachedAchievements(S).includes("EVENT_COMBOS_10"));
  S.stats.eventCombos = "abîmé"; assert.deepEqual(ACH_PROGRESS.EVENT_COMBOS_10(S), [0, 10]);
});

test("échéance de l'événement garanti (it. 4037) : minutes au plus, rien pendant un événement", () => {
  const g = new Game(freshState()); g.S.quests.slots = [];
  assert.equal(g.eventPityIn(), null, "avant la première victoire");
  g.R.evLast = 0; g.R.time = 60;
  assert.equal(g.eventPityIn(), Math.ceil((EVENT_PITY.gap - 60) / 60));
  g.R.time = EVENT_PITY.gap + 30; assert.equal(g.eventPityIn(), 1, "délai dépassé : 1 min au plus, jamais 0");
  g.startEvent("goldrain"); assert.equal(g.eventPityIn(), null, "pendant un événement");
});

test("élite Héraut (it. 4033) : vaincu, il déclenche un événement rare", () => {
  const g = new Game(freshState()); g.S.quests.slots = []; g.openChest = () => {};
  const active = () => Object.keys(g.R.events).filter((k) => g.R.events[k] > 0);
  assert.equal(active().length, 0);
  g.R.mon = g.makeMonster(false); Object.assign(g.R.mon, { elite: true, affix: "herald", heraldEv: "wisdom" }); g.killMonster();
  assert.ok(g.R.events.wisdom > 0, "(it. 4044) l'événement annoncé : " + active().join(","));
  // tiré une fois et gardé sur la place de la file
  const sl = { type: "x", elite: true, affix: "herald" }, ev = g.heraldEvent(sl);
  assert.ok(EVENTS_T[ev], ev); assert.equal(g.heraldEvent(sl), ev); assert.equal(g.heraldEvent({ affix: "furious" }), null);
  assert.equal(+g.S.stats.affixesSeen.herald, 1, "compté dans la collection des élites");
  assert.ok(ELITE_AFFIXES.herald && !ELITE_AFFIXES.herald.hp && !ELITE_AFFIXES.herald.atk, "aucun danger de plus");
});

test("panoplie Fanfare des merveilles (it. 4063) : événements rares +30 % à 2 pièces, +90 % à 4", () => {
  assert.ok(SETS_T.fanfare && SETS_T.fanfare.color);
  const two = setEffects({ a: { set: "fanfare" }, b: { set: "fanfare" } });
  assert.equal(two.events, 30); assert.equal(two.gold, 15);
  const four = setEffects({ a: { set: "fanfare" }, b: { set: "fanfare" }, c: { set: "fanfare" }, d: { set: "fanfare" } });
  assert.equal(four.events, 90); assert.equal(four.xp, 15);
});

test("quête « Vivre N Double prodiges » (it. 4072) : proposée après un premier, avance à chaque Double prodige", () => {
  const S = freshState(), all = ["kill","hunt","elite","boss","gold","forge","zone","expedition","transmute","loot","event","tap","crit","spell","chest","prey","champion","level","goblin","star","petxp","spend","nugget","perfect","beast","surge","forgemax","smash","shimmer","critchain"];
  S.stats.eventCombos = 0; for (let i = 0; i < 20; i++) assert.notEqual(makeQuest(S, i, all.slice(1)).kind, "combo", "jamais avant un premier Double prodige (seule autre sorte permise : kill)");
  S.stats.eventCombos = 1; const q = makeQuest(S, 99, all); assert.equal(q.kind, "combo");
  const g = new Game(freshState()); g.S.stats.eventCombos = 1; g.S.quests.slots = [{ ...q, progress: 0, goal: 1 }];
  g.startEvent("goldrain"); g.startEvent("frenzy");
  assert.equal(g.S.quests.slots[0].progress, 1, "un Double prodige compté");
});

test("Cortège des hérauts (it. 4079, 4081) : un monstre ordinaire sur huit devient un Héraut", () => {
  const g = new Game(freshState()); g.S.quests.slots = []; g.S.zone = 10;
  assert.ok(EVENTS_T.heralds && EVENTS_T.heralds.req(g.S));
  g.startEvent("heralds"); g.R.events.heralds = 30;
  { g.R.lineup = null; const m0 = g.makeMonster(false); assert.equal(m0.affix, "herald", "(it. 4085) le premier monstre du Cortège est un Héraut"); }
  let n = 0; for (let i = 0; i < 2000; i++) { g.R.lineup = null; const m = g.makeMonster(false); if (m.affix === "herald") { n++; assert.ok(m.elite && m.heraldEv, "élite avec un événement annoncé"); } }
  assert.ok(n > 160 && n < 340, "≈ 1 sur 8 (parmi les ordinaires, it. 4081) : " + n);
});

test("Clé du trésorier (it. 4282) : pouvoir légendaire, coffres au trésor +30 %", () => {
  const g = new Game(freshState()); g.S.quests.slots = [];
  const base = g.stats().chests || 0;
  const it = g.newItem(4); it.power = "p_keys"; g.S.equip[it.slot] = it; g.invalidateStats();
  assert.equal((g.stats().chests || 0) - base, 30);
  assert.ok(POWER_INDEX.p_keys && POWER_INDEX.p_keys.eff.gold === 10);
});

test("Boussole des merveilles (it. 4020) : pouvoir légendaire, événements rares +50 %", () => {
  const g = new Game(freshState()); g.S.quests.slots = [];
  const base = g.stats().events || 0;
  const it = g.newItem(4); it.power = "p_compass"; g.S.equip[it.slot] = it; g.invalidateStats();
  assert.equal((g.stats().events || 0) - base, 50);
  assert.ok(POWER_INDEX.p_compass && POWER_INDEX.p_compass.eff.gold === 10);
});

test("chatoyants plus fréquents pendant leur quête (it. 3718)", () => {
  const g = new Game(freshState()); g.S.quests.slots = [];
  assert.equal(g.shimmerChance(), SHIMMER.chance);
  g.S.quests.slots = [{ uid: 1, kind: "shimmer", goal: 1, progress: 0, reward: {} }];
  assert.equal(g.shimmerChance(), SHIMMER.chance * SHIMMER.quest);
  g.S.quests.slots[0].progress = 1; assert.equal(g.shimmerChance(), SHIMMER.chance, "quête accomplie : chance normale");
  g.S.quests.slots = "abîmé"; assert.equal(g.shimmerChance(), SHIMMER.chance);
});

test("quête « vaincre un monstre chatoyant » (it. 3709) : avance en jeu et pendant l'absence", () => {
  const g = new Game(freshState()); g.S.quests.slots = [{ uid: 9, kind: "shimmer", goal: 2, progress: 0, reward: { gold: 1 } }];
  const m = Object.assign(g.makeMonster(false), { shimmer: true }); g.R.mon = m; g.R.mode = "fight"; g.killMonster();
  assert.equal(g.S.quests.slots[0].progress, 1, "en jeu");
  const keep = SHIMMER.chance; SHIMMER.chance = 0.05;
  try { g.S.best = g.S.zone = 30; g.S.lvl = 200; g.applyOffline(4 * 3600); } finally { SHIMMER.chance = keep; }
  // (it. 3710) assertion renforcée : la quête précise est retrouvée (réclamation automatique désactivée) et a avancé pendant l'absence
  assert.equal(g.S.quests.auto, false); const q = g.S.quests.slots.find((x) => x.uid === 9);
  assert.ok(q && q.progress >= 2, "pendant l'absence : " + (q ? q.progress : "quête disparue"));
});

test("succès Démolisseur (it. 3653) : 1 000 monstres pulvérisés", () => {
  const S = freshState(); S.stats.smashes = 999;
  assert.ok(!reachedAchievements(S).includes("SMASH_1000")); assert.deepEqual(ACH_PROGRESS.SMASH_1000(S), [999, 1000]);
  S.stats.smashes = 1000; assert.ok(reachedAchievements(S).includes("SMASH_1000"));
});

test("succès Rattrapeur (it. 3613) : 25 Fugitifs vaincus (une fuite ne compte pas)", () => {
  const S = freshState(); (S.stats.affixesSeen ||= {}).fugitive = 24;
  assert.ok(!reachedAchievements(S).includes("FUGITIVE_25")); assert.deepEqual(ACH_PROGRESS.FUGITIVE_25(S), [24, 25]);
  S.stats.affixesSeen.fugitive = 25; assert.ok(reachedAchievements(S).includes("FUGITIVE_25"));
  const g = new Game(freshState()); let fled = 0; g.on("flee", () => fled++);
  const m = g.makeMonster(false); Object.assign(m, { elite: true, affix: "fugitive", fleeT: 0.05, hp: 1e30, max: 1e30 }); g.R.mon = m; g.R.mode = "fight";
  for (let i = 0; i < 5 && !fled; i++) g.advance(0.1);
  assert.equal(fled, 1); assert.ok(!g.S.stats.affixesSeen || !g.S.stats.affixesSeen.fugitive, "fuite non comptée");
});

test("Fugitif (it. 3635) : jamais champion (tirage de la file, Défi des champions) ; un champion n'a pas de compte à rebours", () => {
  const g = new Game(freshState()); g.S.zone = 30; g.S.best = 30;
  let champs = 0;
  for (let i = 0; i < 3000; i++) { g.R.lineup = null; g.S.kills = 0; const line = g.lineup() || g.R.lineup; for (const sl of line || []) if (sl && sl.champion) { champs++; assert.notEqual(sl.affix, "fugitive"); } }
  assert.ok(champs > 50, "champions tirés : " + champs);
  g.R.lineup = [{ type: "slime", elite: true, champion: true, affix: "fugitive" }]; g.R.lineupZone = g.S.zone; g.S.kills = 0;
  const c = g.makeMonster(false); assert.equal(c.champion, true); assert.equal(c.fleeT, 0);
});

test("Fête des familiers (it. 3318) : expérience du familier ×10, seulement avec un familier qui peut encore monter", () => {
  const g = new Game(freshState()); const { EVENTS } = M_events_js;
  g.S.pets.owned.cat = { lvl: 1, xp: 0 }; g.S.pets.active = "cat";
  assert.ok(EVENTS.petfest.req(g.S), "familier niveau 1 : permis");
  g.petGainXp(1); const x1 = g.S.pets.owned.cat.xp + 0;
  g.startEvent("petfest"); g.petGainXp(1);
  assert.equal(g.S.pets.owned.cat.xp - x1, 10, "×10");
  g.S.stats.kills = (g.S.stats.kills || 0) + 3; g.petGainXp(2);
  const ln = g.eventReport("petfest"); assert.ok(ln && /30/.test(ln), "bilan (it. 3320) : " + ln);
  g.S.pets.owned.cat.lvl = 10; assert.ok(!EVENTS.petfest.req(g.S), "niveau max : exclu");
  g.S.pets.active = null; assert.ok(!EVENTS.petfest.req(g.S), "sans familier : exclu");
});

test("Défi des champions (it. 3270) : les élites à venir deviennent des champions, pas avant la zone des champions ; bilan", () => {
  const g = new Game(freshState());
  const line = [{ type: "slime", elite: true, champion: false }, { type: "slime", elite: false }, { type: "slime", elite: true, champion: false }];
  g.S.zone = 2; g.tourney(line, 0); assert.ok(!line[0].champion, "zone trop basse : rien");
  g.S.zone = 30; g.tourney(line, 1); assert.ok(!line[0].champion && !line[1].champion && line[2].champion, "à partir de from, élites seulement");
  g.S.stats.kills = 10; g.S.stats.champions = 3; g.startEvent("tourney");
  g.S.stats.kills = 14; g.S.stats.champions = 5;
  const ln = g.eventReport("tourney"); assert.ok(/2/.test(ln) && /champion/i.test(ln), "bilan : " + ln);
});

test("Colibri : +10 % de dégâts des coups au clic par niveau (it. 3214)", () => {
  const g = new Game(freshState()); g.invalidateStats(); const t0 = g.stats().tapDmg || 0;
  g.S.pets.owned.hummingbird = { lvl: 10, xp: 0 }; g.S.pets.active = "hummingbird"; g.invalidateStats();
  assert.ok(Math.abs((g.stats().tapDmg || 0) - t0 - 100) < 1e-9, "coups au clic " + g.stats().tapDmg);
});

test("élite Maléfique : ses coups peuvent maudire le héros, la pureté raccourcit (it. 3338)", () => {
  const g = new Game(freshState()); g.R.cursed = 0;
  const m = { affix: "hexer", atk: 5, hp: 100, max: 100, interval: 1 };
  const hs = g.stats(); let cursed = false; for (let i = 0; i < 200 && !cursed; i++) { g.R.cursed = 0; g.S.hp = g.stats().hp; g.monsterAttack(m, hs, 1); cursed = g.R.cursed > 0; }
  assert.ok(cursed, "malédiction posée");
  assert.ok(g.R.cursed <= 3 + 1e-9, "3 s au plus : " + g.R.cursed);
});

test("élite Acharnée : ses coups grandissent avec la vie qu'elle a perdue, jusqu'à +60 % (it. 3199)", () => {
  const m = { affix: "relentless", max: 1000, hp: 1000 };
  assert.equal(relentlessMul(m), 1);
  m.hp = 500; assert.ok(Math.abs(relentlessMul(m) - 1.3) < 1e-9);
  m.hp = 0; assert.ok(Math.abs(relentlessMul(m) - 1.6) < 1e-9);
  m.hp = -50; assert.ok(Math.abs(relentlessMul(m) - 1.6) < 1e-9, "borné");
  assert.equal(relentlessMul({ affix: "fast", max: 10, hp: 1 }), 1, "autres élites : rien");
  assert.equal(relentlessMul(null), 1);
});

test("nearestZoneWith : zone atteinte la plus proche où vit un monstre (it. 1437)", () => {
  const S = { zone: 40, best: 60 }, type = zoneDef(12).monsters[0];
  const z = nearestZoneWith(S, type);
  assert.ok(z >= 1 && z <= 60 && zoneDef(z).monsters.includes(type), "zone " + z);
  for (let y = 1; y <= 60; y++) if (zoneDef(y).monsters.includes(type)) assert.ok(Math.abs(y - 40) >= Math.abs(z - 40));
  assert.equal(nearestZoneWith({ zone: 1, best: 1 }, "inconnu"), 0);
});

test("Pie : +6 % de coffres au trésor par niveau, en jeu et pendant l'absence (it. 1427)", () => {
  const g = new Game(freshState());
  g.R.pace = Array.from({ length: 10 }, (_, i) => [i * 2, 5]);
  const q = { uid: 7, kind: "chest", goal: 1, progress: 0, reward: {}, stars: 1 }, e0 = g.questEta(q);
  g.S.pets.owned.magpie = { lvl: 10, xp: 0 }; g.S.pets.active = "magpie"; g.invalidateStats();
  assert.equal(g.stats().chests, 60);
  assert.ok(Math.abs(e0 / g.questEta(q) - 1.6) < 1e-9, "temps estimé divisé par 1,6");
});

test("Source de vie : 4 % des PV max par seconde, texte fidèle à SPRING (it. 1375)", () => {
  const g = new Game(freshState()); const hs = g.stats();
  g.R.hp = hs.hp * 0.2; g.R.mode = "walk"; g.R.mon = null;
  const regen0 = (() => { const h0 = g.R.hp; g.step(1); const d = g.R.hp - h0; g.R.hp = hs.hp * 0.2; return d; })();
  g.startEvent("spring"); const h1 = g.R.hp; g.step(1);
  const gained = (g.R.hp - h1) - regen0;
  assert.ok(Math.abs(gained - hs.hp * 0.04) < hs.hp * 0.005, "soin : " + gained + " pour " + hs.hp * 0.04);
  assert.ok(EVENTS_T.spring.text.includes("4 %"), EVENTS_T.spring.text);
  // (it. 1398) bilan : la vie rendue
  g.S.stats.kills += 3; const line = g.eventReport("spring"); assert.ok(/regained|regagné/.test(line), line);
});

test("élite explosive : 6 % des PV max du héros à sa mort, sans l'achever (it. 1382)", () => {
  const g = new Game(freshState()); g.S.zone = 10; const hs = g.stats();
  g.R.mode = "fight"; g.R.mon = g.makeMonster(false); Object.assign(g.R.mon, { elite: true, affix: "explosive", hp: 0 });
  g.R.hp = hs.hp; g.killMonster();
  assert.ok(Math.abs((hs.hp - g.R.hp) - hs.hp * 0.06) < hs.hp * 1e-6, "perte " + (hs.hp - g.R.hp));
  g.R.mon = g.makeMonster(false); Object.assign(g.R.mon, { elite: true, affix: "explosive", hp: 0 });
  g.R.hp = 2; g.killMonster(); assert.ok(g.R.hp >= 1, "jamais achevé : " + g.R.hp);
});

test("absence : les compteurs par sorte d'élite avancent, sauf les sortes jamais vaincues (it. 1397)", () => {
  let ok = false;
  for (let z = 5; z < 40 && !ok; z++) {
    const g = new Game(freshState()); g.S.zone = z; g.S.stats.affixesSeen = { explosive: 3 };
    const sum = g.applyOffline(8 * 3600);
    if (!sum || !(sum.elites > 20)) continue;
    ok = true;
    assert.ok(g.S.stats.affixesSeen.explosive > 3, "explosif : " + g.S.stats.affixesSeen.explosive);
    assert.equal(Object.keys(g.S.stats.affixesSeen).length, 1, "aucune sorte découverte hors ligne");
  }
  assert.ok(ok, "une absence avec assez d'élites");
});

test("Trésor enfoui : des coffres pendant l'événement, comptés au bilan (it. 1439)", () => {
  const g = new Game(freshState());
  g.startEvent("hoard"); const c0 = g.S.stats.chests || 0;
  for (let i = 0; i < 200; i++) { g.R.mon = g.makeMonster(false); g.killMonster(); g.R.events.hoard = 30; }
  const n = (g.S.stats.chests || 0) - c0;
  assert.ok(n >= 5 && n <= 50, "coffres : " + n);
  const ln = g.eventReport("hoard"); assert.ok(/treasure chests?/.test(ln), "bilan : " + ln);
});

test("Faveur royale : chaque objet trouvé au combat est au moins rare, compté au bilan (it. 3180)", () => {
  const g = new Game(freshState());
  g.S.autoSell = {}; g.S.bag = [];
  g.startEvent("regal"); g.R.events.bounty = 30; // butin à chaque victoire, pour avoir des objets à juger
  const rs = [];
  for (let i = 0; i < 30; i++) { g.R.mon = g.makeMonster(false); g.R.events.regal = 30; g.R.events.bounty = 30; g.killMonster(); }
  for (const it of g.S.bag) rs.push(it.r);
  assert.ok(rs.length >= 10, "objets gardés : " + rs.length);
  assert.ok(rs.every((r) => r >= 2), "raretés : " + rs.join(","));
  const ln = g.eventReport("regal"); assert.ok(/rare\s+or\s+better\s+items?/.test(ln), "bilan : " + ln);
});

test("bilans du Souffle de sagesse (expérience) et de la Nichée (œufs) (it. 1399)", () => {
  const g = new Game(freshState());
  g.startEvent("wisdom"); g.S.stats.kills += 2; g.gainXp(50); assert.ok(/experience point/.test(g.eventReport("wisdom")));
  g.startEvent("nest"); g.S.stats.kills += 2; g.gainEgg(); const ln = g.eventReport("nest"); assert.ok(/1\segg\sfound/.test(ln), "œuf : " + ln);
});

test("quête « Gagner N niveaux » : avance aux montées de niveau, en jeu et pendant l'absence (it. 1406)", () => {
  const g = new Game(freshState());
  g.S.quests.slots[0] = { uid: 991, kind: "level", goal: 3, progress: 0, reward: { gold: 10 }, stars: 1 };
  g.gainXp(1e9); const lv = g.S.quests.slots.find((q) => q.uid === 991);
  assert.ok(lv && lv.progress >= 1, "montée en jeu : " + (lv && lv.progress));
  // (it. 1408) temps estimé : défini dès que le rythme des victoires est connu
  const q2 = { uid: 992, kind: "level", goal: 3, progress: 0, reward: {}, stars: 1 };
  g.R.pace = Array.from({ length: 10 }, (_, i) => [i * 2, 5]);
  const eta = g.questEta(q2); assert.ok(eta > 0 && Number.isFinite(eta), "eta " + eta);
  // (it. 1417) sorts : pas d'estimation sans sort appris
  assert.equal(g.questEta({ uid: 993, kind: "spell", goal: 10, progress: 0, reward: {}, stars: 1 }), null);
  // (it. 1418) critiques : une estimation dès qu'il a des chances de critique
  const ec = g.questEta({ uid: 994, kind: "crit", goal: 40, progress: 0, reward: {}, stars: 1 });
  assert.ok(g.stats().crit > 0 ? ec > 0 && Number.isFinite(ec) : ec === null, "crit " + ec);
  // (it. 1419) expéditions : l'heure du n-ième retour
  g.S.pets.exp = { a: { kind: "short", start: 0, end: 60000 }, b: { kind: "short", start: 0, end: 120000 } };
  assert.equal(g.questEta({ uid: 995, kind: "expedition", goal: 2, progress: 0, reward: {}, stars: 1 }, 0), 120);
  assert.equal(g.questEta({ uid: 996, kind: "expedition", goal: 3, progress: 0, reward: {}, stars: 1 }, 0), null, "pas assez en route");
  // (it. 1423) coffres : plus long qu'une victoire (≈ 1 coffre pour 500 victoires sans élite)
  // (it. 1447) événements rares : une estimation finie
  const qe = { uid: 998, kind: "event", goal: 2, progress: 0, reward: {}, stars: 1 }, ee = g.questEta(qe);
  // (it. 1449) boss : une estimation, aucune si le héros bute sur un boss
  const qb = { uid: 1000, kind: "boss", goal: 2, progress: 0, reward: {}, stars: 1 };
  assert.ok(g.questEta(qb) > 0, "boss");
  const t0 = g.R.time; g.R.time = 1000; g.R.wallDeaths = [990, 992, 994, 996];
  assert.ok(g.stuckInfo(), "bloqué"); assert.equal(g.questEta(qb), null, "pas d'estimation si bloqué");
  g.R.wallDeaths = []; g.R.time = t0;
  // (it. 1448) butin rare ou mieux : une estimation finie
  const el = g.questEta({ uid: 999, kind: "loot", goal: 4, progress: 0, reward: {}, stars: 1 });
  assert.ok(el > 0 && Number.isFinite(el), "butin " + el);
  assert.ok(ee > 0 && Number.isFinite(ee), "événements " + ee);
  const ech = g.questEta({ uid: 997, kind: "chest", goal: 1, progress: 0, reward: {}, stars: 1 });
  assert.ok(ech > 0 && Number.isFinite(ech), "coffre " + ech);
});

test("Jour des arcanes : recharge des sorts ×1,5, texte fidèle (it. 1412)", () => {
  const { DAY_MODS } = M_daymods_js;
  assert.equal(DAY_MODS.arcana.spellCdr, 1.5);
  assert.ok(DAY_MODS.arcana.desc.includes("50 %"), DAY_MODS.arcana.desc);
});

test("quêtes : progression, récompense, renouvellement", () => {
  const g = new Game(freshState());
  assert.equal(g.S.quests.slots.length, 3);
  const q = g.S.quests.slots[0];
  q.progress = q.goal;
  const done0 = g.S.quests.completed;
  assert.ok(g.claimQuest(q.uid));
  assert.equal(g.S.quests.completed, done0 + 1);
  assert.equal(g.S.quests.slots.length, 3, "une nouvelle quête remplace l'ancienne");
  assert.ok(!g.S.quests.slots.includes(q));
  let claimed = 0;
  for (let m = 0; m < 60; m++) {
    play(g, 1);
    for (const x of [...g.S.quests.slots]) if (x.progress >= x.goal && g.claimQuest(x.uid)) claimed++;
  }
  console.log(`   1 h de jeu : ${claimed} quêtes réclamées`);
  assert.ok(claimed >= 3, "les quêtes avancent en jouant");
});

test("familiers : œufs, éclosion, niveau, bonus", () => {
  const g = new Game(freshState());
  g.gainEgg();
  const r = g.hatchEgg();
  assert.ok(r && r.isNew);
  assert.equal(g.S.pets.active, r.pet.id);
  const p0 = power(g.stats());
  g.petAddXp(r.pet.id, 1e6);
  assert.equal(g.S.pets.owned[r.pet.id].lvl, 10);
  assert.ok(power(g.stats()) >= p0, "le bonus grandit avec le niveau");
  for (let i = 0; i < 2000; i++) { g.gainEgg(); g.hatchEgg(); }
  assert.equal(Object.keys(g.S.pets.owned).length, PETS.length);
  assert.ok(reachedAchievements(g.S).includes("PETS_ALL"));
});

test("bestiaire : paliers et bonus", () => {
  const g = new Game(freshState());
  play(g, 45); // (plus de types de monstres par zone : il faut un peu plus de temps pour un palier)
  assert.ok(Object.values(g.S.bestiary).some((n) => n >= 10));
  assert.ok((bestiaryEffects(g.S).gold || 0) > 0);
});

test("gobelin doré : s'enfuit ou rapporte gros, le parcours continue", () => {
  const g = new Game(freshState());
  g.R.lineup = Array.from({ length: 10 }, () => ({ type: "goblin", elite: false, goblin: true }));
  g.R.lineupZone = g.S.zone;
  let fled = 0, caught = 0;
  g.on("flee", () => fled++);
  g.on("kill", ({ mon }) => { if (mon.goblin) caught++; });
  g.advance(60);
  assert.ok(fled + caught >= 8, `fuites ${fled}, captures ${caught}`);
});

test("ascension : éclats, conservation, constellations", () => {
  const g = new Game(freshState());
  assert.ok(!g.canAscend());
  g.S.best = g.S.zone = ASCEND_MIN_ZONE + 6; g.S.lvl = 45; g.S.gold = 1e6;
  g.gainEgg(); g.hatchEgg();
  g.S.bestiary.slime = 500;
  delete g.S.unlocks.skyChart; g.S.unlocks.autoSell = true; g.S.autoSell = { common: true, uncommon: true, rare: false }; g.S.autoPotions = true; g.S.quests.auto = true;
  const shards = g.ascendShards();
  assert.ok(shards > 0);
  assert.ok(g.ascend());
  assert.deepEqual(g.S.autoSell, { common: true, uncommon: true, rare: false }, "tri du marchand gardé à l'ascension (demande de Victor, it. 536)");
  assert.ok(g.S.unlocks.autoSell, "le déblocage, lui, est gardé");
  assert.ok(g.S.autoPotions && g.S.quests.auto, "rachat des potions et réclamation des quêtes gardés");
  // Carte du ciel : éclats placés tout seuls dans la constellation la moins chère, sauf refus (settings.autoStars)
  const gs = new Game(freshState()); gs.S.unlocks.skyChart = true; gs.S.prestige.shards = 100;
  assert.ok(gs.autoConstellations() > 0, "rangs placés"); assert.ok(gs.S.prestige.shards < 100, "éclats dépensés");
  const left = gs.S.prestige.shards; assert.ok(CONSTELLATIONS.every((c) => (gs.S.prestige.ranks[c.id] || 0) >= c.max || constellationCost(c, gs.S.prestige.ranks[c.id] || 0) > left), "plus rien d'abordable");
  const gn2 = new Game(freshState()); gn2.S.unlocks.skyChart = true; gn2.S.prestige.shards = 100; gn2.S.settings.autoStars = false;
  assert.equal(gn2.autoConstellations(), 0, "option coupée : rien");
  // Ascension par l'Astrolabe (joueur absent) : le tri du marchand est gardé, personne ne le recocherait
  const ga = new Game(freshState()); ga.S.best = ga.S.zone = ASCEND_MIN_ZONE + 6; ga.S.unlocks.autoSell = true; ga.S.autoSell = { common: true, uncommon: false, rare: false };
  assert.ok(ga.ascend({ auto: true })); assert.equal(ga.S.autoSell.common, true, "Astrolabe : tri du marchand gardé");
  assert.equal(g.S.lvl, 1);
  assert.equal(g.S.gold, 0);
  assert.equal(g.S.prestige.shards, shards);
  assert.equal(Object.keys(g.S.pets.owned).length, 1, "familiers conservés");
  assert.equal(g.S.bestiary.slime, 500, "bestiaire conservé");
  const atk = g.stats().atk;
  assert.ok(g.buyConstellation("c_warrior"));
  assert.ok(g.stats().atk > atk);
  g.S.prestige.shards = 1e6;
  for (let i = 0; i < 10; i++) g.buyConstellation("c_tree");
  assert.equal(talentPointsFree(g.S), 10, "l'Arbre donne des points de talent");
  for (let i = 0; i < 10; i++) g.buyConstellation("c_road");
  g.S.best = 40; g.ascend();
  assert.equal(g.S.zone, 21, "la Route fait recommencer plus loin");
  assert.ok(reachedAchievements(g.S).includes("ASCENSION"));
  assert.ok(CONSTELLATIONS.length >= 8);
});

/* ---------- Classes v5 et arbre de compétences ---------- */
import { SKILL_TREE, SKILL_NODE_COUNT, skillPointsTotal, skillPointsFree, activeSkillSet, canTakeSkill } from "../src/renderer/game/skilltree.js";
import { ruAdjective, itemName, itemKindLine as itemKindLineNb } from "../src/renderer/i18n/data.js";
import { rollItem } from "../src/renderer/game/rules.js";
import { WEEKLY, weekKey, weeklyFor, weeklyState, weeklyView, weeklyProgress, localDayOf, weeklyNextIn } from "../src/renderer/game/weekly.js";
import { NPCS, npcFor, npcLine } from "../src/renderer/game/npcs.js";
import { SKILL_GRAPH, SKILL_GRAPH_COUNT, flowerComplete, graphPointsTotal, graphPointsFree, canTakeGraph, activeGraphSet, skillGraphEffects, graphLayer, nextGraphNode, graphNodeEffects, graphSpendable, graphSurplus, GRAPH_MAX_TAKE, SURPLUS_BONUS, DEFAULT_BRANCH, graphPathTo, sanitizeOuter } from "../src/renderer/game/skillgraph.js";

test("migration v4 -> v5", () => {
  const v4 = freshState(); v4.v = 4; delete v4.skills;
  const s = migrate(v4);
  assert.equal(s.v, SAVE_VERSION);
  assert.deepEqual(s.skills.order, []);
});

test("mécaniques : bouclier, poison, serviteur, enchaînement, épines", () => {
  const seen = {};
  for (const [cls, ev] of [["paladin", "absorb"], ["necro", "minion"]]) {
    const g = new Game(freshState()); g.setClass(cls); g.S.zone = g.S.best = 3;
    g.on(ev, () => { seen[cls] = true; });
    g.advance(60);
  }
  assert.ok(seen.paladin, "le bouclier du paladin absorbe des dégâts");
  assert.ok(seen.necro, "le serviteur du nécromancien frappe");
  const a = new Game(freshState()); a.setClass("assassin");
  let stacks = 0;
  a.on("heroAttack", ({ mon }) => { stacks = Math.max(stacks, mon.poisonStacks); });
  a.S.zone = a.S.best = 5; a.advance(60);
  assert.ok(stacks >= 2, "le poison se cumule : " + stacks);
  const m = new Game(freshState()); m.setClass("monk");
  let maxCombo = 0;
  m.on("heroAttack", () => { maxCombo = Math.max(maxCombo, m.R.combo); });
  m.S.zone = m.S.best = 5; m.advance(60);
  assert.ok(maxCombo >= 3, "le moine enchaîne : " + maxCombo);
  const d = new Game(freshState()); d.setClass("druid");
  d.S.zone = d.S.best = 4;
  let thorns = false;
  d.on("heroHurt", () => { const mon = d.R.mon; if (mon && mon.hp < mon.max) thorns = true; });
  d.advance(30);
  assert.ok(thorns, "les épines du druide blessent l'attaquant");
});

test("arbre de compétences : graphe, adjacence, points, effets", () => {
  const N = SKILL_TREE.nodes;
  assert.ok(Object.keys(N).length >= 140, "arbre énorme");
  const g = new Game(freshState());
  g.S.lvl = 40; g.invalidateStats();
  assert.equal(skillPointsTotal(g.S), 20);
  assert.ok(!canTakeSkill(g.S, "force-c2"), "pas relié : impossible");
  const atk0 = g.stats().atk;
  assert.ok(g.takeSkill("force-c1"));
  assert.ok(g.takeSkill("force-c2"));
  assert.ok(g.stats().atk > atk0, "les nœuds de Force augmentent l'attaque");
  // Aller jusqu'à une clé de voûte en suivant le bras gauche
  g.S.lvl = 200; g.invalidateStats();
  for (const id of ["force-c3", ...Array.from({ length: 10 }, (_, k) => `force-a0-${k}`), "force-key"]) assert.ok(g.takeSkill(id), id);
  assert.ok(reachedAchievements(g.S).includes("SKILL_KEYSTONE"));
  assert.ok(g.undoSkill());
  assert.ok(!activeSkillSet(g.S).has("force-key"));
});

test("arbre de compétences : conservé à l'ascension, réactivé au fil des niveaux", () => {
  const g = new Game(freshState());
  g.S.lvl = 30; g.S.best = g.S.zone = 30; g.invalidateStats();
  const path = ["vitality-c1", "vitality-c2", "vitality-c3", "vitality-a0-0", "vitality-a0-1"];
  for (const id of path) assert.ok(g.takeSkill(id), id);
  g.ascend();
  assert.equal(g.S.lvl, 1);
  assert.deepEqual(g.S.skills.order, path, "chemin conservé");
  const perm = g.S.prestige.skillPts;
  assert.ok(perm > 0, "points permanents gagnés");
  assert.equal(activeSkillSet(g.S).size - 1, Math.min(path.length, skillPointsTotal(g.S)));
  g.S.lvl = 20; g.invalidateStats();
  assert.equal(activeSkillSet(g.S).size - 1, path.length, "tout le chemin se réactive");
  assert.ok(skillPointsFree(g.S) >= 0);
});

test("samouraï : chaque 4e coup est un iaijutsu critique", () => {
  const g = new Game(freshState());
  g.setClass("samurai");
  g.S.zone = g.S.best = 6;
  const hits = [];
  g.on("heroAttack", ({ iai, crit, extra }) => { if (!extra) hits.push({ iai, crit }); });
  g.advance(40);
  const iais = hits.filter((h) => h.iai);
  assert.ok(iais.length >= 2, "iaijutsu déclenchés : " + iais.length);
  assert.ok(iais.every((h) => h.crit), "toujours critiques");
  assert.ok(hits.length >= 8);
});

test("vitesse : plumes, rafale, étoile filante, hors ligne", () => {
  const g = new Game(freshState());
  // Même graine pour les deux parties : seule la vitesse diffère (indépendant des tests précédents).
  const legs = (speed) => { setRandom(seeded(77)); const game = new Game(freshState()); game.S.speed = speed; game.invalidateStats(); let n = 0; game.on("spawn", () => n++); game.advance(120); return n; };
  const base = legs(0), nf = legs(100);
  setRandom(seeded(42));
  assert.ok(nf > base * 1.2, `+100 % de vitesse : plus de combats (${base} → ${nf})`);
  g.gainSpeed(1, "test");
  assert.equal(g.S.speed, 1);
  assert.ok(g.startEvent("wind"));
  assert.ok(g.moveMul() >= 2);
  g.advance(46);
  assert.ok(g.moveMul() < 2, "la rafale s'arrête");
  g.R.starT = 0.01; let star = false; g.on("star", () => { star = true; });
  g.advance(0.1);
  assert.ok(star && g.R.star, "une étoile passe");
  const sp0 = g.S.speed; // (une plume a pu tomber pendant la rafale)
  assert.ok(g.catchStar());
  assert.equal(g.S.speed, sp0 + 2);
  assert.ok(reachedAchievements(g.S).includes("SHOOTING_STAR"));
  const off0 = new Game(freshState()).applyOffline(3600).kills;
  const o = new Game(freshState()); o.S.speed = 100; o.invalidateStats();
  assert.ok(o.applyOffline(3600).kills > off0, "la vitesse compte hors ligne");
});

test("vente : uniquement ce qui n'améliore pas, jamais les légendaires", () => {
  const g = new Game(freshState());
  for (let i = 0; i < 20; i++) g.addToBag(g.newItem(i % 5 === 0 ? 4 : 0));
  g.autoEquip(); // un héros sans équipement est amélioré par tout objet
  for (let i = 0; i < 12; i++) g.addToBag(g.newItem(0));
  const keep = g.S.bag.filter((it) => it.r === 4 || g.isUpgrade(it)).length;
  const r = g.sellUseless();
  assert.equal(g.S.bag.length, keep);
  assert.ok(r.n > 0 && r.gold > 0);
  assert.ok(g.S.bag.every((it) => it.r === 4 || g.isUpgrade(it)));
});

test("vente : le bouton vend tout ce qui n'améliore pas, légendaires et pièces de panoplie compris (it. 1096)", () => {
  const g = new Game(freshState());
  for (let i = 0; i < 20; i++) g.addToBag(g.newItem(i % 5 === 0 ? 4 : 0));
  g.autoEquip();
  // (it. 3502) indépendant du tirage (la liste des pouvoirs a changé) : emplacements déjà équipés, pouvoirs sans effet sur la puissance
  const full = Object.keys(g.S.equip).filter((k) => g.S.equip[k]);
  const leg = g.newItem(4); leg.st = {}; leg.power = "p_sage"; leg.slot = full[0];
  const set = g.newItem(3); set.st = {}; set.power = null; set.slot = full[1]; set.set = "dusk"; delete (g.S.setsDone ||= {}).dusk;
  g.addToBag(leg); g.addToBag(set); g.invalidateStats();
  assert(!g.isUpgrade(leg) && !g.isUpgrade(set));
  g.sellUseless(); // automatismes : le légendaire reste
  assert(g.S.bag.includes(leg), "vente automatique : légendaire gardé");
  const r = g.sellUseless(true);
  assert(!g.S.bag.includes(leg) && !g.S.bag.includes(set), "le bouton vend aussi le légendaire et la pièce de panoplie");
  assert(g.S.bag.every((it) => g.isUpgrade(it)), "il ne reste que des améliorations");
  assert(r.n >= 2);
});

test("objets : 7 emplacements, types et matières variés", () => {
  const g = new Game(freshState());
  const names = new Set(), icons = new Set(), slots = new Set();
  for (let i = 0; i < 400; i++) { const it = g.newItem(0, 1 + (i % 40)); names.add(it.name.split(" ")[0]); icons.add(it.icon); slots.add(it.slot); assert.ok(it.color); }
  assert.equal(slots.size, 7);
  assert.ok(icons.size >= 25, "types d'icônes : " + icons.size);
  assert.ok(names.size >= 30, "noms de base : " + names.size);
});

test("boss : capacités spéciales", () => {
  const seen = new Set();
  for (const z of [1, 2, 3, 4, 6, 10, 20]) {
    const g = new Game(freshState());
    g.S.zone = g.S.best = z; g.S.lvl = 12 + z * 2; g.S.kills = g.lineup().length; g.invalidateStats();
    g.on("bossSkill", ({ id }) => seen.add(id));
    g.on("telegraph", () => seen.add("telegraph"));
    for (let i = 0; i < 4; i++) { g.S.kills = g.lineup().length; g.advance(40); }
  }
  // Chaque capacité déclenchée directement (le combat réel peut finir avant le coup dévastateur).
  const g2 = new Game(freshState());
  g2.S.lvl = 60; g2.invalidateStats();
  g2.on("bossSkill", ({ id }) => seen.add(id));
  g2.on("telegraph", () => seen.add("telegraph"));
  const boss = g2.makeMonster(true);
  boss.mech = ["enrage", "smash", "shell"];
  boss.hp = boss.max * 0.2; g2.R.mon = boss; g2.R.hp = g2.stats().hp * 50;
  for (let t = 0; t < 70; t++) g2.bossTick(boss, g2.stats(), 0.1);
  for (const id of ["enrage", "smash", "shell", "telegraph"]) assert.ok(seen.has(id), "capacité jamais vue : " + id);
});

test("récompense quotidienne : série de 7 jours", () => {
  const g = new Game(freshState());
  const days = ["2026-11-01", "2026-11-02", "2026-11-03", "2026-11-04", "2026-11-05", "2026-11-06", "2026-11-07"];
  let last;
  for (const d of days) { last = g.claimDaily(d); assert.ok(last); }
  assert.equal(last.day, 7);
  assert.ok(last.item && last.item.r >= 3, "coffre royal le 7e jour");
  assert.equal(g.claimDaily("2026-11-07"), null, "une seule fois par jour");
  assert.equal(g.claimDaily("2026-11-09").day, 1, "jour manqué : la série repart");
});

test("élites : affixes appliqués", () => {
  const g = new Game(freshState());
  const seen = new Set();
  for (let i = 0; i < 400; i++) {
    g.R.lineup = [{ type: "slime", elite: true, affix: ["fast", "armored", "vampiric", "furious"][i % 4] }, ...Array(9).fill({ type: "slime", elite: false })];
    g.R.lineupZone = g.S.zone; g.S.kills = 0;
    const m = g.makeMonster(false);
    seen.add(m.affix);
    if (m.affix === "fast") assert.ok(m.interval < 1.3);
    if (m.affix === "armored") assert.ok(m.max > 20);
  }
  assert.equal(seen.size, 4);
  // (it. 885) Épineux : renvoie 15 % des dégâts vraiment reçus, sans jamais achever le héros
  const gt = new Game(freshState()), hs = { ...gt.stats(), crit: 0, lifesteal: 0, poison: 0, burn: 0, combo: 0, firstStrike: 0 };
  const mt = { hp: 1e9, max: 1e9, def: 0, mech: [], affix: "thorny" };
  gt.R.hp = 1e6;
  gt.heroStrike(mt, hs, false);
  const dealt = 1e9 - mt.hp, lost = 1e6 - gt.R.hp;
  assert.ok(dealt > 0 && Math.abs(lost - dealt * ELITE_AFFIXES.thorny.thorns) < 1e-6 * dealt + 1e-9, "renvoi de 15 % : " + dealt + " → " + lost);
  gt.R.hp = 5; mt.hp = mt.max = 1e12;
  for (let i = 0; i < 20; i++) gt.heroStrike(mt, hs, false);
  assert.equal(gt.R.hp, 1, "jamais achevé");
  // (it. 934) Fuyant : esquive environ 20 % des coups (« Raté ! »), aucun dégât sur ces coups
  const ge = new Game(freshState()), me = { hp: 1e12, max: 1e12, def: 0, mech: [], affix: "elusive" };
  let miss = 0; ge.on("bossDodge", () => miss++);
  for (let i = 0; i < 2000; i++) ge.heroStrike(me, hs, false);
  assert.ok(miss > 300 && miss < 500, "esquives : " + miss + " / 2000");
  // coup fatal : seul ce qui restait au monstre compte
  gt.R.hp = 1e6; const mk = { hp: 1, max: 100, def: 0, mech: [], affix: "thorny" };
  gt.heroStrike(mk, hs, false);
  assert.ok(1e6 - gt.R.hp <= 0.15 + 1e-9, "excédent du coup fatal non renvoyé");
});

test("panoplies : pièces, bonus à 2 et 4 pièces", () => {
  const g = new Game(freshState());
  const pieces = {};
  for (let i = 0; i < 3000 && Object.keys(pieces).length < 4; i++) {
    const it = g.newItem(3, 10);
    if (it.set === "wind" && !pieces[it.slot]) { delete it.power; pieces[it.slot] = it; } // (sans pouvoir : certains donnent de la vitesse)
  }
  const list = Object.values(pieces);
  assert.equal(list.length, 4, "4 pièces différentes du Voyageur du vent");
  const mv0 = g.stats().moveSpd;
  list.slice(0, 2).forEach((it) => { g.S.equip[it.slot] = it; });
  g.invalidateStats();
  assert.equal(g.stats().moveSpd - mv0, 10, "bonus 2 pièces");
  list.slice(2).forEach((it) => { g.S.equip[it.slot] = it; });
  g.invalidateStats();
  assert.equal(g.stats().moveSpd - mv0, 35, "bonus 4 pièces");
  assert.ok(reachedAchievements(g.S).includes("FULL_SET"));
});

test("réforge : nouveaux bonus, le reste est conservé", () => {
  const g = new Game(freshState());
  g.S.gold = 1e9;
  const it = g.newItem(3, 10);
  it.plus = 3;
  const before = JSON.stringify(it.st), main = Object.keys(it.st)[0], mainV = it.st[main];
  let changed = false;
  for (let i = 0; i < 10 && !changed; i++) { assert.ok(g.reforge(it)); changed = JSON.stringify(it.st) !== before; }
  assert.ok(changed, "les bonus changent");
  assert.equal(it.st[main], mainV, "statistique principale conservée");
  assert.equal(it.plus, 3, "forge conservée");
  assert.equal(Object.keys(it.st).length, 1 + (it.r === 4 ? 3 : 2), "nombre de bonus (épique ou légendaire)");
  const common = g.newItem(0); common.r = 0;
  assert.ok(!g.reforge(common), "pas de réforge sans bonus");
});

test("Enclume stellaire (demande 28) : objet remonté au niveau du record, très cher, déblocage requis", () => {
  const g = new Game(freshState()), S = g.S;
  S.best = 60; S.zone = 60; S.gold = 1e30;
  const it = g.newItem(3, 10); it.plus = 2; it.set = "dawn";
  const st0 = { ...it.st }, main = Object.keys(it.st)[0];
  delete S.unlocks.starAnvil;
  assert.ok(!g.levelItem(it), "pas sans le déblocage");
  S.unlocks.starAnvil = true;
  const cost = M_rules_js.levelUpCost(it, S), gold0 = S.gold;
  assert.ok(cost > M_rules_js.reforgeCost(it) * 1000, "bien plus cher qu'une réforge");
  assert.ok(g.levelItem(it));
  assert.equal(it.il, 60); assert.equal(it.plus, 2); assert.equal(it.set, "dawn");
  assert.deepEqual(Object.keys(it.st).sort(), Object.keys(st0).sort(), "mêmes statistiques");
  for (const k in st0) assert.ok(it.st[k] > st0[k], "chaque statistique grandit : " + k);
  assert.ok(it.st[main] > st0[main] * 3, "la principale grandit nettement");
  assert.equal(S.gold, gold0 - cost);
  assert.ok(!g.levelItem(it), "déjà au niveau du record : rien");
  S.gold = 0; const it2 = g.newItem(1, 10);
  assert.ok(!g.levelItem(it2), "pas assez d'or");
});

test("héros ajoutés : au moins une branche de talents différente de leur modèle (étude des concurrents)", () => {
  const { TREES } = M_talents_js, { CLASSES } = M_classes_js;
  for (const [cls, def] of Object.entries(CLASSES)) {
    if (!def.tree) continue;
    const sig = (k) => TREES[k].map((b) => JSON.stringify(b.talents.map((t) => t.eff)));
    const mine = sig(cls), model = sig(def.tree);
    assert.ok(mine.some((x, i) => x !== model[i]), cls + " a les mêmes effets que " + def.tree);
  }
});

test("silhouette : plume et cape pour un casque / une armure épiques, ajoutées pareil sur les trois images", () => {
  const { gearRows } = M_equipvis_js, { CLASS_ART } = M_art_js;
  for (const [cls, art] of Object.entries(CLASS_ART)) {
    const v = { plume: "#c08cff", cape: "#3a6ab8" };
    // Autant de rangées ajoutées sur chaque image (le dessin d'attaque peut déjà différer d'une rangée).
    const h = ["walk1", "walk2", "attack"].map((f) => gearRows(art[f], v).length - art[f].length);
    assert.ok(h[0] === h[1] && h[1] === h[2], cls + " : rangées ajoutées différentes entre les images");
    assert.equal(gearRows(art.walk1, {}), art.walk1, "sans plume ni cape : dessin inchangé");
    if (art.walk1.some((r) => r.includes("A") || r.includes("a"))) assert.ok(gearRows(art.walk1, { cape: "#000000" }).some((r) => r.includes("C")), cls + " : pas de cape");
  }
});

test("événement Pluie d'éclats : seulement après une ascension ; les victoires donnent des éclats", () => {
  const { EVENTS } = M_events_js;
  const g = new Game(freshState());
  assert.equal(EVENTS.shardfall.req(g.S), false, "pas avant la première ascension");
  g.S.prestige.count = 1;
  assert.equal(EVENTS.shardfall.req(g.S), true);
  assert.ok(g.startEvent("shardfall"));
  const s0 = g.S.prestige.shards, t0 = g.S.prestige.total;
  for (let i = 0; i < 200; i++) { g.R.mon = g.makeMonster(false); g.killMonster(); g.R.events.shardfall = 30; }
  assert.ok(g.S.prestige.shards > s0 + 20, "≈ 25 % des victoires : " + (g.S.prestige.shards - s0));
  assert.equal(g.S.prestige.total - t0, g.S.prestige.shards - s0, "comptés aussi au total (lueur)");
});

test("succès Chroniqueur : toutes les chroniques avant la victoire", () => {
  const S = freshState(), { CHRONICLES } = M_story_js;
  assert.ok(!M_achievements_js.reachedAchievements(S).includes("CHRONICLER"));
  for (const c of CHRONICLES) if (c.id !== "dawn") S.story.read[c.id] = true;
  assert.ok(M_achievements_js.reachedAchievements(S).includes("CHRONICLER"));
});

test("astuce duo : proposée quand un héros de l'autre portée est libre, plus une fois le duo formé", () => {
  const g = new Game(freshState()), S = g.S;
  S.tabsOpen = { ...(S.tabsOpen || {}), class: true };
  S.settings.hints = Object.fromEntries(M_hints_js.HINTS.filter((h) => h.id !== "duo").map((h) => [h.id, true]));
  const duo = () => (M_hints_js.nextHint(g) || {}).id === "duo";
  assert.ok(!duo(), "personne à prendre en duo");
  S.classesUnlocked = ["warrior", "ranger"];
  assert.ok(duo(), "un héros à distance libre : l'astuce vient");
  S.partner = "ranger";
  assert.ok(!duo(), "duo formé : plus d'astuce");
});

test("astuce skillpath (it. 2376) : après celle d'ouverture des Compétences, à 5 points libres seulement", () => {
  const g = new Game(freshState()), S = g.S;
  S.tabsOpen = { ...(S.tabsOpen || {}), skills: true };
  S.settings.hints = Object.fromEntries(M_hints_js.HINTS.filter((h) => h.id !== "skillpath" && h.id !== "skills").map((h) => [h.id, true]));
  S.skills.order = []; S.lvl = 30;
  const sp = () => (M_hints_js.nextHint(g) || {}).id === "skillpath";
  assert.ok(!sp(), "astuce d'ouverture pas encore vue");
  S.settings.hints.skills = true;
  assert.ok(sp(), "15 points libres : l'astuce vient");
  S.lvl = 8;
  assert.ok(!sp(), "4 points libres : pas encore");
  S.lvl = 30; markHint(g, "skillpath");
  assert.ok(!sp(), "vue une fois : plus jamais");
});

test("plein écran (bon voisin) : états Windows lus, rien hors de Windows", () => {
  const fw = createRequire(import.meta.url)("../src/main/fullscreen-watch.js");
  assert.equal(fw.parseState("3\r"), true, "jeu D3D en plein écran");
  assert.equal(fw.parseState("2"), true); assert.equal(fw.parseState("4"), true);
  assert.equal(fw.parseState("5"), false, "état normal");
  assert.equal(fw.parseState("Exception"), null, "ligne illisible ignorée");
  let calls = 0;
  const w = fw.watchFullscreen({ onChange: () => calls++, platform: "linux" });
  w.stop();
  assert.equal(calls, 0, "Linux : aucun processus, aucun changement");
});

test("Quoi de neuf : rien pour une partie neuve, une fois pour une ancienne sauvegarde", () => {
  const { newsDue, markNews } = M_news_js;
  assert.equal(newsDue(freshState()), false, "partie neuve");
  const old = freshState(); old.stats.kills = 50; old.story.intro = true; delete old.settings.newsSeen;
  const S = migrate(JSON.parse(JSON.stringify(old)));
  assert.equal(newsDue(S), true, "ancienne sauvegarde : à annoncer");
  markNews(S);
  assert.equal(newsDue(S), false, "une seule fois");
  // Éditions : seulement celles qui n'ont pas été lues, la plus récente d'abord
  const { NEWS_EDITIONS, NEWS_ID, newsItems } = M_news_js;
  assert.equal(NEWS_ID, NEWS_EDITIONS.length);
  const last = NEWS_EDITIONS[NEWS_ID - 1];
  assert.deepEqual(newsItems(NEWS_ID - 1), last, "dernière édition seule");
  assert.equal(newsItems(0).length, NEWS_EDITIONS.flat().length, "toutes si aucune lue");
  assert.equal(newsItems(0)[0], last[0], "la plus récente d'abord");
  assert.equal(newsItems(NEWS_ID).length, 0);
  // Au plus 3 éditions affichées ; les plus anciennes sont comptées (« … et N nouveautés plus anciennes »)
  const { newsShown, NEWS_MAX_EDITIONS } = M_news_js, sh = newsShown(0);
  assert.equal(sh.items.length + sh.older, NEWS_EDITIONS.flat().length, "rien ne se perd dans le compte");
  // (it. 1442) au moins les 3 dernières éditions, puis d'autres tant que le total reste sous NEWS_FILL_ITEMS
  const three = NEWS_EDITIONS.slice(-NEWS_MAX_EDITIONS).flat().length;
  assert.ok(sh.items.length >= three, "au moins les 3 dernières éditions");
  assert.ok(sh.items.length === three || sh.items.length <= M_news_js.NEWS_FILL_ITEMS, "complément sous la limite : " + sh.items.length);
  assert.deepEqual(sh.items.slice(0, three), NEWS_EDITIONS.slice(-NEWS_MAX_EDITIONS).reverse().flat(), "les plus récentes d'abord");
  assert.equal(newsShown(NEWS_ID - 1).older, 0);
  // (it. 2594) pages suivantes : toutes les nouveautés se lisent, chacune une fois, aucune page au-delà de la limite (sauf 3 éditions)
  let skip = 0, seenItems = [], pages = 0;
  while (pages < 500) { const p = newsShown(0, skip); seenItems.push(...p.items); pages++; if (!p.older) break; assert.ok(p.shown > 0); skip += p.shown; }
  assert.equal(seenItems.length, NEWS_EDITIONS.flat().length, "toutes les nouveautés atteintes page après page");
  assert.deepEqual(seenItems, NEWS_EDITIONS.slice().reverse().flat(), "dans l'ordre, sans doublon");
});

test("sorts (demande D) : propres à chaque héros, lancés en combat, gardés à l'ascension, sauvegarde abîmée", () => {
  const { SPELLS, SPELL_INDEX, classSpells, spellPrice, SPELL_MAX } = M_spells_js;
  for (const c of CLASS_KEYS) assert.equal(classSpells(c).length, 3, c + " : trois sorts");
  assert.equal(new Set(SPELLS.map((x) => x.name)).size, SPELLS.length, "60 noms tous différents");
  const g = new Game(freshState()); g.S.cls = "warrior"; g.S.best = g.S.zone = 10; g.S.gold = 1e12;
  assert.ok(!g.learnSpell("warrior.1"), "2e sort : zone 22 pas atteinte");
  assert.ok(!g.learnSpell("mage.0"), "pas les sorts d'un autre héros");
  const before = g.S.gold; assert.ok(g.learnSpell("warrior.0"), "Tourbillon appris"); assert.equal(g.S.spells["warrior.0"], 1);
  assert.equal(before - g.S.gold, spellPrice(SPELL_INDEX["warrior.0"], 0), "prix du rang 1");
  g.S.gold = spellPrice(SPELL_INDEX["warrior.0"], 1) * 3.6; const nmax = g.learnSpellMax("warrior.0");
  assert.ok(nmax >= 2 && g.S.spells["warrior.0"] === 1 + nmax, "« max » : plusieurs rangs d'un coup (" + nmax + ")");
  g.S.gold = 1e40; g.learnSpellMax("warrior.0"); assert.equal(g.S.spells["warrior.0"], SPELL_MAX, "rang maximal");
  // En combat : le sort part tout seul et blesse le monstre
  let cast = 0; g.on("spell", ({ id }) => { if (id === "warrior.0") cast++; });
  g.R.mon = g.makeMonster(false); g.R.mon.hp = g.R.mon.max = 1e15; g.R.mode = "fight"; g.R.hp = 1e9; g.R.spellT = { "warrior.0": 0 };
  const hp0 = g.R.mon.hp; g.castSpells(g.R.mon, g.stats(), 0.1);
  assert.equal(cast, 1, "sort lancé"); assert.equal(g.S.stats.spells, 1, "statistique des sorts lancés"); assert.ok(g.R.mon.hp < hp0, "dégâts du sort"); assert.ok(g.R.spellT["warrior.0"] === spellCd(SPELL_INDEX_T["warrior.0"], SPELL_MAX), "recharge relancée (rang 50 : moitié)");
  // Perçant (demande H) : le Tourbillon (lames) met de côté 50 % de ses dégâts pour le monstre suivant
  // (demande R : la file est frappée tout de suite ; au rang 50, six monstres)
  const nextSlot = g.lineup()[g.S.kills + 1]; assert.ok(nextSlot.pierced > 0, "dégâts perçants sur le suivant de la file");
  const reserve = nextSlot.pierced; g.S.kills += 1; g.R.mon = null; g.R.mode = "walk"; g.R.spawnT = 0; g.step(0.05);
  assert.ok(g.R.mon && g.R.mon.hp < g.R.mon.max && g.R.mon.hp >= 1, "le suivant arrive blessé, jamais mort d'office");
  assert.ok(g.R.mon.max - g.R.mon.hp <= reserve + 1e-6 && nextSlot.pierced === 0, "réserve consommée");
  // Soin (rôdeur) et bouclier (guerrier)
  const h = new Game(freshState()); h.S.cls = "ranger"; h.S.best = h.S.zone = 60; h.S.spells = { "ranger.1": 1 }; const hs = h.stats();
  h.R.mon = h.makeMonster(false); h.R.mon.hp = 1e15; h.R.hp = hs.hp * 0.5; h.R.spellT = { "ranger.1": 0 };
  h.castSpells(h.R.mon, hs, 0.1); assert.ok(h.R.hp > hs.hp * 0.5, "soin");
  const k = new Game(freshState()); k.S.cls = "warrior"; k.S.spells = { "warrior.1": 1 }; k.R.mon = k.makeMonster(false); k.R.mon.hp = 1e15; k.R.shield = 0; k.R.spellT = { "warrior.1": 0 };
  k.castSpells(k.R.mon, k.stats(), 0.1); assert.ok(k.R.shield > 0, "bouclier");
  // Les sorts d'un autre héros ne partent pas
  const o = new Game(freshState()); o.S.cls = "warrior"; o.S.spells = { "mage.0": 5 }; o.R.mon = o.makeMonster(false); o.R.mon.hp = o.R.mon.max = 1e15; o.R.spellT = { "mage.0": 0 };
  const hp1 = o.R.mon.hp; o.castSpells(o.R.mon, o.stats(), 0.1); assert.equal(o.R.mon.hp, hp1, "sort d'un autre héros : rien");
  // Astuce : un sort abordable du héros actuel, pas encore appris, mène à « Sorts et attaque »
  const t = new Game(freshState()); t.S.cls = "warrior"; t.S.best = t.S.zone = 12; t.S.gold = 1e12; t.S.tabsOpen = { ...(t.S.tabsOpen || {}), class: true };
  t.S.settings.hints = Object.fromEntries(M_hints_js.HINTS.filter((x) => x.id !== "spell").map((x) => [x.id, true]));
  const ht = nextHint(t); assert.ok(ht && ht.id === "spell" && ht.tab === "class" && ht.sec === "style", "astuce du sort : " + (ht && ht.id));
  const td = t.todoNow().find((x) => x.id === "spell"); assert.ok(td && td.tab === "class" && td.sec === "style", "« À faire » : sort à apprendre"); assert.equal(td.sid, "warrior.0", "(it. 2532) son identifiant, pour l'apprendre d'un clic");
  t.learnSpell("warrior.0"); const ht2 = nextHint(t); assert.ok(!ht2 || ht2.id !== "spell", "sort appris : plus d'astuce"); assert.ok(!t.todoNow().some((x) => x.id === "spell" && x.name === "Tourbillon"), "Tourbillon appris : plus dans « À faire »");
  assert.deepEqual(ACH_PROGRESS.SPELLS_ALL3(t.S), [1, 3], "Grimoire complet : 1 sort sur 3");
  { const m = SPELL_INDEX_T["mage.2"]; assert.deepEqual([1, 9, 10, 25, 50].map((r) => spellCd(m, r)), [20, 20, 18, 16, 10], "recharge : -10 % tous les 10 rangs"); }
  { const S3 = { ...t.S, spells: { "mage.0": 1, "mage.1": 2, "mage.2": 1, "warrior.0": 1 } }; assert.ok(ACH_T.find((a) => a.id === "SPELLS_ALL3").test(S3), "Grimoire complet : trois sorts du mage"); }
  // Grimoire des sorts : améliore tout seul le moins cher, sous un dixième de l'or ; coupé = rien
  const gb = new Game(freshState()); gb.S.cls = "warrior"; gb.S.best = gb.S.zone = 60; gb.S.unlocks.spellBook = true; gb.S.gold = 1e15;
  assert.ok(gb.autoSpells() > 0 && Object.keys(gb.S.spells).length > 0, "Grimoire : rangs achetés"); assert.equal(gb.autoSpells(), 0, "au plus une fois par minute de jeu");
  const gb2 = new Game(freshState()); gb2.S.cls = "warrior"; gb2.S.best = gb2.S.zone = 60; gb2.S.unlocks.spellBook = true; gb2.S.gold = 1e15; gb2.S.settings.autoSpells = false;
  assert.equal(gb2.autoSpells(), 0, "Grimoire coupé : rien");
  // Ascension : gardés
  g.S.best = g.S.zone = 30; assert.ok(g.ascend()); assert.equal(g.S.spells["warrior.0"], SPELL_MAX, "sorts gardés à l'ascension");
  // Sauvegarde abîmée : sort inconnu et rang illisible retirés, rang trop grand borné
  const bad = JSON.parse(JSON.stringify(g.S)); bad.spells = { "warrior.0": 99, inconnu: 3, "mage.1": "x", "mage.2": 2.7 };
  assert.deepEqual(migrate(bad).spells, { "warrior.0": SPELL_MAX, "mage.2": 2 });
  const bad2 = JSON.parse(JSON.stringify(g.S)); bad2.spells = "x"; assert.deepEqual(migrate(bad2).spells, {});
});

test("synergies de duo : un partenaire attitré par héros, bonus appliqué au duo formé", () => {
  const { DUO_SYNERGIES, duoSynergy, CLASS_KEYS, isRanged } = M_classes_js;
  const seen = new Set();
  for (const d of DUO_SYNERGIES) { assert.notEqual(isRanged(d.a), isRanged(d.b), d.name + " : une portée de chaque"); seen.add(d.a); seen.add(d.b); }
  assert.equal(seen.size, CLASS_KEYS.length, "chaque héros a un duo idéal, une seule fois");
  assert.equal(duoSynergy("ranger", "warrior").name, "Frères d’armes", "dans les deux sens");
  const g = new Game(freshState()); g.S.classesUnlocked = ["warrior", "ranger", "mage"];
  g.choosePartner("mage"); const a0 = g.stats().atk;
  g.S.partner = "ranger"; g.invalidateStats(); const a1 = g.stats().atk;
  assert.ok(a1 > a0, "Frères d’armes : plus d’attaque qu’un duo sans synergie");
  assert.ok(M_achievements_js.reachedAchievements(g.S).includes("DUO_SYNERGY"), "succès « Duo parfait »");
  g.S.partner = "mage"; g.S.nextPartner = null; g.S.tabsOpen = { ...(g.S.tabsOpen || {}), class: true };
  const nh = (gg) => { for (let i = 0; i < 40; i++) { const h = M_hints_js.nextHint(gg); if (!h || h.id === "synergy") return h; gg.S.settings.hints[h.key] = true; } return null; };
  const h = nh(g);
  assert.ok(h && h.id === "synergy" && h.text.includes("Rôdeur"), "astuce : duo idéal libre proposé");
  g.S.nextPartner = "ranger"; assert.ok(!M_hints_js.nextHint(g) || M_hints_js.nextHint(g).id !== "synergy", "plus d’astuce une fois choisi");
});

test("déblocages : une icône propre à chacun, dessinée", () => {
  const src = fs.readFileSync(new URL("../src/renderer/render/shopart.js", import.meta.url), "utf8");
  const icons = UNLOCKS.map((u) => u.icon);
  assert.equal(new Set(icons).size, icons.length, "aucune icône partagée entre deux déblocages");
  for (const i of icons) assert.ok(new RegExp("\\n  " + i + ":\\s*\\[").test(src), "icône dessinée : " + i);
});

test("compétences : chaque effet de l'arbre a son icône (demande 34)", () => {
  const { SKILL_TREE } = M_skilltree_js, keys = new Set(M_skillicons_js.SKILL_ICON_KEYS);
  for (const n of Object.values(SKILL_TREE.nodes)) assert.ok(keys.has(M_skillicons_js.skillIconKey(n)), "icône manquante : " + n.id + " " + M_skillicons_js.skillIconKey(n));
  // Chaque nœud remarquable et chaque clé de voûte a un dessin unique.
  const uniq = new Set(M_skillicons_js.UNIQUE_SKILL_ICONS);
  for (const n of Object.values(SKILL_TREE.nodes)) if (n.kind === "notable" || n.kind === "keystone") assert.ok(uniq.has(n.id), "dessin unique manquant : " + n.id + " (" + n.name + ")");
});

test("familiers : chaque familier a un dessin, les rares sont plus rares", () => {
  const { PET_ART } = M_art_js;
  const { PETS: list, rollPet } = M_pets_js;
  for (const p of list) assert.ok(PET_ART[p.id], "dessin manquant : " + p.id);
});
{
  const { PETS: list, rollPet } = M_pets_js;
  const { rand } = M_util_js;
  const n = {};
  for (let i = 0; i < 20000; i++) { const p = rollPet(rand); n[p.id] = (n[p.id] || 0) + 1; }
  test("familiers : tirage pondéré", () => { assert.ok(n.phoenix < n.cat / 2, `phénix ${n.phoenix} / chaton ${n.cat}`); assert.ok(n.rabbit < n.cat); });
}

{
  const { DAY_MODS, dayModFor, DAY_MOD_KEYS } = M_daymods_js;
  test("bénédiction du jour : déterministe, variée, appliquée", () => {
    assert.equal(dayModFor("2026-11-08"), dayModFor("2026-11-08"));
    const seen = new Set();
    for (let d = 1; d <= 60; d++) seen.add(dayModFor(`2026-01-${String(d).padStart(2, "0")}`));
    assert.ok(seen.size >= 5, "trop peu de variété : " + seen.size);
    const g = new Game(freshState());
    const before = heroStats(g.S);
    let day = null;
    for (let d = 1; d <= 31 && !day; d++) if (dayModFor(`2026-03-${String(d).padStart(2, "0")}`) === "fury") day = `2026-03-${String(d).padStart(2, "0")}`;
    g.claimDaily(day);
    assert.equal(g.S.daily.mod, "fury");
    assert.ok(heroStats(g.S).atk > before.atk);
    for (const k of DAY_MOD_KEYS) assert.ok(DAY_MODS[k].name && DAY_MODS[k].desc);
  });
  test("bénédictions vécues : retenues jour après jour, sauvegarde ancienne ou abîmée tolérée (it. 1224)", () => {
    const g = new Game(freshState());
    const mods = new Set();
    for (let d = 1; d <= 20; d++) { const day = `2026-04-${String(d).padStart(2, "0")}`; g.claimDaily(day); mods.add(dayModFor(day)); }
    for (const m of mods) assert.ok(g.S.daily.seen[m], m);
    const raw = JSON.parse(JSON.stringify(g.S)); raw.daily = { last: "2026-04-01", streak: 1, mod: "fury" }; // avant l'it. 1224
    assert.ok(migrate(raw).daily.seen.fury);
    raw.daily.seen = "abîmé";
    assert.equal(typeof migrate(raw).daily.seen, "object");
  });
  test("succès « Dix jours bénis » : les dix bénédictions vécues (it. 1232)", () => {
    const g = new Game(freshState()); g.S.daily.seen = {};
    for (const k of DAY_MOD_KEYS.slice(1)) g.S.daily.seen[k] = true;
    assert.ok(!M_achievements_js.reachedAchievements(g.S).includes("BLESSINGS_ALL"));
    g.S.daily.seen[DAY_MOD_KEYS[0]] = true;
    assert.ok(M_achievements_js.reachedAchievements(g.S).includes("BLESSINGS_ALL"));
  });
  test("collection des bénédictions : +1 % d'expérience par bénédiction vécue (it. 1226)", () => {
    const g = new Game(freshState()); g.S.daily.mod = null; g.S.daily.seen = {}; g.invalidateStats();
    const x0 = heroStats(g.S).xp || 0;
    g.S.daily.seen = { gold: true, wind: true, shadows: true, inconnue: true }; g.invalidateStats();
    assert.equal(Math.round(((heroStats(g.S).xp || 0) - x0) * 100) / 100, 3);
  });
  test("succès « Fléau des champions » : 25 champions, progression affichée (it. 1266)", () => {
    const g = new Game(freshState()); g.S.stats.champions = 24;
    assert.deepEqual(ACH_PROGRESS.CHAMPIONS_25(g.S), [24, 25]);
    // (it. 1395) Démineur : 25 élites explosives (compteur par sorte du Bestiaire)
    g.S.stats.affixesSeen = { explosive: 24 }; assert.deepEqual(ACH_PROGRESS.EXPLOSIVE_25(g.S), [24, 25]);
    assert.ok(!ACH_T.find((a) => a.id === "EXPLOSIVE_25").test(g.S));
    g.S.stats.affixesSeen.explosive = 25; assert.ok(ACH_T.find((a) => a.id === "EXPLOSIVE_25").test(g.S));
    assert.ok(!ACH_T.find((a) => a.id === "CHAMPIONS_25").test(g.S));
    g.S.stats.champions = 25; assert.ok(ACH_T.find((a) => a.id === "CHAMPIONS_25").test(g.S));
    // (it. 1430) Pilleur de coffres : 50 coffres au trésor
    g.S.stats.chests = 49; assert.deepEqual(ACH_PROGRESS.CHESTS_50(g.S), [49, 50]); assert.ok(!ACH_T.find((a) => a.id === "CHESTS_50").test(g.S));
    g.S.stats.chests = 50; assert.ok(ACH_T.find((a) => a.id === "CHESTS_50").test(g.S));
  });
  test("récompense d'une seule potion : « 1 potion » au singulier (it. 1283)", () => {
    const g = new Game(freshState()); g.S.potions = 0; g.S.log = [];
    g.S.quests.slots[0] = { uid: 995, kind: "kill", goal: 1, progress: 1, stars: 1, reward: { potions: 1 } };
    g.claimQuest(995);
    const line = g.S.log.find((l) => /potion/.test(l)) || "";
    assert.ok(/1\spotion(?!s)/.test(line), line);
  });
  test("chaque familier a son dessin, toutes ses images de même largeur (it. 1282)", () => {
    for (const p of M_pets_js.PETS) {
      const art = M_art_js.PET_ART[p.id];
      assert.ok(art && art.frames.length >= 2, "dessin de " + p.id);
      for (const f of art.frames) for (const row of f) assert.equal(row.length, f[0].length, p.id + " : « " + row + " »");
    }
  });
  test("checklist Steam : le nombre de succès suit le jeu (it. 1320)", () => {
    const md = fs.readFileSync(new URL("../steam/checklist.md", import.meta.url), "utf8");
    const nums = [...md.matchAll(/Succès : (\d+), noms|créer les (\d+) « API Name »/g)].map((m) => +(m[1] || m[2]));
    assert.ok(nums.length >= 2 && nums.every((n) => n === ACH_T.length), "checklist : " + nums.join(", ") + " pour " + ACH_T.length + " succès");
  });
  test("chaque succès a son icône Steam (achicons.html et les deux PNG, it. 1303)", () => {
    const html = fs.readFileSync(new URL("./steam-capsules/achicons.html", import.meta.url), "utf8");
    for (const a of ACH_T) {
      assert.ok(new RegExp("\\b" + a.id + ": \"").test(html), "icône non choisie dans achicons.html : " + a.id);
      for (const f of [a.id + ".png", a.id + "_gray.png"]) assert.ok(fs.existsSync(new URL("../steam/achievement-icons/" + f, import.meta.url)), "icône absente : " + f + " (scripts/steam-capsules/achicons.js)");
    }
  });
  test("élite venimeuse : empoisonne le héros, sans jamais l'achever (it. 1309)", () => {
    let poisoned = false;
    for (let k = 0; k < 40 && !poisoned; k++) {
      const g = new Game(freshState());
      for (let i = 0; i < 2000 && g.R.mode !== "fight"; i++) g.advance(0.05);
      Object.assign(g.R.mon, { elite: true, affix: "venomous", hp: 1e30, max: 1e30 });
      for (let i = 0; i < 300 && !poisoned; i++) { g.advance(0.05); if (g.R.venomT > 0) poisoned = true; }
      if (poisoned) { g.R.hp = 2; g.R.atkT = 99; g.R.mon.atk = 0; g.S.potions = 0; for (let i = 0; i < 40; i++) g.advance(0.1); assert.ok(g.R.hp >= 1, "le venin n'achève pas : " + g.R.hp); }
    }
    assert.ok(poisoned, "le héros finit empoisonné");
  });
  test("Écho des lames : chaque coup frappe deux fois (it. 1304)", () => {
    const strikes = (echo) => { const g = new Game(freshState()); for (let i = 0; i < 2000 && g.R.mode !== "fight"; i++) g.advance(0.05);
      const m = g.R.mon; m.hp = m.max = 1e30; let n = 0; const orig = g.heroStrike.bind(g); g.heroStrike = (...a) => { n++; return orig(...a); };
      if (echo) g.R.events.echo = 999; for (let i = 0; i < 100; i++) g.advance(0.1); return n; };
    const a = strikes(false), b = strikes(true);
    assert.ok(b >= a * 1.8, "coups : " + a + " → " + b);
  });
  test("chaque événement rare a son propre son (sound.js, it. 1302)", () => {
    const src = fs.readFileSync(new URL("../src/renderer/render/sound.js", import.meta.url), "utf8");
    for (const k of Object.keys(EVENTS_T)) assert.ok(src.includes(`case "${k}":`), "son manquant : " + k);
  });
  test("capacités de boss annoncées (emit bossSkill) : chacune a son son et figure dans le rendu des sons de l'autotest (it. 4373)", () => {
    const game = fs.readFileSync(new URL("../src/renderer/game/game.js", import.meta.url), "utf8");
    const snd = fs.readFileSync(new URL("../src/renderer/render/sound.js", import.meta.url), "utf8");
    const st = fs.readFileSync(new URL("../src/main/selftest.js", import.meta.url), "utf8");
    const ids = [...new Set([...game.matchAll(/emit\("bossSkill", \{ id: "(\w+)"/g)].map((m) => m[1]))];
    assert.ok(ids.length >= 15 && ids.includes("goldshell"), "annonces trouvées : " + ids.length);
    for (const id of ids) {
      if (id === "smash") continue; // son à part (coup dévastateur, sound.js « smash »)
      assert.ok(snd.includes(`case "${id}":`), "son manquant : " + id);
      assert.ok(st.includes(`"${id}"`), "absent du rendu des sons de l'autotest : " + id);
    }
  });
  test("répliques du héros (strip.js SPEECH) : aucune clé en double (it. 4306 : la seconde écrasait la première sans erreur)", () => {
    const src = fs.readFileSync(new URL("../src/renderer/render/strip.js", import.meta.url), "utf8");
    const i = src.indexOf("const SPEECH = {"); assert.ok(i >= 0);
    const block = src.slice(i, src.indexOf("\n};", i));
    const keys = [...block.matchAll(/^ {2}([A-Za-z_]\w*): \[/gm)].map((m) => m[1]);
    assert.ok(keys.length > 30, "clés trouvées : " + keys.length);
    const dup = keys.filter((k, j) => keys.indexOf(k) !== j); assert.deepEqual(dup, [], "en double : " + dup.join(", "));
  });
  test("chaque sorte de quête a sa propre icône et un poids de tirage (it. 1300)", () => {
    const ui = fs.readFileSync(new URL("../src/renderer/ui/tabs/quests.js", import.meta.url), "utf8");
    const icons = ui.slice(ui.indexOf("const KIND_ICON"), ui.indexOf("};", ui.indexOf("const KIND_ICON")));
    const game = fs.readFileSync(new URL("../src/renderer/game/quests.js", import.meta.url), "utf8");
    const weights = game.slice(game.indexOf("const WEIGHTS"), game.indexOf("};", game.indexOf("const WEIGHTS")));
    for (const k of Object.keys(M_quests_js.QUEST_TEMPLATES)) {
      assert.ok(new RegExp("\\b" + k + ": \\(").test(icons), "icône manquante : " + k + " (repli sur celle des chasses)");
      assert.ok(new RegExp("\\b" + k + ": \\d").test(weights), "poids de tirage manquant : " + k);
    }
  });
  test("chaque bénédiction du jour a sa réplique du héros (strip.js dm_<clé>, it. 1299)", () => {
    const src = fs.readFileSync(new URL("../src/renderer/render/strip.js", import.meta.url), "utf8");
    for (const k of DAY_MOD_KEYS) assert.ok(src.includes("dm_" + k + ":"), "réplique manquante : dm_" + k);
  });
  test("déblocage Forge : la description annonce le niveau maximal réel (it. 1328)", () => {
    const f = UNLOCKS.find((u) => u.id === "forge");
    const MAX_PLUS = MAX_PLUS_T;
    assert.ok(f.desc.includes("+" + MAX_PLUS), f.desc + " / MAX_PLUS " + MAX_PLUS);
  });
  test("reliques : les chiffres des effets suivent RELIC_POWER et DRONE (it. 1327)", () => {
    const R = M_relics_js, fr = (x) => String(+x.toFixed(2)).replace(".", ","), P = (x) => fr(x * 100) + " %";
    const E = (id) => R.RELICS[id].effect;
    const want = {
      drone: [fr(R.DRONE.every) + " s", P(R.DRONE.pct), P(R.DRONE.bossPct), P(R.DRONE.atk)],
      heart: ["−" + P(1 - R.RELIC_POWER.heartGuard), P(R.RELIC_POWER.heartRegen)],
      blade: [fr(R.RELIC_POWER.blade)],
      crown: [P(R.RELIC_POWER.crownGold - 1)],
    };
    for (const [id, list] of Object.entries(want)) for (const w of list) assert.ok(E(id).includes(w), id + " : « " + w + " » absent de « " + E(id) + " »");
    assert.equal(R.RELIC_POWER.crown, 2, "couronne : « doublés »");
  });
  test("consommables : les chiffres des descriptions suivent les constantes (it. 1326)", () => {
    const S = M_shop_js, by = Object.fromEntries(S.CONSUMABLES.map((c) => [c.id, c]));
    const P = (x) => Math.round(x * 100) + " %";
    const pot = by.potion.desc;
    assert.ok(pot.includes(P(S.POTION_THRESHOLD)) && pot.includes(P(S.POTION_HEAL)) && pot.includes(String(S.POTION_MAX)), pot);
    for (const [id, eff] of Object.entries(S.BUFF_EFFECTS)) {
      const d = by[id].desc;
      for (const v of new Set(Object.values(eff))) assert.ok(d.includes(v + " %"), id + " : « " + v + " % » absent de « " + d + " »");
      assert.ok(d.includes(by[id].duration / 60 + " min") && d.includes(S.BUFF_CAP_S / 3600 + " h"), id + " : durée / cumul : " + d);
    }
  });
  test("Rafale de vent : la vitesse de déplacement double vraiment (« ×2 », it. 1325)", () => {
    const g = new Game(freshState()); g.S.stats.feathers = 0; const base = g.moveMul();
    g.R.events.wind = 30; assert.equal(g.moveMul(), base * 2);
    assert.ok(/×2/.test(EVENTS_T.wind.text));
  });
  test("capacités de boss : les chiffres des descriptions suivent les constantes (it. 1324)", () => {
    const B = M_bosses_js, D = (k) => B.BOSS_MECHANICS[k].desc, P = (x) => Math.round(x * 100) + " %";
    const want = {
      bulwark: [P(B.BULWARK.cut), P(B.BULWARK.above)],
      fury: [B.FURY.every + " s", P(1 - B.FURY.speed), B.FURY.max + " fois"],
      venom: [B.VENOM.every + " s", B.VENOM.s + " s", P(B.VENOM.pct)],
      tenacious: [P(B.TENACIOUS.back)],
      curse: [B.CURSE.every + " s", B.CURSE.s + " s", P(B.CURSE.hurt)],
    };
    for (const [k, list] of Object.entries(want)) for (const w of list) assert.ok(D(k).includes(w), k + " : « " + w + " » absent de « " + D(k) + " »");
    assert.ok(/moitié/.test(D("scales")) && B.SCALES.keep === 0.5, "écailles : la moitié du bonus");
  });
  test("chaque élite : ses paramètres chiffrés figurent dans sa description (it. 1323)", () => {
    const pct = (x) => String(Math.round(x * 100));
    for (const [k, a] of Object.entries(ELITE_AFFIXES)) {
      const want = [];
      if (a.hp) want.push(pct(Math.abs(a.hp - 1))); // (it. 3199) l’Acharné a moins de vie : « 15 % … en moins »
      if (a.rage) want.push(pct(a.rage));
      if (a.atk) want.push(pct(a.atk - 1));
      for (const f of ["regen", "thorns", "dodge", "explode"]) if (a[f]) want.push(pct(a[f]));
      for (const n of want) assert.ok(a.desc.includes(n + " %"), k + " : « " + n + " % » absent de « " + a.desc + " »");
    }
  });
  test("chaque bénédiction : les nombres de son effet réel figurent dans sa description (it. 1322)", () => {
    // le Jour de l'élan avait firstStrike: 100 (unité : fraction) : un premier coup ×101 annoncé « +100 % »
    for (const k of DAY_MOD_KEYS) {
      const m = DAY_MODS[k], txt = M_talents_js.describeEffects(m.eff || {});
      const nums = (txt.match(/\d+(?:[.,]\d+)?/g) || []);
      for (const n of nums) assert.ok(m.desc.replace(/\s/g, "").includes(n), k + " : effet réel « " + txt + " » absent de la description « " + m.desc + " »");
    }
  });
  test("bénédictions déjà annoncées : inchangées par les ajouts (sel par rang, it. 1314)", () => {
    // le 14/11/2026 (Jour du rempart) et les jours suivants étaient joués ou annoncés (« Demain : … ») quand la 13e est
    // arrivée : son tirage devait les épargner
    assert.deepEqual(["2026-11-14", "2026-11-15", "2026-11-16", "2026-11-17"].map(dayModFor), ["bulwark", "fury", "treasure", "goblins"]);
    assert.equal(DAY_MOD_KEYS.indexOf("momentum"), 12, "13e, ajoutée à la fin");
  });
  test("Jour des géants : +50 % de dégâts contre les boss (it. 1292)", () => {
    const g = new Game(freshState()); const b0 = g.stats().bossDmg || 0;
    g.S.daily.mod = "giants"; g.invalidateStats();
    assert.equal((g.stats().bossDmg || 0) - b0, 50);
    assert.equal(DAY_MOD_KEYS.indexOf("giants"), 11, "12e, ajoutée à la fin");
  });
  test("Jour des champions : champions ×4 dans la file (it. 1268)", () => {
    const count = (mod) => { let n = 0; for (let k = 0; k < 400; k++) { const g = new Game(freshState()); g.S.zone = 12; g.S.daily.mod = mod;
      g.R.lineup = null; n += g.lineup().filter((x) => x.champion).length; } return n; };
    const base = count("gold"), day = count("champions");
    assert.ok(day > base * 2.5, "champions : " + base + " → " + day);
    assert.equal(DAY_MODS.champions.champion, 4);
    assert.equal(DAY_MOD_KEYS.indexOf("champions"), 10, "11e, à sa place (calendrier stable : on ajoute toujours à la fin)");
  });
  test("quête « Vaincre un champion » : avance seulement sur un champion (it. 1260)", () => {
    const g = new Game(freshState()); g.S.zone = 10;
    g.S.quests.slots[0] = { id: 999, kind: "champion", goal: 1, progress: 0, stars: 1, reward: { gold: 10 } };
    g.R.mon = g.makeMonster(false); Object.assign(g.R.mon, { elite: true, affix: "fast" }); g.killMonster();
    assert.equal(g.S.quests.slots[0].progress, 0, "une élite ordinaire ne compte pas");
    g.R.mon = g.makeMonster(false); Object.assign(g.R.mon, { elite: true, champion: true, affix: "fast" }); g.killMonster();
    assert.equal(g.S.quests.slots[0].progress, 1);
    assert.ok(M_quests_js.QUEST_TEMPLATES.champion.ok({ zone: 1, prestige: { count: 0 } }) === false, "pas en tout début de partie");
    // (it. 1263) temps estimé : 200 fois celui d'une victoire (une chance sur 200 par monstre)
    const e = new Game(freshState()); e.S.zone = 10; e.R.pace = Array.from({ length: 11 }, (_, i) => [i * 10, 1]);
    const qc = { id: 997, kind: "champion", goal: 1, progress: 0, stars: 1, reward: {} }, qk = { id: 996, kind: "kill", goal: 1, progress: 0, stars: 1, reward: {} };
    assert.ok(Math.abs(e.questEta(qc) / e.questEta(qk) - 1 / 0.005) < 1, e.questEta(qc) + " / " + e.questEta(qk));
    // (it. 1262) hors ligne : une longue absence fait aussi avancer la quête (≈ 1 champion pour 200 monstres)
    const h = new Game(freshState()); h.S.zone = 10; h.S.stats.kills = 50;
    h.S.quests.slots[0] = { id: 998, kind: "champion", goal: 99, progress: 0, stars: 1, reward: { gold: 10 } };
    const sum = h.applyOffline(8 * 3600);
    assert.ok(sum && sum.kills >= 200 && h.S.quests.slots[0].progress >= 1 && sum.champions === h.S.quests.slots[0].progress, (sum && sum.kills) + " monstres, " + h.S.quests.slots[0].progress + " champions");
  });
  test("élite régénérante : regagne sa vie en combat, jamais au-delà du maximum (it. 1250)", () => {
    const g = new Game(freshState());
    for (let i = 0; i < 2000 && g.R.mode !== "fight"; i++) g.advance(0.05);
    assert.equal(g.R.mode, "fight");
    const m = g.R.mon; Object.assign(m, { elite: true, affix: "regen" }); m.hp = m.max * 0.5;
    g.R.atkT = 99; g.R.mode = "fight"; // le héros ne frappe pas pendant la mesure
    const h0 = m.hp; g.update ? g.update(0.5) : g.advance(0.5);
    assert.ok(m.hp > h0 && m.hp <= m.max, h0 + " → " + m.hp);
    m.hp = m.max * 0.999; g.R.atkT = 99; g.advance(2); assert.ok(m.hp <= m.max);
    // (it. 1254) annoncé au plus une fois par seconde, seulement quand il regagne vraiment de la vie
    let n = 0; g.on("monRegen", () => n++); m.hp = m.max * 0.2; for (let i = 0; i < 20; i++) { g.R.atkT = 99; g.advance(0.1); }
    assert.ok(n >= 1 && n <= 2, "monRegen : " + n);
    // (it. 1256) brûlure ou poison : pas de soin (comme la Régénération des boss)
    m.hp = m.max * 0.4; m.burnT = 5; const hb = m.hp; g.R.atkT = 99; g.advance(0.5);
    assert.ok(m.hp <= hb, "pas de soin en brûlant : " + hb + " → " + m.hp);
  });
  test("bilan de la Lune pâle : boss vaincus comptés (it. 1246)", () => {
    const g = new Game(freshState()); g.startEvent("palemoon"); g.S.stats.kills += 4; g.S.stats.bosses += 1;
    const line = g.eventReport("palemoon"); assert.ok(/1\sboss\svaincu|1\sboss\sdefeated/.test(line), line);
  });
  test("Lune pâle : les monstres arrivent à moitié de leur vie (it. 1242)", () => {
    const g = new Game(freshState());
    for (let i = 0; i < 400 && !g.R.mon; i++) g.advance(0.25);
    assert.ok(g.R.mon && g.R.mon.hp > g.R.mon.max * 0.9, "monstre ordinaire à pleine vie");
    g.R.mon = null; g.R.spawnT = 0; g.startEvent("palemoon");
    for (let i = 0; i < 400 && !g.R.mon; i++) g.advance(0.05);
    assert.ok(g.R.mon && g.R.mon.hp <= g.R.mon.max * 0.5 + 1e-9 && g.R.mon.hp >= 1, "monstre à moitié : " + (g.R.mon && g.R.mon.hp / g.R.mon.max));
  });
  test("nouvelle bénédiction vécue annoncée dans le journal, une seule fois (it. 1239)", () => {
    const g = new Game(freshState()); g.S.daily.seen = {}; g.S.daily.mod = null;
    const day = "2026-06-01"; g.claimDaily(day);
    const line = (L) => L.filter((t) => /bénédiction vécue|blessing lived through/.test(t)).length;
    assert.equal(line(g.S.log), 1);
    g.claimDaily(day); assert.equal(line(g.S.log), 1, "pas de doublon le même jour");
  });
  test("nouvelle bénédiction : statistiques à jour tout de suite (it. 1238)", () => {
    let fury = null, other = null;
    for (let d = 1; d <= 60 && !(fury && other); d++) { const k = `2026-05-${String(((d - 1) % 28) + 1).padStart(2, "0")}`; const m = dayModFor(k); if (m === "fury") fury = fury || k; else if (!["fury", "bulwark"].includes(m)) other = other || k; }
    const g = new Game(freshState());
    g.claimDaily(other); const a0 = g.stats().atk; // statistiques en cache
    g.claimDaily(fury);
    assert.ok(g.stats().atk > a0, "Jour de furie pris en compte sans attendre : " + a0 + " → " + g.stats().atk);
  });
  test("calendrier des bénédictions stable quand on en ajoute une (it. 1237)", () => {
    // calcul d'origine (9 bénédictions, avant l'it. 1222) : au moins 85 % des jours doivent garder la même
    const old = (day) => { let h = 2166136261; for (const c of day) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return DAY_MOD_KEYS[(h >>> 0) % 9]; };
    // (it. 1268) calendrier avec une bénédiction de moins (même tirage réservoir) : le dernier ajout ne prend
    // qu'environ un jour sur n ; et toutes les bénédictions d'origine gardent ≈ 9 / n des jours
    const fnv = (str) => { let h = 2166136261; for (const c of String(str)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
    // (it. 1378) avec le sel par rang (DAY_MOD_SALT, it. 1314), sinon le rang 12 ne tire plus comme le jeu
    const SALT = M_daymods_js.DAY_MOD_SALT || {};
    const prev = (day) => { let k = DAY_MOD_KEYS[fnv(day) % 9]; for (let i = 9; i < DAY_MOD_KEYS.length - 1; i++) if (fnv(day + (SALT[i] || "#") + i) % (i + 1) === 0) k = DAY_MOD_KEYS[i]; return k; };
    let same = 0, samePrev = 0, n = 0; const seen = new Set(), L = DAY_MOD_KEYS.length;
    for (let m = 1; m <= 12; m++) for (let d = 1; d <= 28; d++) { const k = `2027-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`; n++; if (dayModFor(k) === old(k)) same++; if (dayModFor(k) === prev(k)) samePrev++; seen.add(dayModFor(k)); }
    assert.ok(same / n > 9 / L - 0.05, "calendrier d'origine : " + same + " / " + n);
    assert.ok(samePrev / n > 1 - 1 / L - 0.04, "dernier ajout : " + samePrev + " / " + n);
    assert.equal(seen.size, DAY_MOD_KEYS.length, "toutes les bénédictions sortent");
    assert.equal(dayModFor("2026-11-14"), old("2026-11-14"));
  });
  test("Jour des ombres : esquive et riposte en plus (it. 1222)", () => {
    const g = new Game(freshState()), before = heroStats(g.S);
    g.S.daily.mod = "shadows"; g.invalidateStats();
    const after = heroStats(g.S);
    assert.ok((after.dodge || 0) > (before.dodge || 0) && (after.riposte || 0) > (before.riposte || 0), JSON.stringify([before.dodge, after.dodge, before.riposte, after.riposte]));
  });
  test("Jour des trésors : coffres ×3 en jeu et pendant l'absence (it. 887)", () => {
    const count = (mod) => {
      const g = new Game(freshState()); g.S.daily.mod = mod; let n = 0;
      g.openChest = () => { n++; };
      for (let i = 0; i < 20000; i++) g.rollRareThings({ boss: false, elite: false });
      return n;
    };
    const a = count("gold"), b = count("treasure");
    assert.ok(b > a * 2 && b < a * 4.5, "coffres : " + a + " → " + b);
    // (it. 3734) 20 absences de 24 h : avec 8 de 8 h, ≈ 3 coffres de chaque côté, le test ne passait que selon le tirage
    const off = (mod) => { const g = new Game(freshState()); g.S.zone = 10; g.S.daily.mod = mod; return g.applyOffline(24 * 3600).chests; };
    let sa = 0, sb = 0;
    for (let i = 0; i < 20; i++) { sa += off("gold"); sb += off("treasure"); }
    assert.ok(sb > sa, "hors ligne aussi : " + sa + " → " + sb);
  });
  test("Jour des prodiges : événements rares ×2 (it. 938)", () => {
    const count = (mod) => {
      const g = new Game(freshState()); g.S.daily.mod = mod; let n = 0;
      g.startEvent = () => { n++; }; g.openChest = () => {};
      for (let i = 0; i < 40000; i++) g.rollRareThings({ boss: false, elite: false });
      return n;
    };
    const a = count("gold"), b = count("marvels");
    assert.ok(b > a * 1.5 && b < a * 2.6, "événements : " + a + " → " + b);
  });
}

test("sortes d'élites vaincues : retenues, succès « Tueur d'élites » (it. 943)", () => {
  const g = new Game(freshState()), ids = Object.keys(ELITE_AFFIXES);
  assert.equal(ACH_PROGRESS.ELITES_ALL(g.S)[0], 0);
  // une élite fuyante vaincue (vraie victoire) : retenue
  g.R.mon = g.makeMonster(false); Object.assign(g.R.mon, { elite: true, affix: "elusive" }); g.killMonster();
  assert.equal(g.S.stats.affixesSeen.elusive, 1); // (it. 956) un compteur par sorte
  assert.ok(g.S.log.some((l) => /Fuyant|Evasive/.test(l) && new RegExp("1 / " + ids.length).test(l)), "annoncée (it. 944)");
  const n = g.S.log.length; g.R.mon = g.makeMonster(false); Object.assign(g.R.mon, { elite: true, affix: "elusive" }); g.killMonster();
  assert.equal(g.S.stats.affixesSeen.elusive, 2, "deuxième victoire comptée");
  g.S.stats.affixesSeen.fast = true; g.R.mon = g.makeMonster(false); Object.assign(g.R.mon, { elite: true, affix: "fast" }); g.killMonster();
  assert.equal(g.S.stats.affixesSeen.fast, 2, "ancienne valeur « true » = 1, puis 2");
  assert.ok(!g.S.log.slice(0, 3).some((l) => new RegExp("[12] / " + ids.length).test(l)), "pas deux fois : " + n);
  for (const a of ids.slice(0, -1)) g.S.stats.affixesSeen[a] = true;
  assert.ok(!reachedAchievements(g.S).includes("ELITES_ALL"), "pas encore toutes");
  g.S.stats.affixesSeen[ids[ids.length - 1]] = true; g.S.stats.affixesSeen.affixe_inconnu = true;
  assert.deepEqual(ACH_PROGRESS.ELITES_ALL(g.S), [ids.length, ids.length]);
  assert.ok(reachedAchievements(g.S).includes("ELITES_ALL"));
  const t = freshState(); t.stats.affixesSeen = "abîmé"; assert.deepEqual(migrate(JSON.parse(JSON.stringify(t))).stats.affixesSeen, {});
});

test("quête « proie » : seule la bonne sorte d'élite compte, en jeu et pendant l'absence (it. 946)", () => {
  const g = new Game(freshState());
  g.S.quests.slots = [{ uid: 900, kind: "prey", type: "elusive", goal: 2, progress: 0, reward: { gold: 1 } }];
  g.questProgress("prey", 1, "thorny"); assert.equal(g.S.quests.slots[0].progress, 0, "autre sorte : rien");
  g.R.mon = g.makeMonster(false); Object.assign(g.R.mon, { elite: true, affix: "elusive" }); g.killMonster();
  assert.equal(g.S.quests.slots[0].progress, 1, "élite fuyante vaincue");
  assert.ok(/Fuyant|Evasive/.test(M_quests_js.questText(g.S.quests.slots[0])), M_quests_js.questText(g.S.quests.slots[0]));
  // (it. 3604) la part d'une sorte pendant l'absence est arrondie au hasard (moins d'une élite par sorte à 15 sortes) : plusieurs absences
  let off = 0;
  for (let i = 0; i < 6 && !off; i++) {
    const h = new Game(freshState()); h.S.zone = 10;
    h.S.quests.slots = [{ uid: 901, kind: "prey", type: "fast", goal: 1e9, progress: 0, reward: { gold: 1 } }];
    h.applyOffline(8 * 3600); off = h.S.quests.slots[0].progress;
  }
  assert.ok(off > 0, "hors ligne : " + off);
  const k = new Game(freshState()); k.S.quests.slots = [{ uid: 902, kind: "prey", type: "affixe_disparu", goal: 1, progress: 0, reward: { gold: 1 } }];
  k.ensureQuests(); assert.ok(k.S.quests.slots.every((q) => q.kind !== "prey" || ELITE_AFFIXES[q.type]), "sorte inconnue remplacée");
});

test("compte à rebours (it. 2786-2787) : « 7 h 59 » en français, chaque nombre avec son unité ailleurs", () => {
  const before = getLang();
  try {
    setLang("fr"); assert.equal(countdown(7 * 3600 + 59 * 60), "7 h 59"); assert.equal(countdown(12 * 60 + 5), "12 min 05");
    setLang("de"); assert.equal(countdown(7 * 3600 + 59 * 60), "7 Std. 59 Min."); assert.ok(/\ss$/.test(countdown(12 * 60 + 5)), countdown(725));
    setLang("ja"); assert.ok(/時間\s\d+\s分$/.test(countdown(7 * 3600 + 59 * 60)), countdown(28740));
  } finally { setLang(before); }
});

test("bande (it. 2788, 2806) : l'événement s'abrège en « ⏳ 30 s » quand la place manque dans la pastille de gauche", () => {
  const m = (t) => t.length * 8; // 8 px par lettre
  assert.equal(eventHudText("Ruée des gobelins", "30 s", m, 400), "Ruée des gobelins 30 s");
  assert.equal(eventHudText("Ruée des gobelins", "30 s", m, 120), "⏳ 30 s"); // « Ruée des gobelins 30 s » : 176 px
  assert.equal(eventHudText("Ruée", "30 s", m, 72), "Ruée 30 s"); // juste à la limite : complet
});

test("effets au-delà de 1000 : séparateur des milliers (it. 1002 : « +26571 % attaque » de la Lueur stellaire)", () => {
  const before = getLang();
  try {
    setLang("fr"); const d = M_talents_js.describeEffects({ atkPct: 26571, hpPct: 12.5 });
    // (it. 1002) séparateur : l'insécable ordinaire, jamais U+202F (absente des polices pixel)
    assertStrict.ok(!/\u202f/.test(d + fmtFullF(8857) + fmtN(8857) + txn(8857, "{n} éclat|{n} éclats")), JSON.stringify(d));
    assertStrict.equal(fmtFullF(8857), "8\u00a0857");
    const dn = d.replace(/\u00a0/g, " "); assert.ok(dn.startsWith("+26 571 %"), d); assert.ok(dn.includes("+12,5 %"), d);
    setLang("en"); assert.ok(M_talents_js.describeEffects({ atkPct: 26571 }).startsWith("+26,571%"), M_talents_js.describeEffects({ atkPct: 26571 }));
  } finally { setLang(before); }
});

test("t() : entier ≥ 1000 en variable groupé par milliers (it. 1006 : « +1347 éclats d'étoile »)", () => {
  const before = getLang();
  try {
    setLang("en"); assertStrict.equal(tT("Ascension n° {0} ! +{1} éclats d’étoile", { 0: 12, 1: 1347 }).includes("1,347"), true);
    setLang("fr"); const f = tT("Ascension n° {0} ! +{1} éclats d’étoile", { 0: 12, 1: 1347 });
    assertStrict.ok(f.includes("+1\u00a0347") && !/\u202f/.test(f), JSON.stringify(f));
    assertStrict.equal(tT("Zone {0}", { 0: 999 }), "Zone 999"); assertStrict.equal(tT("Zone {0}", { 0: "1500" }), "Zone 1500"); // chaîne : telle quelle
  } finally { setLang(before); }
});

test("arbre de compétences entièrement pris : plus de tâche « points de compétence » (it. 1015)", () => {
  const g = new Game(freshLocked());
  g.S.lvl = 2000; g.invalidateStats();
  for (let guard = 0; guard < 400; guard++) { const id = Object.keys(SKILL_TREE_T.nodes).find((x) => canTakeSkillT(g.S, x)); if (!id || !g.takeSkill(id)) break; }
  assert.ok(skillPointsFreeT(g.S) > 0, "des points restent");
  assert.equal(skillSpendableT(g.S), false);
  assert.ok(!g.todoNow().some((t) => t.id === "skills"), JSON.stringify(g.todoNow()));
});

test("unité « % » collée au nombre par une espace insécable (it. 949 : « 107 / % » coupé en fin de ligne)", () => {
  const before = getLang();
  try { setLang("fr"); assertStrict.equal(unitF("%"), "\u00a0%"); setLang("en"); assertStrict.equal(unitF("%"), "%"); } finally { setLang(before); }
  // (it. 950) textes traduits « {0} % » et espace française avant « : »
  try {
    setLang("fr"); assertStrict.equal(tT("+{0} % de vitesse", { 0: 20 }), "+20\u00a0% de vitesse"); assertStrict.equal(fsp(), "\u00a0");
    assertStrict.equal(tT("Récompense du jour {0}/7 : +{1} or{2}{3}.", { 0: 1, 1: "20,53\u00a0M", 2: "", 3: "" }).slice(-11), "20,53\u00a0M\u00a0or."); // (it. 952)
    setLang("de"); assert.ok(!/\d %/.test(tT("+{0} % de vitesse", { 0: 20 })), tT("+{0} % de vitesse", { 0: 20 }));
  } finally { setLang(before); }
});

test("Ruée des gobelins : la suite de la file se peuple de gobelins, bilan des gobelins attrapés (it. 954)", () => {
  const g = new Game(freshState()); g.S.zone = 5; g.R.lineup = null; g.lineup();
  const L0 = g.R.lineup.length; g.S.kills = 0; g.R.mon = null;
  let n = 0; for (let i = 0; i < 50; i++) { g.R.events.goblinrush = 0; g.R.lineup = g.R.lineup.map((sl) => ({ ...sl, goblin: false, type: sl.goblin ? "slime" : sl.type })); g.startEvent("goblinrush"); n += g.R.lineup.filter((sl) => sl.goblin).length; }
  assert.ok(n > 50 * L0 * 0.2 && n < 50 * L0 * 0.5, "gobelins : " + n + " sur " + 50 * L0);
  const h = new Game(freshState()); h.R.events.goblinrush = 0; h.startEvent("goblinrush"); h.S.stats.kills += 3; h.S.stats.goblins = (h.S.stats.goblins || 0) + 2;
  const line = h.eventReport("goblinrush"); assert.ok(/2\sgobelins attrapés|2\sgoblins caught/.test(line), line);
});

test("butin d'une victoire : le nouveau type pour la collection rejoint la ligne du butin (it. 958)", () => {
  // champion : butin épique ou mieux, donc toujours une ligne « Butin … ! » ; (it. 1242) sans coffre au trésor (son
  // objet a sa propre ligne de collection) : on rejoue jusqu'à une victoire sans coffre, indépendamment du tirage
  let g;
  for (let k = 0; k < 30; k++) {
    g = new Game(freshState()); g.S.codex = {}; g.S.log = [];
    g.R.mon = g.makeMonster(false); Object.assign(g.R.mon, { elite: true, champion: true, affix: "fast" }); g.killMonster();
    if (!g.S.log.some((l) => /Coffre au trésor|Treasure chest/.test(String(l)))) break;
  }
  const merged = g.S.log.filter((l) => /Nouveau type pour la collection|New type for the collection/.test(String(l)));
  const alone = g.S.log.filter((l) => /Nouveau type d’objet pour la collection|New item type for the collection/.test(String(l)));
  assert.ok(merged.length === 1 && alone.length === 0, JSON.stringify(g.S.log));
});

test("boss au nom féminin : « l’Éveillée », « vaincue » en français (it. 959)", () => {
  const before = getLang();
  try {
    setLang("fr");
    const i = M_bosses_js.BOSS_NAMES.indexOf("Carapace-des-Abysses"), z = ZONES.length + i + 1;
    assert.ok(M_bosses_js.bossName(z).endsWith("l’Éveillée"), M_bosses_js.bossName(z));
    assert.equal(M_bosses_js.bossGender(1), "f"); assert.equal(M_bosses_js.bossGender(3), "m");
    const g = new Game(freshState()); g.S.zone = 1; g.S.kills = g.lineup().length; g.S.log = [];
    g.S.bossDefeats = { 1: 2 }; let nem = null; g.on("bossNemesis", (e) => { nem = e; }); // (it. 960) bannière « enfin vaincue »
    g.R.mon = g.makeMonster(true); g.R.mon.mech = []; g.R.mon.hp = 0; g.killMonster();
    assert.ok(g.S.log.some((l) => /Morille la Ronde vaincue !/.test(l)), JSON.stringify(g.S.log));
    assert.ok(nem && nem.fem === true, JSON.stringify(nem));
    // (it. 966) russe et polonais : neutre et pluriel
    setLang("ru"); assert.equal(M_bosses_js.agreeDefeated("{0} наконец повержен!", "n"), "{0} наконец повержено!"); assert.equal(M_bosses_js.agreeDefeated("повержен! Направление: X.", "p"), "повержены! Направление: X.");
    setLang("pl"); assert.equal(M_bosses_js.agreeDefeated("pokonany! Kierunek: X.", "n"), "pokonane! Kierunek: X.");
    setLang("de"); assert.equal(M_bosses_js.agreeDefeated("besiegt!", "n"), "besiegt!");
  } finally { setLang(before); }
});

test("Écailles : les critiques ne font que la moitié de leur bonus (it. 964)", () => {
  const g = new Game(freshState()), hs = { critDmg: 3 };
  assert.equal(g.critMul({ mech: [] }, hs), 3);
  assert.equal(g.critMul({ mech: ["scales"] }, hs), 2);
  assert.ok(Object.values(M_bosses_js.BOSS_MECHANICS).length >= 15);
  let z = 0; for (let k = 1; k <= 60 && !z; k++) if (M_bosses_js.bossMechanics(k).includes("scales")) z = k;
  assert.ok(z > 0, "un boss des 60 premières zones a les Écailles");
});

test("absence : l'or des expéditions récupérées par le Grand intendant compte dans le résumé (it. 968)", () => {
  const g = new Game(freshState()); g.S.zone = 10;
  g.S.unlocks.menagerie = true; g.S.unlocks.expeditions = true; g.S.unlocks.steward = true;
  const id = Object.keys(g.S.pets.owned)[0] || (g.S.pets.owned.cat = { lvl: 1, xp: 0 }, "cat");
  g.S.pets.exp = { [id]: { kind: "long", start: Date.now() - 9e6, end: Date.now() - 1000 } };
  const sum = g.applyOffline(8 * 3600);
  assert.ok(sum && sum.petGold > 0, "or des expéditions : " + (sum && sum.petGold));
  // (it. 970) quêtes accomplies pendant l'absence
  const q = new Game(freshState()); q.S.zone = 10; q.S.quests.slots = [{ uid: 990, kind: "kill", goal: 5, progress: 0, reward: { gold: 1 } }];
  const qs = q.applyOffline(8 * 3600); assert.equal(qs.questsDone, 1);
});

test("temps restant des quêtes d'élites et de proie (it. 976)", () => {
  const g = new Game(freshState()); g.S.zone = 10;
  g.R.pace = Array.from({ length: 21 }, (_, i) => [i * 2, 100]); // une victoire toutes les 2 s
  const el = { kind: "elite", goal: 3, progress: 0 }, pr = { kind: "prey", type: "fast", goal: 1, progress: 0 }, k = { kind: "kill", goal: 3, progress: 0 };
  const te = g.questEta(el), tp = g.questEta(pr), tk = g.questEta(k);
  assert.ok(te > tk * 5 && tp > te / 3 * 5, te + " " + tp + " " + tk);
  g.S.zone = 1; g.S.prestige.count = 0; assert.equal(g.questEta(el), null, "pas d'élites avant la zone 3");
});

test("chaque événement rare a sa réplique du héros (it. 982)", () => {
  const src = fs.readFileSync(new URL("../src/renderer/render/strip.js", import.meta.url), "utf8");
  const missing = Object.keys(EVENTS_T).filter((id) => !src.includes("ev_" + id + ":"));
  assert.deepEqual(missing, [], "sans réplique : " + missing.join(", "));
});

test("collection des élites : +1 % de chances de butin par sorte vaincue (it. 983)", () => {
  const g = new Game(freshState()), d0 = heroStats(g.S).drop;
  g.S.stats.affixesSeen = { fast: 3, frosty: true, inconnu: 9 };
  assert.deepEqual(affixesSeenEffectsT(g.S), { drop: 2 });
  assert.ok(Math.abs(heroStats(g.S).drop - d0 - 2) < 1e-9, d0 + " → " + heroStats(g.S).drop);
});

test("étal du Marchand : objets déjà forgés au niveau moyen de l'équipement porté (it. 988)", () => {
  const g = new Game(freshState());
  g.restockShop(); assert.ok(g.S.shop.items.every((it) => (it.plus || 0) === 0), "rien de forgé : objets à +0");
  for (const k of Object.keys(g.S.equip)) { const it = g.newItem(1); it.slot = k; it.plus = 6; g.S.equip[k] = it; }
  g.restockShop(); assert.ok(g.S.shop.items.every((it) => it.plus === 6), g.S.shop.items.map((it) => it.plus).join(","));
});

test("quête de chasse en français : pluriel des noms composés (it. 989)", () => {
  const P = M_quests_js.frPlural;
  assert.equal(P("Cultiste du néant"), "cultistes du néant");
  assert.equal(P("Rat géant"), "rats géants");
  assert.equal(P("Loup des neiges"), "loups des neiges");
  assert.equal(P("Crabe abyssal"), "crabes abyssaux");
  assert.equal(P("Œil des profondeurs"), "yeux des profondeurs");
  assert.equal(P("Ours brun"), "ours bruns");
});

test("récompense en or d'une quête : suit le record depuis son tirage (it. 990)", () => {
  const g = new Game(freshState()); g.S.best = 10;
  const q = M_quests_js.makeQuest(g.S, 777); q.reward.gold = 1000; q.progress = q.goal;
  g.S.quests.slots = [q];
  assert.equal(M_quests_js.questGold(g.S, q), 1000);
  g.S.best = 30; const expected = Math.round(1000 * M_quests_js.goldScale(g.S) / q.gs);
  assert.equal(M_quests_js.questGold(g.S, q), expected);
  const before = g.S.gold; g.claimQuest(777); assert.ok(Math.abs(g.S.gold - before - expected) < 1e-6 * expected + 1, (g.S.gold - before) + " / " + expected);
  assert.equal(M_quests_js.questGold(g.S, { reward: { gold: 50 } }), 50, "ancienne quête sans gs : inchangée");
  assert.equal(M_quests_js.questGold(g.S, { reward: { gold: 50 }, gs: 1e-320 }), 50, "gs absurde");
});

test("coffre au trésor : or, potion et objet rare ou mieux", () => {
  const g = new Game(freshState());
  const gold0 = g.S.gold, bag0 = g.S.bag.length, pot0 = g.S.potions;
  let seen = null;
  g.on("chest", (e) => { seen = e; });
  const r = g.openChest();
  assert.ok(r.gold > 0 && g.S.gold === gold0 + r.gold);
  assert.ok(r.item.r >= 2);
  assert.equal(g.S.bag.length, bag0 + 1);
  assert.ok(g.S.potions >= Math.min(20, pot0 + 1));
  assert.ok(seen && seen.item === r.item);
  assert.ok(reachedAchievements(g.S).includes("CHEST"));
});

{
  const { CODEX_ENTRIES, codexCounts, itemBaseKey } = M_codex_js;
  test("collection d'objets : enregistrement, bonus, migration, ascension", () => {
    const g = new Game(freshState());
    const before = heroStats(g.S).drop;
    for (let i = 0; i < 300; i++) g.newItem(0);
    const c = codexCounts(g.S);
    assert.ok(c.found > 20 && c.found <= c.total, "types trouvés : " + c.found);
    assert.ok(heroStats(g.S).drop > before, "bonus de butin");
    // Le nom suffit pour retrouver le type (le plus long l'emporte).
    assert.equal(itemBaseKey({ slot: "helm", name: "Casque à cornes de fer" }), "helm:Casque à cornes");
    assert.equal(itemBaseKey({ slot: "helm", name: "Casque de fer" }), "helm:Casque");
    // Ancienne sauvegarde sans collection : remplie avec les objets possédés.
    const old = JSON.parse(JSON.stringify(g.S)); delete old.codex;
    old.bag = [{ id: 1, slot: "ring", r: 3, il: 1, plus: 0, st: { crit: 1 }, name: "Sceau d’onyx" }];
    const m = migrate(old);
    assert.equal(m.codex["ring:Sceau"], 3);
    // Toutes les entrées ont une icône.
    for (const e of CODEX_ENTRIES) assert.ok(e.icon && e.key);
    g.S.best = 30; g.ascend();
    assert.ok(codexCounts(g.S).found === c.found, "conservée à l'ascension");
  });
}

test("à faire : Atelier délaissé (moins de 1 % de l'or) → rappel ; investi → plus de rappel (it. 2275)", () => {
  const g = new Game(freshState()); g.S.unlocks.workshop = true; g.S.workshop = {}; g.S.gold = 1e6;
  assert.ok(g.todoNow().some((t) => t.id === "workshop"), "300 or pour 1 M : proposé");
  g.S.gold = 1e4; assert.ok(!g.todoNow().some((t) => t.id === "workshop"), "300 or pour 10 k : pas proposé");
  g.S.gold = 1e9; for (const id of ["ws_atk", "ws_hp", "ws_gold", "ws_xp", "ws_speed"]) g.buyWorkshop(id, 999);
  assert.ok(!g.todoNow().some((t) => t.id === "workshop"), "après investissement : plus proposé");
});

test("coffre de la boutique, sac plein : l'objet inutile le moins cher cède sa place, jamais un précieux (it. 2515)", () => {
  const g = new Game(freshState()); g.S.gold = 1e12; g.S.best = 30;
  // un objet ordinaire, faible, niveau 1 : inutile (le héros porte mieux)
  const plain = () => { const it = g.newItem(0, 1); it.r = 0; it.set = null; it.plus = 0; it.il = 1; return it; };
  for (const sl of Object.keys(g.S.equip)) if (!g.S.equip[sl]) { const it = g.newItem(0, 30); it.r = 3; it.set = null; it.plus = 0; it.slot = sl; g.S.equip[sl] = it; }
  g.invalidateStats?.();
  while (!g.bagFull()) g.S.bag.push(plain());
  const room = g.chestRoom(); assert.ok(room, "un objet à vendre");
  const n = g.S.bag.length, it = g.buyChest("chest_iron");
  assert.ok(it, "acheté malgré le sac plein"); assert.equal(g.S.bag.length, n, "même nombre d'objets");
  assert.ok(!g.S.bag.some((b) => b.id === room.id), "l'objet inutile est parti"); assert.ok(g.S.bag.some((b) => b.id === it.id), "le butin est dans le sac");
  // sac plein de pièces précieuses (légendaires) : pas de place à faire, achat refusé
  g.S.bag = []; while (!g.bagFull()) { const p = plain(); p.r = LEGENDARY; g.S.bag.push(p); }
  assert.equal(g.chestRoom(), null); const gold = g.S.gold;
  assert.equal(g.buyChest("chest_iron"), null); assert.equal(g.S.gold, gold, "rien payé");
  // pas assez d'or : rien de vendu
  g.S.bag = []; while (!g.bagFull()) g.S.bag.push(plain()); g.S.gold = 0; const ids = g.S.bag.map((b) => b.id).join();
  assert.equal(g.buyChest("chest_iron"), null); assert.equal(g.S.bag.map((b) => b.id).join(), ids, "sac inchangé");
});

test("coffre de quête, sac plein : jamais un objet forgé ni une pièce de panoplie vendus d'office (it. 2517)", () => {
  const g = new Game(freshState()); g.S.best = 30;
  for (const sl of Object.keys(g.S.equip)) if (!g.S.equip[sl]) { const it = g.newItem(0, 30); it.r = 3; it.set = null; it.plus = 0; it.slot = sl; g.S.equip[sl] = it; }
  g.invalidateStats?.();
  // sac plein d'objets inutiles mais forgés (+1)
  while (!g.bagFull()) { const it = g.newItem(0, 1); it.r = 0; it.set = null; it.plus = 1; it.il = 1; g.S.bag.push(it); }
  const ids = g.S.bag.map((b) => b.id).join(), q = g.S.quests.slots[0];
  q.reward = { chest: 2 }; q.progress = q.goal; const gold = g.S.gold;
  g.claimQuest(q.uid);
  assert.equal(g.S.bag.map((b) => b.id).join(), ids, "aucun objet forgé vendu");
  assert.ok(g.S.gold > gold, "l'objet du coffre est vendu à la place (or donné)");
});

test("lien d'un déblocage : achat direct s'il est disponible et abordable, sinon lien vers la boutique (it. 2527)", () => {
  const g = new Game(freshLocked()); const u = UNLOCKS.find((x) => x.id === "travelMap");
  g.S.best = Math.max(u.zone, 30); g.S.unlocks = {}; g.S.tabsOpen = { ...(g.S.tabsOpen || {}), shop: true };
  g.S.gold = 0; const poor = lockLink(g.S, "travelMap");
  assert.ok(/data-tab="shop"/.test(poor) && !/goal-buy/.test(poor), poor);
  g.S.gold = u.price; const rich = lockLink(g.S, "travelMap");
  assert.ok(/data-action="goal-buy"/.test(rich) && /data-id="travelMap"/.test(rich) && !/data-tab/.test(rich), rich);
  assert.ok(/class="linkbtn lock buy"/.test(rich), "même taille que le lien (classe lock)");
  g.S.unlocks.travelMap = true; assert.equal(lockLink(g.S, "travelMap"), "");
});

test("à faire : sac plein et agrandissement abordable → « Agrandir le sac » (it. 2269)", () => {
  const g = new Game(freshState()); g.S.unlocks.workshop = true; g.S.gold = 1e9;
  while (!g.bagFull()) g.S.bag.push(g.newItem(0, 1));
  assert.ok(g.todoNow().some((t) => t.id === "bagUp"), "proposé");
  // (it. 2514) en tête de liste, avant le tri du sac, même avec d'autres actions (quête à réclamer, points de talent)
  g.S.quests.slots[0].progress = g.S.quests.slots[0].goal; g.S.lvl = 20;
  const ids = g.todoNow().map((t) => t.id); assert.ok(ids.length > 2, JSON.stringify(ids));
  assert.deepEqual(ids.slice(0, 2), ["bagUp", "bagFull"], JSON.stringify(ids));
  const size = g.S.bagSize; assert.ok(g.buyUpgrade("bag")); assert.equal(g.S.bagSize, size + 6);
  assert.ok(!g.todoNow().some((t) => t.id === "bagUp"), "sac plus plein : plus proposé");
  g.S.gold = 0; while (!g.bagFull()) g.S.bag.push(g.newItem(0, 1));
  assert.ok(!g.todoNow().some((t) => t.id === "bagUp"), "pas assez d'or : pas proposé");
});

test("quêtes : pas de quête d'expéditions avant le Chenil des explorateurs (it. 2243)", () => {
  const g = new Game(freshState()); delete g.S.unlocks.expeditions;
  g.S.pets.owned = { cat: { lvl: 1, xp: 0 }, fox: { lvl: 1, xp: 0 } };
  for (let k = 0; k < 400; k++) assert.notEqual(makeQuest(g.S, 1000 + k, []).kind, "expedition", "tirée sans le Chenil");
  // une sauvegarde qui en contient déjà une (impossible) : remplacée au chargement
  g.S.quests.slots[0] = { uid: 999, kind: "expedition", goal: 2, progress: 0, reward: { gold: 1 } };
  g.ensureQuests();
  assert.ok(!g.S.quests.slots.some((q) => q.kind === "expedition"), "remplacée");
  assert.equal(g.S.quests.slots.length, 3);
  // avec le Chenil, elle peut tomber
  g.S.unlocks.expeditions = true; let seen = false;
  for (let k = 0; k < 400 && !seen; k++) seen = makeQuest(g.S, 2000 + k, []).kind === "expedition";
  assert.ok(seen, "jamais tirée avec le Chenil");
});

test("expéditions : « Emmener » rappelle un familier en route, sans butin (demande de Victor, it. 2208)", () => {
  const g = new Game(freshState()); g.S.unlocks.expeditions = true;
  g.S.pets.owned = { cat: { lvl: 3, xp: 0 }, fox: { lvl: 1, xp: 0 }, owl: { lvl: 1, xp: 0 } };
  g.S.pets.active = "cat"; g.S.pets.exp = {};
  const now = Date.now();
  g.S.pets.exp.fox = { kind: "long", start: now - 60000, end: now + 3600000 };
  const gold0 = g.S.gold;
  assert.ok(!g.setPet("fox"), "sans rappel : refusé, comme avant");
  assert.ok(g.setPet("fox", true), "avec rappel : emmené");
  assert.equal(g.S.pets.active, "fox"); assert.ok(!g.S.pets.exp.fox, "plus en expédition"); assert.equal(g.S.gold, gold0, "sans butin");
  // expédition déjà terminée : le butin est récupéré, rien n'est perdu
  g.S.pets.exp.owl = { kind: "short", start: now - 9e6, end: now - 1000 };
  assert.ok(g.setPet("owl", true)); assert.equal(g.S.pets.active, "owl"); assert.ok(g.S.gold > gold0, "butin récupéré");
});

test("trouvaille d'expédition (it. 3682) : quatre fois l'or et un coffre", () => {
  const run = (chance) => {
    const keep = EXPEDITION_FIND.chance; EXPEDITION_FIND.chance = chance;
    try {
      const g = new Game(freshState()); g.S.autoSell = {}; g.S.pets.owned = { cat: { lvl: 1, xp: 0 }, fox: { lvl: 1, xp: 0 } }; g.S.pets.active = "cat";
      g.S.pets.exp = { fox: { kind: "short", start: 0, end: 1000 } }; const c0 = g.S.stats.chests || 0; const r = g.claimExpedition("fox", 2000);
      return { gold: r.gold, find: r.find, chests: (g.S.stats.chests || 0) - c0, finds: +g.S.stats.petFinds || 0 };
    } finally { EXPEDITION_FIND.chance = keep; }
  };
  const a = run(0), b = run(1);
  assert.equal(a.find, false); assert.equal(a.chests, 0); assert.equal(b.find, true); assert.equal(b.chests, 1, "un coffre"); assert.equal(b.finds, 1);
  assert.ok(Math.abs(b.gold / a.gold - EXPEDITION_FIND.gold) < 0.01, "quatre fois l'or : " + b.gold / a.gold);
});

test("expéditions des familiers", () => {
  const g = new Game(freshState());
  g.S.pets.owned = { cat: { lvl: 3, xp: 0 }, fox: { lvl: 1, xp: 0 } };
  g.S.pets.active = "cat";
  const t0 = 1_000_000;
  assert.ok(!g.sendExpedition("cat", "short", t0), "le compagnon actif reste");
  assert.ok(g.sendExpedition("fox", "long", t0));
  assert.ok(!g.sendExpedition("fox", "short", t0), "déjà parti");
  assert.ok(!g.setPet("fox"), "pas d'échange pendant l'expédition");
  assert.equal(g.claimExpedition("fox", t0 + 60000), null, "pas encore revenu");
  assert.deepEqual(g.expeditionsReady(t0 + 121 * 60000), ["fox"]);
  const gold0 = g.S.gold;
  const r = g.claimExpedition("fox", t0 + 121 * 60000);
  assert.ok(r && r.gold > 0 && g.S.gold >= gold0 + r.gold);
  assert.ok(g.S.pets.owned.fox.lvl > 1 || g.S.pets.owned.fox.xp > 0, "expérience gagnée");
  assert.equal(Object.keys(g.S.pets.exp).length, 0);
  assert.ok(g.setPet("fox"));
  // La sauvegarde garde les expéditions en cours.
  g.sendExpedition("cat", "epic", t0);
  const m = migrate(JSON.parse(JSON.stringify(g.S)));
  assert.equal(m.pets.exp.cat.kind, "epic");
});

test("transmutation : 3 inutiles -> 1 de la rareté au-dessus", () => {
  const g = new Game(freshState());
  g.S.best = 10;
  // Équipement fort : tout le reste est inutile.
  for (let n = 0; n < 300 && Object.values(g.S.equip).some((x) => !x || x.r < 4); n++) { const it = g.newItem(4, 40); if (!g.S.equip[it.slot]) g.S.equip[it.slot] = it; }
  g.invalidateStats();
  g.S.bag = [];
  for (let i = 0; i < 9; i++) { const it = g.newItem(0, 1); it.r = 0; g.S.bag.push(it); }
  const plan = g.transmutePlan();
  assert.ok(plan.made >= 3, "au moins 3 nouveaux : " + plan.made);
  const out = g.transmute();
  assert.ok(out.length >= plan.made);
  assert.ok(out.some((it) => it.r >= 1));
  assert.ok(!g.S.bag.some((it) => it.r === 0), "les communs ont été utilisés");
  // Un légendaire n'est jamais consommé.
  g.S.bag = [];
  for (let i = 0; i < 3; i++) { const it = g.newItem(4, 1); g.S.bag.push(it); }
  assert.equal(g.transmute().length, 0);
  assert.equal(g.S.bag.length, 3);
});

test("boss : miroir et vampirisme", () => {
  const { bossMechanics } = M_bosses_js;
  const seen = new Set();
  for (let z = 1; z <= 12; z++) for (const id of bossMechanics(z)) seen.add(id);
  assert.ok(seen.has("mirror") && seen.has("drain"), [...seen].join(","));
  // Le miroir ne peut pas achever le héros.
  const g = new Game(freshState());
  g.S.lvl = 30; g.invalidateStats();
  let mirrored = 0;
  g.on("mirrorHit", ({ dmg }) => { mirrored += dmg; });
  const zMirror = [1, 2, 3, 4, 5, 6].find((z) => bossMechanics(z).includes("mirror"));
  g.S.zone = g.S.best = zMirror; g.S.kills = g.lineup().length;
  g.S.autoAdvance = false;
  for (let i = 0; i < 400 && !mirrored; i++) { g.S.zone = zMirror; g.S.kills = g.lineup().length; if (g.R.mon && g.R.mon.boss) g.R.mon.hp = Math.max(g.R.mon.hp, g.R.mon.max * 0.6); g.advance(0.5); }
  assert.ok(mirrored > 0, "le miroir a renvoyé des dégâts");
});

test("champions : plus coriaces, butin épique garanti", () => {
  const { monsterBase } = M_rules_js;
  const e = monsterBase(10, false, "slime", true), c = monsterBase(10, false, "slime", true, true);
  assert.ok(c.hp > e.hp * 1.2 && c.gold > e.gold * 4); // (it. 2874) PV ×1,3 (×2,5 avant)
  const g = new Game(freshState());
  g.S.zone = g.S.best = 5; g.S.lvl = 40; g.invalidateStats();
  g.R.lineup = Array.from({ length: 10 }, () => ({ type: "slime", elite: true, champion: true, affix: "fast" }));
  g.R.lineupZone = 5;
  const loot = [];
  g.on("loot", ({ item, mon }) => { if (mon) loot.push(item.r); });
  for (let i = 0; i < 120 && !g.S.stats.champions; i++) g.advance(1);
  assert.ok(g.S.stats.champions >= 1, "un champion vaincu");
  assert.ok(loot.length && loot.every((r) => r >= 3), "butin épique ou mieux : " + loot);
  assert.ok(reachedAchievements(g.S).includes("CHAMPION"));
});

test("hors ligne : plumes et coffres possibles, plafonnés", () => {
  let feathers = 0, chests = 0;
  for (let i = 0; i < 20; i++) {
    const g = new Game(freshState()); g.S.lvl = 60; g.S.zone = g.S.best = 5; g.S.stats.kills = 1; g.invalidateStats();
    const sum = g.applyOffline(8 * 3600);
    assert.ok(sum && sum.feathers <= 5 && sum.chests <= 3);
    feathers += sum.feathers; chests += sum.chests;
    // (it. 4362) plus la vitesse des étoiles filantes du Filet (acheté dans le freshState des tests)
    assert.equal(g.S.speed, sum.feathers + (sum.stars || 0) * M_events_js.STAR.speedGain);
  }
  assert.ok(feathers > 0 && chests > 0, `plumes ${feathers}, coffres ${chests}`);
});

test("achat automatique de potions", () => {
  const g = new Game(freshState());
  g.S.potions = 0; g.S.gold = 1e6;
  assert.equal(g.autoBuyPotions(), 0, "désactivé par défaut");
  g.S.autoPotions = true;
  assert.equal(g.autoBuyPotions(), 5);
  assert.equal(g.S.potions, 5);
  g.S.potions = 0; g.S.gold = 10;
  assert.equal(g.autoBuyPotions(), 0, "pas assez d'or");
  assert.equal(migrate(JSON.parse(JSON.stringify(g.S))).autoPotions, true);
});

test("pouvoirs légendaires découverts : bonus et migration", () => {
  const { powersFound } = M_codex_js;
  const g = new Game(freshState());
  const atk0 = heroStats(g.S).atk;
  for (let i = 0; i < 40; i++) g.newItem(4);
  assert.ok(powersFound(g.S) >= 5, "pouvoirs : " + powersFound(g.S));
  assert.ok(heroStats(g.S).atk > atk0);
  const old = JSON.parse(JSON.stringify(g.S)); delete old.powersSeen;
  old.bag = [{ id: 9, slot: "ring", r: 4, il: 1, plus: 0, st: { crit: 1 }, name: "Anneau d’or", power: "p_midas" }];
  assert.ok(migrate(old).powersSeen.p_midas);
});

test("héros à libérer : boss de zone, changement de classe à l'ascension", () => {
  const { CLASS_UNLOCK_ZONE } = M_classes_js;
  const g = new Game(freshState());
  assert.deepEqual(g.S.classesUnlocked, ["warrior"]);
  assert.ok(!g.chooseNextClass("ranger"), "pas encore libéré");
  let freed = null; g.on("classUnlock", ({ cls }) => { freed = cls; });
  const z = CLASS_UNLOCK_ZONE.ranger;
  assert.ok(z >= 10, "le premier héros ne se libère pas trop tôt");
  g.S.zone = g.S.best = z; g.S.lvl = 80; g.invalidateStats();
  g.S.kills = g.lineup().length;
  for (let i = 0; i < 600 && !freed; i++) { g.S.kills = Math.max(g.S.kills, g.lineup().length); g.advance(0.5); }
  assert.equal(freed, "ranger");
  assert.ok(g.chooseNextClass("ranger"));
  assert.equal(g.S.cls, "warrior", "pas de changement immédiat");
  g.S.best = 30;
  assert.ok(g.ascend());
  assert.equal(g.S.cls, "ranger");
  assert.ok(g.S.classesUnlocked.includes("ranger"));
  // Anciennes parties : les classes déjà jouées restent débloquées.
  const old = JSON.parse(JSON.stringify(freshState())); delete old.classesUnlocked; old.stats.classes = ["warrior", "mage", "samurai"];
  assert.deepEqual(migrate(old).classesUnlocked.sort(), ["mage", "samurai", "warrior"]);
});

test("talents : voie exclusive et maîtrises (aucun point perdu)", () => {
  const { VOIES, MASTERIES, talentPointsFree } = M_talents_js;
  const { CLASS_KEYS: keys } = M_classes_js;
  for (const c of keys) assert.equal((VOIES[c] || []).length, 2, "deux voies pour " + c);
  const g = new Game(freshState());
  g.S.lvl = 120; g.invalidateStats();
  const [a, b] = VOIES.warrior;
  assert.equal(g.learnTalent(a.id), 0, "voie fermée avant 30 points");
  for (const br of TREES.warrior) for (const t of br.talents) g.learnTalent(t.id, 99);
  const atk0 = g.stats().atk;
  assert.equal(g.learnTalent(a.id), 1);
  assert.equal(g.learnTalent(b.id), 0, "une seule voie");
  assert.ok(g.stats().riposte > 0);
  const free = talentPointsFree(g.S);
  assert.ok(free > 0);
  assert.equal(g.learnTalent(MASTERIES[0].id, 9999), free, "tous les points vont en maîtrise");
  assert.equal(talentPointsFree(g.S), 0);
  assert.ok(g.stats().atk > atk0);
});

test("talents : dépense automatique (ultimes, branche, maîtrises ; jamais la voie)", () => {
  const { talentPointsFree, chosenVoie } = M_talents_js;
  const g = new Game(freshState());
  g.S.lvl = 26; g.invalidateStats();
  assert.equal(g.autoSpendTalents(), 25);
  assert.equal(talentPointsFree(g.S), 0);
  const ult = TREES.warrior.flatMap((b) => b.talents).filter((t) => t.tier === 3 && (g.S.talents.warrior[t.id] || 0) > 0);
  assert.equal(ult.length, 1, "une branche menée jusqu'à son ultime");
  g.S.lvl = 150; g.invalidateStats();
  g.autoSpendTalents();
  assert.equal(talentPointsFree(g.S), 0, "le surplus part en maîtrises");
  assert.equal(chosenVoie(g.S), null, "la voie reste au choix du joueur");
});

test("familiers : tout faire éclore, tout envoyer en expédition", () => {
  const g = new Game(freshState());
  g.S.pets.eggs = 6;
  assert.equal(g.hatchAll().length, 6);
  assert.equal(g.S.pets.eggs, 0);
  const idle = g.idlePets().length;
  assert.equal(g.sendAllExpeditions("short"), idle);
  assert.equal(g.idlePets().length, 0);
  assert.ok(g.S.pets.active && !g.S.pets.exp[g.S.pets.active], "le compagnon reste");
});

test("boutique : atelier permanent, œuf, objet pour le point faible, bonne affaire", () => {
  const { WORKSHOP, workshopPrice, eggPrice } = M_shop_js;
  const g = new Game(freshState());
  g.S.gold = 1e8;
  const atk0 = g.stats().atk;
  assert.equal(g.buyWorkshop("ws_atk"), 1);
  assert.ok(g.stats().atk > atk0);
  const lvl = g.buyWorkshop("ws_atk", 999);
  assert.ok(lvl > 5, "achat en lot : " + lvl);
  g.S.gold = 1e12;
  assert.equal(g.buyWorkshop("ws_speed", 999), 20, "cartographe plafonné");
  g.S.best = 30; assert.ok(g.ascend());
  assert.ok(g.S.workshop.ws_atk > 5, "atelier conservé à l'ascension");
  const g2 = new Game(freshState());
  g2.S.gold = 1e7;
  const eggs = g2.S.pets.eggs;
  assert.ok(g2.buyEgg());
  assert.ok(!g2.buyEgg(), "un œuf par étal");
  assert.equal(g2.S.pets.eggs, eggs + 1);
  const stock = g2.shopStock();
  assert.equal(stock.items.filter((it) => it.deal).length, 1, "une bonne affaire");
  assert.ok(!g2.S.equip[stock.items[0].slot], "premier objet pour un emplacement vide : " + stock.items[0].slot); // (it. 955) tous sont vides au départ
});

test("quêtes : étoiles, réputation de guilde, réclamation automatique", () => {
  const { makeQuest, guildRank } = M_quests_js;
  const g = new Game(freshState());
  const seen = new Set();
  for (let i = 0; i < 400; i++) { const q = makeQuest(g.S, i); seen.add(q.stars); if (q.stars === 3) assert.ok(q.reward.speed || q.reward.chest >= 3 || q.reward.egg || q.reward.shards, "récompense rare"); }
  assert.deepEqual([...seen].sort(), [1, 2, 3]);
  // Réputation : 30 quêtes accomplies font monter de rang et donnent un bonus.
  const gold0 = g.stats().gold;
  for (let i = 0; i < 30; i++) { const q = g.ensureQuests()[0]; q.progress = q.goal; g.claimQuest(q.uid); }
  assert.ok(g.S.guild.rep >= 30);
  assert.ok(guildRank(g.S.guild.rep).rank >= 2);
  assert.ok(g.stats().gold > gold0, "bonus d'or de la guilde");
  // Réclamation automatique
  g.S.quests.auto = true;
  const done0 = g.S.quests.completed;
  const q = g.ensureQuests().find((x) => x.kind === "kill") || g.ensureQuests()[0];
  q.kind = "kill"; q.goal = 1; q.progress = 0;
  g.questProgress("kill", 1);
  g.advance(0.1);
  assert.equal(g.S.quests.completed, done0 + 1, "réclamée toute seule");
  g.S.best = 30; g.ascend();
  assert.ok(g.S.guild.rep >= 30, "réputation conservée à l'ascension");
});

test("compétences : un pétale complet allume son cœur", () => {
  const { SKILL_TREE, completedSectors, SECTOR_CORES, skillTreeEffects } = M_skilltree_js;
  const g = new Game(freshState());
  g.S.lvl = 400; g.invalidateStats();
  const ids = Object.keys(SKILL_TREE.nodes).filter((id) => SKILL_TREE.nodes[id].sector === "force");
  for (let pass = 0; pass < 40; pass++) for (const id of ids) g.takeSkill(id);
  assert.deepEqual(completedSectors(g.S), ["force"]);
  assert.ok(skillTreeEffects(g.S).bossDmg >= SECTOR_CORES.force.eff.bossDmg);
});

test("style de combat : 5 paliers, de plus en plus durs", () => {
  const { attackTier, ATTACK_TIERS } = M_classes_js;
  assert.equal(ATTACK_TIERS.length, 5);
  const S = freshState();
  assert.equal(attackTier(S), 0);
  S.lvl = 60; assert.equal(attackTier(S), 2);
  S.lvl = 120; assert.equal(attackTier(S), 2, "sans ascension, pas au-delà du 3e palier");
  S.prestige.count = 3; assert.equal(attackTier(S), 4);
});


test("clic sur le monstre : coup bonus limité en cadence", () => {
  const g = new Game(freshState());
  assert.equal(g.tapMonster(), false, "hors combat : rien");
  for (let i = 0; i < 2000 && g.R.mode !== "fight"; i++) g.step(0.05);
  assert.equal(g.R.mode, "fight");
  const m = g.R.mon; m.hp = m.max = 1e9;
  assert.ok(g.tapMonster(), "premier clic");
  assert.ok(m.hp < 1e9);
  assert.equal(g.tapMonster(), false, "trop rapproché");
  g.R.time += 0.3;
  assert.ok(g.tapMonster(), "après le délai");
  assert.equal(g.S.stats.taps, 2);
  m.hp = 0.01; g.R.time += 0.3; const k = g.S.stats.kills;
  g.tapMonster();
  assert.ok(g.S.stats.kills > k || g.R.mon !== m, "le clic peut achever le monstre");
});

test("panoplies : le nom sauvegardé reste en français, même créé dans une autre langue", () => {
  const key = Object.keys(SETS_T)[0], fr = SETS_T[key].srcSuffix || SETS_T[key].suffix;
  const en = DICTS_T.en[fr];
  const S = freshState();
  S.bag = [{ id: 1, slot: "weapon", set: key, name: "Épée de fer " + en }, { id: 2, slot: "weapon", set: key, name: "Épée de fer " + fr }];
  assert.ok(en && en !== fr, "suffixe traduit en anglais");
  assert.equal(repairItemNames(S), 1);
  assert.equal(S.bag[0].name, "Épée de fer " + fr);
  assert.equal(S.bag[1].name, "Épée de fer " + fr);
});

test("conseil : héros bloqué près du record, une fois par course", () => {
  const g = new Game(freshState());
  g.S.best = g.S.zone = 30; g.S.prestige.count = 1;
  g.S.settings.hints = Object.fromEntries(["welcome", "upgrade", "talent", "skills", "quest", "egg", "shop", "ascend", "expedition", "codex", "classes"].map((k) => [k, true]));
  g.talentPointsFree = () => 0; g.hasUpgradeCached = () => false; g.questsReady = () => 0;
  for (let i = 0; i < 4; i++) { g.R.time += 10; g.heroDown(); g.S.zone = 30; }
  const h = nextHint(g);
  assert.equal(h && h.id, "stuck");
  assert.match(h.text, /\d/);
  markHint(g, h.key);
  assert.notEqual(nextHint(g)?.id, "stuck", "déjà vu pour cette course");
  g.S.prestige.count = 2;
  assert.equal(nextHint(g)?.id, "stuck", "de nouveau à la course suivante");
});

test("conseil après la première défaite (début de partie seulement)", () => {
  const g = new Game(freshLocked());
  g.S.settings.hints = { welcome: true };
  g.talentPointsFree = () => 0; g.hasUpgradeCached = () => false; g.questsReady = () => 0;
  assert.notEqual(nextHint(g)?.id, "death", "pas avant une défaite");
  g.S.stats.deaths = 1;
  assert.equal(nextHint(g)?.id, "death");
  g.S.prestige.count = 1;
  assert.notEqual(nextHint(g)?.id, "death", "joueur aguerri : inutile");
});

test("Grand intendant : œufs éclos, expéditions récupérées et relancées (dernier choix), option", () => {
  const g = new Game(freshLocked());
  g.S.unlocks.menagerie = true; g.S.unlocks.expeditions = true;
  const t0 = 1e12;
  g.S.pets.eggs = 3;
  assert.equal(g.autoPets(t0), 0, "rien avant l'achat");
  assert.equal(g.S.pets.eggs, 3);
  g.S.unlocks.steward = true;
  g.autoPets(t0);
  assert.equal(g.S.pets.eggs, 0, "œufs éclos");
  const idle = g.idlePets();
  assert.equal(idle.length, 0, "familiers libres partis");
  const sent = Object.values(g.S.pets.exp);
  assert.ok(sent.length > 0 && sent.every((e) => e.kind === "long"), "Voyage par défaut");
  assert.equal(g.autoPets(t0 + 1000), 0, "pas plus d'une fois toutes les 5 s");
  const gold = g.S.gold;
  g.S.pets.lastKind = "short";
  g.autoPets(t0 + 200 * 60000);
  assert.ok(g.S.gold > gold, "expéditions finies récupérées");
  assert.ok(Object.values(g.S.pets.exp).every((e) => e.kind === "short"), "relancées dans le dernier choix");
  g.log("— repère du test —"); // (it. 898) repère explicite : une ligne fusionnée (« ×2 ») faussait la recherche des 5 précédentes
  g.autoPets(t0 + 600 * 60000);
  const fresh = g.S.log.slice(0, g.S.log.findIndex((l) => String(l).includes("— repère du test —"))); // lignes ajoutées (les plus récentes en tête)
  assert.equal(fresh.filter((l) => /Grand Steward|Grand intendant/.test(l)).length, 1, "une ligne de résumé : " + JSON.stringify(fresh));
  // (it. 943) un familier NOUVEAU et un nouveau type d'objet ont leur propre ligne (vraies nouvelles) : seules les
  // lignes répétées pour chaque familier sont refusées (le test dépendait des tirages : un nouveau test plus haut l'a cassé)
  const routine = fresh.filter((l) => !/collection|^(The egg hatches|L’œuf éclot) : ?[^!]*!$/.test(String(l)));
  assert.ok(routine.length <= 3, "pas une ligne par familier : " + JSON.stringify(fresh));
  g.S.settings.autoPets = false; g.S.pets.eggs = 2;
  g.autoPets(t0 + 400 * 60000);
  assert.equal(g.S.pets.eggs, 2, "option coupée");
  // (it. 884) il travaille aussi sans victoire (long combat de boss) : passe chaque seconde de jeu
  g.S.settings.autoPets = true; g._petT = 0; g.R.mode = "fight";
  const kills = g.S.stats.kills;
  g.step(1.01);
  assert.equal(g.S.pets.eggs, 0, "œufs éclos sans attendre une victoire");
  assert.equal(g.S.stats.kills, kills);
  // le journal n'invite plus à faire éclore soi-même
  g.gainEgg();
  assert.ok(!/Familiers|Pets/.test(g.S.log[0]), g.S.log[0]);
  // (it. 909) expéditions finies : récupérées par l'intendant, pas « à faire » ; quêtes réclamées seules : pareil
  g.S.pets.exp = { [Object.keys(g.S.pets.owned)[1] || "x"]: { kind: "short", end: 0 } };
  assert.ok(!g.todoNow().some((t) => t.id === "expeditions"), "expédition finie : l'intendant s'en charge");
  g.S.settings.autoPets = false;
  assert.ok(g.todoNow().some((t) => t.id === "expeditions"), "sans lui : à récupérer");
  g.S.settings.autoPets = true; g.S.pets.exp = {};
  g.S.quests.slots = [{ uid: 9, kind: "kill", goal: 1, progress: 1, stars: 1, reward: { gold: 1 } }];
  g.S.tabsOpen = { ...(g.S.tabsOpen || {}), quests: true }; g.S.unlocks.questDesk = true;
  g.S.quests.auto = true;
  assert.ok(!g.todoNow().some((t) => t.id === "quests"), "réclamée seule : rien à faire");
  g.S.quests.auto = false;
  assert.ok(g.todoNow().some((t) => t.id === "quests"), "sans réclamation automatique : à réclamer");
  // (it. 908) l'œuf n'entre pas dans « À faire » et éclot dès la seconde suivante
  assert.ok(!g.todoNow().some((t) => t.id === "eggs"), "pas d'œuf à faire éclore soi-même");
  g._petT = Date.now(); g.gainEgg(); g.step(1.01);
  assert.equal(g.S.pets.eggs, 0, "éclos à la seconde suivante");
});

test("conseil panoplie : à la première pièce trouvée", () => {
  const g = new Game(freshLocked());
  g.S.settings.hints = { welcome: true, classes: true };
  g.talentPointsFree = () => 0; g.hasUpgradeCached = () => false; g.questsReady = () => 0;
  assert.notEqual(nextHint(g)?.id, "set");
  const it = g.newItem(3); it.set = "dawn"; g.S.bag.push(it);
  assert.notEqual(nextHint(g)?.id, "set", "Bestiaire encore fermé : le conseil attend");
  g.S.best = 15; openTabs(g.S);
  assert.equal(nextHint(g)?.id, "set");
  assert.equal(nextHint(g).tab, "bestiary");
});

test("conseil Astrolabe : après l'achat, tant qu'il n'est pas coché", () => {
  const g = new Game(freshLocked());
  g.S.settings.hints = Object.fromEntries(["welcome", "upgrade", "talent", "skills", "quest", "egg", "shop", "ascend", "expedition", "codex", "classes", "unlock:armsValet", "unlock:masterForge", "unlock:starNet"].map((k) => [k, true]));
  g.talentPointsFree = () => 0; g.hasUpgradeCached = () => false; g.questsReady = () => 0;
  assert.notEqual(nextHint(g)?.id, "astrolabe", "pas avant l'achat");
  g.S.unlocks.astrolabe = true;
  g.S.tabsOpen = Object.fromEntries(Object.keys(TAB_GATES).map((id) => [id, true])); // acheté en zone 60 : onglets ouverts
  const h = nextHint(g);
  assert.equal(h && h.id, "astrolabe");
  assert.equal(h.tab, "ascension");
  g.S.settings.autoAscend = true;
  assert.notEqual(nextHint(g)?.id, "astrolabe", "déjà coché : inutile");
});

test("dépense automatique : compétences et talents à chaque niveau", () => {
  const g = new Game(freshState());
  g.S.lvl = 30; g.invalidateStats();
  const free0 = skillPointsFree(g.S);
  assert.ok(free0 > 0);
  assert.equal(g.autoSpendSkills(), free0);
  assert.equal(skillPointsFree(g.S), 0);
  g.S.settings.autoTalents = g.S.settings.autoSkills = true;
  g.gainXp(1e9);
  assert.equal(skillPointsFree(g.S), 0, "points de compétence dépensés au passage de niveau");
  assert.equal(g.talentPointsFree(), 0, "points de talent dépensés au passage de niveau");
});

test("déblocages : verrouillés au départ, achetés une fois, gardés à l'ascension", () => {
  const g = new Game(freshLocked());
  assert.equal(nextUnlock(g.S).id, "bulkEquip");
  assert.equal(g.has("transmute"), false);
  assert.deepEqual(g.transmute(), [], "transmutation verrouillée");
  assert.equal(g.sendExpedition("cat", "short"), false, "expéditions verrouillées");
  g.S.gold = 0;
  assert.equal(g.buyUnlock("bulkEquip"), false, "pas assez d'or");
  g.S.gold = 1e8; g.S.best = 8; // Œil du connaisseur : zone 8, avec la boutique
  assert.ok(g.buyUnlock("bulkEquip"));
  assert.equal(g.buyUnlock("bulkEquip"), false, "déjà acheté");
  assert.equal(g.S.gold, 1e8 - 300);
  assert.equal(g.buyUnlock("transmute"), false, "zone record insuffisante");
  g.S.best = 72; g.S.zone = 72; g.S.gold = 1e11; // transmutation : zone 72
  assert.ok(g.buyUnlock("transmute"));
  if (g.canAscend()) g.ascend();
  assert.ok(hasUnlock(g.S, "transmute"), "conservé à l'ascension");
});

test("déblocages : une ancienne partie garde ce qu'elle utilisait", () => {
  const old = JSON.parse(JSON.stringify(freshLocked()));
  delete old.unlocks; old.v = 6;
  old.stats.kills = 10; old.autoPotions = true; old.quests.auto = true;
  const s = migrate(old);
  assert.equal(s.v, SAVE_VERSION);
  assert.ok(s.unlocks.bulkEquip && s.unlocks.autoPotion && s.unlocks.questDesk);
  assert.ok(!s.unlocks.transmute && !s.unlocks.armsValet);
});

test("boss : souffle glacé et insaisissable", () => {
  const g = new Game(freshState());
  for (let i = 0; i < 4000 && g.R.mode !== "fight"; i++) g.step(0.05);
  const m = g.R.mon; m.hp = m.max = 1e12; m.atk = 0; m.boss = true; m.mech = ["frost", "evasive"];
  let frost = 0, miss = 0;
  g.on("bossSkill", ({ id }) => { if (id === "frost") frost++; });
  g.on("bossDodge", () => miss++);
  for (let i = 0; i < 400; i++) g.step(0.05);
  assert.ok(frost >= 2, "gel déclenché");
  assert.ok(miss > 0, "coups esquivés");
});

test("sauvegarde d'une version plus récente du jeu : mise de côté, jamais écrasée", () => {
  const { SaveStore } = createRequire(import.meta.url)("../src/main/save-store.js");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sillwalker-test-"));
  try {
    const future = JSON.stringify({ v: SAVE_VERSION + 1, lvl: 999, gold: 123456 });
    fs.writeFileSync(path.join(dir, "save.json"), future);
    const st = new SaveStore(dir, { backupIntervalMs: 0 });
    st.write(JSON.stringify(freshLocked()));               // partie neuve écrite par cette version
    const kept = fs.readdirSync(dir).filter((f) => f.startsWith(`save.newer-v${SAVE_VERSION + 1}-`));
    assert.equal(kept.length, 1, "copie de la sauvegarde plus récente");
    assert.equal(JSON.parse(fs.readFileSync(path.join(dir, kept[0]), "utf8")).lvl, 999);
    st.write(JSON.stringify(freshLocked()));               // écritures suivantes : pas de nouvelle copie
    assert.equal(fs.readdirSync(dir).filter((f) => f.startsWith("save.newer-")).length, 1);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test("succès : la progression affichée correspond au succès (objectif atteint ⇔ obtenu)", () => {
  for (const S of [freshLocked(), (() => { const g = new Game(freshState()); for (let m = 0; m < 30; m++) g.advance(60); return g.S; })()]) {
    for (const a of ACH_T) {
      const p = ACH_PROGRESS[a.id];
      if (!p) continue;
      const [cur, goal] = p(S);
      assert.ok(Number.isFinite(cur) && goal > 0, a.id);
      assert.equal(cur >= goal, !!a.test(S), `${a.id} : ${cur} / ${goal}`);
    }
  }
  assert.ok(Object.keys(ACH_PROGRESS).every((id) => ACH_T.some((a) => a.id === id)), "identifiants connus");
});

test("récompense du jour : une série interrompue est signalée", () => {
  const g = new Game(freshState());
  g.claimDaily("2026-11-01"); g.claimDaily("2026-11-02"); g.claimDaily("2026-11-03");
  assert.equal(g.S.daily.streak, 3);
  const r = g.claimDaily("2026-11-06"); // deux jours manqués
  assert.equal(r.day, 1);
  assert.equal(r.broken, 3, "série de 3 jours interrompue");
  assert.equal(g.claimDaily("2026-11-07").broken, 0, "jour suivant : rien à signaler");
});

test("panoplie : un moment au palier de 2 puis de 4 pièces, une seule fois", () => {
  const g = new Game(freshState());
  for (const k in g.S.equip) g.S.equip[k] = null;
  const seen = [];
  g.on("setBonus", (e) => seen.push(e.n));
  for (const slot of ["weapon", "helm", "armor", "gloves", "boots"]) {
    const it = g.newItem(3); it.slot = slot; it.set = "dawn"; g.S.bag.push(it); g.equip(it);
  }
  assert.deepEqual(seen, [2, 4], "2 pièces puis 4 pièces, pas à la 5e");
});

test("panoplie du Plumage du phénix : régénération à 2 pièces, second souffle à 4", () => {
  const two = setEffects({ a: { set: "phoenix" }, b: { set: "phoenix" } });
  assert.ok(two.regen > 0 && two.lifesteal > 0 && !two.secondWind);
  const four = setEffects({ a: { set: "phoenix" }, b: { set: "phoenix" }, c: { set: "phoenix" }, d: { set: "phoenix" } });
  assert.equal(four.secondWind, 1);
  assert.ok(four.hpPct >= 20);
});

test("panoplie du Traqueur de champions : élites rencontrées à 2 et 4 pièces", () => {
  const eq = {}, slots = ["weapon", "helm", "armor", "gloves"];
  slots.slice(0, 2).forEach((k) => { eq[k] = { set: "hunter" }; });
  assert.equal(setEffects(eq).elites, 30);
  slots.forEach((k) => { eq[k] = { set: "hunter" }; });
  assert.equal(setEffects(eq).elites, 80, "2 pièces + 4 pièces");
  assert.ok(SETS_T.hunter.color && SETS_T.hunter.suffix);
});

test("grands nombres : suffixes au-delà du billion, puis notation scientifique", () => {
  const before = getLang();
  try {
    setLang("en");
    assert.equal(fmtN(1.113e22), "11.13Sx");
    assert.equal(fmtN(5e15), "5.00Qa");
    assert.equal(fmtN(4.3e12), "4.30T");
    // (it. 2972) suffixes prolongés jusqu'à Vg (1e63) : l'or d'une semaine de jeu (≈ 2e39) ne passe plus en notation scientifique
    assert.equal(fmtN(2e40), "20.00Dd");
    assert.equal(fmtN(1.97e39), "1.97Dd");
    assert.equal(fmtN(4.5e36), "4.50Ud");
    assert.equal(fmtS(3.07e41), "307Dd");
    assert.equal(fmtN(5e63), "5.00Vg");
    assert.equal(fmtN(2e70), "2.00e70");
    assert.equal(fmtS(1.113e22), "11.1Sx");
    assert.equal(fmtN(Infinity), "∞");
  } finally { setLang(before); }
});

test("aucune nouvelle partie bloquée : 10 classes × 12 graines, 20 min chacune", () => {
  // Recherche de blocages (un champion en tête de la zone 1 en causait un, 1 partie sur 200) ; les graines
  // couvrent ce cas (mage, graine 11). Exploration plus large : voir CLAUDE.md (« parties bloquées »).
  const stuck = [];
  for (const cls of CLASS_KEYS) for (let seed = 1; seed <= 12; seed++) {
    setRandom(seeded(seed * 7919 + cls.length));
    const S = freshLocked(); S.cls = cls;
    const g = new Game(S);
    let kills = 0; g.on("kill", () => kills++);
    for (let m = 0; m < 20; m++) { g.advance(60); g.autoEquip(); }
    if (kills < 40 || g.S.best < 3) stuck.push(`${cls}/${seed} : ${kills} victoires, zone ${g.S.best}`);
  }
  setRandom(seeded(42));
  assert.deepEqual(stuck, [], "parties bloquées");
});

test("zone 1 : un monstre trop fort en tête ne bloque jamais le héros", () => {
  const g = new Game(freshState());
  g.S.zone = g.S.best = 1;
  const line = g.lineup();
  line[0] = { type: line[0].type, elite: true, champion: true, affix: "armored" }; // le cas qui bloquait
  g.R.mon = g.makeMonster(false); g.heroDown();
  g.R.mon = g.makeMonster(false); g.heroDown();
  assert.equal(g.S.zone, 1);
  assert.notEqual(g.lineup(), line, "nouvelle série de monstres après 2 défaites en zone 1");
  for (let i = 0; i < 200; i++) { g.R.lineupZone = -1; assert.ok(!g.lineup().some((m) => m.champion), "pas de champion avant la zone 5"); }
});

test("sac plein : le butin reste au sol, sans or ni échange (demande de Victor) ; le Valet d'armes équipe quand même", () => {
  const g = new Game(freshState());
  g.S.autoSell = { common: false, uncommon: false, rare: false };
  g.isUpgrade = (it) => !!it.up; // contrôle simple des améliorations pour le test
  const mk = (r, up) => { const it = g.newItem(0); it.r = r; it.up = up; return it; };
  g.S.bag = [];
  while (!g.bagFull()) g.S.bag.push(mk(1));
  const before = g.S.bag.slice(), gold = g.S.gold, logs = g.S.log.length;
  const leg = mk(4);
  assert.equal(g.addToBag(leg), false, "légendaire : resté au sol");
  assert.equal(g.R.grounded, leg.id, "signalé à l'animation (reste au sol)");
  // (it. 1406) le message du sol parmi les dernières lignes, en tête du journal (une ligne « nouveau type pour la
  // collection » peut s'ajouter selon le type tiré)
  assert.ok(g.S.log.slice(0, 3).some((l) => /ground|au sol/.test(JSON.stringify(l))), "le légendaire perdu est signalé au journal : " + JSON.stringify(g.S.log.slice(0, 3)));
  assert.equal(g.addToBag(mk(0)), false);
  const lost = []; g.on("lostUpgrade", (e) => lost.push(e.item));
  assert.equal(g.addToBag(mk(1, true)), false, "amélioration sans Valet : au sol");
  assert.equal(lost.length, 1, "l'interface est prévenue d'une amélioration perdue");
  assert.deepEqual(g.S.bag, before, "le sac n'a pas bougé");
  assert.equal(g.S.gold, gold, "pas d'or : l'objet n'est pas vendu");
  // Valet d'armes : l'amélioration est équipée, l'ancienne pièce reste au sol ; le sac ne déborde pas.
  g.S.unlocks = { ...(g.S.unlocks || {}), armsValet: true };
  const up = mk(2, true); up.slot = "weapon";
  assert.equal(g.addToBag(up), true);
  assert.equal(g.S.equip.weapon, up);
  assert.equal(g.S.bag.length, g.S.bagSize, "le sac ne déborde pas");
});

test("Valet d'armes, sac plein : une ancienne pièce précieuse n'est jamais perdue (it. 2518)", () => {
  const g = new Game(freshState()); g.S.unlocks.armsValet = true;
  g.S.autoSell = { common: false, uncommon: false, rare: false };
  g.isUpgrade = (it) => !!it.up;
  const mk = (r, up) => { const it = g.newItem(0); it.r = r; it.up = up; it.set = null; it.plus = 0; it.slot = "weapon"; return it; };
  const forged = mk(2); forged.plus = 3; g.S.equip.weapon = forged; g.invalidateStats();
  // sac plein d'objets ordinaires inutiles : l'un est vendu, la pièce forgée reste dans le sac
  g.S.bag = []; while (!g.bagFull()) g.S.bag.push(mk(1));
  const up = mk(2, true), gold = g.S.gold;
  assert.equal(g.addToBag(up), true); assert.equal(g.S.equip.weapon, up);
  assert.ok(g.S.bag.some((b) => b.id === forged.id), "la pièce forgée est gardée dans le sac");
  assert.equal(g.S.bag.length, g.S.bagSize, "le sac ne déborde pas"); assert.ok(g.S.gold > gold, "l'objet ordinaire est vendu");
  assert.ok(g.S.log.slice(0, 4).some((l) => /Vendu|Sold/.test(JSON.stringify(l))), "(it. 2606) la vente se lit au journal : " + JSON.stringify(g.S.log.slice(0, 4)));
  // sac plein de légendaires : rien à vendre, l'amélioration reste au sol, la pièce précieuse reste équipée
  const leg = mk(4); g.S.equip.weapon = leg; g.invalidateStats();
  g.S.bag = []; while (!g.bagFull()) g.S.bag.push(mk(4));
  const up2 = mk(3, true);
  assert.equal(g.addToBag(up2), false); assert.equal(g.S.equip.weapon, leg, "le légendaire reste équipé");
  // ancienne pièce ordinaire : comportement d'avant (elle reste au sol)
  const plain = mk(1); g.S.equip.weapon = plain; g.invalidateStats();
  const up3 = mk(3, true);
  assert.equal(g.addToBag(up3), true); assert.equal(g.S.equip.weapon, up3); assert.ok(!g.S.bag.some((b) => b.id === plain.id));
});

test("usure des boss : -5 % de PV par défaite (30 % au plus), gardée à l'ascension, effacée par la victoire", () => {
  const g = new Game(freshState());
  g.S.zone = g.S.best = 25;
  const full = g.makeMonster(true).max;
  for (let i = 0; i < 3; i++) { g.S.zone = 25; g.R.deaths = 0; g.R.mon = g.makeMonster(true); g.heroDown(); }
  assert.equal(g.S.bossDefeats[25], 3);
  g.S.zone = 25;
  assert.ok(Math.abs(g.makeMonster(true).max - full * 0.85) < 1e-6, "3 défaites : −15 %");
  g.S.bossDefeats[25] = 50;
  assert.ok(Math.abs(g.makeMonster(true).max - full * 0.7) < 1e-6, "plafond à −30 %");
  g.R.deaths = 0; g.R.mon = g.makeMonster(false); g.heroDown();
  assert.equal(g.S.bossDefeats[25], 50, "une défaite contre un monstre ordinaire ne compte pas");
  g.S.best = 25; g.ascend();
  assert.equal(g.S.bossDefeats[25], 50, "gardée à l'ascension : le mur s'use d'une course à l'autre");
  g.S.zone = 25; g.S.kills = g.lineup().length; g.R.mon = g.makeMonster(true); g.R.mon.mech = []; g.R.mon.skill = null; g.R.mon.hp = 0; g.killMonster();
  assert.ok(!g.S.bossDefeats[25], "boss vaincu : il retrouve toute sa force");
});


test("événement Corne d'abondance : un objet à chaque victoire pendant 30 s", () => {
  const g = new Game(freshState());
  g.S.autoSell = { common: false, uncommon: false, rare: false };
  let loots = 0, kills = 0;
  g.on("loot", () => loots++);
  g.on("kill", () => kills++);
  g.S.bag.length = 0; g.S.bagSize = 48;
  assert.ok(g.startEvent("bounty"));
  for (let i = 0; i < 25 / 0.05 && kills < 6; i++) { if (g.R.mon && !g.R.mon.boss) g.R.mon.hp = 0; g.step(0.05); }
  assert.ok(kills >= 3, "des victoires pendant l'événement");
  assert.ok(loots >= kills, `${loots} objets pour ${kills} victoires`);
});

test("événement Souffle de sagesse : expérience ×3 pendant l'événement", () => {
  const ratio = (on) => {
    const g = new Game(freshState());
    g.S.best = 15; // hors du rythme du tout début (earlyPace) : les arrondis de petits gains fausseraient le rapport
    let got = 0, base = 0, kills = 0;
    g.gainXp = (n) => { got += n; };
    g.on("kill", ({ mon }) => { base += mon.xp; kills++; });
    if (on) assert.ok(g.startEvent("wisdom"));
    for (let i = 0; i < 25 / 0.05 && kills < 5; i++) { if (g.R.mon && !g.R.mon.boss) g.R.mon.hp = 0; g.step(0.05); }
    assert.ok(kills >= 3 && base > 0, "des victoires");
    return got / base;
  };
  const r = ratio(true) / ratio(false);
  assert.ok(Math.abs(r - 3) < 0.2, `rapport ${r.toFixed(2)}`);
});

test("quête de butin : chaque objet rare ou mieux trouvé sur un monstre compte", () => {
  const g = new Game(freshState());
  g.S.quests.slots = [{ uid: 1, kind: "loot", goal: 3, progress: 0, stars: 1, reward: { gold: 10 } }];
  g.startEvent = () => false; // pas d'événement aléatoire (le Zèle doublerait la progression)
  let rares = 0; g.on("loot", ({ item, mon }) => { if (item.r >= 2 && mon) rares++; }); // seuls les objets tombés d'un monstre comptent
  for (let i = 0; i < 200 / 0.05 && rares < 3; i++) { if (g.R.mon) { g.R.mon.boss = true; g.R.mon.hp = 0; } g.step(0.05); }
  assert.ok(rares >= 1, "des objets rares tombent des boss");
  assert.equal(g.S.quests.slots[0].progress, Math.min(3, rares));
  assert.match(M_quests_js.QUEST_TEMPLATES.loot.text({ goal: 4 }), /4/);
});

test("boss enfin vaincu après un K.O. : un moment, pas pour une victoire facile", () => {
  const g = new Game(freshState());
  const seen = [];
  g.on("bossNemesis", (e) => seen.push(e));
  const killBoss = (tries = 0) => {
    g.S.kills = g.lineup().length; g.R.mon = null;
    for (let i = 0; i < 400 && !(g.R.mon && g.R.mon.boss); i++) g.step(0.05);
    assert.ok(g.R.mon && g.R.mon.boss, "boss en vue");
    if (tries) (g.S.bossDefeats ||= {})[g.S.zone] = tries;
    const boss = g.R.mon; boss.hp = 0;
    for (let i = 0; i < 100 && g.R.mon === boss; i++) g.step(0.05); // le temps que la victoire soit comptée
  };
  g.S.autoAdvance = false;
  killBoss();
  assert.equal(seen.length, 0, "victoire du premier coup : rien de spécial");
  killBoss(2);
  assert.equal(seen.length, 1);
  assert.equal(seen[0].tries, 2);
  assert.ok(!Object.values(g.S.bossDefeats).some(Boolean), "usure remise à zéro");
});

test("journal : les ventes « sac plein » restent un cumul malgré quelques lignes intercalées", () => {
  const g = new Game(freshState());
  const n0 = g.S.log.length;
  for (let i = 0; i < 10; i++) { g.logSale("full", "Sac plein, objets vendus", 5); if (i % 3 === 0) g.log("Élite vaincu !"); }
  const sales = g.S.log.filter((l) => /Sac plein, objets vendus/.test(l));
  assert.equal(sales.length, 1, JSON.stringify(g.S.log.slice(0, 8)));
  assert.match(sales[0], /10/);
  g.logSale("elite", "Élites vaincues", 40); // une autre sorte de cumul ne casse pas celui des ventes
  assert.equal(g.S.log.filter((l) => /Sac plein, objets vendus/.test(l)).length, 1);
  for (let i = 0; i < 11; i++) g.log("autre ligne " + i); // la ligne s'éloigne : une nouvelle commence
  g.logSale("full", "Sac plein, objets vendus", 5);
  assert.equal(g.S.log.filter((l) => /Sac plein, objets vendus/.test(l)).length, 2);
  assert.ok(g.S.log.length > n0);
});

test("journal : les défaites répétées se cumulent (×N) au lieu de remplir le journal", () => {
  const g = new Game(freshState());
  g.S.zone = 1; g.S.best = 1;
  for (let i = 0; i < 6; i++) { g.R.mode = "fight"; g.heroDown(); if (i === 2) g.log("Élite vaincu !"); }
  const lines = g.S.log.filter((l) => /fell|tombé/.test(l));
  assert.equal(lines.length, 1, JSON.stringify(g.S.log.slice(0, 8)));
  assert.match(lines[0], /×6/);
});

test("ascension : la zone de départ annoncée est celle de la course suivante (La Route)", () => {
  const g = new Game(freshState());
  g.S.best = g.S.zone = 40;
  assert.equal(g.nextStartZone(), 1, "sans La Route : zone 1");
  g.S.prestige.ranks = { ...(g.S.prestige.ranks || {}), c_road: 9 };
  assert.equal(g.nextStartZone(), 19);
  g.S.best = 12;
  assert.equal(g.nextStartZone(), 7, "au plus 5 zones sous le record");
});

test("Creuset perpétuel : transmute quand le sac est aux trois quarts plein, option", () => {
  const g = new Game(freshLocked());
  g.S.unlocks.transmute = true;
  for (const k in g.S.equip) g.S.equip[k] = null;
  const fill = (n) => { g.S.bag.length = 0; for (let i = 0; i < n; i++) { const it = g.newItem(0); it.r = 0; it.power = 0; it.lvl = 1; g.S.bag.push(it); } };
  g.uselessItems = () => g.S.bag.filter((it) => it.r === 0); // tous inutiles (le test ne dépend pas du calcul de puissance)
  fill(Math.ceil(g.S.bagSize * 0.75));
  assert.equal(g.autoTransmute().length, 0, "rien avant l'achat");
  g.S.unlocks.crucible = true;
  fill(Math.ceil(g.S.bagSize * 0.75) - 1);
  assert.equal(g.autoTransmute().length, 0, "sac pas assez plein");
  fill(Math.ceil(g.S.bagSize * 0.75));
  const made = g.autoTransmute();
  assert.ok(made.length >= 1, "transmutation");
  assert.ok(g.S.bag.length < Math.ceil(g.S.bagSize * 0.75), "le sac se vide");
  g.S.settings.autoTransmute = false; fill(g.S.bagSize);
  assert.equal(g.autoTransmute().length, 0, "option coupée");
});

test("quête d'événements rares : chaque événement compte", () => {
  const g = new Game(freshState());
  g.S.quests.slots = [{ uid: 1, kind: "event", goal: 2, progress: 0, stars: 1, reward: { gold: 10 } }];
  assert.ok(g.startEvent("goldrain"));
  assert.ok(!g.startEvent("goldrain"), "déjà en cours : ne compte pas deux fois");
  assert.ok(g.startEvent("wisdom"));
  assert.equal(g.S.quests.slots[0].progress, 2);
  assert.match(M_quests_js.QUEST_TEMPLATES.event.text({ goal: 2 }), /2/);
});

test("Nuée d'étoiles : les étoiles se suivent pendant l'événement, puis le rythme habituel revient (it. 898)", () => {
  const g = new Game(freshState()); delete g.S.unlocks.starNet;
  g.R.star = null; g.R.starT = 3000;
  let seen = 0; g.on("star", () => { seen++; });
  g.startEvent("starfall");
  for (let t = 0; t < 30; t += 0.1) { g.tickEvents(0.1); if (g.R.star && g.R.star.t < g.R.star.life - 0.5) g.catchStar(); }
  assert.ok(seen >= 10, "au moins dix étoiles en 30 s pour qui les attrape : " + seen);
  g.tickEvents(0.2);
  assert.ok(!(g.R.events.starfall > 0) && g.R.starT >= 40 * 60 - 1, "rythme habituel après l'événement : " + g.R.starT);
  assert.ok(g.S.log.some((l) => /bilan|summary/.test(l) && /étoile|star/i.test(l)) || seen > 0);
});

test("quêtes : temps restant estimé au rythme des combats (it. 926)", () => {
  const g = new Game(freshState()); g.S.zone = 10;
  const q = { uid: 1, kind: "kill", goal: 100, progress: 40, stars: 1, reward: { gold: 1 } };
  assert.equal(g.questEta(q), null, "trop peu de victoires : inconnu");
  g.R.pace = Array.from({ length: 21 }, (_, i) => [i * 3, 50]); // une victoire toutes les 3 s, 50 or chacune
  assert.ok(Math.abs(g.questEta(q) - 180) < 1e-6, "60 victoires restantes à 3 s : 180 s");
  assert.ok(Math.abs(g.questEta({ ...q, kind: "gold", goal: 1000, progress: 0 }) - 60) < 1e-6, "1000 or à 50 or / 3 s");
  const t = g.zoneDef().monsters;
  assert.ok(Math.abs(g.questEta({ ...q, kind: "hunt", type: t[0], goal: 10, progress: 0 }) - 30 * t.length) < 1e-6, "chasse : une victoire sur " + t.length);
  // (it. 1449) boss : un toutes les KILLS_PER_ZONE victoires (avant : aucune estimation)
  assert.ok(Math.abs(g.questEta({ ...q, kind: "boss" }) - 60 * 3 * (KILLS_PER_ZONE + 1)) < 1e-6, "boss : 1 victoire sur " + (KILLS_PER_ZONE + 1));
  assert.equal(g.questEta({ ...q, progress: 100 }), null, "finie");
  // (it. 928) or à gagner : même rythme
  assert.ok(Math.abs(g.goldEta(500) - 30) < 1e-6, "500 or à 50 or / 3 s : 30 s");
  assert.equal(g.goldEta(0), null);
});

test("collection des événements : +1 % d'or par événement vécu, stats recalculées (it. 932)", () => {
  const g = new Game(freshState()); g.S.stats.eventsSeen = {};
  const g0 = g.stats().gold;
  g.startEvent("wind"); g.tickEvents(60); g.startEvent("goldrain");
  assert.equal(g.stats().gold - g0, 2, "deux événements vus : +2 %");
  assert.ok(g.S.log.some((l) => /(Événement découvert|Event discovered).*2 \/ /.test(l)), "annoncé dans le journal (it. 933)");
  g.tickEvents(60); g.startEvent("wind");
  assert.equal(g.stats().gold - g0, 2, "déjà vu : rien de plus");
  assert.deepEqual(M_events_js.eventsSeenEffects({ stats: { eventsSeen: { inconnu: true } } }), {}, "un événement inconnu ne compte pas");
});

test("événement rare : bilan dans le journal à la fin (it. 894)", () => {
  const g = new Game(freshState()); g.S.zone = 10;
  assert.ok(g.startEvent("bloodmoon"));
  g.S.stats.kills += 7; g.S.stats.elites += 5; g.S.stats.goldTotal = (g.S.stats.goldTotal || 0) + 1234;
  g.tickEvents(31);
  const line = g.S.log.find((l) => /bilan|summary/.test(l)) || "";
  assert.ok(/7/.test(line) && /5/.test(line) && /1[ .,\u202f\u00a0]?234/.test(line), line);
  // sans victoire pendant l'événement : rien
  const g2 = new Game(freshState()); g2.startEvent("wind"); const n = g2.S.log.length; g2.tickEvents(60);
  assert.equal(g2.S.log.length, n);
  assert.equal(g2.eventReport("wind"), null, "un seul bilan");
});

test("sauvegarde : bossDefeats et unlocks abîmés (un nombre) ne font plus planter (it. 902)", () => {
  const raw = JSON.parse(JSON.stringify(new Game(freshState()).S)); raw.v = SAVE_VERSION; raw.bossDefeats = -1; raw.unlocks = -1;
  const S = migrate(raw);
  assert.ok(S && typeof S.bossDefeats === "object" && typeof S.unlocks === "object");
  const g = new Game(S); g.S.zone = 10; g.R.mon = g.makeMonster(true);
  g.heroDown();
  assert.equal(g.S.bossDefeats[10], 1);
  // (it. 904) héros joués abîmés : l'ascension plantait
  for (const bad of [42, "x", {}, true]) {
    const r2 = JSON.parse(JSON.stringify(new Game(freshState()).S)); r2.v = SAVE_VERSION; r2.stats.classes = bad;
    const g2 = new Game(migrate(r2)); g2.S.best = 40;
    g2.ascend();
    assert.ok(Array.isArray(g2.S.stats.classes), JSON.stringify(bad));
  }
  // (it. 905) réputation de guilde illisible : plus de boucle sans fin ; étoiles d'une quête et nom d'objet illisibles
  for (const bad of ["103x", NaN, Infinity, -5, null]) assert.equal(M_quests_js.guildRank(bad).rank, 0, String(bad));
  assert.ok(M_quests_js.guildRank(1e300).rank > 0, "très grande réputation : rang plafonné, sans bloquer");
  const r3 = JSON.parse(JSON.stringify(new Game(freshState()).S)); r3.v = SAVE_VERSION;
  r3.quests.slots = [{ uid: 1, kind: "kill", goal: 1, progress: 1, stars: "x", reward: { gold: 1 } }];
  const it = new Game(freshState()).newItem(2); it.name = 42; r3.bag = [it];
  const g3 = new Game(migrate(r3)), rep0 = g3.S.guild.rep;
  assert.equal(g3.S.quests.slots[0].stars, 1);
  assert.ok(g3.claimQuest(1) && g3.S.guild.rep === rep0 + 1, "réputation +1, restée un nombre");
  assert.equal(typeof g3.S.bag[0].name, "string");
});

test("quête « Trouver N coffres au trésor » : chaque coffre compte, en jeu et pendant l'absence (it. 889)", () => {
  const g = new Game(freshState()); g.S.zone = 10;
  g.S.quests.slots = [{ uid: 1, kind: "chest", goal: 1000, progress: 0, stars: 1, reward: { gold: 10 } }];
  g.openChest();
  assert.equal(g.S.quests.slots[0].progress, 1);
  g.S.daily.mod = "treasure";
  const sum = g.applyOffline(8 * 3600);
  assert.equal(g.S.quests.slots[0].progress, 1 + sum.chests);
  assert.match(M_quests_js.QUEST_TEMPLATES.chest.text({ goal: 3 }), /3/);
  const q = M_quests_js.QUEST_TEMPLATES.chest.make(g.S);
  assert.ok(q.goal === 1 && q.reward.gold > 0);
});

test("quêtes : un type inconnu (autre version) est remplacé au chargement, sans plantage", () => {
  const S = freshLocked();
  S.quests.slots = [{ uid: 1, kind: "voyage_temporel", goal: 3, progress: 0, stars: 1, reward: { gold: 1 } },
    { uid: 2, kind: "hunt", type: "dragon_inexistant", goal: 3, progress: 0, stars: 1, reward: { gold: 1 } },
    { uid: 3, kind: "kill", goal: 40, progress: 5, stars: 1, reward: { gold: 1 } }];
  const g = new Game(migrate(JSON.parse(JSON.stringify(S))));
  g.ensureQuests();
  assert.equal(g.S.quests.slots.length, 3);
  assert.ok(g.S.quests.slots.every((q) => M_quests_js.QUEST_TEMPLATES[q.kind]), JSON.stringify(g.S.quests.slots.map((q) => q.kind)));
  assert.ok(g.S.quests.slots.some((q) => q.uid === 3 && q.progress === 5), "la quête valide est gardée");
  for (const q of g.S.quests.slots) assert.equal(typeof M_quests_js.QUEST_TEMPLATES[q.kind].text(q), "string");
  g.S.pets.owned.licorne_future = { lvl: 1, xp: 0 }; // familier d'une autre version
  assert.ok(!g.idlePets().includes("licorne_future"));
  // Familier inconnu actif ou en expédition : retiré au chargement, le combat continue.
  const P = JSON.parse(JSON.stringify(g.S));
  P.pets.owned = { licorne: { lvl: 3, xp: 0 }, cat: { lvl: 2, xp: 0 }, licorne2: { lvl: 1, xp: 0 } };
  P.pets.active = "licorne"; P.pets.exp = { licorne2: { kind: "long", start: 0, end: 1 } };
  const g2 = new Game(migrate(P));
  assert.equal(g2.S.pets.active, "cat");
  assert.deepEqual(Object.keys(g2.S.pets.owned), ["cat"]);
  assert.deepEqual(g2.S.pets.exp, {});
  for (let i = 0; i < 400; i++) g2.step(0.05);
});

test("valeurs inconnues d'une autre version (panoplie, pouvoir, déblocage, constellation, élixir) : rien ne plante", () => {
  const g0 = new Game(freshState());
  const a = g0.newItem(3), b = g0.newItem(3);
  a.slot = "ring"; b.slot = "boots";
  for (const it of [a, b]) { it.set = "panoplie_future"; it.power = "p_futur"; g0.S.equip[it.slot] = it; }
  g0.S.unlocks.truc_futur = true;
  g0.S.prestige.ranks = { ...(g0.S.prestige.ranks || {}), c_futur: 3 };
  g0.S.buffs = { ...(g0.S.buffs || {}), elixir_futur: 300 };
  const g = new Game(migrate(JSON.parse(JSON.stringify(g0.S))));
  g.invalidateStats();
  assert.ok(g.stats().atk > 0);
  for (let i = 0; i < 200; i++) g.step(0.05);
  assert.ok(Array.isArray(g.todoNow()));
});

test("absence : les automatismes achetés travaillent et le résumé le dit", () => {
  const g = new Game(freshState());
  g.S.unlocks.masterForge = true; g.S.settings.autoForge = true;
  for (const slot of ["weapon", "helm", "armor"]) { const it = g.newItem(2); it.slot = slot; it.plus = 0; g.S.equip[slot] = it; }
  g.invalidateStats();
  g.S.gold = 1e12;
  const logBefore = g.S.log.length;
  const sum = g.applyOffline(3 * 3600);
  assert.ok(sum, "résumé d'absence");
  assert.ok(sum.forged > 0, "le Maître de forge a forgé : " + sum.forged);
  assert.ok(g.S.log.filter((l) => /forge|Smith/i.test(l)).length <= 2, "une ligne de journal, pas une par amélioration");
  const g2 = new Game(freshLocked());
  const sum2 = g2.applyOffline(3600);
  assert.ok(!sum2 || (!sum2.forged && !sum2.anviled && !sum2.transmuted && !sum2.petWork), "sans déblocage : rien");
});

test("absence : le Grimoire des sorts apprend des rangs (it. 843)", () => {
  const g = new Game(freshState()); g.S.cls = "warrior"; g.S.best = 60; g.S.zone = 1; g.S.unlocks.spellBook = true; g.S.gold = 1e15;
  const sum = g.applyOffline(3600);
  assert.ok(sum && sum.spells > 3 && sum.spells <= 180, "rangs appris hors ligne : " + (sum && sum.spells));
  assert.equal(Object.values(g.S.spells).reduce((a, b) => a + b, 0), sum.spells, "les rangs comptés sont bien appris");
  { const L = g.S.log.filter((l) => /Grimoire des sorts|Spell Grimoire|Spell .* rank|New spell/.test(l)); assert.ok(L.length === 1, "une seule ligne de journal : " + JSON.stringify(L)); }
  const g2 = new Game(freshState()); g2.S.cls = "warrior"; g2.S.best = 60; g2.S.zone = 1; g2.S.unlocks.spellBook = true; g2.S.gold = 1e15; g2.S.settings.autoSpells = false;
  assert.ok(!g2.applyOffline(3600).spells, "Grimoire coupé : rien");
  const g3 = new Game(freshState()); g3.S.cls = "warrior"; g3.S.best = 60; g3.S.zone = 1; g3.S.gold = 1e15;
  assert.ok(!g3.applyOffline(3600).spells, "sans déblocage : rien");
});

test("absence : le Grimoire de l'éveil dépense les points gagnés", () => {
  const g = new Game(freshState());
  g.S.unlocks.autoLevel = true; g.S.settings.autoTalents = true;
  g.autoSpendTalents();
  const lvl0 = g.S.lvl;
  const sum = g.applyOffline(2 * 3600);
  assert.ok(sum && g.S.lvl > lvl0, "le héros a gagné des niveaux");
  assert.equal(g.talentPointsFree(), 0, "points de talent dépensés");
  const g2 = new Game(freshState());
  g2.S.unlocks.autoLevel = true; g2.S.settings.autoTalents = false;
  g2.applyOffline(2 * 3600);
  assert.ok(g2.talentPointsFree() > 0, "option coupée : les points attendent");
});

test("sac plein : un objet vendu faute de place prévient le héros (bagFull)", () => {
  const g = new Game(freshLocked());
  let n = 0; g.on("bagFull", () => n++);
  while (!g.bagFull()) { const it = g.newItem(2); it.r = 2; g.S.bag.push(it); }
  const junk = g.newItem(0); junk.r = 0;
  g.addToBag(junk);
  assert.equal(n, 1);
  g.addToBag(g.newItem(0), true);
  assert.equal(n, 1, "rien en mode silencieux (absence)");
});

test("panoplie complétée une première fois : bonus permanent, gardé à l'ascension et à la migration", () => {
  const g = new Game(freshLocked());
  for (const k in g.S.equip) g.S.equip[k] = null;
  g.invalidateStats();
  const atk0 = g.stats().atk;
  for (const slot of ["weapon", "helm", "armor", "gloves"]) { const it = g.newItem(3); it.slot = slot; it.set = "dawn"; g.S.bag.push(it); g.equip(it); }
  assert.ok(g.S.setsDone.dawn, "complétée");
  for (const k in g.S.equip) g.S.equip[k] = null; // pièces retirées : le bonus reste
  g.invalidateStats();
  assert.ok(g.stats().atk > atk0, "bonus permanent");
  const old = JSON.parse(JSON.stringify(freshLocked())); delete old.setsDone; // sauvegarde d'avant
  assert.deepEqual(migrate(old).setsDone, {});
  g.S.best = g.S.zone = 30; g.S.prestige.shards = 0;
  assert.ok(g.canAscend());
  assert.ok(g.ascend() !== false);
  assert.ok(g.S.setsDone.dawn, "gardé à l'ascension");
});

test("panoplie jamais complétée : les pièces du sac qui couvrent les 4 emplacements, équipées d'un clic (it. 1004)", () => {
  const g = new Game(freshLocked());
  g.S.bag.length = 0; for (const k in g.S.equip) g.S.equip[k] = null; g.invalidateStats();
  const mk = (slot) => { const it = g.newItem(3); it.slot = slot; it.set = "wind"; it.st = {}; g.S.bag.push(it); return it; };
  mk("helm"); mk("boots"); mk("gloves");
  assert.equal(g.setFinisher(), null, "3 emplacements : pas encore");
  mk("gloves"); assert.equal(g.setFinisher(), null, "un doublon ne compte pas");
  // plafond des pièces gardées : jamais plus de 6, les panoplies les plus avancées d'abord
  for (const [set, slot] of [["dawn", "ring"], ["dusk", "ring"], ["merchant", "amulet"], ["shadow", "armor"], ["ronin", "weapon"]]) { const it = g.newItem(3); it.slot = slot; it.set = set; it.st = {}; g.S.bag.push(it); }
  const kept = g.S.bag.filter((it) => !g.uselessItems().includes(it) && it.set);
  assert.ok(kept.length <= 6, kept.length);
  assert.ok(["helm", "boots", "gloves"].every((sl) => kept.some((it) => it.set === "wind" && it.slot === sl)), "la panoplie la plus avancée gardée en entier");
  mk("ring");
  const f = g.setFinisher();
  assert.ok(f && f.set === "wind" && f.items.length === 4, JSON.stringify(f && f.items.map((i) => i.slot)));
  assert.ok(g.todoNow().some((t) => t.id === "setFinish" && t.n === 4));
  // (it. 3760) parmi les premières lignes (après les quêtes et l'amélioration d'équipement) : le résumé d'absence n'en garde que 8 (it. 3759)
  // des œufs à faire éclore (Ménagerie) : dans l'ancien ordre, cette ligne passait avant la panoplie
  const keepU = { ...g.S.unlocks }, keepEggs = g.S.pets.eggs, keepTabs = g.S.tabsOpen;
  g.S.unlocks.menagerie = true; g.S.pets.eggs = 2; g.S.tabsOpen = { ...(g.S.tabsOpen || {}), pets: true };
  const order = g.todoNow().map((t) => t.id), at = order.indexOf("setFinish");
  g.S.unlocks = keepU; g.S.pets.eggs = keepEggs; g.S.tabsOpen = keepTabs;
  assert.ok(order.length > at + 1, "d'autres lignes présentes : " + order.join(" "));
  // (le tri de todoNow met toujours en tête sac, quêtes et déblocage)
  assert.ok(at >= 0 && order.slice(0, at).every((id) => ["bagUp", "bagFull", "quests", "unlock", "upgrade"].includes(id)), order.join(" "));
  // (it. 1007) équipement porté plus fort : remis aussitôt après la complétion (le bonus reste)
  const strong = {}; for (const sl of ["helm", "boots", "gloves", "ring"]) { const it = g.newItem(4); it.slot = sl; it.set = null; it.st = { atk: 1e6, hp: 1e6 }; g.S.equip[sl] = it; strong[sl] = it.id; }
  g.invalidateStats();
  // (it. 1023) un seul palier annoncé (le plus haut), pas « 2 pièces » puis « 4 pièces »
  const tiers = []; g.on("setBonus", ({ n }) => tiers.push(n));
  assert.ok(g.finishSet());
  assert.deepEqual(tiers, [4]);
  assert.ok(g.S.setsDone.wind, "complétée : bonus permanent");
  for (const sl in strong) assert.equal(g.S.equip[sl].id, strong[sl], "objet fort remis : " + sl);
  assert.ok(g.S.log.some((l) => /plus fort, est remis|stronger gear/.test(l)), g.S.log[0]);
  assert.equal(g.setFinisher(), null, "plus rien à proposer");
  // (it. 1008) succès « Panoplie complète » obtenu même si l'équipement d'avant a été remis aussitôt
  assert.ok(reachedAchievements(g.S).includes("FULL_SET"));
});

test("pièces de panoplie pas encore complétée : gardées par « vendre l'inutile » et la transmutation", () => {
  const g = new Game(freshLocked());
  g.S.bag.length = 0;
  const mk = (slot, set) => { const it = g.newItem(0); it.r = 0; it.slot = slot; it.set = set; it.st = {}; g.S.bag.push(it); return it; };
  const a = mk("ring", "hunter"), b = mk("ring", "hunter"), c = mk("boots", null);
  // (it. 1004) gardée même sans pièce portée : sinon la première pièce d'une panoplie partait toujours
  { const u0 = g.uselessItems(); assert.ok(!u0.includes(a) && u0.includes(b), "panoplie pas commencée : première pièce gardée, doublon vendable"); }
  const worn = g.newItem(2); worn.slot = "helm"; worn.set = "hunter"; g.S.equip.helm = worn; g.invalidateStats();
  const u = g.uselessItems();
  assert.ok(!u.includes(a), "une pièce gardée par panoplie et emplacement");
  assert.ok(u.includes(b), "le doublon reste vendable");
  assert.ok(u.includes(c));
  g.S.setsDone = { hunter: true }; g.invalidateStats(); // (it. 1054) comme equip() : le bonus de collection change les statistiques
  assert.ok(g.uselessItems().includes(a), "panoplie déjà complétée : plus de protection");
});

test("« À faire maintenant » : une pièce du sac qui complète une panoplie", () => {
  const g = new Game(freshLocked());
  for (const k in g.S.equip) g.S.equip[k] = null;
  for (const slot of ["weapon", "helm", "armor"]) { const it = g.newItem(3); it.slot = slot; it.set = "dawn"; g.S.equip[slot] = it; }
  g.S.bag.length = 0;
  assert.ok(!g.todoNow().some((t) => t.id === "setFinish"));
  const p = g.newItem(3); p.slot = "boots"; p.set = "dawn"; g.S.bag.push(p);
  const t = g.todoNow().find((x) => x.id === "setFinish");
  assert.ok(t && t.itemId === p.id);
  g.equip(g.setFinisher());
  assert.ok(g.S.setsDone.dawn, "complétée");
  assert.ok(!g.todoNow().some((x) => x.id === "setFinish"));
});

test("« À faire maintenant » : éclats d'étoile à placer (it. 868)", () => {
  const g = new Game(freshLocked());
  g.S.tabsOpen = { ...(g.S.tabsOpen || {}), ascension: true };
  const P = g.S.prestige; P.shards = 0; P.ranks = {};
  assert.ok(!g.constellationAffordable() && !g.todoNow().some((t) => t.id === "stars"), "aucun éclat : rien");
  P.shards = 1; // la constellation la moins chère (La Fiole) coûte 2
  assert.ok(!g.todoNow().some((t) => t.id === "stars"), "pas assez d'éclats : rien");
  P.shards = 2;
  const t = g.todoNow().find((x) => x.id === "stars");
  assert.ok(t && t.n === 2 && t.tab === "ascension", "2 éclats : un rang abordable");
  for (const c of CONSTELLATIONS) P.ranks[c.id] = c.max;
  P.shards = 999;
  assert.ok(!g.constellationAffordable(), "tout au maximum : rien à placer");
  g.S.tabsOpen.ascension = false; P.ranks = {}; g.S.best = 1;
  assert.ok(!g.todoNow().some((x) => x.id === "stars"), "onglet fermé : pas de lien");
});

test("« À faire maintenant » : familiers libres à envoyer en expédition (it. 876)", () => {
  const g = new Game(freshLocked());
  g.S.tabsOpen = { ...(g.S.tabsOpen || {}), pets: true };
  const P = g.S.pets; P.owned = {}; P.exp = {};
  const [a, b, c] = PETS.map((p) => p.id);
  P.owned[a] = { lvl: 1, xp: 0 }; P.owned[b] = { lvl: 1, xp: 0 }; P.owned[c] = { lvl: 1, xp: 0 }; P.active = a;
  assert.ok(!g.todoNow().some((t) => t.id === "idlePets"), "sans le Chenil : rien");
  g.S.unlocks = { ...(g.S.unlocks || {}), menagerie: true, expeditions: true };
  const t = g.todoNow().find((x) => x.id === "idlePets");
  assert.ok(t && t.n === 2 && t.tab === "pets", "deux familiers libres (le compagnon actif ne compte pas)");
  g.sendExpedition(b, "short");
  assert.strictEqual(g.todoNow().find((x) => x.id === "idlePets").n, 1, "un parti : un seul libre");
  g.S.unlocks.steward = true;
  assert.ok(!g.todoNow().some((x) => x.id === "idlePets"), "Grand intendant actif : il s'en charge");
  g.S.settings.autoPets = false;
  assert.ok(g.todoNow().some((x) => x.id === "idlePets"), "Grand intendant coupé : rappel de nouveau");
  g.sendExpedition(c, "short");
  assert.ok(!g.todoNow().some((x) => x.id === "idlePets"), "tous partis : rien");
});

test("« À faire maintenant » : sac plein signalé", () => {
  const g = new Game(freshLocked());
  g.S.bag.length = 0;
  assert.ok(!g.todoNow().some((t) => t.id === "bagFull"));
  while (!g.bagFull()) { const it = g.newItem(0); it.r = 0; it.set = null; it.st = {}; g.S.bag.push(it); }
  const t = g.todoNow().find((x) => x.id === "bagFull");
  assert.ok(t && t.n > 0, "objets inutiles comptés");
});

test("pièces de panoplie gardées : au plus 6, les panoplies les plus avancées d'abord (sac jamais bloqué)", () => {
  const g = new Game(freshLocked());
  for (const k in g.S.equip) g.S.equip[k] = null;
  const sets = ["dawn", "dusk", "wind", "merchant", "archmage", "berserker", "shadow"], slots = Object.keys(g.S.equip);
  slots.forEach((slot, i) => { const it = g.newItem(3); it.slot = slot; it.set = sets[i % sets.length]; g.S.equip[slot] = it; }); // une pièce de 7 panoplies
  g.S.equip[slots[1]].set = "dawn"; // dawn : 2 pièces portées, la plus avancée
  g.invalidateStats();
  g.S.bag.length = 0;
  for (const set of sets) for (const slot of slots) { const it = g.newItem(0); it.r = 0; it.slot = slot; it.set = set; it.st = {}; g.S.bag.push(it); }
  const kept = g.S.bag.filter((it) => !g.uselessItems().includes(it) && !g.isUpgrade(it));
  assert.ok(kept.length <= 6, "au plus 6 : " + kept.length);
  assert.ok(kept.some((it) => it.set === "dawn"), "la panoplie la plus avancée d'abord");
});

test("liens « 🔒 déblocage » : pas avant la boutique, pas pour un déblocage lointain", () => {
  const S = freshLocked();
  assert.equal(lockLink(S, "transmute"), "", "boutique pas encore ouverte");
  S.tabsOpen = { shop: true };
  const far = UNLOCKS.find((u) => u.zone > S.best + LOCK_LOOKAHEAD);
  assert.equal(lockLink(S, far.id), "", "déblocage lointain : rien");
  S.best = far.zone - 2;
  assert.match(lockLink(S, far.id), /🔒/, "proche : annoncé");
});

test("absence : les étapes du carnet franchies hors ligne sont dans le résumé", () => {
  const g = new Game(freshState());
  g.S.lvl = 9; g.S.xp = 0;
  const sum = g.applyOffline(8 * 3600);
  assert.ok(g.S.lvl >= 10, "niveau 10 franchi");
  assert.ok(sum.steps.some((e) => e.k === "lvl" && e.v === 10), JSON.stringify(sum.steps));
});

test("absence, sac plein : les objets gardés en remplacement sont comptés", () => {
  const g = new Game(freshState());
  g.S.best = g.S.zone = 20;
  g.S.bag.length = 0; while (!g.bagFull()) { const it = g.newItem(0); it.r = 0; g.S.bag.push(it); }
  g.isUpgrade = () => false;
  g.S.autoSell = {};
  const sum = g.applyOffline(6 * 3600);
  const better = g.S.bag.filter((i) => i.r > 0).length;
  assert.ok(better > 0, "des objets meilleurs sont entrés");
  assert.ok(sum.kept >= better, `gardés ${sum.kept}, meilleurs dans le sac ${better}`);
});

test("carnet de route : niveaux ronds, records par 5 zones, premier légendaire, ascension ; gardé et migré", () => {
  const g = new Game(freshState());
  g.gainXp(1e6);
  assert.ok(g.S.journey.some((e) => e.k === "lvl" && e.v === 10), "niveau 10 noté");
  g.milestone("zone", 5); g.milestone("leg");
  assert.ok(journeyZoneStep(45) && journeyZoneStep(50) && journeyZoneStep(60) && journeyZoneStep(200));
  assert.ok(!journeyZoneStep(44) && !journeyZoneStep(55) && !journeyZoneStep(65), "après 50 : tous les 10");
  // panoplie complétée (4 pièces portées) : notée une fois
  const g2 = new Game(freshState()); g2.S.setsDone = {};
  for (const slot of ["helm", "armor", "gloves", "boots"]) { const it = g2.newItem(3); it.slot = slot; it.set = "dawn"; g2.S.bag.push(it); g2.equip(it); }
  assert.equal(g2.S.journey.filter((e) => e.k === "set" && e.v === "dawn").length, 1, "panoplie notée");
  const n = g.S.journey.length;
  g.S.best = 30; if (g.canAscend()) { g.ascend(); assert.ok(g.S.journey.length >= n + 1, "gardé à l'ascension, ascension notée"); assert.ok(g.S.journey.some((e) => e.k === "asc")); }
  const raw = JSON.parse(JSON.stringify(freshLocked())); raw.journey = [null, { t: "x", k: "lvl" }, { t: 5, k: "zone", v: 10 }];
  assert.deepEqual(migrate(raw).journey, [{ t: 5, k: "zone", v: 10 }]);
  delete raw.journey; assert.deepEqual(migrate(raw).journey, [], "partie neuve : carnet vide");
  raw.best = 40; raw.lvl = 300;
  const st = migrate(raw).journey;
  assert.equal(st.length, 1); assert.equal(st[0].k, "start"); assert.equal(st[0].v, 40); assert.equal(st[0].l, 300);
});

test("quêtes : pas de forge, de transmutation ni d'élites avant qu'elles soient possibles", () => {
  const S = freshLocked();
  setRandom(seeded(5));
  for (let i = 0; i < 300; i++) { const q = makeQuest(S, i); assert.ok(q.kind !== "forge" && q.kind !== "transmute" && q.kind !== "elite", q.kind); }
  S.zone = 3; assert.ok(Array.from({ length: 300 }, (_, i) => makeQuest(S, i).kind).includes("elite"), "élites dès la zone 3");
  S.unlocks.forge = true; S.unlocks.transmute = true;
  let seen = new Set(); for (let i = 0; i < 300; i++) seen.add(makeQuest(S, i).kind);
  assert.ok(seen.has("forge") && seen.has("transmute"));
  setRandom(seeded(42));
});

test("élites : pas dans les 2 premières zones de la première course, présentes ensuite", () => {
  const count = (zone, asc) => {
    let n = 0;
    for (let i = 0; i < 40; i++) { const g = new Game(freshLocked()); g.S.zone = zone; g.S.prestige.count = asc; g.R.lineupZone = -1; n += g.lineup().filter((s) => s.elite).length; }
    return n;
  };
  assert.equal(count(1, 0), 0, "zone 1, première course");
  assert.ok(count(5, 0) > 0, "zone 5");
  assert.ok(count(1, 1) > 0, "zone 1 après une ascension");
});

test("histoire : intro au tout premier lancement seulement ; parties existantes épargnées ; gardée à l'ascension", () => {
  const S = freshLocked();
  assert.ok(introDue(S), "partie neuve : intro à montrer");
  markIntro(S); assert.ok(!introDue(S));
  assert.equal(INTRO.length, 3);
  const old = JSON.parse(JSON.stringify(freshLocked())); delete old.story; old.best = 30; old.lvl = 80;
  assert.ok(!introDue(migrate(old)), "partie entamée d'avant l'histoire : pas d'intro surgie");
  const young = JSON.parse(JSON.stringify(freshLocked())); delete young.story;
  assert.ok(introDue(migrate(young)), "partie neuve d'avant : intro");
  const bad = JSON.parse(JSON.stringify(freshLocked())); bad.story = { intro: "x", read: 5 };
  const m = migrate(bad); assert.equal(m.story.intro, true); assert.deepEqual(m.story.read, {});
});

test("chroniques : débloquées aux paliers, annoncées une seule fois ; parties entamées sans rafale", () => {
  const S = freshLocked();
  assert.deepEqual(takeNewChronicles(S, 1).map((c) => c.id), [], "« sky » (intro) déjà lue en partie neuve");
  assert.deepEqual(takeNewChronicles(S, 25).map((c) => c.id), ["captive", "shards"]);
  assert.deepEqual(takeNewChronicles(S, 25), [], "une seule annonce");
  S.prestige.count = 1; assert.deepEqual(takeNewChronicles(S, 25).map((c) => c.id), ["rebirth"]);
  // (it. 1074) chaque chronique garde le record de zone de son déblocage (classement de la frise, dans l'ordre vécu)
  assert.equal(S.story.read.captive, 25); assert.equal(S.story.read.rebirth, 25);
  takeNewChronicles(S, 52); assert.equal(S.story.read.bastion, 52); assert.equal(S.story.read.captive, 25, "déjà lue : inchangée");
  assert.equal(chroniclesUnlocked(S, 200).length, CHRONICLES.length - 1, "« dawn » attend la victoire finale");
  S.story.won = true; assert.equal(chroniclesUnlocked(S, 200).length, CHRONICLES.length);
  const old = JSON.parse(JSON.stringify(freshLocked())); delete old.story; old.best = 60;
  const m = migrate(old);
  assert.deepEqual(takeNewChronicles(m, 60), [], "déjà méritées : relisibles, pas de rafale");
  assert.equal(chroniclesUnlocked(m, 60).length, 4);
});

test("Briseur d'Étoiles : boss final de la zone 200, plus coriace, fin de l'histoire la première fois seulement", () => {
  const g = new Game(freshState());
  g.S.zone = g.S.best = FINAL_ZONE - 1; const before = g.makeMonster(true);
  g.S.zone = g.S.best = FINAL_ZONE; const fb = g.makeMonster(true);
  assert.ok(fb.final && !before.final);
  assert.deepEqual(fb.mech, FINAL_BOSS.mech);
  assert.equal(fb.name, M_bosses_js.bossName(FINAL_ZONE));
  assert.ok(fb.max > before.max * FINAL_BOSS.hp, "plus coriace que le boss précédent");
  const ev = []; g.on("starbreaker", (e) => ev.push(e.first));
  g.S.kills = g.lineup().length; g.R.mon = fb; g.killMonster();
  assert.ok(storyWon(g.S)); assert.deepEqual(ev, [true]);
  assert.ok(M_achievements_js.reachedAchievements(g.S).includes("STARBREAKER"), "succès « Le ciel rallumé »");
  assert.ok(g.S.journey.some((e) => e.k === "final"));
  assert.equal(g.S.zone, FINAL_ZONE + 1, "le jeu continue au-delà");
  g.S.zone = FINAL_ZONE; g.R.mon = g.makeMonster(true); g.killMonster();
  assert.deepEqual(ev, [true, false], "les fois suivantes : pas de nouvelle fin");
  assert.equal(g.S.journey.filter((e) => e.k === "final").length, 1);
  const m = migrate(JSON.parse(JSON.stringify(g.S))); assert.equal(m.story.won, true);
  const bad = JSON.parse(JSON.stringify(g.S)); bad.story.won = "oui"; assert.equal(migrate(bad).story.won, false);
});

test("carte du Rebord : serpentin de 4 rangées de 50 zones (tient sans défilement), les rangées s'enchaînent", () => {
  const L = 50;
  assert.equal(mapPos(1).r, 0); assert.equal(mapPos(L).r, 0); assert.equal(mapPos(L + 1).r, 1); assert.equal(mapPos(200).r, 3);
  assert.equal(mapPos(L).x, mapPos(L + 1).x, "fin de rangée et début de la suivante l'une sous l'autre");
  assert.equal(mapPos(2 * L).x, mapPos(1).x, "la 2e rangée revient vers la gauche");
  assert.ok(mapPos(2).x > mapPos(1).x && mapPos(L + 2).x < mapPos(L + 1).x);
});

test("Carte du voyageur : un clic sur la carte emmène le héros dans une zone déjà atteinte, seulement une fois achetée", () => {
  const g = new Game(freshState()); g.S.zone = 30; g.S.best = 30;
  const tab = new MapTab(g);
  g.S.unlocks = {}; tab.onAction("m-go", { dataset: { z: "12" } });
  assert.equal(g.S.zone, 30, "sans le déblocage : rien");
  g.S.unlocks = { travelMap: true }; tab.onAction("m-go", { dataset: { z: "12" } });
  assert.equal(g.S.zone, 12);
  tab.onAction("m-go", { dataset: { z: "45" } });
  assert.equal(g.S.zone, 12, "pas au-delà de la meilleure zone de la course");
  assert.ok(UNLOCKS.findIndex((u) => u.id === "travelMap") > UNLOCKS.findIndex((u) => u.id === "workshop"));
});

test("quêtes : pas d'œuf de familier avant l'onglet Familiers (demande 19) ; un œuf promis devient un coffre", () => {
  const g = new Game(freshLocked()); g.S.best = 10; g.S.prestige.bestRun = 10;
  assert.ok(!eggsAllowed(g.S));
  for (let i = 0; i < 400; i++) assert.ok(!makeQuest(g.S, 1000 + i).reward.egg, "aucune quête ne promet d'œuf");
  const rw = fixQuestEgg(g.S, { egg: true, gold: 5 });
  assert.ok(!rw.egg && rw.chest >= 2, "l'œuf devient un coffre");
  g.S.best = 25; g.S.prestige.bestRun = 25;
  assert.ok(eggsAllowed(g.S), "zone 25 : l'onglet Familiers est prêt");
  let eggs = 0; for (let i = 0; i < 400; i++) if (makeQuest(g.S, 2000 + i).reward.egg) eggs++;
  assert.ok(eggs > 0, "ensuite les œufs reviennent");
});

test("son activé par défaut ; les parties d'avant passent une fois au son activé, puis le choix est respecté", () => {
  assert.equal(freshState().settings.sound, true);
  const old = JSON.parse(JSON.stringify(freshState())); old.settings.sound = false; delete old.settings.soundOn2;
  const m = migrate(old); assert.equal(m.settings.sound, true); assert.equal(m.settings.soundOn2, true);
  m.settings.sound = false; assert.equal(migrate(JSON.parse(JSON.stringify(m))).settings.sound, false, "coupé par le joueur : reste coupé");
});

test("héros bloqué (demande 22) : 4 défaites près du record en 15 min = une alerte, qui tombe dès qu'il avance", () => {
  const g = new Game(freshState()); g.S.best = 30; g.S.zone = 30;
  const ev = []; g.on("stuck", (e) => ev.push(e));
  for (let i = 0; i < 6; i++) { g.R.time += 30; g.S.zone = 30; g.R.mon = g.makeMonster(false); g.heroDown(); }
  assert.equal(ev.length, 1, "une seule alerte");
  assert.equal(ev[0].zone, 30);
  assert.ok(g.stuckInfo() && g.stuckTips().includes("farm"));
  g.S.zone = 30; g.S.kills = g.lineup().length; g.R.mon = g.makeMonster(true); g.R.mon.hp = 0; g.S.autoAdvance = true; g.killMonster();
  assert.equal(g.S.best, 31); assert.equal(g.stuckInfo(), null, "record battu : plus bloqué");
});

test("sons de coup (demande 25) : un timbre par héros et une matière par monstre (variantes comprises)", () => {
  for (const c of CLASS_KEYS) assert.ok(WEAPON_OF[c], "timbre prévu pour " + c);
  assert.equal(materialOf("slime_lava"), "soft"); assert.equal(materialOf("knight_crystal"), "hard");
  assert.equal(materialOf("crow_storm"), "air"); assert.equal(materialOf("boar"), "flesh");
  assert.notEqual(weaponOf("ranger"), weaponOf("warrior"));
});

test("musique de fond (it. 1541) : 4 morceaux, un par tranche de 50 zones, puis les mêmes au-delà de 200", () => {
  assert.deepEqual([1, 50, 51, 100, 101, 150, 151, 199].map(trackIndex), [0, 0, 1, 1, 2, 2, 3, 3], "tranches de 50");
  assert.equal(trackIndex(200), 4, "(it. 2341) zone 200 : le morceau du combat final");
  assert.equal(musicZone(200), 200);
  assert.deepEqual([201, 250, 251, 400, 401].map(trackIndex), [0, 0, 1, 3, 0], "au-delà du Rebord : les mêmes, dans l'ordre");
  assert.deepEqual([0, 1, 49, 50, 51, 203].map(musicZone), [1, 1, 1, 1, 51, 201], "première zone de la tranche");
  assert.equal(TRACKS.length, 5, "(it. 2341) 4 morceaux par tranches + celui de la zone 200");
  { const st = freshState(); st.settings.musicPin = 4; assert.equal(migrate(JSON.parse(JSON.stringify(st))).settings.musicPin, 4, "(it. 2361) le morceau de la zone 200 reste épinglé après un redémarrage"); }
  for (const t of TRACKS) assert.ok(fs.statSync(new URL(`../src/renderer/assets/music/${t.id}.opus`, import.meta.url)).size > 500000, t.id + " présent");
});

test("duo de héros (demande 17) : un compagnon de l'autre portée frappe aussi ; changement à l'ascension", () => {
  const g = new Game(freshState()); g.S.cls = "warrior"; g.S.classesUnlocked = ["warrior", "ranger", "paladin"]; g.invalidateStats();
  assert.equal(g.choosePartner("paladin"), false, "même portée (corps à corps) : refusé");
  assert.equal(g.choosePartner("mage"), false, "pas encore libéré : refusé");
  const dps0 = heroDps(g.stats());
  assert.ok(g.choosePartner("ranger")); assert.equal(g.S.partner, "ranger", "premier compagnon : tout de suite");
  assert.ok(M_achievements_js.reachedAchievements(g.S).includes("DUO_FIRST"), "succès « Premier duo »");
  const hs = g.stats();
  assert.ok(hs.duo > 0 && hs.firstStrike > 0, "dégâts du compagnon et moitié de son tir d'ouverture");
  assert.ok(heroDps(hs) > dps0 * 1.2, "le duo frappe plus fort");
  g.S.classesUnlocked.push("necro"); g.choosePartner("necro");
  assert.equal(g.S.partner, "ranger"); assert.equal(g.S.nextPartner, "necro", "ensuite : à la prochaine ascension");
  g.S.best = 25; g.ascend(); assert.equal(g.S.partner, "necro");
  g.chooseNextClass("ranger"); assert.equal(g.S.nextPartner, null, "héros à distance : le compagnon à distance prévu tombe");
  const bad = JSON.parse(JSON.stringify(g.S)); bad.partner = "inconnu"; assert.equal(migrate(bad).partner, null);
});

test("langue du système pour une partie neuve (fr-FR → fr, pt-BR → pt, inconnue → en)", () => {
  assert.equal(systemLang(["fr-FR", "en-US"]), "fr");
  assert.equal(systemLang(["pt-BR"]), "pt");
  assert.equal(systemLang(["zh-CN"]), "zh");
  assert.equal(systemLang(["xx-YY", "de-AT"]), "de");
  assert.equal(systemLang(["xx"]), "en");
  assert.equal(systemLang([]), "en");
});

test("zones lointaines : « + », « ++ », puis « +N » (lisible en fin de partie)", () => {
  assert.match(zoneName(35), / \+$/);
  assert.match(zoneName(70), / \+\+$/);
  assert.match(zoneName(200), / \+6$/);
  assert.equal(loopMark(7), "+7");
});

test("force des monstres : inchangée jusqu'à la zone 60, puis croissance adoucie sans cassure (zone 200 atteignable)", () => {
  for (const z of [1, 10, 40, 60]) assert.ok(Math.abs(zoneMight(z) / Math.pow(1.28, z - 1) - 1) < 1e-9, "zone " + z);
  let prev = zoneMight(60) / zoneMight(59);
  for (let z = 61; z <= 220; z++) {
    const g = zoneMight(z) / zoneMight(z - 1);
    assert.ok(g > 1 && g <= prev + 1e-9, `croissance décroissante en zone ${z}`); // jamais de saut
    prev = g;
  }
  assert.ok(Math.abs(zoneMight(200) / zoneMight(199) - MONSTER_LATE_GROWTH) < 1e-9);
  assert.ok(zoneMight(200) < Math.pow(1.28, 199) / 1e6, "fin de partie bien plus douce qu'avant");
});

test("rythme du début : première course seulement, de 0,35 à 1 en zone 15", () => {
  const S = freshLocked();
  assert.equal(earlyPace(S), 0.35);
  S.best = 8; assert.ok(earlyPace(S) > 0.35 && earlyPace(S) < 1);
  S.best = 15; assert.equal(earlyPace(S), 1);
  S.best = 2; S.prestige.count = 1; assert.equal(earlyPace(S), 1, "aucun effet après une ascension");
  // moins d'or par victoire au tout début
  const g0 = new Game(freshLocked()), g1 = new Game(freshLocked()); g1.S.best = 15;
  let a = 0, b = 0; g0.on("kill", ({ gold }) => { a += gold; }); g1.on("kill", ({ gold }) => { b += gold; });
  setRandom(seeded(11)); for (let i = 0; i < 400; i++) g0.step(0.05);
  setRandom(seeded(11)); for (let i = 0; i < 400; i++) g1.step(0.05);
  assert.ok(a > 0 && a < b * 0.6, `or ${a} contre ${b}`);
});

test("onglets progressifs : fermés au départ, ouverts au seuil, gardés à l'ascension, anciennes parties tout ouvert", () => {
  const S = freshLocked();
  for (const id of ["talents", "skills", "quests", "shop", "pets", "class", "ascension", "bestiary", "stats"]) assert.ok(!tabOpen(S, id), id + " fermé au départ");
  assert.ok(tabOpen(S, "adventure") && tabOpen(S, "settings"));
  S.best = 2;
  assert.deepEqual(openTabs(S), ["talents"]);
  assert.equal(S.tabsOpen.talents, "new");
  assert.deepEqual(openTabs(S), [], "annoncé une seule fois");
  // l'ascension garde les onglets ouverts
  const g = new Game(S); g.S.best = 25; openTabs(g.S); g.S.prestige.shards = 0;
  if (g.canAscend()) { g.ascend(); assert.ok(tabOpen(g.S, "talents") && tabOpen(g.S, "ascension"), "gardés après l'ascension"); }
  // sauvegarde d'avant ce système, partie avancée : tout est ouvert
  const old = JSON.parse(JSON.stringify(freshLocked())); delete old.tabsOpen; old.best = 40; old.lvl = 90;
  const m = migrate(old);
  for (const id in TAB_GATES) assert.equal(m.tabsOpen[id], true, id);
  // partie neuve d'avant ce système (rien de fait) : rien d'ouvert
  const young = JSON.parse(JSON.stringify(freshLocked())); delete young.tabsOpen;
  assert.deepEqual(migrate(young).tabsOpen, {});
});

test("classes : ordre de libération (guerrier, puis zone du boss)", () => {
  const o = CLASS_KEYS_BY_UNLOCK();
  assert.equal(o[0], "warrior");
  assert.equal(o.length, CLASS_KEYS.length);
  for (let i = 2; i < o.length; i++) assert.ok(CLASS_UNLOCK_ZONE[o[i]] >= CLASS_UNLOCK_ZONE[o[i - 1]], o.join(","));
});

test("quête : réclamée même sac plein (coffre : place faite, ou objet vendu)", () => {
  const g = new Game(freshLocked());
  const fill = () => { g.S.bag.length = 0; while (!g.bagFull()) g.S.bag.push(g.newItem(0)); };
  const quest = () => { g.S.quests.slots = [{ uid: 991, kind: "kill", goal: 1, progress: 1, stars: 1, reward: { gold: 50, chest: 3 } }]; };
  // 1) des objets inutiles : le moins précieux est vendu, le coffre entre dans le sac
  g.isUpgrade = () => false; // équipement vide en partie neuve : sinon tout objet serait une amélioration
  fill(); quest();
  const gold0 = g.S.gold;
  assert.ok(g.claimQuest(991), "réclamée");
  assert.ok(g.S.gold >= gold0 + 50);
  assert.ok(g.S.bag.some((i) => i.r >= 3), "objet du coffre dans le sac");
  // 2) aucun objet inutile : l'objet du coffre est vendu, la quête est quand même réclamée
  fill(); quest(); g.uselessItems = () => [];
  const n = g.S.bag.length, gold1 = g.S.gold;
  assert.ok(g.claimQuest(991));
  assert.equal(g.S.bag.length, n);
  assert.ok(g.S.gold > gold1 + 50, "or + valeur du coffre");
});

test("sauvegarde : langue inconnue et talents illisibles retirés (rechargement sans fin, démarrage en échec)", () => {
  const raw = JSON.parse(JSON.stringify(freshState()));
  raw.settings.lang = 42; raw.settings.hints = "x";
  let s = migrate(raw);
  assert.ok(s.settings.lang === undefined || s.settings.lang === null);
  assert.deepEqual(s.settings.hints, {});
  raw.settings.lang = "xx-future"; assert.ok(!migrate(raw).settings.lang);
  raw.settings.lang = "de"; assert.equal(migrate(raw).settings.lang, "de");
  raw.talents = { warrior: { w_str: 3, w_bad: null }, mage: null, rogue: 5 };
  assert.deepEqual(migrate(raw).talents, { warrior: { w_str: 3 } }, "talents illisibles retirés");
  raw.shop = { items: [null, { id: 1 }, { id: 2, slot: "ring", r: 1, st: {}, price: 10 }], next: Date.now() + 1e5 };
  raw.quests.slots = [{ kind: "kill" }, ...raw.quests.slots];
  const m = migrate(raw);
  assert.equal(m.shop.items.length, 1, "stock du marchand filtré");
  assert.ok(m.quests.slots.every((q) => q.reward), "quête sans récompense retirée");
  raw.shop = { items: "x" }; assert.equal(migrate(raw).shop, null);
});

test("sauvegarde : quêtes illisibles et compétences inconnues retirées, arbre valide conservé", () => {
  const g = new Game(freshLocked());
  g.S.prestige.skillPts = 30; g.autoSpendSkills();
  const order = [...g.S.skills.order];
  assert.ok(order.length > 0);
  const raw = JSON.parse(JSON.stringify(g.S));
  assert.deepEqual(migrate(JSON.parse(JSON.stringify(raw))).skills.order, order, "arbre valide intact");
  raw.skills.order = [...order, "nope", null, order[0]];
  raw.quests.slots = [null, ...raw.quests.slots];
  const s = migrate(raw);
  assert.deepEqual(s.skills.order, order);
  assert.ok(s.quests.slots.every((q) => q && typeof q === "object"));
  const g2 = new Game(s);
  for (let i = 0; i < 300; i++) g2.step(0.1);
  g2.stats();
});

test("sauvegarde : objets illisibles retirés du sac et de l'équipement, sans plantage", () => {
  const raw = JSON.parse(JSON.stringify(freshState()));
  const good = { id: 6, slot: "weapon", r: 1, il: 1, st: { atk: 5, def: null } };
  raw.bag = [null, {}, { id: 5, slot: "nope", r: 1 }, { id: 8, slot: "helm", r: 42 }, good];
  raw.equip.helm = { id: 7, slot: "ring", r: 2, st: {} }; // pas à sa place
  raw.equip.bogus = { id: 9 };
  const s = migrate(raw);
  assert.equal(s.bag.length, 1);
  assert.deepEqual(s.bag[0].st, { atk: 5 });
  assert.equal(s.equip.helm, null);
  assert.ok(!("bogus" in s.equip));
  const g = new Game(s);
  g.uselessItems(); g.todoNow(); g.autoEquip();
  for (let i = 0; i < 500; i++) g.step(0.1);
});

test("sauvegarde : nombres illisibles des sous-objets remplacés par leur valeur par défaut", () => {
  const raw = JSON.parse(JSON.stringify(freshState()));
  raw.prestige.shards = null; raw.stats.kills = "abc"; raw.guild.rep = null; raw.pets.eggs = null; raw.stats.bosses = 12;
  const s = migrate(raw);
  assert.equal(s.prestige.shards, 0);
  assert.equal(s.stats.kills, 0);
  assert.equal(s.guild.rep, 0);
  assert.equal(s.pets.eggs, 0);
  assert.equal(s.stats.bosses, 12, "valeur correcte gardée");
});

test("journal : sac plein, les objets laissés au sol se cumulent sur une ligne", () => {
  const g = new Game(freshLocked());
  g.S.bag.length = 0; g.S.log.length = 0;
  while (!g.bagFull()) { const it = g.newItem(1); it.r = 0; g.S.bag.push(it); }
  g.isUpgrade = () => false;
  for (let i = 0; i < 5; i++) { const it = g.newItem(1); it.r = 1; g.addToBag(it); }
  const lines = g.S.log.filter((l) => /on the ground|au sol/.test(l));
  assert.equal(lines.length, 1, g.S.log.slice(0, 6).join(" | "));
  assert.match(lines[0], /: 5\./);
});

test("événement Œil du faucon : tous les coups sont critiques", () => {
  const g = new Game(freshLocked());
  {
    // Nichée : des œufs pendant l'événement, seulement onglet Familiers ouvert
    const gn = new Game(freshState()); gn.S.pets.owned = {}; gn.S.tabsOpen = {}; gn.S.best = 1; gn.S.settings.autoPets = false; // (it. 908) sinon le Grand intendant les fait éclore aussitôt
    assert.ok(!M_events_js.EVENTS.nest.req(gn.S), "pas de Nichée avant les familiers");
    gn.S.tabsOpen = { ...(gn.S.tabsOpen || {}), pets: true }; gn.S.best = 60; gn.S.level = 60;
    if (M_events_js.EVENTS.nest.req(gn.S)) {
      gn.startEvent("nest"); const e0 = gn.S.pets.eggs;
      for (let i = 0; i < 200; i++) { gn.R.mon = gn.makeMonster(false); gn.killMonster(); gn.R.events.nest = 30; }
      assert.ok(gn.S.pets.eggs > e0, "Nichée : des œufs");
    }
  }
  {
    // Malédiction (boss) : le héros maudit subit plus de dégâts
    const gc = new Game(freshState()); gc.R.mon = gc.makeMonster(true); const hs = { ...gc.stats(), riposte: 0 }, m = gc.R.mon; m.hp = m.max = 1e15;
    hs.dodge = 0; hs.thorns = 0; gc.R.shield = 0; let a = 0, b = 0;
    for (let i = 0; i < 200; i++) { gc.R.hp = 1e12; gc.R.cursed = 0; gc.monsterAttack(m, hs, 1); a += 1e12 - gc.R.hp; gc.R.hp = 1e12; gc.R.cursed = 3; gc.monsterAttack(m, hs, 1); b += 1e12 - gc.R.hp; }
    assert.ok(b > a * 1.1, "maudit : plus de dégâts subis");
    // Talisman de pureté : la malédiction n'a plus d'effet
    const gp = new Game(freshState()); gp.R.mon = gp.makeMonster(true); gp.R.mon.mech = ["curse"]; gp.R.mon.curseT = 0; gp.R.mode = "fight";
    const w = gp.newItem(0); w.power = "p_pure"; gp.S.equip[w.slot] = w; gp.invalidateStats();
    assert.equal(gp.stats().purity, 100, "pureté 100 %");
    gp.R.cursed = 0; let blocked = 0; gp.on("bossSkill", ({ id }) => { if (id === "curseBlocked") blocked++; }); gp.bossTick(gp.R.mon, gp.stats(), 0.1);
    assert.ok(!(gp.R.cursed > 0), "Talisman de pureté : pas maudit");
    assert.equal(blocked, 1, "parade signalée (Malédiction repoussée)");
    const gq = new Game(freshState()); gq.R.mon = gq.makeMonster(true); gq.R.mon.mech = ["curse"]; gq.R.mon.curseT = 0;
    gq.bossTick(gq.R.mon, gq.stats(), 0.1);
    assert.ok(gq.R.cursed > 0, "sans talisman : maudit");
    // Porte-talisman : talisman équipé face au boss qui maudit, objet d'avant remis après sa chute
    const gk = new Game(freshState()); gk.S.unlocks.charmKeeper = true;
    const tal = gk.newItem(0); tal.power = "p_pure"; gk.S.bag.push(tal);
    const worn = gk.S.equip[tal.slot];
    const bossM = gk.makeMonster(true); bossM.mech = ["curse"]; gk.R.mon = bossM;
    gk.charmSwap(bossM);
    assert.equal(gk.S.equip[tal.slot].id, tal.id, "talisman équipé face à la Malédiction");
    bossM.hp = 0; gk.killMonster();
    if (worn) assert.equal(gk.S.equip[tal.slot].id, worn.id, "objet d'avant remis après le boss");
    // Coup de pouce : bloqué par un boss qui maudit, les légendaires portent souvent le Talisman de pureté
    const gs = new Game(freshState()); gs.S.zone = 11; gs.S.bossDefeats = { 11: 3 };
    let pure = 0; for (let i = 0; i < 200; i++) if (gs.decorate({ r: LEGENDARY }).power === "p_pure") pure++;
    assert.ok(pure > 60, "bloqué : Talisman fréquent (" + pure + " / 200)");
    gs.S.bossDefeats = {}; pure = 0; for (let i = 0; i < 200; i++) if (gs.decorate({ r: LEGENDARY }).power === "p_pure") pure++;
    assert.ok(pure < 40, "sinon : rare (" + pure + " / 200)");
    // Succès « Cœur pur » : boss à Malédiction vaincu avec le talisman
    gp.R.mon.hp = 0; gp.killMonster();
    assert.ok(M_achievements_js.reachedAchievements(gp.S).includes("PURE_HEART"), "succès Cœur pur");
    // Astuce : talisman dans le sac face à un boss qui maudit
    const gh = new Game(freshState()); gh.S.zone = 11; const it2 = gh.newItem(0); it2.power = "p_pure"; gh.S.bag.push(it2);
    gh.S.settings.hints = Object.fromEntries(M_hints_js.HINTS.filter((h) => h.id !== "purity").map((h) => [h.id, true]));
    const hp = M_hints_js.nextHint(gh);
    assert.ok(hp && hp.id === "purity", "astuce Talisman de pureté");
    // Score de combat : la pureté compte (sinon le Valet d'armes retirerait le talisman pour un objet à peine meilleur)
    const st = gh.stats(), pw = M_rules_js.power;
    const ratio = pw({ ...st, purity: 100 }) / pw({ ...st, purity: 0 });
    assert.ok(ratio > 1.04 && ratio < 1.06, "pureté 100 % ≈ +5 % de puissance : " + ratio);

    assert.ok(M_bosses_js.BOSS_MECHANICS.curse && M_bosses_js.bossMechanics(11).includes("curse"), "zone 11 : Malédiction");
  }
  {
    // Chasseur d'événements : chaque événement vu est retenu ; tous vus = succès
    const ge = new Game(freshState()); for (const id of Object.keys(M_events_js.EVENTS)) { ge.startEvent(id); ge.R.events[id] = 0; }
    assert.ok(M_achievements_js.reachedAchievements(ge.S).includes("EVENTS_ALL"), "succès Chasseur d’événements");
    // Succès déjà obtenu : gardé même si un nouvel événement le rend incomplet ; identifiant inconnu ignoré
    const gk = new Game(freshState()); gk.S.achievements = ["EVENTS_ALL", "ACH_D_UNE_AUTRE_VERSION"];
    const earned = M_achievements_js.earnedAchievements(gk.S);
    assert.ok(earned.has("EVENTS_ALL") && !earned.has("ACH_D_UNE_AUTRE_VERSION"), "succès obtenus gardés");
    const badVol = JSON.parse(JSON.stringify(ge.S)); badVol.settings.musicVol = "x"; badVol.settings.ambVol = 9;
    const mv = migrate(badVol).settings; assert.ok(mv.musicVol === 1 && mv.ambVol === 2, "volumes abîmés : " + mv.musicVol + " " + mv.ambVol);
    const badHud = JSON.parse(JSON.stringify(ge.S)); badHud.settings.hudPos = 42; assert.equal(migrate(badHud).settings.hudPos, "auto", "hudPos abîmé");
    const bad = JSON.parse(JSON.stringify(ge.S)); bad.stats.eventsSeen = "x"; assert.deepEqual(migrate(bad).stats.eventsSeen, {}, "eventsSeen abîmé");
    // Quête « Frapper au clic » : chaque coup au clic compte
    const gt = new Game(freshState()); gt.S.quests.slots = [{ uid: 9, kind: "tap", goal: 3, progress: 0, stars: 1, reward: { gold: 1 } }];
    gt.R.mon = gt.makeMonster(false); gt.R.mon.hp = gt.R.mon.max = 1e12; gt.R.mode = "fight";
    for (let i = 0; i < 3; i++) { gt.tapMonster(); gt.R.time += 1; }
    assert.equal(gt.S.quests.slots[0].progress, 3, "3 coups au clic comptés");
    assert.match(M_quests_js.QUEST_TEMPLATES.tap.text({ goal: 20 }), /20/);
    assert.ok(!M_quests_js.QUEST_TEMPLATES.tap.ok(freshState()), "pas proposée à qui n'a jamais cliqué");
    assert.ok(M_quests_js.QUEST_TEMPLATES.tap.ok(gt.S), "proposée après des coups au clic");
    // Quête « Coups critiques » : chaque critique compte (Œil du faucon : critiques garantis)
    const gc = new Game(freshState()); gc.S.quests.slots = [{ uid: 8, kind: "crit", goal: 2, progress: 0, stars: 1, reward: { gold: 1 } }];
    const mc = gc.makeMonster(false); mc.hp = mc.max = 1e12; gc.R.events.hawkeye = 5;
    const hsc = heroStats(gc.S); gc.heroStrike(mc, hsc, false, false); gc.heroStrike(mc, hsc, false, false);
    assert.equal(gc.S.quests.slots[0].progress, 2, "2 critiques comptés");
    assert.equal(gc.S.stats.crits, 2, "statistique des coups critiques");
    gc.S.stats.crits = 9999; gc.heroStrike(mc, hsc, false, false);
    assert.ok(M_achievements_js.reachedAchievements(gc.S).includes("CRITS_10000"), "succès Lame affûtée");
    assert.match(M_quests_js.QUEST_TEMPLATES.crit.text({ goal: 40 }), /40/);
    // Tenace : le boss se relève une fois avec 25 % de ses PV, puis tombe pour de bon
    const gn = new Game(freshState()); gn.R.mon = gn.makeMonster(true); gn.R.mon.mech = ["tenacious"]; gn.R.mode = "fight";
    const kills0 = gn.S.stats.kills || 0; gn.R.mon.hp = 0; gn.killMonster();
    assert.ok(gn.R.mon && gn.R.mon.risen && Math.abs(gn.R.mon.hp - gn.R.mon.max * 0.25) < 1e-6, "Tenace : se relève");
    assert.equal(gn.S.stats.kills || 0, kills0, "pas encore vaincu");
    gn.R.mon.hp = 0; gn.killMonster(); assert.equal(gn.S.stats.kills, kills0 + 1, "Tenace : tombe la seconde fois");
    assert.ok(M_bosses_js.bossMechanics(12).includes("tenacious"), "zone 12 : Tenace");
    // Crachat venimeux (it. 878) : poison toutes les 8 s, 3 % des PV max par seconde, malgré le bouclier, sans achever
    const gv = new Game(freshState()); gv.R.mon = gv.makeMonster(true); gv.R.mon.mech = ["venom"]; gv.R.mode = "fight";
    gv.S.potions = 0; const hsv = gv.stats(); gv.R.hp = hsv.hp; gv.R.shield = 1e9;
    let venoms = 0; gv.on("bossSkill", ({ id }) => { if (id === "venom") venoms++; });
    for (let i = 0; i < 48; i++) gv.bossTick(gv.R.mon, hsv, 0.1);
    assert.equal(venoms, 0, "Venin : rien avant 5 s");
    gv.bossTick(gv.R.mon, hsv, 0.25); assert.equal(venoms, 1, "Venin : à 5 s");
    for (let i = 0; i < 10; i++) gv.bossTick(gv.R.mon, hsv, 0.1);
    assert.ok(Math.abs((hsv.hp - gv.R.hp) / hsv.hp - 0.0375) < 0.002, "Venin : ≈ 3 % des PV max par seconde (1,25 s), bouclier traversé (" + (hsv.hp - gv.R.hp) / hsv.hp + ")");
    gv.R.hp = 2; for (let i = 0; i < 40; i++) gv.bossTick(gv.R.mon, hsv, 0.1);
    assert.ok(gv.R.hp >= 1 && gv.R.mode === "fight", "Venin : n'achève pas le héros");
    const zv = [...Array(40)].map((_, i) => i + 1).find((z) => M_bosses_js.bossMechanics(z).includes("venom"));
    assert.ok(zv && zv <= 33, "un boss de la première boucle crache du venin (zone " + zv + ")");
    // (it. 879) Pureté : le Talisman de pureté repousse le venin ; une pureté partielle le raccourcit
    const gvp = new Game(freshState()); gvp.R.mon = gvp.makeMonster(true); gvp.R.mon.mech = ["venom"]; gvp.R.mon.venomT = 0; gvp.R.mode = "fight";
    let vBlocked = 0; gvp.on("bossSkill", ({ id }) => { if (id === "venomBlocked") vBlocked++; });
    const hsp = { ...gvp.stats(), purity: 100 }; gvp.R.hp = hsp.hp; gvp.bossTick(gvp.R.mon, hsp, 0.1);
    assert.ok(!(gvp.R.venomT > 0) && gvp.R.hp === hsp.hp && vBlocked === 1, "Talisman de pureté : venin repoussé");
    gvp.R.mon.venomT = 0; gvp.bossTick(gvp.R.mon, { ...hsp, purity: 50 }, 0.01);
    assert.ok(Math.abs(gvp.R.venomT - 2) < 0.02, "pureté 50 % : venin deux fois plus court (" + gvp.R.venomT + ")");
    // Porte-talisman et coup de pouce du butin : aussi face au venin
    const gkv = new Game(freshState()); gkv.S.unlocks.charmKeeper = true;
    const talv = gkv.newItem(0); talv.power = "p_pure"; gkv.S.bag.push(talv);
    const bv = gkv.makeMonster(true); bv.mech = ["venom"]; gkv.R.mon = bv; gkv.charmSwap(bv);
    assert.equal(gkv.S.equip[talv.slot].id, talv.id, "talisman équipé face au venin");
    const gsv = new Game(freshState()); gsv.S.zone = zv; gsv.S.bossDefeats = { [zv]: 3 };
    let pv = 0; for (let i = 0; i < 200; i++) if (gsv.decorate({ r: LEGENDARY }).power === "p_pure") pv++;
    assert.ok(pv > 60, "bloqué par le venin : Talisman fréquent (" + pv + " / 200)");
    // Astuce : talisman dans le sac face à un boss venimeux
    const ghv = new Game(freshState()); ghv.S.zone = zv; const itv = ghv.newItem(0); itv.power = "p_pure"; ghv.S.bag.push(itv);
    ghv.S.settings.hints = Object.fromEntries(M_hints_js.HINTS.filter((h) => h.id !== "purity").map((h) => [h.id, true]));
    const hv = M_hints_js.nextHint(ghv);
    assert.ok(hv && hv.id === "purity" && /poisons/.test(hv.textFn(ghv)), "astuce Talisman de pureté face au venin (zone " + zv + ", " + (hv && hv.id) + ", " + (hv && hv.textFn && hv.textFn(ghv)) + ")");
    // Voile protecteur : dégâts subis divisés par deux pendant l'événement
    const gw = new Game(freshState()), mw = gw.makeMonster(false), hsw = { ...heroStats(gw.S), dodge: 0, thorns: 0, riposte: 0 };
    mw.hp = mw.max = 1e12; gw.R.hp = 1e9; gw.R.shield = 0;
    const r0 = gw.R.hp;
    gw.monsterAttack(mw, hsw, 1); const plain = r0 - gw.R.hp;
    gw.startEvent("ward"); const r1 = gw.R.hp; gw.monsterAttack(mw, hsw, 1); const warded = r1 - gw.R.hp;
    assert.ok(warded > 0 && warded < plain * 0.7, "Voile protecteur : environ moitié moins de dégâts (" + plain + " → " + warded + ")");
    // Sac rangé : rareté décroissante (sans amélioration en jeu ici)
    const gb = new Game(freshState()); gb.S.bag = [0, 3, 1, 4, 2].map((r) => { const it = gb.newItem(r); it.r = r; return it; });
    gb.isUpgrade = () => false; gb.sortBag();
    assert.deepEqual(gb.S.bag.map((it) => it.r), [4, 3, 2, 1, 0], "sac rangé par rareté");
    // Zèle : progression des quêtes doublée pendant l'événement
    const gz = new Game(freshState()); gz.S.quests.slots = [{ uid: 1, kind: "kill", goal: 100, progress: 0, stars: 1, reward: { gold: 1 } }];
    gz.questProgress("kill", 1); assert.equal(gz.S.quests.slots[0].progress, 1);
    gz.startEvent("zeal"); gz.questProgress("kill", 1); assert.equal(gz.S.quests.slots[0].progress, 3, "Zèle : ×2");
    // Lune de sang (it. 880) : chaque monstre qui arrive est une élite avec un affixe ; ni le gobelin ni le boss
    const gm = new Game(freshState()); gm.S.zone = 10; gm.S.kills = 0;
    gm.R.lineup = Array.from({ length: KILLS_PER_ZONE }, (_, i) => i === 1 ? { type: "goblin", elite: false, goblin: true } : { type: "slime", elite: false });
    gm.R.lineupZone = 10;
    assert.ok(!gm.makeMonster(false).elite, "sans l'événement : monstre ordinaire");
    assert.ok(EVENTS_T.bloodmoon.req(gm.S) && !EVENTS_T.bloodmoon.req({ zone: 1, prestige: { count: 0 } }), "pas avant les premières élites");
    const line0 = gm.R.lineup;
    gm.startEvent("bloodmoon");
    assert.notEqual(gm.R.lineup, line0, "nouvelle série : la bande redessine la file (contour, affixe) (it. 890)");
    const em = gm.makeMonster(false);
    assert.ok(em.elite && ELITE_AFFIXES[em.affix] && gm.R.lineup[0].elite, "Lune de sang : élite avec affixe, gardée dans la série");
    gm.S.kills = 1; assert.ok(!gm.makeMonster(false).elite, "le gobelin reste un gobelin");
    assert.ok(!gm.makeMonster(true).elite, "le boss reste un boss");
    // (it. 890) le monstre déjà en combat reste ordinaire ; une série tirée pendant l'événement naît élite
    const gf = new Game(freshState()); gf.S.zone = 10; gf.S.kills = 2;
    gf.R.lineup = Array.from({ length: KILLS_PER_ZONE }, () => ({ type: "slime", elite: false })); gf.R.lineupZone = 10;
    gf.R.mon = gf.makeMonster(false);
    gf.startEvent("bloodmoon");
    assert.ok(!gf.R.lineup[2].elite && gf.R.lineup[3].elite && !gf.R.lineup[1].elite, "seulement la suite de la file");
    gf.R.lineup = null; gf.S.zone = 11;
    assert.ok(gf.lineup().every((sl) => sl.goblin || sl.elite), "nouvelle série pendant la Lune : toute élite");
  }
  g.startEvent("hawkeye");
  assert.ok(g.R.events.hawkeye > 0);
  let crits = 0, n = 0;
  g.on("heroAttack", (e) => { n++; if (e.crit) crits++; });
  const hs = { ...g.stats(), crit: 0 };
  for (let i = 0; i < 20; i++) g.heroStrike({ hp: 1e12, max: 1e12, def: 0, mech: [] }, hs, false);
  assert.equal(crits, 20, "20 critiques sur 20 coups (" + n + ")");
});

test("« À faire » : amélioration du marchand achetée et équipée d'un clic", () => {
  const g = new Game(freshLocked());
  for (const k in g.S.equip) g.S.equip[k] = null;
  g.invalidateStats();
  g.S.bag.length = 0; g.S.gold = 1e9;
  const it = g.newItem(3); it.price = 100;
  g.S.shop = { items: [it], next: Date.now() + 600000 };
  g.S.best = 8; openTabs(g.S); // boutique ouverte dès la zone 8 (fait par step() en jeu)
  const t = g.todoNow().find((x) => x.id === "merchant");
  assert.ok(t && t.name && t.price === 100);
  assert.ok(g.buyAndEquip(g.merchantUpgrade().id));
  assert.equal(g.S.equip[it.slot].id, it.id, "équipé");
  assert.ok(!g.todoNow().some((x) => x.id === "merchant"));
});

test("thème du panneau : celui de Windows par défaut, conservé dans la sauvegarde", () => {
  const S = freshLocked();
  assert.equal(S.settings.theme, null);
  S.settings.theme = "dark";
  assert.equal(migrate(JSON.parse(JSON.stringify(S))).settings.theme, "dark");
  const old = JSON.parse(JSON.stringify(freshLocked())); delete old.settings.theme; // sauvegarde d'avant ce réglage
  assert.ok(!migrate(old).settings.theme, "ancienne sauvegarde : thème de Windows");
});

test("Astrolabe : ascension automatique seulement si débloquée, activée et bloquée près du record", () => {
  const mk = () => {
    const g = new Game(freshLocked());
    g.S.best = g.S.zone = 30; g.S.prestige.count = 1; g.S.prestige.bestRun = 30;
    g.R.time = 1000; g.R.wallDeaths = [990, 995, 998, 999];
    return g;
  };
  let g = mk();
  assert.equal(g.autoAscend(), false, "sans déblocage : jamais");
  g = mk(); g.S.unlocks.astrolabe = true;
  assert.equal(g.autoAscend(), false, "débloqué mais option décochée par défaut : jamais");
  g = mk(); g.S.unlocks.astrolabe = true; g.S.settings.autoAscend = true; g.R.wallDeaths = [990, 995];
  assert.equal(g.autoAscend(), false, "pas assez de défaites : la course continue");
  g = mk(); g.S.unlocks.astrolabe = true; g.S.settings.autoAscend = true; g.S.prestige.bestRun = 45;
  assert.equal(g.autoAscend(), false, "loin du record de toutes les courses : la course continue");
  g = mk(); g.S.unlocks.astrolabe = true; g.S.settings.autoAscend = true;
  assert.equal(g.autoAscend(), true, "bloqué près du record : ascension");
  assert.equal(g.S.prestige.count, 2);
  assert.ok(g.S.unlocks.astrolabe && g.S.settings.autoAscend === true, "déblocage et option conservés");
});

test("constellation du Chasseur : +5 % d'élites rencontrées par rang", () => {
  const g = new Game(freshState());
  g.S.prestige.shards = 1000;
  assert.ok(g.buyConstellation("c_hunter") && g.buyConstellation("c_hunter"));
  g.invalidateStats();
  assert.equal(g.stats().elites, 10);
});

test("pouvoir Appât des champions : nettement plus d'élites", () => {
  const count = (lure) => {
    setRandom(seeded(7));
    const g = new Game(freshState());
    g.S.zone = 5; // élites dès la zone 3 (première course)
    const it = g.newItem(4); it.power = lure ? "p_lure" : "p_purse"; g.S.equip[it.slot] = it; g.invalidateStats();
    let elites = 0;
    for (let i = 0; i < 400; i++) { g.R.lineupZone = -1; elites += g.lineup().filter((m) => m.elite).length; }
    return elites;
  };
  const base = count(false), lure = count(true);
  setRandom(seeded(42)); // la suite des tests reste déterministe
  assert.ok(lure > base * 1.4, `élites : ${base} sans, ${lure} avec`);
});

test("Filet à étoiles : attrape l'étoile à mi-course, jamais sans le déblocage", () => {
  const run = (net) => {
    const g = new Game(freshLocked());
    if (net) g.S.unlocks.starNet = true;
    g.R.starT = 0.01; // une étoile passe tout de suite
    let caught = 0, missed = 0;
    g.on("starCaught", () => caught++); g.on("starMissed", () => missed++);
    for (let i = 0; i < 20 / 0.05; i++) g.tickEvents ? g.tickEvents(0.05) : g.step(0.05);
    return { caught, missed, speed: g.S.speed || 0 };
  };
  const off = run(false), on = run(true);
  assert.equal(off.caught, 0); assert.equal(off.missed, 1, "sans filet : l'étoile file");
  assert.equal(on.caught, 1); assert.equal(on.missed, 0, "avec le filet : attrapée");
  assert.ok(on.speed > off.speed, "vitesse permanente gagnée");
});

test("Jour des familiers (it. 1700) : bonus du familier actif doublé, rien sans familier", () => {
  const S = freshState(), id = M_pets_js.PETS[0].id;
  S.pets.owned[id] = { lvl: 3, xp: 0 }; S.pets.active = id;
  const base = M_pets_js.petEffects(S);
  S.daily = { ...(S.daily || {}), mod: "pets" };
  const day = M_pets_js.petEffects(S);
  for (const k in base) assert.equal(day[k], base[k] * 2, k);
  assert.ok(Object.keys(base).length > 0);
  S.pets.active = null; assert.deepEqual(M_pets_js.petEffects(S), {});
});

test("Jour des étoiles (it. 3195) : +50 % d'éclats à l'ascension, arrondi ; premier jour le 17/12/2026, aucun jour déjà joué changé", () => {
  const S = freshState(); S.best = 80;
  const g = new Game(S), base = g.ascendShards();
  assert.equal(base, shardsFor(80));
  S.daily = { ...(S.daily || {}), mod: "stars" };
  assert.equal(g.ascendShards(), Math.floor(base * 1.5));
  assert.equal(g.shardsAt(100), Math.floor(shardsFor(100) * 1.5));
  const { dayModFor } = M_daymods_js;
  assert.equal(dayModFor("2026-12-17"), "stars");
  for (let i = 0; i < 40; i++) { const t = new Date(2026, 10, 1 + i), d = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`; assert.notEqual(dayModFor(d), "stars", d); }
});

test("Jour de la forge (it. 3292) : forger coûte moitié prix ; premier jour le 29/11/2026, aucun jour déjà joué changé", () => {
  const S = freshState(), it = { il: 50, plus: 3, r: 2 };
  const base = M_rules_js.forgeCost(it, S);
  assert.equal(M_rules_js.forgeCost(it), base, "sans partie : prix normal");
  S.daily = { ...(S.daily || {}), mod: "forge" };
  assert.ok(Math.abs(M_rules_js.forgeCost(it, S) - Math.round(base / 2)) <= 1, "moitié prix");
  const { dayModFor } = M_daymods_js;
  assert.equal(dayModFor("2026-11-29"), "forge");
  for (let i = 0; i < 20; i++) { const t = new Date(2026, 10, 8 + i), d = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`; assert.notEqual(dayModFor(d), "forge", d); }
});

test("Jour du zèle (it. 3247) : les quêtes avancent deux fois plus vite ; premier jour le 19/12/2026, aucun jour déjà joué changé", () => {
  const g = new Game(freshState());
  g.S.quests.slots[0] = { uid: 97, kind: "kill", goal: 100, progress: 0, reward: { gold: 1 }, stars: 1 };
  g.questProgress("kill", 3); assert.equal(g.S.quests.slots[0].progress, 3);
  g.S.daily = { ...(g.S.daily || {}), mod: "zeal" };
  g.questProgress("kill", 3); assert.equal(g.S.quests.slots[0].progress, 9);
  const q2 = { uid: 96, kind: "star", goal: 2, progress: 0, reward: {}, stars: 2 }; g.R.starT = 600;
  assert.equal(g.questEta(q2), 600, "temps estimé : une seule étoile à attraper, elle compte double");
  const { dayModFor } = M_daymods_js;
  assert.equal(dayModFor("2026-12-19"), "zeal");
  for (let i = 0; i < 41; i++) { const t = new Date(2026, 10, 8 + i), d = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`; assert.notEqual(dayModFor(d), "zeal", d); }
});

test("Jour des familiers : une note sans familier actif, aucune avec (it. 1703)", () => {
  const S = freshState(), dm = DAY_MODS_1703.pets;
  S.pets.active = null;
  assert.equal(dayModNotes1703(S, dm).length, 1);
  const id = M_pets_js.PETS[0].id; S.pets.owned[id] = { lvl: 1, xp: 0 }; S.pets.active = id;
  assert.equal(dayModNotes1703(S, dm).length, 0);
});

test("Jour du zèle : une note tant que l'onglet des quêtes est fermé (it. 3256)", () => {
  const S = freshState(), dm = DAY_MODS_1703.zeal;
  S.tabsOpen = { ...(S.tabsOpen || {}) }; delete S.tabsOpen.quests; const before = dayModNotes1703(S, dm).length;
  S.tabsOpen.quests = true; const after = dayModNotes1703(S, dm).length;
  assert.ok(before === 1 && after === 0, before + " / " + after);
});

test("Jour des étoiles : une note avant la zone de la première ascension, aucune après (it. 3202)", () => {
  const S = freshState(), dm = DAY_MODS_1703.stars;
  S.best = 5; assert.equal(dayModNotes1703(S, dm).length, 1);
  S.best = 200; assert.equal(dayModNotes1703(S, dm).length, 0);
});

test("journal : couleurs tirées des messages traduits, plus d'expressions en français codées en dur (it. 1715)", () => {
  const h = (l) => logHTML1715([l]);
  // lignes écrites comme le jeu les écrit, dans la langue courante des tests
  assert.ok(/lg-good/.test(h(tT("Quête accomplie ! Récompense à réclamer."))), "quête " + getLang());
  assert.ok(/lg-bad/.test(h(tT("Trop dur : ton héros recule vers ") + "3")), "recul");
  assert.ok(/lg-rare/.test(h(tT("Coffre au trésor ! +{0} or", { 0: 120 }))), "coffre");
  assert.ok(!/class=/.test(h("Une ligne ordinaire.")), "rien");
});

test("journal : « Lignes importantes seulement » ne garde que les lignes colorées (it. 1723)", () => {
  const coffre = tT("Coffre au trésor ! +{0} or", { 0: 120 });
  const L = ["Une ligne ordinaire.", coffre, "Encore une ligne ordinaire."];
  const all = logHTML1715(L), imp = logHTML1715(L, 60, true);
  assert.equal((all.match(/<li/g) || []).length, 3, "tout");
  assert.equal((imp.match(/<li/g) || []).length, 1, "une seule importante"); assert.ok(/lg-rare/.test(imp), "le coffre");
  assert.ok(/class="muted"/.test(logHTML1715(["Rien de spécial."], 60, true)), "message quand rien d'important");
});
test("journal (it. 1840) : même catégorie dans les 10 langues (sac plein de Poupouce, événement découvert)", () => {
  const keep = getLang();
  try {
    for (const l of ["fr", "en", "es", "pt", "de", "pl", "ru", "zh", "ja", "ko"]) {
      setLang(l);
      const cls = (s) => (logHTML1715([s]).match(/class="(lg-[a-z]+)"/) || [])[1];
      assert.equal(cls(tT("Le légendaire de Poupouce est resté au sol : sac plein.")), "lg-bad", l + " : sac plein");
      assert.equal(cls(tT("Événement découvert : {0} pour toujours ({1} / {2}).", { 0: "+1 %", 1: 3, 2: 18 })), "lg-rare", l + " : événement");
      assert.equal(cls(tT("Débloqué : {0} !", { 0: "X" })), "lg-mile", l + " : déblocage");
    }
  } finally { setLang(keep); }
});
test("journal (it. 1842) : chaque modèle de ligne de game.js a la même catégorie dans les 10 langues", () => {
  // une traduction qui contient le morceau fixe d'un autre modèle change la couleur et le repère de la ligne (it. 1840)
  // (it. 1844) aussi les lignes écrites par app.js (game.log : succès)
  const src = fs.readFileSync(new URL("../src/renderer/game/game.js", import.meta.url), "utf8") + fs.readFileSync(new URL("../src/renderer/app.js", import.meta.url), "utf8");
  const keys = [...new Set([...src.matchAll(/(?:this|game)\.log\([^;]*/g)].flatMap((m) => [...m[0].matchAll(/tx\("([^"]+)"/g)].map((x) => x[1])))];
  assert.ok(keys.includes("🏆 Succès : {0}"), "ligne des succès trouvée");
  assert.ok(keys.length >= 60, "modèles trouvés : " + keys.length);
  const fill = (s) => s.replace(/\{(\d)\}/g, (m, d) => ["Xa", "7", "9", "Yb"][+d] || "Z");
  const keep = getLang(), seen = {};
  try {
    for (const l of ["fr", "en", "es", "pt", "de", "pl", "ru", "zh", "ja", "ko"]) {
      setLang(l);
      for (const k of keys) {
        const c = (logHTML1715([fill(tT(k))]).match(/class="(lg-[a-z]+)"/) || [])[1] || "-";
        if (!(k in seen)) seen[k] = c; else assert.equal(c, seen[k], `${l} : « ${k.slice(0, 50)} » ${c} au lieu de ${seen[k]}`);
      }
    }
  } finally { setLang(keep); }
});
test("journal (it. 1837) : étapes (relique, ascension, déblocage) en lg-mile, gardées par le filtre", () => {
  const L = [tT("Relique obtenue : {0} ! {1}", { 0: "Cœur", 1: "+5 %" }), tT("Débloqué : {0} !", { 0: "Atelier" }), tT("Ascension n° {0} : {1} et {2}. Une nouvelle aventure commence{3} !", { 0: 2, 1: "a", 2: "b", 3: "" }), "Une ligne ordinaire."];
  const imp = logHTML1715(L, 60, true);
  assert.equal((imp.match(/class="lg-mile"/g) || []).length, 3, "trois étapes");
  assert.equal((imp.match(/<li/g) || []).length, 3, "la ligne ordinaire écartée");
});
test("journal (it. 1836) : bilans et découvertes d'événements comptent parmi les lignes importantes", () => {
  const L = [tT("{0} · bilan : {1}", { 0: "Pluie d’or", 1: "+1 200 or" }), tT("Événement découvert : {0} pour toujours ({1} / {2}).", { 0: "+1 % d’or", 1: 3, 2: 18 }), "Une ligne ordinaire."];
  const imp = logHTML1715(L, 60, true);
  assert.equal((imp.match(/<li/g) || []).length, 2, "les deux lignes d'événement");
});

test("Statistiques : ouvert dès la zone 3 pour le Journal, complet à la zone 40 (it. 1729)", () => {
  const S = freshState(); S.tabsOpen = {}; S.best = 2; S.prestige.bestRun = 0;
  openTabs(S); assert.ok(!tabOpen(S, "stats"), "zone 2 : fermé");
  S.best = 3; openTabs(S); assert.ok(tabOpen(S, "stats"), "zone 3 : ouvert"); assert.ok(!statsFull(S), "Journal seul");
  S.best = 40; assert.ok(statsFull(S), "zone 40 : complet");
});

test("Poupouce : un chat à part, extrêmement rare, beaucoup d'or et un objet légendaire (it. 1730, demande de Victor)", () => {
  assert.ok(MONSTERS_1730.poupouce, "monstre à part"); assert.ok(POUPOUCE_1730.chance <= 0.001 && POUPOUCE_1730.gold >= 100, "rare et riche");
  const ch = POUPOUCE_1730.chance; POUPOUCE_1730.chance = 1;
  try {
    const g = new Game(freshState()); g.S.zone = 5; g.S.best = 5;
    const line = g.lineup();
    assert.ok(line.filter((m) => !m.goblin).every((m) => m.type === "poupouce" && m.poupouce && !m.elite), "file de Poupouce");
    g.applyOffline(1800);
    assert.ok(g.S.bag.some((it) => it && it.r === 4), "objet légendaire rapporté");
  } finally { POUPOUCE_1730.chance = ch; }
});

test("Poupouce : ceux vaincus avant l'it. 1730 comptent au Bestiaire (it. 1732)", () => {
  const o = JSON.parse(JSON.stringify(freshState())); o.stats.poupouce = 3; delete o.bestiary.poupouce;
  assert.equal(migrate(o).bestiary.poupouce, 3);
  const n = JSON.parse(JSON.stringify(freshState())); assert.ok(!migrate(n).bestiary.poupouce, "aucun : rien");
});

test("Tico (Statistiques) : avant la zone 40, aucune réplique sur les records, succès ou carnet (it. 1739)", () => {
  const npc = NPCS_1739.stats;
  for (let k = 0; k < 12; k++) assert.ok(!/records|succès|carnet/i.test(npcLine1739(npc, k * 30000, 0, true)), "début " + k);
  assert.ok(Array.from({ length: npc.lines.length }, (_, k) => npcLine1739(npc, k * 30000)).some((l) => /carnet/.test(l)), "toutes ensuite");
});

test("Statistiques complètes à la zone 40 : annoncées une fois, pas pour une partie déjà au-delà (it. 1740)", () => {
  const g = new Game(freshState()); let n = 0; g.on("statsFull", () => n++);
  g.S.tabsOpen = { stats: true }; g.S.best = 39; g.R.tabT = 1; g.step(0.01); assert.equal(n, 0, "zone 39 : rien");
  g.S.best = 40;
  for (let i = 0; i < 3; i++) { g.R.tabT = 1; g.step(0.01); }
  assert.equal(n, 1, "une annonce"); assert.equal(g.S.tabsOpen.stats, "new", "pastille");
  const o = JSON.parse(JSON.stringify(freshState())); delete o.statsFullSeen; o.best = 80;
  assert.equal(migrate(o).statsFullSeen, true, "ancienne partie : déjà vu");
});

test("Poupouce vaincu sac plein : le Journal dit que le légendaire est resté au sol (it. 1779)", () => {
  const g = new Game(freshState()); g.S.zone = 5; g.S.best = 5; g.S.autoSell = {};
  g.R.mon = g.makeMonster(false); Object.assign(g.R.mon, { type: "poupouce", poupouce: true, elite: false, champion: false, skill: null });
  g.S.bagSize = g.S.bag.length; g.S.unlocks.armsValet = false;
  g.killMonster();
  assert.ok(g.S.log.some((l) => l === tT("Le légendaire de Poupouce est resté au sol : sac plein.")), "ligne au sol");
  const g2 = new Game(freshState()); g2.S.zone = 5; g2.S.best = 5; g2.S.autoSell = {};
  g2.R.mon = g2.makeMonster(false); Object.assign(g2.R.mon, { type: "poupouce", poupouce: true, elite: false, champion: false, skill: null });
  g2.killMonster();
  assert.ok(!g2.S.log.some((l) => l === tT("Le légendaire de Poupouce est resté au sol : sac plein.")), "sac libre : rien");
  assert.ok(g2.S.bag.some((it) => it && it.r === 4), "légendaire rangé");
});

test("absence : légendaires de Poupouce comptés seulement s'ils sont rangés (it. 1780)", () => {
  const ch = POUPOUCE_1730.chance; POUPOUCE_1730.chance = 1;
  try {
    const g = new Game(freshState()); g.S.zone = 5; g.S.best = 5; g.S.autoSell = {};
    g.S.bagSize = g.S.bag.length; g.S.unlocks.armsValet = false;
    const sum = g.applyOffline(600);
    assert.ok(sum.poupouce > 0, "des Poupouce"); assert.equal(sum.poupouceLeg, 0, "sac plein : aucun rangé");
  } finally { POUPOUCE_1730.chance = ch; }
});

test("journal : heure de chaque ligne, alignée sur les lignes (it. 1800)", () => {
  const g = new Game(freshState()); g.S.log = []; g.S.logT = [];
  g.log("A"); g.log("B"); g.logRepeat("C"); g.logRepeat("C"); g.logReplace("k", "D1"); g.logReplace("k", "D2");
  assert.equal(g.S.logT.length, g.S.log.length, "même longueur");
  assert.ok(g.S.logT.every((t) => Number.isFinite(t)), "toutes horodatées");
  for (let i = 0; i < 60; i++) g.log("x" + i);
  assert.equal(g.S.log.length, g.S.logT.length, "coupé ensemble");
  const o = JSON.parse(JSON.stringify(freshState())); o.log = ["a", "b"]; o.logT = [5, "z", 7, 8];
  const m = migrate(o); assert.deepEqual(m.logT, [5, null], "illisible -> null, jamais plus long");
  assert.ok(/<time class="lt">/.test(logHTML1715(["a"], 60, false, [Date.now()])), "affichée");
});

test("partie neuve : volumes par défaut (demandes de Victor, it. 1679 et 2200)", () => {
  const P = freshState().settings;
  assert.equal(P.volume, 0.5, "volume général 50 %"); assert.equal(P.fxVol, 0.1, "effets 10 %");
  assert.equal(P.musicVol, 0.2, "musique 20 %"); assert.equal(P.ambVol, 1, "ambiance 100 %");
});

test("depuis ta dernière visite : gains affichés après 5 min, pas avant", () => {
  const g = new Game(freshState()), t0 = 1e12;
  const snap = g.visitSnapshot(t0);
  g.S.stats.kills += 120; g.S.stats.goldTotal = (g.S.stats.goldTotal || 0) + 5000; g.S.lvl += 3;
  assert.equal(g.visitSummary(snap, t0 + 4 * 60000), null, "moins de 5 min : rien");
  const v = g.visitSummary(snap, t0 + 42 * 60000);
  assert.ok(v && v.min === 42 && v.kills === 120 && v.gold === 5000);
  assert.equal(v.lvl1 - v.lvl0, 3, "niveaux gagnés");
  g.S.prestige.count++; // ascension entre-temps : la comparaison des niveaux n'a plus de sens
  assert.equal(g.visitSummary(snap, t0 + 42 * 60000).lvl0, 0);
  assert.equal(g.visitSummary(snap, t0 + 42 * 60000).asc, 1, "ascension comptée");
  assert.equal(g.visitSummary(null), null);
  // (it. 896) coffres trouvés et événements vécus ; une ancienne photo sans ces compteurs ne compte rien
  g.S.stats.chests = (g.S.stats.chests || 0) + 2; g.S.stats.events = (g.S.stats.events || 0) + 3;
  const v2 = g.visitSummary(snap, t0 + 42 * 60000);
  assert.ok(v2.chests === 2 && v2.events === 3, JSON.stringify(v2));
  const old = { ...snap }; delete old.chests; delete old.events;
  const v3 = g.visitSummary(old, t0 + 42 * 60000);
  assert.ok(v3.chests === 0 && v3.events === 0);
  // (it. 1643) Poupouce vaincu entre-temps ; une ancienne photo (sans ce compteur) n'en compte aucun
  g.S.stats.poupouce = (g.S.stats.poupouce || 0) + 1;
  assert.equal(g.visitSummary(snap, t0 + 42 * 60000).poupouce, 1);
  const old2 = { ...snap }; delete old2.poupouce;
  assert.equal(g.visitSummary(old2, t0 + 42 * 60000).poupouce, 0);
});

test("record de zone : annoncé seulement au-delà du record de toutes les courses", () => {
  const g = new Game(freshState());
  g.S.autoAdvance = true;
  g.S.prestige.bestRun = 10; // course précédente : zone 10
  const seen = [];
  g.on("zoneUp", (e) => seen.push(e));
  const killBoss = () => {
    for (let i = 0; i < 4000 && g.R.mode !== "fight"; i++) g.step(0.05);
    g.S.kills = g.lineup().length; // le boss est le prochain monstre
    for (let i = 0; i < 20000 && !seen.length; i++) { if (g.R.mon) { g.R.mon.hp = 0; g.R.mon.boss = true; } g.step(0.05); }
  };
  g.S.zone = g.S.best = 5;
  killBoss();
  assert.equal(seen.length, 1);
  assert.equal(seen[0].record, false, "zone 6 après une course à 10 : pas un record");
  seen.length = 0;
  g.S.zone = g.S.best = 10;
  killBoss();
  assert.equal(seen[0].record, true, "zone 11 : vrai record");
});

test("élite givrée : ses coups peuvent geler le héros (attaques ralenties)", () => {
  const g = new Game(freshState());
  for (let i = 0; i < 4000 && g.R.mode !== "fight"; i++) g.step(0.05);
  const m = g.R.mon; m.hp = m.max = 1e12; m.affix = "frosty"; m.atk = 1; m.elite = true;
  let frozen = 0;
  g.on("bossSkill", ({ id }) => { if (id === "frost") frozen++; });
  for (let i = 0; i < 1200 && frozen === 0; i++) { g.R.hp = 1e9; g.step(0.05); }
  assert.ok(frozen > 0 && g.R.frozen > 0, "héros gelé");
});

test("boss : fureur croissante, plafonnée à 6 accélérations", () => {
  const g = new Game(freshState());
  for (let i = 0; i < 4000 && g.R.mode !== "fight"; i++) g.step(0.05);
  const m = g.R.mon; m.hp = m.max = 1e12; m.atk = 0; m.boss = true; m.mech = ["fury"];
  const i0 = m.interval;
  for (let i = 0; i < 12 / 0.05; i++) g.step(0.05); // 12 s : 2 accélérations
  assert.equal(m.fury, 2);
  assert.ok(Math.abs(m.interval - i0 * 0.81) < 1e-9, "10 % plus vite à chaque palier");
  for (let i = 0; i < 60 / 0.05; i++) g.step(0.05); // 1 min de plus : plafonné
  assert.equal(m.fury, 6, "jamais plus de 6 accélérations");
});

test("pluriels : txn choisit la bonne forme dans chaque langue", () => {
  const sp = (x) => x.replace(/\u00a0/g, " "); // (it. 952) t() rend insécable l'espace après un nombre
  const before = getLang(), K = "{n} objet gardé.|{n} objets gardés.";
  try {
    setLang("fr");
    assert.equal(sp(txn(0, K)), "0 objet gardé.");
    assert.equal(sp(txn(1, K)), "1 objet gardé.");
    assert.equal(sp(txn(2, K)), "2 objets gardés.");
    setLang("en");
    assert.equal(sp(txn(1, K)), "1 item kept.");
    assert.equal(sp(txn(0, K)), "0 items kept.");
    setLang("ru");
    assert.equal(sp(txn(1, K)), "сохранён 1 предмет.");
    assert.equal(sp(txn(3, K)), "сохранено 3 предмета.");
    assert.equal(sp(txn(5, K)), "сохранено 5 предметов.");
    assert.equal(sp(txn(21, K)), "сохранён 21 предмет.");
    setLang("pl");
    assert.equal(sp(txn(22, K)), "zachowano 22 przedmioty.");
    assert.equal(sp(txn(12, K)), "zachowano 12 przedmiotów.");
    setLang("ja");
    assert.equal(sp(txn(4, K)), "4 個のアイテムを保持しました。");
  } finally { setLang(before); }
});

test("Maître de forge : forge l'équipement porté avec l'or en trop, jamais sans le déblocage", () => {
  const g = new Game(freshLocked());
  const it = Object.values(g.S.equip).find(Boolean) || (() => { const x = g.newItem(1); g.S.equip[x.slot] = x; return x; })();
  it.plus = 0;
  g.S.gold = 1e12;
  assert.equal(g.autoForge(), null, "sans le déblocage : rien");
  assert.equal(it.plus, 0);
  g.S.unlocks.masterForge = true;
  const forged = g.autoForge();
  assert.ok(forged && forged.plus === 1, "forge un objet porté");
  g.S.settings.autoForge = false;
  assert.equal(g.autoForge(), null, "option coupée : rien");
  g.S.settings.autoForge = true;
  // Garde 3 fois le prix de côté : avec juste de quoi payer, il ne forge pas.
  for (const x of Object.values(g.S.equip)) if (x) x.plus = 0;
  g.S.gold = 1;
  assert.equal(g.autoForge(), null, "or insuffisant : rien");
  const before = g.S.gold;
  assert.equal(g.S.gold, before);
});

test("retour d'absence : le meilleur objet gardé est désigné (amélioration en priorité)", () => {
  const g = new Game(freshState());
  g.S.autoSell = { common: false, uncommon: false, rare: false };
  g.S.bag = [];
  const sum = g.applyOffline(4 * 3600);
  assert.ok(sum && sum.kept > 0, "des objets gardés");
  const it = g.findBagItem(sum.bestItemId);
  assert.ok(it, "l'objet désigné est dans le sac");
  const ups = g.S.bag.filter((x) => g.isUpgrade(x));
  if (ups.length) assert.ok(g.isUpgrade(it), "une amélioration passe avant un objet plus rare inutile");
});

test("retour d'absence, sac plein : le nom du meilleur objet perdu est gardé pour le résumé (it. 2523)", () => {
  const g = new Game(freshState());
  g.S.autoSell = { common: false, uncommon: false, rare: false };
  g.S.unlocks.armsValet = false;
  g.S.bag = []; while (!g.bagFull()) g.S.bag.push(g.newItem(0, 1));
  const sum = g.applyOffline(4 * 3600);
  assert.ok(sum.onGround > 0, "des objets restés au sol");
  assert.ok(typeof sum.bestLostName === "string" && sum.bestLostName.length > 0, JSON.stringify(sum.bestLostName));
  assert.ok(sum.bestLostR >= 0 && sum.bestLostR <= sum.best, "rareté du meilleur perdu (it. 2524)");
  assert.equal(g.S.stats.grounded, sum.onGround, "(it. 2567) le total des objets laissés au sol suit : " + g.S.stats.grounded + " / " + sum.onGround);
  assert.ok(g.S.log.slice(0, 4).some((l) => JSON.stringify(l).includes(String(sum.onGround)) && /sol|ground/.test(JSON.stringify(l))), "(it. 2542) la perte au journal : " + JSON.stringify(g.S.log.slice(0, 4)));
});

test("hors ligne : plafond de 8 h allongé par la Lune, signalé quand il est atteint", () => {
  const g = new Game(freshLocked());
  assert.equal(g.offlineCapS(), 8 * 3600);
  (g.S.prestige.ranks ||= {}).c_moon = 2;
  assert.equal(g.offlineCapS(), 10 * 3600);
  const s1 = g.applyOffline(3600);
  assert.ok(s1 && !s1.capped && s1.capH === 10);
  const s2 = g.applyOffline(30 * 3600);
  assert.ok(s2 && s2.capped && s2.seconds === 10 * 3600, "absence de 30 h ramenée à 10 h");
});

test("retour d'absence : « à faire maintenant » ne liste que ce qui est disponible", () => {
  const g = new Game(freshLocked());
  assert.deepEqual(g.todoNow().map((t) => t.id), [], "partie neuve : rien à faire");
  g.S.pets.eggs = 2;
  assert.ok(!g.todoNow().some((t) => t.id === "eggs"), "œufs sans Ménagerie : rien à proposer");
  g.S.unlocks.menagerie = true;
  g.S.best = 40; // onglets ouverts (Familiers dès la zone 25)
  const eggs = g.todoNow().find((t) => t.id === "eggs");
  assert.ok(eggs && eggs.n === 2 && eggs.tab === "pets");
  g.S.gold = 1e9; // le premier déblocage (zone 1) devient abordable
  const u = g.todoNow().find((t) => t.id === "unlock");
  assert.ok(u && u.tab === "shop" && u.name, "déblocage abordable proposé");
  g.S.pets.exp = { cat: { end: Date.now() - 1000 }, dog: { end: Date.now() + 1e6 } };
  assert.equal(g.todoNow().find((t) => t.id === "expeditions").n, 1, "seules les expéditions finies comptent");
  g.shopStock();
  g.isUpgrade = (it) => it === g.S.shop.items[0];
  assert.ok(g.todoNow().some((t) => t.id === "merchant" && t.tab === "shop"), "amélioration abordable chez le marchand");
  g.S.gold = 0;
  assert.ok(!g.todoNow().some((t) => t.id === "merchant"), "pas abordable : rien");
});

test("journal : repart à zéro quand la langue change, jamais pour une ancienne sauvegarde", () => {
  const g = new Game(freshLocked());
  g.log("a"); g.log("b");
  g.syncLogLang("fr");                       // ancienne sauvegarde (langue inconnue) : rien n'est effacé
  assert.deepEqual(g.S.log, ["b", "a"]);
  assert.equal(g.S.logLang, "fr");
  g.syncLogLang("fr");                       // même langue : inchangé
  assert.equal(g.S.log.length, 2);
  g.syncLogLang("en");                       // nouvelle langue : une seule ligne d'explication
  assert.equal(g.S.log.length, 1);
  assert.equal(g.S.logLang, "en");
  const m = migrate(JSON.parse(JSON.stringify(g.S)));
  assert.equal(m.logLang, "en", "langue du journal conservée dans la sauvegarde");
});

test("Sort perçant (demandes L et R) : la file est frappée tout de suite, plus de cibles avec le rang, arrivée blessée", () => {
  const g = new Game(freshState()); g.setClass("paladin"); g.S.kills = 0;
  const line = g.lineup(); line.forEach((x) => { x.pierced = 0; });
  const seen = []; g.on("pierced", (e) => seen.push(e));
  g.S.spells = { "paladin.0": 1 };
  g.R.mon = g.makeMonster(false); g.R.mon.hp = g.R.mon.max = 1e15; g.R.mode = "fight"; g.R.spellT = { "paladin.0": 0 };
  g.castSpells(g.R.mon, g.stats(), 0.1);
  assert.equal(seen.length, 1, "rang 1 : un monstre traversé");
  assert.ok(seen[0].slot === 1 && seen[0].id === "paladin.0" && seen[0].dmg > 0, "tout de suite, sur le suivant de la file");
  assert.ok(line[1].pierced > 0 && !(line[2].pierced > 0), "dégâts gardés sur sa place");
  // rang 20 : trois monstres, dégâts décroissants
  seen.length = 0; g.S.spells["paladin.0"] = 20; g.R.spellT = { "paladin.0": 0 }; g.castSpells(g.R.mon, g.stats(), 0.1);
  assert.equal(pierceTargets(20), 3); assert.deepEqual(seen.map((e) => e.slot), [1, 2, 3], "rang 20 : trois monstres");
  assert.ok(seen[1].dmg < seen[0].dmg && seen[2].dmg < seen[1].dmg, "de moins en moins");
  // arrivée : le monstre 1 apparaît blessé mais vivant, sa réserve est vidée
  g.S.kills = 1; g.R.mode = "walk"; g.R.mon = null; g.R.spawnT = 0.01; g.advance(0.05);
  assert.ok(g.R.mon && g.R.mon.hp >= 1 && g.R.mon.hp < g.R.mon.max, "arrive blessé, vivant");
  assert.equal(line[1].pierced, 0, "réserve vidée");
  assert.ok(g.slotHealth(2) < 1, "barre de la file entamée");
  // Le boss au bout de la file (it. 556) : touché, mais au plus un quart de sa vie
  const L = g.lineup().length; g.S.kills = L - 1; g.R.mon = g.makeMonster(false); g.R.mon.hp = g.R.mon.max = 1e30; g.R.mode = "fight";
  g.S.spells["paladin.0"] = 50; g.R.bossPierced = 0; seen.length = 0; g.R.spellT = { "paladin.0": 0 }; g.castSpells(g.R.mon, g.stats(), 0.1);
  assert.ok(seen.some((e) => e.slot === L) && g.R.bossPierced > 0, "le boss est touché");
  g.R.bossPierced = 1e40; g.S.kills = L; g.R.mode = "walk"; g.R.mon = null; g.R.spawnT = 0.01; g.advance(0.05);
  assert.ok(g.R.mon && g.R.mon.boss && g.R.mon.hp >= g.R.mon.max * 0.75 - 1, "au plus un quart de sa vie");
});

test("Duo : le compagnon lance les sorts appris pour sa classe, à moitié de leur puissance", () => {
  const g = new Game(freshState()); g.setClass("warrior"); g.S.partner = "ranger"; g.invalidateStats();
  const hs = g.stats(); assert.ok(hs.duo > 0, "duo actif");
  g.S.spells = { "ranger.0": 1 };
  const seen = []; g.on("spell", (e) => seen.push(e));
  g.R.mon = g.makeMonster(false); g.R.mon.hp = g.R.mon.max = 1e15; g.R.mode = "fight"; g.R.spellT = { "p:ranger.0": 0 };
  g.castSpells(g.R.mon, hs, 0.1);
  const e = seen.find((x) => x.id === "ranger.0");
  assert.ok(e && e.partner === true, "sort du compagnon lancé, marqué partner");
  const full = hs.atk * SPELL_INDEX_T["ranger.0"].mult * SPELL_INDEX_T["ranger.0"].hits;
  assert.ok(Math.abs(e.dmg - full * 0.5) / full < 0.01, "moitié de la puissance");
  g.S.partner = null; g.invalidateStats(); seen.length = 0; g.R.spellT = { "p:ranger.0": 0 }; g.castSpells(g.R.mon, g.stats(), 0.1);
  assert.ok(!seen.some((x) => x.id === "ranger.0"), "sans compagnon : rien");
});

test("Quête « Lancer N sorts » : seulement avec un sort appris ; chaque sort lancé compte", () => {
  const g = new Game(freshState()); g.setClass("warrior"); g.S.best = 30;
  const kinds = () => new Set(Array.from({ length: 400 }, (_, i) => makeQuest(g.S, i).kind));
  assert.ok(!kinds().has("spell"), "aucun sort appris : pas de quête de sorts");
  g.S.spells = { "warrior.0": 1 }; assert.ok(kinds().has("spell"), "un sort appris : la quête peut sortir");
  const q = makeQuest(g.S, 999); q.kind = "spell"; q.goal = 2; q.progress = 0; g.S.quests.slots = [q];
  g.R.mon = g.makeMonster(false); g.R.mon.hp = g.R.mon.max = 1e15; g.R.mode = "fight"; g.R.spellT = { "warrior.0": 0 };
  g.castSpells(g.R.mon, g.stats(), 0.1);
  assert.equal(g.S.quests.slots[0].progress, 1, "un sort lancé : +1");
});

test("Événement Marée arcanique : seulement avec un sort appris ; recharges deux fois plus rapides", () => {
  const g = new Game(freshState()); g.setClass("warrior");
  assert.ok(!EVENTS_T.arcane.req(g.S), "sans sort : pas d'événement");
  g.S.spells = { "warrior.0": 1 }; assert.ok(EVENTS_T.arcane.req(g.S), "un sort appris : possible");
  g.R.mon = g.makeMonster(false); g.R.mon.hp = g.R.mon.max = 1e15; g.R.mode = "fight";
  g.R.spellT = { "warrior.0": 5 }; g.castSpells(g.R.mon, g.stats(), 1); const normal = g.R.spellT["warrior.0"];
  g.R.events.arcane = 10; g.R.spellT = { "warrior.0": 5 }; g.castSpells(g.R.mon, g.stats(), 1);
  assert.equal(normal, 4, "1 s : -1"); assert.equal(g.R.spellT["warrior.0"], 3, "Marée arcanique : -2");
});

test("Sorts uniques (demande Q) : 60 combinaisons différentes ; étourdi, poison, vol de vie, accélération, achèvement", () => {
  const keys = new Set(M_spells_js.SPELLS.map((x) => x.tpl + JSON.stringify(Object.fromEntries(x.fx.map((f) => [f, x[f]])))));
  assert.equal(keys.size, M_spells_js.SPELLS.length, "aucun sort n'en copie un autre");
  assert.ok(M_spells_js.SPELLS.every((x) => x.fx.length >= 1), "chaque sort a au moins un effet propre");
  // Garde-fou (it. 554) : un effet mal écrit serait ignoré sans bruit ; chaque clé doit être connue (game.spellEffects,
  // castSpells, cartes) et sa valeur positive.
  const KNOWN = new Set(["pierce", "hits", "stun", "slow", "weaken", "burn", "venom", "leech", "execute", "crit", "echo", "haste", "cdr", "regen"]);
  for (const x of M_spells_js.SPELLS) for (const f of x.fx) assert.ok(KNOWN.has(f) && +x[f] > 0, x.id + " : effet inconnu ou nul « " + f + " »");
  const g = new Game(freshState()); g.setClass("warrior"); const hs = g.stats();
  const fight = () => { g.R.mon = g.makeMonster(false); g.R.mon.hp = g.R.mon.max = 1e15; g.R.mode = "fight"; g.R.hp = hs.hp * 0.5; return g.R.mon; };
  // Fracas du titan : étourdit 2 s (le monstre n'attaque plus)
  let m = fight(); g.S.spells = { "warrior.2": 1 }; g.R.spellT = { "warrior.2": 0 }; g.castSpells(m, hs, 0.01);
  assert.ok(m.stunT >= 1.9, "étourdi"); const t0 = m.t; g.step(0.5); assert.ok(m.t === t0, "étourdi : son minuteur d'attaque ne bouge pas");
  // Cri de ralliement : attaque +50 % (accélération)
  g.S.spells = { "warrior.1": 1 }; g.R.spellT = { "warrior.1": 0 }; g.castSpells(fight(), hs, 0.01); assert.ok(g.R.hasteT > 4, "accélération");
  // poison cumulable (Lames jumelles de l'assassin) et vol de vie (Colère divine du paladin) : sorts d'autres héros
  const a = new Game(freshState()); a.setClass("assassin"); const ha = a.stats(); a.R.mon = a.makeMonster(false); a.R.mon.hp = a.R.mon.max = 1e15; a.R.mode = "fight";
  a.S.spells = { "assassin.0": 1 }; a.R.spellT = { "assassin.0": 0 }; a.castSpells(a.R.mon, ha, 0.01); const v1 = a.R.mon.venomDps;
  a.R.spellT = { "assassin.0": 0 }; a.castSpells(a.R.mon, ha, 0.01); assert.ok(v1 > 0 && a.R.mon.venomDps > v1 * 1.9, "poison cumulable");
  const p = new Game(freshState()); p.setClass("paladin"); const hp = p.stats(); p.R.mon = p.makeMonster(false); p.R.mon.hp = p.R.mon.max = 1e15; p.R.mode = "fight"; p.R.hp = 1;
  p.S.spells = { "paladin.2": 1 }; p.R.spellT = { "paladin.2": 0 }; p.castSpells(p.R.mon, hp, 0.01); assert.ok(p.R.hp > 1, "vol de vie");
  // achèvement (Exécution de l'assassin) : dégâts ×2 sous 40 % de vie
  const e = new Game(freshState()); e.setClass("assassin"); const he = e.stats(); e.S.spells = { "assassin.2": 1 };
  const hit = (frac) => { e.R.mon = e.makeMonster(false); e.R.mon.max = 1e15; e.R.mon.hp = 1e15 * frac; e.R.mode = "fight"; e.R.spellT = { "assassin.2": 0 }; const h0 = e.R.mon.hp; e.castSpells(e.R.mon, he, 0.01); return h0 - e.R.mon.hp; };
  const full = hit(1), low = hit(0.3); assert.ok(Math.abs(low / full - 2) < 0.01, "×2 sous 40 % de vie");
});

test("depuis ta dernière visite : rangs de sorts gagnés (le Grimoire a travaillé)", () => {
  const g = new Game(freshState()), t0 = 1e12; g.S.spells = { "warrior.0": 2 };
  const snap = g.visitSnapshot(t0); g.S.spells["warrior.0"] = 5; g.S.stats.kills += 10;
  assert.equal(g.visitSummary(snap, t0 + 10 * 60000).spells, 3);
});

test("Sorts du compagnon (it. 558) : appris depuis le héros actuel ; pas ceux d'un autre héros", () => {
  const g = new Game(freshState()); g.setClass("warrior"); g.S.partner = "ranger"; g.S.best = g.S.zone = 30; g.S.gold = 1e12;
  assert.ok(g.learnSpell("ranger.0") && g.S.spells["ranger.0"] === 1, "sort du compagnon appris");
  assert.ok(!g.learnSpell("mage.0"), "ni héros joué ni compagnon : refusé");
  // « À faire » : sort du compagnon à apprendre, quand ceux du héros sont déjà appris
  g.S.spells = { "warrior.0": 1, "warrior.1": 1, "warrior.2": 1 };
  const td = g.todoNow().find((x) => x.id === "partnerSpell"); assert.ok(td && td.tab === "class" && td.sec === "style", "À faire : sort du compagnon");
});

test("Hors ligne (it. 568) : les sorts de dégâts appris comptent dans l'estimation", () => {
  const mk = (spells) => { const g = new Game(freshState()); g.setClass("warrior"); g.S.best = 30; g.S.zone = 3; g.S.spells = spells; return g; };
  const a = mk({}), b = mk({ "warrior.2": 30 });
  assert.equal(a.spellDps(a.stats()), 0); assert.ok(b.spellDps(b.stats()) > 0, "Fracas du titan : des dégâts par seconde");
  const ka = a.applyOffline(3600), kb = b.applyOffline(3600);
  assert.ok(ka && kb && kb.kills > ka.kills, "plus de victoires hors ligne avec un sort puissant");
});

test("Boss majeurs et reliques (demande S) : zones 50, 100, 150 ; relique gagnée, effets, gardée à l'ascension", () => {
  const g = new Game(freshState()); g.setClass("warrior"); g.S.best = g.S.zone = 50; g.S.kills = g.lineup().length;
  const m = g.makeMonster(true);
  assert.equal(m.relic, "drone", "le boss de la zone 50 porte le Drone stellaire");
  const plain = (() => { const h = new Game(freshState()); h.S.zone = 49; return h.makeMonster(true); })();
  assert.ok(!plain.relic, "zone 49 : boss ordinaire");
  g.R.mon = m; m.hp = 0; g.R.mode = "fight"; g.killMonster();
  const hp0 = g.stats().hp, atk0 = g.stats().atk; // (après la victoire : elle fait gagner des niveaux)
  assert.ok(hasRelic_T(g.S, "drone"), "relique gagnée");
  assert.ok(M_achievements_js.reachedAchievements(g.S).includes("RELIC_FIRST"), "succès « Première relique »");
  // Drone : un missile toutes les 1,5 s, 4 % des PV max d'un monstre ordinaire
  // (it. 3361) monstre ordinaire : une élite Régénérante (tirage) faisait échouer la carapace
  g.R.mon = g.makeMonster(false); g.R.mon.elite = false; g.R.mon.affix = null; g.R.mon.hp = g.R.mon.max = 1e6; g.R.mode = "fight"; g.R.droneT = 0.01; g.R.hp = 1e12;
  let shots = 0; g.on("droneShot", () => shots++); g.step(0.05);
  assert.ok(shots === 1 && g.R.mon.hp < 1e6 * 0.99, "missile du drone (1,5 % des PV max)");
  // (it. 638) la carapace d'un boss retient le missile
  const hpS = g.R.mon.hp; g.R.mon.shell = 1e12; g.R.droneT = 0.01; g.step(0.05);
  assert.ok(g.R.mon.hp === hpS && g.R.mon.shell < 1e12, "carapace : le missile l’entame, pas les PV");
  g.R.mon.shell = 0;
  // Lame du crépuscule ×4 attaque ; Couronne ×3 attaque et PV
  g.S.relics.blade = 1; g.invalidateStats(); assert.ok(Math.abs(g.stats().atk / atk0 - 2.5) < 1e-6, "attaque ×2,5");
  g.S.relics.crown = 1; g.invalidateStats(); assert.ok(Math.abs(g.stats().hp / hp0 - 2) < 1e-6, "PV ×2");
  // (it. 608) nouvelle victoire contre le gardien : la relique monte de niveau (+10 % de sa part), 5 au plus
  const atkB = g.stats().atk; g.R.mon = g.makeMonster(true); g.S.zone = 150; g.R.mon = g.makeMonster(true); g.R.mon.hp = 0; g.R.mode = "fight"; g.killMonster();
  assert.equal(g.S.relicLv.blade, 2, "Lame : niveau 2");
  g.R.mon = g.makeMonster(true); g.R.mon.hp = 0; g.R.mode = "fight"; g.killMonster();
  assert.equal(g.S.relicLv.blade, 2, "même course : pas de second niveau (zone 50 en boucle)");
  // (it. 634) l'écho du Chevalier (zone 350) donne son propre niveau dans la même course
  g.S.zone = 350; g.R.mon = g.makeMonster(true); assert.ok(g.R.mon.echo && g.R.mon.relic === "blade", "zone 350 : écho du Chevalier");
  g.R.mon.hp = 0; g.R.mode = "fight"; g.killMonster(); assert.equal(g.S.relicLv.blade, 3, "écho : un niveau de plus");
  for (let i = 0; i < 6; i++) { g.S.prestige.count++; g.gainRelic("blade"); }
  g.S.relicLv.blade = 4; const snapR2 = g.visitSnapshot(Date.now() - 10 * 60000);
  g.S.relicLv.blade = 5; g.S.stats.kills++; assert.equal(g.visitSummary(snapR2).relics, 1, "résumé de visite : +1 niveau de relique");
  assert.equal(g.S.relicLv.blade, 5, "niveau 5 au plus");
  assert.ok(M_achievements_js.reachedAchievements(g.S).includes("RELIC_MAX"), "succès « Relique parfaite »");
  // gardées à l'ascension ; une relique inconnue d'une autre version est retirée
  g.S.best = g.S.zone = 160; assert.ok(g.ascend()); assert.ok(hasRelic_T(g.S, "drone") && hasRelic_T(g.S, "crown"), "gardées à l'ascension");
  assert.equal(g.S.relicLv.blade, 5, "niveaux gardés à l'ascension");
  const sv = JSON.parse(JSON.stringify(g.S)); sv.relics.inconnue = 1; assert.ok(!migrate(sv).relics.inconnue, "relique inconnue retirée");
});

test("Hors ligne : le Drone stellaire compte dans la progression estimée (it. 577)", () => {
  const run = (relic) => { const g = new Game(freshState()); g.setClass("warrior"); g.S.zone = g.S.best = 60; if (relic) g.S.relics = { drone: 1 }; g.invalidateStats(); const r = g.applyOffline(3600); return r ? r.kills : 0; };
  const a = run(false), b = run(true);
  assert.ok(b > a, `avec le drone : ${b} victoires, sans : ${a}`);
});

test("Échos des lieutenants (it. 634) : zones 250, 300, 350 seulement, nom « Écho : … », mêmes reliques", () => {
  for (const [z, relic] of [[250, "drone"], [300, "heart"], [350, "blade"]]) {
    assert.ok(/Écho|Echo/.test(M_bosses_js.bossName(z)), `zone ${z} : ${M_bosses_js.bossName(z)}`);
    const g = new Game(freshState()); g.S.zone = z; const m = g.makeMonster(true);
    assert.ok(m.echo && m.relic === relic, `zone ${z} : écho portant ${relic}`);
  }
  assert.ok(M_bosses_js.bossMechanics(300).includes("silence") && !M_bosses_js.bossMechanics(100).includes("silence"), "Silence : échos seulement");
  for (const z of [200, 249, 251, 400]) { const g = new Game(freshState()); g.S.zone = z; assert.ok(!g.makeMonster(true).echo, `zone ${z} : pas d'écho`); }
});

test("Silence (it. 644) : aucun sort tant que le héros est réduit au silence, puis ils reprennent", () => {
  const g = new Game(freshState()); g.setClass("mage");
  const sp = M_spells_js.classSpells("mage").find((x) => x.kind === "dmg"); g.S.spells = { [sp.id]: 1 };
  g.R.mon = g.makeMonster(false); g.R.mon.hp = g.R.mon.max = 1e15; g.R.mode = "fight"; g.R.hp = 1e15; g.R.spellT = { [sp.id]: 0.01 };
  let casts = 0; g.on("spell", () => casts++);
  g.R.silenced = 4; for (let i = 0; i < 20; i++) g.step(0.1); // 2 s de silence
  assert.equal(casts, 0, "pas de sort pendant le silence");
  for (let i = 0; i < 40; i++) g.step(0.1); // le silence finit
  assert.ok(casts > 0, "les sorts reprennent");
});

test("README : liste Steam des succès complète (mêmes API Name que game/achievements.js)", () => {
  const md = fs.readFileSync(new URL("../README.md", import.meta.url), "utf8");
  const block = md.slice(md.indexOf("Stats & Achievements"), md.indexOf("Steam Cloud : activer"));
  const listed = new Set([...block.matchAll(/`([A-Z0-9_]+)`/g)].map((m) => m[1]));
  const missing = ACH_T.map((a) => a.id).filter((id) => !listed.has(id));
  assert.deepEqual(missing, [], "succès absents de la liste Steam du README");
});

test("russe : adjectif de matière accordé au genre de la pièce (it. 665)", () => {
  assert.equal(ruAdjective("алмазный", "f"), "Алмазная");
  assert.equal(ruAdjective("стальной", "n"), "Стальное");
  assert.equal(ruAdjective("кожаный", "p"), "Кожаные");
  assert.equal(ruAdjective("железный", "m"), "Железный");
  assert.equal(ruAdjective("из драконьей кости", "f"), null);
  // (it. 673) adjectifs mous en -ий (épithète « Древний » des boss)
  assert.equal(ruAdjective("древний", "f"), "Древняя");
  assert.equal(ruAdjective("древний", "p"), "Древние");
  // (it. 674) polonais : épithètes des boss
  assert.equal(plAgree("Przebudzony", "f"), "Przebudzona");
  assert.equal(plAgree("Pradawny", "n"), "Pradawne");
  assert.equal(plAgree("Wielki", "p"), "Wielkie");
  assert.equal(plAgree("z żelaza", "f"), null);
});

test("listes affichées : séparateur csep(), pas de « , », « . » ni « : » en dur (it. 668, 869)", () => {
  const root = new URL("../src/renderer/", import.meta.url).pathname, bad = [];
  const walk = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const p = d + "/" + f.name;
    if (f.isDirectory()) { if (f.name !== "lang") walk(p); }
    else if (p.endsWith(".js") && !p.endsWith("/keys.js") && !p.endsWith("/format.js") && !p.endsWith("/i18n/index.js") && /\.join\(", "\)|", " \+|this\.log\(.*\+ "\."\);|fsp\(\)\}: |fsp\(\) \+ ":|<\/b>\.(?: \$\{|<\/)/.test(fs.readFileSync(p, "utf8"))) bad.push(p.slice(root.length));
  } };
  walk(root.replace(/\/$/, ""));
  assert.deepEqual(bad, [], "utiliser .join(csep()), cend() et colon() (i18n/index.js) : « 、 », « 。 » et « ： » en japonais, « ， », « 。 » et « ： » en chinois");
});

test("talents : la raison d'un talent verrouillé est traduite (it. 867)", () => {
  // Elle s'affichait en français dans toutes les langues (« Demande 5 points dans la branche … »).
  const before = getLang();
  try {
    const g = new Game(freshState());
    g.S.lvl = 30; g.invalidateStats();
    const [b0] = TREES.warrior, voie = M_talents_js.VOIES.warrior[0];
    setLang("en");
    assert.match(cannotLearn(g.S, b0.talents[1].id), /^Requires 5\spoints in the .+ branch$/);
    assert.equal(cannotLearn(g.S, voie.id), "Requires 30\u00a0points spent in talents");
    setLang("ru");
    assert.match(cannotLearn(g.S, b0.talents[1].id), /^Нужно 5\sочков в ветке «.+»$/);
    setLang("fr");
    assert.match(cannotLearn(g.S, b0.talents[1].id), /^Demande 5\spoints dans la branche .+$/);
  } finally { setLang(before); }
});

test("ponctuation : pas d'espace en dur devant une clé qui commence par « : » (it. 867)", () => {
  // « Arme : vide » s'affichait « Weapon : empty » en anglais : l'espace venait du code, pas de la traduction.
  // Écrire « {0} : … » dans la clé, ou coller ${fsp()} devant (espace seulement dans les langues qui en mettent une).
  const root = new URL("../src/renderer/", import.meta.url).pathname, bad = [];
  const walk = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const p = d + "/" + f.name;
    if (f.isDirectory()) { if (f.name !== "lang") walk(p); }
    else if (p.endsWith(".js") && /(\} |" \+ |["'`] )\$?\{?tx\(["'`][:;!?]/.test(fs.readFileSync(p, "utf8"))) bad.push(p.slice(root.length));
  } };
  walk(root.replace(/\/$/, ""));
  assert.deepEqual(bad, []);
});

test("épithètes des boss accordées au genre (de, es, pt, ru, pl ; it. 673-675)", () => {
  const before = getLang(), { bossName } = M_bosses_js;
  // zone 35 : Bave-Reine (féminin) en 2e boucle ; zone 36 : Os-le-Roi (masculin) ; zone 81 : Cœur-de-Lave en 3e boucle
  const cases = {
    de: [[35, "die Erwachte"], [36, "der Erwachte"], [81, "das Uralte"]],
    es: [[35, "la Despertada"], [36, "el Despertado"]],
    pt: [[35, "a Desperta"], [36, "o Desperto"]],
    ru: [[35, "Пробуждённая"], [36, "Пробуждённый"], [81, "Древнее"]],
    pl: [[35, "Przebudzona"], [36, "Przebudzony"], [81, "Pradawne"]],
  };
  try {
    for (const [lang, list] of Object.entries(cases)) {
      setLang(lang);
      for (const [z, want] of list) assert.ok(bossName(z).includes(want), `${lang} zone ${z} : « ${bossName(z)} » sans « ${want} »`);
    }
  } finally { setLang(before); }
});

test("chinois, japonais, coréen : épithète des boss devant le nom (it. 869)", () => {
  const before = getLang(), { bossName } = M_bosses_js;
  try {
    setLang("en");
    assert.ok(/ the Awakened$/.test(bossName(35)), bossName(35));
    for (const [lang, woke, old] of [["ja", "覚醒した", "古代の"], ["zh", "觉醒的", "远古的"], ["ko", "각성한 ", "고대의 "]]) {
      setLang(lang);
      assert.ok(bossName(35).startsWith(woke) && !bossName(35).endsWith(woke.trim()), `${lang} : « ${bossName(35)} »`);
      // 3e boucle : épithète devant, repère de boucle à la fin
      assert.ok(bossName(81).startsWith(old) && / \+$/.test(bossName(81)), `${lang} : « ${bossName(81)} »`);
      assert.ok(!/^\s|\s\s/.test(bossName(35)), `${lang} : espaces « ${bossName(35)} »`);
    }
  } finally { setLang(before); }
});

test("coréen : particule choisie selon la fin du mot (it. 682)", () => {
  assert.equal(koJosa("검이(가) 떨어졌다"), "검이 떨어졌다");
  assert.equal(koJosa("도끼이(가) 떨어졌다"), "도끼가 떨어졌다");
  assert.equal(koJosa("반지을(를)"), "반지를");
  assert.equal(koJosa("+5이(가)"), "+5가");
  assert.equal(koJosa("+3이(가)"), "+3이");
  assert.equal(koJosa("Lv이(가)"), "Lv이(가)");
});

test("noms d'objets tous traduits (anglais : sans accent français ; russe : sans lettre latine) (it. 688)", () => {
  const before = getLang();
  try {
    for (const [lang, bad] of [["en", /[éèêàâçôûùœ’]/], ["ru", /[A-Za-zÀ-ÿ]/]]) {
      setLang(lang);
      for (let k = 0; k < 4000; k++) {
        const it = rollItem(k, 1 + (k % 400), k % 5), n = itemName(it);
        assert.ok(!bad.test(n), `${lang} : « ${it.name} » → « ${n} »`);
      }
    }
  } finally { setLang(before); }
});

test("Forgeron des astres : remonte l'objet porté le moins cher, avec l'or en trop seulement (it. 712)", () => {
  const g = new Game(freshState());
  g.S.unlocks.starSmith = true; g.S.settings.autoAnvil = true; g.S.best = 60;
  for (const slot of ["weapon", "helm"]) { const it = g.newItem(2); it.slot = slot; it.il = 10; g.S.equip[slot] = it; }
  g.invalidateStats();
  g.S.gold = 0;
  assert.equal(g.autoAnvil(), null, "sans or : rien");
  // un peu plus de 3 fois le prix du moins cher : il en garde 3 fois de côté
  g.S.gold = 4 * Math.min(...Object.values(g.S.equip).filter((x) => x && x.il < 60).map((x) => M_rules_js.levelUpCost(x, g.S)));
  const gold0 = g.S.gold, it = g.autoAnvil();
  assert.ok(it && it.il === 60, "objet remonté au record");
  assert.ok(g.S.gold < gold0, "or dépensé");
  g.S.gold = 1e30; g.S.settings.autoAnvil = false;
  assert.equal(g.autoAnvil(), null, "option coupée : rien");
  const g2 = new Game(freshLocked()); g2.S.gold = 1e40; g2.S.best = 60;
  assert.equal(g2.autoAnvil(), null, "sans déblocage : rien");
});

test("absence : le Forgeron des astres figure dans le résumé (it. 834)", () => {
  const g = new Game(freshState());
  g.S.unlocks.starSmith = true; g.S.settings.autoAnvil = true; g.S.best = 60;
  for (const slot of ["weapon", "helm"]) { const it = g.newItem(2); it.slot = slot; it.il = 10; g.S.equip[slot] = it; }
  g.invalidateStats();
  g.S.gold = 1e30;
  const sum = g.applyOffline(3 * 3600);
  assert.ok(sum, "résumé d'absence");
  assert.equal(sum.anviled, 2, "deux objets remontés, comptés dans le résumé");
  assert.ok(Object.values(g.S.equip).filter((x) => x && x.il === 60).length === 2, "objets au niveau du record");
});

test("Herboriste perpétuel : rachète les élixirs dont l'effet s'achève, avec l'or en trop (it. 732)", () => {
  const g = new Game(freshState());
  g.S.unlocks.herbalist = true; g.S.settings.autoBuffs = true; g.S.buffs = {};
  g.S.gold = 0;
  assert.equal(g.autoBuffs(), 0, "sans or : rien");
  g.S.gold = 1e30;
  const n = g.autoBuffs();
  assert.ok(n >= 6, "élixirs et parchemins rachetés : " + n);
  assert.ok(g.S.buffs.elixir >= 600, "élixir actif");
  assert.equal(g.autoBuffs(), 0, "effet encore long : rien de plus");
  g.S.buffs = {}; g.S.settings.autoBuffs = false;
  assert.equal(g.autoBuffs(), 0, "option coupée : rien");
  const g2 = new Game(freshLocked()); g2.S.gold = 1e30; g2.S.buffs = {};
  assert.equal(g2.autoBuffs(), 0, "sans déblocage : rien");
});

test("Encens de chasse : double la chance d'élite, jamais racheté par l'Herboriste (it. 1336)", () => {
  const g = new Game(freshState()); g.S.buffs = {}; g.S.zone = Math.max(g.S.zone, 10);
  const hs0 = g.stats(), p0 = g.eliteChancePerKill(hs0);
  g.S.buffs.lure = 600; g.invalidateStats();
  const hs1 = g.stats();
  assert.equal(hs1.elites - (hs0.elites || 0), 100, "+100 d'élites");
  assert.ok(g.eliteChancePerKill(hs1) > p0 * 1.5, p0 + " -> " + g.eliteChancePerKill(hs1));
  g.S.buffs = {}; g.S.unlocks.herbalist = true; g.S.settings.autoBuffs = true; g.S.gold = 1e30;
  g.autoBuffs(); assert.ok(!(g.S.buffs.lure > 0), "en jeu : pas d'encens");
  g.S.buffs = {}; g.offlineBuffs(3600); assert.ok(!(g.S.buffs.lure > 0), "absence : pas d'encens");
  assert.ok(g.S.buffs.elixir > 0, "les autres, si");
});

test("absence : l'Herboriste perpétuel garde les élixirs actifs pendant toute l'absence (it. 839)", () => {
  const g = new Game(freshState());
  g.S.unlocks.herbalist = true; g.S.settings.autoBuffs = true; g.S.buffs = {};
  g.S.gold = 1e9;
  const gold0 = g.S.gold, sum = g.applyOffline(3 * 3600);
  assert.ok(sum, "résumé d'absence");
  assert.ok(sum.herbs >= 6 * 18, "doses couvrant 3 h pour chaque élixir : " + sum.herbs);
  assert.ok(g.S.buffs.elixir >= 60 && g.S.buffs.fortune >= 60, "effets encore actifs au retour");
  assert.ok(g.S.buffs.elixir <= M_shop_js.BUFF_CAP_S, "durée sous le plafond");
  assert.ok(g.S.gold < gold0 + sum.gold, "or dépensé");
  // sans assez d'or (réserve de 4 fois le prix) : rien, et l'effet s'épuise comme avant
  const g2 = new Game(freshState()); g2.S.unlocks.herbalist = true; g2.S.buffs = {}; g2.S.gold = 0;
  const s2 = g2.applyOffline(3 * 3600);
  assert.ok(!s2 || !s2.herbs, "sans or : rien");
  const g3 = new Game(freshState()); g3.S.buffs = {}; g3.S.gold = 1e30;
  assert.equal(g3.offlineBuffs(3600), 0, "sans déblocage : rien");
  g.S.settings.autoBuffs = false; g.S.buffs = {};
  assert.equal(g.offlineBuffs(3600), 0, "option coupée : rien");
});

test("Marchand attitré : achète et équipe l'objet de l'étal qui renforce le héros (it. 736)", () => {
  const g = new Game(freshState());
  g.S.unlocks.trader = true; g.S.settings.autoTrade = true; g.S.best = 80;
  const weak = g.newItem(0); weak.slot = "weapon"; weak.il = 1; g.S.equip.weapon = weak; g.invalidateStats();
  // (it. 954) une vraie arme : une armure tirée au hasard puis mise en « weapon » n'a pas d'attaque (test dépendant du tirage)
  let good; do good = g.newItem(3); while (good.slot !== "weapon"); good.il = 80; good.price = 100;
  g.S.shop = { items: [good], t: Date.now() };
  g.S.gold = 0;
  assert.equal(g.autoTrade(), null, "sans or : rien");
  g.S.gold = 1e9; g._tradeKey = null;
  const it = g.autoTrade();
  assert.ok(it && g.S.equip.weapon === it, "acheté et équipé");
  assert.equal(g.S.shop.items.length, 0, "retiré de l'étal");
  const g2 = new Game(freshLocked()); g2.S.gold = 1e9; g2.S.shop = { items: [good] };
  assert.equal(g2.autoTrade(), null, "sans déblocage : rien");
  // (it. 738) sac plein : l'objet porté est remplacé et vendu, le sac ne déborde pas
  const g3 = new Game(freshState()); g3.S.unlocks.trader = true; g3.S.best = 80;
  const w3 = g3.newItem(0); w3.slot = "weapon"; w3.il = 1; g3.S.equip.weapon = w3; g3.invalidateStats();
  while (!g3.bagFull()) g3.S.bag.push(g3.newItem(0));
  const n3 = g3.S.bag.length; let good3; do good3 = g3.newItem(3); while (good3.slot !== "weapon"); good3.il = 80; good3.price = 100;
  g3.S.shop = { items: [good3] }; g3.S.gold = 1e9;
  assert.ok(g3.autoTrade() === good3 && g3.S.equip.weapon === good3, "acheté et équipé, sac plein");
  assert.equal(g3.S.bag.length, n3, "ancien objet vendu, pas mis dans le sac");
});

test("absence : le Marchand attitré achète à chaque renouvellement de l'étal (it. 842)", () => {
  const mk = () => {
    const g = new Game(freshState());
    g.S.unlocks.trader = true; g.S.settings.autoTrade = true; g.S.best = 80; g.S.zone = 80;
    for (const k in g.S.equip) g.S.equip[k] = null;
    g.S.bag = []; g.S.gold = 1e15; g.invalidateStats();
    return g;
  };
  const g = mk(), n = g.offlineTrade(3 * 3600);
  assert.ok(n >= 1, "objets achetés : " + n);
  assert.ok(Object.values(g.S.equip).some(Boolean), "objets équipés");
  assert.ok(g.S.gold < 1e15, "or dépensé");
  assert.ok(!g.S.log.some((l) => /marchand/i.test(l)), "pas une ligne de journal par achat");
  assert.ok(g.S.shop && g.S.shop.next > Date.now(), "étal frais au retour");
  assert.equal(mk().offlineTrade(10 * 60), 0, "moins de 15 min : l'étal ne s'est pas renouvelé");
  const g2 = mk(); g2.S.settings.autoTrade = false;
  assert.equal(g2.offlineTrade(3 * 3600), 0, "option coupée : rien");
  const g3 = mk(); g3.S.gold = 0;
  assert.equal(g3.offlineTrade(3 * 3600), 0, "sans or : rien");
  const g4 = new Game(freshState()); g4.S.gold = 1e30;
  assert.equal(g4.offlineTrade(3 * 3600), 0, "sans déblocage : rien");
  // (zone 1 : sans équipement, le héros doit tout de même vaincre des monstres pour qu'il y ait un résumé)
  const g5 = mk(); g5.S.zone = 1;
  const sum = g5.applyOffline(3 * 3600);
  assert.ok(sum && sum.traded >= 1, "résumé d'absence : " + (sum && sum.traded));
});

test("déblocages rangés par zone croissante (nextUnlock suit l'ordre du tableau ; it. 736)", () => {
  const z = UNLOCKS.map((u) => u.zone);
  assert.deepEqual(z, [...z].sort((a, b) => a - b), z.join(" "));
});

test("Steam : jamais de relance par Steam avec l'App ID de test 480 (le jeu se fermerait au lancement ; it. 792)", () => {
  const cfg = fs.readFileSync(new URL("../src/shared/config.js", import.meta.url), "utf8");
  const id = +(/STEAM_APP_ID: (\d+),/.exec(cfg) || [])[1], relaunch = (/STEAM_RELAUNCH_IF_NEEDED: (true|false),/.exec(cfg) || [])[1];
  assert.ok(id > 0 && relaunch, "réglages Steam introuvables dans config.js");
  assert.ok(!(id === 480 && relaunch === "true"), "STEAM_RELAUNCH_IF_NEEDED doit rester false avec l'App ID 480");
});

test("version hors Steam (npm run dist:itch) : Steam entièrement coupé, pas de relance (it. 801)", () => {
  const req = createRequire(import.meta.url);
  const pkg = req.resolve("../package.json"), steamPath = req.resolve("../src/main/steam.js");
  const saved = req.cache[pkg];
  try {
    delete req.cache[steamPath];
    req.cache[pkg] = { id: pkg, filename: pkg, loaded: true, exports: { distribution: "itch" } };
    const { Steam } = req(steamPath);
    const s = new Steam();
    assert.equal(s.init({ isDev: false }), "unavailable");
    assert.match(s.status, /hors Steam/);
  } finally {
    if (saved) req.cache[pkg] = saved; else delete req.cache[pkg];
    delete req.cache[steamPath];
  }
});

test("succès des échos : obtenus seulement après avoir battu l'écho (record au-delà de sa zone ; it. 803)", () => {
  const A = Object.fromEntries(ACH_T.map((a) => [a.id, a]));
  const S = freshState(); S.best = 250;
  assert.equal(A.ECHO_FIRST.test(S), false);
  S.best = 251; assert.equal(A.ECHO_FIRST.test(S), true); assert.equal(A.ECHOES_ALL.test(S), false);
  assert.deepEqual(ACH_PROGRESS.ECHOES_ALL(S), [1, 3]);
  S.best = 351; assert.equal(A.ECHOES_ALL.test(S), true);
});

test("durées : « 8 h » sans « 0 min », « 3 h 5 min », « 12 min », « 40 s » (it. 844)", () => {
  assert.equal(durText(8 * 3600), "8 h");
  assert.equal(durText(3 * 3600 + 5 * 60), "3 h 5 min");
  assert.equal(durText(12 * 60), "12 min");
  assert.equal(durText(40), "40 s");
});

test("journal : un familier qui gagne plusieurs niveaux n'écrit qu'une ligne ; œufs cumulés (it. 848)", () => {
  const g = new Game(freshState());
  g.gainEgg();
  const r = g.hatchEgg(), id = r.pet.id, name = M_pets_js.PET_INDEX[id].name, need = M_pets_js.petXpNeed;
  g.S.log = [];
  g.gainEgg(); g.log("autre"); g.gainEgg();
  assert.equal(g.S.log.length, 2, "œufs : une seule ligne : " + g.S.log.join(" / "));
  assert.ok(/\(×2\)$/.test(g.S.log[1]), "œufs : (×2)");
  g.S.log = [];
  g.petAddXp(id, need(1) + need(2) + need(3));
  g.log("autre");
  g.petAddXp(id, need(4) + need(5));
  assert.equal(g.S.pets.owned[id].lvl, 6);
  const lines = g.S.log.filter((l) => l.startsWith(name));
  assert.equal(lines.length, 1, "une seule ligne de niveau : " + lines.join(" / "));
  assert.ok(lines[0].includes(String(g.S.pets.owned[id].lvl)), "le dernier niveau atteint");
  assert.ok(g.S.log[0].startsWith(name), "en tête du journal");
});

test("objets : ligne « Arme · Peu commun · niveau 55 », sans accord ni ordre français (it. 856)", () => {
  const before = getLang(), it = { slot: "armor", r: 1, il: 55 }, itemKindLine = (x, sh) => itemKindLineNb(x, sh).replace(/\u00a0/g, " ");
  try {
    setLang("fr");
    assert.equal(itemKindLine(it), "Armure · Peu commun · niveau 55");
    assert.equal(itemKindLine(it, true), "Armure · Peu commun · niv. 55");
    setLang("en");
    assert.ok(/ · level 55$/.test(itemKindLine(it)), itemKindLine(it));
    assert.ok(/ · Lv\. 55$/.test(itemKindLine(it, true)), itemKindLine(it, true));
    assert.equal(itemKindLine({ slot: "inconnu", r: 9, il: 3 }).includes("undefined"), false);
  } finally { setLang(before); }
});

test("pluriels : txn sépare les milliers de {n} selon la langue (it. 871 : « 1322 points » sur Talents et Héros)", () => {
  const before = getLang(), K = "{n} objet gardé.|{n} objets gardés.";
  try {
    setLang("fr");
    assert.equal(txn(1322, K).replace(/\s/g, " "), "1 322 objets gardés.");
    assert.equal(txn(999, K), "999 objets gardés.");
    setLang("en");
    assert.equal(txn(1322, K), "1,322 items kept.");
    setLang("ru");
    assert.equal(txn(1321, K).replace(/\s/g, " "), "сохранён 1 321 предмет.");
    // une valeur {n} déjà fournie (mise en forme par l'appelant) reste telle quelle
    setLang("fr");
    assert.equal(txn(1322, K, { n: "<b>1322</b>" }), "<b>1322</b> objets gardés.");
  } finally { setLang(before); }
});

test("PNJ : un onglet connu par PNJ, une réplique stable 30 s, la suivante à chaque clic (it. 1073)", () => {
  for (const tab of Object.keys(NPCS)) assert(!!TAB_GATES[tab], "onglet inconnu " + tab);
  const n = npcFor("shop");
  assert(!!n && n.lines.length >= 3, "marchande");
  assert(npcFor("aventure") === null, "pas de PNJ");
  const t0 = 30000 * 7;
  assert(npcLine(n, t0) === npcLine(n, t0 + 29000), "stable 30 s");
  assert(npcLine(n, t0) !== npcLine(n, t0 + 30000), "change après 30 s");
  assert(npcLine(n, t0, 1) === npcLine(n, t0 + 30000), "un clic = la suivante");
});

test("grand graphe : fermé tant que la fleur n'est pas complète ; trois voies libres ; points du surplus (it. 1075, 2332)", () => {
  const S = freshState();
  assert(SKILL_GRAPH_COUNT > SKILL_NODE_COUNT && SKILL_GRAPH_COUNT < 300, "allégé (it. 2332) : plus grand que la fleur, moins de 300 nœuds");
  S.lvl = 600; S.skills.order = []; S.skills.outer = [];
  assert(!flowerComplete(S) && graphPointsTotal(S) === 0, "fleur vide : graphe fermé");
  assert(!canTakeGraph(S, "force-gate"), "porte fermée");
  S.skills.order = Object.keys(SKILL_TREE.nodes).filter((id) => id !== "root");
  assert(flowerComplete(S), "fleur entière");
  assert.equal(graphPointsTotal(S), skillPointsTotal(S) - SKILL_NODE_COUNT, "points : le surplus");
  assert(canTakeGraph(S, "force-gate"), "porte ouverte depuis la clé de voûte");
  assert(!canTakeGraph(S, "force-v0-0"), "pas sans la porte");
  S.skills.outer.push("force-gate");
  assert(canTakeGraph(S, "force-v0-0") && canTakeGraph(S, "force-v2-0"), "trois voies au choix");
  S.skills.outer.push("force-v2-0");
  assert(canTakeGraph(S, "force-v0-0") && canTakeGraph(S, "force-v1-0"), "(it. 2332, demande de Victor) les deux autres voies restent ouvertes");
  assert(canTakeGraph(S, "force-v2-1"), "la voie continue");
  assert(!canTakeGraph(S, "agility-v0-0"), "une autre région : par sa propre porte");
  // les nœuds actifs suivent les points (niveau perdu à l'ascension : la fin du chemin s'éteint)
  assert.equal(activeGraphSet(S).size, 2);
  S.lvl = 2 * SKILL_NODE_COUNT + 2 - 2 * ((S.prestige && S.prestige.skillPts) || 0); // un seul point de surplus
  if (graphPointsTotal(S) === 1) assert.equal(activeGraphSet(S).size, 1, "un point : un nœud actif");
  S.lvl = 600;
  assert(graphPointsFree(S) === graphPointsTotal(S) - 2);
  assert(skillGraphEffects(S).synAtkHp > 0 || skillGraphEffects(S).hpPct > 0 || skillGraphEffects(S).atkPct > 0, "effets de la voie");
});

test("grand graphe : points en surplus une fois rempli (it. 1115)", () => {
  const S = freshState(); S.lvl = 2 * SKILL_NODE_COUNT + 2 * (GRAPH_MAX_TAKE + 50) + 4; S.skills.order = Object.keys(SKILL_TREE.nodes).filter((id) => id !== "root");
  S.skills.outer = [];
  for (let id; (id = nextGraphNode(S)) && S.skills.outer.length < 2000;) S.skills.outer.push(id);
  assert.equal(S.skills.outer.length, GRAPH_MAX_TAKE, "(it. 2332) tout le graphe se prend");
  assert.equal(GRAPH_MAX_TAKE, SKILL_GRAPH_COUNT);
  const sp = graphSurplus(S);
  assert(sp >= 50, "points en surplus comptés");
  const before = skillGraphEffects(S).atkPct;
  S.lvl += 20; // 10 points de plus
  assert(Math.abs(skillGraphEffects(S).atkPct - before - 10 * SURPLUS_BONUS) < 1e-9, "chaque point en surplus : +0,1 % d'attaque");
  S.skills.outer.pop();
  assert.equal(graphSurplus(S), 0, "graphe pas rempli : pas de surplus");
});

test("grand graphe : synergies (« si je suis tanky, je tape plus fort », « plus je suis riche… ») (it. 1075)", () => {
  // (it. 1078) étage multiplicatif : PV et attaque comptent par DOUBLEMENT, l'or par puissance de 10
  assert.equal(graphLayer({ synHpAtk: 5 }, { hpPct: 300 }, 0).atk, 10, "PV ×4 (deux doublements) → +10 % d'attaque");
  assert.equal(Math.round(graphLayer({ synGoldAtk: 1 }, {}, 1e9).atk), 9, "or → attaque (puissances de 10)");
  assert.equal(graphLayer({ synAtkHp: 2 }, { atkPct: 700 }, 0).hp, 6, "attaque ×8 → +6 % de PV");
  assert.equal(graphLayer({ atkPct: 40 }, { atkPct: 5000 }, 0).atk, 40, "le +40 % du graphe reste entier (multiplicatif)");
  assert.equal(graphLayer({}, { hpPct: 80 }, 1e20).atk, 0, "rien sans nœud de synergie");
  const S = freshState(); S.lvl = 600; S.skills.order = Object.keys(SKILL_TREE.nodes).filter((id) => id !== "root");
  const before = heroStats(S).atk;
  S.skills.outer = ["vitality-gate", ...Array.from({ length: 10 }, (_, k) => "vitality-v2-" + k)];
  assert(heroStats(S).atk > before * 1.02, "la voie du colosse furieux fait taper plus fort (10 nœuds depuis l’it. 2332)");
  // (it. 1112) part actuelle de chaque synergie (affichée « = +N % » dans l'onglet Compétences)
  const gs = heroStats(S).graphSyn;
  assert(gs && gs.synHpAtk > 0, "part de la synergie PV → attaque connue");
  assert.equal(graphLayer({ synHpAtk: 5, synGoldAtk: 1 }, { hpPct: 300 }, 1e9).syn.synHpAtk, 10, "la part est celle comptée dans l'attaque");
  // (it. 1113) valeur d'un point de synergie avec les statistiques actuelles (bulle d'un nœud) : part / points
  const hs = heroStats(S), pts = skillGraphEffects(S).synHpAtk;
  assert(Math.abs(hs.graphSynUnit.synHpAtk * pts - hs.graphSyn.synHpAtk) < 1e-6, "un point vaut la part divisée par les points");
  assert(heroStats(S).graphSynUnit.synGoldAtk >= 0, "synergie de l'or connue même sans nœud");
  // (it. 1078) même avec d'énormes bonus d'ailleurs, 5 nœuds d'attaque du graphe se sentent (multiplicatif)
  const S2 = freshState(); S2.lvl = 600; S2.skills.order = Object.keys(SKILL_TREE.nodes).filter((id) => id !== "root");
  const b2 = heroStats(S2).atk; S2.skills.outer = ["force-gate", "force-v0-0", "force-v0-1", "force-v0-2", "force-v0-3"];
  assert(heroStats(S2).atk > b2 * 1.015, "petits nœuds d’attaque : au moins +1,5 %");
});

test("grand graphe : prise, annulation (le graphe d'abord) et réinitialisation complète (it. 1077)", () => {
  const g = new Game(freshState());
  g.S.lvl = 600; g.S.skills.order = Object.keys(SKILL_TREE.nodes).filter((id) => id !== "root"); g.S.skills.outer = [];
  assert(g.takeGraph("fortune-gate") && g.takeGraph("fortune-v2-0"), "porte puis voie de l'or tranchant");
  assert(g.takeGraph("fortune-v0-0"), "(it. 2332) une autre voie de la même région reste ouverte");
  g.undoSkill();
  assert.equal(g.S.skills.outer.length, 2);
  const nFlower = g.S.skills.order.length;
  g.undoSkill(); assert.equal(g.S.skills.outer.length, 1, "annuler retire d'abord le dernier nœud du graphe");
  assert.equal(g.S.skills.order.length, nFlower, "la fleur reste");
  // (it. 1099) réinitialiser le grand graphe seulement : la fleur reste, la voie redevient au choix
  g.takeGraph("fortune-v2-0"); assert(g.resetGraph()); assert.equal(g.S.skills.outer.length, 0);
  assert.equal(g.S.skills.order.length, nFlower, "la fleur reste");
  assert(g.takeGraph("fortune-gate") && g.takeGraph("fortune-v0-0"), "une autre voie, maintenant");
  g.resetSkills(); assert.equal(g.S.skills.outer.length, 0); assert.equal(g.S.skills.order.length, 0);
});

test("grand graphe : dépense automatique, la voie la plus forte d'abord puis tout le graphe (it. 1078, 2332)", () => {
  const g = new Game(freshState());
  g.S.lvl = 2000; g.S.skills.order = Object.keys(SKILL_TREE.nodes).filter((id) => id !== "root"); g.S.skills.outer = [];
  const n = g.autoSpendGraph();
  assert.equal(n, SKILL_GRAPH_COUNT, "(it. 2332) les trois voies de chaque région se prennent : tout le graphe");
  const first = g.S.skills.outer.slice(0, 11).map((id) => SKILL_GRAPH.nodes[id]);
  assert(first[0].kind === "gate" && first.slice(1).every((x) => x.branch === DEFAULT_BRANCH[x.region]), "d'abord la porte puis la voie la plus forte");
  assert.equal(nextGraphNode(g.S), null, "plus rien de prenable");
});

test("compétences : un clic sur un nœud lointain prend le chemin le plus court si les points suffisent (it. 2332)", () => {
  const g = new Game(freshState());
  g.S.lvl = 2 * SKILL_NODE_COUNT + 2 * 12; g.S.skills.order = Object.keys(SKILL_TREE.nodes).filter((id) => id !== "root"); g.S.skills.outer = [];
  const free = graphPointsFree(g.S);
  const path = graphPathTo(g.S, "force-v1-5");
  assert(path && path.length === 7 && path[0] === "force-gate" && path[6] === "force-v1-5", "porte puis 6 nœuds de la voie : " + (path || []).join(","));
  assert.equal(g.takeGraphPath("force-v1-5"), 7, "tout le chemin d'un clic");
  assert.equal(graphPointsFree(g.S), free - 7);
  assert.equal(g.takeGraphPath("agility-v0-9"), 0, "trop loin pour les points restants : rien n'est pris");
  // la fleur aussi
  const f = new Game(freshState()); f.S.lvl = 200; f.S.skills.order = [];
  const far = Object.keys(SKILL_TREE.nodes).find((id) => SKILL_TREE.nodes[id].kind === "keystone");
  const fp = M_skilltree_js.skillPathTo(f.S, far);
  assert(fp && fp.length > 3 && fp[fp.length - 1] === far, "chemin jusqu'à une clé de voûte");
  assert.equal(f.takeSkillPath(far), fp.length, "pris d'un clic");
  assert(f.S.skills.order.includes(far));
});

test("bande : prochain monstre de la file pour la barre du haut (it. 1539)", () => {
  const g = new Game(freshState());
  g.S.zone = 12; g.S.kills = 0;
  const line = g.lineup(), f = g.nextFoe();
  assert(f && !f.boss && f.type === line[0].type, "le premier de la file");
  assert(f.max > 0 && Math.abs(f.hp - f.max) < 1e-6, "vie pleine");
  // perçage : la vie restante tient compte des dégâts déjà reçus dans la file
  line[0].pierced = f.max * 0.4;
  assert(Math.abs(g.nextFoe().hp - f.max * 0.6) < f.max * 1e-6, "perçage déduit");
  // file vidée : le boss
  g.S.kills = line.length;
  const b = g.nextFoe();
  assert(b && b.boss && b.max > f.max, "le boss, plus robuste");
});

test("duo : le compagnon au corps à corps encaisse, celui à distance couvre (it. 1515, demandes de Victor)", () => {
  const { duoGuard, duoCover, DUO } = M_classes_js;
  const g = new Game(freshState());
  // héros à distance (rôdeur) + compagnon au corps à corps (guerrier) : dégâts subis réduits, pas de bonus d'attaque
  g.S.cls = "ranger"; g.S.partner = null; g.invalidateStats();
  const atk0 = g.stats().atk;
  assert.equal(duoGuard(g.S), 0, "sans compagnon : rien");
  g.S.partner = "warrior"; g.invalidateStats();
  assert.equal(duoGuard(g.S), DUO.guard); assert.equal(duoCover(g.S), 0);
  // héros au corps à corps (guerrier) + compagnon à distance (rôdeur) : attaque +15 %, pas de réduction
  g.S.cls = "warrior"; g.S.partner = null; g.invalidateStats();
  const w0 = g.stats().atk;
  g.S.partner = "ranger"; g.invalidateStats();
  assert.equal(duoGuard(g.S), 0); assert.equal(duoCover(g.S), DUO.cover);
  // l'attaque gagne au moins la couverture (le passif du rôdeur peut ajouter d'autres bonus)
  assert(g.stats().atk >= w0 * (1 + DUO.cover) - 1e-6, "attaque couverte : " + w0 + " → " + g.stats().atk);
  assert(atk0 > 0);
  // (it. 1516) le compagnon compte parmi les sources de puissance, et la part encaissée dans la robustesse
  assert(powerSources(g.S).some(([k]) => k === "partner"), "source « Compagnon »");
  g.S.cls = "ranger"; g.S.partner = "warrior"; g.invalidateStats();
  assert.equal(g.stats().guard, DUO.guard * 100);
});

test("boutique : un objet acheté à la main qui renforce le héros est équipé (it. 1510, demande de Victor)", () => {
  const g = new Game(freshState());
  g.S.gold = 1e12;
  g.restockShop();
  const offers = (g.S.shop && g.S.shop.items) || [];
  assert(offers.length > 0, "un étal");
  // un objet bien meilleur que l'équipement porté : équipé
  const up = offers.find((it) => it.slot);
  assert(up, "un objet d'équipement à l'étal");
  up.il = 9999; up.r = Math.max(up.r, 3);
  const old = g.S.equip[up.slot];
  if (old) old.il = 1;
  assert(g.isUpgrade(up), "c'est une amélioration");
  assert(g.buyFromShop(up.id));
  assert.equal(g.S.equip[up.slot] && g.S.equip[up.slot].id, up.id, "équipé tout de suite");
  // un objet plus faible que ce qui est porté : reste dans le sac
  // (it. 3458) emplacement déjà équipé (un emplacement vide rend tout objet « meilleur » : le test dépendait du tirage)
  const weak = g.S.shop.items.find((it) => it.slot === up.slot) || g.S.shop.items.find((it) => it.slot && g.S.equip[it.slot]);
  if (weak) {
    if (g.S.equip[weak.slot]) g.S.equip[weak.slot].il = 99999;
    weak.il = 1;
    // (it. 3458) statistiques vraiment faibles (le niveau seul ne change pas les valeurs tirées)
    for (const k of Object.keys(weak.st)) weak.st[k] = 0.1;
    weak.r = 0; delete weak.power; delete weak.set; delete weak.perfect;
    assert(!g.isUpgrade(weak));
    assert(g.buyFromShop(weak.id));
    assert(g.S.bag.some((it) => it.id === weak.id), "dans le sac");
    assert.notEqual(g.S.equip[weak.slot].id, weak.id);
  }
});

test("grand graphe : la dépense automatique suit la ligne la plus avancée (it. 1505, demande de Victor)", () => {
  const g = new Game(freshState());
  g.S.lvl = 2000; g.S.skills.order = Object.keys(SKILL_TREE.nodes).filter((id) => id !== "root"); g.S.skills.outer = [];
  // le joueur a avancé à la main dans la voie de la sève (vitalité, voie 1), et pris une porte ailleurs
  assert(g.takeGraph("fortune-gate") && g.takeGraph("vitality-gate"));
  for (let k = 0; k < 4; k++) assert(g.takeGraph("vitality-v1-" + k));
  const before = g.S.skills.outer.length;
  // la suite de sa voie, nœud après nœud, puis sa couronne ; aucune autre région avant
  for (let k = 4; k < 10; k++) { const id = nextGraphNode(g.S); assert.equal(id, "vitality-v1-" + k); g.takeGraph(id); }
  assert.equal(nextGraphNode(g.S), "vitality-r0", "la couronne de la région au bout de la voie");
  while (nextGraphNode(g.S) && SKILL_GRAPH.nodes[nextGraphNode(g.S)].region === "vitality") g.takeGraph(nextGraphNode(g.S));
  const regs = new Set(g.S.skills.outer.slice(before).map((id) => SKILL_GRAPH.nodes[id].region));
  assert.deepEqual([...regs], ["vitality"], "la région finie d'abord");
  // puis la région suivante la plus avancée : la fortune (sa porte déjà prise), dans sa voie par défaut
  const nx = SKILL_GRAPH.nodes[nextGraphNode(g.S)];
  assert.equal(nx.region, "fortune"); assert.equal(nx.branch, 2);
});

test("maîtrises : paliers aux rangs 10, 25, 50, 100, 200, 400 puis à chaque doublement (it. 1084)", () => {
  assert.equal(masteryMilestones("ms_power", 0).got.length, 0);
  assert.equal(masteryMilestones("ms_power", 0).next.at, 10);
  assert.equal(masteryMilestones("ms_power", 10).got.length, 1);
  assert.equal(masteryMilestones("ms_power", 399).got.length, 5);
  assert.equal(masteryMilestones("ms_power", 400).next.at, 800, "après 400 : 800");
  assert.equal(masteryMilestones("ms_power", 1700).got.length, 8, "6 paliers + 800 + 1600");
  assert.equal(masteryMilestones("inconnu", 50).next, null);
  // l'effet du palier s'ajoute bien : rang 10 de puissance → +2 pts de critique en plus de 10 × 1,5 % d'attaque
  const S = freshState(); (S.talents[S.cls] ||= {}).ms_power = 9; const c9 = talentEffects(S).crit || 0;
  S.talents[S.cls].ms_power = 10; assert.equal((talentEffects(S).crit || 0) - c9, 2);
});

test("grand graphe : la bulle d'un nœud montre ce qu'il donne vraiment (échelle comprise) (it. 1102)", () => {
  const S = freshState(); S.lvl = 2000; S.skills.order = Object.keys(SKILL_TREE.nodes).filter((id) => id !== "root");
  S.skills.outer = ["force-gate", "force-v0-0"];
  const shown = {};
  for (const id of S.skills.outer) { const e = graphNodeEffects(SKILL_GRAPH.nodes[id]); for (const k in e) shown[k] = (shown[k] || 0) + e[k]; }
  const real = skillGraphEffects(S);
  for (const k in real) assert(Math.abs(real[k] - shown[k]) < 0.01, k + " : affiché " + shown[k] + ", réel " + real[k]);
});

test("grand graphe : annoncé une seule fois à son ouverture ; des points à y dépenser (it. 1105)", () => {
  const g = new Game(freshState());
  g.S.lvl = 600; g.S.skills.outer = []; delete g.S.skills.graphSeen;
  g.S.skills.order = Object.keys(SKILL_TREE.nodes).filter((id) => id !== "root");
  assert(graphSpendable(g.S), "fleur pleine : des points pour le graphe");
  let n = 0; g.on("graphOpen", () => n++);
  g.advance(3); g.advance(3);
  assert.equal(n, 1, "une seule annonce");
  assert.equal(g.S.skills.graphSeen, true);
});

test("grand graphe : rempli, annoncé une seule fois (it. 1117)", () => {
  const g = new Game(freshState());
  g.S.lvl = 2 * SKILL_NODE_COUNT + 2 * GRAPH_MAX_TAKE + 40; g.S.skills.graphSeen = true; delete g.S.skills.graphFullSeen;
  g.S.skills.order = Object.keys(SKILL_TREE.nodes).filter((id) => id !== "root"); g.S.skills.outer = [];
  for (let id; (id = nextGraphNode(g.S)) && g.S.skills.outer.length < GRAPH_MAX_TAKE - 1;) g.S.skills.outer.push(id);
  let n = 0; g.on("graphFull", () => n++);
  g.advance(3);
  assert.equal(n, 0, "pas encore rempli");
  g.S.skills.outer.push(nextGraphNode(g.S));
  g.advance(3); g.advance(3);
  assert.equal(n, 1, "une seule annonce");
});

test("sources de puissance : chaque système mesuré en le retirant (it. 1130)", () => {
  const S = JSON.parse(fs.readFileSync(new URL("./fixtures/endgame-save.json", import.meta.url), "utf8"));
  const src = Object.fromEntries(powerSources(S));
  assert(src.equip > 100, "l'équipement compte beaucoup");
  assert(src.flower > 1.5, "la fleur de compétences compte");
  assert(src.graph > 1, "grand graphe plein (it. 2384) : présent");
  S.skills.outer = [];
  assert(!("graph" in Object.fromEntries(powerSources(S))), "pas de grand graphe pris : absent");
  S.skills.outer = ["force-gate", "force-v0-0", "force-v0-1"];
  assert(Object.fromEntries(powerSources(S)).graph > 1, "grand graphe pris : présent");
  const before = JSON.stringify(S); powerSources(S);
  assert.equal(JSON.stringify(S), before, "la partie n'est pas modifiée par la mesure");
});

test("notes de version : un joueur de la 0.1.2 voit celles de la 0.1.3, pas un lecteur récent (it. 1144)", () => {
  const { releaseFor, NEWS_ID } = M_news_js;
  // (it. 1541) depuis la 0.1.4 : un joueur de la 0.1.3 (édition 58) ou plus ancien voit les notes de la plus récente
  // (0.1.5) la plus récente est la 0.1.5 (distribuée avec l'édition 114) ; un joueur de la 0.1.4 (édition 101) la voit
  // (it. 2055) la plus récente est la 0.1.6 (distribuée avec l'édition 132) ; un joueur de la 0.1.5 (édition 114) la voit
  // (it. 2346) la plus récente est la 0.1.7 (distribuée avec l'édition 152) ; un joueur de la 0.1.6 (édition 132) la voit
  // (it. 3289) la plus récente est la 0.1.10 (distribuée avec l'édition 189) ; un joueur de la 0.1.9 (édition 183) la voit
  // (it. 3330) la plus récente est la 0.1.11 (distribuée avec l'édition 195) ; un joueur de la 0.1.10 (édition 189) la voit
  // (it. 3372) la plus récente est la 0.1.12 (distribuée avec l'édition 202) ; un joueur de la 0.1.11 (édition 195) la voit
  // (it. 3415) la plus récente est la 0.1.13 (distribuée avec l'édition 212) ; un joueur de la 0.1.12 (édition 202) la voit
  // (it. 3489) la plus récente est la 0.1.15 (distribuée avec l'édition 227) ; un joueur de la 0.1.14 (édition 220) la voit
  // (it. 3648) la plus récente est la 0.1.16 (distribuée avec l'édition 258) ; un joueur de la 0.1.15 (édition 227) la voit
  // (it. 3793) la plus récente est la 0.1.17 (distribuée avec l'édition 279) ; un joueur de la 0.1.16 (édition 258) la voit
  // (it. 3909) la plus récente est la 0.1.18 (distribuée avec l'édition 287) ; un joueur de la 0.1.17 (édition 279) la voit
  // (it. 4055) la plus récente est la 0.1.19 (distribuée avec l'édition 299) ; un joueur de la 0.1.18 (édition 298) la voit
  assert.equal(releaseFor(298)?.version, "0.1.19", "dernière édition lue = 298 (0.1.18)");
  assert.equal(releaseFor(279)?.version, "0.1.19", "0.1.17 : la version la plus récente");
  assert.equal(releaseFor(32)?.version, "0.1.19", "plus ancien encore (0.1.2) : la version la plus récente");
  assert.equal(releaseFor(299), null, "a déjà lu des éditions de la 0.1.19 : éditions normales");
  assert.equal(releaseFor(NEWS_ID), null, "à jour");
  for (const v of [32, 58, 101, 114, 132, 152, 176, 183, 189, 195, 202, 212, 220, 227, 258, 279, 298]) assert(releaseFor(v).items.length >= 6 && releaseFor(v).items.length <= 12, "une liste courte et choisie");
});

test("mise à jour : une partie de la 0.1.2 se charge sans rien perdre (it. 1148)", () => {
  // scripts/fixtures/save-0.1.2.json : fabriquée par le code exact de la 0.1.2 (commit 4e6fc19, simulate.js 8 h mage) ;
  // story.intro mis à true à la main (la simulation ne joue pas l intro, un vrai joueur l a vue)
  const raw = JSON.parse(fs.readFileSync(new URL("./fixtures/save-0.1.2.json", import.meta.url), "utf8"));
  const S = migrate(JSON.parse(JSON.stringify(raw)));
  assert(S, "chargée (pas de partie neuve)");
  for (const k of ["lvl", "best", "gold", "cls"]) assert.equal(S[k], raw[k], k);
  assert.deepEqual(S.talents, raw.talents, "talents");
  assert.deepEqual(S.skills.order, raw.skills.order, "compétences");
  assert.equal(S.bag.length, raw.bag.length, "sac");
  assert.deepEqual(Object.keys(S.equip).filter((k) => S.equip[k]), Object.keys(raw.equip).filter((k) => raw.equip[k]), "équipement");
  assert.deepEqual(S.tabsOpen, raw.tabsOpen, "onglets ouverts");
  const g = new Game(S);
  assert(g.stats().atk > 0 && isFinite(power(g.stats())), "statistiques calculables");
  const { newsDue, releaseFor } = M_news_js;
  assert(newsDue(S), "nouveautés à annoncer");
  assert.equal(releaseFor(S.settings.newsSeen || 0)?.version, "0.1.19", "fenêtre de la version la plus récente (0.1.19 depuis l’it. 4055)");
});

test("coréen : particule après un guillemet fermant (it. 1155)", () => {
  assert.equal(koJosa("「자동 분배」이(가) 고르는 길"), "「자동 분배」가 고르는 길", "sans batchim : 가");
  assert.equal(koJosa("「피의 길」을(를) 따르고"), "「피의 길」을 따르고", "avec batchim : 을");
  assert.equal(koJosa("검을(를)"), "검을", "cas ordinaire inchangé");
});

test("version de package.json : ses notes de version existent (it. 1146)", () => {
  // Une nouvelle version (itch.io) sans notes : les joueurs de la précédente ne verraient que les 3 dernières éditions.
  // Ajouter { version, after: NEWS_ID de la version précédente, items } à la fin de NEWS_RELEASES (news.js, CLAUDE.md).
  const { NEWS_RELEASES, NEWS_ID } = M_news_js, pkg = JSON.parse(fs.readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  const last = NEWS_RELEASES[NEWS_RELEASES.length - 1];
  assert.equal(last.version, pkg.version, "package.json " + pkg.version + " : notes de version à écrire dans news.js");
  assert(last.after < NEWS_ID, "des éditions parues depuis la version précédente");
});

test("ascension : seules les données de la course repartent de zéro (it. 1123)", () => {
  // (it. 1122) les choix des paliers de maîtrise étaient perdus à l'ascension (oubliés dans la liste de ascend()).
  // Partie de fin de partie + quelques données que la sauvegarde type n'a pas ; toute donnée remise à sa valeur de
  // départ doit figurer ici (donnée de COURSE) ; une donnée de la PARTIE se garde dans Game.ascend().
  const RUN = new Set(["lvl", "xp", "gold", "kills", "equip", "bag", "last", "talents", "buffs", "potions", "shop", "zone", "best", "quests", "boss", "runStats"]);
  const S = JSON.parse(fs.readFileSync(new URL("./fixtures/endgame-save.json", import.meta.url), "utf8"));
  S.masteryPicks = { "ms_power:10": "b" };
  const g = new Game(S), before = JSON.parse(JSON.stringify(g.S)), f = freshState();
  assert(g.ascend(), "ascension faite");
  const lost = Object.keys(before).filter((k) => !RUN.has(k) && JSON.stringify(before[k]) !== JSON.stringify(g.S[k]) && JSON.stringify(g.S[k]) === JSON.stringify(f[k]));
  assert.deepEqual(lost, [], "données de la partie perdues à l'ascension : " + lost.join(", "));
});

test("maîtrises : un palier à choix franchi est annoncé, une fois (it. 1122)", () => {
  // (rang 48 : assez de points dépensés pour que la maîtrise s'apprenne, MASTERY_REQ)
  const g = new Game(freshState()); (g.S.talents[g.S.cls] ||= {}).ms_power = 48;
  const seen = []; g.on("masteryStep", (e) => seen.push(e.at));
  g.S.lvl = 2000; // des points libres
  g.learnTalent("ms_power", 1); assert.deepEqual(seen, [], "rang 49 : rien");
  g.learnTalent("ms_power", 1); assert.deepEqual(seen, [50], "rang 50 : palier annoncé");
  g.learnTalent("ms_power", 60); assert.deepEqual(seen, [50, 100], "rang 110 : le palier 100, une fois");
  // choix gardés à l'ascension ; un palier déjà vu n'est plus annoncé à la course suivante
  g.pickMastery("ms_power", 50, "b");
  g.S.best = Math.max(g.S.best, 60);
  assert(g.ascend(), "ascension faite");
  assert.equal(g.S.masteryPicks["ms_power:50"], "b", "choix gardé à l'ascension");
  (g.S.talents[g.S.cls] ||= {}).ms_power = 48; g.S.lvl = 2000;
  g.learnTalent("ms_power", 62);
  assert.deepEqual(seen, [50, 100], "paliers déjà vus : pas de nouvelle annonce");
  // (it. 1125) palier vu dans une course précédente : réglable d'avance ; jamais vu : non
  g.S.talents[g.S.cls].ms_power = 0;
  assert(g.pickMastery("ms_power", 100, "b"), "palier 100 vu avant : réglé d'avance");
  assert(!g.pickMastery("ms_power", 200, "b"), "palier 200 jamais atteint : pas de choix");
});

test("maîtrises : un palier dont le bonus n'a jamais été choisi est signalé (it. 1522, Victor ne trouvait pas le choix)", () => {
  const g = new Game(freshState()); (g.S.talents[g.S.cls] ||= {}).ms_power = 48;
  g.S.lvl = 2000;
  assert.deepEqual(g.pendingMasteryPicks().map((x) => x.at), [10, 25], "rang 48 : paliers 10 et 25 déjà atteints");
  g.learnTalent("ms_power", 2);
  assert.deepEqual(g.pendingMasteryPicks().map((x) => x.at), [10, 25, 50], "paliers 10, 25 et 50 à choisir");
  assert(g.todoNow().some((t) => t.id === "masteryPick" && t.n === 3), "dans « À faire »");
  // choisir A (le bonus déjà actif) compte aussi : le palier n'est plus signalé
  assert(g.pickMastery("ms_power", 10, "a"));
  assert(g.pickMastery("ms_power", 25, "b"));
  assert.deepEqual(g.pendingMasteryPicks().map((x) => x.at), [50]);
  // gardé à l'ascension, et nettoyé au chargement (valeur absurde)
  g.S.best = Math.max(g.S.best, 60);
  assert(g.ascend());
  assert.equal(g.S.masteryChosen["ms_power:10"], true, "gardé à l'ascension");
  const bad = freshState(); bad.masteryChosen = { "ms_power:10": true, "x": 3, "ms_power:25": "oui" };
  const g2 = new Game(migrate(JSON.parse(JSON.stringify(bad))));
  assert.deepEqual(Object.keys(g2.S.masteryChosen), ["ms_power:10"], "sauvegarde nettoyée");
});

test("maîtrises : un bonus au choix à chaque palier, « a » par défaut ; sauvegarde nettoyée (it. 1107)", () => {
  const g = new Game(freshState()); (g.S.talents[g.S.cls] ||= {}).ms_power = 25;
  const crit0 = talentEffects(g.S).crit || 0, spd0 = talentEffects(g.S).spd || 0;
  assert(g.pickMastery("ms_power", 10, "b"), "palier 10 atteint : choix possible");
  assert.equal((talentEffects(g.S).crit || 0), crit0 - 2, "l'option a (critique) remplacée");
  assert.equal((talentEffects(g.S).spd || 0), spd0 + 4, "par l'option b (vitesse)");
  assert(!g.pickMastery("ms_power", 50, "b"), "palier 50 pas encore atteint");
  assert(!g.pickMastery("ms_power", 10, "z"), "option inconnue");
  const raw = JSON.parse(JSON.stringify(freshLocked()));
  raw.masteryPicks = { "ms_power:10": "b", "ms_body:25": "x", "bidon": "a", "ms_fortune:50": 3 };
  assert.deepEqual(migrate(raw).masteryPicks, { "ms_power:10": "b" });
  const raw2 = JSON.parse(JSON.stringify(freshLocked())); delete raw2.masteryPicks;
  assert.deepEqual(migrate(raw2).masteryPicks, {});
});

test("grand graphe : nœuds inconnus ou en double retirés de la sauvegarde (it. 1075)", () => {
  const raw = JSON.parse(JSON.stringify(freshLocked()));
  raw.skills = { order: [], outer: ["force-gate", "force-gate", "inconnu", 5] };
  assert.deepEqual(migrate(raw).skills.outer, ["force-gate"]);
  const raw2 = JSON.parse(JSON.stringify(freshLocked())); raw2.skills = { order: [] };
  assert.deepEqual(migrate(raw2).skills.outer, []);
});

test("nombres : un arrondi qui atteint 1000 passe au palier supérieur (it. 872 : « 1000 k » d'or)", () => {
  const before = getLang(), sp = (x) => x.replace(/\s/g, " ");
  try {
    setLang("fr");
    assert.equal(sp(fmtN(999999)), "1,00 M");
    assert.equal(sp(fmtN(999499)), "999 k");
    assert.equal(sp(fmtN(999_999_999)), "1,00 Md");
    assert.equal(sp(fmtN(1_234_567)), "1,23 M");
    assert.equal(sp(fmtS(999_600)), "1,00 M");
    assert.equal(sp(fmtS(999_400)), "999 k");
    assert.equal(sp(fmtS(999_700_000_000)), "1,00 T");
    setLang("en");
    assert.equal(fmtN(999999), "1.00M");
    assert.equal(fmtS(123456), "123k");
    assert.equal(fmtN(1e36 - 1e30), "1.00Ud");
    assert.equal(fmtN(1e66 - 1e60).slice(-3), "e66");
  } finally { setLang(before); }
});

test("Poupouce (it. 1546 ; chat depuis l'it. 1730) : apparaît dans la file, à part, jamais élite ni gobelin", () => {
  const g = new Game(freshState());
  g.S.zone = g.S.best = 10;
  let found = null;
  // (it. 1786) 1 monstre sur 1 000 : 3 000 séries (≈ 30 Poupouce attendus) au lieu de 400 (≈ 4, absent 2 fois sur 100)
  for (let k = 0; k < 3000 && !found; k++) { g.R.lineup = null; g.R.lineupZone = 0; found = g.lineup().find((s) => s.poupouce); }
  assert.ok(found, "au moins un Poupouce en 3 000 séries");
  assert.equal(found.type, "poupouce", "son propre dessin");
  assert.ok(!found.elite && !found.goblin, "jamais une élite ni un gobelin");
});

test("astuces vers la boutique (it. 1548) : celles d'un déblocage ouvrent la sous-section Déblocages", () => {
  for (const id of ["unlock", "bulksell"]) assert.equal(M_hints_js.HINTS.find((h) => h.id === id).sec, "unlocks", id);
});
test("sauvegarde d'avant les volumes séparés (it. 1580) : effets, musique, ambiance à 100 %, barres de vie affichées", () => {
  const old = JSON.parse(JSON.stringify(freshLocked()));
  for (const k of ["fxVol", "musicVol", "ambVol", "hudBars"]) delete old.settings[k];
  old.settings.fxVol = "abc";
  const m = migrate(old);
  assert.equal(m.settings.fxVol, 1); assert.equal(m.settings.musicVol, 1); assert.equal(m.settings.ambVol, 1);
  assert.equal(m.settings.hudBars, true);
});
test("astuces de l'expérience et de la vente groupée (it. 1552, 1546) : elles finissent par sortir", () => {
  // on passe les bulles précédentes (comme le jeu, une à la fois) jusqu'à trouver celle qu'on attend
  const find = (gg, id) => { for (let i = 0; i < 40; i++) { const h = nextHint(gg); if (!h) return null; if (h.id === id) return h; markHint(gg, h.key); } return null; };
  const g = new Game(freshLocked()); g.S.lvl = 9;
  assert.ok(find(g, "xp"), "astuce de l'expérience au niveau 9");
  const g2 = new Game(freshLocked()); g2.S.lvl = 13;
  assert.ok(!find(g2, "xp"), "plus d'astuce de l'expérience au niveau 13");
  const g3 = new Game(freshLocked()); g3.S.tabsOpen = { ...(g3.S.tabsOpen || {}), shop: true }; g3.R.manualSells = 3;
  const h = find(g3, "bulksell");
  assert.ok(h && h.sec === "unlocks", "astuce de la vente groupée, vers les Déblocages");
  const g4 = new Game(freshLocked()); g4.S.tabsOpen = { ...(g4.S.tabsOpen || {}), shop: true }; g4.S.unlocks = { bulkEquip: true }; g4.R.manualSells = 3;
  assert.ok(!find(g4, "bulksell"), "Œil du connaisseur déjà acheté : pas d'astuce");
});
test("élite Colossale (it. 1617) : 120 % de vie en plus, coups 40 % plus lents, attaque inchangée", () => {
  const g = new Game(freshState());
  const base = { hp: 1000, max: 1000, atk: 50, interval: 1, affix: "colossal" };
  const m = { ...base }; g.applyAffix(m);
  assert.equal(m.max, 2200); assert.equal(m.hp, 2200);
  assert.ok(Math.abs(m.interval - 1.4) < 1e-9, "coups espacés");
  assert.equal(m.atk, 50, "attaque inchangée");
});
test("astuce du filtre du Journal (it. 1833) : journal bien rempli, case pas encore cochée", () => {
  const find = (gg, id) => { for (let i = 0; i < 40; i++) { const h = nextHint(gg); if (!h) return null; if (h.id === id) return h; markHint(gg, h.key); } return null; };
  const mk = (kills, imp) => { const g = new Game(freshLocked()); g.S.tabsOpen = { ...(g.S.tabsOpen || {}), stats: true }; g.S.stats.kills = kills; g.S.settings.logImportant = imp; return g; };
  const h = find(mk(2500, false), "logimp");
  assert.ok(h && h.tab === "stats" && h.sec === "log", "astuce vers Statistiques > Journal");
  assert.ok(!find(mk(500, false), "logimp"), "journal encore court : pas d'astuce");
  assert.ok(!find(mk(2500, true), "logimp"), "case déjà cochée : pas d'astuce");
});
test("lieutenants du Briseur (it. 1847) : chacun a son propre dessin, complet, repris par son écho", () => {
  const ids = new Set();
  for (const b of [...M_relics_js.MAJOR_BOSSES, ...M_relics_js.ECHO_BOSSES]) {
    const A = MAJOR_ART_1847[b.art];
    assert.ok(A, b.id + " : dessin " + b.art);
    ids.add(b.art);
    assert.equal(A.frames.length, 2, b.art + " : deux images");
    for (const fr of A.frames) {
      assert.equal(fr.length, 13, b.art + " : 13 rangées");
      for (const row of fr) { assert.equal(row.length, 14, b.art + " : 14 colonnes"); for (const ch of row) assert.ok(ch === "." || A.pal[ch], b.art + " : couleur " + ch); }
    }
  }
  assert.equal(ids.size, 3, "trois dessins différents");
});
test("pouvoirs uniques (it. 1849) : un par lieutenant et pour le Briseur, aucun boss ordinaire ne les a, le Briseur le plus dur", () => {
  const U = { 50: "chains", 100: "ashes", 150: "eclipse", 200: "shards", 250: "chains", 300: "ashes", 350: "eclipse" };
  for (const z in U) assert.ok(M_bosses_1849.bossMechanics(+z).includes(U[z]), "zone " + z + " : " + U[z]);
  for (let z = 1; z <= 400; z++) if (!U[z]) for (const id of Object.values(U)) assert.ok(!M_bosses_1849.bossMechanics(z).includes(id), "zone " + z + " ne doit pas avoir " + id);
  for (const id of Object.values(U)) assert.ok(M_bosses_1849.BOSS_MECHANICS[id], id + " décrit");
  for (const b of M_relics_js.MAJOR_BOSSES) { assert.ok(FINAL_BOSS.hp > b.hp && FINAL_BOSS.atk > b.atk, "Briseur plus dur que " + b.id); }
});
test("vie des monstres en attente (it. 1850) : chacun bouge selon sa nature, se fige face au héros qui arrive", () => {
  assert.equal(natureOf1850("slime", false), "hop"); assert.equal(natureOf1850("bat", true), "fly"); assert.equal(natureOf1850("mimic", false), "statue");
  assert.equal(natureOf1850("orc", false), "wander"); assert.equal(natureOf1850("rat", false), "skitter");
  let moved = 0, maxDx = 0;
  for (const nat of ["wander", "skitter", "hop", "fly", "still"]) for (let t = 0; t < 30; t += 0.25) {
    const o = lifeOffset1850(nat, lifeSeed1850(2, 3), t, 999);
    assert.ok(Number.isFinite(o.dx) && Number.isFinite(o.dy) && Math.abs(o.face) === 1, nat);
    maxDx = Math.max(maxDx, Math.abs(o.dx)); if (Math.abs(o.dx) > 3 || Math.abs(o.dy) > 3) moved++;
    // héros tout près : en place, tourné vers lui
    const a = lifeOffset1850(nat, lifeSeed1850(2, 3), t, 40);
    assert.equal(a.dx, 0, nat + " en alerte : à sa place"); assert.equal(a.face, 1, nat + " en alerte : face au héros");
  }
  assert.ok(moved > 100, "ils bougent : " + moved); assert.ok(maxDx <= 31, "pas trop loin de leur place : " + maxDx);
  // (it. 1883) le boss respire (balancement de 3 px au plus) mais garde sa place
  for (let t = 0; t < 20; t += 0.5) { const b = lifeOffset1850("wander", 0.3, t, 999, true); assert.ok(Math.abs(b.dx) <= 3 && b.dy === 0, "le boss garde sa place"); }
  for (let t = 0; t < 20; t += 0.5) { const m = lifeOffset1850("statue", 0.3, t, 999); assert.ok(m.dx === 0 && m.dy === 0, "la mimique ne bouge pas"); }
  // (it. 1916) tout près du héros, elle frissonne de temps en temps (et jamais plus d'un pixel du dessin, 3 px)
  { let shiv = 0; for (let t = 0; t < 20; t += 0.05) { const m = lifeOffset1850("statue", 0.3, t, 30); if (m.dx || m.dy) { shiv++; assert.ok(Math.abs(m.dx) <= 3 && Math.abs(m.dy) <= 3); } } assert.ok(shiv > 5 && shiv < 120, "frissons de la mimique : " + shiv); }
});
test("séries de monstres (it. 1852) : 7 à 13 monstres, 10 en moyenne ; jamais plus courte que le compte déjà fait", () => {
  const g = new Game(freshState()); let sum = 0, mn = 99, mx = 0; const N = 3000;
  for (let i = 0; i < N; i++) { g.R.lineupZone = 0; const n = g.lineup().length; sum += n; mn = Math.min(mn, n); mx = Math.max(mx, n); }
  assert.ok(mn >= 7 && mx <= 13 && mn < 9 && mx > 11, mn + "-" + mx);
  assert.ok(Math.abs(sum / N - 10) < 0.15, "moyenne " + sum / N);
  for (let i = 0; i < 200; i++) { g.S.kills = 12; g.R.lineupZone = 0; assert.ok(g.lineup().length >= 12, "série rechargée en cours de zone"); }
});
test("compétences des monstres (it. 1854) : chacune est jouée, a son mot, son son et sa traduction", () => {
  const rd = (f) => fs.readFileSync(new URL("../src/renderer/" + f, import.meta.url), "utf8");
  const game = rd("game/game.js"), strip = rd("render/strip.js"), sound = rd("render/sound.js"), self = fs.readFileSync(new URL("../src/main/selftest.js", import.meta.url), "utf8");
  const ids = new Set(Object.values(MON_SKILLS_1854).map((k) => k.id));
  for (const id of ids) {
    assert.ok(game.includes(`case "${id}":`), id + " : joué dans monSkillTick");
    assert.ok(new RegExp(`\\b${id}: tx\\(`).test(strip), id + " : mot sur la bande");
    assert.ok(sound.includes(`case "${id}":`), id + " : son");
    assert.ok(self.includes(`"${id}"`), id + " : son rendu par l'autotest");
  }
  const keep = getLang();
  try { setLang("en"); for (const k of Object.values(MON_SKILLS_1854)) { assert.notEqual(tT(k.desc), k.desc, k.desc + " traduit"); } } finally { setLang(keep); }
  assert.equal(monSkillOf1854("bat_vampire").drain, 0.5, "le vampire a sa propre version");
  assert.equal(monSkillOf1854("mush_venom").el, "poison", "le champignard vénéneux empoisonne");
  // compensation (it. 1854) : un coup en plus baisse l'attaque, un étourdissement baisse les PV
  const m1 = { atk: 100, hp: 1000, max: 1000, interval: 1 }; skillBalance1854(m1, monSkillOf1854("slime"));
  assert.ok(Math.abs(m1.atk * (1 + 1.4 / 6) - 100) < 1e-9 && m1.hp === 1000, "gluant : attaque compensée");
  const m2 = { atk: 100, hp: 1000, max: 1000, interval: 1 }; skillBalance1854(m2, monSkillOf1854("mush"));
  assert.ok(m2.atk === 100 && m2.hp === Math.round(1000 * (1 - 0.8 / 7)), "champignard : PV compensés");
});
test("squelettes (it. 1855) : abattus une fois, ils se reforment avec 30 % de leurs PV ; la seconde fois, ils tombent", () => {
  const g = new Game(freshState()); g.S.zone = 3; g.S.kills = 0; g.R.lineupZone = 0; const L = g.lineup(); L[0] = { type: "skel", elite: false };
  g.R.mon = g.makeMonster(false); g.R.mode = "fight"; const m = g.R.mon, k0 = g.S.stats.kills;
  assert.equal(m.skill.id, "reassemble");
  let seen = 0; g.on("monSkill", ({ id }) => { if (id === "reassemble") seen++; });
  m.hp = 0; g.killMonster();
  assert.ok(g.R.mon === m && Math.abs(m.hp - m.max * 0.3) < 1e-6 && m.stunT > 0 && seen === 1, "relevé");
  assert.equal(g.S.stats.kills, k0, "pas encore compté");
  m.hp = 0; g.killMonster();
  assert.ok(g.R.mon !== m && g.S.stats.kills === k0 + 1 && seen === 1, "vaincu pour de bon");
});
test("compétences des monstres (it. 1865) : toutes les sortes en ont une (sauf le gobelin doré et Poupouce) ; le bandit rend l'or volé", () => {
  const missing = Object.keys(MONSTERS).filter((k) => k !== "goblin" && k !== "poupouce" && !monSkillOf1854(k));
  assert.deepEqual(missing, [], "sans compétence : " + missing.join(", "));
  const g = new Game(freshState()); g.S.zone = 11; g.S.kills = 0; g.R.lineupZone = 0; const L = g.lineup(); L[0] = { type: "bandit", elite: false };
  g.S.gold = 1e6; g.R.mon = g.makeMonster(false); g.R.mode = "fight"; const m = g.R.mon; m.skillT = 0; g.R.hp = 1e12;
  const hs = g.stats(); g.monSkillTick(m, hs, 0.01);
  assert.ok(m.stolen > 0 && g.S.gold === 1e6 - m.stolen, "or volé : " + m.stolen);
  const before = g.S.gold, total0 = g.S.stats.goldTotal || 0; m.hp = 0; g.killMonster();
  const earned = (g.S.stats.goldTotal || 0) - total0;
  assert.ok(Math.abs(g.S.gold - before - earned - m.stolen) < 1e-6, "l'or volé revient, en plus du butin (pas compté comme gagné)");
});
test("astuce des compétences des monstres (it. 1887) : après trois compétences vues, onglet Bestiaire ouvert", () => {
  const find = (gg, id) => { for (let i = 0; i < 40; i++) { const h = nextHint(gg); if (!h) return null; if (h.id === id) return h; markHint(gg, h.key); } return null; };
  const mk = (n) => { const g = new Game(freshLocked()); g.S.tabsOpen = { ...(g.S.tabsOpen || {}), bestiary: true }; g.R.skillsSeen = n; return g; };
  assert.ok(find(mk(3), "monskills"), "trois vues : l'astuce");
  assert.ok(!find(mk(1), "monskills"), "une seule : pas encore");
});
test("succès presque obtenus (it. 2294-2296) : du plus avancé au moins avancé, ni obtenus ni sous le seuil ; astuce à 90 %", () => {
  const near = M_achievements_js.nearAchievements;
  const g = new Game(freshState()); g.S.stats.potionsUsed = 48; g.S.stats.kills = 600;
  const ids = near(g.S).map(([id]) => id);
  assert.ok(ids.includes("POTIONS_50") && ids.includes("KILLS_1000"), "Alchimiste 96 %, Mille victoires 60 % : " + ids.join(","));
  assert.ok(ids.indexOf("POTIONS_50") < ids.indexOf("KILLS_1000"), "le plus avancé d'abord");
  assert.ok(!near(g.S, 0.9).some(([id]) => id === "KILLS_1000"), "60 % : sous le seuil de 90 %");
  g.S.stats.potionsUsed = 50; assert.ok(!near(g.S).some(([id]) => id === "POTIONS_50"), "obtenu : plus « presque »");
  g.S.stats.potionsUsed = 46; g.S.best = g.S.zone = 60; g.S.tabsOpen = { ...(g.S.tabsOpen || {}), stats: true };
  g.S.settings.hints = Object.fromEntries(M_hints_js.HINTS.filter((x) => x.id !== "achnear").map((x) => [x.id, true]));
  const h = nextHint(g); assert.ok(h && h.id === "achnear" && h.tab === "stats" && h.sec === "ach", "astuce à 92 % : " + (h && h.id));
  g.S.stats.potionsUsed = 40; const h2 = nextHint(g); assert.ok(!h2 || h2.id !== "achnear", "80 % : pas d'astuce");
});
test("Carnet de route (it. 2322) : un palier de niveau n'est noté qu'une fois, même après une ascension", () => {
  const g = new Game(freshState()); g.S.journey = [];
  g.noteLevels(1, 30); const n1 = g.S.journey.filter((e) => e.k === "lvl").length;
  assert.equal(n1, 2, "niveaux 10 et 25");
  g.noteLevels(1, 60); assert.deepEqual(g.S.journey.filter((e) => e.k === "lvl").map((e) => e.v), [10, 25, 50], "après l'ascension : seul 50 s'ajoute");
});
test("familier au niveau maximum (it. 4105) : fêté une seule fois, au passage du niveau 10", () => {
  const g = new Game(freshState()); const got = [];
  g.on("petMax", ({ pet }) => got.push(pet.id));
  const id = Object.keys(g.S.pets.owned)[0] || "cat";
  g.S.pets.owned[id] ||= { lvl: 1, xp: 0 }; g.S.pets.owned[id].lvl = PET_MAX_LVL - 2; g.S.pets.owned[id].xp = 0;
  g.petAddXp(id, 1e12);
  assert.equal(g.S.pets.owned[id].lvl, PET_MAX_LVL);
  assert.deepEqual(got, [id], "une fois, en passant de 9 à 10");
  g.petAddXp(id, 1e12); assert.equal(got.length, 1, "déjà au maximum : rien");
  assert.equal(g.S.log.filter((l) => /max level/.test(typeof l === "string" ? l : l.t || l.text || JSON.stringify(l))).length, 1, "(it. 4129) une ligne du Journal avec le bonus");
  assert.equal((g.S.journey || []).filter((e) => e.k === "petmax").length, 1, "(it. 4140) une étape du Carnet");
  const other = Object.keys(M_pets_js.PET_INDEX).find((k) => k !== id); g.S.pets.owned[other] = { lvl: PET_MAX_LVL - 1, xp: 0 }; g.petAddXp(other, 1e12);
  assert.equal((g.S.journey || []).filter((e) => e.k === "petmax").length, 1, "le premier seulement");
  assert.equal(journeyText({ k: "petmax", v: id }).length > 0, true);
});
test("Carnet de route (it. 4097) : les grands paliers de victoires y sont notés, pas les petits", () => {
  const g = new Game(freshState()); g.S.journey = [];
  const kill = () => { g.R.mon = g.makeMonster(false); g.R.mon.boss = false; g.R.mode = "fight"; g.killMonster(); };
  for (const n of [500, 1000, 1001, 2500, 10000]) { g.S.stats.kills = n - 1; kill(); }
  assert.deepEqual(g.S.journey.filter((e) => e.k === "kills").map((e) => e.v), [1000, 10000]);
  assert(JOURNEY_KILLS.every((n) => M_events_js.KILL_STEPS.includes(n)), "chaque palier du carnet est une victoire ronde fêtée (KILL_STEPS)");
  assert.equal(journeyText({ k: "kills", v: 10000 }), "10,000 victories in total", "texte (langue des tests : anglais)");
  assert.equal(journeyText({ k: "kills", v: "abc" }), "", "valeur abîmée : ligne ignorée");
});
test("Carnet de route (it. 4117) : un palier de victoires franchi pendant l'absence est noté (et figure dans les étapes du résumé)", () => {
  const g = new Game(freshState()); g.S.zone = g.S.best = 20; g.S.lvl = 60; g.invalidateStats(); g.S.journey = [];
  g.S.stats.kills = 9999;
  const sum = g.applyOffline(3600);
  assert.ok(g.S.stats.kills > 10000, "des victoires pendant l'absence");
  assert.deepEqual(g.S.journey.filter((e) => e.k === "kills").map((e) => e.v), [10000]);
  assert.ok(sum.steps.some((e) => e.k === "kills" && e.v === 10000), "dans les étapes du résumé");
});
test("Carnet de route (it. 4174) : le premier champion vaincu est noté, une seule fois", () => {
  const g = new Game(freshState()); g.S.journey = []; g.S.stats.champions = 0;
  const kill = () => { g.R.mon = g.makeMonster(false); g.R.mon.boss = false; g.R.mon.champion = true; g.R.mode = "fight"; g.killMonster(); };
  kill(); kill();
  assert.equal(g.S.journey.filter((e) => e.k === "champ").length, 1);
  assert.ok(journeyText({ k: "champ" }).length > 0);
});
test("Carnet de route (it. 4178) : le premier coffre doré est noté, une seule fois", () => {
  const g = new Game(freshState()); g.S.journey = []; g.S.stats.goldenChests = 0;
  g.openChest({ golden: true }); g.openChest({ golden: true });
  assert.equal(g.S.journey.filter((e) => e.k === "golden").length, 1);
  assert.ok(journeyText({ k: "golden" }).length > 0);
});
test("Carnet de route (it. 4179) : le premier Double prodige est noté, une seule fois", () => {
  const g = new Game(freshState()); g.S.journey = []; g.S.stats.eventCombos = 0;
  g.eventCombo(["goldrain", "frenzy"]); g.eventCombo(["goldrain", "frenzy"]);
  assert.equal(g.S.journey.filter((e) => e.k === "combo").length, 1);
  assert.ok(journeyText({ k: "combo" }).length > 0);
});
test("défi de la semaine (it. 4214-4216) : semaine du lundi, même défi toute la semaine, état tolérant, plafonné", () => {
  assert.equal(weekKey("2026-12-04"), "2026-11-30"); assert.equal(weekKey("2026-11-30"), "2026-11-30"); assert.equal(weekKey("2026-12-06"), "2026-11-30");
  assert.equal(weekKey("2026-12-07"), "2026-12-07"); assert.equal(weekKey("??"), null);
  assert.equal(weeklyFor("2026-12-01").id, weeklyFor("2026-12-06").id);
  // tirages déjà vécus : jamais changés par un ajout (toujours AJOUTER à la fin de WEEKLY)
  assert.equal(weeklyFor("2026-01-05").id, "goblins"); assert.equal(weeklyFor("2026-11-30").id, "shimmers");
  // (it. 4246) tirage par réservoir : les ajouts apparaissent, la semaine du 7/12 est la première des pulvérisations
  assert.equal(weeklyFor("2026-12-07").id, "smashes");
  const seen = new Set(); for (let i = 0; i < 104; i++) seen.add(weeklyFor(new Date(Date.UTC(2026, 0, 5) + i * 7 * 864e5).toISOString().slice(0, 10)).id);
  assert.equal(seen.size, WEEKLY.length, "chaque défi tombe au moins une fois en deux ans");
  for (const bad of [null, 3, "x", { key: "2026-12-07", n: "abc" }, { key: "2026-12-07", n: -4, done: "oui" }, { key: "2026-12-07", n: Infinity }]) {
    const S = { weekly: bad }; const w = weeklyState(S, "2026-12-08");
    assert.ok(w && Number.isInteger(w.n) && w.n >= 0 && typeof w.done === "boolean", JSON.stringify(bad));
  }
  const day = "2026-12-04", def = weeklyFor(day), S = {};
  assert.equal(weeklyProgress(S, day, "inconnu", 5), false);
  assert.equal(weeklyProgress(S, day, def.kind, def.goal - 1), false);
  assert.equal(weeklyProgress(S, day, def.kind, 5), true);
  assert.equal(weeklyProgress(S, day, def.kind, 1), false); assert.equal(S.weekly.n, def.goal);
  weeklyState(S, "2026-12-08"); assert.equal(S.weekly.n, 0); assert.equal(S.weekly.done, false);
  // (it. 4219) au-delà de l'objectif (sauvegarde abîmée) : ramené à l'objectif, compté comme accompli
  S.weekly = { key: weekKey(day), n: 1e9, done: false }; weeklyState(S, day); assert.equal(S.weekly.n, def.goal); assert.equal(S.weekly.done, true);
  assert.ok(WEEKLY.every((w) => w.goal > 0 && w.kind && w.name.includes("{0}")));
  // (it. 4250) prochain lundi minuit : vendredi midi → 2 jours et demi ; dimanche 23 h → 1 h ; lundi 0 h 30 → presque 7 jours
  assert.equal(weeklyNextIn(new Date(2026, 11, 4, 12).getTime()), 2.5 * 86400);
  assert.equal(weeklyNextIn(new Date(2026, 11, 6, 23).getTime()), 3600);
  assert.equal(weeklyNextIn(new Date(2026, 11, 7, 0, 30).getTime()), 7 * 86400 - 1800);
});
test("défi de la semaine (it. 4215) : questProgress le fait avancer, coffre doré une fois, gardé à l'ascension", () => {
  const g = new Game(freshState()); const def = weeklyFor(localDayOf(Date.now()));
  const done = []; g.on("weeklyDone", (e) => done.push(e));
  const chests0 = +g.S.stats.chests || 0;
  g.questProgress(def.kind, def.goal - 1); assert.equal(done.length, 0);
  g.S.zone = g.S.best = 40; assert.ok(g.ascend()); assert.equal(g.S.weekly.n, def.goal - 1, "gardé à l'ascension");
  g.questProgress(def.kind, 3); g.questProgress(def.kind, 3);
  assert.equal(done.length, 1); assert.equal(g.S.weekly.done, true);
  assert.ok((+g.S.stats.chests || 0) > chests0, "coffre ouvert");
  // (it. 4257) le nouveau défi est annoncé une fois, à la première progression de la semaine
  assert.equal(g.S.log.filter((l) => String(l.t ?? l.text ?? l).startsWith(tT("Nouveau défi de la semaine : {0}", { 0: "" }).trim())).length, 1, "annoncé une fois");
  // (it. 4234) à mi-chemin : une fois, avant la fin (le premier appel a franchi la moitié)
  assert.equal(g.S.log.filter((l) => String(l.t ?? l.text ?? l) === tT("Défi de la semaine : à mi-chemin !")).length, 1, "mi-chemin noté une fois");
  // (it. 4236) le premier défi accompli entre au Carnet de route, une seule fois
  assert.equal(g.S.journey.filter((e) => e.k === "weekly").length, 1); assert.ok(journeyText({ k: "weekly" }).length > 0);
  // (it. 4232) succès Défi relevé et Un mois de défis
  assert.equal(+g.S.stats.weeklies, 1); assert.ok(reachedAchievements(g.S).includes("WEEKLY_1")); assert.ok(!reachedAchievements(g.S).includes("WEEKLY_4"));
  assert.deepEqual(ACH_PROGRESS.WEEKLY_4(g.S), [1, 4]); g.S.stats.weeklies = 4; assert.ok(reachedAchievements(g.S).includes("WEEKLY_4"));
  // (it. 4263) série : la semaine d'avant accomplie → 2 semaines, deux coffres dorés de plus que le premier ? un seul en plus
  { const g3 = new Game(freshState()), d3 = localDayOf(Date.now());
    g3.S.stats.weeklyLast = weekKey(localDayOf(Date.now() - 7 * 86400000)); g3.S.stats.weeklyStreak = 1;
    const c3 = +g3.S.stats.chests || 0; g3.weeklyDone();
    assert.equal(g3.S.stats.weeklyStreak, 2); assert.equal(g3.S.stats.weeklyLast, weekKey(d3)); assert.equal((+g3.S.stats.chests || 0) - c3, 2, "coffre + 1 de série");
    const g4 = new Game(freshState()); g4.S.stats.weeklyLast = "2020-01-06"; g4.S.stats.weeklyStreak = 7; g4.weeklyDone(); assert.equal(g4.S.stats.weeklyStreak, 1, "série rompue"); }
  // (it. 4229) accompli pendant l'absence : le coffre, pas la fête
  const g2 = new Game(freshState()), done2 = []; g2.on("weeklyDone", (e) => done2.push(e));
  const c2 = +g2.S.stats.chests || 0; g2._offline = true; g2.questProgress(def.kind, def.goal); g2._offline = false;
  assert.equal(done2.length, 0); assert.equal(g2.S.weekly.done, true); assert.ok((+g2.S.stats.chests || 0) > c2);
});
test("grand graphe allégé (it. 2332) : une ancienne sauvegarde garde ses nœuds encore reliés, les autres repartent", () => {
  const old = ["force-gate", "force-v2-0", "force-v2-1", "force-v2-17", "force-v2-29", "force-r0", "force-r1", "vitality-v0-3", "inconnu"];
  const kept = sanitizeOuter(old);
  assert.deepEqual(kept.slice(0, 3), ["force-gate", "force-v2-0", "force-v2-1"], "début de voie gardé, dans l'ordre");
  assert(!kept.includes("force-v2-17") && !kept.includes("force-v2-29"), "nœuds des voies de 30 disparus");
  assert(!kept.includes("force-r0") && !kept.includes("force-r1"), "anneau coupé de la voie (ses nœuds 2 à 9 manquent) : retiré");
  assert(!kept.includes("vitality-v0-3"), "voie d'une région sans sa porte : retirée");
  const S = freshState(); S.lvl = 2000; S.skills.order = Object.keys(SKILL_TREE.nodes).filter((id) => id !== "root"); S.skills.outer = old;
  const m = migrate(JSON.parse(JSON.stringify(S)));
  assert.deepEqual(m.skills.outer, kept, "appliqué au chargement");
  assert.equal(graphPointsFree(m), graphPointsTotal(m) - kept.length, "les points des nœuds retirés redeviennent libres");
  // (it. 2405) l'annonce « grand graphe complet » reviendra une fois le graphe de nouveau rempli
  const S2 = JSON.parse(JSON.stringify(S)); S2.skills.graphFullSeen = true;
  assert.equal(migrate(S2).skills.graphFullSeen, false, "graphe incomplet après nettoyage : annonce rendue");
  const full = JSON.parse(fs.readFileSync(new URL("./fixtures/endgame-save.json", import.meta.url), "utf8")); full.skills.graphFullSeen = true;
  assert.equal(migrate(full).skills.graphFullSeen, true, "graphe toujours complet : l'annonce reste vue");
});
test("couleurs du panneau (it. 2483-2484) : texte et raretés à 3:1 au moins sur le fond, dans les deux thèmes", () => {
  const css = fs.readFileSync(new URL("../src/renderer/styles.css", import.meta.url), "utf8");
  const L = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const ratio = (a, b) => { const x = L(a), y = L(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  // premier bloc de jetons (thème clair) puis le bloc sombre (« prefers-color-scheme: dark »)
  const blocks = css.split(/@media \(prefers-color-scheme: dark\)/);
  for (const [name, blk] of [["clair", blocks[0]], ["sombre", blocks[1]]]) {
    const tok = Object.fromEntries([...blk.matchAll(/--(bg|panel|ink|muted|good|bad|accent|r[0-4]): (#[0-9a-fA-F]{6})/g)].map((m) => [m[1], m[2]]));
    assert(tok.panel && tok.bg, "fonds trouvés (" + name + ")");
    // les cartes ont un fond entre --panel et --bg : les deux sont mesurés (pire cas ; it. 2482 : 2,9:1 sur une carte de la Boutique)
    for (const k of ["ink", "muted", "good", "bad", "accent", "r0", "r1", "r2", "r3", "r4"]) for (const f of ["panel", "bg"]) {
      assert(tok[k], k + " défini (" + name + ")");
      assert(ratio(tok[k], tok[f]) >= 3, `${k} ${tok[k]} sur --${f} ${tok[f]} (${name}) : ${ratio(tok[k], tok[f]).toFixed(2)} < 3`);
    }
  }
});
test("absence d'un héros à bonus de coffres : plafond entier, pas de plantage (it. 2978)", () => {
  // Partie d'une semaine ramenée en zone 200 (≈ 58 000 victoires en 16 h : le plafond de coffres est atteint). Ce plafond vaut
  // 3 × le bonus de coffres, un nombre décimal (≈ 4,998 ici) : Array(4.998) plantait applyOffline (it. 2944 ; vérifié sur l'ancien code)
  const o = JSON.parse(fs.readFileSync(new URL("./fixtures/week-save.json", import.meta.url), "utf8"));
  o.zone = 200;
  const g = new Game(migrate(o));
  const r = g.applyOffline(3600 * 16);
  assert(r.kills > 10000, "assez de victoires pour atteindre le plafond : " + r.kills);
  assert(Number.isInteger(r.chests) && r.chests >= 3, "coffres : nombre entier, au plafond : " + r.chests);
});
console.log(`\n${pass} tests réussis`);
