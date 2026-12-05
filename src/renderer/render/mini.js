// Mode mini : petit encart près de l'horloge. Le héros à gauche, le monstre
// qui approche puis se bat, et à droite niveau / or / zone.
import { isQuestTarget } from "../game/quests.js";
import { TAB_GATES, tabOpen } from "../game/tabs.js";
import { CHRONICLES, isFinalZone } from "../game/story.js";
import { t as tx, txn, fsp, colon, csep, wsp, tr } from "../i18n/index.js";
import { itemName } from "../i18n/data.js";
import { todoLabel } from "../ui/todo.js";
import { SETS } from "../game/sets.js";
import { EVENTS, PERFECT_BOSS, surgeHud, surgeGap, goldenChestIn } from "../game/events.js";
import { PIXEL as P } from "./art.js";
import { majorBoss, ECHO_OUTLINE, RELICS, RELIC_MAX_LV } from "../game/relics.js";
import { buildSpriteSet, buildHeroSprites, outlinedFrames, glowFrames, isDarkSprite } from "./sprites.js";
import { heroVisual, visualKey } from "./equipvis.js";
import { fmt, fmtFull, fmtShort, uS, uMin, durText, listJoin, unit, fmtRound } from "../game/format.js";
import { SHIMMER_BONUS } from "../game/bestiary.js";
import { CONSUMABLES } from "../game/shop.js";
import { xpNeed } from "../game/rules.js";
import { nearAchievements, ACHIEVEMENTS, ACH_PROGRESS } from "../game/achievements.js";
import { nextUnlock, unlockAvailable, recordZone } from "../game/unlocks.js";
import { SPELL_INDEX, SPELL_MAX } from "../game/spells.js";
import { spellIconURL, relicIconURL } from "./shopart.js";
import { mark, el, makeCanvas, sizeCanvas, drawBackdrop, Actor, Bar } from "./dom.js";
import { SPAWN_DIST, ELITE_AFFIXES } from "../game/data.js"; // (it. 2071) combattant venu de la place d'attente
import { agreeDefeated, BOSS_MECHANICS } from "../game/bosses.js"; // (it. 966) accord du « enfin vaincu »
import { isRanged } from "../game/classes.js";
import { activeDayMod, dayModFor, DAY_MODS } from "../game/daymods.js";
import { dayModNotes } from "../ui/daymodnotes.js";
import { weeklyFor, weekKey, localDayOf, WEEKLY } from "../game/weekly.js";
import { stuckTipsText } from "../ui/stucktips.js";

export const MINI_H = 64;
const SCENE_W = 212, GROUND = 58, HERO_X = 8, CONTACT = 44;

