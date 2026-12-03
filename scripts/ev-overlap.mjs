// (it. 4023) Combien de fois deux événements rares (ou plus) se chevauchent, par heure de jeu : partie neuve et partie de 6 h.
// Usage : node --experimental-default-type=module scripts/ev-overlap.mjs [heures=2]
import { useVirtualClock } from "./virtual-clock.mjs";
import fs from "node:fs";
const root = new URL("../src/renderer/game/", import.meta.url).href;
const { Game } = await import(root + "game.js");
const { freshState, migrate } = await import(root + "state.js");
const { setRandom, seeded } = await import(root + "util.js");
const H = +(process.argv[2] || 2);
for (const base of ["neuve", "6h"]) for (const seed of [1, 2, 3]) {
  setRandom(seeded(seed));
  const S = base === "neuve" ? freshState() : migrate(JSON.parse(fs.readFileSync(new URL("./fixtures/sixh-save.json", import.meta.url), "utf8")));
  const g = useVirtualClock(new Game(S));
  let ev = 0, two = 0, three = 0;
  g.on("event", () => {
    ev++;
    const n = Object.values(g.R.events).filter((v) => v > 0).length;
    if (n >= 2) two++; if (n >= 3) three++;
  });
  for (let t = 0; t < H * 3600; t++) { g.advance(1); if (t % 10 === 0) g.autoEquip(); }
  console.log(base, "graine", seed, "par heure : événements", (ev / H).toFixed(1), "· à deux", (two / H).toFixed(1), "· à trois", (three / H).toFixed(1));
}
