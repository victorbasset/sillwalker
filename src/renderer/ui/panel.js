// Panneau de gestion, en onglets :
//   Aventure (héros, sac, objet, zone, journal) · Talents · Boutique · Classe
// Chaque onglet hors Aventure est un module de ui/tabs/ avec render(el),
// onAction(action, bouton) et tick(). Ajouter un onglet = un module + une
// entrée dans TABS. Le panneau ne touche à l'état qu'à travers Game.
import { npcTalk } from "./npc.js";
import { newsShown, NEWS_RELEASES } from "../game/news.js";
import { itemName, itemKindLine } from "../i18n/data.js";
import { t as tx, txn, lc, colon, tr, csep, cend, wsp } from "../i18n/index.js";
import { todoLabel } from "./todo.js";
import { stuckTipsText } from "./stucktips.js";
import { shopIconURL, spellIconURL, relicIconURL } from "../render/shopart.js";
import { classSpells, spellRank } from "../game/spells.js";
import { dayModNotes } from "./daymodnotes.js";
import { RARITIES, LEGENDARY, SLOTS, SLOT_KEYS, STAT_NAMES, KILLS_PER_ZONE, MAX_PLUS, DROP_CHANCE, MONSTERS, ELITE, CHAMPION, POUPOUCE } from "../game/data.js";
import { forgeCost, reforgeCost, levelUpCost, sellValue, monsterBase, itemMult, earlyPace, power as heroPower, powerSources, zoneDef, PERFECT } from "../game/rules.js";
import { CONSUMABLES } from "../game/shop.js";
import { EXPEDITIONS } from "../game/pets.js";
import { fmt, fmtShort, fmtFull, fmtStat, esc, NB, dec, unit, listJoin , uH, uMin, uS, durText } from "../game/format.js";
import { RELICS, RELIC_IDS, MAJOR_BOSSES, ECHO_BOSSES, hasRelic, relicLevel, relicLevelText, relicUpgradable, majorName, majorBoss } from "../game/relics.js";
import { monSkillOf } from "../game/monskills.js";
import { itemIconURL, classPortraitURL, dressedPortraitURL } from "../render/sprites.js";
import { heroVisual } from "../render/equipvis.js";
import { TalentsTab } from "./tabs/talents.js";
import { ShopTab } from "./tabs/shop.js";
import { ClassesTab, spellFxText } from "./tabs/classes.js";
import { initHScroll, saveHScroll, restoreHScroll } from "./hscroll.js";
import { CLASSES, duoSynergy } from "../game/classes.js";
import { QuestsTab } from "./tabs/quests.js";
import { questDone } from "../game/quests.js";
import { PetsTab } from "./tabs/pets.js";
import { AscensionTab } from "./tabs/ascension.js";
import { BestiaryTab } from "./tabs/bestiary.js";
import { SHIMMER_BONUS } from "../game/bestiary.js";
import { SkillsTab } from "./tabs/skills.js";
import { StatsTab } from "./tabs/stats.js";
import { MapTab } from "./tabs/map.js";
import { SettingsTab } from "./tabs/settings.js";
import { POWER_INDEX } from "../game/powers.js";
import { describeEffects } from "../game/talents.js";
import { SETS, setCounts } from "../game/sets.js";
import { EVENTS } from "../game/events.js";
import { activeDayMod, dayModFor, DAY_MODS } from "../game/daymods.js";
import { BOSS_MECHANICS, bossMechanics, bossName, bossWear, PURE_PARRIES } from "../game/bosses.js";
import { lockLink } from "./locks.js";
import { tabOpen, TAB_GATES } from "../game/tabs.js";
import { journeyText } from "./tabs/stats.js";
import { CHRONICLES, chroniclesUnlocked, FINAL_ZONE, FINAL_BOSS, isFinalZone, bossHpFactor } from "../game/story.js";
import { ASCEND_MIN_ZONE } from "../game/prestige.js";
import { hasUnlock, nextUnlock, unlockAvailable, recordZone } from "../game/unlocks.js";

const $ = (root, s) => root.querySelector(s);
/** Lignes « pouvoir légendaire » et « panoplie » d'un objet (ou rien). */
export const power = (it, equip) => {
  const p = it.power && POWER_INDEX[it.power];
  let out = p ? `<p class="power"><b>★ ${esc(p.name)}</b>${colon()}${esc(describeEffects(p.eff))}</p>` : "";
  // (it. 3458) objet parfait : statistiques tirées au plafond
  if (it.perfect) out = `<p class="power perfect"><b>✦ ${tx("Objet parfait")}</b>${colon()}${esc(tx("statistiques au maximum (1 objet sur {0}).", { 0: PERFECT.oneIn }))}</p>` + out;
  const st = it.set && SETS[it.set];
  if (st) {
    const n = equip ? setCounts(equip)[it.set] || 0 : 0;
    out += `<p class="setline" style="--c:${st.color}"><b>◆ ${esc(st.name)}</b>${equip ? ` ${tx("({0}/4 portées)", { 0: n })}` : ""}<br>
      <span class="${n >= 2 ? "on" : ""}">${n >= 2 ? "✓ " : ""}${tx("2 pièces : {0}", { 0: esc(describeEffects(st.two)) })}</span><br>
      <span class="${n >= 4 ? "on" : ""}">${n >= 4 ? "✓ " : ""}${tx("4 pièces : {0}", { 0: esc(describeEffects(st.four)) })}</span></p>`;
  }
  return out;
};
const TABS = [
  { id: "adventure", label: tx("Aventure"), icon: "ws_atk" },
  { id: "talents", label: tx("Talents"), prefix: "t-", icon: "star" },
  { id: "skills", label: tx("Compétences"), prefix: "k-", icon: "target" },
  { id: "quests", label: tx("Quêtes"), prefix: "q-", icon: "fortune" },
  { id: "shop", label: tx("Boutique"), prefix: "s-", icon: "ws_gold" },
  { id: "pets", label: tx("Familiers"), prefix: "p-", group: true, icon: "egg" },
  { id: "class", label: tx("Héros"), prefix: "c-", icon: "ws_hp" }, // « Héros » plutôt que « Classe » (demande 17)
  { id: "ascension", label: tx("Ascension"), prefix: "a-", icon: "wisdom" },
  { id: "bestiary", label: tx("Bestiaire"), prefix: "b-", icon: "book" },
  { id: "stats", label: tx("Statistiques"), prefix: "st-", icon: "trophy" },
  { id: "map", label: tx("Carte"), prefix: "m-", icon: "map" },
  { id: "settings", label: tx("Réglages"), prefix: "se-", icon: "gear" },
];
const n1 = (v) => dec((Math.round(v * 10) / 10).toString());
// Statistiques secondaires affichées seulement si non nulles.
const EXTRA_STATS = [
  ["critDmg", tx("Dégâts critiques"), (s) => s.critDmg !== 2, (s) => "×" + n1(s.critDmg)],
  ["xp", tx("Expérience bonus"), (s) => s.xp > 0, (s) => "+" + n1(s.xp) + unit("%")],
  ["drop", tx("Chances de butin"), (s) => s.drop > 0, (s) => "+" + n1(s.drop) + unit("%")],
  ["dodge", tx("Esquive"), (s) => s.dodge > 0, (s) => n1(s.dodge) + unit("%")],
  ["riposte", tx("Riposte"), (s) => s.riposte > 0, (s) => n1(s.riposte) + unit("%")],
  ["doubleShot", tx("Tir double"), (s) => s.doubleShot > 0, (s) => n1(s.doubleShot) + unit("%")],
  ["burn", tx("Brûlure"), (s) => s.burn > 0, (s) => n1(s.burn) + unit("%") + " / s"],
  ["lifesteal", tx("Vol de vie"), (s) => s.lifesteal > 0, (s) => n1(s.lifesteal) + unit("%")],
  ["execute", tx("Coup de grâce"), (s) => s.execute > 0, (s) => "+" + n1(s.execute) + unit("%")],
  ["bossDmg", tx("Dégâts aux boss"), (s) => s.bossDmg > 0, (s) => "+" + n1(s.bossDmg) + unit("%")],
  ["secondWind", tx("Second souffle"), (s) => s.secondWind, () => tx("oui")],
  ["moveSpd", tx("Vitesse de déplacement"), (s) => s.moveSpd > 0, (s) => "+" + n1(s.moveSpd) + unit("%")],
];


// Repère de rareté en forme (pas seulement en couleur) : lisible pour les daltoniens.
const RARITY_PIP = ["", "•", "••", "•••", "★"]; // rareté lisible sans les couleurs (daltonisme) : peu commun → légendaire

/** (it. 2974) Bulle « valeur exacte » d'une tuile abrégée : complète jusqu'au million de milliards ; au-delà, les chiffres ne
 *  sont plus exacts (précision des nombres) et la bulle devenait une rangée de 20 à 40 chiffres (« 676,360,639,466,176,500,000 »,
 *  puissance en fin de partie) : valeur abrégée à deux décimales (fmt), ou pas de bulle si elle répète la tuile. */
function exactTip(v, shown) {
  const t = v < 1e15 ? fmtFull(v) : fmt(v);
  return t === shown ? "" : ` title="${esc(t)}"`;
}

/** (it. 2975) Valeur de tuile de 8 caractères ou plus (« 2,58 млрд », « 2,58 Mrd », « 2,58 mld » : le milliard s'écrit en
 *  toutes lettres en russe, allemand, polonais) : police réduite. À 1280 px, la case n'a que 78 px pour 7 caractères ; après une
 *  semaine de jeu, PV et attaque en milliards se coupaient en « 2,58 м… ». */
const longCls = (shown) => (String(shown).length >= 8 ? ' class="long"' : "");

/** (it. 864) Tuile de statistique du héros : au-delà du million, valeur abrégée (exacte au survol) pour tenir dans
 *  sa colonne (une grande valeur élargissait la colonne, le libellé voisin passait sur deux lignes et l'Aventure
 *  défilait, polonais à 1280 px). */
function tileStat(label, k, v) {
  // (it. 872) abrégée dès 100 000 : à 1280 px, six chiffres (« 863392 » PV) dépassaient d'un pixel la case et se
  // coupaient en « 86339… » ; en dessous, séparateur des milliers de la langue ; valeur complète au survol
  const pc = fmtStat(k, v), short = /%/.test(pc) ? pc : v >= 1e5 ? fmtShort(v) : fmtFull(v);
  return `<span>${esc(label)}</span><b${longCls(short)}${v >= 1e5 && short !== pc ? exactTip(v, short) : ""}>${short}</b>`;
}

/** (it. 876) Tuile « Puissance » : même abréviation que les autres tuiles (« 224.92T » se coupait à 1280 px). */
function tilePower(v) {
  v = Math.round(v);
  return v >= 1e5 ? `<b${longCls(fmtShort(v))}${exactTip(v, fmtShort(v))}>${fmtShort(v)}</b>` : `<b>${fmtFull(v)}</b>`;
}

/** Sections repliables de l'Aventure ouvertes dans la fenêtre large (data-keep). */
const MODAL_DETAILS = new Set(["hero-todo", "hero-chron", "hero-stats", "rates", "autos", "asc-keep", "ms-picks"]);

/** (it. 774) Polices (forme courte CSS : style, graisse, taille, familles) des textes d'un onglet, même caché. */
function fontsOf(root) {
  const out = new Set();
  for (const e of root.querySelectorAll("*")) {
    let txt = false;
    for (const n of e.childNodes) if (n.nodeType === 3 && n.data.trim()) { txt = true; break; }
    if (!txt) continue;
    const c = getComputedStyle(e);
    out.add(`${c.fontStyle} ${c.fontWeight} ${c.fontSize} ${c.fontFamily}`);
  }
  return out;
}

/** Crée une police d'avance (invisible) : lettres, chiffres et symboles courants du jeu, polices de secours comprises. */
// (it. 775) en deux temps, chronométrés à part en dev : chez Victor chaque police coûte 75-170 ms ; lettres seules ou
// symboles (cherchés par Windows dans ses polices, Segoe UI Emoji comprise) ?
const FONT_LETTERS = "AaBbÉéèêàçùô 0123456789 %+-:«»’";
const FONT_SYMBOLS = "−×→←★☆✦✓⚔•…·";
function warmFont(font) {
  const s = document.createElement("span");
  s.style.cssText = "position:absolute;left:-9999px;top:0;visibility:hidden;white-space:nowrap;";
  s.style.font = font;
  s.textContent = FONT_LETTERS;
  document.body.appendChild(s);
  const t0 = performance.now();
  void s.offsetWidth;
  const t1 = performance.now();
  s.textContent = FONT_LETTERS + FONT_SYMBOLS;
  void s.offsetWidth;
  const t2 = performance.now();
  s.remove();
  if (window.__devSlow && t2 - t0 > 30) console.warn(`[lent] police ${font.split(",")[0]} : lettres ${Math.round(t1 - t0)} ms, symboles ${Math.round(t2 - t1)} ms`);
}

/** (it. 1866) Compétence de famille du boss de la zone (monskills.js), à la suite de ses capacités ; rien pour un
 *  lieutenant ou le Briseur (pouvoirs uniques), ni pour un boss sans famille connue. */
function bossSkillHTML(S) {
  if (majorBoss(S.zone) || isFinalZone(S.zone)) return [];
  const sk = monSkillOf(zoneDef(S.zone).boss); if (!sk) return [];
  return [`<b class="bskill" title="${esc(tx(sk.desc))}">${esc(tx(sk.name))}</b>`];
}

export class Panel {
  constructor(root, game, { isDev = false, speed = 1, onSpeed, onClose, onReset, onMini, onQuit, settings, version = "" } = {}) {
    this.version = version;
    this.root = root;
    this.game = game;
    this.isDev = isDev;
    this.speed = speed;
    this.kept = new Set(); // zones repliables ouvertes (data-keep)
    this.hs = new Map(); // positions des rangées à défilement latéral (hscroll.js)
    Object.assign(this, { onSpeed, onClose, onReset, onMini, onQuit });
    this.selected = null;
    this.tab = "adventure";
    this.tabs = {
      talents: new TalentsTab(game), skills: new SkillsTab(game), quests: new QuestsTab(game), shop: new ShopTab(game), pets: new PetsTab(game),
      class: new ClassesTab(game), ascension: new AscensionTab(game), bestiary: new BestiaryTab(game), stats: new StatsTab(game), map: new MapTab(game),
      settings: new SettingsTab(game, settings),
    };
    for (const t of Object.values(this.tabs)) t.panel = this; // (it. 2102) fenêtre de confirmation (panel.confirm) pour les onglets
    this.tabs.quests.onReveal = ({ item, min }) => { this.renderAll(); this.revealChest(min >= 3 ? "chest_royal" : min >= 2 ? "chest_iron" : "chest_wood", item); };
    this.dirty = true;
    this.isOpen = false;
    this.uiT = 0;
    this.build();
    game.on("change", () => { this.dirty = true; });
    game.on("log", () => { if (this.isOpen && this.tab === "stats" && this.tabs.stats.sec === "log") this.dirty = true; }); // (it. 1677) Journal : Statistiques > Journal (demande de Victor)
  }