export class MiniRenderer {
  constructor(container, game) {
    this.root = container;
    this.game = game;
    this.dpr = 0; this.cssDpr = 1;
    this.lunge = 0; this.flash = 0; this.monHit = 0;
    this.lastDraw = 0; this.sceneKey = ""; this.infoKey = "";
    this.scene = el("div", "mini-scene", container);
    this.base = makeCanvas(this.scene, "layer base", false);
    this.stage = el("div", "stage", this.scene);
    this.info = el("div", "mini-info", container);
    this.lvl = el("div", "mini-lvl", this.info);
    this.gold = el("div", "mini-gold", this.info);
    this.zone = el("div", "mini-zone", this.info);
    this.hintDot = el("div", "minihint", this.info); // un conseil attend : un clic agrandit l'encart et l'affiche
    this.hintDot.textContent = "💡";
    this.hintDot.hidden = true;
    this.xp = el("i", "", el("div", "mini-xp", this.info)); // barre d'expérience fine
    this.goalWrap = el("div", "mini-goal", this.info); // progression vers le prochain déblocage
    this.goal = el("i", "", this.goalWrap);
    this.xpW = -1;
    this.monActor = null; this.monRef = null;
    game.on("heroAttack", () => { this.lunge = 0.15; this.monHit = 0.12; });
    game.on("heroHurt", () => { this.flash = 0.12; });
    // Sort (demande D) : son icône apparaît brièvement au-dessus du héros (effet léger, le mode mini est petit).
    game.on("spell", ({ id }) => {
      const sp = SPELL_INDEX[id]; if (!sp || !this.stage || !this.stage.isConnected) return;
      const im = el("img", "minispell", this.stage); im.src = spellIconURL(sp.tpl, sp.color, 2, sp.fx?.[0]); im.alt = ""; // (it. 2435) décor : ignoré des lecteurs d'écran
      im.style.transform = `translate3d(${HERO_X + 22}px,14px,0)`;
      // (it. 1064) monte et s'efface dans draw() : l'animation CSS (margin-top) remettait la page en forme à chaque image
      // et faisait repeindre le mode mini au rythme du compositeur
      (this.spellIcons ||= []).push({ im, t: 0 });
      if (this.spellIcons.length > 6) this.spellIcons.shift().im.remove();
    });
    game.on("tap", () => { this.monHit = 0.12; });
    // (it. 1873) compétences des monstres en mode mini : une version réduite du geste de la bande (il se tasse pendant
    // l'annonce, puis s'élance vers le héros) ; caché ou intangible : à demi effacé, comme sur la bande
    game.on("monSkill", ({ phase }) => { this.mfx = { phase, t: 0, d: phase === "tell" ? 0.5 : 0.4 }; });
    // Moments marquants, sobres : un liseré doré et un mot sur la scène pendant quelques secondes, une seule fois.
    this.moment = el("div", "minimoment", this.scene);
    this.moment.hidden = true;
    game.on("loot", ({ item }) => { if (item && item.r >= 4) this.showMoment("★ " + tx("Légendaire") + fsp() + "!", itemName(item)); });
    game.on("chest", ({ gold, golden, nextGolden } = {}) => {
      if (golden) this.showMoment("✦ " + tx("Coffre doré ! +{0} or", { 0: fmt(gold) })); // (it. 3664)
      if (nextGolden) this.showMoment("✦ " + tx("Le prochain coffre sera doré !")); // (it. 3728) annonce du coffre doré garanti
    });
    game.on("shimmer", ({ mon, first }) => this.showMoment("✦ " + (first ? tx("Monstre chatoyant : {0} rejoint la collection !", { 0: (mon && (mon.name || mon.type)) || "" }) : tx("Monstre chatoyant vaincu : dix fois l’or !")))); // (it. 3686)
    // (it. 3747) élite recherchée par une quête « Vaincre N élites X » en cours : annoncée aussi en mode mini (it. 3746 pour la bande)
    game.on("spawn", (m) => { if (isQuestTarget(game.S, m)) this.showMoment("🎯 " + tx("Cible de quête !")); });
    // (it. 4047) Héraut : l'événement qu'il annonce (sur la bande, c'est la réplique du héros)
    game.on("spawn", (m) => { if (m && m.affix === "herald" && ELITE_AFFIXES.herald && EVENTS[m.heraldEv]) this.showMoment("✨ " + ELITE_AFFIXES.herald.name + colon() + EVENTS[m.heraldEv].name, EVENTS[m.heraldEv].text); });
    game.on("shimmer", ({ first }) => { if (first) this.showMoment("✦ " + tx("+{0} d’or pour toujours", { 0: SHIMMER_BONUS.gold + unit("%") })); }); // (it. 3740) son bonus permanent
    game.on("expedition", (o) => { if (o && o.find && o.pet) this.showMoment("🐾 " + tx("Trouvaille ! {0} rapporte un trésor : +{1} or", { 0: o.pet.name, 1: fmt(o.gold) })); }); // (it. 3683)
    game.on("setBonus", ({ id, n }) => { if (SETS[id]) this.showMoment("◆ " + tx("{0} : bonus {1} pièces !", { 0: SETS[id].name, 1: n })); });
    game.on("bossNemesis", ({ name, fem, gender }) => this.showMoment(agreeDefeated(tx(fem ? "{0} enfin vaincue !" : "{0} enfin vaincu !", { 0: name }), gender)));
    game.on("event", ({ id }) => { const ev = EVENTS[id]; if (ev) this.showMoment(ev.name + fsp() + "!", ev.text); });
    game.on("eventCombo", ({ n, extra }) => this.showMoment("✦ " + (n >= 3 ? tx("Triple prodige !") : tx("Double prodige !")), "+" + uS(extra))); // (it. 4023, 4073)
    game.on("starbreaker", ({ first }) => { if (first) this.showMoment("✦ " + tx("Le Briseur d’Étoiles est vaincu")); });
    game.on("chronicle", ({ ids }) => { const c = CHRONICLES.find((x) => x.id === ids[0]); if (c) this.showMoment("📜 " + tx(c.title)); });
    // Onglet débloqué : la bulle de la bande n'est pas visible en mode mini, l'annonce passe par la scène.
    // (it. 3410) récompenses de la bande, aussi en mode mini : jackpot, palier de série (dès 25), record de coup
    // (it. 4302) victoire parfaite sur un boss : un moment aux paliers seulement
    game.on("perfectBoss", ({ n } = {}) => { if (PERFECT_BOSS.steps.includes(n)) this.showMoment("✦ " + txn(n, "{n} victoire parfaite sur un boss !|{n} victoires parfaites sur un boss !", { n: fmt(n) })); });
    game.on("jackpot", ({ gold }) => this.showMoment("✦ " + tx("JACKPOT ! +{0} or", { 0: fmt(gold) })));
    game.on("killStep", ({ n }) => this.showMoment("🏆 " + txn(n, "{n} victoire !|{n} victoires !", { n: fmtFull(n) }))); // (it. 3464)
    game.on("streak", ({ n }) => { if (n >= 25) this.showMoment("🔥 " + txn(n, "{n} victoire d’affilée !|{n} victoires d’affilée !", { n: fmt(n) })); });
    game.on("perfectItem", () => this.showMoment("✦ " + tx("Objet parfait !"))); // (it. 3458)
    // (it. 3608) Fugitif attrapé ; (it. 3655) monstre anéanti (≥ 100 fois ses PV, rare) : la bande le dit, le mode mini aussi
    game.on("kill", ({ mon, smash, over }) => { if (mon && mon.affix === "fugitive") this.showMoment("🎯 " + tx("Attrapé !")); else if (smash === 2) this.showMoment("💥 " + tx("Anéanti !") + " ×" + fmt(Math.round(over || 0))); });
    game.on("fleeSoon", () => this.showMoment("💨 " + tx("Il va filer !"))); // (it. 3607) Fugitif : 5 s avant sa fuite
    game.on("petMax", ({ pet }) => this.showMoment("🐾 " + tx("{0} atteint le niveau maximum !", { 0: pet.name }))); // (it. 4105)
    game.on("weeklyNew", ({ id }) => { const w = WEEKLY.find((x) => x.id === id); if (w) this.showMoment(tx("Nouveau défi de la semaine : {0}", { 0: tx(w.name, { 0: fmt(w.goal) }) })); }); // (it. 4257)
    game.on("weeklyHalf", () => this.showMoment(tx("Défi de la semaine : à mi-chemin !"))); // (it. 4234)
    game.on("weeklyNear", () => this.showMoment(tx("Défi de la semaine presque accompli !"))); // (it. 4406)
    game.on("weeklyDone", () => this.showMoment("🎁 " + tx("Défi de la semaine accompli ! Coffre doré."))); // (it. 4220 ; 🎁 depuis l’it. 4314 : 🗓 s’affichait en « 1 » dans une case)
    game.on("forgeMax", ({ name }) => this.showMoment("🔨 " + tx("Forge au maximum : {0} +10 !", { 0: name }))); // (it. 3580)
    // (it. 3568) record de déferlement battu : aussi en mode mini
    game.on("surgeEnd", ({ n, record }) => { if (record) this.showMoment("🏆 " + txn(n, "Record de déferlement : {n} zone d’affilée !|Record de déferlement : {n} zones d’affilée !", { n: fmt(n) })); });
    game.on("surge", ({ n }) => this.showMoment("⚡ " + txn(n, "Déferlement : {n} zone d’affilée !|Déferlement : {n} zones d’affilée !", { n: fmt(n) }))); // (it. 3490)
    game.on("caughtUp", ({ zone, time, prev }) => this.showMoment("⏱ " + (prev > 0 ? tx("Course précédente rattrapée : zone {0} en {1} (avant : {2}) !", { 0: zone, 1: durText(time), 2: durText(prev) }) : tx("Course précédente rattrapée : zone {0} en {1} !", { 0: zone, 1: durText(time) })))); // (it. 3498)
    game.on("bestiaryTier", ({ name, n }) => { if (n >= 100) this.showMoment("📖 " + tx("{0} × {1} !", { 0: name, 1: fmtFull(n) })); }); // (it. 3506)
    game.on("goldStep", ({ n }) => { if (n >= 1e6) this.showMoment("💰 " + tx("{0} d’or gagnés au total !", { 0: fmtRound(n) })); }); // (it. 3516)
    game.on("kill", ({ mon }) => { if (mon && mon.affix === "lavish" && ELITE_AFFIXES.lavish) this.showMoment("💰 " + ELITE_AFFIXES.lavish.name + fsp() + "!"); }); // (it. 3530) Prodigue vaincu
    // (it. 4034) Héraut vaincu : l'événement qu'il déclenche a son propre moment juste après
    game.on("powerNew", ({ name, n, total }) => this.showMoment("★ " + tx("Nouveau pouvoir : {0} ({1} / {2}) !", { 0: name, 1: n, 2: total }))); // (it. 3538)
    game.on("guildRank", ({ rank, name }) => this.showMoment("🛡 " + tx("Guilde : rang {0}, {1} !", { 0: rank + 1, 1: name }))); // (it. 3539)
    game.on("codexSlot", ({ name }) => this.showMoment("📚 " + tx("Collection d’objets : {0} au complet !", { 0: name }))); // (it. 3543)
    game.on("critChain", ({ n }) => this.showMoment("⚡ " + tx("Série de critiques record : ×{0} !", { 0: n })));
    // (it. 3987) moments forts fêtés seulement sur la bande (cinématique, bannière) : le mode mini les montre aussi
    game.on("relic", ({ id }) => { if (RELICS[id]) this.showMoment("✦ " + tx("Relique obtenue : {0} !", { 0: tx(RELICS[id].name) })); });
    // (it. 4107) relique renforcée (sur la bande : bannière depuis l'it. 608)
    game.on("relicUp", ({ id, lv }) => { if (RELICS[id]) this.showMoment("✦ " + (lv >= RELIC_MAX_LV ? tx("{0} : niveau maximum !", { 0: tx(RELICS[id].name) }) : tx("{0} : niveau {1} !", { 0: tx(RELICS[id].name), 1: lv }))); });
    // (it. 3988) quête accomplie et nouveau sort : seulement sur la bande jusqu'ici (nombre flottant, bannière)
    game.on("questDone", () => this.showMoment("📜 " + tx("Quête accomplie !")));
    game.on("egg", () => this.showMoment("🥚 " + tx("Un œuf !"))); // (it. 3993) un œuf trouvé : la collection des familiers avance
    game.on("spellLearned", ({ id, rank }) => { const sp = SPELL_INDEX[id]; if (sp && rank === 1) this.showMoment("✦ " + tx("Nouveau sort : {0} !", { 0: tr(sp.name) })); });
    game.on("spellLearned", ({ id, rank }) => { const sp = SPELL_INDEX[id]; if (sp && rank >= SPELL_MAX) this.showMoment("✦ " + tx("{0} : rang maximum !", { 0: tr(sp.name) })); }); // (it. 4108)
    game.on("overkillRecord", ({ x }) => this.showMoment("💥 " + tx("Record d’anéantissement : ×{0} !", { 0: fmt(x) }))); // (it. 3814)
    game.on("hitRecord", ({ dmg }) => this.showMoment("💥 " + tx("Nouveau record : coup de {0} !", { 0: fmt(dmg) })));
    game.on("streakNear", ({ left }) => this.showMoment("🔥 " + txn(left, "Record de série en vue : encore {n} victoire !|Record de série en vue : encore {n} victoires !", { n: left }))); // (it. 4397)
    game.on("streakRecord", ({ prev }) => this.showMoment("🔥 " + tx("Nouveau record de série ! (ancien : {0})", { 0: fmt(prev) }))); // (it. 4386)
    game.on("levelUp", ({ lvl }) => { if (lvl % 50 === 0) this.showMoment("✦ " + tx("Niveau {0} !", { 0: lvl })); }); // (it. 3430) niveaux ronds
    game.on("graphOpen", () => this.showMoment("✦ " + tx("Le grand graphe s’ouvre !"))); // (it. 1106)
    game.on("graphFull", () => this.showMoment("✦ " + tx("Grand graphe complet !"))); // (it. 1117)
    game.on("masteryStep", ({ at }) => this.showMoment("✦ " + tx("Palier de maîtrise : rang {0}", { 0: at }))); // (it. 1124)
    // (it. 1753) Poupouce arrive (la réplique du héros n'existe que sur la bande) ; Statistiques complètes (it. 1740)
    game.on("spawn", (m) => { if (m && m.poupouce) this.showMoment("✦ " + (game.bagFull() ? tx("Le sac est plein : vite, une place pour le légendaire de Poupouce !") : tx("C’est… Poupouce ?!"))); });
    game.on("statsFull", () => this.showMoment("✦ " + tx("Statistiques complètes : records, succès et carnet de route sont là !")));
    game.on("tabOpen", ({ ids }) => this.showMoment("✦ " + tx("Nouvel onglet : {0} !", { 0: ids.map((id) => tx(TAB_GATES[id]?.label || id)).join(csep()) })));
    // (it. 3805) record multiple de 10 : la prime de record (un coffre, it. 3802) annoncée aussi en mode mini
    game.on("zoneUp", ({ zone, record }) => { if (record) this.showMoment(zone % 50 === 0 ? "✦ " + tx("Cap franchi : zone {0} !", { 0: zone }) + " 🎁✨" : zone % 10 === 0 ? "🎁 " + tx("Prime de record : un coffre au trésor pour la zone {0} !", { 0: zone }) : tx("Nouveau record : zone {0} !", { 0: zone })); });
    game.on("ascend", ({ count, gain } = {}) => this.showMoment("✦ " + txn(gain || 0, "Ascension n° {0} ! +{n} éclat d’étoile|Ascension n° {0} ! +{n} éclats d’étoile", { 0: count })));
    // Clic sur le monstre combattu : coup bonus (sans agrandir l'encart).
    this.tap = el("button", "minitap", this.root);
    this.tap.hidden = true;
    this.tap.title = tx("Clique pour frapper !");
    this.tap.setAttribute("aria-label", tx("Frapper le monstre"));
    this.tap.addEventListener("click", (e) => e.stopPropagation());
    this.tap.addEventListener("pointerdown", (e) => { e.stopPropagation(); e.preventDefault(); game.tapMonster(); });
    this.resize();
  }

