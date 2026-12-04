// Onglet Familiers : collection, œufs à faire éclore, familier actif.
import { npcHTML } from "../npc.js";
import { subtabsHTML } from "../subtabs.js";
import { t as tx, txn, lc, colon } from "../../i18n/index.js";
import { PETS, PET_MAX_LVL, EGG_CHANCE, petXpNeed, EXPEDITIONS, expeditionMin, PET_MAX_BONUS, petsMaxedEffects } from "../../game/pets.js";
import { describeEffects } from "../../game/talents.js";
import { activeDayMod } from "../../game/daymods.js";
import { esc, uH, uMin, countdown, fmt } from "../../game/format.js";

const left = (ms) => countdown(ms / 1000); // (it. 2786-2787) format.js
const dur = (min) => (min >= 60 ? uH(min / 60) : uMin(min));
// (it. 3358) les boutons du Grand intendant (Balade, Voyage…) ont la durée de l'expédition en bulle (Jour des voyages compris)
import { petURL } from "../../render/sprites.js";
import { lockLink } from "../locks.js";
import { hasUnlock } from "../../game/unlocks.js";

export class PetsTab {
  constructor(game) { this.game = game; this.root = null; this.readyN = 0; this.eggsN = -1; this.sec = "found"; } // sous-onglet (demande 18)

  badge() { const n = this.game.S.pets.eggs + this.game.expeditionsReady().length; return n ? String(n) : ""; }

  expeditionHTML(p, active) {
    const e = (this.game.S.pets.exp || {})[p.id];
    if (e) {
      const ex = EXPEDITIONS[e.kind], done = e.end <= Date.now();
      // (it. 714, signalé par Victor) de retour : le bouton seul, sur toute la largeur de la carte (la phrase et le
      // bouton côte à côte sortaient de la carte) ; « De retour de … ! » en infobulle
      if (done) return `<div class="expe done"><button class="primary" data-action="p-claim" data-id="${p.id}" title="${esc(tx("De retour de {0} !", { 0: lc(ex.name) }))}">${tx("Récupérer le butin")}</button></div>`;
      // Une ligne (demande 18) : « ⏳ 2 h 10 », le nom et la phrase complète en infobulle (it. 2716 : « Große Expedition » / « Great Exped… »
      // étaient coupés sur chaque carte, à côté de « Emmener »)
      return `<div class="expe${done ? " done" : ""}" title="${esc(tx("En {0} · retour dans", { 0: lc(ex.name) }))}…"><span>${done ? `${tx("De retour de {0} !", { 0: esc(lc(ex.name)) })}` : `<i class="exn" aria-label="${esc(ex.name)}">⏳</i> <b data-exp="${p.id}">${left(e.end - Date.now())}</b>`}</span>
        ${done ? `<button class="primary" data-action="p-claim" data-id="${p.id}">${tx("Récupérer le butin")}</button>` : `<button class="quiet" data-action="p-set" data-id="${p.id}" title="${esc(tx("Rappelle ce familier de son expédition, sans butin, et l’emmène."))}">${tx("Emmener")}</button>`}</div>`;
      // (it. 2208, demande de Victor) « Emmener » dans le cadre de l'expédition en cours : rappel sans butin, sur la même ligne (aucune
      // hauteur en plus, aligné sur toutes les cartes)
    }
    if (active || !hasUnlock(this.game.S, "expeditions")) return "";
    // (it. 714, signalé par Victor) une seule ligne : la durée sur le bouton, le nom en infobulle (« Balade · 30 min »,
    // « Voyage · 2 h », « Grande expédition · 8 h » passaient sur deux lignes et faisaient défiler l'onglet)
    return `<div class="row expe-btns">${Object.entries(EXPEDITIONS).map(([k, ex]) => { const tip = tx("{0} : or, expérience, parfois un œuf ({1} %) ou un objet ({2} %)", { 0: ex.name, 1: Math.round(ex.egg * 100), 2: Math.round(ex.item * 100) }) + " · " + dur(expeditionMin(this.game.S, ex));
      return `<button class="quiet" data-action="p-exp" data-id="${p.id}" data-kind="${k}" title="${esc(tip)}" aria-label="${esc(ex.name + " · " + dur(expeditionMin(this.game.S, ex)))}">${dur(expeditionMin(this.game.S, ex))}</button>`; }).join("")}</div>`;
  }

