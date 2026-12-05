// Onglet Statistiques : records, compteurs de l'aventure et succès.
import { goblinCatchable } from "../../game/quests.js";
import { logHTML } from "../log.js";
import { npcHTML } from "../npc.js";
import { CHRONICLES } from "../../game/story.js";
import { subtabsHTML } from "../subtabs.js";
import { t as tx, getLang, csep, colon, txn } from "../../i18n/index.js";
import { shopIconURL } from "../../render/shopart.js";
import { ACHIEVEMENTS, earnedAchievements, ACH_PROGRESS, nearAchievements } from "../../game/achievements.js";
import { CLASSES } from "../../game/classes.js";
import { codexCounts } from "../../game/codex.js";
import { SET_KEYS, SETS } from "../../game/sets.js";
import { EVENTS, FEATHER, STAR, CHEST, KILL_STEPS, goldenChestIn, SHIMMER, streakGold } from "../../game/events.js";
import { GOBLIN, ELITE, CHAMPION, POUPOUCE, affixWins } from "../../game/data.js";
import { EGG_CHANCE, PET_INDEX } from "../../game/pets.js";
import { activeDayMod, DAY_MODS, blessingsSeenEffects } from "../../game/daymods.js";
import { describeEffects } from "../../game/talents.js";
import { tabReady, statsFull, STATS_FULL_ZONE } from "../../game/tabs.js";

import { fmt, fmtShort, fmtFull, esc, dec, unit, uH, uMin, durText, fmtRound } from "../../game/format.js";
import { journeyZoneStep, JOURNEY_KILLS } from "../../game/game.js";

// (it. 3467) victoires : la prochaine victoire ronde (it. 3464, bannière et coffre) en vue, ce qu'il reste en bulle (anticipation)
// (it. 3467) ligne à part : collée au total, la valeur passait sur l'étiquette en russe à 1280 px
function killsHTML(kills) {
  const next = KILL_STEPS.find((n) => n > kills);
  if (!next) return "";
  const tip = tx("Prochaine victoire ronde : {0} (encore {1}), avec un coffre au trésor.", { 0: fmtFull(next), 1: fmtFull(next - kills) });
  return `<span title="${esc(tip)}">🏆 ${fmt(next)}</span>`;
}
/** (it. 3518) Prochaine puissance de 10 de l'or gagné au total (fêtée sur la bande, it. 3516) : « 💰 1 T », l'écart en bulle. */
function goldStepHTML(total) {
  const next = 10 ** Math.max(3, Math.floor(Math.log10(Math.max(1, total)) + 1e-9) + 1);
  if (!isFinite(next)) return "";
  const tip = tx("Prochain palier d’or : {0} (encore {1}).", { 0: fmtRound(next), 1: fmt(next - total) });
  return `<span title="${esc(tip)}">💰 ${fmtRound(next)}</span>`;
}
const pct = (p) => dec(p * 100 >= 1 ? String(Math.round(p * 1000) / 10) : String(Math.round(p * 10000) / 100)) + unit("%");

const dur = (s) => {
  s = Math.floor(s || 0);
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  // (it. 925) avec des jours, sans les minutes : la valeur reste courte (en russe à 1280 px, le libellé passait dessous)
  // (it. 2818) sans partie nulle : « 3 j » et non « 3 j 0 h », « 2 h » et non « 2 h 0 min » (comme durText)
  if (d) return tx("{0} j", { 0: d }) + (h ? " " + uH(h) : "");
  return h ? uH(h) + (m ? " " + uMin(m) : "") : uMin(m);
};