  resize() {
    const dpr = window.devicePixelRatio || 1;
    this.cssDpr = dpr;
    const spriteDpr = Math.max(1, Math.round(dpr));
    if (spriteDpr !== this.dpr) {
      this.dpr = spriteDpr;
      this.sprites = buildSpriteSet(spriteDpr);
      this.stage.replaceChildren();
      this.hero = null; this.heroCls = null; this.partner = null; this.partnerCls = undefined; this.heroOff = 0;
      this.heroBar = new Bar(this.stage, "#6fd17f");
      this.heroBar.el.style.transform = `translate3d(${HERO_X + 3}px,4px,0)`;
      this.monActor = null; this.monRef = null;
    }
    sizeCanvas(this.base, SCENE_W, MINI_H, dpr);
    this.sceneKey = "";
  }

  /** Indique qu'un conseil attend (affiché en grand une fois l'encart agrandi). */
  setHint(text, away = false) {
    const on = !!text;
    if (this.hintDot.hidden === on) { this.hintDot.hidden = !on; mark("hud"); }
    // (it. 2746) résumé d'absence en attente : il ne s'annonce plus comme un « conseil »
    if (on) this.hintDot.title = (away ? tx("Ton résumé d’absence t’attend : clique pour agrandir.") : tx("Un conseil t’attend : clique pour agrandir.")) + "\n" + text;
  }

