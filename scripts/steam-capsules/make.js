// (it. 783) node_modules/.bin/electron scripts/steam-capsules/make.js <dossier> : visuels du magasin Steam (PNG).
const { app, BrowserWindow } = require("electron");
const fs = require("fs"), path = require("path");
const OUT = path.resolve(process.argv[process.argv.length - 1]);
const SIZES = [
  ["header-capsule", 920, 430, "header"], ["small-capsule", 462, 174, "small"], ["main-capsule", 1232, 706, "main"],
  ["vertical-capsule", 748, 896, "vertical"], ["library-capsule", 600, 900, "vertical"], ["library-header", 920, 430, "header"],
  ["library-hero", 3840, 1240, "hero"], ["library-logo", 1280, 720, "logo"],
  ["itch-cover", 630, 500, "main"], // (it. 805) couverture de la page itch.io
  ["youtube-thumbnail", 1280, 720, "main"],
  ["avatar", 512, 512, "avatar"], // (it. 814) photo de profil itch.io // (it. 813) miniature de la bande-annonce YouTube
  ["update-0.1.4", 1920, 1080, "update"], // (it. 1541) image de couverture du devlog de la 0.1.4 (16:9)
  // (it. 1768, demande de Victor) images promotionnelles d'itch.io : réseaux sociaux, favicon carré, couverture large 21:9,
  // logo transparent horizontal
  ["itch-social", 1200, 630, "main"], ["itch-favicon", 512, 512, "avatar"], ["itch-wide-cover", 2520, 1080, "main"],
  ["itch-logo", 1600, 480, "logo"],
  ["update-0.1.5", 1920, 1080, "update", { ver: "0.1.5", tags: "Original soundtrack|Poupouce the cat|XP bar|Quest chests|The Colossal|Pet Day|10 languages" }], // (it. 1761)
  ["update-0.1.6", 1920, 1080, "update", { ver: "0.1.6", tags: "Living monsters|Monster skills|Packs & instincts|Zone climates|Tougher bosses|10 languages" }], // (it. 2055)
  ["update-0.1.7", 1920, 1080, "update", { ver: "0.1.7", tags: "Lighter skill graph|Shortest path|Talents redone|Final battle theme|An ending surprise|10 languages" }], // (it. 2346)
  ["update-0.1.8", 1920, 1080, "update", { ver: "0.1.8", tags: "Fairer champions|Richer return|Safe full bag|One-click buys|Clear big numbers|Royal Favor event" }], // (it. 3193)
  ["update-0.1.9", 1920, 1080, "update", { ver: "0.1.9", tags: "Star Day|Relentless elite|Weasel & Hummingbird|Shooting-star quests|Clearer mini mode" }], // (it. 3237)
  ["update-0.1.10", 1920, 1080, "update", { ver: "0.1.10", tags: "Zeal Day|Champions’ Challenge|The Shrike pet|Friendlier mini mode|Clearer translations" }], // (it. 3260, 3273)
  ["update-0.1.11", 1920, 1080, "update", { ver: "0.1.11", tags: "New pets: Wasp, Woodpecker|Pet Party event|Forge Day|Events & blessings counted" }], // (it. 3299, 3302, 3312, 3319)
  ["update-0.1.12", 1920, 1080, "update", { ver: "0.1.12", tags: "New elite: Hexing|New pets: Mantis, Octopus|Sky Forge event|Travel Day" }], // (it. 3342, 3347, 3351, 3362)
  ["update-0.1.13", 1920, 1080, "update", { ver: "0.1.13", tags: "Jackpot!|Winning streaks|New unlock: Foreman|Fireproof bosses" }], // (it. 3380, 3396, 3405, 3407)
  ["update-0.1.14", 1920, 1080, "update", { ver: "0.1.14", tags: "Gold nuggets|Streak chests|Power gains shown|Round levels" }], // (it. 3429, 3433, 3438)
  ["update-0.1.15", 1920, 1080, "update", { ver: "0.1.15", tags: "Perfect items|Big nuggets|Round victories|Prospector's Sieve" }], // (it. 3477)
  ["update-0.1.16", 1920, 1080, "update", { ver: "0.1.16", tags: "Surges|A runaway elite|A new rare event|The Master's Hammer" }], // (it. 3526) brouillon ; (it. 3625) étiquettes de la journée
  ["update-0.1.17", 1920, 1080, "update", { ver: "0.1.17", tags: "Overwhelming blows|Golden chests|Shimmering monsters|A corsair's set" }], // (it. 3679) brouillon ; (it. 3707) chatoyants
  ["update-0.1.18", 1920, 1080, "update", { ver: "0.1.18", tags: "Record bonuses|Critical streaks|Cascading Blade|A new quest" }], // (it. 3853) brouillon, à revoir le 3 décembre
  ["update-0.1.19", 1920, 1080, "update", { ver: "0.1.19", tags: "Compass of Wonders|Double wonders|The Herald|Maxed-out pets" }], // (it. 4056) ; (it. 4133) « Maxed-out pets » : la version ne parle pas que d’événements
  ["update-0.1.20", 1920, 1080, "update", { ver: "0.1.20", tags: "Weekly challenge|Flawless victories|Golden chests|100 achievements" }], // (it. 4279, 4309, 4344)
].filter(([name]) => !process.env.ONLY || name === process.env.ONLY); // ONLY=<nom> : une seule image
app.whenReady().then(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const win = new BrowserWindow({ show: false, width: 800, height: 600, transparent: true, webPreferences: { offscreen: true } });
  for (const [name, w, h, kind, extra] of SIZES) {
    await win.loadURL("about:blank");
    await win.loadFile(path.join(__dirname, "capsule.html"), { query: { w: String(w), h: String(h), kind, ...(extra || {}) } }).catch((e) => console.log("chargement :", e.message));
    for (let i = 0; i < 100 && win.webContents.getTitle() !== "READY"; i++) await new Promise((r) => setTimeout(r, 100));
    const png = await win.webContents.executeJavaScript("document.getElementById('c').toDataURL('image/png')");
    fs.writeFileSync(path.join(OUT, name + ".png"), Buffer.from(png.split(",")[1], "base64"));
    console.log(name, w + "×" + h);
  }
  app.quit();
});