  build() {
    const dev = this.isDev ? `
      <div class="controls" role="group" aria-label="${esc(tx("Vitesse de test"))}">
        <span class="devtag">DEV</span>
        <button data-speed="1" aria-pressed="${this.speed === 1}">×1</button>
        <button data-speed="3" aria-pressed="${this.speed === 3}">×3</button>
        <button data-speed="10" aria-pressed="${this.speed === 10}">×10</button>
      </div>` : "";
    // (it. 1546, retour d'un joueur) Réglages rangé à droite, avec « Ton avis », « Mode mini » et « Quitter »
    const tabBtn = (t, i) => `${t.group ? `<span class="tabsep" aria-hidden="true"></span>` : ""}<button role="tab" data-tab="${t.id}" title="${esc(t.label + " · " + tx("Raccourci : {0}", { 0: "1234567890-="[i] }))}" aria-label="${esc(t.label)}" aria-selected="${t.id === this.tab}"><img class="ticon" src="${shopIconURL(t.icon, 2)}" alt=""><span class="tlabel">${t.label}</span><span class="tbadge" data-badge="${t.id}" hidden></span></button>`;
    this.root.innerHTML = `
      <header class="ptop">
        <h1 title="${esc("Sillwalker " + (this.version || ""))}">Sillwalker</h1>
        <nav class="tabs" role="tablist">${TABS.map((t, i) => t.id === "settings" ? "" : tabBtn(t, i)).join("")}</nav>
        <div class="controls">
          ${dev}
          <button data-action="feedback" class="quiet feedback" aria-label="${esc(tx("Ton avis"))}" title="${esc(tx("Ton avis") + " — " + tx("Une idée, un bug, une envie ? Laisse un commentaire sur la page du jeu : chaque avis compte.") + (this.version ? " (Sillwalker " + this.version + ")" : ""))}"><img src="${shopIconURL("contract", 2)}" alt=""></button>
          <!-- (it. 1680, demande de Victor) Réglages juste à gauche de « Mode mini » -->
          <nav class="tabs tabs-side" role="tablist">${TABS.map((t, i) => t.id === "settings" ? tabBtn({ ...t, group: false }, i) : "").join("")}</nav>
          <button data-action="mini" class="quiet" title="${esc(tx("Réduire en petit encart près de l’horloge"))}">${tx("Mode mini")}</button>
          <button data-action="quit" class="quiet quit" title="${esc(tx("Quitter Sillwalker (la partie est sauvegardée)"))}">${tx("Quitter")}</button>
          <button data-action="close" class="close" aria-label="${esc(tx("Fermer le panneau"))}" title="${esc(tx("Fermer (Échap)"))}">✕</button>
        </div>
      </header>
      <section class="tabpane" data-pane="adventure">
        <div class="grid">
          <article class="panel" id="p-hero"></article>
          <!-- (it. 1679, demande de Victor) l'équipement avant le sac -->
          <article class="panel" id="p-detail"></article>
          <article class="panel" id="p-bag"></article>
          <article class="panel" id="p-zone"></article>
        </div>
      </section>
      ${TABS.slice(1).map((t) => `<section class="tabpane" data-pane="${t.id}" hidden></section>`).join("")}
      <div class="modal" id="confirm" hidden>
        <div class="panel" role="alertdialog" aria-modal="true" aria-labelledby="ct" aria-describedby="cbody">
          <h2 id="ct"></h2>
          <p id="cbody"></p>
          <div class="row"><button data-action="confirm-ok" class="primary"></button><button data-action="confirm-cancel">${tx("Annuler")}</button></div>
        </div>
      </div>
      <div class="modal" id="modal" hidden>
        <div class="panel" role="dialog" aria-modal="true" aria-labelledby="mt">
          <h2 id="mt">${tx("Pendant ton absence")}</h2>
          <div id="mbody"></div>
          <div class="row"><button data-action="closemodal">${tx("Continuer")}</button></div>
        </div>
      </div>`;
    // (it. 1680, vu par Victor : menu sur deux lignes) les onglets n'étaient ajustés qu'au changement d'onglet : une police
    // chargée après coup, une fenêtre ou une taille d'interface qui change les laissaient déborder ; on réajuste quand les
    // polices sont prêtes et quand la largeur de l'en-tête change (une image plus tard, une seule fois)
    document.fonts?.ready?.then(() => this.fitTabs());
    if (typeof ResizeObserver === "function") {
      let w = 0, raf = 0;
      new ResizeObserver(([e]) => { const nw = Math.round(e.contentRect.width); if (nw === w) return; w = nw; cancelAnimationFrame(raf); raf = requestAnimationFrame(() => this.fitTabs()); }).observe(this.root.querySelector(".ptop"));
    }
    // Double-clic sur un objet (2e clic d'une série, e.detail = 2) : l'équiper (sac) ou le retirer (héros).
    // Curseurs : le pourcentage affiché suit le glissement (le réglage s'applique au relâchement).
    initHScroll(this.root);
    this.root.addEventListener("input", (e) => { const r = e.target; if (r.type === "range" && r.nextElementSibling) r.nextElementSibling.textContent = r.value + unit("%"); });
    // Sections repliables de l'Aventure : dépliées sur place, elles faisaient défiler l'onglet (jusqu'à 465 px) ;
    // un clic sur leur titre les ouvre dans la fenêtre large. Capture : avant que le <details> ne se déplie.
    this.root.addEventListener("click", (e) => {
      const s = e.target.closest && e.target.closest("summary"), d = s && s.parentElement;
      if (!d || !MODAL_DETAILS.has(d.dataset.keep) || d.open) return;
      e.preventDefault(); e.stopPropagation();
      this.showDetails(d);
    }, true);
    this.root.addEventListener("click", (e) => { if (!(e.detail === 2 && this.onDouble(e))) this.onClick(e); });
    this.watchDetails();
    this.watchTitles();
    setTimeout(() => this.warmTabs(), 4000);
    this.root.addEventListener("change", (e) => this.onChange(e));
    // (it. 779) Barre d'onglets au clavier (rôle ARIA tablist) : ← → passent à l'onglet voisin ouvert, Début / Fin au
    // premier / dernier ; l'onglet choisi s'affiche et garde le focus.
    // (it. 1438) élément cliquable qui n'est pas un bouton (fiche du Bestiaire…) : Entrée ou Espace comme un clic
    this.root.addEventListener("keydown", (e) => {
      const t = e.target;
      // déjà traité (la Carte a son propre clavier) : rien
      if (!e.defaultPrevented && (e.key === "Enter" || e.key === " ") && t && typeof t.click === "function" && t.tagName !== "BUTTON" && t.getAttribute && t.getAttribute("role") === "button" && t.dataset.action) {
        e.preventDefault(); e.stopPropagation(); t.click();
      }
    });
    this.root.addEventListener("keydown", (e) => {
      const b = e.target.closest && e.target.closest('[role="tab"]');
      if (!b || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
      const tabs = [...this.root.querySelectorAll('[role="tab"]')].filter((t) => !t.hidden && t.offsetParent && tabOpen(this.game.S, t.dataset.tab));
      const i = tabs.indexOf(b);
      if (i < 0 || !tabs.length) return;
      const j = e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : (i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
      e.preventDefault();
      const id = tabs[j].dataset.tab;
      this.setTab(id);
      // la barre peut avoir été redessinée : focus sur le bouton tel qu'il est maintenant
      this.root.querySelector(`[role="tab"][data-tab="${id}"]`)?.focus();
    });
    // Infobulle de comparaison au survol d'un objet (sac ou équipement)
    this.tip = document.createElement("div");
    this.tip.className = "itemtip";
    this.tip.hidden = true;
    this.root.appendChild(this.tip);
    // (it. 2124) fermeture par le fond : seulement si l'appui AUSSI était sur le fond (appuyer dans la fenêtre, pour sélectionner
    // un texte, et relâcher dehors envoyait le clic au fond et la fermait)
    // (it. 2170) dernier élément focalisé hors des fenêtres : le focus y revient quand la grande fenêtre se ferme
    this.root.addEventListener("focusin", (e) => { if (!e.target.closest("#modal, #confirm")) this.focusOutside = e.target; });
    this.root.addEventListener("mousedown", (e) => { this.downBg = e.target.id === "confirm" || e.target.id === "modal" ? e.target.id : null; }, true);
    this.root.addEventListener("mouseover", (e) => this.onHover(e));
    this.root.addEventListener("mouseleave", () => { this.tip.hidden = true; });
    // (it. 835, demande d'une joueuse) glisser-déposer : objet du sac -> sa ligne d'équipement (en surbrillance
    // pendant le trajet) ; objet porté -> le sac (le retirer). Le double-clic marche toujours.
    this.root.addEventListener("dragstart", (e) => this.onDragStart(e));
    this.root.addEventListener("dragover", (e) => this.onDragOver(e));
    this.root.addEventListener("drop", (e) => this.onDrop(e));
    document.addEventListener("dragend", () => this.endDrag()); // l'objet source a pu être retiré de la page
  }

  /** Cible de dépôt sous le pointeur pour l'objet glissé, ou null. (it. 836) N'importe où sur le panneau visé
   *  (portrait, autre ligne, titre) compte : l'objet va de lui-même à son emplacement, inutile de viser la ligne. */
  dropTarget(e) {
    const d = this.dnd, t = e.target;
    if (!d || !t || !t.closest) return null;
    if (d.from === "bag") {
      if (!t.closest("#p-detail")) return null;
      const s = this.root.querySelector(`#p-detail .slot[data-from="equip"][data-slot="${d.slot}"]`);
      return s ? s.closest(".eqline") : null;
    }
    return this.game.bagFull() || !t.closest("#p-bag") ? null : this.root.querySelector("#p-bag .bag");
  }

  onDragStart(e) {
    const b = e.target.closest && e.target.closest(".slot[data-from]");
    const g = this.game, it = b && (b.dataset.from === "bag" ? g.findBagItem(+b.dataset.id) : g.S.equip[b.dataset.slot]);
    if (!it) { if (b) e.preventDefault(); return; }
    this.dnd = { from: b.dataset.from, id: it.id, slot: it.slot };
    this.dndOver = null;
    if (e.dataTransfer) { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", String(it.id)); }
    this.tip.hidden = true;
    const targets = this.dnd.from === "bag"
      ? [...this.root.querySelectorAll(`#p-detail .slot[data-from="equip"][data-slot="${it.slot}"]`)].map((s) => s.closest(".eqline"))
      : g.bagFull() ? [] : [...this.root.querySelectorAll("#p-bag .bag")];
    for (const t of targets) if (t) t.classList.add("dropok");
  }

  onDragOver(e) {
    const t = this.dropTarget(e);
    if (this.dndOver && this.dndOver !== t) { this.dndOver.classList.remove("dropover"); this.dndOver = null; }
    if (!t) return;
    e.preventDefault(); // dépôt permis ici
    if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
    if (!this.dndOver) { t.classList.add("dropover"); this.dndOver = t; }
  }

  onDrop(e) {
    const t = this.dropTarget(e), d = this.dnd, g = this.game;
    if (!t || !d) { this.endDrag(); return; }
    e.preventDefault();
    if (d.from === "bag") { const it = g.findBagItem(d.id); if (it) g.equip(it); }
    else if (g.S.equip[d.slot] && !g.bagFull()) g.unequip(d.slot);
    this.selected = null;
    this.endDrag();
    this.renderAll();
  }

  endDrag() {
    if (!this.dnd) return;
    this.dnd = null; this.dndOver = null;
    for (const el of this.root.querySelectorAll(".dropok, .dropover")) el.classList.remove("dropok", "dropover");
    this.dirty = true; // les rendus du sac et de l'équipement, suspendus pendant le glissement, reprennent
  }

  /** Double-clic sur un objet : l'équiper (sac) ou le retirer (héros). Renvoie true si traité. */
  onDouble(e) {
    const b = e.target.closest && e.target.closest(".slot[data-from]");
    if (!b) return false;
    const g = this.game;
    if (b.dataset.from === "bag") { const it = g.findBagItem(+b.dataset.id); if (it) { g.equip(it); this.selected = null; } }
    else if (g.S.equip[b.dataset.slot] && !g.bagFull()) { g.unequip(b.dataset.slot); this.selected = null; }
    this.tip.hidden = true;
    this.renderAll();
    return true;
  }

  /* ---------- Cycle de vie ---------- */
  setOpen(open) {
    this.isOpen = open;
    if (open) {
      this.sinceVisit = this.game.visitSummary(this.visitSnap); // « Depuis ta dernière visite » (panneau resté fermé ≥ 5 min)
      const t0 = performance.now();
      // (it. 774) l'onglet courant a pu être caché par la préparation (warmTabs) : il se montre
      for (const p of this.root.querySelectorAll("[data-pane]")) p.hidden = p.dataset.pane !== this.tab;
      const pane = this.root.querySelector(`[data-pane="${this.tab}"]`);
      if (pane && pane.childElementCount) {
        // (it. 794) onglet déjà construit (préparé d'avance) : le panneau glisse tout de suite avec son contenu, mis à
        // jour à l'image suivante (≈ 170 ms de reconstruction chez Victor retardaient le début de l'ouverture)
        let done = false;
        const refresh = () => { if (done || !this.isOpen) return; done = true; this.dirty = true; this.update(1); };
        requestAnimationFrame(refresh); setTimeout(refresh, 50); // minuteur : fenêtre hors écran (tests), sans images
      } else { this.dirty = true; this.update(1); }
      this.slowProbe("ouverture du panneau", t0);
    } else { this.visitSnap = this.game.visitSnapshot(); this.sinceVisit = null; }
  }

  /** (it. 3420, demande de Victor : la sensation de récompense) Compteurs qui montent : chaque [data-count] part de 0 et atteint sa
   *  valeur en 1,2 s (accéléré puis ralenti). Le texte final est celui du rendu (mesures de mise en page inchangées) ; rien si
   *  « réduire les animations » est demandé ou en arrière-plan (document caché). */
  countUp(root) {
    if (!root || document.hidden || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const els = [...root.querySelectorAll("[data-count]")].filter((e) => +e.dataset.count > 0);
    if (!els.length) return;
    const finals = els.map((e) => e.textContent), t0 = performance.now(), D = 1200;
    const step = (now) => {
      const k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3);
      els.forEach((el, i) => { if (!el.isConnected) return; el.textContent = k >= 1 ? finals[i] : (el.dataset.pre || "") + fmt(Math.round(+el.dataset.count * e)); });
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /** Ligne « Depuis ta dernière visite » en haut de la carte du héros (un clic la ferme). */
  visitHTML() {
    const v = this.sinceVisit;
    if (!v) return "";
    const dur = durText(v.min * 60); // (it. 2817) « 2 h » et non « 2 h 0 min » (même écriture que le résumé d'absence)
    const parts = [tx("{0} or", { 0: `<b>+${fmt(v.gold)}</b>` }), txn(v.kills, "{n} monstre|{n} monstres", { n: fmt(v.kills) })];
    if (v.lvl0) parts.push(tx("niveau {0} → {1}", { 0: v.lvl0, 1: v.lvl1 }));
    if (v.asc) parts.push(`<b>${txn(v.asc, "{n} ascension|{n} ascensions")}</b>`);
    if (v.best) parts.push(`<b>${tx("record : zone {0}", { 0: v.best })}</b>`);
    if (v.leg) parts.push(`<b class="rc4">${txn(v.leg, "{n} légendaire|{n} légendaires")}</b>`);
    if (v.spells) parts.push(txn(v.spells, "+{n} rang de sort|+{n} rangs de sorts")); // le Grimoire a travaillé
    if (v.relics) parts.push(`<b>${txn(v.relics, "+{n} niveau de relique|+{n} niveaux de relique")}</b>`); // relique gagnée ou renforcée
    // (it. 896) coffres trouvés et événements rares vécus pendant que le panneau était fermé
    if (v.chests) parts.push(txn(v.chests, "{n} coffre|{n} coffres"));
    if (v.events) parts.push(txn(v.events, "{n} événement rare|{n} événements rares"));
    if (v.poupouce) parts.push(`<b class="tint" style="--c:#ff9ad2">✦ ${tx("{0} vaincus", { 0: POUPOUCE.name })}${colon()}${fmt(v.poupouce)}</b>`); // (it. 1643) rare : il se remarque
    return `<button class="visit" data-action="visit-ok" title="${esc(parts.join(" · ").replace(/<[^>]*>/g, "") + "\n" + tx("Cliquer pour masquer"))}"><small>${tx("Depuis ta dernière visite ({0})", { 0: dur })}</small> ${parts.join(" · ")}</button>`;
  }

  /** Appelé à chaque image tant que le panneau est ouvert. */
  update(dt) {
    if (!this.isOpen) return;
    if (this.dirty) this.renderAll();
    else if ((this.uiT += dt) > 0.4) { this.uiT = 0; this.tick(); }
  }

  setTab(id) {
    if (!TABS.some((t) => t.id === id) || !tabOpen(this.game.S, id)) return;
    if (this.game.S.tabsOpen && this.game.S.tabsOpen[id] === "new") this.game.S.tabsOpen[id] = true; // visité : plus de pastille
    this.tab = id;
    for (const b of this.root.querySelectorAll("[data-tab]")) b.setAttribute("aria-selected", String(b.dataset.tab === id));
    for (const p of this.root.querySelectorAll("[data-pane]")) p.hidden = p.dataset.pane !== id;
    this.root.scrollTop = 0;
    const t0 = performance.now();
    this.renderAll();
    this.fitTabs();
    this.slowProbe("onglet " + id, t0);
  }

  /** (it. 765) Dev : signale dans la console (terminal de npm start) un affichage lent, du clic à l'image suivante. */
  slowProbe(what, t0) {
    if (!window.__devSlow) return;
    const js = performance.now() - t0;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const ms = performance.now() - t0;
      if (ms > 150) console.warn(`[lent] ${what} : ${Math.round(ms)} ms jusqu'à l'image (JavaScript ${Math.round(js)} ms)`);
    }));
  }

  /**
   * (it. 750, signalé par Victor : « un onglet met du temps à s'ouvrir la première fois, ensuite ça va vite »)
   * Au premier affichage, un onglet fabrique ses icônes (canevas → image, puis cache) et décode ses images. On fait ce
   * travail d'avance, un onglet à la fois, quand l'ordinateur est inoccupé : construit caché, images décodées.
   */
  warmTabs() {
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 200));
    // (it. 774) Sous Windows chez Victor, la première mise en page d'un onglet coûtait 150 à 580 ms (8 à 23 ms ici) :
    // le temps part dans la première création de chaque combinaison police × taille × graisse (34 dans le panneau),
    // pas dans le texte (400 lignes de mots jamais vus : 2 ms). Le travail est donc découpé en petites tâches, une par
    // moment libre : construire chaque onglet, relever ses polices, créer chaque police à part, puis mettre en page.
    const queue = [], dev = !!window.__devSlow;
    const run = () => {
      const task = queue.shift();
      if (!task) return;
      idle(() => {
        const t0 = performance.now();
        try { task.fn(); } catch { /* préchauffage seulement : l'onglet sera rendu normalement à l'ouverture */ }
        const ms = performance.now() - t0;
        if (dev && ms > 50) console.warn(`[lent] préparation (${task.what}) : ${Math.round(ms)} ms`);
        run();
      }, { timeout: 3000 });
    };
    const ids = TABS.map((t) => t.id).filter((id) => this.tabs[id] && tabOpen(this.game.S, id));
    const pane = (id) => $(this.root, `[data-pane="${id}"]`);
    const built = [];
    for (const id of ids) {
      queue.push({ what: "construction " + id, fn: () => {
        const p = pane(id);
        // déjà affiché une fois : rien à reconstruire (et surtout ne pas le redessiner sous les yeux du joueur)
        if (!p.childElementCount) {
          // l'onglet courant aussi, caché le temps de créer ses polices (panneau fermé ; setOpen le montre au besoin)
          if (id === this.tab) { if (this.isOpen) return; p.hidden = true; this.renderAll(); }
          else this.tabs[id].render(p);
          built.push(id);
        }
        for (const img of p.querySelectorAll("img")) img.decode?.().catch(() => {});
      } });
    }
    const fonts = new Set();
    for (const id of ids) queue.push({ what: "polices " + id, fn: () => { for (const f of fontsOf(pane(id))) fonts.add(f); } });
    queue.push({ what: "liste des polices", fn: () => {
      for (const f of fonts) queue.push({ what: "police " + f, fn: () => warmFont(f) });
      // enfin la mise en page invisible des onglets construits (images mesurées, texte mis en forme)
      for (const id of built) queue.push({ what: "mise en page " + id, fn: () => {
        const p = pane(id);
        if (id === this.tab) { p.hidden = false; void p.offsetHeight; return; }
        if (!p.hidden) return;
        p.classList.add("warming"); p.hidden = false; void p.offsetHeight; p.hidden = true; p.classList.remove("warming");
      } });
    } });
    run();
  }