  render(el) {
    this.root = el;
    this.readyN = this.game.expeditionsReady().length; this.eggsN = this.game.S.pets.eggs;
    const S = this.game.S, P = S.pets, owned = Object.keys(P.owned).length, idle = this.game.idlePets().length;
    const maxN = Object.values(P.owned).filter((o) => o && o.lvl >= PET_MAX_LVL).length;
    // (it. 4124) le plus proche du maximum (niveau, puis expérience) : un but en vue dans la bulle du compteur
    let near = null;
    for (const p of PETS) { const o = P.owned[p.id]; if (!o || !(o.lvl < PET_MAX_LVL)) continue; const k = o.lvl + Math.min(0.99, (+o.xp || 0) / Math.max(1, petXpNeed(o.lvl))); if (!near || k > near.k) near = { p, o, k }; }
    const maxTip = tx("Familiers au niveau maximum : {0} / {1}", { 0: maxN, 1: PETS.length }) + (near ? " · " + tx("Le plus proche : {0} (niv. {1})", { 0: near.p.name, 1: near.o.lvl }) : "")
      // (it. 4128) le bonus de la collection
      + " · " + tx("Chaque familier au niveau maximum donne {0} pour toujours. Bonus actuel : {1}.", { 0: describeEffects(PET_MAX_BONUS), 1: describeEffects(petsMaxedEffects(S)) || "—" });
    const cards = [...PETS].sort((a, b) => (P.owned[b.id] ? 1 : 0) - (P.owned[a.id] ? 1 : 0)).map((p) => { // trouvés d’abord
      const own = P.owned[p.id], active = P.active === p.id;
      if (!own) {
        // (it. 1366) nom gardé secret, mais son bonus au niveau 1 et sa rareté : un but pour les œufs
        return `<article class="panel petcard unknown" title="${esc(tx("Sort d’un œuf : boss ({0} %), élites ({1} %) ou quêtes.", { 0: Math.round(EGG_CHANCE.boss * 100), 1: Math.round(EGG_CHANCE.elite * 100) }))}"><div class="detail-head"><div class="petimg">?</div><div>
          <div class="nm">???</div><div class="sub">${tx("Pas encore trouvé")}${(p.weight ?? 1) < 1 ? " · " + tx("Rare") : ""}</div></div></div>
          <p class="delta-p" title="${esc(tx("au niveau {0} : {1}", { 0: PET_MAX_LVL, 1: describeEffects(p.eff, PET_MAX_LVL) }))}">${esc(tx("Bonus au niveau 1 : {0}", { 0: describeEffects(p.eff) }))}</p>
          <p class="note">${tx("Sort d’un œuf : boss ({0} %), élites ({1} %) ou quêtes.", { 0: Math.round(EGG_CHANCE.boss * 100), 1: Math.round(EGG_CHANCE.elite * 100) })}</p></article>`;
      }
      // (it. 4138) victoires ordinaires qui restent jusqu'au niveau maximum (1 point d'expérience chacune pour le familier actif)
      let toMax = -Math.floor(+own.xp || 0); for (let l = own.lvl; l < PET_MAX_LVL; l++) toMax += petXpNeed(l); toMax = Math.max(1, toMax);
      const maxed = own.lvl >= PET_MAX_LVL, need = petXpNeed(own.lvl), petDay = !!activeDayMod(this.game.S)?.pets;
      // Carte compacte (demande 18) : la description d'ambiance passe en infobulle.
      return `<article class="panel petcard${active ? " current" : ""}" title="${esc(p.desc)}"${active ? " data-hs-start" : ""}>
        <div class="detail-head"><img src="${petURL(p.id)}" alt=""><div>
          <div class="nm">${esc(p.name)} <small>${tx("niv. {0}", { 0: own.lvl })}${/* (it. 4135) « ★ max » doré, comme le compteur « ★ N / 30 » (même largeur que « (max) ») */ ""}${maxed ? ` <span class="tint" style="--c:#ffd34d">★${"\u00a0"}${tx("max")}</span>` : ""}</small></div></div></div>
        <ul class="lines"><li><span>${tx("Bonus")}</span><span class="delta-p" title="${esc(describeEffects(p.eff, own.lvl * (petDay && active ? 2 : 1)) + (maxed ? "" : " · " + tx("Niveau suivant") + colon() + describeEffects(p.eff, own.lvl + 1)))}">${esc(describeEffects(p.eff, own.lvl * (petDay && active ? 2 : 1)))}</span></li>
        ${petDay && active ? `<li class="note petday">${esc(tx("×2 aujourd’hui (Jour des familiers)"))}</li>` : "" /* (it. 1706) le bonus affiché est celui qui s'applique */}
        ${maxed ? "" : `<li><span>${tx("Niveau suivant")}</span><span>${esc(describeEffects(p.eff, own.lvl + 1))}</span></li>`}</ul>
        ${maxed ? "" : `<div class="kv"><span>${tx("Expérience")}</span><span>${Math.floor(own.xp)} / ${need}</span></div><div class="bar" title="${esc(tx("Expérience") + colon() + Math.floor(own.xp) + " / " + need + (active ? " · " + txn(toMax, "Niveau maximum dans ≈ {n} victoire|Niveau maximum dans ≈ {n} victoires", { n: fmt(toMax) }) : ""))}"><i style="width:${(100 * own.xp) / need}%"></i></div>`}
        <div class="row">${active ? `<button disabled>${tx("Compagnon actuel")}</button>` : (this.game.S.pets.exp || {})[p.id] ? "" : `<button data-action="p-set" data-id="${p.id}">${tx("Emmener")}</button>`}</div>
        ${this.expeditionHTML(p, active)}
      </article>`;
    }).join("");
    if (!hasUnlock(S, "menagerie")) {
      el.innerHTML = `<div class="petbar panel"><div>${txn(P.eggs, "{n} œuf en attente|{n} œufs en attente", { n: `<b>${P.eggs}</b>` })}</div>
        <span class="note">${tx("Les œufs tombent des boss et des élites. Débloque la Ménagerie pour les faire éclore : un familier suit ton héros et le renforce.")}</span>
        ${lockLink(S, "menagerie")}</div>`;
      return;
    }
    // Sous-onglets en tête de la barre (it. 845) : la barre défile de côté sans barre visible, ils n'y sont jamais
    // cachés ; leurs compteurs remplacent alors « N / M familiers trouvés » (place gagnée sur les écrans étroits).
    // (it. 2201, signalé par Victor) l'aide ⓘ n'est plus en fin de barre (l'ombre du défilement la cachait) ; (it. 2206, Victor : seule au
    // milieu, « très moche ») collée au texte « N / M familiers trouvés · œufs » qu'elle explique
    el.innerHTML = `<div class="petbar panel hscroll" data-hs="petbar">
        ${npcHTML("pets", "icon")}
        ${owned < PETS.length ? subtabsHTML([["found", tx("Trouvés"), owned], ["unknown", tx("À découvrir"), PETS.length - owned]], this.sec, "p-sec") : ""}
        <div>${owned < PETS.length ? "" : `<b>${owned} / ${PETS.length}</b> ${tx("familiers trouvés ·")} `}${txn(P.eggs, "{n} œuf en attente|{n} œufs en attente", { n: `<b>${P.eggs}</b>` })}</div>
        <span class="note help" title="${esc(tx("Le familier actif suit ton héros et gagne de l’expérience à chaque victoire. Les autres peuvent partir en expédition (même jeu fermé) et rapporter or, expérience, œufs et objets."))}">ⓘ</span>
        ${/* (it. 4109) collection : familiers au niveau maximum (fêtés depuis l'it. 4105) */ ""}${owned ? `<span class="petmax" title="${esc(maxTip)}">★ ${maxN} / ${PETS.length}</span>` : ""}
        ${P.eggs > 0 && (hasUnlock(S, "petBulk") || P.eggs <= 1) ? `<button data-action="${hasUnlock(S, "petBulk") ? "p-hatchall" : "p-hatch"}" class="primary"${P.eggs ? "" : " disabled"}>${P.eggs > 1 ? `${tx("Faire éclore les {0} œufs", { 0: P.eggs })}` : tx("Faire éclore l’œuf")}</button>` : P.eggs > 1 ? `<button data-action="p-hatch" class="primary">${tx("Faire éclore l’œuf")}</button>` : ""}
        ${lockLink(S, "expeditions") || lockLink(S, "petBulk")}
        ${idle && hasUnlock(S, "petBulk") ? `<span class="sendall">${txn(idle, "Envoyer le familier libre : {1}|Envoyer les {n} familiers libres : {1}", { 1: Object.entries(EXPEDITIONS).map(([k, ex]) => `<button data-action="p-expall" data-kind="${k}" class="quiet">${esc(ex.name)} · ${dur(expeditionMin(this.game.S, ex))}</button>`).join("") })}</span>` : ""}
        ${hasUnlock(S, "steward") ? `<span class="stewrow"><label class="toggle"><input type="checkbox" data-action="steward"${S.settings.autoPets !== false ? " checked" : ""}> ${tx("Grand intendant : œufs et expéditions tout seuls")}</label>
          ${Object.entries(EXPEDITIONS).map(([k, ex]) => `<button class="quiet" data-action="p-stewkind" data-kind="${k}" title="${esc(ex.name + " · " + dur(expeditionMin(S, ex)))}" aria-pressed="${(EXPEDITIONS[P.lastKind] ? P.lastKind : "long") === k}">${esc(ex.name)}</button>`).join("")}</span>` : ""}
        ${this.readyN > 1 && hasUnlock(S, "petBulk") ? `<button data-action="p-claimall" class="primary">${txn(this.readyN, "Récupérer {n} expédition|Récupérer {n} expéditions")}</button>` : ""}
      </div>
      <div class="petgrid hscroll sec-${owned < PETS.length ? this.sec : "found"}" data-hs="pets-${this.sec}">${cards}</div>`;
  }