// Carnet de route : grandes étapes datées de la partie (game.milestone), les plus récentes d'abord.
const LOCALES = { fr: "fr-FR", en: "en-GB", es: "es-ES", pt: "pt-BR", de: "de-DE", pl: "pl-PL", ru: "ru-RU", zh: "zh-CN", ja: "ja-JP", ko: "ko-KR" };
export function journeyText(e) {
  if (e.k === "lvl") return tx("Niveau {0} atteint", { 0: fmt(e.v) });
  if (e.k === "zone") return tx("Record : zone {0}", { 0: e.v });
  if (e.k === "leg") return tx("Premier objet légendaire");
  if (e.k === "champ") return tx("Premier champion vaincu"); // (it. 4174)
  if (e.k === "golden") return tx("Premier coffre doré"); // (it. 4178)
  if (e.k === "combo") return tx("Premier Double prodige"); // (it. 4179)
  if (e.k === "weekly") return tx("Premier défi de la semaine accompli"); // (it. 4236)
  if (e.k === "streak" && +e.v >= 100) return tx("Série de {0} victoires d’affilée", { 0: fmt(+e.v) }); // (it. 4399)
  if (e.k === "petmax") return tx("Premier familier au niveau maximum : {0}", { 0: (PET_INDEX[e.v] || {}).name || "?" }); // (it. 4140)
  // (it. 4097) grand palier de victoires (game.js JOURNEY_KILLS)
  if (e.k === "kills" && Number.isFinite(+e.v) && +e.v > 0) return txn(+e.v, "{n} victoire au total|{n} victoires au total", { n: fmtFull(+e.v) });
  if (e.k === "cls") return tx("Héros libéré : {0}", { 0: (CLASSES[e.v] || {}).name || "?" });
  if (e.k === "asc") return tx("Ascension n° {0}", { 0: e.v });
  if (e.k === "set") return tx("Panoplie complétée : {0}", { 0: (SETS[e.v] || {}).name || "?" });
  if (e.k === "final") return tx("Le Briseur d’Étoiles est vaincu");
  if (e.k === "chron") { const c = CHRONICLES.find((x) => x.id === e.v); return tx("Chronique : {0}", { 0: c ? tx(c.title) : "?" }); }
  if (e.k === "start") return tx("Début du carnet : niveau {0}, record zone {1}", { 0: fmt(e.l || 1), 1: e.v });
  return "";
}
function journeyHTML(S) {
  const J = (Array.isArray(S.journey) ? S.journey : []).filter((e) => journeyText(e)).slice(-30).reverse();
  let date = () => "";
  try { const f = new Intl.DateTimeFormat(LOCALES[getLang()] || undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); date = (t) => f.format(new Date(t)); } catch { /* Intl indisponible */ }
  // (it. 2315) la prochaine zone qui ajoutera une étape (toutes les 5 zones, puis toutes les 10 après la 50 : game.js) : un but visible
  let nextStep = 0; for (let z = (S.best || 0) + 1; z <= (S.best || 0) + 10; z++) if (journeyZoneStep(z)) { nextStep = z; break; }
  // (it. 4098) et le prochain palier de victoires du carnet (game.js JOURNEY_KILLS), à partir de 100 victoires : un but qui grimpe
  const kills = Math.max(0, Math.floor(+(S.stats && S.stats.kills)) || 0), nextKills = kills >= 100 ? JOURNEY_KILLS.find((n) => n > kills) || 0 : 0;
  // une seule ligne pour les deux (it. 4098 : deux lignes faisaient défiler le carnet plein à 1280 px en pt, de, ru)
  const nextNotes = [nextStep && esc(tx("Prochaine étape : zone {0}", { 0: nextStep })), nextKills && esc(tx("Prochain palier de victoires : {0} / {1}", { 0: fmtFull(kills), 1: fmtFull(nextKills) }))].filter(Boolean);
  return `<article class="panel journey"><h2><span class="hicon"><img src="${shopIconURL("map", 3)}" alt="">${tx("Carnet de route")}</span></h2>
    ${J.length ? `<ul class="lines">${J.map((e) => `<li><span>${esc(journeyText(e))}</span><b class="note">${esc(date(e.t))}</b></li>`).join("")}</ul>`
      : `<p class="note">${tx("Les grandes étapes de ta partie apparaîtront ici.")}</p>`}${nextNotes.length ? `<p class="note">${nextNotes.map((t) => `<span>${t}</span>`).join(" · ")}</p>` : ""}</article>`;
}

export class StatsTab {
  constructor(game) { this.game = game; this.sec = "numbers"; } // sous-onglet affiché (demande 18)

  badge() { return ""; }

