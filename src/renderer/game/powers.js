// Pouvoirs légendaires : chaque objet légendaire en reçoit un, tiré au sort.
// `eff` : mêmes clés que les talents (talents.js > EFFECTS).
export const POWERS = [
  { id: "p_dragon",  name: "Colère du Dragon",  eff: { atkPct: 15, burn: 10 } },
  { id: "p_hawk",    name: "Œil du faucon",     eff: { crit: 8, critDmg: 25 } },
  { id: "p_giant",   name: "Cœur de géant",     eff: { hpPct: 20, riposte: 5 } },
  { id: "p_purse",   name: "Bourse sans fond",  eff: { gold: 25 } },
  { id: "p_wind",    name: "Pas du vent",       eff: { spd: 20, dodge: 5 } },
  { id: "p_blood",   name: "Soif de sang",      eff: { lifesteal: 4, execute: 15 } },
  { id: "p_echo",    name: "Écho",              eff: { doubleShot: 12 } },
  { id: "p_sage",    name: "Sagesse ancienne",  eff: { xp: 25 } },
  { id: "p_king",    name: "Fléau des rois",    eff: { bossDmg: 35 } },
  { id: "p_phoenix", name: "Plume de phénix",   eff: { secondWind: 1, regen: 4 } },
  { id: "p_hermes",  name: "Bottes d’Hermès",    eff: { moveSpd: 20, dodge: 3 } },
  { id: "p_thorn",   name: "Ronce éternelle",    eff: { thorns: 30, hpPct: 10 } },
  { id: "p_venom",   name: "Croc de la vouivre", eff: { poison: 8, crit: 5 } },
  { id: "p_legion",  name: "Cor de la légion",   eff: { minion: 25 } },
  { id: "p_aegis",   name: "Égide solaire",      eff: { shield: 15, defPct: 15 } },
  { id: "p_rhythm",  name: "Danse des mille coups", eff: { combo: 2, spd: 10 } },
  { id: "p_blade",   name: "Lame de l’instant",  eff: { iai: 40, firstStrike: 0.5 } },
  { id: "p_midas",   name: "Toucher de Midas",   eff: { gold: 15, drop: 15 } },
  { id: "p_storm",   name: "Cœur de tempête",    eff: { doubleShot: 8, spd: 15 } },
  { id: "p_titan",   name: "Force du titan",     eff: { atkPct: 10, hpPct: 10, defPct: 10 } },
  { id: "p_shadow",  name: "Voile d’ombre",      eff: { dodge: 10, crit: 5 } },
  { id: "p_vampire", name: "Baiser du vampire",  eff: { lifesteal: 6, regen: 2 } },
  { id: "p_nomad",   name: "Errance éternelle",  eff: { moveSpd: 12, xp: 10, offline: 20 } },
  { id: "p_tap",     name: "Gantelet du frappeur", eff: { tapDmg: 150, atkPct: 5 } },
  { id: "p_frost",   name: "Cœur de givre",      eff: { defPct: 12, thorns: 15, regen: 2 } },
  { id: "p_star",    name: "Éclat d’étoile",     eff: { xp: 15, gold: 15, drop: 5 } },
  { id: "p_bulwark", name: "Rempart vivant",     eff: { hpPct: 25, shield: 10 } },
  { id: "p_reaper",  name: "Hache du bourreau",  eff: { execute: 30, bossDmg: 15 } },
  // Parade à la Malédiction (capacité de boss) : un choix d'équipement contre ces boss.
  { id: "p_pure",    name: "Talisman de pureté", eff: { purity: 100, hpPct: 10 } },
  { id: "p_lure",    name: "Appât des champions", eff: { elites: 60, gold: 10 } }, // plus d'élites : plus de risque, plus de butin
  // (it. 3502) Déferlement (events.js SURGE) : plus de temps pour prolonger la série, et un pas plus rapide pour la tenir
  { id: "p_torrent", name: "Sablier du torrent", eff: { surge: 50, moveSpd: 10 } },
  // (it. 3534) Prodigue (élite généreuse, data.js) trois fois plus fréquent parmi les élites
  { id: "p_lavish",  name: "Corne du Prodigue",  eff: { lavish: 200, gold: 10 } },
  // (it. 3584) Forge : les objets trouvés au combat arrivent parfois déjà forgés d'un cran (+1 au-dessus de ce qu'ils auraient eu)
  { id: "p_anvil",   name: "Marteau du maître",  eff: { preforge: 25, atkPct: 10 } },
  // (it. 3782) monstres chatoyants (un sur 400, collection du Bestiaire : +2 % d'or par espèce) deux fois plus fréquents
  { id: "p_prism",   name: "Prisme chatoyant",   eff: { shimmer: 100, gold: 10 } },
  // (it. 3832) série de critiques (it. 3814) : chaque critique d'affilée renforce les critiques suivants (+3 %, 10 au plus : +30 %)
  { id: "p_cascade", name: "Lame en cascade",    eff: { chainCrit: 3, crit: 5 } },
  // (it. 4020) événements rares (Pluie d'or, Frénésie…) une fois et demie plus fréquents : plus de surprises ; même statistique que le Grillon
  { id: "p_compass", name: "Boussole des merveilles", eff: { events: 50, gold: 10 } },
  // (it. 4282) coffres au trésor 30 % plus fréquents (même statistique que la Pie) : plus de coffres, donc le coffre doré garanti arrive plus vite
  { id: "p_keys", name: "Clé du trésorier", eff: { chests: 30, gold: 10 } },
];
export const POWER_INDEX = Object.fromEntries(POWERS.map((p) => [p.id, p]));

/** Effets des pouvoirs portés. */
export function powerEffects(equip) {
  const out = {};
  for (const k in equip) {
    const p = equip[k] && equip[k].power && POWER_INDEX[equip[k].power];
    if (p) for (const e in p.eff) out[e] = (out[e] || 0) + p.eff[e];
  }
  return out;
}
