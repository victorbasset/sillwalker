// (it. 2870) Rythme des quêtes : pour chaque sorte, nombre tirées, accomplies et durée moyenne entre le tirage et l'accomplissement,
// sur des parties neuves (joueur simulé minimal : équipe le meilleur objet, réclame les quêtes accomplies).
// Usage : node --experimental-default-type=module scripts/quest-pace.mjs [heures=12] [graines=1,2,3]
// Le joueur simulé n'achète aucun déblocage : pas de Carte du voyageur, donc pas de chasse depuis l'it. 2873.
// (it. 3659) il ne fait pas non plus d'ascension : les quêtes réservées aux joueurs ascensionnés (déferlement, pulvériser) n'étaient jamais
// tirées. BASE=<sauvegarde.json> part d'une partie avancée (ex. scripts/fixtures/sixh-save.json) ; ASCEND=1 y fait une ascension tout de
// suite, puis la partie remonte ses anciennes zones (le moment où ces quêtes vivent).
// Repère it. 2869 (12 h, graines 1-3) : « Vaincre N monstres » 11 min, chasses 69 min (monstre d'une seule zone), champions 159 min.
import { useVirtualClock } from "./virtual-clock.mjs"; // (it. 1009) en premier : Date.now() virtuel
const root = new URL("../src/renderer/game/", import.meta.url).href;
const { Game } = await import(root + "game.js");
const { freshState } = await import(root + "state.js");
const { setRandom, seeded } = await import(root + "util.js");
const { questDone } = await import(root + "quests.js");
const { migrate } = await import(root + "state.js");
const { readFileSync } = await import("node:fs");
const BASE = process.env.BASE, ASCEND = process.env.ASCEND === "1";
const H = +(process.argv[2] || 12), SEEDS = (process.argv[3] || "1,2,3").split(",").map(Number);
const st = {};
for (const seed of SEEDS) {
  setRandom(seeded(seed));
  let S0 = freshState();
  if (BASE) { S0 = migrate(JSON.parse(readFileSync(BASE, "utf8"))); S0.last = Date.now(); S0.quests.slots = []; }
  const g = useVirtualClock(new Game(S0));
  if (ASCEND) { if (!g.canAscend()) { console.log("ascension impossible (record trop bas)"); process.exit(1); } g.ascend(); }
  const born = {};
  for (let t = 0; t < H * 3600; t += 1) {
    g.advance(1);
    if (t % 10 === 0) g.autoEquip();
    for (const q of g.S.quests.slots) {
      if (!(q.uid in born)) born[q.uid] = { t, kind: q.kind, done: null };
      if (questDone(q) && born[q.uid].done == null) born[q.uid].done = t;
    }
    if (t % 5 === 0) for (const q of [...g.S.quests.slots]) if (questDone(q)) g.claimQuest(q.uid);
  }
  for (const b of Object.values(born)) {
    const s = (st[b.kind] ||= { n: 0, done: 0, dur: 0, open: 0, age: 0 });
    s.n++;
    if (b.done != null) { s.done++; s.dur += b.done - b.t; }
    // (it. 3659) non finies : depuis combien de temps elles attendaient à la fin (une quête tirée juste avant la fin n'est pas « bloquée »)
    else { s.open++; s.age += H * 3600 - b.t; }
  }
}
console.log(`${H} h, graines ${SEEDS.join(",")}${BASE ? ", départ " + BASE.split("/").pop() : ""}${ASCEND ? ", ascension au départ" : ""}`);
for (const [k, s] of Object.entries(st).sort((a, b) => b[1].n - a[1].n))
  console.log(k.padEnd(11), "tirées", String(s.n).padStart(3), " accomplies", String(s.done).padStart(3), " durée moyenne", s.done ? Math.round(s.dur / s.done / 60) + " min" : "-", s.open ? " · non finies depuis " + Math.round(s.age / s.open / 60) + " min en moyenne" : "");
