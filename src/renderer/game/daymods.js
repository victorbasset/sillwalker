// Bénédiction du jour : chaque jour (date locale), un modificateur différent
// s'applique à toute la partie. Le même pour tous les joueurs ce jour-là
// (choisi à partir de la date), ce qui donne une raison de revenir.
// `eff` : mêmes clés que les talents (talents.js > EFFECTS) ;
// `elite` / `goblin` : multiplicateurs des chances d'apparition ; `chest` : des coffres au trésor ; `events` : des événements rares.
export const DAY_MODS = {
  gold:    { icon: "💰", name: "Jour de fortune",   desc: "+50 % d’or.",                         eff: { gold: 50 } },
  wisdom:  { icon: "📜", name: "Jour du savoir",    desc: "+50 % d’expérience.",                  eff: { xp: 50 } },
  hunt:    { icon: "⚔", name: "Grande chasse",     desc: "Élites ×3, +25 % de chances de butin.", eff: { drop: 25 }, elite: 3 },
  wind:    { icon: "🍃", name: "Jour du vent",      desc: "+20 % de vitesse de déplacement.",     eff: { moveSpd: 20 } },
  fury:    { icon: "🔥", name: "Jour de furie",     desc: "+20 % d’attaque, +10 % de critique.",   eff: { atkPct: 20, crit: 10 } },
  bulwark: { icon: "🛡", name: "Jour du rempart",   desc: "+25 % de PV et de défense.",            eff: { hpPct: 25, defPct: 25 } },
  goblins: { icon: "👺", name: "Fête des gobelins", desc: "Gobelins voleurs ×4, +15 % d’or.",                  eff: { gold: 15 }, goblin: 4 },
  // (it. 887) une journée de trouvailles : coffres sur le chemin, en jeu comme pendant l'absence
  treasure: { icon: "💎", name: "Jour des trésors", desc: "Coffres au trésor ×3 sur le chemin.",   eff: {}, chest: 3 },
  // (it. 938) une journée de prodiges : événements rares deux fois plus fréquents (collection plus rapide)
  marvels: { icon: "🌠", name: "Jour des prodiges", desc: "Événements rares ×2.",                   eff: {}, events: 2 },
  // (it. 1222) journée défensive et réactive : esquiver puis rendre les coups
  shadows: { icon: "🌙", name: "Jour des ombres",   desc: "+15 % d’esquive, +20 % de riposte.",     eff: { dodge: 15, riposte: 20 } },
  // (it. 1268) 11e : les champions (élites dorées, butin épique) ×4 ; ajoutée à la FIN (calendrier stable, it. 1237)
  champions: { icon: "👑", name: "Jour des champions", desc: "Champions ×4.", eff: {}, champion: 4 },
  // (it. 1292) 12e : le jour où l'on franchit un boss coriace (dégâts contre les boss) ; ajoutée à la FIN (it. 1237)
  giants: { icon: "🗿", name: "Jour des géants", desc: "+50 % de dégâts contre les boss.", eff: { bossDmg: 50 } },
  // (it. 1314) 13e : le joueur présent est récompensé (premier coup de chaque combat, coups au clic) ; ajoutée à la FIN
  momentum: { icon: "💨", name: "Jour de l’élan", desc: "+100 % de dégâts du premier coup et des coups au clic.", eff: { firstStrike: 1, tapDmg: 100 } }, // firstStrike : en fraction (×100 à l’affichage), tapDmg : en %
  // (it. 1378) 14e, ajouté à la FIN : vol de vie et dégâts critiques (aucune bénédiction ne les touchait)
  blood: { icon: "🩸", name: "Jour du sang", desc: "+5 % de vol de vie, +25 % de dégâts critiques.", eff: { lifesteal: 5, critDmg: 25 } },
  // (it. 1412) 15e, ajouté à la FIN : les sorts (aucune bénédiction ne les touchait ; la Marée arcanique le fait 30 s)
  arcana: { icon: "🔮", name: "Jour des arcanes", desc: "Sorts rechargés 50 % plus vite.", eff: {}, spellCdr: 1.5 },
  // (it. 1586) 16e, ajouté à la FIN : le monstre rare Poupouce (data.js, POUPOUCE) dix fois plus fréquent ; (it. 3233, signalé par Victor)
  // icône 🐈 : Poupouce est un chat depuis la 0.1.5, la bénédiction gardait le champignon de son ancien dessin
  poupouce: { icon: "🐈", name: "Jour de Poupouce", desc: "Poupouce ×10.", eff: {}, poupouce: 10 },
  // (it. 1700) 17e, ajouté à la FIN : les familiers (aucune bénédiction ne les touchait) ; premier jour : le 22/11/2026
  pets: { icon: "🐾", name: "Jour des familiers", desc: "Bonus du familier actif ×2.", eff: {}, pets: 2 },
  // (it. 3195) 18e, ajouté à la FIN : l'ascension (aucune bénédiction ne la touchait) ; premier jour : le 17/12/2026 (sel « #3 »)
  stars: { icon: "✨", name: "Jour des étoiles", desc: "+50 % d’éclats d’étoile à l’ascension.", eff: {}, shards: 1.5 },
  // (it. 3247) 19e, ajouté à la FIN : les quêtes (l'événement Zèle sur toute une journée) ; premier jour : le 19/12/2026 (sel « #2 »)
  zeal: { icon: "🎯", name: "Jour du zèle", desc: "Les quêtes avancent deux fois plus vite.", eff: {}, quests: 2 },
  // (it. 3292) 20e, ajouté à la FIN : la forge (le jour où l'on renforce son équipement) ; premier jour : le 29/11/2026 (sel « #5 »)
  forge: { icon: "⚒", name: "Jour de la forge", desc: "Forge à moitié prix.", eff: {}, forge: 0.5 },
  // (it. 3346) 21e, ajouté à la FIN : les expéditions des familiers (aucune bénédiction ne les touchait) ; premier jour : le 02/12/2026
  // (sel « # » par défaut : aucun jour du 08/11 au 28/11 touché)
  travel: { icon: "🧭", name: "Jour des voyages", desc: "Expéditions deux fois plus courtes.", eff: {}, expedition: 0.5 },
  // (it. 3389) 22e, ajouté à la FIN : la boutique (potions, coffres, œufs et renouvellement de l'étal à moitié prix) ; premier jour :
  // le 10/12/2026 (sel « #3 » : « # » prenait le 02/12, premier Jour des voyages déjà annoncé)
  market: { icon: "🏷", name: "Jour du marché", desc: "Potions, coffres et œufs à moitié prix.", eff: {}, market: 0.5 },
  // (it. 3587) 23e, à la FIN : Déferlement (events.js SURGE) plus facile à tenir et mieux payé ; sel « #3 » (22) : rien de changé avant le 07/12/2026 (« # » aurait changé le 13/11)
  torrent: { icon: "🌊", name: "Jour du torrent", desc: "Déferlements : +100 % de délai, paliers deux fois mieux payés.", eff: { surge: 100 }, surgeGold: 2 },
};
export const DAY_MOD_KEYS = Object.keys(DAY_MODS);

