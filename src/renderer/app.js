// Point d'entrée du renderer : relie simulation, rendu, interface et
// processus principal (via window.sillwalker exposé par le preload).
//
// Trois modes d'affichage, choisis par le processus principal :
//   strip : la bande (+ panneau de gestion qui se déploie)
//   mini  : petit encart près de l'horloge
//   icon  : fenêtre masquée, seule l'icône de notification (animée) reste
// La simulation tourne en permanence, quel que soit le mode.
import { npcFor } from "./game/npcs.js";
import "./devslow.js"; // en premier : chronomètre les rappels (lenteurs, dev)
import { SPELLS } from "./game/spells.js";
import { Music, trackIndex, TRACKS } from "./render/music.js";
import { TAB_GATES } from "./game/tabs.js";
import { INTRO, introDue, markIntro, CHRONICLES, chroniclesUnlocked } from "./game/story.js";
import { newsDue, markNews, releaseFor } from "./game/news.js";
import { journeyText } from "./ui/tabs/stats.js";
import { getLang, setLang, DEFAULT_LANG, LANGS, txn, systemLang, csep, fsp, colon, cend } from "./i18n/index.js";
import { translateData, repairItemNames } from "./i18n/data.js";
import { itemName } from "./i18n/data.js";
import { t as tx } from "./i18n/index.js";
import { stuckTipsText } from "./ui/stucktips.js";
import { todoLabel } from "./ui/todo.js";
import { CLASSES } from "./game/classes.js";
import { PET_INDEX } from "./game/pets.js";
import { activeDayMod, DAY_MODS } from "./game/daymods.js";
import { Game } from "./game/game.js";
import { freshState, migrate, SAVE_VERSION } from "./game/state.js";
import { reachedAchievements, ACHIEVEMENTS, ACH_PROGRESS, nearAchievements } from "./game/achievements.js";
import { fmt, esc } from "./game/format.js";
import { TALENT_INDEX, describeEffects } from "./game/talents.js"; // (it. 1122) annonce des paliers de maîtrise
import { StripRenderer } from "./render/strip.js";
import { MiniRenderer } from "./render/mini.js";
import { makeWindowDraggable } from "./ui/windrag.js";
import { changes, applyUiScale, applyTheme, uiScaleWindowReady } from "./render/dom.js";
import { makeTrayIcons } from "./render/trayicons.js";
import { Sound } from "./render/sound.js";
import { nextHint, markHint } from "./ui/hints.js";
import { heroVisual, visualKey } from "./render/equipvis.js";
import { buildHeroSprites } from "./render/sprites.js";
import { Panel } from "./ui/panel.js";
import { initClickThrough } from "./ui/clickthrough.js";
import { recordZone } from "./game/unlocks.js";
import { installPressFix } from "./ui/pressfix.js";
installPressFix();

const api = window.sillwalker;
const FRAME_MS = 1000 / 30;         // rendu plafonné à 30 images/s
const BATTERY_FRAME_MS = 1000 / 20; // portable sur batterie : 20 images/s suffisent
const IDLE_FRAME_MS = 1000 / 10;    // personne devant l'écran depuis 5 min : 10 images/s
const MINI_FRAME_MS = 1000 / 15;    // mode mini : petite vue, 15 images/s suffisent
const ECO_FRAME_MS = 1000 / 15;     // réglage « Économie d'énergie » (étude des concurrents : consommation en fond)
const SIM_BG_MS = 500;              // cadence de simulation quand rien n'est affiché
const MAX_DT = 1;                   // au-delà de 5 s d'écart : progression hors ligne
const OFFLINE_TOAST_MIN_S = 120;    // absence plus courte : résumé dans le journal seulement (pas de bulle)
const AUTOSAVE_MS = 15000;
const PANEL_ANIM_MS = 180;

const $ = (s) => document.querySelector(s);
const perf = (window.__perf = { frames: 0, paints: 0, sims: 0, since: performance.now() });

