// Collection d'objets : chaque type d'objet (Épée, Capuche, Talisman…) trouvé
// au moins une fois entre dans la collection, avec la meilleure rareté obtenue.
// Bonus permanents (conservés à l'ascension) :
//   - chaque type trouvé            : +0,5 % de chances de butin ;
//   - chaque type trouvé en épique  : +1 % d'or ;
//   - chaque type trouvé légendaire : +1 % d'attaque.
import { ITEM_BASES, SLOT_KEYS } from "./data.js";
import { POWERS } from "./powers.js";

/** Pouvoirs légendaires découverts : +1 % d'attaque et +1 % de PV chacun. */
export const POWER_CODEX_BONUS = { atkPct: 1, hpPct: 1 };
export const powersFound = (S) => POWERS.filter((p) => (S.powersSeen || {})[p.id]).length;

export const CODEX_BONUS = { found: { drop: 0.5 }, epic: { gold: 1 }, legendary: { atkPct: 1 } };
/** (it. 3472) chaque type d'objet trouvé PARFAIT (rules.js PERFECT) au moins une fois : +0,5 % de PV, conservé à l'ascension (S.codexPerfect). */
export const CODEX_PERFECT_BONUS = { hpPct: 0.5 };

/** Clé de collection d'un type d'objet. */
export const codexKey = (slot, baseName) => slot + ":" + baseName;

/** Toutes les entrées de la collection, dans l'ordre des emplacements. */
export const CODEX_ENTRIES = SLOT_KEYS.flatMap((slot) => ITEM_BASES[slot].map((b) => ({ key: codexKey(slot, b.n), slot, name: b.n, icon: b.icon })));

/** Retrouve le type d'un objet (objets d'avant la collection : par le nom). */
export function itemBaseKey(it) {
  if (it.base) return it.base;
  const list = ITEM_BASES[it.slot] || [];
  let best = null;
  for (const b of list) if (it.name && (it.name === b.n || it.name.startsWith(b.n + " ")) && (!best || b.n.length > best.n.length)) best = b;
  return best ? codexKey(it.slot, best.n) : null;
}

/** Enregistre un objet ; renvoie true si c'est une nouveauté (type ou rareté). */
export function codexRecord(S, it) {
  if (it.power) {
    const P = (S.powersSeen ||= {});
    if (!P[it.power]) { P[it.power] = true; if (itemBaseKey(it) && (S.codex || {})[itemBaseKey(it)] >= it.r) return "power"; }
  }
  const k = itemBaseKey(it);
  if (!k) return false;
  // (it. 3472) collection parfaite : un ✦ par type trouvé parfait
  let perf = false;
  if (it.perfect) { const P = (S.codexPerfect && typeof S.codexPerfect === "object" ? S.codexPerfect : (S.codexPerfect = {})); if (!P[k]) { P[k] = 1; perf = true; } }
  const C = (S.codex ||= {});
  if (C[k] != null && C[k] >= it.r) return perf ? "perfect" : false;
  const isNew = C[k] == null;
  C[k] = it.r;
  return isNew ? "new" : "better";
}

/** Chaque panoplie complétée (4 pièces portées) au moins une fois : bonus permanent, conservé à l'ascension. */
export const SET_CODEX_BONUS = { atkPct: 1, hpPct: 1 };

export function codexEffects(S) {
  const C = S.codex || {}, out = {};
  let found = 0, epic = 0, leg = 0;
  for (const k in C) { found++; if (C[k] >= 3) epic++; if (C[k] >= 4) leg++; }
  const add = (eff, n) => { if (n) for (const s in eff) out[s] = (out[s] || 0) + eff[s] * n; };
  add(CODEX_BONUS.found, found); add(CODEX_BONUS.epic, epic); add(CODEX_BONUS.legendary, leg);
  add(POWER_CODEX_BONUS, powersFound(S));
  add(SET_CODEX_BONUS, Object.keys(S.setsDone || {}).length);
  add(CODEX_PERFECT_BONUS, perfectFound(S));
  return out;
}

/** (it. 3472) types d'objets trouvés parfaits (seulement les types connus de la collection). */
export const perfectFound = (S) => { const P = S.codexPerfect || {}; return CODEX_ENTRIES.filter((e) => P[e.key]).length; };

export function codexCounts(S) {
  const C = S.codex || {};
  let found = 0, epic = 0, leg = 0;
  for (const e of CODEX_ENTRIES) { const r = C[e.key]; if (r == null) continue; found++; if (r >= 3) epic++; if (r >= 4) leg++; }
  return { found, epic, leg, total: CODEX_ENTRIES.length };
}