  render(el) {
    const S = this.game.S, st = S.stats, P = S.prestige;
    // (it. 849) Probabilités : la valeur ne se coupe qu'aux « · » (en allemand, « Boss 5 » et « % » se séparaient)
    const segs = (v) => v.split(" · ").map((x) => `<span class="nw">${x}</span>`).join(" · ");
    // (it. 978) toute valeur texte à « · » passe par segs() (« Sorts lancés » avait été oublié : chevauchement en russe)
    // (it. 3933) une ligne liée à des succès chiffrés : sa bulle donne le prochain à obtenir et où l'on en est (objectif en vue)
    let earned0 = null, nearLine = false; // calculé une fois par rendu, au premier besoin
    // (it. 3982) une ligne ☆ (succès à 90 %) mène d'un clic à la liste des succès (où les plus proches sont en tête, it. 3963)
    const NEAR_ATTRS = ` class="statnear" data-action="st-sec" data-to="ach" role="button" tabindex="0"`;
    const nextAch = (ids) => {
      for (const id of ids || []) {
        if ((earned0 ||= earnedAchievements(S)).has(id) || !ACH_PROGRESS[id]) continue;
        // (it. 3935) une progression illisible (sauvegarde abîmée) ne coûte que la bulle, jamais la vue des Chiffres
        let pr = null; try { pr = ACH_PROGRESS[id](S); } catch { pr = null; }
        const a = ACHIEVEMENTS.find((x) => x.id === id);
        if (a && Array.isArray(pr) && Number.isFinite(+pr[0]) && Number.isFinite(+pr[1])) {
          nearLine = +pr[1] > 0 && +pr[0] / +pr[1] >= 0.9; // (it. 3959) succès à 90 % : la valeur de la ligne ressort
          return tx("Prochain succès : {0}", { 0: a.name }) + ` (${fmt(pr[0])} / ${fmt(pr[1])})`;
        }
      }
      return "";
    };
    // (it. 4322) extra : une ligne de plus dans la bulle (rien de plus à l'écran : l'onglet est plein au pire cas)
    // (it. 4383) date de chaque record personnel, au survol (aucune ligne de plus : l'onglet plein défile en pl et ru, it. 4274)
    const recAt = S.stats && S.stats.recAt && typeof S.stats.recAt === "object" ? S.stats.recAt : {};
    let recFmt = null; try { recFmt = new Intl.DateTimeFormat(LOCALES[getLang()] || undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); } catch { /* Intl indisponible */ }
    // (it. 4384) record battu depuis moins de 24 h : la valeur ressort (couleur seule, aucune largeur de plus) ; « presque obtenu » garde la priorité
    const fresh = (k, html) => { const t = +recAt[k]; return Number.isFinite(t) && Date.now() - t < 86400000 && Date.now() >= t && !html.includes('class="statnear"') ? html.replace("<li", '<li class="statfresh"') : html; };
    const when = (k) => { const t = +recAt[k]; return recFmt && Number.isFinite(t) && t > 0 ? tx("Record établi le {0}", { 0: recFmt.format(new Date(t)) }) : ""; };
    const line = (label, value, ach, extra) => { nearLine = false; const tip = [nextAch(ach), extra].filter(Boolean).join("\n");
      return `<li${tip ? ` title="${esc(tip)}"` : ""}${nearLine ? NEAR_ATTRS : ""}><span>${esc(label)}</span><b>${typeof value === "string" && value.includes(" · ") && !value.includes("<") ? segs(value) : value}</b></li>`; };
    // (it. 893) taux du jour quand il diffère de la base (bénédiction du jour, Appât des champions) : « 6 % · aujourd'hui 18 % »
    const dm = activeDayMod(S), today = (base, mul) => (mul !== 1 ? " · " + tx("aujourd’hui {0}", { 0: pct(base * mul) }) : "");
    const eliteMul = (dm?.elite || 1) * (1 + (this.game.stats().elites || 0) / 100);
    // (it. 1432) coffres : Jour des trésors et Pie (avant, la Pie n'apparaissait pas dans la chance affichée)
    const chestMul = (dm?.chest || 1) * (1 + (this.game.stats().chests || 0) / 100);
    const reached = earnedAchievements(S); // déjà obtenus compris : un ajout de contenu ne retire pas d'étoile
    // (it. 2294) les trois succès chiffrés les plus avancés (au moins à moitié) ressortent : le prochain objectif se voit d'un coup d'œil
    const near = new Set(nearAchievements(S).slice(0, 3).map(([id]) => id));
    // (it. 3963) les plus proches en tête de la liste (le reste dans l'ordre habituel) : ils se voient sans chercher parmi les 92
    const ach = [...ACHIEVEMENTS.filter((a) => near.has(a.id)), ...ACHIEVEMENTS.filter((a) => !near.has(a.id))].map((a) => {
      const on = reached.has(a.id), pr = !on && ACH_PROGRESS[a.id] ? ACH_PROGRESS[a.id](S) : null; // progression des succès chiffrés
      // (it. 3393) la progression aussi dans la bulle : sous 1334 px de panneau, elle n'est écrite en ligne que pour les « presque obtenus »
      const tip = [near.has(a.id) ? tx("Presque obtenu") : "", pr ? `${fmt(Math.min(pr[0], pr[1]))} / ${fmt(pr[1])}` : "", a.desc || ""].filter(Boolean).join(" · ");
      return `<li class="ach${on ? " on" : ""}${near.has(a.id) ? " near" : ""}"${tip ? ` title="${esc(tip)}"` : ""}><span class="aico">${on ? "★" : "☆"}</span>${esc(a.name)}${pr ? ` <small class="achp">(${fmt(Math.min(pr[0], pr[1]))} / ${fmt(pr[1])})</small>` : ""}</li>`;
    }).join("");
    // (it. 1729) avant la zone 40 : le Journal seul (l'onglet s'ouvre tôt pour lui)
    const full = statsFull(S);
    if (!full) this.sec = "log";
    const tabs = subtabsHTML(full ? [["numbers", tx("Chiffres")], ["ach", tx("Succès"), `${reached.size} / ${ACHIEVEMENTS.length}`], ["journey", tx("Carnet de route")], ["log", tx("Journal")]] : [["log", tx("Journal")], ...[["numbers", tx("Chiffres")], ["ach", tx("Succès")], ["journey", tx("Carnet de route")]].map(([k, n]) => [k, n, null, tx("zone {0}", { 0: STATS_FULL_ZONE })])], this.sec, "st-sec");
    el.innerHTML = `<div class="subrow">${tabs}${npcHTML("stats", true, !full)}</div>` + `<div class="statgrid sec-${this.sec}">
      <article class="panel"><h2><span class="hicon"><img src="${shopIconURL("trophy", 3)}" alt="">${tx("Records")}</span></h2><ul class="lines">
        ${fresh("maxHit", line(tx("Plus gros coup"), fmt(st.maxHit || 0), ["BIG_HIT"], when("maxHit")))}
        ${fresh("bestStreak", line(tx("Meilleure série de victoires"), fmt(+st.bestStreak || 0), ["STREAK_100"], [when("bestStreak"), (() => { const cur = Math.floor(+this.game.R.winStreak) || 0; /* (it. 4392) série en cours et son bonus d'or, au survol */
          return cur > 0 ? tx("Série en cours : {0}", { 0: fmt(cur) }) + (streakGold(cur) > 0 ? " · " + tx("or +{0}", { 0: streakGold(cur) + unit("%") }) : "") : ""; })()].filter(Boolean).join("\n")))}
        ${+st.bestOverkill >= 10 ? fresh("bestOverkill", line(tx("Plus gros coup démesuré"), "×" + fmt(+st.bestOverkill), null, when("bestOverkill"))) : "" /* (it. 3657) record du dépassement des PV */}
        ${+st.bestSurge >= 2 ? fresh("bestSurge", line(tx("Meilleur déferlement"), txn(+st.bestSurge, "{n} zone|{n} zones", { n: fmt(+st.bestSurge) }), null, when("bestSurge"))) : "" /* (it. 3490) */}
        ${killsHTML(+st.kills || 0) ? line(tx("Prochaine victoire ronde"), killsHTML(+st.kills || 0)) : "" /* (it. 3467) colonne Records : l'Aventure, pleine, défilait en russe (max, 1920 px) */}
        ${line(tx("Objets parfaits trouvés"), fmt(+st.perfects || 0), ["PERFECT_10"])}
        ${/* (it. 3804) prime de record (it. 3802) : la prochaine zone qui offre un coffre, sur la ligne du record (une ligne de plus débordait au maximum) */ ""}
        ${(() => { const rec = Math.max(S.best, P.bestRun || 0), nxt = (Math.floor(rec / 10) + 1) * 10;
          return `<li title="${esc(tx("Prochaine prime de record") + colon() + tx("zone {0}", { 0: nxt }))}"><span>${esc(tx("Meilleure zone (toutes courses)"))}</span><b>${rec} · ${nxt % 50 === 0 ? "🎁✨" /* (it. 3846) coffre doré des grands paliers */ : "🎁"} ${nxt}</b></li>`; })()}
        ${P.lastRun && +P.lastRun.best > 1 ? (+P.lastRun.time > 0 ? line(tx("Course précédente jusqu’à la zone {0}", { 0: P.lastRun.best }), durText(P.lastRun.time)) : line(tx("Course précédente"), tx("zone {0}", { 0: P.lastRun.best }))) : "" /* (it. 3499) l'objectif à rattraper (it. 3498) */}
        ${fresh("biggestBoss", line(tx("Boss le plus lointain vaincu"), st.biggestBoss ? tx("zone {0}", { 0: st.biggestBoss }) : "—", null, when("biggestBoss")))}
        ${line(tx("Vitesse permanente"), "+" + (S.speed || 0) + unit("%"))}
        ${line(tx("Ascensions"), P.count, ["ASCENSION_5"])}
      </ul></article>
      <article class="panel"><h2><span class="hicon"><img src="${shopIconURL("map", 3)}" alt="">${tx("Aventure")}</span></h2><ul class="lines">
        ${line(tx("Temps de jeu"), dur(st.playTime), ["PLAY_10H"])}
        ${line(tx("Temps hors ligne compté"), dur(st.offlineTime))}
        ${line(tx("Monstres vaincus"), fmt(st.kills), ["KILLS_1000"])}
        ${line(tx("Boss vaincus"), fmt(st.bosses), ["BOSSES_100", "PERFECT_BOSS_100"], +st.perfectBoss > 0 ? txn(+st.perfectBoss, "dont {n} sans perdre un PV (victoire parfaite)|dont {n} sans perdre un PV (victoires parfaites)", { n: fmt(+st.perfectBoss) })
          + (+st.bestPerfectRun >= 2 ? "\n" + tx("Meilleure série de victoires parfaites : {0} d’affilée", { 0: fmt(+st.bestPerfectRun) }) : "") : "")}
        ${st.majors ? line(tx("Boss majeurs et échos vaincus"), fmt(st.majors)) : ""}
        ${line(tx("Élites vaincus"), fmt(st.elites || 0), ["ELITE_HUNTER"])}
        ${line(tx("Champions vaincus"), fmt(st.champions || 0), ["CHAMPIONS_25"])}
        ${line(tx("Gobelins dorés attrapés"), fmt(st.goblins || 0))}
        ${line("K.O.", fmt(st.deaths))}
        ${line(tx("Coups au clic"), fmt(st.taps || 0), ["TAPS_1000"])}
        ${/* (it. 3814) meilleure série de critiques d'affilée (dès 3), expliquée au survol */ ""}
        ${(() => { const cc = Number.isFinite(+st.critChain) ? Math.floor(+st.critChain) : 0; // (it. 3817) jamais « ⚡×Infinity »
          // (it. 3932) le prochain succès de série en vue (Déluge critique 20, Tempête critique 50) : un objectif à portée
          const nx = ACHIEVEMENTS.find((a) => a.id === (cc < 20 ? "CRIT_CHAIN_20" : cc < 50 ? "CRIT_CHAIN_50" : ""));
          const ctip = tx("Meilleure série de critiques d’affilée") + colon() + fmt(cc) + (nx ? "\n" + tx("Prochain succès : {0}", { 0: nx.name }) : "") + (when("critChain") ? "\n" + when("critChain") : "");
          // (it. 3960) succès de série à 90 % : la valeur ressort, comme les autres lignes (it. 3959)
          const cnear = nx && cc >= (nx.id === "CRIT_CHAIN_20" ? 18 : 45);
          return fresh("critChain", cc >= 3 ? `<li title="${esc(ctip)}"${cnear ? NEAR_ATTRS : ""}><span>${esc(tx("Coups critiques"))}</span><b>${fmt(+st.crits || 0)} · ⚡×${fmt(cc)}</b></li>` : line(tx("Coups critiques"), fmt(+st.crits || 0), ["CRITS_10000"])); })()}
        ${fresh("bestSpell", line(tx("Sorts lancés"), segs(fmt(+st.spells || 0) + (+st.bestSpell > 0 ? ` · ${tx("record {0}", { 0: fmtShort(+st.bestSpell) })}` : "")), ["SPELLS_1000"], when("bestSpell")))}
      </ul></article>
      <article class="panel"><h2><span class="hicon"><img src="${shopIconURL("ws_gold", 3)}" alt="">${tx("Richesse et butin")}</span></h2><ul class="lines">
        ${line(tx("Or gagné au total"), fmt(st.goldTotal || 0), ["GOLD_MILLION"])}
        ${goldStepHTML(+st.goldTotal || 0) ? line(tx("Prochain palier d’or"), goldStepHTML(+st.goldTotal || 0)) : "" /* (it. 3518) */}
        ${line(tx("Objets trouvés"), fmt(st.items || 0))}
        ${line(tx("Légendaires trouvés"), fmt(st.legendaries || 0))}
        ${/* (it. 2567) total des objets restés au sol faute de place (sac plein), pour qu'il pense à l'agrandir */ ""}${st.grounded > 0 ? line(tx("Laissés au sol (sac plein)"), fmt(st.grounded)) : ""}
        ${line(tx("Achats en boutique"), fmt(st.purchases || 0))}
        ${line(tx("Potions bues"), fmt(st.potionsUsed || 0), ["POTIONS_50"])}
        ${+st.forgeMax > 0 ? line(tx("Objets forgés à +10"), fmt(+st.forgeMax), ["FORGE_MAX_10"]) : "" /* (it. 3583) compteur du succès Maître de l'enclume */}
        ${line(tx("Quêtes accomplies"), fmt(S.quests.completed || 0), ["QUESTS_25"])}
        ${line(tx("Collection d’objets"), `${codexCounts(S).found} / ${codexCounts(S).total}`)}
        ${line(tx("Panoplies"), `${Object.keys(S.setsDone || {}).length} / ${SET_KEYS.length}`)}
      </ul></article>
      <article class="panel"><h2><span class="hicon"><img src="${shopIconURL("star", 3)}" alt="">${tx("Moments rares")}</span></h2><ul class="lines">
        ${line(tx("Plumes du vent"), fmt(st.feathers || 0))}
        ${line(tx("Étoiles filantes attrapées"), fmt(st.stars || 0))}
        <li title="${esc((nextAch(["EVENTS_10", "EVENTS_100"]) ? nextAch(["EVENTS_10", "EVENTS_100"]) + "\n" : "") + Object.values(EVENTS).map((e) => e.name).join(csep())
          + (+st.eventCombos > 0 ? "\n" + tx("Double prodiges : {0}", { 0: fmt(+st.eventCombos) }) : "")
          + ((pi) => (pi != null ? "\n🌠 " + tx("Événement rare garanti") + colon() + "≤ " + uMin(pi) : ""))(this.game.eventPityIn?.()))}"><span>${esc(tx("Événements rares"))}</span><b>${fmt(st.events || 0)}</b></li>
        ${/* (it. 3664) coffres dorés ; (it. 3732) sur la ligne des coffres (« N · ✦ G », détail au survol) : le panneau débordait d'une ligne au maximum */ ""}
        ${/* (it. 3862) et les primes de record, dans la bulle seulement (« · 🎁 P » visible débordait au maximum : de, pl, ru 1280, es, ru 1920) */ ""}
        ${(() => { const gc = +st.goldenChests > 0 ? Math.floor(+st.goldenChests) : 0, rp = +st.recordPrizes > 0 ? Math.floor(+st.recordPrizes) : 0;
          if (!gc && !rp) return line(tx("Coffres au trésor"), fmt(st.chests || 0), ["CHESTS_50", "GOLDEN_CHESTS_5"]);
          const tip = [gc ? tx("Coffres dorés") + colon() + fmt(gc) : "", rp ? tx("Primes de record") + colon() + fmt(rp) : ""].filter(Boolean).join("\n");
          return `<li title="${esc(tip)}"><span>${esc(tx("Coffres au trésor"))}</span><b>${fmt(st.chests || 0)}${gc ? ` · <span class="tint" style="--c:#ffe27a">✦ ${fmt(gc)}</span>` : ""}</b></li>`; })()}
        ${/* (it. 3732) monstres chatoyants (it. 3686) : leur compteur, visible dès le premier */ ""}
        ${+st.shimmers > 0 ? `<li><span class="tint" style="--c:#ffe27a">✦ ${esc(tx("Monstres chatoyants vaincus"))}</span><b>${fmt(+st.shimmers)}</b></li>` : ""}
        ${(() => { const n = affixWins(st.affixesSeen && st.affixesSeen.fugitive); return n > 0 ? line(tx("Fugitifs attrapés"), fmt(n)) : ""; })() /* (it. 3630) succès Rattrapeur */}
        ${+st.smashes > 0 ? line(tx("Monstres pulvérisés"), fmt(+st.smashes), ["SMASH_1000"]) : "" /* (it. 3650) coups démesurés */}
        ${+st.annihilations > 0 ? line(tx("Monstres anéantis"), fmt(+st.annihilations)) : "" /* (it. 3650) ≥ 100 fois leurs PV, sur sa ligne (polonais trop large à 1280 px avec un suffixe) */}
        ${/* (it. 1670) Poupouce : sa ligne (avant : un ✦ au survol, à côté des gobelins) */ ""}
        ${+st.poupouce > 0 ? `<li><span class="tint" style="--c:#ff9ad2">✦ ${esc(tx("{0} vaincus", { 0: POUPOUCE.name }))}</span><b>${fmt(+st.poupouce)}</b></li>` : ""}
        ${(() => { // (it. 1224) bénédictions du jour déjà vécues ; la liste au survol (✓ vue, · pas encore)
          const seen = (S.daily && S.daily.seen) || {}, ks = Object.keys(DAY_MODS), n = ks.filter((k) => seen[k]).length;
          // (it. 1226) le bonus de la collection dans la bulle (dans la valeur, il chevauchait le libellé en russe et polonais)
          const bonus = n ? describeEffects(blessingsSeenEffects(S)) + "\n" : "";
          return `<li title="${esc(bonus + ks.map((k) => `${seen[k] ? "✓" : "·"} ${DAY_MODS[k].icon} ${DAY_MODS[k].name}`).join("\n"))}"><span>${n && tabReady(S, "bestiary") // (it. 1228) un clic : Bestiaire > Bénédictions du jour, comme les événements
            ? `<button class="linkbtn textlink" data-tab="bestiary" data-sec="blessings">${esc(tx("Bénédictions du jour"))} →</button>`
            : `${esc(tx("Bénédictions du jour"))} <span class="note help">ⓘ</span>`}</span><b>${n} / ${ks.length}</b></li>`; })()}
        ${/* (it. 3732) trouvailles d'expédition (it. 3683) sur la même ligne (« N · ✦ T », détail au survol) */ ""}
        ${+st.petFinds > 0
          ? `<li title="${esc(tx("Trouvailles d’expédition") + colon() + fmt(+st.petFinds))}"><span>${esc(tx("Expéditions de familiers"))}</span><b>${fmt(st.expeditions || 0)} · <span class="tint" style="--c:#ffe27a">✦ ${fmt(+st.petFinds)}</span></b></li>`
          : line(tx("Expéditions de familiers"), fmt(st.expeditions || 0), ["EXPEDITIONS_10"])}
        ${line(tx("Héros libérés"), (S.classesUnlocked || ["warrior"]).length + " / " + Object.keys(CLASSES).length, ["HEROES_10", "HEROES_ALL"])}
      </ul></article>
      ${journeyHTML(S)}
      ${this.sec === "log" ? `<article class="panel logpanel"><h2><span class="hicon"><img src="${shopIconURL("contract", 3)}" alt="">${tx("Journal")}</span><label class="toggle logimp" title="${esc(tx("★ légendaire · ◆ épique · ✦ butin rare et événements · ✓ quêtes, œufs, expéditions · ⚑ grandes étapes · ⚠ chutes du héros"))}"><input type="checkbox" data-action="st-logimp"${S.settings.logImportant ? " checked" : ""}> ${tx("Lignes importantes seulement")}</label></h2><ul class="log" id="log">${logHTML(S.log, 60, !!S.settings.logImportant, S.logT)}</ul></article>` : "" /* (it. 1677) le Journal quitte l'Aventure (demande de Victor) */}
      <article class="panel wide"><h2><span class="hicon"><img src="${shopIconURL("luck", 3)}" alt="">${tx("Probabilités")}</span></h2><ul class="lines">
        ${line(tx("Plume du vent (+1 % de vitesse)"), segs(`${pct(FEATHER.normal)} ${tx("· élite {0} · boss {1}", { 0: pct(FEATHER.elite), 1: pct(FEATHER.boss) })}`))}
        ${line(tx("Étoile filante (+2 % de vitesse)"), segs(`${tx("toutes les {0}–{1} min", { 0: STAR.minS / 60, 1: STAR.maxS / 60 })}`))}
        ${line(tx("Coffre au trésor"), segs(`${pct(CHEST.normal)} ${tx("· élite {0} · boss {1}", { 0: pct(CHEST.elite), 1: pct(CHEST.boss) })}${today(CHEST.normal, chestMul)}`))}
        ${+st.chests > 0 ? line(tx("Coffre doré garanti"), txn(goldenChestIn(S), "≤ {n} coffre|≤ {n} coffres", { n: fmt(goldenChestIn(S)) })) : "" /* (it. 3676) garanti ; dans les Probabilités (it. 3676 : « Moments rares » défilait en pl et ru, état max, 1920 px) */}
        ${(() => { // les événements en une ligne (sinon la liste fait défiler l'onglet) : le détail au survol
          // ✓ : déjà vu (succès « Chasseur d'événements ») ; (vus / total)
          const ent = Object.entries(EVENTS), ev = ent.map(([, e]) => e), cs = ev.map((e) => e.chance), seen = st.eventsSeen || {};
          const nSeen = ent.filter(([id]) => seen[id]).length;
          // (it. 1435) Jour des prodiges : la chance du jour (avant, seule la chance de base était affichée)
          const evMul = (dm?.events || 1) * (1 + (this.game.stats().events || 0) / 100), evToday = evMul !== 1 ? " · " + tx("aujourd’hui {0}", { 0: `${pct(Math.min(...cs) * evMul)}–${pct(Math.max(...cs) * evMul)}` }) : "";
          return `<li title="${esc(ent.map(([id, e]) => `${seen[id] ? "✓" : "·"} ${e.name}${colon()}${pct(e.chance)}${tx(" par victoire")}`).join("\n"))}"><span>${(st.events || 0) > 0 && tabReady(S, "bestiary") // (it. 922) un clic : Bestiaire > Événements rares
            ? `<button class="linkbtn textlink" data-tab="bestiary" data-sec="events">${esc(tx("Événements rares"))} (${nSeen} / ${ev.length}) →</button>`
            : `${esc(tx("Événements rares"))} (${nSeen} / ${ev.length}) <span class="note help">ⓘ</span>`}</span><b>${segs(`${pct(Math.min(...cs))}–${pct(Math.max(...cs))}${tx(" par victoire")}${evToday}`)}</b></li>`; })()}
        ${line(tx("Gobelin doré"), segs(pct(GOBLIN.chance) + tx(" par monstre") + today(GOBLIN.chance, dm?.goblin || 1)) + (goblinCatchable(S) ? "" : ` <span class="help" title="${esc(tx("ils s’enfuient : héros trop lent ici"))}">⚠</span>` /* (it. 1479) en bulle : la ligne ne tenait pas en russe à 1280 px */))}
        ${+st.poupouce > 0 ? line(POUPOUCE.name, segs(pct(POUPOUCE.chance) + tx(" par monstre") + today(POUPOUCE.chance, dm?.poupouce || 1))) : "" /* (it. 1590) une fois rencontré : sa chance */}
        ${line(tx("Élite"), segs(pct(ELITE.chance) + tx(" par monstre") + today(ELITE.chance, eliteMul)))}
        ${/* (it. 3768) monstres chatoyants, une fois rencontrés : la chance du moment (×3 pendant leur quête, it. 3718) */ ""}
        ${+st.shimmers > 0 ? line(tx("Monstre chatoyant"), segs(pct(SHIMMER.chance) + tx(" par monstre") + (this.game.shimmerChance() > SHIMMER.chance ? ` · ✦ ×${SHIMMER.quest}` : ""))) : ""}
        ${line(tx("Champion (butin épique, dès la zone {0})", { 0: CHAMPION.minZone }), segs(pct(CHAMPION.chance) + tx(" par monstre") + today(CHAMPION.chance, dm?.champion || 1)))}
        ${line(tx("Œuf"), segs(`${tx("boss {0} · élite {1}", { 0: pct(EGG_CHANCE.boss), 1: pct(EGG_CHANCE.elite) })}`))}
      </ul></article>
      <article class="panel achievements"><h2><span class="hicon"><img src="${shopIconURL("trophy", 3)}" alt="">${tx("Succès")}</span> <small>${reached.size} / ${ACHIEVEMENTS.length}</small></h2><ul class="achlist">${ach}</ul></article>
    </div>`;
    // (it. 3695) tout de suite (les mesures lisent le panneau aussitôt après le rendu) et à l'image suivante (polices chargées entre-temps)
    if (this.sec === "ach") { this.fitAch(el); requestAnimationFrame(() => this.fitAch(el)); }
  }