  /** Onglets trop larges pour une ligne (langues aux mots longs, petit écran), par paliers :
   *  marges resserrées, puis police plus petite, puis icônes collées au nom, et en dernier recours seul l'onglet ouvert
   *  garde son nom, les autres n'affichent que leur icône. Les icônes restent toujours (demande de Victor, it. 499). */
  fitTabs() {
    const nav = this.root.querySelector(".tabs"), top = this.root.querySelector(".ptop");
    if (!nav || !top || !top.offsetWidth) return;
    const steps = ["tight", "small", "slim", "compact"];
    const side = this.root.querySelector(".tabs-side"), navs = side ? [nav, side] : [nav];
    for (const n of navs) n.classList.remove(...steps);
    const wraps = () => { const b = [...nav.querySelectorAll("button")]; return b.length && b[b.length - 1].offsetTop > b[0].offsetTop + 4 || nav.offsetTop > top.firstElementChild.offsetTop + 8 || top.querySelector(".controls").offsetTop > nav.offsetTop + 8; };
    for (const s of steps) {
      if (!wraps()) return;
      for (const n of navs) { if (s === "compact") n.classList.remove("slim", "small"); n.classList.add(s); } // compact : icônes seules, taille normale
    }
  }

  /** Ouverture d'un coffre : le coffre tremble, s'ouvre, l'objet jaillit avec la couleur de sa rareté. */
  revealChest(chestId, it) {
    const r = RARITIES[it.r], up = this.game.isUpgrade(it);
    $(this.root, "#mt").textContent = tx("Coffre ouvert !");
    $(this.root, "#mbody").innerHTML = `<div class="reveal" style="--rc:${r.color}">
        <img class="rchest" src="${shopIconURL(chestId, 8)}" alt="">
        <div class="ritem"><span class="rays"></span><img src="${itemIconURL(it)}" alt=""></div>
        <div class="rname rc${it.r}">${esc(itemName(it))}</div>
        <div class="sub">${itemKindLine(it)}${it.power && POWER_INDEX[it.power] ? ` · ★ ${esc(POWER_INDEX[it.power].name)}` : ""}</div>
        ${up ? `<div class="delta-p">${tx("▲ Plus puissant que ton équipement actuel")}</div>` : ""}
      </div>${up ? `<div class="row"><button class="primary" data-action="reveal-equip" data-id="${it.id}">${tx("Équiper maintenant")}</button></div>` : ""}`;
    $(this.root, "#modal").hidden = false;
    this.game.emit("chestOpen"); // (it. 1604) sa petite fanfare (sound.js), sans la secousse des coffres du chemin
    // (it. 1577) Entrée équipe l'objet plus puissant (le focus allait sur ✕ : Entrée refermait la fenêtre)
    ($(this.root, '#modal [data-action="reveal-equip"]') || $(this.root, "#modal button")).focus({ preventScroll: true });
    // (it. 1598-1599, Victor limite les clics) sans « Équiper maintenant » à décider, la fenêtre se referme seule après
    // 4 s (pas sous la souris), coffre de quête comme de la boutique
    clearTimeout(this.revealT);
    if (!up) { const m = $(this.root, "#modal"), body = $(this.root, "#mbody .reveal"); this.revealT = setTimeout(() => { if (!m.hidden && $(this.root, "#mbody .reveal") === body && !m.matches(":hover")) m.hidden = true; }, 4000); }
    $(this.root, "#modal .panel").scrollTop = 0;
  }

  showOfflineSummary(sum) {
    $(this.root, "#mt").textContent = tx("Pendant ton absence");
    // Meilleur objet gardé : son nom (couleur de rareté) et, si c'est une amélioration, « Équiper maintenant ».
    const petMaxN = Array.isArray(sum.petMaxed) ? sum.petMaxed.length : 0; // (it. 4114)
    const bi = sum.bestItemId != null ? this.game.findBagItem(sum.bestItemId) : null;
    const worn = !bi && sum.bestItemId != null ? Object.values(this.game.S.equip).find((e) => e && e.id === sum.bestItemId) : null;
    const best = bi ? `<li><span>${tx("Meilleur butin")}</span><b class="rc${bi.r} wrap">${esc(itemName(bi))}</b></li>${this.game.isUpgrade(bi) ? `<li class="row"><button class="primary" data-action="reveal-equip" data-id="${bi.id}">${tx("Équiper maintenant")}</button></li>` : ""}`
      : worn ? `<li><span>${tx("Meilleur butin")}</span><b class="rc${worn.r} wrap">${esc(tx("{0} (équipé)", { 0: itemName(worn) }))}</b></li>` // déjà porté (Valet d'armes)
      // (it. 2140) ni dans le sac ni porté (vendu, ou sac plein) : « Épique · pas gardé » (avant : « Épique » seul, on cherchait l'objet)
      // (it. 2523) son nom en bulle (tabindex : bulle au clavier aussi) ; (it. 2524) seulement s'il est bien de cette rareté (un
      // objet gardé puis vendu ou transmuté pendant l'absence laisse sum.best plus haut que le meilleur perdu)
      : sum.best >= 0 ? `<li><span>${tx("Meilleur butin")}</span><b class="rc${sum.best}"${sum.bestLostName && sum.bestLostR === sum.best ? ` title="${esc(sum.bestLostName)}" tabindex="0"` : ""}>${tx("{0} · pas gardé", { 0: RARITIES[sum.best].name })}</b></li>` : "";
    // (it. 969) « Or gagné » : le même total que la bulle (combats + expéditions du Grand intendant, it. 968)
    // (it. 2139, plaisir de revenir) deux colonnes dans la grande fenêtre : le bilan à gauche, « À faire maintenant » à droite (avant :
    // une seule colonne de 420 px, 816 px de contenu pour 457 visibles : les actions étaient sous le pli)
    $(this.root, "#mbody").innerHTML =
      `<div class="modalwide offgrid"><div>
      <p>${tx("Ton héros a continué de farmer {0} pendant {1}.", { 0: esc(sum.zone).replace(/ ([+＋])/g, "\u00a0$1"), 1: esc(sum.duration) })}</p>
      <ul class="lines">
        <li><span>${tx("Monstres vaincus")}</span><b><span data-count="${sum.kills}">${fmt(sum.kills)}</span>${sum.shimmers ? ` <span class="tint" style="--c:#ffe27a" title="${esc(tx("Monstres chatoyants") + colon() + fmt(sum.shimmers) + (sum.shimmersNew ? " (" + txn(sum.shimmersNew, "{n} nouvelle espèce|{n} nouvelles espèces", { n: fmt(sum.shimmersNew) }) + colon() + tx("+{0} d’or pour toujours", { 0: sum.shimmersNew * SHIMMER_BONUS.gold + unit("%") }) + ")" : "" /* (it. 3779) leur bonus de collection */))}">✦ ${fmt(sum.shimmers)}</span>` : "" /* (it. 3700) chatoyants : sur la ligne des victoires (une ligne de plus faisait déborder le résumé en russe) */}</b></li>
        ${sum.elites ? `<li><span>${tx("Élites vaincues")}</span><b>${fmt(sum.elites)}</b></li>` : ""}
        ${sum.champions ? `<li><span>${tx("Champions vaincus")}</span><b>${fmt(sum.champions)}${sum.champEpics > 0 ? ` <small>${txn(sum.champEpics, "(+{n} objet épique)|(+{n} objets épiques)")}</small>` : ""}</b></li>` : "" /* (it. 2943) chacun laisse son épique (it. 2905) : ceux vraiment rangés, comme Poupouce */}
        <li><span>${tx("Or gagné")}</span><b data-count="${sum.gold + (sum.petGold || 0) + (sum.starGold || 0)}" data-pre="+">+${fmt(sum.gold + (sum.petGold || 0) + (sum.starGold || 0))}</b></li>
        <li><span>${tx("Expérience")}</span><b>+${fmt(sum.xp)}</b></li>
        ${(() => { const dm = sum.newDay ? activeDayMod(this.game.S) : null; return dm ? `<li><span>${tx("Bénédiction du jour")}</span><b title="${esc(dm.desc)}" tabindex="0">${dm.icon} ${esc(dm.name)}</b></li>` : ""; })() /* (it. 3257) absence qui a traversé minuit */}
        ${sum.newLevel ? `<li><span>${tx("Nouveau niveau")}</span><b>${sum.newLevel}</b></li>` : ""}
        ${(sum.steps || []).map((e) => journeyText(e)).filter(Boolean).map((t) => `<li class="step"><span>✦ ${esc(t)}</span></li>`).join("")}
        <li><span>${tx("Objets gardés")}</span><b>${sum.kept}</b></li>${best}
        ${/* (it. 2159) objets perdus faute de place et vente automatique pas cochée : le remède au survol */ ""}
        ${sum.onGround ? `<li${hasUnlock(this.game.S, "autoSell") && !Object.values(this.game.S.autoSell || {}).some(Boolean) ? ` title="${esc(tx("Astuce : dans le sac (Aventure), coche la vente automatique des objets les plus faibles : ils ne prendront plus la place du butin."))}"` : ""}><span>${tx("Laissés au sol (sac plein)")}</span><b class="delta-n">${fmt(sum.onGround)}</b></li>` : ""}
        ${/* (it. 4362) étoiles filantes du Filet : sur la ligne des plumes (vitesse aussi ; le résumé est au plus juste en russe) */ ""}
        ${sum.feathers ? `<li><span>${tx("Plumes du vent")}</span><b>${tx("+{0} % de vitesse", { 0: sum.feathers })}${sum.stars > 0 ? ` · <span title="${esc(tx("Étoiles filantes"))}">★ ${fmt(sum.stars)}</span>` : ""}</b></li>`
          : sum.stars > 0 ? `<li><span>${tx("Étoiles filantes")}</span><b>★ ${fmt(sum.stars)}</b></li>` : ""}
        ${sum.chests ? `<li><span>${tx("Coffres au trésor")}</span><b>${sum.chests}${sum.goldenChests ? ` <span class="tint" style="--c:#ffe27a" title="${esc(tx("Coffres dorés"))}">✦ ${sum.goldenChests}</span>` : "" /* (it. 3665) dont dorés */}</b></li>` : ""}
        ${sum.goblins ? `<li><span>${tx("Gobelins dorés attrapés")}</span><b>${fmt(sum.goblins)}</b></li>` : ""}
        ${sum.poupouce ? `<li><span class="tint" style="--c:#ff9ad2">✦ ${tx("{0} vaincus", { 0: POUPOUCE.name })}</span><b>${fmt(sum.poupouce)}${(sum.poupouceLeg ?? sum.poupouce) > 0 ? ` <small>${txn(sum.poupouceLeg ?? sum.poupouce, "(+{n} objet légendaire)|(+{n} objets légendaires)")}</small>` : ""}</b></li>` : "" /* (it. 1778) chacun laisse un légendaire ; (it. 1780) seulement ceux rangés */}
        ${sum.perfects ? `<li><span class="tint" style="--c:#ffd34d">✦ ${tx("Objets parfaits")}</span><b>${fmt(sum.perfects)}</b></li>` : "" /* (it. 3463) */}
        ${sum.powers > 0 ? `<li><span class="tint" style="--c:#ffb733">★ ${tx("Nouveaux pouvoirs légendaires")}</span><b>${fmt(sum.powers)}</b></li>` : "" /* (it. 3545) */}
        ${sum.beastTiers > 0 ? `<li><span class="tint" style="--c:#e8d2a0">📖 ${tx("Paliers du Bestiaire")}</span><b>${fmt(sum.beastTiers)}</b></li>` : "" /* (it. 3509) */}
        ${sum.questsDone ? `<li><span>${tx("Quêtes accomplies")}</span><b>${sum.questsDone}${sum.weeklyGain > 0 ? ` · <span title="${esc(tx("Défi de la semaine"))}">📅 +${fmt(sum.weeklyGain)}</span>` : "" /* (it. 4243) sur la même ligne : le résumé est au plus juste en russe */}</b></li>` : ""}
        ${!sum.questsDone && sum.weeklyGain > 0 ? `<li><span>${tx("Défi de la semaine")}</span><b>+${fmt(sum.weeklyGain)}</b></li>` : "" /* (it. 4243) */}
        ${sum.spells ? `<li><span>${tx("Grimoire des sorts")}</span><b>${txn(sum.spells, "+{n} rang de sort|+{n} rangs de sorts")}</b></li>` : ""}
        ${sum.forged ? `<li><span>${tx("Maître de forge")}</span><b>${txn(sum.forged, "+{n} amélioration|+{n} améliorations")}</b></li>` : ""}
        ${sum.anviled ? `<li><span>${tx("Forgeron des astres")}</span><b>${txn(sum.anviled, "+{n} objet remonté|+{n} objets remontés")}</b></li>` : ""}
        ${sum.herbs ? `<li><span>${tx("Herboriste perpétuel")}</span><b>${txn(sum.herbs, "{n} élixir racheté|{n} élixirs rachetés")}</b></li>` : ""}
        ${sum.traded ? `<li><span>${tx("Marchand attitré")}</span><b>${txn(sum.traded, "{n} objet acheté|{n} objets achetés")}</b></li>` : ""}
        ${sum.transmuted ? `<li><span>${tx("Creuset perpétuel")}</span><b>${txn(sum.transmuted, "{n} objet transmuté|{n} objets transmutés")}</b></li>` : ""}
        ${/* (it. 4114) familiers au niveau maximum pendant l'absence : « 🐾 N » (noms en bulle), sur la ligne du Grand intendant quand elle existe
             (une ligne de plus débordait au pire cas en russe : absence-pire=7-9), sinon sur leur propre ligne */ ""}
        ${sum.petWork ? `<li><span>${tx("Grand intendant")}</span><b>${txn(sum.petWork, "{n} tâche de familier|{n} tâches de familiers")}${sum.petGold ? " · +" + tx("{0} or", { 0: fmt(sum.petGold) }) : ""}${petMaxN ? ` · <span title="${esc(tx("Familiers au niveau maximum") + colon() + sum.petMaxed.join(csep()))}">🐾 ${fmt(petMaxN)}</span>` : ""}</b></li>` : ""}
        ${!sum.petWork && petMaxN ? `<li><span>${tx("Familiers au niveau maximum")}</span><b title="${esc(sum.petMaxed.join(csep()))}">🐾 ${fmt(petMaxN)}</b></li>` : ""}
      </ul></div><div>
      ${this.todoHtml(8)}
      <p class="note">${sum.capped
        // (it. 2826) la constellation de la Lune n'est citée qu'une fois l'Ascension ouverte (un débutant ne la connaît pas encore)
        ? (tabOpen(this.game.S, "ascension") ? tx("Plafond de {0} h atteint : au-delà, ton héros ne progresse plus. La constellation de la Lune l’allonge.", { 0: sum.capH }) : tx("Plafond de {0} h atteint : au-delà, ton héros ne progresse plus.", { 0: sum.capH }))
        : tx("La progression hors ligne est plafonnée à {0} h et rapporte un peu moins que de laisser le jeu ouvert.", { 0: sum.capH || 8 })}</p></div></div>`;
    // (it. 2143) bilan long (plus de 11 lignes : absence riche, tous les automatismes) : sur deux colonnes, les deux tiers de la
    // largeur (pire cas mesuré : 21 lignes, 193 px de défilement en russe à 1280 px)
    { const og = $(this.root, "#mbody .offgrid"); if (og && og.firstElementChild.querySelectorAll("li").length > 11) og.classList.add("long"); }
    this.setTab("adventure");
    $(this.root, "#modal").hidden = false;
    this.countUp($(this.root, "#mbody")); // (it. 3420) les gains montent sous les yeux du joueur
    // (it. 2927) 8 lignes « À faire » ne tiennent pas toujours : un libellé long (« Comprar y equipar: Túnica de cuero celeste… ») passe
    // sur deux lignes et la fenêtre défilait de 14 px (es, 1280). Tant qu'elle défile, la dernière ligne s'efface (4 au moins restent) ;
    // la note compte toutes celles qui sont dans la carte du héros
    { const pan = $(this.root, "#modal .panel"), og = $(this.root, "#mbody .offgrid"), col = og && og.lastElementChild;
      const btns = col ? [...col.querySelectorAll(":scope > button")] : [];
      const all = this.game.todoNow().length;
      // la note est posée (ou mise à jour) à chaque retrait : la mesure suivante compte sa hauteur
      while (pan.scrollHeight - pan.clientHeight > 1 && btns.length > 4) {
        btns.pop().remove();
        let note = col.querySelector(".todo-more");
        if (!note) { note = document.createElement("p"); note.className = "note tight todo-more"; btns[btns.length - 1].after(note); }
        note.innerHTML = this.todoMoreBtn(all - btns.length);
      } }
    // « Continuer » reçoit le focus sans faire défiler : le résumé s'ouvre en haut (titre et durée visibles).
    $(this.root, "#modal [data-action=closemodal]").focus({ preventScroll: true });
    $(this.root, "#modal .panel").scrollTop = 0;
  }