/** Empreinte FNV-1a d'un texte. */
function fnv(str) {
  let h = 2166136261;
  for (const c of String(str)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}
/** (it. 1237) Bénédictions d'origine : leur calendrier ne doit plus bouger. Chaque bénédiction ajoutée après (la n-ième)
 *  prend la place du jour avec une chance de 1 sur n (tirage « réservoir » : répartition toujours uniforme). Avant,
 *  ajouter le Jour des ombres (it. 1222) changeait le modulo : 27 jours sur 30 changeaient de bénédiction, celle du
 *  jour même comprise pour qui mettait le jeu à jour en cours de journée. */
const DAY_MODS_BASE = 9;
/** Modificateur du jour "AAAA-MM-JJ" (déterministe). */
/** (it. 1314) Sel du tirage d'une bénédiction ajoutée (rang → sel ; « # » par défaut). Le tirage réservoir donne à un
 *  ajout un jour sur n, mais CE jour-là peut tomber aujourd'hui ou demain (déjà annoncé) : la 13e aurait remplacé la
 *  bénédiction du 14/11/2026 en pleine journée. On choisit alors un autre sel pour CE rang, qui épargne aujourd'hui et
 *  les jours suivants ; ne jamais changer le sel d'un rang déjà publié (son calendrier bougerait). */
export const DAY_MOD_SALT = { 12: "#2", 17: "#3", 18: "#2", 19: "#5", 21: "#3", 22: "#3" }; // (it. 3195) 18e : « # » aurait changé le 17/11/2026, déjà joué
export function dayModFor(day) {
  let k = DAY_MOD_KEYS[fnv(day) % DAY_MODS_BASE];
  for (let i = DAY_MODS_BASE; i < DAY_MOD_KEYS.length; i++) if (fnv(day + (DAY_MOD_SALT[i] || "#") + i) % (i + 1) === 0) k = DAY_MOD_KEYS[i];
  return k;
}

/** Modificateur actif de la partie (ou null). */
export const activeDayMod = (S) => DAY_MODS[S.daily?.mod] || null;

export function dayModEffects(S) {
  const m = activeDayMod(S);
  return m ? { ...m.eff } : {};
}

/** (it. 1226) Collection des bénédictions : chacune déjà vécue donne +1 % d'expérience pour toujours (10 au plus). */
export const BLESSING_SEEN_BONUS = { xp: 1 };
export function blessingsSeenEffects(S) {
  const seen = (S && S.daily && S.daily.seen) || {}, n = DAY_MOD_KEYS.filter((k) => seen[k]).length, out = {};
  if (n) for (const k in BLESSING_SEEN_BONUS) out[k] = BLESSING_SEEN_BONUS[k] * n;
  return out;
}