async function boot() {
  const init = await api.getInit();
  const loaded = await api.loadSave();
  const migrated = migrate(loaded.data);
  // Sauvegarde d'une version plus récente du jeu (illisible ici) : partie neuve, mais dans la langue du joueur ;
  // le processus principal met l'ancienne de côté (save.newer-v*.json) avant de l'écraser.
  const newerSave = !migrated && loaded.data && loaded.data.v > SAVE_VERSION;
  const fresh = migrated || freshState();
  if (newerSave && typeof loaded.data.settings?.lang === "string") fresh.settings.lang = loaded.data.settings.lang;
  const game = new Game(fresh);
  // Langue : celle de la sauvegarde (copiée dans localStorage, lue dès le chargement des modules).
  // Partie neuve sans langue choisie : celle du système (un Windows en français démarre en français).
  // (it. 1538) langues du système lues par le processus principal (Windows, Linux, macOS) ; sinon celles de Chromium
  const wanted = game.S.settings.lang || systemLang(init.systemLangs && init.systemLangs.length ? init.systemLangs : undefined);
  // Recharger seulement si la langue voulue est valide (sinon rechargement sans fin) et une seule fois par lancement.
  const reloaded = (() => { try { return sessionStorage.getItem("langReload"); } catch { return wanted; } })();
  if (wanted !== getLang() && LANGS.some((l) => l.id === wanted) && reloaded !== wanted) {
    try { sessionStorage.setItem("langReload", wanted); } catch { /* stockage indisponible */ }
    setLang(wanted); location.reload(); return;
  }
  game.S.settings.lang = wanted;
  game.syncLogLang(wanted);
  translateData();
  repairItemNames(game.S);
  // Animations réduites demandées par Windows : effets sobres par défaut (une seule fois, modifiable ensuite).
  if (!game.S.settings.motionChecked) {
    game.S.settings.motionChecked = true;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) game.S.settings.fullEffects = false;
  }
  document.documentElement.lang = wanted;
  // Textes fixes de index.html (attributs d'aide et d'accessibilité).
  for (const [sel, attr, src] of [
    ["#panel", "aria-label", "Panneau de gestion"], ["#strip", "aria-label", "Le héros traverse la zone et combat"],
    ["#mini-btn", "title", "Réduire en mode mini"], ["#mini-btn", "aria-label", "Réduire en mode mini"],
    ["#menu-btn", "title", ["Ouvrir le panneau (héros, sac, zone)", "Glisser : changer d’écran, ou passer en haut ou en bas"]], ["#menu-btn", "aria-label", "Ouvrir le panneau de gestion"],
    ["#hud-tab", "title", ["Ouvrir le panneau (héros, sac, zone)", "Glisser : changer d’écran, ou passer en haut ou en bas"]], ["#hud-tab", "aria-label", "Ouvrir le panneau de gestion"],
    ["#mini", "title", ["Cliquer pour agrandir", "Glisser pour déplacer"]], ["#mini-icon", "title", /Mac/i.test(navigator.platform || "") ? "Réduire en icône (barre des menus)" : "Réduire en icône (zone de notification)"], ["#mini-icon", "aria-label", "Réduire en icône"],
    ["#mini-expand", "title", "Agrandir en bande"], ["#mini-expand", "aria-label", "Agrandir en bande"],
  ]) { const e = document.querySelector(sel); if (e) e.setAttribute(attr, Array.isArray(src) ? src.map((s) => tx(s)).join("\n") : tx(src)); }
  api.setLang?.(wanted);
  if (init.isDev) window.__game = game; // inspection par l'auto-test (dev uniquement)
  // Messages de récupération (envoyés en français par le processus principal) : traduits, et aussi en bulle.
  const saveNotice = newerSave ? tx("Ta sauvegarde vient d’une version plus récente du jeu : elle est gardée à part (save.newer). Reprends cette version pour la retrouver.") : loaded.notice ? tx(loaded.notice) : null;
  if (saveNotice) { game.log(saveNotice); setTimeout(() => showToast(`⚠ ${esc(saveNotice)}`, null, 20000), 3000); }

  const body = document.body;
  applyUiScale(game.S.settings.uiScale);
  applyTheme(game.S.settings.theme);
  if (init.isDev) window.__applyTheme = applyTheme; // auto-test (dev)
  const strip = new StripRenderer($("#strip"), game, { rightReserve: 110 }); // 3 boutons : son, réduire, agrandir (3 × 28 + 2 × 4 + 8 = 100 px, plus 10 px d'air : it. 1546, le son touchait le niveau)
  const mini = new MiniRenderer($("#mini"), game);
  const clickThrough = initClickThrough(api);
  strip.juice.onHits = () => clickThrough.refresh(); // cinématiques : le calque se clique (« passer »)
  // Infobulles de la bande : celles du système (title) ne s'affichent pas dans cette fenêtre sans focus ; la nôtre
  // apparaît juste au-dessus de l'élément survolé (la fenêtre a de la place au-dessus de la bande, comme les bulles).
  {
    const stip = document.createElement("div");
    stip.className = "gtip stip"; stip.hidden = true; stip.setAttribute("role", "tooltip");
    document.body.appendChild(stip);
    const strip = document.getElementById("strip");
    strip.addEventListener("mouseover", (e) => {
      const el = e.target.closest && e.target.closest("[title], [data-title]");
      if (!el) { stip.hidden = true; return; }
      if (el.hasAttribute("title")) { el.dataset.title = el.getAttribute("title"); el.removeAttribute("title"); }
      if (!el.dataset.title) { stip.hidden = true; return; }
      stip.textContent = el.dataset.title; stip.hidden = false;
      const r = el.getBoundingClientRect(), w = stip.offsetWidth, h = stip.offsetHeight;
      stip.style.left = Math.max(4, Math.min(window.innerWidth - w - 4, r.left + r.width / 2 - w / 2)) + "px";
      stip.style.top = Math.max(4, r.top - h - 6) + "px";
    });
    strip.addEventListener("mouseout", (e) => { if (!e.relatedTarget || !strip.contains(e.relatedTarget)) stip.hidden = true; });
    strip.addEventListener("mousedown", () => { stip.hidden = true; });
  }
  const sound = new Sound();
  sound.bind(game);
  let currentLayout = init.layout;
  /** Applique les réglages du joueur (son, etc. ; le rendu les lit directement). */
  // Musique de fond par zone (render/music.js) : suit le son ; option à part dans les Réglages.
  const music = new Music(sound);
  music.onBattery = !!init.onBattery;
  // (appelé 45 s après un clic des Réglages : le panneau existe alors)
  music.onPreviewEnd = () => { panel.dirty = true; };
  // Trois réglages (demande 26) : effets sonores, musique de fond, et coupure générale (bouton haut-parleur) qui rend
  // l'état d'avant au second clic.
  const applySettings = () => {
    const P = game.S.settings;
    sound.muted = !!P.muted;
    sound.set(P.sound && !P.muted, P.volume);
    sound.setAmbience(P.ambVol ?? 1);
    sound.setEffects(P.fxVol ?? 1);
    music.setLevel(P.musicVol ?? 1);
    if (music.pin !== (P.musicPin ?? -1)) { music.pin = P.musicPin ?? -1; music.setZone(game.S.zone); } // (it. 1583) morceau gardé
    music.set(P.music !== false);
    sound.setIdle(!!P.muted || (!P.sound && (P.music === false || (P.musicVol ?? 1) === 0))); // (it. 1560) musique à 0 % comptée comme coupée
    // économie d'énergie ou batterie : musique plus légère (accords à 3 notes, pas de vinyle) ; music.onBattery : app.js plus bas
    music.lite = !!P.eco || !!music.onBattery;
    window.dispatchEvent(new Event("sillwalker-framerate")); // « Économie d'énergie » a pu changer : cadence à revoir
  };
  applySettings();
  music.setZone(game.S.zone);
  // Combat de boss : la musique s'intensifie (music.boss), jusqu'à sa chute ou au K.O. du héros.
  game.on("spawn", (m) => { music.boss = !!(m && m.boss); });
  game.on("kill", ({ mon }) => { if (mon && mon.boss) music.boss = false; });
  game.on("heroDown", () => { music.boss = false; });
  // Changement de zone : fondu vers l'air de la nouvelle, une fois le héros installé depuis 6 s (un recul passager
  // après une défaite ne fait plus changer la musique ; demande de Victor : un air fixe par zone, reconnaissable).
  let musicZone = game.S.zone, musicSince = Date.now(), announced = new Set([trackIndex(game.S.zone)]);
  setInterval(() => {
    if (game.S.zone !== musicZone) { musicZone = game.S.zone; musicSince = Date.now(); return; }
    // (it. 2199) en dev, l'autotest raccourcit l'installation (window.__musicSettle, ms) : sa vérification de la bulle durait 7 s
    if (Date.now() - musicSince < ((init.isDev && window.__musicSettle) || 6000)) return;
    music.setZone(musicZone);
    // (it. 1574) nouvelle tranche de 50 zones, nouveau morceau : une bulle sobre le nomme, une fois par morceau et par
    // lancement (jamais au lancement ; un héros qui recule d'une tranche après une défaite n'en reçoit pas d'autre)
    const t = trackIndex(musicZone);
    if (!announced.has(t) && !(music.pin >= 0)) { announced.add(t); if (mode === "strip" && visible && music.enabled && !music.previewing && (game.S.settings.musicVol ?? 1) > 0) showToast(`♪ ${esc(tx(TRACKS[t].name))}`, null, 6000); }
  }, 1000);
  let speed = init.isDev && init.devSpeed ? init.devSpeed : 1;
  let mode = null, visible = false, pendingOffline = null; // pendingOffline : résumé d’absence en attente (mode mini)

  /* ---------- Panneau (animation CSS seule : la fenêtre ne change pas de taille) ---------- */
  const menuBtn = $("#menu-btn"), badge = $("#menu-badge"), toast = $("#toast");
  let panelOpen = false, panelTimer = 0;
  const panel = new Panel($("#panel"), game, {
    isDev: init.devControls ?? init.isDev, // commandes de vitesse : cachées avec --release-ui
    version: init.version, // (it. 817) affichée au survol du titre et du bouton « Ton avis »
    speed,
    onSpeed: (v) => { speed = v; },
    onClose: () => closePanel(),
    onReset: () => { game.reset(); saveNow(); },
    onMini: () => api.setMode("mini"),
    onQuit: () => api.quit(),
    settings: { api, sound, music, getLayout: () => currentLayout, onChange: () => { applySettings(); strip.skyKey = ""; saveNow(); } },
  });

  function openPanel() {
    if (panelOpen || mode !== "strip" || !visible) return;
    panelOpen = true;
    clearTimeout(panelTimer);
    body.classList.add("panel-open");
    panel.setOpen(true);
    // (it. 2137, plaisir de revenir) panneau ouvert autrement que par la bulle d'absence pendant qu'elle s'affiche : le résumé
    // détaillé s'ouvre quand même (la bulle, masquée par le panneau, était perdue et le panneau ne disait rien de l'absence)
    if (!toast.hidden && toastAction && toastAction.offline) { const sum = toastAction.offline; clearTimeout(toastTimer); hideToast(); panel.showOfflineSummary(sum); }
    menuBtn.setAttribute("aria-expanded", "true");
    panel.fitTabs();
    // Deux images : le panneau est d'abord rendu hors champ, puis glisse.
    // Classe ajoutée après un premier rendu (pour que la transition joue). Le minuteur prend le relais
    // si le navigateur ne livre pas d'image d'animation (fenêtre hors écran, écran en veille…).
    const show = () => { if (panelOpen) body.classList.add("panel-shown"); };
    requestAnimationFrame(() => requestAnimationFrame(show));
    setTimeout(show, 60);
    api.setPanelOpen(true);
    clickThrough.refresh();
    setTimeout(() => clickThrough.refresh(), PANEL_ANIM_MS);
  }
  function closePanel(instant) {
    if (!panelOpen) return;
    panelOpen = false;
    body.classList.remove("panel-shown");
    menuBtn.setAttribute("aria-expanded", "false");
    const finish = () => {
      if (panelOpen) return;
      body.classList.remove("panel-open");
      panel.setOpen(false);
      clickThrough.refresh();
    };
    clearTimeout(panelTimer);
    if (instant) finish(); else panelTimer = setTimeout(finish, PANEL_ANIM_MS);
    api.setPanelOpen(false);
    saveNow();
  }
  const togglePanel = () => (panelOpen ? closePanel() : openPanel());
  menuBtn.addEventListener("click", togglePanel);
  // Languette du milieu (écran ultra-large) : un clic sur l'or, le niveau ou la zone déplie le panneau.
  $("#hud-tab").addEventListener("click", togglePanel);
  strip.onTab = () => clickThrough.refresh();
  document.addEventListener("keydown", (e) => {
    if (!panelOpen) return;
    if (e.key === "Escape") { panel.onEscape(); return; }
    if (panel.onKey(e)) e.preventDefault();
  });

  /* ---------- Boutons de mode ---------- */
  $("#mini-btn").addEventListener("click", () => api.setMode("mini"));
  $("#mini-expand").addEventListener("click", (e) => { e.stopPropagation(); api.setMode("strip"); });
  // Son : bouton haut-parleur à côté de réduire / agrandir (bande et mode mini), demande de Victor.
  let soundShown = null;
  function syncSoundBtns() {
    const P = game.S.settings, on = !P.muted && (!!P.sound || P.music !== false);
    if (on === soundShown) return; // appelé à chaque changement du jeu : rien à faire si le son n'a pas bougé
    soundShown = on;
    const label = on ? tx("Couper le son") : tx("Activer le son");
    for (const b of document.querySelectorAll(".sbtn.snd")) { b.classList.toggle("muted", !on); b.title = label; b.setAttribute("aria-label", label); b.setAttribute("aria-pressed", String(!on)); }
  }
  function toggleSound(e) {
    e?.stopPropagation();
    const P = game.S.settings;
    if (P.muted) P.muted = false; // rallume : effets et musique reviennent comme avant
    else if (!P.sound && P.music === false) { P.sound = true; P.music = true; } // tout était coupé dans les Réglages
    else P.muted = true;
    applySettings(); syncSoundBtns(); game.changed(); panel.dirty = true;
    if (!P.muted && P.sound) sound.play("coin");
  }
  $("#sound-btn").addEventListener("click", toggleSound);
  panel.onMute = () => toggleSound(); // touche C du panneau : comme le bouton haut-parleur
  // Touche B (it. 545) : la musique seule, coupée ou rallumée (les effets restent).
  panel.onMusicToggle = () => { const P = game.S.settings; P.music = P.music === false; applySettings(); syncSoundBtns(); panel.dirty = true; saveNow(); sendStatus(true); };
  $("#mini-sound").addEventListener("click", toggleSound);
  syncSoundBtns();
  game.on("change", syncSoundBtns);
  $("#mini-icon").addEventListener("click", (e) => { e.stopPropagation(); api.setMode("icon"); });
  $("#mini").addEventListener("click", () => api.setMode("strip"));
  // (it. 835) glisser la bande (par le bouton ⌃ ou, sur écran ultra-large, la languette) ou l'encart mini pour les déplacer
  for (const h of [$("#menu-btn"), $("#hud-tab"), $("#strip")]) makeWindowDraggable(h, api, { onStart: () => closePanel(true) });
  makeWindowDraggable($("#mini"), api);

  /* ---------- Mise en page imposée par le processus principal ---------- */
  function applyLayout(l) {
    currentLayout = l;
    panel.dirty = true; // les Réglages affichent la nouvelle disposition (appelée après la création du panneau)
    body.classList.toggle("edge-top", l.edge === "top");
    body.classList.toggle("edge-bottom", l.edge !== "top");
    const root = document.documentElement.style;
    root.setProperty("--panel-h", l.panelHeight + "px");
    root.setProperty("--strip", l.stripHeight + "px");
    root.setProperty("--strip-opacity", String(l.opacity));
    // (it. 835, demande d'une joueuse) bande opaque (100 %) : elle cache ce qui est derrière, donc elle arrête les clics
    // (et s'attrape n'importe où pour la déplacer) ; transparente, les clics la traversent comme avant.
    const solid = !(Number(l.opacity) < 1);
    if ($("#strip").classList.contains("hit") !== solid) { $("#strip").classList.toggle("hit", solid); clickThrough.refresh(); }
    if (l.mode !== mode) {
      if (mode === "strip" && panelOpen) closePanel(true);
      mode = l.mode;
      body.classList.toggle("mode-strip", mode === "strip");
      body.classList.toggle("mode-mini", mode === "mini");
      $("#mini").hidden = mode !== "mini";
      $("#strip").hidden = mode !== "strip";
      if (mode === "strip") strip.resize();
      if (mode === "mini") mini.resize();
      restartLoop();
      // Résumé d'absence gardé pendant le mode mini : montré dès qu'on agrandit.
      if (mode === "strip" && pendingOffline) { const sum = pendingOffline; pendingOffline = null; mini.setHint(null); setTimeout(() => showOffline(sum), 400); }
      if (mode === "mini" && pendingOffline) mini.setHint(awayHint(pendingOffline), true); // (it. 2747) venu de l'icône
      clickThrough.refresh();
    }
  }

  /* ---------- Bulle de la bande : résumé hors ligne et conseils ---------- */
  let toastTimer = 0, toastAction = null, toastUntil = 0;
  // Pendant la cinématique d'introduction (premier lancement), aucun conseil : les bulles de l'histoire passent d'abord.
  let hintHold = 0;
  // Bulles en file : une nouvelle bulle (récompense du jour…) attend la fermeture de celle affichée
  // (résumé d'absence…) au lieu de la remplacer ; sinon le résumé était perdu au bout de 2,5 s.
  const toastQueue = [];
  // (it. 1125) toastGap : la suivante de la file arrive 400 ms après la fermeture ; une bulle venue entre-temps passait
  // devant elle (autotest instable : « BULLE-UN / Du nouveau… ») : elle attend aussi son tour
  let toastGap = false, gapTimer = 0;
  function showToast(html, action, ms = 15000, queue = true) {
    if (queue && ((!toast.hidden && Date.now() < toastUntil) || toastGap)) { toastQueue.push([html, action, ms]); return; }
    toast.innerHTML = html;
    toast.hidden = false;
    toastAction = action;
    toastUntil = Date.now() + ms;
    clickThrough.refresh();
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, ms);
  }
  function hideToast() {
    toast.hidden = true; toastAction = null; toastUntil = 0; clickThrough.refresh();
    const next = toastQueue.shift();
    if (next) { toastGap = true; gapTimer = setTimeout(() => { toastGap = false; showToast(...next); }, 400); }
  }
  /** Étape du carnet franchie pendant l'absence (la dernière, la plus marquante) : une ligne en plus dans la bulle. */
  const stepText = (sum) => (sum.steps || []).map(journeyText).filter(Boolean).pop() || "";
  const stepLine = (sum) => { const t = stepText(sum); return t ? `<br>✦ <b>${esc(t)}</b>` : ""; };
  const awayHint = (sum) => `${tx("Pendant ton absence ({0}) :", { 0: sum.duration })} ${txn(sum.kills, "{n} monstre|{n} monstres", { n: fmt(sum.kills) })}, +${tx("{0} or", { 0: fmt(sum.gold + (sum.petGold || 0) + (sum.starGold || 0)) })}${stepText(sum) ? " · ✦ " + stepText(sum) : ""}`;
  function showOffline(sum) {
    // Absence très courte (mise en veille d'une minute…) : le journal suffit, pas de bulle qui dérange.
    if (sum.seconds < OFFLINE_TOAST_MIN_S) return;
    // (it. 2746) au lancement, la disposition n'est pas encore appliquée (mode = null) : lancé en mode mini, le résumé partait en
    // bulle sur la bande cachée et se perdait (le voyant du mini montrait un conseil ordinaire)
    const m = mode ?? (init.layout && init.layout.mode);
    // (it. 2747) réduit en icône : le résumé attend l'ouverture de la bande ou du mini (avant : bulle sur la bande cachée, perdue après 15 s)
    // (it. 2752) bande cachée en cours de partie (application en plein écran, session verrouillée) : même attente que l'icône
    // (it. 2753) au lancement, `visible` n'est pas encore réglé : lire init.visible (jeu en plein écran déjà ouvert)
    if (m === "mini" || m === "icon" || (m === "strip" && !(mode === null ? init.visible !== false : visible))) {
      pendingOffline = sum;
      if (m === "mini") mini.setHint(awayHint(sum), true);
      return;
    }
    strip.welcomeBack();
    // (it. 2742) la bulle d'absence passe devant : après une longue absence d'un débutant, « Sac plein : une amélioration est restée au
    // sol » s'affichait d'abord et la repoussait de 12 s ; ouvrir le panneau entre-temps ne montrait pas le résumé. La bulle affichée
    // repasse en tête de file avec le temps qui lui restait.
    if (!toast.hidden && Date.now() < toastUntil && !(toastAction && toastAction.offline)) {
      toastQueue.unshift([toast.innerHTML, toastAction, Math.max(4000, toastUntil - Date.now())]);
      clearTimeout(toastTimer); toast.hidden = true; toastAction = null; toastUntil = 0;
    }
    showToast(`${tx("Pendant ton absence ({0}) :", { 0: esc(sum.duration) })} ${txn(sum.kills, "{n} monstre|{n} monstres", { n: `<b>${fmt(sum.kills)}</b>` })}, <b>+${fmt(sum.gold + (sum.petGold || 0) + (sum.starGold || 0))}</b> ${tx("or{0}{1}{2}. Cliquer pour le détail.", { 0: sum.newLevel ? tx(", niveau ") + sum.newLevel : "", 1: sum.feathers ? `, <b>${txn(sum.feathers, "{n} plume du vent|{n} plumes du vent")}</b>` : "", 2: (sum.chests ? csep() + txn(sum.chests, "{n} coffre|{n} coffres", { n: `<b>${sum.chests}</b>` }) : "") + (sum.questsDone ? csep() + txn(sum.questsDone, "{n} quête accomplie|{n} quêtes accomplies", { n: `<b>${sum.questsDone}</b>` }) : "") })}${stepLine(sum)}`,
      Object.assign(() => { openPanel(); panel.showOfflineSummary(sum); }, { offline: sum }), 15000, false);
  }
  toast.addEventListener("click", () => {
    clearTimeout(toastTimer);
    const act = toastAction;
    hideToast(); // la bulle suivante de la file, s'il y en a une
    act?.();
  });
  /** Conseils : un à la fois, quand la bulle est libre (panneau ouvert ou fermé). */
  function checkHints() {
    if (mode === "mini") { if (pendingOffline) return; const h = nextHint(game); mini.setHint(h && h.text); return; }
    // Panneau ouvert compris (demande de Victor : l'astuce à l'ampoule ne s'affichait plus le menu déplié).
    if (window.__noHints) return; // auto-test (dev) : bulles réservées aux contrôles
    // File pleine (intro…) ou cinématique d'introduction en cours : attendre.
    if (mode !== "strip" || !toast.hidden || Date.now() < toastUntil || toastQueue.length || Date.now() < hintHold) return;
    const h = nextHint(game);
    if (!h) return;
    markHint(game, h.key);
    showToast(`<span class="hint">💡</span> ${esc(h.text)}`, h.tab ? () => { openPanel(); if (h.sec && panel.tabs[h.tab]) panel.tabs[h.tab].sec = h.sec; panel.setTab(h.tab); } : null, 14000);
  }

  /* ---------- Succès Steam ---------- */
  let achDirty = true, nearAt = -1e9; // (it. 3947) nearAt : succès à portée calculés toutes les 3 s au plus (vérification à chaque image sinon)
  game.on("change", () => { achDirty = true; });
  function checkAchievements(resync) {
    achDirty = false;
    const reached = reachedAchievements(game.S);
    const fresh = reached.filter((id) => !game.S.achievements.includes(id));
    if (fresh.length) {
      game.S.achievements.push(...fresh);
      const names = fresh.map((id) => ACHIEVEMENTS.find((x) => x.id === id)?.name || id);
      if (resync) setTimeout(() => showToast(`🏆 ${fresh.length > 1 ? txn(fresh.length, "{n} nouveau succès|{n} nouveaux succès") : tx("Nouveau succès")}${colon()}<b>${names.map(esc).join(`</b>${csep()}<b>`)}</b>`, () => { openPanel(); panel.setTab("stats"); }, 12000), 4000);
      else for (const n of names) {
        // (it. 3986) en mode mini, la bannière de la bande ne se voit pas : le succès passe par un moment (avant : seulement le son et le Journal)
        if (mode === "mini") mini.showMoment(tx("🏆 Succès : {0}", { 0: n }));
        else strip.juice.banner(`${tx("🏆 Succès : {0}", { 0: n })}`, "#ffd34d", strip.heroX + 80, true);
        sound.play("level");
        // (it. 3985) une gerbe d'étincelles dorées autour du héros (effets complets seulement ; plafonnées par MAX_SPARKS)
        if (strip.active && strip.juice.full) strip.juice.sparkles(strip.heroX + 14, strip.ground - 30, "#ffd34d", 16);
        strip.sayAchievement?.(); // (it. 3995) réplique du héros (ordinaire : jamais sur le nom d'un boss)
      }
      // (it. 1000) une trace dans le journal : en mode mini ou en regardant ailleurs, le bandeau passait inaperçu
      if (!resync) for (const n of names) game.log(tx("🏆 Succès : {0}", { 0: n }) + cend());
    }
    // (it. 3942) anticipation : un succès chiffré qui passe à 90 % de son objectif est annoncé une fois (petite bannière, au plus une par
    // vérification) ; au lancement, ceux déjà à 90 % sont notés sans annonce (pas de rafale à la mise à jour)
    if (resync || performance.now() - nearAt >= 3000) try {
      nearAt = performance.now();
      const S = game.S; if (!Array.isArray(S.achNear)) S.achNear = [];
      const near = nearAchievements(S, 0.9).map(([id]) => id).filter((id) => !S.achNear.includes(id));
      if (resync) S.achNear.push(...near);
      else if (near.length) {
        const id = near[0], a = ACHIEVEMENTS.find((x) => x.id === id), p = ACH_PROGRESS[id](S);
        S.achNear.push(id);
        if (a && Array.isArray(p)) {
          const msg = tx("Succès à portée : {0} ({1} / {2})", { 0: a.name, 1: fmt(p[0]), 2: fmt(p[1]) });
          if (mode === "mini") mini.showMoment("☆ " + msg); // (it. 3943) en mode mini aussi
          else strip.juice.banner("☆ " + msg, "#d9c27a", strip.heroX + 80, false);
          sound.play("achNear"); // (it. 3952)
          game.log("☆ " + msg + cend());
        }
      }
      // gardée petite : les succès obtenus en sortent
      if (S.achNear.length > 40) S.achNear = S.achNear.filter((id) => !S.achievements.includes(id));
    } catch (e) { console.warn("succès à portée :", e); }
    // Au démarrage on renvoie tout : rattrape les succès débloqués sans Steam.
    const send = resync ? reached : fresh;
    if (send.length) api.unlockAchievements(send);
  }
  if (init.isDev) window.__checkAchievements = () => { nearAt = -1e9; checkAchievements(false); }; // autotest (it. 1000) ; succès à portée sans délai

  /* ---------- État pour l'icône de notification ---------- */
  let lastStatus = null, statusT = 0;
  game.on("loot", ({ item }) => { if (item.r >= 2) api.sendStatus({ loot: item.r }); });
  function sendStatus(force) {
    const S = game.S, st = { state: game.R.mode, lvl: S.lvl, zone: S.zone, best: recordZone(S), kills: Math.min(S.kills, 10), gold: fmt(S.gold), cls: game.classDef().name, clsId: S.cls, eco: !!S.settings.eco, music: S.settings.music !== false && !S.settings.muted };
    const now = Date.now();
    const same = lastStatus && Object.keys(st).every((k) => st[k] === lastStatus[k]);
    // Changement d'état (combat, K.O.) : tout de suite ; le reste : 1 fois/s max.
    const urgent = !lastStatus || st.state !== lastStatus.state;
    if (same || (!force && !urgent && now - statusT < 1000)) return;
    lastStatus = st; statusT = now;
    api.sendStatus(st);
  }

  /* ---------- Icône de notification : tête du héros (classe + casque) ---------- */
  let trayKey = "";
  function syncTrayIcons() {
    const v = heroVisual(game.S), key = game.S.cls + "|" + visualKey(v);
    if (key === trayKey) return;
    trayKey = key;
    api.setTrayIcons(makeTrayIcons(game.S.cls, v));
  }
  game.on("change", () => { if (game.S.cls + "|" + visualKey(heroVisual(game.S)) !== trayKey) syncTrayIcons(); });

  /* ---------- Sauvegarde ---------- */
  function saveNow() {
    game.S.last = Date.now();
    // (it. 2998) la mise en texte aussi est protégée (le .catch ne voit que l'écriture) : une erreur ici, levée dans le setInterval,
    // ne se voyait pas, et à la fermeture elle empêchait l'enregistrement final
    let data;
    try { data = JSON.stringify(game.S); } catch (e) { console.error("save", e); return Promise.resolve(); }
    return api.writeSave(data).catch((e) => console.error("save", e));
  }
  setInterval(saveNow, AUTOSAVE_MS);
  // (it. 2998) fermeture : la vérification des succès ne peut plus empêcher l'enregistrement final (avant : une erreur dans
  // checkAchievements, et tout ce qui s'était passé depuis le dernier enregistrement automatique était perdu)
  api.onFlushRequest(async () => { try { checkAchievements(false); } catch (e) { console.error("fermeture, succès :", e); } await saveNow(); });

  /* (it. 2979) Progression hors ligne protégée : une erreur dans son calcul (it. 2978 : nombre de coffres décimal) arrêtait le
     démarrage, et le jeu restait figé à CHAQUE lancement (même sauvegarde, même absence recalculée). Désormais : erreur signalée, pas de
     résumé, le jeu continue (au pire l'absence ne rapporte rien, la partie n'est jamais bloquée). window.__offlineFail : contrôle (dev). */
  function offlineSafe(sec) {
    try {
      if (window.__offlineFail) throw Object.assign(new Error("échec simulé (contrôle)"), { simulated: true });
      return game.applyOffline(sec);
    } catch (e) { (e.simulated ? console.warn : console.error)("progression hors ligne :", e); return null; }
  }

  /* ---------- Boucles ---------- */
  let lastSim = Date.now(), frameTimer = 0, onBattery = !!init.onBattery, idle = !!init.idle; // sur batterie : moins d’images par seconde
  function simulate() {
    const now = Date.now();
    let dt = (now - lastSim) / 1000;
    lastSim = now;
    if (dt < 0) dt = 0;
    if (dt > 5) {
      // Mise en veille du PC, etc. : on traite l'écart comme du hors ligne.
      const sum = offlineSafe(dt);
      if (sum) showOffline(sum);
      dt = 0;
    }
    if (!window.__pause) game.advance(Math.min(dt, MAX_DT) * speed); // __pause : auto-test (dev)
    perf.sims++;
    if (achDirty) checkAchievements(false);
    // Pastille du bouton du panneau : une action attend (quêtes, sac, points, déblocage…) ; recalculée toutes les 2 s.
    if (perf.sims % 60 === 1) {
      const todo = game.todoNow(), title = tx("Ouvrir le panneau (héros, sac, zone)") + "\n" + tx("Glisser : changer d’écran, ou passer en haut ou en bas") + (todo.length ? "\n" + todo.map((t) => "• " + todoLabel(t)).join("\n") : "");
      if (!todo.length !== badge.hidden) badge.hidden = !todo.length;
      if (menuBtn.title !== title) menuBtn.title = title;
    }
    sendStatus(false);
    if (perf.sims % 60 === 0) checkHints(); // toutes les 2 s environ
  }
  // (it. 3010) chaque étape de l'image protégée : une erreur répétée du dessin de la bande empêchait la mise à jour du panneau (et
  // l'inverse) ; signalée une fois par minute et par étape au plus (sinon 30 messages par seconde)
  const frameErrT = {};
  const guard = (what, fn) => {
    try { fn(); } catch (e) {
      const t = Date.now();
      if (!(t - (frameErrT[what] || 0) < 60000)) { frameErrT[what] = t; (e.simulated ? console.warn : console.error)("image, " + what + " :", e); }
    }
  };
  function frame() {
    guard("simulation", simulate);
    const before = changes.n, now = performance.now();
    guard("dessin", () => { if (mode === "strip") strip.draw(now); else mini.draw(now); });
    if (changes.n !== before) perf.paints++;
    perf.why = changes.why;
    guard("panneau", () => panel.update(frameMs() / 1000));
    perf.frames++;
    if (perf.frames % 15 === 0 || (strip.juice.star && perf.frames % 3 === 0)) clickThrough.refresh(); // 2 fois/s (10 fois/s si une étoile passe)
  }
  /** Cadence d'affichage : la plus lente des contraintes (absent, batterie, mode mini). */
  function frameMs() { return Math.max(mode === "mini" ? MINI_FRAME_MS : FRAME_MS, onBattery ? BATTERY_FRAME_MS : 0, idle ? IDLE_FRAME_MS : 0, game.S.settings.eco ? ECO_FRAME_MS : 0); }
  let lastFrameMs = 0;
  window.addEventListener("sillwalker-framerate", () => { if (frameTimer && frameMs() !== lastFrameMs) restartLoop(); });
  function restartLoop() {
    clearInterval(frameTimer);
    frameTimer = 0;
    const show = visible && (mode === "strip" || mode === "mini");
    strip.setActive(show && mode === "strip");
    mini.setActive(show && mode === "mini");
    lastFrameMs = frameMs();
    if (show) { frameTimer = setInterval(frame, lastFrameMs); frame(); }
  }
  function setVisible(v) {
    visible = v;
    if (v && mode === "strip" && pendingOffline) { const sum = pendingOffline; pendingOffline = null; setTimeout(() => showOffline(sum), 400); } // (it. 2752)
    sound.setPaused(!v); // bande cachée : ni effets ni musique (un jeu ou une vidéo en plein écran a son propre son)
    music.hide(!v); // (it. 1559) et, au bout d'une minute, le morceau décodé libéré
    if (!v && panelOpen) closePanel(true);
    restartLoop();
  }
  setInterval(() => { if (!frameTimer) simulate(); }, SIM_BG_MS); // la simulation ne s'arrête jamais
  api.onVisibility(setVisible);
  api.onPower?.(({ onBattery: b, idle: i }) => { if (!!b !== onBattery || !!i !== idle) { onBattery = !!b; idle = !!i; music.onBattery = onBattery; music.lite = !!game.S.settings.eco || onBattery; restartLoop(); } });
  api.onLayout((l) => { applyLayout(l); api.layoutApplied(); });
  api.onCommand((cmd) => {
    if (cmd === "toggle-panel") togglePanel();
    if (cmd === "open-panel") openPanel();
    if (cmd.startsWith("tab:")) { openPanel(); panel.setTab(cmd.slice(4)); }
    // Menu de l'icône (clic droit) : « Économie d'énergie » sans ouvrir le panneau.
    if (cmd === "music:on" || cmd === "music:off") { const P = game.S.settings; P.music = cmd === "music:on"; if (P.music) P.muted = false; applySettings(); syncSoundBtns(); panel.dirty = true; sendStatus(true); return; }
    if (cmd === "eco:on" || cmd === "eco:off") { game.S.settings.eco = cmd === "eco:on"; applySettings(); panel.dirty = true; sendStatus(true); }
  });

  // Réglage « Informations de la bande » : la bande se redispose tout de suite.
  window.addEventListener("sillwalker-hudpos", () => { if (mode === "strip") { strip.resize(); if (frameTimer) strip.draw(performance.now()); } });
  window.addEventListener("resize", () => {
    if (mode === "strip") { strip.resize(); if (frameTimer) strip.draw(performance.now()); }
    if (panelOpen) panel.fitTabs();
    else if (mode === "mini") mini.resize();
  });

  /* ---------- Démo des effets (dev) : --demo ---------- */
  if (init.isDev) window.__panel = panel; // auto-test (dev)
  // (it. 940) --overflow-report mesure le panneau sous chaque bénédiction du jour
  if (init.isDev) window.__dayMods = Object.keys(DAY_MODS);
  // (it. 765) Dev (npm start) : affichages lents signalés dans le terminal (panel.slowProbe), avec le détail des images
  // longues (script / style et mise en page) quand le navigateur le fournit.
  if (init.isDev && !init.crawl) {
    window.__devSlow = true;
    try {
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) {
          if (e.duration < 200) continue;
          // (it. 767) détail : moment depuis le lancement, scripts (déclencheur, source), début du rendu, du style
          const r = (v) => Math.round(v), at = (v) => (v ? r(v - e.startTime) : "-");
          const scr = (e.scripts || []).map((s) => `${s.invokerType}:${s.invoker} ${r(s.duration)} ms (style forcé ${r(s.forcedStyleAndLayoutDuration || 0)}) ${String(s.sourceURL || "").split("/").pop()}:${s.sourceFunctionName || ""}`).join(" ; ") || "aucun";
          console.warn(`[lent] à ${(e.startTime / 1000).toFixed(1)} s : image de ${r(e.duration)} ms (bloquante ${r(e.blockingDuration || 0)}), rendu à +${at(e.renderStart)}, style à +${at(e.styleAndLayoutStart)} ; scripts : ${scr}`);
        }
      }).observe({ type: "long-animation-frame", buffered: false });
    } catch { /* navigateur sans cette mesure */ }
  }
  if (init.isDev) window.__spellsAll = SPELLS; // mesures de dev (--overflow-report : page des sorts des 20 héros)
  if (init.isDev) window.__music = music; // auto-test (dev) : rendu hors ligne de la musique lofi
  if (init.isDev) window.__sound = sound; // auto-test (dev) : rendu hors ligne de tous les sons
  if (init.isDev) window.__strip = strip; // auto-test (dev) : cinématiques
  if (init.isDev) window.__mini = mini; // auto-test (dev) : ciel des événements en mode mini (it. 919)
  if (init.isDev && init.fontBench) setTimeout(() => import("./dev/fontbench.js").then(async (m) => { await m.fontBench(); m.paneBench(); }), 3000); // --font-bench
  if (init.isDev && init.crawl) setTimeout(() => { openPanel(); import("./dev/crawl.js").then((m) => m.crawl()); }, 2500); // --crawl
  if (init.isDev) window.__showToast = showToast; // auto-test (dev) : file des bulles
  // Auto-test (dev) : vider la file des bulles (sinon une annonce restée en attente fausse les contrôles de bulles).
  if (init.isDev) window.__clearToasts = () => { toastQueue.length = 0; clearTimeout(gapTimer); toastGap = false; hideToast(); };
  if (init.isDev) window.__checkHints = () => checkHints(); // auto-test (dev)
  if (init.isDev) window.__stepLine = stepLine; // auto-test (dev) : ligne d'étape de la bulle de retour
  if (init.isDev) window.__showOffline = (sum) => { openPanel(); panel.showOfflineSummary(sum); }; // auto-test (dev)
  if (init.isDev) window.__offlineSafe = offlineSafe; // (it. 2979) auto-test (dev)
  if (init.isDev) { window.__offlineToast = (sum) => showOffline(sum); window.__tx = tx; } // (it. 2748, 2750) auto-test : bulle d'absence selon le mode
  if (init.isDev) window.__demo = () => {
    game.startEvent("wind");
    strip.juice.coins(strip.monX(), strip.ground - 20, 28, true);
    strip.juice.loot(game.newItem(4), strip.monX() + 8);
    setTimeout(() => strip.juice.loot(game.newItem(2), strip.monX() + 40), 400);
    game.R.starT = 0.05;
    setTimeout(() => game.openChest(), 900);
    const L = game.lineup().map((x) => ({ ...x }));
    for (let i = game.S.kills + 1; i < L.length; i += 3) Object.assign(L[i], { elite: true, champion: true, goblin: false, affix: "furious" });
    game.R.lineup = L;
  };

  /* ---------- Récompense quotidienne (au lancement et à minuit) ---------- */
  const localDay = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  function checkDaily() {
    const before = game.S.daily?.mod;
    const r = game.claimDaily(localDay());
    const dm = activeDayMod(game.S);
    // (it. 1223) nouvelle bénédiction : le héros la salue (pas au tout premier lancement, réservé à l'introduction)
    const mod = game.S.daily?.mod;
    if (dm && mod && mod !== before && !firstVisit) setTimeout(() => strip.dayLine(mod), 8000);
    if (!r) {
      if (dm && before && before !== game.S.daily.mod) setTimeout(() => showToast(`${dm.icon} ${tx("Bénédiction du jour :")} <b>${esc(dm.name)}</b> — ${esc(dm.desc)}`, () => openPanel(), 12000), 2500);
      return;
    }
    setTimeout(() => showToast(`${tx("🎁 Récompense du jour")} <b>${r.day}/7</b>${colon()}<b>+${fmt(r.gold)}</b> ${tx("or{0}{1}. Reviens demain pour continuer la série !{2}", { 0: r.potions ? tx(", 2 potions") : "", 1: r.item ? `${csep()}<b>${esc(itemName(r.item))}</b>` : "", 2: dm ? `<br>${dm.icon} ${tx("Bénédiction du jour :")} <b>${esc(dm.name)}</b> — ${esc(dm.desc)}` : "" })}${r.broken ? `<br><span class="note">${txn(r.broken, "(série d’{n} jour interrompue : elle recommence)|(série de {n} jours interrompue : elle recommence)")}</span>` : ""}`,
      () => openPanel(), 15000), firstVisit ? 18000 : 2500);
  }
  // Tout premier lancement : la bulle de bienvenue (comment ouvrir le panneau) passe avant la récompense du jour.
  const firstVisit = !game.S.stats.kills && !(game.S.settings.hints || {}).welcome;
  // Introduction de l'histoire (story.js) : trois bulles au tout premier lancement, un clic passe à la suivante.
  if (introDue(game.S)) {
    markIntro(game.S);
    // Petite cinématique d'abord (le ciel se brise), puis les trois bulles de l'histoire.
    // (it. 995) « Cinématiques de l'histoire » décoché : pas de cinématique, les bulles de l'histoire seulement
    const cine = game.S.settings.cinematics !== false;
    hintHold = Date.now() + (cine ? 9000 : 1500);
    if (cine) setTimeout(() => strip.juice.cinematic("intro"), 800);
    setTimeout(() => INTRO.forEach((line) => showToast(`<span class="story">📜</span> ${esc(tx(line))}`, null, 14000)), cine ? 8200 : 1000);
  }
  setInterval(checkDaily, 60000);
  // Après une mise à jour : une bulle « Quoi de neuf » (un clic ouvre la liste), une seule fois.
  // (it. 1546) partie neuve : rien à annoncer (la fenêtre « Nouveautés de la version » s'ouvrait par-dessus l'intro
  // d'un tout nouveau joueur) ; toutes les éditions comptent comme lues
  // (it. 2730) sans condition : newsDue exige un monstre vaincu, jamais vrai à la première visite ; le marquage n'avait donc pas lieu
  // et, au lancement SUIVANT, un tout nouveau joueur voyait « Nouveautés de la version 0.1.7 » (newsSeen resté à 1)
  if (firstVisit) markNews(game.S);
  else if (newsDue(game.S)) {
    const seen = game.S.settings.newsSeen || 0; // éditions déjà lues : on montre seulement les suivantes
    markNews(game.S);
    // (it. 1144, demande de Victor) nouvelle VERSION distribuée (0.1.2 → 0.1.3) : sa fenêtre de nouveautés majeures
    // s'ouvre d'elle-même ; une simple édition reste une bulle discrète à cliquer
    const rel = releaseFor(seen);
    if (rel) setTimeout(() => { openPanel(); panel.showRelease(rel); }, 6000);
    else setTimeout(() => showToast(`✨ ${tx("Du nouveau dans Sillwalker ! Clique pour voir.")}`, () => { openPanel(); panel.showNews(seen); }, 15000), 6000);
  }

  /* ---------- Héros libéré ---------- */
  /* ---------- Onglet débloqué (tabs.js) : annonce sobre, un clic l'ouvre ---------- */
  // Nouvelle chronique : bulle sobre ; un clic ouvre le panneau sur la carte du héros, bloc des chroniques déplié.
  // ▶ dans la liste des chroniques : rejoue la cinématique (l'intro pour « Le ciel brisé »).
  // (it. 2342, demande de Victor : « lorsqu'on le bat, une cinématique magnifique où l'on voit notre personnage libéré du
  // Rebord et se balader partout sur notre écran ») fenêtre transparente sur tout l'écran (main/finale-window.js,
  // finale.html) : la bande lui donne les images du héros habillé (et du compagnon) et sa place à l'écran.
  const playFinale = () => {
    if (!api || !api.playFinale) return;
    const S = game.S, h = buildHeroSprites(S.cls, heroVisual(S), 1, 3), ps = S.partner ? buildHeroSprites(S.partner, {}, 1, 3) : null;
    const st = document.getElementById("strip")?.getBoundingClientRect();
    const from = { x: Math.round(window.screenX + (strip.heroX || 60) + 16), y: Math.round(window.screenY + (st ? st.bottom - 10 : window.innerHeight - 10)) };
    api.playFinale({
      frames: { walk1: h.walk1.toDataURL(), walk2: h.walk2.toDataURL() },
      partner: ps ? { walk1: ps.walk1.toDataURL(), walk2: ps.walk2.toDataURL() } : null,
      from, texts: { title: tx("Libre !"), sub: tx("Le Rebord ne te retient plus.") }, duration: window.__finaleMs || 26000,
      eco: !!S.settings.eco || !!music.onBattery, // (it. 2409) sur batterie aussi
      lang: document.documentElement.lang || "en", // (it. 2494) langue de la page (lecteurs d’écran), celle de la bande
    });
  };
  if (init.isDev) window.__playFinale = playFinale; // autotest et captures
  // (it. 2487) « réduire les animations » du système : pas de vol automatique sur tout l'écran (le ▶ de la chronique le rejoue sur demande)
  game.on("starbreaker", ({ first }) => { if (first && game.S.settings.cinematics !== false && !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) setTimeout(playFinale, 1500); });
  game.on("chronicleReplay", ({ id }) => {
    const c = CHRONICLES.find((x) => x.id === id);
    if (!c) return;
    if (id === "dawn") playFinale(); // (it. 2342) ▶ de « Le ciel rallumé » : la libération aussi
    if (id === "sky") { strip.juice.cinematic("intro", { force: true }); return; }
    const n = CHRONICLES.findIndex((x) => x.id === id) + 1;
    strip.juice.cinematic("chronicle", { id, title: tx(c.title), text: tx(c.text), n, total: CHRONICLES.length, force: true });
  });
  game.on("chronicle", ({ ids }) => {
    for (const id of ids) {
      const c = CHRONICLES.find((x) => x.id === id);
      if (!c) continue;
      // Petite cinématique d'abord (une seule à la fois ; pas pour « Le ciel rallumé », que la victoire met déjà en scène).
      if (id !== "dawn" && ids.indexOf(id) === ids.length - 1) strip.juice.cinematic("chronicle", { id, title: tx(c.title), text: tx(c.text), n: chroniclesUnlocked(game.S, recordZone(game.S)).length, total: CHRONICLES.length });
      showToast(`<span class="story">📜</span> ${tx("Nouvelle chronique : {0}", { 0: `<b>${esc(tx(c.title))}</b>` })}`, () => { openPanel(); panel.setTab("adventure"); panel.renderAll(); const d = document.querySelector("[data-keep=hero-chron]"); if (d) panel.showDetails(d); }, 12000);
    }
  });
  // (it. 1105) la fleur est complète : le grand graphe s'ouvre (une seule fois) ; un clic ouvre les Compétences
  game.on("graphOpen", ({ points }) => {
    sound.play("tab");
    showToast(`✦ ${txn(points, "Le grand graphe s’ouvre autour de la fleur ! {n} point à y dépenser.|Le grand graphe s’ouvre autour de la fleur ! {n} points à y dépenser.")}`, () => { openPanel(); if (panel.tabs.skills) panel.tabs.skills.view.k = 0; panel.setTab("skills"); }, 12000); // (it. 1143) recadré sur le grand graphe
    panel.dirty = true;
  });
  // (it. 1122) palier de maîtrise à choix franchi : une bulle (les paliers franchis d'un coup sont regroupés : la
  // dernière, « et N autres ») ; un clic ouvre les Talents sur cette maîtrise
  let msSteps = [], msTimer = 0;
  game.on("masteryStep", (st) => {
    msSteps.push(st);
    if (msTimer) return;
    msTimer = setTimeout(() => {
      const last = msSteps[msSteps.length - 1], more = msSteps.length - 1; msSteps = []; msTimer = 0;
      const name = TALENT_INDEX[last.id]?.talent.name || "";
      showToast(`✦ ${tx("{0} : palier du rang {1} atteint ! {2}, ou {3} au choix.", { 0: `<b>${esc(name)}</b>`, 1: last.at, 2: esc(describeEffects(last.a)), 3: esc(describeEffects(last.b)) })}`
        + (more ? " " + txn(more, "(et {n} autre palier)|(et {n} autres paliers)") : ""),
        () => { openPanel(); panel.setTab("talents"); if (panel.tabs.talents) panel.tabs.talents.sel = last.id; panel.renderAll(); }, 12000);
    }, 400);
  });
  // (it. 1117) grand graphe rempli : annoncé une fois, avec ce que donnent désormais les points en plus
  game.on("graphFull", () => {
    sound.play("tab");
    showToast(`✦ ${tx("Grand graphe complet ! Chaque point de compétence en plus donne désormais +0,1 % d’attaque et de PV.")}`, () => { openPanel(); panel.setTab("skills"); }, 12000);
    panel.dirty = true;
  });
  // (it. 1740) Statistiques complètes (zone 40) : l'onglet était déjà ouvert pour le Journal
  game.on("statsFull", () => {
    sound.play("tab");
    showToast(`✦ ${tx("Statistiques complètes : records, succès et carnet de route sont là !")}`, () => { openPanel(); panel.tabs.stats.sec = "numbers"; panel.setTab("stats"); }, 10000);
    panel.dirty = true;
  });
  game.on("tabOpen", ({ ids }) => {
    sound.play("tab");
    for (const id of ids) {
      const desc = TAB_GATES[id] ? tx(TAB_GATES[id].desc) : "";
      if (TAB_GATES[id]?.hint) markHint(game, TAB_GATES[id].hint); // l'annonce dit déjà la même chose : pas de deuxième bulle
      showToast(`✦ ${tx("Nouvel onglet : {0} !", { 0: `<b>${esc(panel.tabLabel(id))}</b>` })} ${esc(desc)}`, () => { openPanel(); panel.setTab(id); }, 10000);
    }
    // (it. 1079, demande E) l'onglet a un PNJ : la scène de la rencontre sur la bande
    for (const id of ids) if (npcFor(id)) strip.juice.cinematic("npc", { tab: id });
    panel.dirty = true;
  });
  // Héros bloqué (demande 22) : bulle qui reste 2 min, avec les pistes utiles ; un clic ouvre le panneau.
  game.on("stuck", ({ zone, deaths }) => {
    const tips = stuckTipsText(game).join(" · ");
    showToast(`⚠ ${txn(deaths, "Ton héros bloque en zone {0} ({n} défaite).|Ton héros bloque en zone {0} ({n} défaites).", { 0: zone })} ${tx("Pistes :")} ${esc(tips)}`, () => { openPanel(); panel.setTab("adventure"); panel.renderAll(); }, 120000);
  });
  // Sac plein et une amélioration restée au sol : bulle (au plus une toutes les 3 min) ; un clic ouvre le sac.
  let lostUpAt = 0;
  game.on("lostUpgrade", ({ item }) => {
    if (Date.now() - lostUpAt < 180000) return;
    lostUpAt = Date.now();
    showToast(`🎒 ${tx("Sac plein : une amélioration est restée au sol ({0}) ! Fais de la place dans le sac.", { 0: `<b>${esc(itemName(item))}</b>` })}`, () => { openPanel(); panel.setTab("adventure"); panel.renderAll(); }, 12000);
  });
  game.on("classUnlock", ({ cls }) => {
    if (mode !== "strip") sound.play("legendary"); // dans la bande, la cinématique a son propre son
    setTimeout(() => showToast(`🗝 <b>${esc(CLASSES[cls].name)}</b> ${tx("est libéré ! Choisis-le dans l’onglet Héros : tu le joueras à ta prochaine ascension.")}`, () => { openPanel(); panel.setTab("class"); }, 15000), 5200); // après la cinématique
  });

  /* ---------- Retour d'expédition des familiers ---------- */
  let expReady = game.expeditionsReady().length;
  function checkExpeditions() {
    const ready = game.expeditionsReady();
    if (ready.length > expReady) {
      const name = PET_INDEX[ready[ready.length - 1]]?.name || tx("Un familier");
      showToast(`🐾 <b>${esc(name)}</b> ${tx("est revenu d’expédition ! Clique ici pour récupérer son butin.")}`, () => { openPanel(); panel.setTab("pets"); }, 15000);
      game.changed();
    }
    expReady = ready.length;
  }
  setInterval(checkExpeditions, 5000);
  game.on("expedition", () => { expReady = game.expeditionsReady().length; });

  /* ---------- Démarrage ---------- */
  const away = (Date.now() - (game.S.last || Date.now())) / 1000;
  // (it. 2138, plaisir de revenir) photo des compteurs AVANT la progression hors ligne, datée de la dernière sauvegarde : le bloc
  // « Depuis ta dernière visite » du panneau couvre aussi l'absence (avant : rien après un redémarrage, la photo ne se prenait qu'à la
  // fermeture du panneau ; la bulle d'absence, elle, ne dure que 15 s)
  // (it. 2997) étapes secondaires du démarrage protégées (comme la progression hors ligne, it. 2979) : une erreur dans l'une d'elles
  // arrêtait le démarrage avant l'affichage de la fenêtre et api.ready(), à chaque lancement ; signalée, elle n'empêche plus de jouer
  const soft = (what, fn) => { try { fn(); } catch (e) { console.error("démarrage, " + what + " :", e); } };
  soft("photo de la visite", () => { if (game.S.stats.kills > 0 && !panel.visitSnap) panel.visitSnap = game.visitSnapshot(game.S.last || Date.now()); });
  if (game.S.stats.kills > 0) { const sum = offlineSafe(away); if (sum) soft("résumé d'absence", () => showOffline(sum)); }
  soft("succès", () => checkAchievements(true));
  soft("bénédiction du jour", () => checkDaily());
  await Promise.all([document.fonts.load("13px 'Geist Pixel'"), document.fonts.load("600 13px 'Pixelify Sans'")]).catch(() => {});
  await document.fonts.ready;
  applyLayout(init.layout);
  uiScaleWindowReady(); // (it. 949) la fenêtre suit la taille du panneau, maintenant que sa réponse est écoutée
  setVisible(init.visible !== false);
  sendStatus(true);
  syncTrayIcons();
  saveNow();
  api.ready();
}

const bootT0 = performance.now();
// (it. 767) Dev : durée du démarrage (modules chargés à bootT0 ; lecture de la sauvegarde et construction du jeu ensuite)
boot().then(() => { if (window.__devSlow && performance.now() > 600) console.warn(`[lent] démarrage : modules ${Math.round(bootT0)} ms, puis ${Math.round(performance.now() - bootT0)} ms jusqu'au jeu prêt`); }).catch((e) => { console.error(e); document.body.textContent = tx("Erreur au démarrage : ") + e.message; });