  /** « À faire maintenant » : un bouton par action disponible, qui mène droit au bon onglet. */
  /** (it. 2919) max : le résumé d'absence n'en montre que 8 (dès 10 lignes, sa fenêtre défilait : 21 px en polonais, 4 en français ;
   *  la liste n'a pas de plafond, 16 sortes de lignes) ; les autres restent dans « À faire » de la carte du héros, une note le dit */
  todoHtml(max = Infinity) {
    const all = this.game.todoNow(), list = all.slice(0, max), more = all.length - list.length;
    if (!list.length) return "";
    return `<h3 class="todo-h">${tx("À faire maintenant")}</h3>
      ${list.map((t) => t.id === "unlock" && t.uid // déblocage payable : acheté d'un clic, comme depuis la carte du héros
        ? `<button class="linkbtn" data-action="goal-buy" data-keepopen data-id="${t.uid}">✦ ${esc(tx("Acheter : {0} ({1} or)", { 0: t.name, 1: fmt(t.price) }))}</button>` // (it. 2769) data-keepopen : « À faire » (grande fenêtre) reste ouvert, comme le résumé d'absence
        : t.id === "merchant" && t.name // amélioration du marchand : achetée et équipée d'un clic
          ? `<button class="linkbtn" data-action="todo-do" data-keepopen data-what="merchant">${esc(tx("Acheter et équiper : {0} ({1} or)", { 0: t.name, 1: fmt(t.price) }))}</button>`
        : this.todoDirect(t) // action faisable d'un clic ici (déblocage « tout d'un coup » acquis)
          ? this.todoDoBtn(t)
          : `<button class="linkbtn" data-todo="${t.id}" data-tab="${t.tab}"${t.sec ? ` data-sec="${t.sec}"` : ""}>${esc(todoLabel(t))} →</button>`).join("")}${more > 0 ? `<p class="note tight todo-more">${this.todoMoreBtn(more)}</p>` : ""}`;
  }
  todoDoBtn(t) { return `<button class="linkbtn" data-action="todo-do" data-keepopen data-what="${t.id}">✦ ${esc(todoLabel(t))}</button>`; }

  /** (it. 2764) Déblocage acheté depuis « À faire maintenant » (l'Œil du connaisseur…) : les lignes qu'il rend faisables d'un
   *  clic le deviennent SUR PLACE (avant : « Un objet plus puissant… → » restait un simple lien jusqu'au prochain résumé). Rien
   *  ne bouge : chaque ligne garde sa position, la ligne achetée reste « ✓ ». */
  refreshTodoLinks(box) {
    if (!box) return;
    const now = this.game.todoNow();
    for (const el of box.querySelectorAll("button[data-todo]")) {
      const t = now.find((x) => x.id === el.dataset.todo);
      if (t && this.todoDirect(t)) el.outerHTML = this.todoDoBtn(t);
      // (it. 2766) plus rien à faire (le sac n'est plus plein après « Équiper le meilleur »…) : « ✓ », grisée, à sa place
      else if (!t && !el.disabled) { el.disabled = true; el.textContent = "✓ " + el.textContent.replace(/ →$/, ""); el.title = tx("Déjà fait"); }
    }
  }

  /** « À faire » dans la carte du héros (repliable) : les mêmes lignes et actions que le résumé de retour. */
  /** Chroniques de l'histoire (story.js) et reliques gagnées, dans l'ordre où elles ont été débloquées, numérotées
   *  (it. 1074, demande de Victor : « pour suivre l'histoire plus facilement » ; avant : les plus récentes d'abord,
   *  les reliques à part en tête). Ordre = record de zone au déblocage (story.read[id], it. 1074) ; anciennes
   *  sauvegardes (true) : la zone de la chronique sur la carte (Renaissance : l'ascension la plus précoce) ; reliques :
   *  la zone de leur boss. */
  chronicleBox() {
    const S = this.game.S, got = chroniclesUnlocked(S, recordZone(S)), read = (S.story && S.story.read) || {};
    // ▶ : revoir la cinématique de la chronique (demande 31) ; « Le ciel brisé » rejoue l'intro, la victoire n'en a pas ici.
    const play = (c) => c.id === "dawn" ? "" : ` <button class="linkbtn inline chronplay" data-action="chron-play" data-id="${c.id}" title="${esc(tx("Revoir la cinématique"))}">▶</button>`;
    // (it. 631) les reliques gagnées : leur histoire, relisible, et ▶ pour revoir leur scène
    const chronZ = (c) => typeof read[c.id] === "number" ? read[c.id] : c.zone ?? (c.id === "rebirth" ? ASCEND_MIN_ZONE : 1);
    const relicZ = (id) => MAJOR_BOSSES.find((b) => b.relic === id)?.zone ?? FINAL_ZONE;
    const line = [...got.map((c, i) => ({ z: chronZ(c), k: 0, i, c })), ...RELIC_IDS.filter((id) => hasRelic(S, id)).map((id, i) => ({ z: relicZ(id), k: 1, i, id }))]
      .sort((a, b) => a.z - b.z || a.k - b.k || a.i - b.i);
    const num = (n) => `<span class="cnum">${n}.</span> `;
    const items = line.map((e, n) => {
      if (e.id) { const r = RELICS[e.id];
        return `<li class="chron relicchron"><b>${num(n + 1)}<img src="${relicIconURL(e.id, 1)}" alt=""> ${esc(tx(r.name))}</b> <button class="linkbtn inline chronplay" data-action="relic-play" data-id="${e.id}" title="${esc(tx("Revoir la cinématique"))}">▶</button><p>${esc(tx(r.story))}</p></li>`; }
      return `<li class="chron"><b>${num(n + 1)}${esc(tx(e.c.title))}</b>${play(e.c)}<p>${esc(tx(e.c.text))}</p></li>`;
    }).join("");
    return `<details class="more chronbox" data-keep="hero-chron"${this.kept.has("hero-chron") ? " open" : ""}><summary>📜 ${tx("Chroniques ({0} / {1})", { 0: got.length, 1: CHRONICLES.length })}</summary><ul class="chronlist">${items}</ul></details>`;
  }

  /** (it. 2934) la note des lignes en trop est un lien : un clic ouvre la liste complète (carte du héros, fenêtre large) au lieu de la chercher */
  todoMoreBtn(n) {
    return `<button class="linkbtn lock more" data-action="open-todo">${esc(txn(n, "{n} autre chose à faire dans la carte du héros|{n} autres choses à faire dans la carte du héros"))} →</button>`;
  }

  todoBox() {
    const list = this.game.todoNow();
    if (!list.length) return "";
    const body = this.todoHtml().replace(/^\s*<h3 class="todo-h">.*?<\/h3>/s, "");
    // (it. 2920) ouverte dans la fenêtre large : dès 12 lignes elle défilait (105 px, 263 à 16) ; au-delà de 8, deux colonnes
    return `<details class="more todobox" data-keep="hero-todo"${this.kept.has("hero-todo") ? " open" : ""}><summary>${tx("À faire ({0})", { 0: list.length })}</summary><div class="todocols${list.length > 8 ? " two" : ""}">${body}</div></details>`;
  }

  /** Les actions de « À faire maintenant » que le joueur pourrait déjà faire d'un clic dans leur onglet. */
  todoDirect(t) {
    const S = this.game.S;
    return (t.id === "quests" && hasUnlock(S, "questDesk")) || ((t.id === "eggs" || t.id === "expeditions" || t.id === "idlePets") && hasUnlock(S, "petBulk"))
      || (t.id === "upgrade" && hasUnlock(S, "bulkEquip")) || t.id === "setFinish" || (t.id === "bagFull" && t.n > 0 && hasUnlock(S, "bulkEquip"))
      || ((t.id === "talents" || t.id === "skills") && hasUnlock(S, "bulkPoints")) // Manuel du stratège : tout dépenser d'un clic
      || t.id === "bagUp" // (it. 2269) agrandir le sac : achat d'un clic (comme dans l'Atelier)
      || ((t.id === "spell" || t.id === "partnerSpell") && !!t.sid); // (it. 2532) sort abordable : appris d'un clic (comme dans Héros > Sorts)
  }

  /** Exécute une action de « À faire maintenant » (le résumé reste ouvert, la ligne passe à ✓). */
  todoDo(what) {
    const g = this.game;
    if (what === "quests") { for (const q of [...g.S.quests.slots]) if (questDone(q)) g.claimQuest(q.uid); }
    else if (what === "eggs") g.hatchAll();
    else if (what === "bagUp") g.buyUpgrade("bag");
    else if (what === "spell" || what === "partnerSpell") { const t = g.todoNow().find((x) => x.id === what); if (t && t.sid) g.learnSpell(t.sid); }
    else if (what === "expeditions") g.claimAllExpeditions();
    else if (what === "idlePets") g.sendAllExpeditions(EXPEDITIONS[g.S.pets.lastKind] ? g.S.pets.lastKind : "long"); // même choix que le Grand intendant
    else if (what === "upgrade") g.autoEquip();
    else if (what === "bagFull") g.sellUseless();
    else if (what === "merchant") { const it = g.merchantUpgrade(); if (it) g.buyAndEquip(it.id); }
    else if (what === "talents") g.autoSpendTalents();
    else if (what === "skills") g.autoSpendSkills();
    else if (what === "setFinish") g.finishSet();
  }


  /* ---------- Rendu ---------- */
  renderAll() {
    if (this.tip) this.tip.hidden = true;
    saveHScroll(this.root, this.hs);
    // (it. 3002) chaque partie protégée : une erreur de dessin laissait dirty à vrai, et le panneau retentait le rendu à CHAQUE image
    // (30 erreurs par seconde, processeur occupé pour rien, pastilles figées) ; dans l'Aventure, les cartes suivantes ne s'affichaient
    // plus. Désormais : erreur signalée une fois par partie, le reste s'affiche, pas de nouvel essai avant le prochain changement.
    const safe = (what, fn) => {
      try { fn(); } catch (e) {
        this.renderErrs ||= new Set();
        if (!this.renderErrs.has(what)) { this.renderErrs.add(what); (e.simulated ? console.warn : console.error)("panneau, " + what + " :", e); }
      }
    };
    if (this.tab === "adventure") { safe("héros", () => this.renderHero()); safe("sac", () => this.renderBag()); safe("détail", () => this.renderDetail()); safe("zone", () => this.renderZone()); }
    else safe(this.tab, () => this.tabs[this.tab].render($(this.root, `[data-pane="${this.tab}"]`)));
    // Blocs repliables des onglets (data-keep) : rouverts s'ils l'étaient avant le nouveau rendu.
    for (const d of this.root.querySelectorAll("details[data-keep]")) if (this.kept.has(d.dataset.keep)) d.open = true;
    restoreHScroll(this.root, this.hs);
    // (it. 2149, clavier) les ⓘ prennent le focus (Tab) : leur bulle s'affiche alors comme au survol (focusin, it. 853) ;
    // avant, l'aide qu'ils portent était inaccessible sans souris
    for (const h of this.root.querySelectorAll(".help:not([tabindex])")) { h.tabIndex = 0; h.setAttribute("role", "note"); }
    this.renderBadges();
    this.dirty = false;
  }

  /** Mémorise les zones repliables ouvertes (l'évènement « toggle » ne remonte pas : écoute en capture). */
  /** Infobulles : celles du système (attribut title) ne s'affichent pas dans cette fenêtre sans focus (signalé par
   *  Victor sur les déblocages). Tout élément du panneau à title reçoit la nôtre, au survol, près de la souris. */
  watchTitles() {
    const tip = document.createElement("div");
    tip.className = "gtip"; tip.hidden = true; tip.setAttribute("role", "tooltip");
    this.root.appendChild(tip);
    this.gtip = tip;
    let cur = null;
    const hide = () => { tip.hidden = true; cur = null; };
    this.root.addEventListener("mouseover", (e) => {
      const el = e.target.closest && e.target.closest("[title], [data-title]");
      if (!el || !this.root.contains(el)) { hide(); return; }
      if (el.hasAttribute("title")) { el.dataset.title = el.getAttribute("title"); el.removeAttribute("title"); } // pas de double bulle
      const text = el.dataset.title;
      if (!text) { hide(); return; }
      cur = el; tip.textContent = text; tip.hidden = false;
    });
    this.root.addEventListener("mousemove", (e) => {
      if (tip.hidden) return;
      // (it. 1053) coordonnées d'écran ramenées dans le panneau zoomé (« Taille de l'interface ») : à 130 %, la bulle
      // s'affichait jusqu'à 216 px de la souris
      const r = this.root.getBoundingClientRect(), z = r.width / (this.root.offsetWidth || r.width) || 1, w = tip.offsetWidth, h = tip.offsetHeight;
      const W = r.width / z, H = r.height / z, mx = (e.clientX - r.left) / z, my = (e.clientY - r.top) / z;
      let x = mx + 14, y = my + 16;
      if (x + w > W - 4) x = Math.max(4, mx - w - 10);
      if (y + h > H - 4) y = Math.max(4, my - h - 10);
      tip.style.left = x + "px"; tip.style.top = y + this.root.scrollTop + "px"; // panneau défilable
    });
    this.root.addEventListener("mouseleave", hide);
    this.root.addEventListener("mousedown", hide);
    // (it. 853) Au clavier, l'élément qui prend le focus montre aussi sa bulle, sous lui (au-dessus près du bas).
    this.root.addEventListener("focusin", (e) => {
      const el = e.target;
      if (!el.matches || !el.matches(":focus-visible") || !(el.hasAttribute("title") || el.dataset.title)) return;
      if (el.hasAttribute("title")) { el.dataset.title = el.getAttribute("title"); el.removeAttribute("title"); }
      cur = el; tip.textContent = el.dataset.title; tip.hidden = false;
      const r = this.root.getBoundingClientRect(), b = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
      const z = r.width / (this.root.offsetWidth || r.width) || 1, W = r.width / z, H = r.height / z; // (it. 1053) zoom
      const x = Math.max(4, Math.min(W - w - 4, (b.left - r.left) / z));
      let y = (b.bottom - r.top) / z + 6;
      if (y + h > H - 4) y = Math.max(4, (b.top - r.top) / z - h - 6);
      tip.style.left = x + "px"; tip.style.top = y + this.root.scrollTop + "px";
    });
    this.root.addEventListener("focusout", (e) => { if (e.target === cur) hide(); });
  }

  watchDetails() {
    this.root.addEventListener("toggle", (e) => {
      const k = e.target.dataset && e.target.dataset.keep;
      if (k) { if (e.target.open) this.kept.add(k); else this.kept.delete(k); }
    }, true);
  }

  /** Nom traduit d'un onglet (annonce d'un onglet débloqué). */
  tabLabel(id) { return (TABS.find((t) => t.id === id) || {}).label || id; }

  renderBadges() {
    const S = this.game.S;
    for (const t of TABS) {
      // Onglet pas encore débloqué (tabs.js) : grisé, avec au survol la zone qui l'ouvre et ce qu'il contient (it. 835,
      // demande d'une joueuse : voir ce qui arrive plutôt que des onglets invisibles) ; tout juste débloqué : pastille ✦.
      const btn = $(this.root, `[data-tab="${t.id}"]`), open = tabOpen(S, t.id);
      if (btn && btn.classList.contains("locked") === open) {
        btn.classList.toggle("locked", !open);
        btn.setAttribute("aria-disabled", String(!open));
        if (btn.dataset.otitle == null) btn.dataset.otitle = btn.title || btn.dataset.title || "";
        const g = TAB_GATES[t.id];
        const title = open || !g ? btn.dataset.otitle : `${t.label}\n${tx("Se débloque en atteignant la zone {0}.", { 0: g.zone })}\n${tx(g.desc)}`;
        btn.title = title; btn.dataset.title = title;
      }
      // Liens internes vers un onglet encore fermé (cartes, conseils…) : cachés, ils ne mèneraient nulle part.
      if (!open) for (const l of this.root.querySelectorAll(`.linkbtn[data-tab="${t.id}"], .goal[data-tab="${t.id}"]`)) l.hidden = true;
      const isNew = open && S.tabsOpen && S.tabsOpen[t.id] === "new";
      // Pastille plafonnée à « 99+ » (686 points de compétence élargissaient l'onglet ; le nombre exact est dans l'onglet).
      const raw = (tab0 => (tab0 && open ? tab0.badge() : ""))(this.tabs[t.id]);
      const text = (/^\d+$/.test(raw) && +raw > 99 ? "99+" : raw) || (isNew ? "✦" : "");
      const el = $(this.root, `[data-badge="${t.id}"]`);
      if (el.textContent !== text) el.textContent = text;
      el.hidden = !text;
    }
  }