  /** Moment marquant : texte sur la scène et liseré doré (4 s), sans boucle ni clignotement. */
  showMoment(text, title) {
    // (it. 2782) un moment en remplaçait un autre aussitôt (boss vaincu : « ★ Légendaire ! » effacé par « Nouveau record » dans la même
    // seconde) : file de 3 au plus, chacun visible au moins 2 s ; un moment identique n'est pas répété
    const now = Date.now();
    this.momentQ = this.momentQ || [];
    if (!this.moment.hidden && now - (this.momentAt || 0) < 2000) {
      if (this.moment.textContent !== text && !this.momentQ.some((m) => m[0] === text) && this.momentQ.length < 3) this.momentQ.push([text, title]);
      clearTimeout(this.momentNext);
      this.momentNext = setTimeout(() => this.nextMoment(), 2000 - (now - this.momentAt));
      return;
    }
    this.momentAt = now;
    clearTimeout(this.momentTimer);
    this.moment.textContent = text;
    this.moment.title = title || "";
    this.moment.hidden = false;
    this.root.classList.remove("moment"); void this.root.offsetWidth; this.root.classList.add("moment");
    mark("moment");
    this.momentTimer = setTimeout(() => { this.moment.hidden = true; this.root.classList.remove("moment"); mark("moment"); }, 4000);
  }
  nextMoment() {
    const m = this.momentQ && this.momentQ.shift();
    if (!m) return;
    this.momentAt = 0; this.showMoment(m[0], m[1]);
    if (this.momentQ.length) this.momentNext = setTimeout(() => this.nextMoment(), 2000);
  }

  setActive() { this.lastDraw = 0; }

