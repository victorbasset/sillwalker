// (it. 4214, pour la 0.1.20) Défi de la semaine : un objectif tiré chaque lundi, le même pour tous les joueurs ce
// jour-là (tirage déterministe sur la date, comme daymods.js), suivi tout au long de la semaine, grosse récompense à la fin.
// Il apporte un objectif LONG (2-3 jours de jeu) entre les quêtes (minutes) et les succès (pour toujours).
// Toujours AJOUTER un défi à la FIN de WEEKLY : le tirage d'une semaine passée ne change pas (même principe que DAY_MODS).
// Ne garde dans la sauvegarde que S.weekly = { key, n, done } ; une valeur illisible ou d'une autre semaine repart à zéro.

/** (it. 4215) Objectifs ≈ 2,5 jours de jeu continu : simulate.js 24 h, guerrier neuf = 991 élites, 106 champions, 645 événements,
 *  168 gobelins, 48 chatoyants, 197 coffres. (it. 4222) mage, ranger, berserker : 1 400-1 600 élites, 196-329 champions, ≈ 710 événements,
 *  194-247 gobelins, 54-58 chatoyants, 207-224 coffres : objectifs recalés sur la moyenne des quatre (champions : le plus variable, 106 à 329).
 *  Sortes de défis : `kind` = la sorte de progression comptée par game.questProgress ; `goal` = objectif de la semaine. */
export const WEEKLY = [
  { id: "elites", kind: "elite", goal: 3000, name: "Vaincre {0} élites" },
  { id: "champions", kind: "champion", goal: 500, name: "Vaincre {0} champions" },
  // (it. 4253) les événements rares n'arrivent qu'en jeu (pas pendant l'absence, contrairement aux autres sortes) : objectif plus bas
  { id: "events", kind: "event", goal: 1200, name: "Vivre {0} événements rares" },
  { id: "goblins", kind: "goblin", goal: 500, name: "Rattraper {0} gobelins" },
  { id: "shimmers", kind: "shimmer", goal: 130, name: "Vaincre {0} monstres chatoyants" },
  { id: "chests", kind: "chest", goal: 500, name: "Ouvrir {0} coffres" },
  // (it. 4246) ajouts : chacun ne prend qu'une semaine sur n (réservoir, comme daymods.js) ; ≈ 2,5 jours (simulate 24 h : 820-920 pulvérisés, 50-100 pépites)
  // (it. 4254) comme les événements, pulvérisations et pépites ne comptent qu'en jeu (l'absence compte les victoires en bloc) : objectifs plus bas
  { id: "smashes", kind: "smash", goal: 1500, name: "Pulvériser {0} monstres" },
  { id: "nuggets", kind: "nugget", goal: 120, name: "Ramasser {0} pépites d’or" },
];
/** (it. 4246) Les 6 premiers défis forment la base du tirage ; un ajout ne prend qu'une semaine sur (rang + 1) : le défi d'une
 *  semaine déjà tirée ne change que si un ajout la prend (à vérifier pour la semaine en cours et la suivante, comme DAY_MOD_SALT). */
export const WEEKLY_BASE = 6;
export const WEEKLY_IDS = WEEKLY.map((w) => w.id);

function fnv(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h >>> 0;
}

/** Lundi de la semaine d'une date « AAAA-MM-JJ » (clé de la semaine, même format). */
export function weekKey(day) {
  const d = new Date(String(day) + "T12:00:00Z");
  if (!Number.isFinite(d.getTime())) return null;
  const back = (d.getUTCDay() + 6) % 7; // lundi = 0
  return new Date(d.getTime() - back * 86400000).toISOString().slice(0, 10);
}

/** Défi de la semaine qui contient ce jour (null si la date est illisible). (it. 4230) Mis en cache par jour : appelé à chaque
 *  progression de quête (questProgress), soit à chaque victoire ; sans cache, une simulation de 12 h prenait ≈ 15 % de plus. */
let forDay = null, forDef = null;
export function weeklyFor(day) {
  if (day === forDay) return forDef;
  const key = weekKey(day);
  let def = null;
  if (key) {
    def = WEEKLY[fnv(key + "#w") % WEEKLY_BASE];
    for (let i = WEEKLY_BASE; i < WEEKLY.length; i++) if (fnv(key + "#w" + i) % (i + 1) === 0) def = WEEKLY[i];
  }
  forDay = day; forDef = def;
  return forDef;
}

/** État lu avec tolérance : remis à zéro si absent, illisible ou d'une autre semaine. */
/** (it. 4379, relecture de code) Lecture seule pour l'affichage : weeklyState réécrit S.weekly au changement de semaine, et l'onglet Quêtes
 *  (préparé caché 4 s après le lancement) le faisait avant la première progression : l'annonce « Nouveau défi de la semaine » était sautée. */
export function weeklyView(S, day) {
  const key = weekKey(day), def = weeklyFor(day), w = S && S.weekly;
  if (!key || !def) return null;
  if (!w || typeof w !== "object" || w.key !== key) return { key, n: 0, done: false };
  const n = Math.min(Math.max(0, Math.floor(+w.n) || 0), def.goal);
  return { key, n, done: w.done === true || n >= def.goal };
}
export function weeklyState(S, day) {
  const key = weekKey(day);
  const w = S.weekly;
  if (!key) return null;
  if (!w || typeof w !== "object" || w.key !== key) S.weekly = { key, n: 0, done: false };
  else {
    if (!(Number.isFinite(+w.n) && +w.n >= 0)) w.n = 0;
    // (it. 4219) jamais au-delà de l'objectif de la semaine (sauvegarde abîmée ou d'une autre version)
    const def = weeklyFor(day);
    w.n = Math.min(Math.floor(+w.n), def ? def.goal : 0);
    w.done = w.done === true || (!!def && w.n >= def.goal);
  }
  return S.weekly;
}

/** Ajoute n à la progression si `kind` est la sorte de la semaine ; renvoie true au moment où le défi est accompli. */
export function weeklyProgress(S, day, kind, n = 1) {
  const def = weeklyFor(day);
  if (!def || def.kind !== kind || !(n > 0)) return false;
  const w = weeklyState(S, day);
  if (!w || w.done) return false;
  w.n = Math.min(def.goal, w.n + Math.floor(n));
  if (w.n >= def.goal) { w.done = true; return true; }
  return false;
}

/** (it. 4250) Secondes jusqu'au prochain lundi à minuit (heure locale) : le défi suivant. */
export function weeklyNextIn(ms) {
  const d = new Date(ms), back = (d.getDay() + 6) % 7, next = new Date(d.getFullYear(), d.getMonth(), d.getDate() - back + 7);
  return Math.max(0, Math.round((next.getTime() - ms) / 1000));
}

/** Jour local « AAAA-MM-JJ » d'un instant (même format que app.js localDay ; Date.now() suit l'horloge virtuelle des scripts). */
let dayMin = NaN, dayStr = "";
export function localDayOf(ms) {
  // (it. 4230) même minute : même jour (cache ; un changement de jour est vu dans la minute)
  const m = Math.floor(ms / 60000);
  if (m === dayMin) return dayStr;
  const d = new Date(ms);
  dayMin = m; dayStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return dayStr;
}