  slotBtn(it, slotKey, from) {
    // Emplacement vide : silhouette grisée de l'objet attendu (même taille qu'un objet), plutôt qu'un mot tassé.
    if (!it) { const has = this.game.S.bag.some((x) => x && x.slot === slotKey), tip = tx("{0} : vide", { 0: SLOTS[slotKey].name }) + (has ? "\n" + tx("Clic : le meilleur objet du sac pour cet emplacement") : "");
      return `<button class="slot emptyslot${has ? " cand" : ""}" data-action="sel" data-from="equip" data-slot="${slotKey}" aria-label="${esc(tip)}" title="${esc(tip)}"><img class="ghost" src="${itemIconURL({ slot: slotKey, r: 0 })}" alt=""></button>`; }
    const sel = this.selected && ((this.selected.from === "equip" && this.selected.slot === slotKey && from === "equip") ||
      (this.selected.from === "bag" && this.selected.id === it.id && from === "bag"));
    const up = from === "bag" && this.game.isUpgrade(it);
    return `<button class="slot rb${it.r}${sel ? " sel" : ""}" draggable="true" data-action="sel" data-from="${from}" ${from === "bag" ? `data-id="${it.id}"` : `data-slot="${slotKey}"`}
      aria-label="${esc(itemName(it))}${csep()}${RARITIES[it.r].name}${up ? tx(", amélioration") : ""}">
      <img src="${itemIconURL(it)}" alt="">${RARITY_PIP[it.r] ? `<span class="rpip" aria-hidden="true">${RARITY_PIP[it.r]}</span>` : ""}${it.plus ? `<span class="plus">+${it.plus}</span>` : ""}${up ? `<span class="up" aria-hidden="true">▲</span>` : ""}${it.perfect ? `<span class="perfmark" aria-hidden="true">✦</span>` : ""}${it.set && SETS[it.set] ? `<span class="setmark tint" style="--c:${SETS[it.set].color}" aria-hidden="true">◆</span>` : ""}</button>`;
  }

  /** Survol d'un emplacement : infobulle avec statistiques et comparaison. */
  /** Pièce de panoplie dans le sac : ce que l'équiper change au décompte (« 2 → 3 / 4 »), mis en valeur s'il débloque un bonus. */
  setProgress(it, cur, fromBag) {
    if (!fromBag || !it.set || !SETS[it.set]) return "";
    const now = setCounts(this.game.S.equip)[it.set] || 0, after = now - (cur && cur.set === it.set ? 1 : 0) + 1;
    if (after <= now) return "";
    const unlocks = (now < 2 && after >= 2) || (now < 4 && after >= 4);
    const g = this.game, kept = it.r < LEGENDARY && !g.isUpgrade(it) && !g.uselessItems().includes(it); // protégée (game.uselessItems)
    return `<p class="setprog${unlocks ? " delta-p" : ""}">${unlocks ? "★ " : ""}${esc(tx("Panoplie {0} : {1} → {2} / 4", { 0: SETS[it.set].name, 1: now, 2: Math.min(4, after) }))}</p>`
      + (kept ? `<p class="setprog">${esc(tx("Gardée pour compléter la panoplie : la transmutation et la vente quand le sac est plein l’épargnent (pas le bouton « Vendre ce qui ne m’améliore pas »)."))}</p>` : "");
  }

  onHover(e) {
    // (it. 2094) hors d'un talent aussi : la pause en cours est annulée (traverser la grille ne change pas la fiche)
    if (this.tab === "talents") { const tb = e.target.closest && e.target.closest("[data-tid]"); this.tabs.talents.hover(tb ? tb.dataset.tid : null, !!(e.target.closest && e.target.closest(".tdetail"))); }
    const b = e.target.closest && e.target.closest(".slot[data-from]");
    const it = b && (b.dataset.from === "bag" ? this.game.findBagItem(+b.dataset.id) : this.game.S.equip[b.dataset.slot]);
    if (!it) { this.tip.hidden = true; return; }
    const S = this.game.S, fromBag = b.dataset.from === "bag", cur = fromBag ? S.equip[it.slot] : null, m = itemMult(it);
    const lines = Object.keys(STAT_NAMES).filter((k) => it.st[k] != null || (cur && cur.st[k] != null)).map((k) => {
      const v = (it.st[k] || 0) * m, dv = fromBag ? v - (cur ? (cur.st[k] || 0) * itemMult(cur) : 0) : 0;
      const d = fromBag && Math.abs(dv) >= 0.05 ? ` <span class="${dv > 0 ? "delta-p" : "delta-n"}">(${dv > 0 ? "+" : "−"}${fmtStat(k, Math.abs(dv))})</span>` : "";
      return `<li><span>${STAT_NAMES[k]}</span><span>${v ? "+" + fmtStat(k, v) : "—"}${d}</span></li>`;
    }).join("");
    let verdict = "";
    if (fromBag) {
      const dd = this.game.upgradeDelta(it);
      verdict = `<p class="verdict ${dd > 0.005 ? "delta-p" : dd < -0.005 ? "delta-n" : ""}">${cur ? tx("Puissance : ") + (dd >= 0 ? "+" : "−") + Math.abs(Math.round(dd * 100)) + unit("%") : tx("Emplacement vide : à équiper !")}</p>`;
    }
    this.tip.innerHTML = `<div class="nm rc${it.r}">${esc(itemName(it))}${it.plus ? " +" + it.plus : ""}</div>
      <div class="sub">${itemKindLine(it)}${fromBag ? "" : tx(", équipé")}</div>
      <ul class="lines">${lines}</ul>${power(it, S.equip)}${this.setProgress(it, cur, fromBag)}${verdict}
      <p class="note tight tiphelp">${fromBag ? tx("Double-clic : équiper") : tx("Double-clic : retirer")}</p>`;
    this.tip.hidden = false;
    const r = b.getBoundingClientRect(), pr = this.root.getBoundingClientRect();
    // (it. 1128) mesures de l'écran ramenées au zoom de l'interface (comme les bulles de l'it. 1053) : à 130 %, la bulle
    // d'un objet s'affichait jusqu'à 324 px de lui et sortait du bas du panneau
    const z = pr.width / (this.root.offsetWidth || pr.width) || 1, W = pr.width / z, H = pr.height / z;
    // Jamais par-dessus la barre d'onglets : au plus haut, juste sous l'en-tête du panneau.
    const head = this.root.querySelector(".ptop"), minTop = head ? (head.getBoundingClientRect().bottom - pr.top) / z + this.root.scrollTop + 4 : 4;
    // (it. 1528, demande de Victor) jamais plus haute que la place sous l'en-tête : une longue description (légendaire,
    // panoplie) dépassait du bas, la barre de défilement apparaissait et la page sautait. D'abord plus serrée, puis coupée.
    const room = H + this.root.scrollTop - minTop - 4;
    this.tip.classList.remove("compact"); this.tip.style.maxHeight = "";
    if (this.tip.offsetHeight > room) this.tip.classList.add("compact");
    this.tip.style.maxHeight = room + "px";
    const left = Math.min(W - this.tip.offsetWidth - 4, (r.right - pr.left) / z + 8), top = Math.max(minTop, Math.min(H - this.tip.offsetHeight - 4 + this.root.scrollTop, (r.top - pr.top) / z + this.root.scrollTop));
    this.tip.style.left = left + "px";
    this.tip.style.top = top + "px";
  }

  renderHero() {
    const g = this.game, S = g.S, hs = g.stats(), cls = g.classDef();
    const extra = EXTRA_STATS.filter(([, , show]) => show(hs)).map(([, label, , val]) => `<dt>${label}</dt><dd>${val(hs)}</dd>`).join("");
    const buffs = CONSUMABLES.filter((c) => c.kind === "buff" && (S.buffs[c.id] || 0) > 0)
      .map((c) => `<span class="chip" title="${esc(c.desc)}">${esc(c.name)} · <span data-buff="${c.id}">${uMin(Math.ceil(S.buffs[c.id] / 60))}</span></span>`).join("");
    // Demande 30 : plus de rappels « points de talent à dépenser » ni « plus de potions » dans la carte du héros.
    const sets = Object.entries(setCounts(S.equip)).filter(([id, n]) => SETS[id] && n >= 2)
      .map(([id, n]) => `<span class="chip set" style="--c:${SETS[id].color}" title="${esc(`${n >= 2 ? "✓" : "·"} ${tx("2 pièces : {0}", { 0: describeEffects(SETS[id].two) })}\n${n >= 4 ? "✓" : "·"} ${tx("4 pièces : {0}", { 0: describeEffects(SETS[id].four) })}`)}">◆ ${esc(SETS[id].name)} ${n}/4</span>`).join("");
    const events = Object.entries(g.R.events).filter(([, t]) => t > 0)
      .map(([id, t]) => `<span class="chip event" style="--c:${EVENTS[id].color}" title="${esc(EVENTS[id].text)}">${esc(EVENTS[id].name)} · ${uS(Math.ceil(t))}</span>`).join("");
    const dm = activeDayMod(S);
    // Reliques gagnées (demande S, it. 605) : une pastille chacune ; survol : effet et histoire.
    const relics = RELIC_IDS.filter((id) => hasRelic(S, id)).map((id) => { const r = RELICS[id];
      return `<span class="chip relic" title="${esc(`${tx(r.name)}${colon()}${tx(r.effect)}\n${relicLevelText(S, id)}\n${tx(r.story)}`)}"><img src="${relicIconURL(id, 1)}" alt="${esc(tx(r.name))}">${relicLevel(S, id) > 1 ? `<sup>${relicLevel(S, id)}</sup>` : ""}</span>`; }).join("");
    // (it. 888) l'effet se lit sans survol (le nom passe dans la bulle) : à 1280 px, « nom · effet » sortait de la carte
    // (it. 924) la bénédiction de demain, connue d'avance (tirée de la date) : une raison de revenir
    // (it. 942) la rangée commence par ce qui est passager (événement, potions) ; la bénédiction, longue, est bornée
    // aux trois quarts de la rangée quand d'autres puces la suivent (texte entier dans la bulle)
    const tm = new Date(Date.now() + 864e5), dmNext = DAY_MODS[dayModFor(`${tm.getFullYear()}-${String(tm.getMonth() + 1).padStart(2, "0")}-${String(tm.getDate()).padStart(2, "0")}`)];
    // (it. 957, 1273, 1413) bénédiction qui ne sert pas encore : quand arrivent élites, champions ou sorts (it. 1415 : partagé
    // avec la bulle du mode mini)
    const dmNotes = dayModNotes(S, dm).map((x) => "\n" + x).join("");
    // (it. 2631) sans le point final, comme les autres pastilles (la bulle garde la phrase entière)
    const day = dm ? `<span class="chip daymod" title="${esc(`${dm.icon} ${dm.name} · ${dm.desc}${dmNotes}\n${tx("Bénédiction du jour : change chaque jour à minuit.")}${dmNext ? "\n" + tx("Demain : {0}", { 0: `${dmNext.icon} ${dmNext.name} · ${dmNext.desc}` }) : ""}`)}">${dm.icon} ${esc(dm.desc.replace(/[.。]$/, ""))}</span>` : "";
    // Duo (demande 17) : le compagnon à côté du héros ; un clic mène à l'onglet Héros.
    const pd = S.partner && CLASSES[S.partner];
    const syn = pd && duoSynergy(S.cls, S.partner);
    // Demande F de Victor (on le voyait mal) : le compagnon a sa propre ligne sous le titre, portrait de la même taille.
    const duo = pd ? `<button class="linkbtn duotag" data-tab="class" title="${esc(tx("Duo : {0} combat aux côtés de ton héros (35 % de son attaque par seconde et la moitié de son passif).", { 0: pd.name }) + (syn ? "\n✦ " + tx(syn.name) + colon() + describeEffects(syn.eff) : ""))}"><img src="${classPortraitURL(S.partner)}" alt=""><span class="dfull">${esc(tx("Compagnon : {0}", { 0: pd.name }))}</span><span class="dshort nm">${esc(pd.name)}</span>${syn ? ` <span class="syn">✦ <span class="synname">${esc(tx(syn.name))}</span></span>` : ""}</button>` : "";
    // Sorts appris du héros : icônes à droite de la ligne du compagnon (rang en infobulle) ; un clic mène aux sorts.
    const learned = classSpells(S.cls).filter((x) => spellRank(S, x.id) > 0);
    // (it. 1495) puis ceux du compagnon, après un « · » (rang et nom au survol, comme pour le héros)
    const learnedP = S.partner && CLASSES[S.partner] ? classSpells(S.partner).filter((x) => spellRank(S, x.id) > 0) : [];
    const ico = (x) => `<img src="${spellIconURL(x.tpl, x.color, 2, x.fx?.[0])}" alt="" title="${esc([tx("Rang {0} : {1}", { 0: spellRank(S, x.id), 1: tr(x.name) }), ...spellFxText(x, spellRank(S, x.id))].join(" · "))}">`;
    const spl = learned.length || learnedP.length ? `<button class="linkbtn spellmini" data-tab="class" data-sec="style">${learned.map(ico).join("")}${learnedP.length ? `<span class="pmini">·</span>${learnedP.map(ico).join("")}` : ""}</button>` : "";
    $(this.root, "#p-hero").innerHTML = `<h2><span class="hname" title="${esc(cls.name)}"><img src="${classPortraitURL(S.cls)}" alt=""><span class="hn">${esc(cls.name)}</span></span> <small>${tx("niveau {0}", { 0: S.lvl })}</small></h2>${duo || spl ? `<div class="duoline">${duo}${spl}</div>` : ""}
      <div class="kv"><span>${tx("Expérience")}</span><span id="xptxt"></span></div><div class="bar"><i id="xpbar"></i></div>
      <div class="tiles">
        <div class="tile"><img src="${shopIconURL("heart", 3)}" alt="">${tileStat(tx("Points de vie"), "hp", hs.hp)}</div>
        <div class="tile"><img src="${shopIconURL("ws_atk", 3)}" alt="">${tileStat(tx("Attaque"), "atk", hs.atk)}</div>
        <div class="tile"><img src="${shopIconURL("ws_hp", 3)}" alt="">${tileStat(tx("Défense"), "def", hs.def)}</div>
        <div class="tile power" title="${esc(tx("Score global de ton héros (attaque, survie, vitesse) : sert à comparer les objets."))}"><img src="${shopIconURL("star", 3)}" alt=""><span>${tx("Puissance")}</span>${tilePower(heroPower(hs))}</div>
      </div>
      ${this.visitHTML()}${this.goalHTML(S)}
      ${day || buffs || events || sets || relics ? `<div class="chips hscroll" data-hs="hero-chips">${(events + buffs + relics + day + sets).replace(/<span class=\x22chip/g, '<span tabindex="0" class="chip')}</div>` : ""}
      <div class="morerow">${this.todoBox()}${this.chronicleBox()}
      <details class="more" data-keep="hero-stats"${this.kept.has("hero-stats") ? " open" : ""}><summary>${tx("Toutes les statistiques")}</summary>
      <dl class="stats">${Object.keys(STAT_NAMES).filter((k) => !["hp", "atk", "def"].includes(k)).map((k) => `<dt>${STAT_NAMES[k]}</dt><dd>${fmtStat(k, hs[k])}</dd>`).join("")}${extra}
      ${this.game.spellDps(hs) > 0 ? `<dt>${tx("Dégâts des sorts par seconde")}</dt><dd>${fmt(Math.round(this.game.spellDps(hs)))}</dd>` : ""}
      ${this.game.droneDps(hs) > 0 ? `<dt>${tx("Dégâts du drone par seconde")}</dt><dd title="${esc(tx(RELICS.drone.effect))}">${fmt(Math.round(this.game.droneDps(hs)))}</dd>` : ""}
      <dt>${tx("Potions de soin")}</dt><dd>${S.potions}</dd><dt>${tx("Or")}</dt><dd id="goldtxt"></dd>
      ${S.prestige.count ? `<dt>${tx("Ascensions")}</dt><dd>${S.prestige.count} · ✦ ${S.prestige.shards}</dd>` : ""}</dl>${this.powerSourcesHTML()}</details></div>`;
    // (it. 3083) « Compagnon : X » coupé net par les icônes des sorts (six à 1280 px, partie avancée : « Compag ») : s’il ne tient pas,
    // le nom seul (portrait à côté, phrase entière dans l'infobulle), avec « … » au besoin
    // (mesuré une seconde fois quand les polices sont prêtes : la police de secours n’a pas la même largeur)
    const fitDuo = () => {
      const dt = $(this.root, "#p-hero .duotag"), full = dt && dt.querySelector(".dfull");
      if (!full) return;
      dt.classList.remove("short");
      if (full.offsetParent) dt.classList.toggle("short", full.scrollWidth > full.clientWidth + 1);
    };
    fitDuo();
    if (!this.duoFontsOk) { this.duoFontsOk = true; document.fonts?.ready.then(fitDuo); }
    this.tick();
  }

