// Lance l'autotest sur une COPIE de dev-data (sauvegarde et réglages) dans un dossier temporaire :
// les contrôles modifient l'état (déblocages, objets…) ; sans copie, ces changements s'accumulaient d'un passage
// à l'autre dans dev-data et finissaient par fausser des contrôles. Usage : node scripts/selftest.mjs [--linux]
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
// (it. 3427) syntaxe vérifiée d'abord : un fichier illisible (commentaire « // » qui avale la fin d'une ligne, it. 3426) laissait
// l'autotest bloqué jusqu'à son délai de 10 min, sans dire pourquoi
{ const r = spawnSync(process.execPath, [path.join(ROOT, "scripts", "check-syntax.mjs")], { cwd: ROOT, encoding: "utf8" });
  if (r.status !== 0) { console.error("[selftest] syntaxe cassée, autotest non lancé :\n" + ((r.stdout || "") + (r.stderr || "")).trim().slice(-1500)); process.exit(1); } }
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "sillwalker-selftest-"));
for (const f of ["save.json", "settings.json"]) {
  const src = path.join(ROOT, "dev-data", f);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(tmp, f));
}
// (it. 1144) la copie a tout lu jusqu'à la 0.1.3 : sinon la fenêtre de version s'ouvre seule au lancement et dérange les
// contrôles (elle a son propre contrôle, « notes de version »)
// (it. 2346) au-delà de la DERNIÈRE version (avant : la 0.1.3 ; à la 0.1.7, dev-data avait lu jusqu'à 129 < 132 et la fenêtre
// de la 0.1.7 s'ouvrait, trois contrôles du panneau échouaient)
const lastAfter = await import(new URL("../src/renderer/game/news.js", import.meta.url).href).then((m) => Math.max(...m.NEWS_RELEASES.map((r) => r.after))).catch(() => 40);
try { const f = path.join(tmp, "save.json"), s = JSON.parse(fs.readFileSync(f, "utf8")); if ((s.settings?.newsSeen || 0) <= lastAfter) { s.settings.newsSeen = lastAfter + 1; fs.writeFileSync(f, JSON.stringify(s)); } } catch { /* sans sauvegarde : partie neuve */ }
const electron = path.join(ROOT, "node_modules", ".bin", process.platform === "win32" ? "electron.cmd" : "electron");
const args = [".", "--selftest", "--ghost", `--user-data=${tmp}`];
const linux = process.argv.includes("--linux");
// Sortie recopiée au fil de l'eau (un blocage reste lisible), et gardée pour le bilan.
const cmd = linux ? "xvfb-run" : electron;
const cargs = linux ? ["-a", "-s", "-screen 0 1920x1080x24", electron, ...args, "--no-sandbox"] : args;
// Groupe de processus à part (hors Windows) : si ce lanceur est interrompu (Ctrl+C, itération arrêtée par son délai),
// tout l'arbre xvfb-run / Electron est arrêté avec lui au lieu de tourner orphelin (it. 863 : 3 h 20 vu sur le serveur).
const group = process.platform !== "win32";
const child = spawn(cmd, cargs, { cwd: ROOT, shell: !linux && process.platform === "win32", detached: group });
const stop = () => { try { if (group) process.kill(-child.pid, "SIGTERM"); else child.kill(); } catch {} };
for (const sig of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(sig, () => { stop(); fs.rmSync(tmp, { recursive: true, force: true }); process.exit(1); });
// Dernier recours, au cas où l'application ne quitterait pas d'elle-même (son propre garde-fou est à 10 min).
const hard = setTimeout(() => { console.error("[selftest] ÉCHEC : l'application ne quitte pas, arrêtée"); stop(); }, 15 * 60 * 1000);
let out = "";
for (const s of [child.stdout, child.stderr]) s.on("data", (d) => { out += d; process.stdout.write(d); });
child.on("close", () => {
  clearTimeout(hard);
  fs.rmSync(tmp, { recursive: true, force: true });
  // Code de sortie fiable (l'application quitte toujours normalement) : échec si une vérification échoue
  // ou si le bilan « N/N vérifications réussies » manque ou n'est pas complet.
  const m = out.match(/\[selftest\] (\d+)\/(\d+) vérifications réussies/);
  const ok = m && m[1] === m[2] && !/\[selftest\] ÉCHEC/.test(out);
  if (!ok) console.error("[selftest] BILAN : échec (code de sortie 1)");
  // (it. 906) sortie complète gardée (logs/, hors git) : un échec isolé, introuvable ensuite, se relit après coup
  // (logs/selftest-last.log, et logs/selftest-last-fail.log pour le dernier passage en échec).
  try {
    fs.mkdirSync(path.join(ROOT, "logs"), { recursive: true });
    fs.writeFileSync(path.join(ROOT, "logs", "selftest-last.log"), out);
    if (!ok) fs.writeFileSync(path.join(ROOT, "logs", "selftest-last-fail.log"), out);
  } catch {}
  process.exit(ok ? 0 : 1);
});
