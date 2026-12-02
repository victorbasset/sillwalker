// Bestiaire : victoires par type de monstre. Chaque palier atteint pour un
// monstre donne un petit bonus permanent (cumulable sur tous les monstres).
import { MONSTERS } from "./data.js";

export const BESTIARY_TIERS = [10, 100, 1000, 10000];
export const BESTIARY_BONUS = { atkPct: 0.5, gold: 1 }; // par palier atteint

/** (it. 3739) Or permanent (%) par espèce chatoyante de la collection (un monstre sur 400 : bien plus rare qu'un palier, qui en donne 1). */
export const SHIMMER_BONUS = { gold: 2 };

export const bestiaryTier = (kills) => BESTIARY_TIERS.filter((t) => kills >= t).length;

/** (it. 3739) Espèces chatoyantes de la collection (connues du jeu : une espèce retirée ne compte plus). */
export function shimmerSpecies(S) {
  const c = S.stats && S.stats.shimmerSeen;
  if (!c || typeof c !== "object") return 0;
  let n = 0;
  for (const k in MONSTERS) if (+c[k] > 0) n++;
  return n;
}

export function bestiaryEffects(S) {
  const B = S.bestiary || {};
  let tiers = 0;
  for (const k in MONSTERS) tiers += bestiaryTier(B[k] || 0);
  const out = {};
  if (tiers) for (const k in BESTIARY_BONUS) out[k] = BESTIARY_BONUS[k] * tiers;
  // (it. 3739) collection des chatoyants : de l'or pour toujours
  const sh = shimmerSpecies(S);
  if (sh) out.gold = (out.gold || 0) + SHIMMER_BONUS.gold * sh;
  return out;
}

export const bestiaryTiersTotal = (S) => Object.keys(MONSTERS).reduce((a, k) => a + bestiaryTier((S.bestiary || {})[k] || 0), 0);