  /** (it. 1130) « Sources de puissance » : ce que chaque système multiplie (recalculé au plus toutes les 2 s). */
  powerSourcesHTML() {
    const now = Date.now();
    if (this._psrc && now - this._psrc.t < 2000) return this._psrc.html;
    const NAMES = { equip: "Équipement", talents: "Talents", flower: "Compétences", graph: "Grand graphe", relics: "Reliques", stars: "Constellations", pet: "Familiers", partner: "Compagnon" };
    const x = (m) => "×" + (m < 2 ? dec(m.toFixed(2)) : m < 10 ? dec(m.toFixed(1)) : fmtShort(m)); // ×1,03 et non ×1,0
    const list = powerSources(this.game.S).map(([k, m]) => `<span>${esc(tx(NAMES[k]))} <b>${x(m)}</b></span>`).join(csep());
    const html = list ? `<p class="note tight psrc" title="${esc(tx("Puissance du héros divisée par ce qu’elle serait sans cette source."))}">${tx("Sources de puissance")}${colon()}${list}</p>` : "";
    this._psrc = { t: now, html };
    return html;
  }

  renderBag() {
    if (this.dnd) return; // glissement en cours : ne pas remplacer l'objet tenu ni les surbrillances
    const S = this.game.S, cells = [];
    const useless = this.game.nonUpgradeItems(), uselessGold = useless.reduce((a, it) => a + sellValue(it), 0), tr = this.game.transmutePlan(); // (it. 1096) ce que vend le bouton
    // Affichage trié (le sac lui-même garde l'ordre d'arrivée) : améliorations ▲, puis rareté, puis emplacement.
    const slotOrder = Object.keys(SLOTS), up = new Map(S.bag.map((it) => [it.id, this.game.isUpgrade(it)]));
    const shown = [...S.bag].sort((a, b) => (up.get(b.id) - up.get(a.id)) || (b.r - a.r) || (slotOrder.indexOf(a.slot) - slotOrder.indexOf(b.slot)) || (b.il - a.il));
    for (let i = 0; i < S.bagSize; i++) {
      const it = shown[i];
      cells.push(it ? this.slotBtn(it, it.slot, "bag") : `<div class="slot emptyslot" aria-hidden="true"></div>`);
    }
    const full = S.bag.length >= S.bagSize;
    const selIt = this.getSel();
    if (selIt) { // détail de l'objet sous la grille, à la place des commandes (elles reviennent avec « ← sac »)
      $(this.root, "#p-bag").innerHTML = `<h2>${tx("Sac")} <small>${S.bag.length} / ${S.bagSize}</small></h2><div class="bag">${cells.join("")}</div>${this.itemDetailHTML(selIt)}`;
      return;
    }
    $(this.root, "#p-bag").innerHTML = `<h2>${tx("Sac")} <small${full ? ` ${tx("class=\"warn\" title=\"Sac plein : les nouveaux objets restent au sol. Vends ou transmute pour faire de la place.\"")}` : ""}>${full ? tx("plein · ") : ""}${S.bag.length} / ${S.bagSize}</small>${S.best <= 10 && S.prestige.count === 0 && this.game.hasUpgrade() ? ` <span class="baghint">${tx("▲ double-clic : équiper")}</span>` : ""} <button class="linkbtn bagsort" data-action="bagsort" title="${esc(tx("Ranger le sac : améliorations, puis rareté, puis niveau"))}">⇅</button> <span class="note help" title="${esc(tx("▲ signale un objet plus puissant que ce que porte ton héros.") + " " + tx("Rareté : • peu commun, •• rare, ••• épique, ★ légendaire."))}">ⓘ</span></h2><div class="bag">${cells.join("")}</div>
      <div class="row">${hasUnlock(S, "bulkEquip") ? `<button data-action="sellless"${useless.length ? "" : " disabled"} title="${esc(tx("Vend tout ce qui n’est pas plus puissant que ton équipement actuel, légendaires et pièces de panoplie compris."))}">${tx("Vendre ce qui ne m’améliore pas{0}", { 0: useless.length ? ` ${tx("({0} · {1} or)", { 0: useless.length, 1: fmt(uselessGold) })}` : "" })}</button>
      <button data-action="autoequip"${this.game.hasUpgrade() ? ` class="primary"` : ` disabled title="${esc(tx("Rien de mieux dans le sac : ton équipement est déjà le meilleur."))}"`}>${tx("Équiper le meilleur{0}", { 0: this.game.hasUpgrade() ? " ▲" : "" })}</button>` : lockLink(S, "bulkEquip")}
      ${hasUnlock(S, "transmute") ? `<button data-action="transmute"${tr.made ? "" : " disabled"} title="${esc(tx("3 objets inutiles d’une même rareté → 1 objet de la rareté au-dessus (jusqu’à légendaire)."))}">${tx("Transmuter{0}", { 0: tr.made ? ` ${tx("({0} nouveau{1})", { 0: tr.made, 1: tr.made > 1 ? "x" : "" })}` : " (3 → 1)" })}</button>` : lockLink(S, "transmute")}</div>
      ${hasUnlock(S, "autoSell") ? `<div class="sellrow"><span>${tx("Vendre dès qu’ils tombent :")}</span>${[["common", "Vendre les communs dès qu’ils tombent"], ["uncommon", "Vendre les peu communs dès qu’ils tombent"], ["rare", "Vendre les rares dès qu’ils tombent"]]
        .map(([r, label]) => `<label class="toggle" title="${esc(tx(label))}"><input type="checkbox" data-action="as" data-r="${r}"${S.autoSell[r] ? " checked" : ""}> ${esc(lc(RARITIES.find((x) => x.id === r).name))}</label>`).join("")}</div>` : lockLink(S, "autoSell")}
      ${this.autosHTML(S)}
`;
  }

  /** (it. 744) Automatismes achetés (valet, creuset, forge, marchand, herboriste, forgeron des astres) : avec les
   *  textes longs (allemand, 1280 px) les 6 cases sous le sac faisaient défiler l'onglet ; au-delà d'une (it. 985 ; 2 avant), elles passent
   *  dans « Automatismes (actifs / total) », ouvert dans la fenêtre large (MODAL_DETAILS ; rien ne grandit). */
  autosCount(S) {
    const l = [["armsValet", "autoEquipDrops"], ["crucible", "autoTransmute"], ["masterForge", "autoForge"], ["trader", "autoTrade"], ["herbalist", "autoBuffs"], ["starSmith", "autoAnvil"]]
      .filter(([u]) => hasUnlock(S, u));
    return [l.filter(([, k]) => S.settings[k] !== false).length, l.length];
  }

  autosHTML(S) {
    const list = [
      [hasUnlock(S, "armsValet"), "autoEquipDrops", `<label class="toggle"><input type="checkbox" data-action="valet"${S.settings.autoEquipDrops !== false ? " checked" : ""}> ${tx("Valet d’armes : équiper tout seul les objets plus puissants")}</label>`],
      [hasUnlock(S, "crucible"), "autoTransmute", `<label class="toggle"><input type="checkbox" data-action="crucible"${S.settings.autoTransmute !== false ? " checked" : ""}> ${tx("Creuset perpétuel : transmuter quand le sac se remplit")}</label>`],
      [hasUnlock(S, "masterForge"), "autoForge", `<label class="toggle"><input type="checkbox" data-action="mforge"${S.settings.autoForge !== false ? " checked" : ""}> ${tx("Maître de forge : forger l’équipement porté avec l’or en trop")}</label>`],
      [hasUnlock(S, "trader"), "autoTrade", `<label class="toggle"><input type="checkbox" data-action="trader"${S.settings.autoTrade !== false ? " checked" : ""}> ${tx("Marchand attitré : acheter et équiper les objets qui renforcent le héros")}</label>`],
      [hasUnlock(S, "herbalist"), "autoBuffs", `<label class="toggle"><input type="checkbox" data-action="herbs"${S.settings.autoBuffs !== false ? " checked" : ""}> ${tx("Herboriste perpétuel : racheter les élixirs et parchemins")}</label>`],
      [hasUnlock(S, "starSmith"), "autoAnvil", `<label class="toggle"><input type="checkbox" data-action="sanvil"${S.settings.autoAnvil !== false ? " checked" : ""}> ${tx("Forgeron des astres : remonter l’équipement porté au niveau du record")}</label>`],
    ].filter((x) => x[0]);
    // (it. 985) dès 2 : deux cases longues (russe, 1280 px, Valet d'armes + Maître de forge) faisaient défiler l'onglet de 35 px
    if (list.length <= 1) return list.map((x) => x[2]).join("");
    const [on] = this.autosCount(S);
    return `<details class="autosbox" data-keep="autos"${this.kept.has("autos") ? " open" : ""}><summary>${tx("Automatismes ({0} / {1})", { 0: on, 1: list.length })}</summary><div class="autos-body">${list.map((x) => x[2]).join("")}</div></details>`;
  }

  getSel() {
    const s = this.selected;
    if (!s) return null;
    return s.from === "equip" ? this.game.S.equip[s.slot] : this.game.findBagItem(s.id);
  }

  renderDetail() {
    if (this.dnd) return;
    const el = $(this.root, "#p-detail"), S = this.game.S;
    { // Panneau Équipement toujours visible ; le détail d'un objet s'ouvre sous le sac (demande de Victor).
      const v = heroVisual(S);
      const rows = SLOT_KEYS.map((k) => {
        const e = S.equip[k];
        return `<li class="eqline">${this.slotBtn(e, k, "equip")}<div class="si">${e
          ? `<div class="nm rc${e.r}">${esc(itemName(e))}${e.plus ? " +" + e.plus : ""}</div><div class="sub">${SLOTS[k].name}${tx(", niveau {0}{1}", { 0: e.il, 1: e.power && POWER_INDEX[e.power] ? ` · ★ ${esc(POWER_INDEX[e.power].name)}` : "" })}</div>`
          // (it. 2697) vide : sur deux lignes comme un objet porté (allemand à 1280 px : « Handschuhe: le… » coupé sur une partie neuve)
          : `<div class="nm empty">${SLOTS[k].name}</div><div class="sub">${tx("vide")}</div>`}</div></li>`;
      }).join("");
      // Demande E de Victor : « clique un objet » ne disait pas pourquoi : on dit ce que fait le clic.
      // (it. 957) l'aide « clic sur un objet » n'a de sens qu'une fois un objet porté (partie neuve : rien à cliquer)
      const anyEq = Object.values(S.equip || {}).some(Boolean);
      // (it. 2118) l'aide dans un ⓘ : écrite en entier dans le titre, elle était coupée en plein mot (« détails e… ») à 1920 px
      el.innerHTML = `<h2>${tx("Équipement")}${anyEq ? ` <small><span class="help" title="${esc(hasUnlock(S, "forge") ? tx("clic sur un objet : détails et forge") : tx("clic sur un objet : détails"))}">ⓘ</span></small>` : ""}</h2>
        <div class="eqview"><img class="heroport${v.aura ? " legend" : ""}" src="${dressedPortraitURL(S.cls, v)}" alt="${esc(tx("Ton héros et son équipement"))}">
        <ul class="eqlist">${rows}</ul></div>`;
    }
  }

  /** Détail de l'objet sélectionné (sac ou équipement), affiché dans le panneau Sac, sous la grille : le verdict et
   *  les boutons d'abord (visibles sans défiler), puis les statistiques, serrées ; la note de forge en infobulle. */
  itemDetailHTML(it) {
    const S = this.game.S, fromBag = this.selected.from === "bag";
    const r = RARITIES[it.r], m = itemMult(it), cur = fromBag ? S.equip[it.slot] : null;
    const keys = Object.keys(STAT_NAMES).filter((k) => it.st[k] != null || (cur && cur.st[k] != null));
    const lines = keys.map((k) => {
      const v = (it.st[k] || 0) * m;
      let d = "";
      if (fromBag) {
        const dv = v - (cur ? (cur.st[k] || 0) * itemMult(cur) : 0);
        if (Math.abs(dv) >= 0.05) d = ` <span class="${dv > 0 ? "delta-p" : "delta-n"}">(${dv > 0 ? "+" : "−"}${fmtStat(k, Math.abs(dv))})</span>`;
      }
      return `<li><span>${STAT_NAMES[k]}</span><span>${v ? "+" + fmtStat(k, v) : "—"}${d}</span></li>`;
    }).join("");
    let verdict = "";
    if (fromBag) {
      const d = this.game.upgradeDelta(it);
      verdict = `<p class="verdict ${d > 0.005 ? "delta-p" : d < -0.005 ? "delta-n" : ""}">${cur ? tx("Puissance du héros : ") + (d >= 0 ? "+" : "−") + Math.abs(Math.round(d * 100)) + unit("%") : tx("Emplacement vide : à équiper !")}</p>`;
    }
    const fc = forgeCost(it, S), canForge = it.plus < MAX_PLUS && S.gold >= fc;
    // Sans ligne de titre « Objet » (demande 18) : le retour au sac est dans l'en-tête de l'objet.
    return `<div class="bagdetail">
      <div class="detail-head"><img src="${itemIconURL(it)}" alt=""><div class="dh-main">
        <div class="nm rc${it.r}">${esc(itemName(it))}${it.plus ? " +" + it.plus : ""}</div>
        <div class="sub">${itemKindLine(it)}${fromBag ? "" : tx(", équipé")}</div></div>
        <button class="linkbtn back" data-action="desel">${tx("← sac")}</button></div>
      ${verdict}
      <div class="row">${fromBag
        ? `<button data-action="equip">${tx("Équiper")}</button><button data-action="sell">${tx("Vendre ({0} or)", { 0: fmt(sellValue(it)) })}</button>`
        : `<button data-action="unequip"${this.game.bagFull() ? " disabled" : ""}>${tx("Retirer")}</button>`}
        ${hasUnlock(S, "starAnvil") && it.il < S.best ? `<button data-action="itemlevel"${S.gold >= levelUpCost(it, S) ? "" : " disabled"} title="${esc(tx("Remonte cet objet au niveau de ton record : ses statistiques grandissent, le reste est conservé."))}">${tx("Mettre au niveau {0} ({1} or)", { 0: S.best, 1: fmt(levelUpCost(it, S)) })}</button>` : ""}
        ${!hasUnlock(S, "forge") ? lockLink(S, "forge") : ""}${hasUnlock(S, "forge") && RARITIES[it.r].affixes ? `<button data-action="reforge"${S.gold >= reforgeCost(it) ? "" : " disabled"} title="${esc(tx("Tire au hasard de nouveaux bonus secondaires. Rareté, forge, pouvoir et panoplie sont conservés."))}">${tx("Réforger ({0} or)", { 0: fmt(reforgeCost(it)) })}</button>` : ""}
        ${hasUnlock(S, "forge") ? `<button data-action="forge"${canForge ? "" : " disabled"} title="${esc(tx("Chaque niveau de forge ajoute 10{0}% à toutes les statistiques de l’objet. La forge ne peut pas échouer.", { 0: NB }))}">${it.plus >= MAX_PLUS ? tx("Amélioration maximale") : `${tx("Forger +{0} ({1} or)", { 0: it.plus + 1, 1: fmt(fc) })}`}</button>` : ""}</div>
      <ul class="lines tight">${lines}</ul>${power(it, S.equip)}</div>`;
  }

  /** « Quoi de neuf » (game/news.js) : la liste des nouveautés dans la fenêtre modale. */
  /** Raccourcis clavier : fenêtre large sur deux colonnes (dépliée dans les Réglages, la liste faisait défiler l'onglet). */
  /** Contenu d'une section repliable dans la fenêtre large (titre = son résumé). Un bouton ou lien dedans la referme. */
  showDetails(d) {
    const body = d.cloneNode(true); body.querySelector("summary")?.remove();
    // (it. 1125) un résumé court (« choisir · 5 ») peut porter son titre complet dans data-modal-title
    const sm = d.querySelector("summary");
    $(this.root, "#mt").textContent = sm.dataset.modalTitle || sm.textContent.trim();
    const mb = $(this.root, "#mbody");
    mb.innerHTML = `<div class="modalwide">${body.innerHTML}</div>`;
    // (it. 744) une case à cocher (Automatismes) ne ferme pas la fenêtre : on peut en changer plusieurs
    mb.firstElementChild.addEventListener("click", (e) => { if (e.target.closest("[data-tab], [data-action]") && !e.target.closest("label.toggle, [data-keepopen]")) $(this.root, "#modal").hidden = true; }); // (it. 1133) data-keepopen : choix en série
    $(this.root, "#modal").hidden = false;
    $(this.root, "#modal [data-action=closemodal]").focus({ preventScroll: true });
  }

