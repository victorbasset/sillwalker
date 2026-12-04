// (it. 4214, pour la 0.1.20) Défi de la semaine : un objectif tiré chaque lundi, le même pour tous les joueurs ce
// jour-là (tirage déterministe sur la date, comme daymods.js), suivi tout au long de la semaine, grosse récompense à la fin.
// Il apporte un objectif LONG (2-3 jours de jeu) entre les quêtes (minutes) et les succès (pour toujours).
// Toujours AJOUTER un défi à la FIN de WEEKLY : le tirage d'une semaine passée ne change pas (même principe que DAY_MODS).
// Ne garde dans la sauvegarde que S.weekly = { key, n, done } ; une valeur illisible ou d'une autre semaine repart à zéro.

/** Sortes de défis : `kind` = la sorte de progression comptée par game.questProgress ; `goal` = objectif de la semaine. */
export const WEEKLY = [
  { id: "elites", kind: "elite", goal: 150, name: "Vaincre {0} élites" },
  { id: "champions", kind: "champion", goal: 25, name: "Vaincre {0} champions" },
  { id: "events", kind: "event", goal: 40, name: "Vivre {0} événements rares" },
  { id: "goblins", kind: "goblin", goal: 60, name: "Rattraper {0} gobelins" },
  { id: "shimmers", kind: "shimmer", goal: 20, name: "Vaincre {0} monstres chatoyants" },
  { id: "chests", kind: "chest", goal: 40, name: "Ouvrir {0} coffres" },
];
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

/** Défi de la semaine qui contient ce jour (null si la date est illisible). */
export function weeklyFor(day) {
  const key = weekKey(day);
  return key ? WEEKLY[fnv(key + "#w") % WEEKLY.length] : null;
}

/** État lu avec tolérance : remis à zéro si absent, illisible ou d'une autre semaine. */
export function weeklyState(S, day) {
  const key = weekKey(day);
  const w = S.weekly;
  if (!key) return null;
  if (!w || typeof w !== "object" || w.key !== key) S.weekly = { key, n: 0, done: false };
  else {
    if (!(Number.isFinite(+w.n) && +w.n >= 0)) w.n = 0;
    w.n = Math.floor(+w.n);
    w.done = w.done === true;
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