  /**
   * (it. 3695) Succès en colonnes de hauteur fixe : la liste prend la place qui reste dans le panneau ; au-delà, des colonnes de plus
   * s'ajoutent à droite (défilement horizontal) au lieu de faire défiler l'onglet. Avant, chaque nouveau succès faisait déborder une
   * langue (it. 3613, 3653, 3668, 3689) et l'interligne était à bout (idée P2 de l'it. 3690).
   */
  fitAch(el) {
    const ul = el && el.querySelector(".achlist"), p = document.getElementById("panel");
    // (it. 3699) panneau redimensionné sans nouveau rendu (fenêtre, « Taille de l'interface ») : la hauteur est recalculée
    this.fitEl = el;
    if (!this.fitObs && p && typeof ResizeObserver === "function") {
      let last = 0; this.fitObs = new ResizeObserver(() => { const h = p.clientHeight; if (h !== last) { last = h; requestAnimationFrame(() => { if (this.sec === "ach" && this.fitEl) this.fitAch(this.fitEl); }); } }); // image suivante : changer la mise en page dans le rappel fait boucler l'observateur
      this.fitObs.observe(p);
    }
    if (!ul || !p || this.sec !== "ach" || !ul.offsetParent) return;
    ul.classList.add("cols", "hsx"); ul.style.height = "0px";
    const cs = getComputedStyle(p), free = p.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - el.offsetHeight;
    let h = Math.max(120, Math.floor(free) - 4); ul.style.height = h + "px";
    // le panneau contient aussi la barre des onglets : on retire ce qui dépasse encore (mêmes unités que le panneau, zoom compris)
    const over = p.scrollHeight - p.clientHeight;
    if (over > 0) { h = Math.max(120, h - over - 2); ul.style.height = h + "px"; }
  }

  onAction(a, b) {
    if (a === "st-sec") this.sec = b.dataset.to;
    // (it. 1723) Journal : seulement les lignes colorées (réglage gardé dans la sauvegarde)
    else if (a === "st-logimp") { this.game.S.settings.logImportant = b.checked; this.game.changed(); }
  }
  tick() { return false; }
}