  showKeys() {
    const K = [[tx("Changer d’onglet"), "1 … 9, 0, -, ="], [tx("Équiper le meilleur"), "E"], [tx("Vendre ce qui n’améliore pas"), "V"],
      [tx("Ranger le sac"), "S"], [tx("Transmuter les objets inutiles"), "T"], [tx("Réclamer une quête terminée (toutes avec le Bureau des contrats)"), "R"],
      [tx("Confirmer une fenêtre"), tx("Entrée")], [tx("Fermer le panneau"), tx("Échap")], [tx("Réduire en mode mini"), "M"], [tx("Couper / rallumer le son"), "C"], [tx("Couper / rallumer la musique"), "B"],
      [tx("Acheter le prochain déblocage (s’il est prêt)"), "U"], [tx("Attraper l’étoile filante ou la pépite d’or"), "F"], [tx("Ouvrir le Journal (Statistiques)"), "J"], [tx("Compétences : aller au nœud suivant, l’apprendre"), `Tab · ${tx("Entrée")}`], [tx("Carte : parcourir les zones atteintes, y aller"), `← → ↑ ↓ · ${tx("Entrée")}`],
      // (it. 2119) le libellé disait l'inverse : un clic monte au maximum, Maj n'ajoute qu'un rang (comme « +1 »)
      [tx("Talents : un seul rang (comme « +1 »)"), `${tx("Maj")} + ${tx("Entrée")} / ${tx("clic")}`],
      [tx("Annuler le dernier choix (Talents, Compétences)"), "Z"], [tx("Talents, compétences et sac : se déplacer"), "← → ↑ ↓"]];
    $(this.root, "#mt").textContent = tx("Raccourcis clavier");
    $(this.root, "#mbody").innerHTML = `<ul class="lines keylist">${K.map(([l, k]) => `<li><span>${esc(l)}</span><b>${esc(k)}</b></li>`).join("")}</ul>
      <p class="note">${tx("Actifs quand le panneau est ouvert et que tu as cliqué dedans.")}</p>`;
    $(this.root, "#modal").hidden = false;
    $(this.root, "#modal [data-action=closemodal]").focus({ preventScroll: true });
  }

  /** `seen` : dernière édition déjà lue (0 : toutes les éditions). */
  showNews(seen = 0, skip = 0) {
    // Même gabarit que les autres fenêtres (titre #mt, contenu #mbody) : elles restent utilisables ensuite.
    $(this.root, "#mt").textContent = tx("Quoi de neuf");
    const { items, older, shown } = newsShown(seen, skip);
    // (it. 2594) les plus anciennes se lisent page par page (bouton), la fenêtre ne défile toujours pas
    $(this.root, "#mbody").innerHTML = `<ul class="lines newslist${items.length > 12 ? " dense" : ""}">${items.map((t) => `<li><span>${esc(tx(t))}</span></li>`).join("")}</ul>`
      // (it. 2612) sur une page ancienne : « ← Plus récentes » ramène à la première (avant : fermer et rouvrir)
      + (older || skip ? `<p class="note">${skip ? `<button class="linkbtn lock more" data-action="news-older" data-seen="${seen}" data-skip="0">${esc(tx("← Plus récentes"))}</button> ` : ""}${older ? `<button class="linkbtn lock more" data-action="news-older" data-seen="${seen}" data-skip="${skip + shown}">${esc(txn(older, "… et {n} nouveauté plus ancienne.|… et {n} nouveautés plus anciennes."))} →</button>` : ""}</p>` : "");
    $(this.root, "#modal").hidden = false;
    $(this.root, "#modal [data-action=closemodal]").focus({ preventScroll: true });
  }

  /** (it. 1144) Notes d'une version distribuée (news.js, NEWS_RELEASES) : ses nouveautés majeures, même fenêtre. */
  showRelease(rel = NEWS_RELEASES[NEWS_RELEASES.length - 1]) {
    $(this.root, "#mt").textContent = tx("Nouveautés de la version {0}", { 0: rel.version });
    // (it. 2614) versions voisines : « ← 0.1.6 » / « 0.1.8 → » (avant, seules les notes de la dernière se relisaient)
    const i = NEWS_RELEASES.indexOf(rel), prev = NEWS_RELEASES[i - 1], next = NEWS_RELEASES[i + 1];
    const nav = (r, label) => `<button class="linkbtn lock more" data-action="release-nav" data-v="${esc(r.version)}">${esc(label)}</button>`;
    $(this.root, "#mbody").innerHTML = `<ul class="lines newslist">${rel.items.map((t) => `<li><span>${esc(tx(t))}</span></li>`).join("")}</ul>`
      + (prev || next ? `<p class="note">${prev ? nav(prev, "← " + prev.version) : ""} ${next ? nav(next, next.version + " →") : ""}</p>` : "");
    $(this.root, "#modal").hidden = false;
    $(this.root, "#modal [data-action=closemodal]").focus({ preventScroll: true });
  }

  /** Prochain déblocage : objectif visible en permanence (zone record, puis or). */
  goalHTML(S) {
    if (!tabOpen(S, "shop")) { // pas de déblocage avant la boutique (signalé par Victor) : la prochaine découverte (onglet)
      const next = Object.values(TAB_GATES).filter((g) => g.zone > recordZone(S)).sort((a, b) => a.zone - b.zone)[0];
      if (!next) return "";
      const k = Math.min(1, recordZone(S) / next.zone);
      return `<div class="goal" role="status"><img src="${shopIconURL("map", 2)}" alt=""><span class="gtxt"><small>${tx("Prochaine découverte")}</small> ${tx("zone {0}", { 0: next.zone })} (${recordZone(S)} / ${next.zone})</span>
        <span class="gbar"><i style="width:${Math.round(k * 100)}%"></i></span></div>`;
    }
    const u = nextUnlock(S);
    if (!u) { // tout est débloqué : l'objectif devient le record de toutes les courses
      const rec = recordZone(S), k = Math.min(1, S.zone / rec);
      return `<button class="goal${S.zone >= rec ? " ready" : ""}" data-tab="ascension">
        <img src="${shopIconURL("trophy", 2)}" alt=""><span class="gtxt"><small>${tx("Prochain objectif")}</small> ${tx("battre ton record : zone {0}", { 0: rec })} (${S.zone} / ${rec})</span>
        <span class="gbar"><i style="width:${Math.round(k * 100)}%"></i></span></button>`;
    }
    const zoneOk = unlockAvailable(S, u);
    const k = zoneOk ? Math.min(1, S.gold / u.price) : Math.min(1, recordZone(S) / u.zone);
    const ready = zoneOk && S.gold >= u.price;
    // (it. 928) il ne manque que de l'or : temps estimé au rythme actuel des victoires (moins de 48 h)
    const eta = zoneOk && !ready ? this.game.goldEta(u.price - S.gold) : null, etaTxt = eta != null && eta < 48 * 3600 ? " · " + tx("≈ {0}", { 0: durText(Math.max(60, eta)) }) : "";
    const what = zoneOk ? (ready ? tx("cliquer pour l’acheter ({0} or)", { 0: fmt(u.price) }) : `${fmt(S.gold)} / ${tx("{0} or", { 0: fmt(u.price) })}${etaTxt}`) : tx("Atteindre la zone {0}", { 0: u.zone }) + ` (${recordZone(S)} / ${u.zone})`;
    // Prêt : un clic l'achète tout de suite (au lieu d'ouvrir la boutique puis d'y cliquer).
    return `<button class="goal${ready ? " ready" : ""}" ${ready ? `data-action="goal-buy" data-id="${u.id}"` : `data-tab="shop" data-sec="unlocks"`} title="${esc(`${u.name} · ${what}\n${u.desc}`)}">
      <img src="${shopIconURL(u.icon, 2)}" alt=""><span class="gtxt"><small>${tx("Prochain déblocage")}</small> ${esc(u.name)} · ${what}</span>
      <span class="gbar"><i style="width:${Math.round(k * 100)}%"></i></span></button>`;
  }

  /** Prochain boss majeur à 10 zones au plus, relique pas encore gagnée (demande S) : une ligne dans la zone. */
  relicAheadHTML(S) {
    // (it. 611) relique déjà gagnée mais pas au niveau maximal : le gardien la renforcera
    // (it. 638) le Briseur d'Étoiles (zone 200) garde la Couronne : annoncé comme les lieutenants
    const briseur = { zone: FINAL_ZONE, name: FINAL_BOSS.name, relic: "crown" };
    const mb = [...MAJOR_BOSSES, briseur, ...ECHO_BOSSES].find((b) => b.zone >= S.zone && b.zone - S.zone <= 10 && relicUpgradable(S, b.relic, !!b.echo));
    if (!mb) return "";
    const r = RELICS[mb.relic], lv = relicLevel(S, mb.relic);
    // (it. 1010) gardien = boss de la zone en cours : sans répéter la zone et son nom (déjà sur la ligne « Boss : … »)
    const here = mb.zone === S.zone;
    const txt = here ? (lv ? tx("Ce boss renforcera {0} (niveau {1} → {2}).", { 0: tx(r.name), 1: lv, 2: lv + 1 }) : tx("Ce boss garde une relique, {0}.", { 0: tx(r.name) }))
      : lv ? tx("Zone {0} : {1} renforcera {2} (niveau {3} → {4}).", { 0: mb.zone, 1: majorName(mb), 2: tx(r.name), 3: lv, 4: lv + 1 })
      : tx("Zone {0} : {1} garde une relique, {2}.", { 0: mb.zone, 1: majorName(mb), 2: tx(r.name) });
    return `<p class="note tight relicahead" title="${esc(tx(r.effect))}"><img src="${relicIconURL(mb.relic, 1)}" alt=""> ${txt}</p>`;
  }

  renderZone() {
    const S = this.game.S, Z = this.game.zoneDef(), b = monsterBase(S.zone, false), bb = monsterBase(S.zone, true, Z.boss);
    // (it. 2058) PV du vrai boss (lieutenant, écho ou Briseur : bossHpFactor) ; (it. 2059) sans son nom : la ligne suivante
    // (« Boss : Chapeau-Pourpre l'Éveillé ») le nomme, et celle-ci donnait l'espèce (« champignard vénéneux ») : deux noms différents
    const rows = RARITIES.map((r, i) => `<tr><td class="rc${i}">${r.name}</td><td>${r.weight}${unit("%")}</td></tr>`).join("");
    const names = Z.monsters.map((m) => MONSTERS[m].name);
    const list = listJoin(names);
    $(this.root, "#p-zone").innerHTML = `<h2>${tx("Zone {0}", { 0: S.zone })} <small>${recordZone(S) > S.best ? tx("course : {0} · record : {1}", { 0: S.best, 1: recordZone(S) }).split(" · ").map((x) => `<span class="nw">${esc(x)}</span>`).join(" · ") : tx("record : {0}", { 0: S.best })}</small></h2>
      ${/* (it. 2701) la marque de boucle (« + ») reste collée au nom : en portugais à 1366 px, elle passait seule à la ligne */ ""}<p class="zname">${esc(this.game.zoneName()).replace(/ ([+＋])/g, "\u00a0$1")}</p>
      <p class="note tight" title="${esc(list)}">${names.length} ${tx("types de monstres, ~{0} PV. Boss : {1} PV.", { 0: fmt(b.hp), 1: fmt(bb.hp * bossHpFactor(S.zone) * (1 - bossWear(S, S.zone))) })}${
        // (it. 1010) boss épuisé : « (−5 %) » après ses PV, la phrase en info-bulle (une ligne de moins : en russe à
        // 1280 px, avec les capacités et une relique annoncée, « Zone suivante » passait sous le bord)
        bossWear(S, S.zone) ? ` <span class="wear" title="${esc(tx("Boss épuisé par tes tentatives : −{0} % de PV jusqu’à ce que tu le battes.", { 0: Math.round(bossWear(S, S.zone) * 100) }))}">(−${Math.round(bossWear(S, S.zone) * 100)}${unit("%")})</span>` : ""}</p>
      <p class="note tight bossmech">${tx("Boss :")}${wsp()}<b class="bname">${esc(bossName(S.zone))}</b>${cend()}${wsp()}${tx("Capacités du boss :")}${wsp()}${bossMechanics(S.zone).map((id) => {
          // Malédiction, venin : la parade, si le joueur a déjà vu le Talisman de pureté
          const parry = PURE_PARRIES.includes(id) && (S.powersSeen || {}).p_pure ? "\n" + tx("Parade : {0}", { 0: tx("Talisman de pureté") }) : "";
          // (it. 4338) Carapace dorée, la seule qui récompense : en or (.tint, assombrie en thème clair)
          const gold = id === "goldshell" ? ` class="tint" style="--c:#ffd34d"` : "";
          return `<b${gold} title="${esc(BOSS_MECHANICS[id].desc + parry)}">${esc(BOSS_MECHANICS[id].name)}</b>`; }).concat(bossSkillHTML(S)).join(csep())}${cend()}</p>
      ${this.relicAheadHTML(S)}
      ${this.game.stuckInfo() ? `<p class="note tight stucktips" title="${esc(stuckTipsText(this.game, 3).join(" · "))}">⚠ ${esc(tx("Pistes :"))}${wsp()}${esc(stuckTipsText(this.game, majorBoss(S.zone) || isFinalZone(S.zone) ? (bossMechanics(S.zone).length >= 4 ? 1 : 2) : 3).join(" · ")) /* (it. 2063) zone d'un lieutenant ou du Briseur : la carte porte déjà la relique gardée ; deux pistes (russe, 1280 px : 16 px de défilement en zone 200) ; (it. 2070) une seule face à quatre capacités ou plus (Briseur, échos : 7 px selon l'or et l'usure du boss) */}</p>` : "" /* (it. 1464) héros bloqué : les pistes restent visibles ici après la bulle */}
      <div class="kv"><span>${tx("Avant le boss")}</span><span id="killtxt"></span></div><div class="bar"><i id="killbar"></i></div>
      <label class="toggle"><input type="checkbox" data-action="adv"${S.autoAdvance ? " checked" : ""}> ${tx("Passer à la zone suivante après le boss")}</label>
      <div class="row"><button data-action="zprev"${S.zone > 1 ? "" : ` disabled title="${esc(tx("Ton héros est déjà dans la première zone."))}"`}>${tx("Zone précédente")}</button>
      <button data-action="znext"${S.zone < S.best ? "" : ` disabled title="${esc(tx("Bats le boss de cette zone pour ouvrir la suivante."))}"`}>${tx("Zone suivante")}</button></div>
      <details class="rates-box" data-keep="rates"${this.kept.has("rates") ? " open" : ""}><summary>${tx("Chances de butin")}</summary>
      <p class="note tight">${dec(String(Math.round(DROP_CHANCE * earlyPace(S) * 1000) / 10))}${NB}${tx("% par monstre, 100{0}% sur le boss (rare minimum) et sur les élites dorés ({1}{2}% des monstres, or ×{3}). Si un objet tombe, sa rareté suit ce tableau :", { 0: NB, 1: Math.round(ELITE.chance * 100), 2: NB, 3: ELITE.gold })}</p>
      <table class="rates">${rows}</table><p class="note">${tx("Ces taux sont fixes et identiques pour tout le monde. Élites vaincus : {0}.", { 0: S.stats.elites || 0 })}</p></details>`;
    this.tick();
  }

  /** Mises à jour légères (barres, or, comptes à rebours) sans reconstruire le HTML. */
  tick() {
    if (this.tab !== "adventure") {
      if (this.tabs[this.tab].tick()) this.renderAll();
      return;
    }
    const S = this.game.S, r = this.root;
    const xb = $(r, "#xpbar");
    if (xb) {
      xb.style.width = (100 * S.xp / this.game.xpNeed()) + "%";
      // (it. 998) format court (3 chiffres) : « 183,42 T / 278,69 T » passait sur deux lignes en polonais à 1280 px
      $(r, "#xptxt").textContent = fmtShort(S.xp) + " / " + fmtShort(this.game.xpNeed());
      $(r, "#goldtxt").textContent = fmt(S.gold);
    }
    const kb = $(r, "#killbar");
    if (kb) {
      const nk = this.game.lineup().length; // (it. 1852) série de 7 à 13 monstres
      kb.style.width = (100 * Math.min(S.kills, nk) / nk) + "%";
      $(r, "#killtxt").textContent = S.kills >= nk ? tx("Boss en approche") : S.kills + " / " + nk;
    }
  }