  draw(now) {
    const dt = this.lastDraw ? Math.min(0.25, (now - this.lastDraw) / 1000) : 0;
    this.lastDraw = now;
    this.lunge = Math.max(0, this.lunge - dt); this.flash = Math.max(0, this.flash - dt); this.monHit = Math.max(0, this.monHit - dt);
    if (this.spellIcons?.length) this.spellIcons = this.spellIcons.filter((f) => {
      f.t += dt;
      if (f.t >= 0.7 || !f.im.isConnected) { f.im.remove(); return false; }
      const k = f.t / 0.7, y = Math.round(14 - 10 * (1 - (1 - k) * (1 - k))), o = Math.round((1 - k) * 8) / 8;
      if (y !== f.y) { f.y = y; f.im.style.transform = `translate3d(${HERO_X + 22}px,${y}px,0)`; }
      if (o !== f.o) { f.o = o; f.im.style.opacity = o; }
      return true;
    });
    const game = this.game, S = game.S, R = game.R;

    // (it. 918) ciel des événements, comme sur la bande (it. 916-917) : Lune de sang rouge, Nuée d'étoiles constellée
    const blood = (R.events.bloodmoon || 0) > 0, starry = (R.events.starfall || 0) > 0, pale = (R.events.palemoon || 0) > 0;
    const aurora = (R.events.shimmerstorm || 0) > 0; // (it. 3769) Aurore chatoyante, comme sur la bande (it. 3753)
    const parade = (R.events.heralds || 0) > 0; // (it. 4092) Cortège des hérauts, comme sur la bande
    const key = S.zone + ":" + this.cssDpr + ":" + blood + ":" + starry + ":" + pale + ":" + aurora + ":" + parade;
    if (key !== this.sceneKey) {
      this.sceneKey = key;
      const ctx = this.base.ctx;
      drawBackdrop(ctx, SCENE_W, MINI_H, GROUND, game.zoneDef(), S.zone);
      if (blood) {
        ctx.fillStyle = "rgba(170, 20, 40, 0.28)"; ctx.fillRect(0, 0, SCENE_W, GROUND);
        const cx = Math.round(SCENE_W * 0.7 / P) * P, cy = 3 * P;
        for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (x * x + y * y <= 5) { ctx.fillStyle = x + y < -1 ? "#ff8a8a" : "#d8303e"; ctx.fillRect(cx + x * P, cy + y * P, P, P); }
      }
      if (pale) { // (it. 1244) Lune pâle : ciel délavé et lune blanche mi-voilée
        ctx.fillStyle = "rgba(200, 210, 235, 0.22)"; ctx.fillRect(0, 0, SCENE_W, GROUND);
        const cx = Math.round(SCENE_W * 0.3 / P) * P, cy = 3 * P;
        for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (x * x + y * y <= 5) { ctx.fillStyle = x > 0 ? "#b9bfd6" : "#f2f4ff"; ctx.fillRect(cx + x * P, cy + y * P, P, P); }
      }
      if (parade) { // (it. 4092) fanions rose et or en guirlande
        for (let x = 3 * P, i = 0; x < SCENE_W; x += 6 * P, i++) {
          ctx.fillStyle = i % 2 ? "rgba(255, 211, 77, 0.5)" : "rgba(247, 168, 255, 0.5)";
          for (let r = 0; r < 2; r++) ctx.fillRect(x - (1 - r) * P, (6 + r) * P, (3 - 2 * r) * P, P);
        }
      }
      if (aurora) { // deux voiles ondulants, vert d'eau puis or
        for (const [col, row, ph] of [["rgba(120, 240, 200, 0.26)", 7, 0], ["rgba(255, 226, 122, 0.24)", 9, 1.7]]) {
          ctx.fillStyle = col;
          for (let x = 0; x < SCENE_W; x += P) ctx.fillRect(x, Math.round(row + Math.sin(x / P * 0.3 + ph)) * P, P, P * 2);
        }
      }
      if (starry) {
        ctx.fillStyle = "rgba(11, 16, 48, 0.3)"; ctx.fillRect(0, 0, SCENE_W, GROUND);
        let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
        ctx.fillStyle = "#e8ecff";
        for (let i = 0; i < 14; i++) ctx.fillRect(Math.floor(rnd() * SCENE_W), 2 + Math.floor(rnd() * (GROUND * 0.55)), 1, 1);
      }
      mark("backdrop");
    }

    // Monstre en cours (ou cadavre qui s'efface)
    const m = R.mon || (R.corpse && R.corpse.mon);
    if (m !== this.monRef) {
      // (it. 2083) plus de monstre ni de cadavre (héros vaincu) : le vainqueur s'efface en 0,45 s au lieu de disparaître d'un coup
      if (this.leaving) { this.leaving.a.remove(); this.leaving = null; }
      if (this.monActor && !m && (this.monActor.alphaV || 0) > 0) { this.monActor.bar.el.remove(); this.leaving = { a: this.monActor, t: 0.45, a0: this.monActor.alphaV }; }
      else if (this.monActor) { this.monActor.remove(); this.monActor.bar.el.remove(); }
      this.monActor = null; this.monRef = m;
      // (it. 3230) élite : sa sorte et son effet dans la bulle du monstre (le mode mini ne montre que son contour doré)
      // (it. 3232) boss : ses capacités (nom et effet), qu'on ne voyait que sur la carte de la zone dans le panneau
      { const af = m && m.elite && ELITE_AFFIXES[m.affix], mech = m && m.boss && Array.isArray(m.mech) ? m.mech.map((k) => BOSS_MECHANICS[k]).filter(Boolean) : [];
        this.tap.removeAttribute("title");
        // (it. 3250) Poupouce : pourquoi il vaut la peine de cliquer
        const pp = m && m.poupouce ? [tx("Poupouce : extrêmement rare, il laisse beaucoup d’or et un objet légendaire.")] : [];
        // (it. 3252) champion : ce qui le distingue d'une élite (le mode mini ne montre que son contour violet)
        const ch = m && m.champion ? [tx("Champion : plus coriace qu’une élite, il laisse un objet épique.")] : [];
        this.tap.dataset.title = [tx("Clique pour frapper !"), ...pp, ...ch, ...(af ? [af.name + colon() + af.desc] : []), ...mech.map((b) => b.name + colon() + b.desc)].join("\n"); }
      if (m) {
        // final : le Briseur d'Étoiles ; (it. 1847) lieutenant (m.art) : son propre dessin
        const set = m.final ? this.sprites.starbreaker : (m.boss && m.art && this.sprites.major(m.art)) || this.sprites.monsters[m.type];
        // le boss garde la taille normale ici ; élite / champion : contour dessiné dans l'image (it. 595)
        // (it. 702) écho d'un lieutenant : contour spectral, comme sur la bande
        const echo = m.boss && majorBoss(this.game.S.zone)?.echo;
        const a = new Actor(this.stage, m.elite ? outlinedFrames(set.normal, m.champion ? "#c08cff" : "#ffd34d", this.dpr)
          : echo ? outlinedFrames(set.normal, ECHO_OUTLINE, this.dpr)
          // (it. 1019) boss : contour pâle, comme sur la bande (boss sombre sur décor sombre)
          : m.boss ? outlinedFrames(set.normal, "rgba(232, 238, 255, 0.55)", this.dpr)
          // (it. 1607) Poupouce : contour rose, comme sur la bande
          : m.poupouce ? outlinedFrames(set.normal, "#ff9ad2", this.dpr)
          // (it. 3704) monstre chatoyant : contour doré, comme sur la bande
          : m.shimmer ? outlinedFrames(set.normal, "#ffe27a", this.dpr)
          // (it. 1020) monstre sombre : contour très discret, comme sur la bande
          : isDarkSprite(set.normal) ? outlinedFrames(set.normal, "rgba(220, 228, 245, 0.35)", this.dpr) : set.normal);
        a.fly = set.fly; a.plain = set.normal; // (it. 4332) sprite sans contour : contour or de la Carapace dorée
        if (m.boss && !m.final && !m.art) a.addCrown();
        if (m.final) a.el.classList.add("final");
        if (m.elite) a.el.classList.add("elite");
        a.bar = new Bar(this.stage, "#ff6b5a"); // à la même hauteur que celle du héros
        a.barX = null;
        this.monActor = a;
      }
    }
    if (this.leaving) {
      const L = this.leaving; L.t -= dt;
      if (L.t <= 0) { L.a.remove(); this.leaving = null; } else L.a.alpha(L.a0 * L.t / 0.45);
    }
    if (this.monActor) {
      const a = this.monActor, alive = m === R.mon;
      // (it. 4332) Carapace dorée : contour or pendant la carapace (images en cache, rien n'est redessiné ensuite)
      const gilded = alive && m.goldShell > 0;
      if (a.gilded !== gilded) { a.gilded = gilded; a.reframe(gilded ? (a.goldFrames ||= outlinedFrames(a.plain, "#ffd34d", this.dpr)) : null); }
      a.show(Math.floor(R.time * 4) % 2);
      let y = GROUND - a.h + P;
      if (a.fly) y -= 12 + (alive ? Math.sin(R.time * 5) * 2 : 0);
      const dist = alive ? m.dist : 0;
      let px = 0, py = 0;
      if (alive && this.mfx) {
        const f = this.mfx; f.t += dt; const p = f.t / f.d;
        if (p >= 1) this.mfx = null;
        else if (f.phase === "tell") py = 2;
        else { const arc = Math.sin(p * Math.PI); px = -6 * arc; py = -4 * arc; }
      }
      // (it. 2071) venu de la place d'attente : part de là (l'écart s'efface à mesure qu'il approche) et de sa demi-transparence
      // le passage de relais est noté plus bas (bloc du suivant) : à la toute première image, le reconnaître ici (sinon une image au bord)
      if (alive && (!this.fromNext || this.fromNext.mon !== m) && (m.age || 0) < 0.3 && this.nextActor && parseInt(this.nextKey) === this.game.S.kills && this.nextKey.split(":")[1] === m.type)
        this.fromNext = { mon: m, x: this.nextActor.x };
      const fn = this.fromNext && this.fromNext.mon === m ? this.fromNext : null;
      // (it. 2079) sinon (premier de la série, gobelin, Poupouce…) : il entre par le bord droit, comme sur la bande, au lieu de
      // surgir au milieu de la scène en fondu (« Effets complets » décoché : comme avant)
      const k = Math.max(0, Math.min(1, dist / SPAWN_DIST)), x0 = HERO_X + CONTACT + SPAWN_DIST * 0.55;
      const edge = !fn && alive && this.game.S.settings.fullEffects !== false;
      const from = fn && alive ? (fn.x - x0) * k : edge ? (SCENE_W + 2 - x0) * k : 0;
      // (it. 3617) fuite (gobelin, Fugitif) : il file vers la droite en s'effaçant, au lieu de s'éteindre sur place
      // (it. 3650) coup démesuré : le vaincu est projeté (anéanti : plus loin)
      const fleeDx = !alive && R.corpse && (R.corpse.fled || R.corpse.smash) ? (1 - Math.max(0, R.corpse.t / 0.45)) * (R.corpse.smash === 2 ? 90 : R.corpse.smash ? 60 : 50) : 0;
      a.move(HERO_X + CONTACT + dist * 0.55 + from + (this.monHit > 0 ? 3 : 0) + px + fleeDx, y + py);
      a.alpha(alive ? Math.min(1, fn ? 0.5 + m.age / 0.8 : edge ? 1 : m.age / 0.4) * (m.phaseT > 0 ? 0.375 : 1) : Math.max(0, R.corpse.t / 0.45));
      if (a.bar.el.style.opacity !== String(a.alphaV)) a.bar.el.style.opacity = a.alphaV;
      a.bar.visible(alive);
      const tapOn = alive && R.mode === "fight";
      if (this.tap.hidden === tapOn) { this.tap.hidden = !tapOn; mark("tap"); }
      if (tapOn && this.tapX !== a.x) { this.tapX = a.x; this.tap.style.left = (a.x - 8) + "px"; this.tap.style.width = (a.w + 16) + "px"; }
      if (alive) {
        a.bar.set(m.hp / m.max);
        const bx = a.x + Math.round(a.w / 2 - 19);
        if (bx !== a.barX) { a.barX = bx; a.bar.el.style.transform = `translate3d(${bx}px,4px,0)`; }
      }
    }

    // (it. 1956) le suivant de la file attend au fond de la scène, à demi effacé (comme sur la bande, en plus petit) ; caché
    // pendant que le combattant arrive de loin, pendant un boss et pour les monstres à part (gobelin, Poupouce)
    {
      const line = R.lineup || [], nk = S.kills + 1, nx = nk < line.length ? line[nk] : null;
      // (it. 2075) dernier de la série : le boss attend à son tour au fond (couronne, ou dessin du lieutenant / du Briseur)
      const Zn = this.game.zoneDef(), bossNext = line.length > 0 && nk === line.length, mbn = bossNext && majorBoss(S.zone), finN = bossNext && isFinalZone(S.zone);
      // (it. 1987) élite / champion : son contour doré / violet, comme sur la bande
      const nType = bossNext ? Zn.boss : nx && !nx.goblin && !nx.poupouce ? nx.type : null;
      const nKey = nType ? nk + ":" + nType + (bossNext ? ":b" : nx.champion ? ":c" : nx.elite ? ":e" : nx.shimmer ? ":s" : "") : "";
      // (it. 2071, signalé par Victor : « on voit l'ancien monstre, c'est pas smooth ») le monstre qui attendait est celui que le
      // héros va combattre : il reste à sa place jusqu'à ce que son combat commence (la victoire précédente fait avancer la file
      // aussitôt, il disparaissait pendant la marche), puis le combattant part de cette place (fromNext) au lieu de surgir plus loin
      let keepWaiting = false;
      if (nKey !== this.nextKey && this.nextActor && parseInt(this.nextKey) === S.kills) {
        const oldType = this.nextKey.split(":")[1];
        this.handoffT = (this.handoffT || 0) + dt;
        if (R.mon && R.mon.type === oldType && (R.mon.age || 0) < 1) { this.fromNext = { mon: R.mon, x: this.nextActor.x }; this.handoffT = 0; }
        else if (this.handoffT < 3) keepWaiting = true;
        else this.handoffT = 0;
      }
      if (nKey !== this.nextKey && !keepWaiting) {
        this.nextKey = nKey;
        if (this.nextActor) { this.nextActor.remove(); this.nextActor = null; }
        const set = nType && (finN ? this.sprites.starbreaker : (mbn && mbn.art && this.sprites.major(mbn.art)) || this.sprites.monsters[nType]);
        this.nextArrive = 0; // (it. 1997) il arrive en glissant du bord droit, comme sur la bande
        if (set) {
          // boss : même contour que pendant son combat (écho : spectral ; boss ordinaire : pâle, avec sa couronne)
          const frames = bossNext ? outlinedFrames(set.normal, mbn && mbn.echo ? ECHO_OUTLINE : "rgba(232, 238, 255, 0.55)", this.dpr)
            : nx.elite ? outlinedFrames(set.normal, nx.champion ? "#c08cff" : "#ffd34d", this.dpr)
            : nx.shimmer ? outlinedFrames(set.normal, "#ffe27a", this.dpr) : set.normal; // (it. 3705) chatoyant qui attend : contour doré aussi
          const b = new Actor(this.stage, frames); b.fly = set.fly; if (bossNext && !finN && !(mbn && mbn.art)) b.addCrown(); b.alpha(0.5); this.nextActor = b;
        }
      }
      const b = this.nextActor;
      if (b) {
        const show = !(R.mon && R.mon.dist > 40) && !(R.mon && R.mon.boss);
        b.el.hidden = !show;
        // (it. 2082) caché pendant que le combattant approche : il reviendra en glissant du bord (après une défaite, il réapparaissait d'un coup)
        if (!show) this.nextArrive = 0;
        if (show) {
          this.nextArrive = Math.min(1, (this.nextArrive ?? 1) + dt / 0.8);
          const off = S.settings.fullEffects === false ? 0 : Math.round((1 - this.nextArrive) * (1 - this.nextArrive) * (b.w + 10));
          b.show(Math.floor(R.time * 2) % 2); b.move(SCENE_W - b.w - 6 + off, GROUND - b.h + P - (b.fly ? 12 : 0));
        }
      }
    }

    // Héros (sur place : c'est le monstre qui arrive). Sprite selon la classe.
    const crown = !!(S.relics && S.relics.crown); // Couronne d'étoiles (relique) : aussi sur le héros du mode mini
    const vis = heroVisual(S), heroKey = S.cls + "|" + visualKey(vis) + (crown ? "|crown" : "");
    if (this.heroCls !== heroKey || !this.hero) {
      if (this.hero) this.hero.remove();
      const h = buildHeroSprites(S.cls, vis, this.dpr, 2); // plus petit : l'encart ne fait que 64 px
      this.hero = new Actor(this.stage, [h.walk1, h.walk2, h.attack]);
      this.heroCls = heroKey;
      // halo des objets légendaires dessiné dans l'image (it. 598), comme sur la bande
      if (vis.aura) this.hero.reframe(glowFrames(this.hero.base, "#ffc23d", this.dpr));
      if (crown) { const im = el("img", "relic-crown", this.hero.el); im.src = relicIconURL("crown", 1); im.alt = ""; im.style.left = Math.round(this.hero.w / 2 - 4) + "px"; im.style.width = "9px"; im.style.top = "0px"; }
    }
    const walkF = Math.floor(R.time * 6) % 2;
    let frame = 0, bob = 0;
    if (R.mode === "walk") { frame = walkF; bob = walkF ? -P : 0; }
    if (R.mode === "fight" && this.lunge > 0) frame = 2;
    // Compagnon du duo : à la place du héros au bord de l'encart, le héros avance d'un pas (même petite échelle).
    const pcls = S.partner || null;
    if (pcls !== this.partnerCls) {
      if (this.partner) this.partner.remove();
      this.partner = null; this.partnerCls = pcls;
      if (pcls) { const ps = buildHeroSprites(pcls, {}, this.dpr, 2); this.partner = new Actor(this.stage, [ps.walk1, ps.walk2, ps.attack]); }
    }
    // (it. 1214, comme sur la bande, it. 1209) héros à distance et compagnon au corps à corps : le compagnon passe devant
    const leads = !!this.partner && isRanged(S.cls) && !isRanged(pcls);
    // places habituelles : compagnon en HERO_X - 4, héros 14 px devant ; inversées quand le compagnon mène
    const off = !this.partner ? 0 : leads ? -4 : 14;
    if (this.partner) {
      const pf = R.mode === "walk" ? 1 - walkF : 0, pfr = this.partner.frames[pf];
      this.partner.show(pf);
      // (it. 1804, demande de Victor : l'arbalétrier caché derrière le samouraï) tireur derrière un héros au corps à corps :
      // contre le bord (4 px de plus en arrière) ; le héros ne bouge pas (avancé, sa barre de vie touchait celle du monstre)
      const back = isRanged(pcls) && !isRanged(S.cls) ? HERO_X - 8 : HERO_X - 4;
      this.partner.move(leads ? HERO_X + 14 : back, GROUND - pfr.ch + P + (R.mode === "walk" && !walkF ? -P : 0));
      this.partner.alpha(R.mode === "dead" ? 0.35 : 1);
    }
    if (off !== this.heroOff) { this.heroOff = off; this.heroBar.el.style.transform = `translate3d(${HERO_X + 3 + off}px,4px,0)`; }
    this.hero.show(frame);
    const fr = this.hero.frames[frame];
    this.hero.move(HERO_X + off + (this.lunge > 0 ? 6 : 0) + (this.flash > 0 ? -3 : 0), GROUND - fr.ch + P + bob);
    this.hero.alpha(R.mode === "dead" ? 0.35 : 1);
    this.heroBar.set(R.hp / game.stats().hp);

    // Étoile filante : un bouton dans l'encart tant qu'elle passe
    const star = !!R.star;
    if (star !== !!this.starBtn) {
      if (star) {
        this.starBtn = el("button", "ministar", this.root);
        this.starBtn.title = tx("Attrape l’étoile filante !");
        this.starBtn.innerHTML = "<i></i>";
        this.starBtn.addEventListener("click", (e) => { e.stopPropagation(); game.catchStar(); });
      } else { this.starBtn.remove(); this.starBtn = null; }
      mark("star");
    }

    // (it. 3439) Pépite d’or : un bouton au sol, à droite du monstre, tant qu’elle brille
    const nug = !!R.nugget;
    if (nug !== !!this.nugBtn) {
      if (nug) {
        this.nugBtn = el("button", "mininugget" + (R.nugget.big ? " big" : ""), this.root); // (it. 3469) grosse pépite
        this.nugBtn.title = tx("Ramasse la pépite d’or !");
        this.nugBtn.setAttribute("aria-label", tx("Ramasser la pépite d’or"));
        this.nugBtn.innerHTML = "<i></i>";
        this.nugBtn.addEventListener("click", (e) => { e.stopPropagation(); game.catchNugget(); });
      } else { this.nugBtn.remove(); this.nugBtn = null; }
      mark("star");
    }

    // Barre d'expérience (largeur arrondie au pour cent)
    const xw = Math.max(0, Math.min(100, Math.floor((100 * S.xp) / xpNeed(S.lvl))));
    if (xw !== this.xpW) { this.xpW = xw; this.xp.style.width = xw + "%"; mark("hud"); }

    // Infos (texte DOM, mis à jour seulement s'il change)
    // (it. 895) événement rare en cours : son nom et ses secondes à la place de la zone, comme sur la bande (avant, le
    // mode mini ne l'annonçait qu'à son début)
    const ev = Object.entries(R.events || {}).find(([id, t]) => t > 0 && EVENTS[id]);
    const evMore = ev ? Object.entries(R.events || {}).filter(([id, t]) => t > 0 && EVENTS[id]).length - 1 : 0; // (it. 4059)
    // (it. 3504) déferlement en cours : « ⚡ 7/10 » à la place de la progression dans la zone (comme la pastille de la bande)
    const sg = ev ? "" : surgeHud(R, surgeGap(this.game.stats().surge), activeDayMod(this.game.S)?.surgeGold ? "🌊" : "⚡"); // (it. 3639)
    const info = S.lvl + "|" + fmt(S.gold) + "|" + S.zone + "|" + S.kills + "/" + this.game.lineup().length + "|" + (ev ? ev[0] + Math.ceil(ev[1]) : "") + "|" + !!this.game.stuckInfo() + "|" + sg; // (it. 1465) bloqué : bulle à jour
    if (info !== this.infoKey) {
      this.infoKey = info; mark("hud");
      this.lvl.textContent = tx("Niv. ") + S.lvl;
      this.gold.textContent = fmtShort(S.gold);
      // (it. 3190) événement : le nom seul se coupe (« … ») et les secondes restent visibles (« Королевская милость… » les cachait)
      if (ev) { this.zone.textContent = ""; el("span", "mz-n", this.zone).textContent = EVENTS[ev[0]].name; el("span", "mz-t", this.zone).textContent = uS(Math.ceil(ev[1])) + (evMore > 0 ? " +" + evMore : ""); } // (it. 4059) Double prodige
      else if (sg) { this.zone.textContent = tx("Zone ") + S.zone + " · "; el("span", "mz-sg", this.zone).textContent = sg; }
      else this.zone.textContent = tx("Zone ") + S.zone + " · " + Math.min(S.kills, this.game.lineup().length) + "/" + this.game.lineup().length;
      this.zone.classList.toggle("ev", !!ev);
      this.zone.style.color = ev ? EVENTS[ev[0]].color : "";
      const u = tabOpen(S, "shop") ? nextUnlock(S) : null, rec = recordZone(S), tip = []; // pas de déblocage avant la boutique
      // Bulle d'aide sur toute la zone d'infos (la barre d'objectif ne fait que 2 px) : record et prochain déblocage.
      if (ev) tip.push(EVENTS[ev[0]].name + colon() + EVENTS[ev[0]].text, tx("Zone ") + S.zone + " · " + Math.min(S.kills, this.game.lineup().length) + "/" + this.game.lineup().length);
      if (S.zone < rec) tip.push(tx("Meilleure zone (toutes courses)") + colon() + rec);
      // (it. 3859) prochaine prime de record (it. 3802 ; doré aux grands paliers, it. 3839), comme la pastille de la bande
      { const nxt = (Math.floor(Math.max(S.zone, rec) / 10) + 1) * 10; tip.push((nxt % 50 === 0 ? "🎁✨ " : "🎁 ") + tx("Prochaine prime de record") + colon() + tx("zone {0}", { 0: nxt })); }
      // (it. 3887) échéance du coffre doré garanti (comme les Probabilités des Statistiques), dès le premier coffre
      if (+S.stats.chests > 0) { const gi = goldenChestIn(S); tip.push("✦ " + tx("Coffre doré garanti") + colon() + txn(gi, "≤ {n} coffre|≤ {n} coffres", { n: fmt(gi) })); }
      // (it. 4037) échéance de l'événement rare garanti (it. 4024) : l'anticipation
      { const pi = this.game.eventPityIn?.(); if (pi != null) tip.push("🌠 " + tx("Événement rare garanti") + colon() + "≤ " + uMin(pi)); }
      // (it. 4242) défi de la semaine : aussi dans la bulle du mode mini (lecture seule, l'état d'une autre semaine compte pour 0)
      { const d = localDayOf(Date.now()), w = weeklyFor(d), st = S.weekly, n = st && st.key === weekKey(d) ? Math.min(+st.n || 0, w ? w.goal : 0) : 0;
        if (w) tip.push((n >= w.goal ? "✔ " : "") + tx("Défi de la semaine") + colon() + tx(w.name, { 0: fmt(w.goal) }) + " (" + fmt(n) + " / " + fmt(w.goal) + ")"); }
      // (it. 3955) le succès le plus proche (60 % au moins), recalculé toutes les 5 s au plus
      if (!this._nearAt || Date.now() - this._nearAt > 5000) {
        this._nearAt = Date.now(); this._nearTxt = "";
        try {
          const n = nearAchievements(S, 0.6)[0], a = n && ACHIEVEMENTS.find((x) => x.id === n[0]), p = a && ACH_PROGRESS[a.id](S);
          if (a && Array.isArray(p)) this._nearTxt = "☆ " + tx("Prochain succès : {0}", { 0: a.name }) + ` (${fmt(p[0])} / ${fmt(p[1])})`;
        } catch { this._nearTxt = ""; }
      }
      if (this._nearTxt) tip.push(this._nearTxt);
      // (it. 1573) la fine barre violette du bas : l'expérience vers le niveau suivant
      tip.push(tx("Expérience") + colon() + Math.min(99, Math.floor((100 * S.xp) / xpNeed(S.lvl))) + unit("%"));
      const dm = activeDayMod(S); // (it. 1234) la bénédiction du jour, lisible aussi depuis le mode mini
      if (dm) tip.push(`${tx("Bénédiction du jour :")} ${dm.icon} ${dm.name} · ${dm.desc}`, ...dayModNotes(S, dm)); // (it. 1415) précisions
      // (it. 1403) celle de demain, comme la bulle de la pastille du panneau (une raison de revenir)
      const tm = new Date(Date.now() + 864e5), dmNext = DAY_MODS[dayModFor(`${tm.getFullYear()}-${String(tm.getMonth() + 1).padStart(2, "0")}-${String(tm.getDate()).padStart(2, "0")}`)];
      if (dm && dmNext) tip.push(tx("Demain : {0}", { 0: `${dmNext.icon} ${dmNext.name}` }));
      // (it. 1343) élixirs, parchemins et encens en cours, avec les minutes restantes (comme la carte du héros)
      const buffs = CONSUMABLES.filter((c) => c.kind === "buff" && (S.buffs[c.id] || 0) > 0).map((c) => c.name + " " + uMin(Math.ceil(S.buffs[c.id] / 60)));
      if (buffs.length) tip.push(tx("Effets en cours") + colon() + listJoin(buffs));
      this.goalWrap.hidden = false;
      if (!u) { // tout est débloqué : la barre suit le record de toutes les courses
        this.goal.style.width = Math.round(Math.min(1, S.zone / rec) * 100) + "%";
        this.goalWrap.classList.toggle("ready", S.zone >= rec);
      }
      if (u) {
        const ok = unlockAvailable(S, u), k = ok ? Math.min(1, S.gold / u.price) : Math.min(1, rec / u.zone);
        this.goal.style.width = Math.round(k * 100) + "%";
        this.goalWrap.classList.toggle("ready", ok && S.gold >= u.price);
        // (it. 930) temps estimé au rythme actuel, comme sur la carte du héros (it. 928)
        const eta = ok && S.gold < u.price ? game.goldEta(u.price - S.gold) : null, etaTxt = eta != null && eta < 48 * 3600 ? " · " + tx("≈ {0}", { 0: durText(Math.max(60, eta)) }) : "";
        // (it. 2555) or suffisant : « 90 k or · prêt à acheter ! » (avant : « 447,22 Md / 90 k or », avoir plus grand que le prix)
        tip.push(tx("Prochain déblocage") + colon() + u.name + " · " + (ok && S.gold >= u.price ? `${tx("{0} or", { 0: fmt(u.price) })} · ${tx("prêt à acheter !")}` : ok ? `${fmt(S.gold)} / ${tx("{0} or", { 0: fmt(u.price) })}${etaTxt}` : tx("Atteindre la zone {0}", { 0: u.zone }) + ` (${tx("record {0}", { 0: rec })})`)); // (it. 1640) comme la boutique (retour de Kreen)
      }
      // Actions qui attendent le joueur (quêtes, sac, déblocage…) : un point doré près du niveau, détail au survol.
      const todo = game.todoNow();
      if (todo.length) tip.push(tx("À faire maintenant") + colon().trimEnd() + "\n  • " + todo.map(todoLabel).join("\n  • "));
      // (it. 1465) héros bloqué (liseré rouge) : les pistes, comme dans la carte de la zone
      if (this.game.stuckInfo()) tip.push("⚠ " + tx("Pistes :") + wsp() + stuckTipsText(this.game).join(" · "));
      this.info.classList.toggle("todo", todo.length > 0);
      this.info.classList.toggle("stuck", !!this.game.stuckInfo()); // héros bloqué : liseré rouge (demande 22)
      tip.push(tx("Cliquer pour agrandir"));
      this.info.title = tip.join("\n");
    }
  }
}