  onAction(a, b) {
    if (a === "p-sec") { this.sec = b.dataset.to; return; }
    if (a === "p-hatch") this.game.hatchEgg();
    else if (a === "p-set") this.game.setPet(b.dataset.id, true); // (it. 2208) en expédition : rappelé sans butin
    else if (a === "p-exp") this.game.sendExpedition(b.dataset.id, b.dataset.kind);
    else if (a === "p-claim") this.game.claimExpedition(b.dataset.id);
    else if (a === "p-claimall") this.game.claimAllExpeditions();
    else if (a === "p-hatchall") this.game.hatchAll();
    else if (a === "p-expall") this.game.sendAllExpeditions(b.dataset.kind);
    else if (a === "p-stewkind") { if (EXPEDITIONS[b.dataset.kind]) { this.game.S.pets.lastKind = b.dataset.kind; this.game.changed(); } } // expédition du Grand intendant
  }

  tick() {
    if (!this.root) return false;
    if (this.game.expeditionsReady().length !== this.readyN) return true;
    if (this.game.S.pets.eggs !== this.eggsN) return true; // œufs gagnés ou éclos (Grand intendant) : bouton à jour
    const E = this.game.S.pets.exp || {};
    for (const n of this.root.querySelectorAll("[data-exp]")) { const e = E[n.dataset.exp]; if (e) n.textContent = left(e.end - Date.now()); }
    return false;
  }
}