  /* ---------- Interactions ---------- */
  onClick(e) {
    // (it. 2123, ergonomie) un clic sur le fond d'une fenêtre (hors de son cadre) la ferme : la confirmation est ANNULÉE
    if (e.target.id === "confirm" || e.target.id === "modal") {
      const fromBg = this.downBg === e.target.id || e.detail === 0; // detail 0 : clic sans souris (clavier, autotest)
      this.downBg = null;
      if (fromBg) { if (e.target.id === "confirm") this.closeConfirm(); else this.closeModal(); }
      return;
    }
    const t = e.target.closest("[data-tab]");
    if (t) {
      if (t.closest("#modal")) $(this.root, "#modal").hidden = true;
      // Lien vers un sous-onglet précis (ex. déblocages de la boutique, demande 18).
      if (t.dataset.sec && this.tabs[t.dataset.tab]) this.tabs[t.dataset.tab].sec = t.dataset.sec;
      this.setTab(t.dataset.tab); return;
    }
    const b = e.target.closest("[data-action],[data-speed]");
    if (!b || b.disabled) return;
    const g = this.game;
    if (b.dataset.speed) {
      this.root.querySelectorAll("[data-speed]").forEach((x) => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
      this.onSpeed?.(+b.dataset.speed);
      return;
    }
    const a = b.dataset.action;
    if (a === "s-chest") { // coffre acheté : ouverture animée
      const it = g.buyChest(b.dataset.id);
      this.renderAll();
      if (it) this.revealChest(b.dataset.id, it);
      return;
    }
    if (a === "chron-play") { this.game.emit("chronicleReplay", { id: b.dataset.id }); return; }
    if (a === "relic-play") { this.game.emit("relicReplay", { id: b.dataset.id }); return; } // (it. 631) revoir la scène d'une relique
    if (a === "todo-do") { this.todoDo(b.dataset.what); b.disabled = true; b.textContent = "✓ " + b.textContent.replace(/^✦ /, ""); this.renderAll(); this.refreshTodoLinks(b.parentElement); return; }
    if (a === "release-nav") { const r = NEWS_RELEASES.find((x) => x.version === b.dataset.v); if (r) this.showRelease(r); return; } // (it. 2614)
    if (a === "open-todo") { // (it. 2934) note du résumé d'absence : la liste « À faire » complète, d'un clic
      this.setTab("adventure"); this.renderAll();
      const d = this.root.querySelector("[data-pane=adventure]:not([hidden]) [data-keep=hero-todo]");
      if (d) this.showDetails(d);
      return;
    }
    if (a === "news-older") { this.showNews(+b.dataset.seen || 0, +b.dataset.skip || 0); return; } // (it. 2594)
    if (a === "goal-buy") { g.buyUnlock(b.dataset.id); b.disabled = true; b.textContent = "✓ " + b.textContent; this.renderAll(); this.refreshTodoLinks(b.parentElement); return; } // le résumé d'absence reste ouvert
    if (a === "reveal-equip") { const it = g.findBagItem(+b.dataset.id); if (it) g.equip(it); $(this.root, "#modal").hidden = true; this.renderAll(); return; }
    const owner = TABS.find((x) => x.prefix && a.startsWith(x.prefix));
    if (owner) { this.tabs[owner.id].onAction(a, b, e); this.renderAll(); return; }
    const it = this.getSel();
    switch (a) {
      case "sel":
        this.selected = b.dataset.from === "bag" ? { from: "bag", id: +b.dataset.id } : { from: "equip", slot: b.dataset.slot };
        if (b.dataset.from === "equip" && !g.S.equip[b.dataset.slot]) {
          // (it. 907) emplacement vide : la fiche du meilleur objet du sac pour cet emplacement (bouton « Équiper »)
          const cands = g.S.bag.filter((x) => x && x.slot === b.dataset.slot);
          const best = cands.sort((x, y) => g.upgradeDelta(y) - g.upgradeDelta(x))[0];
          this.selected = best ? { from: "bag", id: best.id } : null;
        }
        break;
      case "desel": this.selected = null; break;
      case "equip": if (it) { g.equip(it); this.selected = { from: "equip", slot: it.slot }; } break;
      case "sell": if (it) {
        // (it. 2174) l'objet suivant est sélectionné après une vente : un double clic involontaire en vendrait deux ; un second clic à
        // moins de 350 ms est ignoré
        if (Date.now() - (this.lastSellT || 0) < 350) return;
        // (it. 2174, moins de clics) après la vente, l'objet qui prend sa place dans le sac est sélectionné : on enchaîne les ventes
        const go = () => { this.lastSellT = Date.now(); const i = g.S.bag.findIndex((x) => x.id === it.id); g.sell(it); const nx = i >= 0 ? g.S.bag[i] || g.S.bag[i - 1] : null;
          this.selected = nx ? { from: "bag", id: nx.id } : null; g.R.manualSells = (g.R.manualSells || 0) + 1; this.renderAll(); }; // (it. 1546) astuce « bulksell » (hints.js)
        // (it. 2127, ergonomie) objet précieux (légendaire, pièce de panoplie, forgé) : la vente, sans retour, se confirme ; les
        // autres se vendent d'un clic comme avant
        if (it.r >= LEGENDARY || it.set || it.plus > 0) {
          this.confirm(tx("Vendre {0} ?", { 0: itemName(it) }), tx("Objet précieux (légendaire, panoplie ou forgé) : la vente est définitive."), tx("Vendre ({0} or)", { 0: fmt(sellValue(it)) }), go);
          return;
        }
        go();
      } return;
      case "unequip": if (it && g.unequip(it.slot)) this.selected = { from: "bag", id: it.id }; break;
      case "forge": if (it) g.forge(it); break;
      case "reforge": if (it) g.reforge(it); break;
      case "itemlevel": if (it) g.levelItem(it); break;
      case "bagsort": g.sortBag(); break;
      case "showkeys": this.showKeys(); return;
      case "shownews": this.showNews(0); return;
      case "showrelease": this.showRelease(); return; // (it. 1150) notes de la dernière version, relisibles
      case "npc-talk": npcTalk(b.dataset.npc); this.renderAll(); return; // (it. 1082) PNJ de l'onglet : réplique suivante
      case "sellless": {
        // (it. 1096, demande de Victor) tout ce qui n'est pas une amélioration, légendaires et pièces de panoplie compris
        const n = g.nonUpgradeItems().length;
        this.confirm(tx("Vendre les objets inutiles ?"), txn(n, "{n} objet qui n’améliore pas ton héros sera vendu, légendaires et pièces de panoplie compris.|{n} objets qui n’améliorent pas ton héros seront vendus, légendaires et pièces de panoplie compris."), tx("Vendre"), () => {
          g.sellUseless(true);
          if (this.selected?.from === "bag" && !this.getSel()) this.selected = null;
          this.renderAll();
        });
        return;
      }
      case "transmute": {
        const plan = g.transmutePlan();
        this.confirm(tx("Transmuter les objets inutiles ?"), txn(plan.made, "Chaque groupe de 3 objets inutiles d’une même rareté devient 1 objet de la rareté au-dessus : au moins {n} nouvel objet. Les légendaires ne sont jamais utilisés.|Chaque groupe de 3 objets inutiles d’une même rareté devient 1 objet de la rareté au-dessus : au moins {n} nouveaux objets. Les légendaires ne sont jamais utilisés."), tx("Transmuter"), () => {
          g.transmute();
          if (this.selected?.from === "bag" && !this.getSel()) this.selected = null;
          this.renderAll();
        });
        return;
      }
      case "confirm-ok": { const fn = this.confirmFn; this.closeConfirm(); fn?.(); return; }
      case "confirm-cancel": this.closeConfirm(); return;
      case "autoequip": g.autoEquip(); this.selected = null; break;
      case "zprev": g.setZone(g.S.zone - 1); break;
      case "znext": g.setZone(g.S.zone + 1); break;
      case "closemodal": this.closeModal(); return;
      case "visit-ok": this.sinceVisit = null; this.renderHero(); return;
      case "close": this.onClose?.(); return;
      case "mini": this.onMini?.(); return;
      case "feedback": window.sillwalker?.openFeedback?.(); return; // (it. 815) page des avis (itch.io), dans le navigateur
      case "quit": this.confirm(tx("Quitter Sillwalker ?"), tx("Ta partie est sauvegardée. Ton héros continuera de progresser hors ligne (jusqu’à {0} h).", { 0: Math.round(g.offlineCapS() / 3600) }), tx("Quitter le jeu"), () => this.onQuit?.()); return;
      case "reset": this.confirmReset(); return;
      default: return;
    }
    this.renderAll();
  }

  /** Petite fenêtre de confirmation dans le panneau. */
  confirm(title, text, okLabel, onOk) {
    this.confirmReturn = document.activeElement; // (it. 2169) le focus revient au bouton qui a ouvert la fenêtre
    $(this.root, "#ct").textContent = title;
    $(this.root, "#cbody").textContent = text;
    const ok = $(this.root, '[data-action="confirm-ok"]');
    ok.textContent = okLabel;
    ok.classList.remove("danger"); ok.classList.add("primary"); this.confirmSafe = false; $(this.root, '[data-action="confirm-cancel"]').classList.remove("primary"); // (it. 2113) confirmReset : rouge, Entrée annule
    this.confirmFn = onOk;
    $(this.root, "#confirm").hidden = false;
    ok.focus();
  }
  /** (it. 2170) ferme la grande fenêtre et rend le focus à l'élément qui l'avait avant (Échap, « Continuer », clic sur le fond). */
  closeModal() {
    $(this.root, "#modal").hidden = true;
    const r = this.focusOutside;
    if (r && r.isConnected && typeof r.focus === "function") r.focus({ preventScroll: true });
  }
  closeConfirm() {
    $(this.root, "#confirm").hidden = true; this.confirmFn = null; this.confirmSafe = false;
    const r = this.confirmReturn; this.confirmReturn = null;
    if (r && r.isConnected && typeof r.focus === "function") r.focus({ preventScroll: true });
  }

  /** (it. 2113, ergonomie) « Effacer la partie et recommencer » : confirmation dans la fenêtre du panneau, avec ce qui est perdu
   *  (avant : second clic sur le même bouton, dont le libellé changeait ; un double clic involontaire effaçait toute la partie). */
  confirmReset() {
    this.confirm(tx("Effacer la partie ?"), tx("Tout est effacé, sans retour : héros, objets, or, ascensions, reliques, familiers et succès. Une nouvelle partie commence."),
      tx("Tout effacer"), () => { this.selected = null; this.onReset?.(); this.renderAll(); });
    $(this.root, '[data-action="confirm-ok"]').classList.replace("primary", "danger");
    this.confirmSafe = true;
    // le bouton par défaut (Entrée) est « Annuler » pour une action sans retour
    // (it. 2122) « Annuler » en bouton par défaut (Entrée annule ici) : il se voit comme tel
    $(this.root, '[data-action="confirm-cancel"]').classList.add("primary");
    $(this.root, '[data-action="confirm-cancel"]').focus();
  }

  onChange(e) {
    const b = e.target;
    if (b.dataset.action === "se-volume") { this.tabs.settings.onAction("se-volume", b); this.renderAll(); return; }
    if (b.dataset.action === "se-opacity-range") { this.tabs.settings.onAction("se-opacity-range", b); return; } // curseur d'opacité (demande 26)
    if (b.dataset.action === "as") this.game.setAutoSell(b.dataset.r, b.checked);
    if (b.dataset.action === "adv") this.game.setAutoAdvance(b.checked);
    if (b.dataset.action === "valet") { this.game.S.settings.autoEquipDrops = b.checked; this.game.changed(); }
    if (b.dataset.action === "mforge") { this.game.S.settings.autoForge = b.checked; this.game.changed(); }
    if (b.dataset.action === "trader") { this.game.S.settings.autoTrade = b.checked; this.game.changed(); }
    if (b.dataset.action === "herbs") { this.game.S.settings.autoBuffs = b.checked; this.game.changed(); }
    if (b.dataset.action === "sanvil") { this.game.S.settings.autoAnvil = b.checked; this.game.changed(); }
    if (b.dataset.action === "crucible") { this.game.S.settings.autoTransmute = b.checked; this.game.changed(); }
    if (b.dataset.action === "steward") { this.game.S.settings.autoPets = b.checked; this.game.changed(); }
    // (it. 745) fenêtre « Automatismes » ouverte : son titre suit les cases cochées
    if (["valet", "mforge", "trader", "herbs", "sanvil", "crucible"].includes(b.dataset.action) && b.closest("#modal")) {
      const [on, n] = this.autosCount(this.game.S);
      $(this.root, "#mt").textContent = tx("Automatismes ({0} / {1})", { 0: on, 1: n });
    }
  }

  /**
   * Raccourcis clavier (panneau ouvert) : 1-9, 0 et - = onglets, = = Réglages,
   * E = équiper le meilleur, V = vendre ce qui n'améliore pas, T = transmuter, J = Statistiques > Journal.
   * Renvoie true si la touche a été utilisée.
   */
  onKey(e) {
    // (it. 2168, accessibilité) une fenêtre ouverte garde le focus : Tab et Maj + Tab bouclent sur ses boutons (avant, le focus
    // passait aux boutons du panneau, cachés derrière)
    if (e.key === "Tab" && !e.ctrlKey && !e.altKey && !e.metaKey) {
      const box = !$(this.root, "#confirm").hidden ? $(this.root, "#confirm") : !$(this.root, "#modal").hidden ? $(this.root, "#modal") : null;
      if (box) {
        const f = [...box.querySelectorAll("button:not([disabled]), summary, input:not([disabled]), [tabindex='0']")].filter((x) => x.offsetParent);
        if (f.length) {
          const i = f.indexOf(document.activeElement);
          const n = i < 0 ? 0 : (i + (e.shiftKey ? -1 : 1) + f.length) % f.length;
          f[n].focus();
          return true;
        }
      }
    }
    if (e.ctrlKey || e.altKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return false;
    // (it. 2185, clavier) flèches dans le sac : la case voisine selon sa position à l'écran (le nombre de cases par rangée dépend de la
    // largeur) ; ← → dans l'ordre, ↑ ↓ vers la rangée d'au-dessus / d'en dessous, au plus près
    if (/^Arrow(Up|Down|Left|Right)$/.test(e.key) && e.target.closest && e.target.closest('.slot[data-from="bag"]')) {
      const cur = e.target.closest(".slot"), all = [...this.root.querySelectorAll('[data-pane="adventure"] .slot[data-from="bag"]')].filter((x) => x.offsetParent);
      const i = all.indexOf(cur); if (i < 0) return false;
      let next = null;
      if (e.key === "ArrowLeft") next = all[i - 1];
      else if (e.key === "ArrowRight") next = all[i + 1];
      else {
        const r = cur.getBoundingClientRect(), up = e.key === "ArrowUp";
        const rows = all.filter((x) => { const q = x.getBoundingClientRect(); return up ? q.bottom <= r.top + 1 : q.top >= r.bottom - 1; });
        let best = Infinity;
        for (const x of rows) { const q = x.getBoundingClientRect(), d = Math.abs(q.top - r.top) * 10 + Math.abs(q.left - r.left); if (d < best) { best = d; next = x; } }
      }
      if (next) { next.focus(); return true; }
      return false;
    }
    if (!$(this.root, "#confirm").hidden) {
      // (it. 2113) effacement de la partie : Entrée annule (seul un vrai clic sur « Tout effacer » efface)
      if (e.key === "Enter") { const fn = this.confirmSafe ? null : this.confirmFn; this.closeConfirm(); fn?.(); return true; }
      return false;
    }
    const order = "1234567890-=";
    const i = order.indexOf(e.key);
    if (i >= 0 && TABS[i] && tabOpen(this.game.S, TABS[i].id)) { this.setTab(TABS[i].id); return true; }
    const k = e.key.toLowerCase();
    if (k === "m") { this.onMini?.(); return true; } // réduire en mode mini sans chercher le bouton
    if (k === "b") { this.onMusicToggle?.(); return true; } // musique seule (bande-son)
    if (k === "c") { this.onMute?.(); return true; } // couper / rallumer le son (comme le haut-parleur de la bande)
    if (k === "j" && tabOpen(this.game.S, "stats")) { this.tabs.stats.sec = "log"; this.setTab("stats"); return true; } // (it. 1694) le Journal, parti dans les Statistiques
    // (it. 2119) annuler le dernier choix de l'onglet ouvert (Talents : dernier clic ; Compétences : dernier nœud)
    if (k === "z" && (this.tab === "talents" || this.tab === "skills")) { if (this.tab === "talents") this.game.undoTalent(); else this.game.undoSkill(); this.renderAll(); return true; }
    // (it. 900) attraper l'étoile filante sans viser (Nuée d'étoiles) ; (it. 3440) et la pépite d'or
    if (k === "f") { const n = this.game.catchNugget(); return this.game.catchStar() || n; }
    if (k === "r") { // réclamer les quêtes terminées : une par appui, toutes avec le Bureau des contrats
      const done = this.game.S.quests.slots.filter((q) => questDone(q));
      if (!done.length) return false;
      this.tabs.quests.claimShow(hasUnlock(this.game.S, "questDesk") ? done : done.slice(0, 1)); // (it. 1568) coffre ouvert sous les yeux
      this.renderAll();
      return true;
    }
    if (k === "u") { // (it. 628) acheter le prochain déblocage s'il est prêt (comme un clic sur l'objectif)
      const u = nextUnlock(this.game.S);
      if (!u || !unlockAvailable(this.game.S, u) || this.game.S.gold < u.price) return false;
      this.game.buyUnlock(u.id); this.renderAll(); return true;
    }
    if ((k === "e" || k === "v" || k === "t") && !hasUnlock(this.game.S, k === "t" ? "transmute" : "bulkEquip")) return false;
    if (k === "e") { this.game.autoEquip(); this.selected = null; this.renderAll(); return true; }
    if (k === "s") { this.game.sortBag(); this.renderAll(); return true; } // ranger le sac (comme le bouton ⇅)
    if (k === "t") { if (this.tab !== "adventure") this.setTab("adventure"); const b = $(this.root, '[data-action="transmute"]'); if (b && !b.disabled) this.onClick({ target: b }); return true; }
    if (k === "v") { const b = $(this.root, '[data-action="sellless"]'); if (this.tab !== "adventure") this.setTab("adventure"); this.onClick({ target: $(this.root, '[data-action="sellless"]') || b }); return true; }
    return false;
  }

  /** Échap : ferme la modale si ouverte, sinon demande la fermeture du panneau. */
  onEscape() {
    if (!$(this.root, "#confirm").hidden) { this.closeConfirm(); return; }
    const m = $(this.root, "#modal");
    if (!m.hidden) { this.closeModal(); return; }
    // (it. 2165) un objet sélectionné (son détail remplace les commandes du sac) : Échap revient d'abord au sac
    if (this.tab === "adventure" && this.selected) { this.selected = null; this.renderAll(); return; }
    this.onClose?.();
  }
}
