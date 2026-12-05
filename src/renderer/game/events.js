import { eggsAllowed, tabReady } from "./tabs.js";
import { classSpells, spellRank } from "./spells.js";
import { ELITE, CHAMPION } from "./data.js";
import { PET_MAX_LVL } from "./pets.js";
// Événements rares et vitesse.
//
// La vitesse de déplacement accélère tout le trajet entre deux combats
// (apparition + approche) : c'est le bonus le plus précieux du jeu, donc le
// plus rare. Sources : plumes du vent (permanent), étoile filante attrapée
// (permanent), rafale de vent (temporaire), pouvoir légendaire « Bottes d'Hermès ».

export const SPEED_CAP = 300;           // vitesse permanente maximale (+300 %)
export const FEATHER = { normal: 0.0015, elite: 0.02, boss: 0.05, gain: 1 };
/** Coffre au trésor : très rare après une victoire ; or, objet rare ou mieux, potion. */
export const CHEST = { normal: 0.002, elite: 0.015, boss: 0.03, gold: 80, epic: 0.3, legendary: 0.04 };
/** (it. 3664) Coffre doré : un coffre sur 15, cinq fois l'or, trois potions, objet épique ou mieux (légendaire trois fois plus souvent). */
/** (it. 3686) Monstre chatoyant : un monstre ordinaire sur 400 brille d'or ; vaincu, dix fois l'or, et son espèce entre dans la collection. */
// (it. 3718) quest : chance multipliée tant qu'une quête « Vaincre un monstre chatoyant » attend (128 min en moyenne sans, quest-pace 12 h)
// (it. 3734) storm : chance pendant l'Aurore chatoyante
export const SHIMMER = { chance: 1 / 400, gold: 10, quest: 3, storm: 0.1 };
export const GOLDEN_CHEST = { chance: 1 / 15, gold: 5, potions: 3, legendary: 3, pity: 25 };
/** (it. 3676) Coffres restant au plus avant un coffre doré garanti (le 25e sans coffre doré l'est toujours). */
export const goldenChestIn = (S) => Math.max(1, GOLDEN_CHEST.pity - (+(S.stats && S.stats.chestsSinceGolden) || 0));
/** Pluie d'éclats : chance par victoire de gagner un éclat d'étoile pendant l'événement. */
export const SHARDFALL_CHANCE = 0.25;
/** Nichée : chance par victoire de trouver un œuf de familier pendant l'événement. */
export const NEST_CHANCE = 0.12;
export const HOARD_CHANCE = 0.1; // (it. 1439) Trésor enfoui : chance de coffre par victoire
export const STAR = { minS: 40 * 60, maxS: 90 * 60, life: 12, speedGain: 2 };
/** (it. 3437, demande de Victor : le circuit de la récompense) Pépite d'or : brille au sol toutes les 3 à 6 min, `life` s pour cliquer ;
 *  rapporte `gold` fois l'or d'un monstre du record (l'étoile filante : 150). */
export const NUGGET = { minS: 180, maxS: 360, life: 8, gold: 30, bigOneIn: 10, bigMul: 5 };

/** Événements temporaires : chance par victoire, durée, effet. */
export const EVENTS = {
  wind:     { name: "Rafale de vent", chance: 0.004, duration: 45, text: "Vitesse de déplacement ×2 !", color: "#9fd8ff" },
  goldrain: { name: "Pluie d’or",     chance: 0.003, duration: 30, text: "Or ×3 !",                     color: "#ffd34d" },
  frenzy:   { name: "Frénésie",       chance: 0.003, duration: 30, text: "Vitesse d’attaque ×2 !",      color: "#ff7a6b" },
  bounty:   { name: "Corne d’abondance", chance: 0.002, duration: 30, text: "Chaque victoire laisse un objet !", color: "#c08cff" },
  wisdom:   { name: "Souffle de sagesse", chance: 0.003, duration: 30, text: "Expérience ×3 !",           color: "#7fe0d0" },
  hawkeye:  { name: "Œil du faucon",  chance: 0.002, duration: 30, text: "Tous les coups sont critiques !", color: "#ff9f43" },
  // Étude des concurrents (variété) : un événement qui touche l'Ascension ; seulement après la première.
  shardfall: { name: "Pluie d’éclats", chance: 0.0015, duration: 30, text: "Chaque victoire peut laisser un éclat d’étoile !", color: "#c99bff",
    req: (S) => (S.prestige && S.prestige.count) > 0 },
  // Variété : les quêtes avancent deux fois plus vite ; seulement une fois l'onglet Quêtes ouvert.
  zeal: { name: "Zèle", chance: 0.002, duration: 30, text: "Les quêtes avancent deux fois plus vite !", color: "#7fd4ff",
    req: (S) => tabReady(S, "quests") },
  // Étude des concurrents (variété) : des œufs de familiers ; seulement quand l'onglet Familiers est ouvert.
  nest: { name: "Nichée", chance: 0.0015, duration: 30, text: "Chaque victoire peut laisser un œuf !", color: "#f0c987",
    req: (S) => eggsAllowed(S) },
  // Variété : un événement défensif (tous les autres aident à frapper ou à gagner) ; utile contre un boss coriace.
  ward: { name: "Voile protecteur", chance: 0.002, duration: 30, text: "Dégâts subis divisés par deux !", color: "#bfefff" },
  // Sorts (it. 517) : recharges deux fois plus rapides ; seulement si le héros a appris un sort.
  arcane: { name: "Marée arcanique", chance: 0.002, duration: 30, text: "Les sorts se rechargent deux fois plus vite !", color: "#b48cff",
    req: (S) => classSpells(S.cls).some((x) => spellRank(S, x.id) > 0) },
  // Variété (it. 880) : chaque monstre qui arrive est une élite (plus coriace, butin garanti) ; seulement là où
  // les élites existent déjà (pas dans les toutes premières zones de la première course).
  bloodmoon: { name: "Lune de sang", chance: 0.0015, duration: 30, text: "Chaque monstre est une élite !", color: "#ff5a6e",
    req: (S) => S.zone >= ELITE.minZone || (S.prestige && S.prestige.count) > 0 },
  // Variété (it. 898) : les étoiles filantes (+2 % de vitesse pour toujours chacune) se suivent pendant 30 s au lieu
  // d'une toutes les 40-90 min : récompense le joueur présent (ou le Filet à étoiles).
  // Variété (it. 954) : un monstre sur trois environ, dans la suite de la file, devient un gobelin doré (or volé à
  // rattraper avant qu'il s'enfuie)
  goblinrush: { name: "Ruée des gobelins", chance: 0.0015, duration: 30, text: "Des gobelins dorés partout : attrape-les !", color: "#ffcf3f" },
  // Variété (it. 1242, 15e événement) : chaque monstre qui arrive n'a que la moitié de sa vie (boss compris) : des
  // victoires en rafale, et un coup de pouce pour franchir un boss coriace.
  palemoon: { name: "Lune pâle", chance: 0.0015, duration: 30, text: "Les monstres arrivent à moitié de leur vie !", color: "#d8dcf0" },
  starfall: { name: "Nuée d’étoiles", chance: 0.001, duration: 30, text: "Les étoiles filantes se suivent : attrape-les !", color: "#ffe28a" },
  // (it. 1304) 16e : chaque coup du héros frappe deux fois (la frappe double de certains talents, garantie) ; ajouté à
  // la FIN (le tirage parcourt la liste dans l'ordre)
  echo: { name: "Écho des lames", chance: 0.002, duration: 30, text: "Chaque coup frappe deux fois !", color: "#e0a8ff" },
  // (it. 1375) 17e : le héros se soigne vite (aucun événement ne soignait ; un appui contre un boss coriace), à la FIN
  spring: { name: "Source de vie", chance: 0.002, duration: 30, text: "Le héros regagne 4 % de ses PV max par seconde !", color: "#7fe8a0" },
  // (it. 1439) Variété : coffres au trésor à la pelle (thème de la Pie et du succès « Pilleur de coffres »)
  hoard: { name: "Trésor enfoui", chance: 0.0015, duration: 30, text: "Chaque victoire peut laisser un coffre au trésor !", color: "#e8b04a" },
  // (it. 3180) 19e, variété : la qualité du butin plutôt que sa quantité (Corne d'abondance) ; à la FIN (tirage dans l'ordre)
  regal: { name: "Faveur royale", chance: 0.0015, duration: 30, text: "Chaque objet trouvé est au moins rare !", color: "#6fb8ff" },
  // (it. 3270) 20e : les élites de la file deviennent des champions (plus coriaces, objet épique) ; à partir de la zone des champions
  tourney: { name: "Défi des champions", chance: 0.0015, duration: 30, text: "Chaque élite devient un champion !", color: "#c08cff",
    req: (S) => S.zone >= CHAMPION.minZone },
  // (it. 3318) 21e : le familier qui accompagne le héros gagne son expérience bien plus vite (PET_FEST) ; seulement avec un familier
  // qui peut encore monter ; à la FIN (tirage dans l'ordre)
  petfest: { name: "Fête des familiers", chance: 0.0015, duration: 30, text: "Ton familier gagne 10 fois plus d’expérience !", color: "#ffb0d8",
    req: (S) => { const a = S.pets && S.pets.active, o = a && S.pets.owned && S.pets.owned[a]; return !!(o && o.lvl < PET_MAX_LVL); } },
  // (it. 3361) 22e : chaque objet trouvé arrive déjà forgé (SKYFORGE_PLUS) ; à la FIN (tirage dans l'ordre)
  skyforge: { name: "Forge céleste", chance: 0.0015, duration: 30, text: "Chaque objet trouvé arrive déjà forgé (+2) !", color: "#ffb347" },
  // (it. 3576) 23e : chaque victoire compte GREAT_HUNT fois au Bestiaire (ses paliers, fêtés depuis l'it. 3506, arrivent plus vite) ; à la FIN
  greathunt: { name: "Battue", chance: 0.0015, duration: 30, text: "Chaque victoire compte trois fois au Bestiaire !", color: "#d9a066" },
  // (it. 3734) 24e : un monstre sur SHIMMER.storm est chatoyant (dix fois l'or, collection du Bestiaire) ; à la FIN
  shimmerstorm: { name: "Aurore chatoyante", chance: 0.0015, duration: 30, text: "Un monstre sur dix est chatoyant !", color: "#ffe27a" },
  // (it. 4079) 25e : un monstre ordinaire sur 1 / HERALD_PARADE (8 depuis l'it. 4081 : 5 donnait +2,3 zones au Gardien des étoiles, 7 graines) devient un Héraut (élite, it. 4033) : les événements s'enchaînent (Double et Triple prodiges) ;
  // là où les élites existent ; à la FIN (tirage dans l'ordre)
  heralds: { name: "Cortège des hérauts", chance: 0.0015, duration: 30, text: "Le prochain monstre est un Héraut, puis un sur huit !", color: "#f7a8ff",
    req: (S) => S.zone >= ELITE.minZone || (S.prestige && S.prestige.count) > 0 },
};
export const HERALD_PARADE = 0.125;
/** (it. 3409) Record de coup : célébré s'il bat l'ancien d'au moins `factor`, une fois toutes les `gap` secondes au plus. */
export const HIT_RECORD = { factor: 1.25, gap: 60 };
/** (it. 3406) Série de victoires : +goldPer % d'or par tranche de 10 victoires d'affilée (cap % au plus) ; paliers célébrés. */
/** (it. 3464) Victoires rondes (total de la partie, gardé à l'ascension) : bannière, pièces et un coffre au trésor (en jeu seulement). */
export const KILL_STEPS = [100, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000, 250000, 500000, 1e6, 2.5e6, 5e6, 1e7];
export const STREAK = { goldPer: 1, cap: 30, steps: [10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000], chestFrom: 50 }; // chestFrom : it. 3419
/** Bonus d'or (%) d'une série de n victoires d'affilée. */
export const streakGold = (n) => Math.min(STREAK.cap, Math.floor((n || 0) / 10) * STREAK.goldPer);
/** (it. 3404) Jackpot : une victoire sur `oneIn` (hors boss) rapporte `mul` fois son or (≈ +8 % d'or en moyenne). */
export const JACKPOT = { oneIn: 250, mul: 20 };
// (it. 4302) victoire parfaite sur un boss (aucun PV perdu) : or du boss ×(1 + gold) ; bannière aux paliers
// (it. 4357) coffre toutes les chestEvery victoires parfaites d'affilée ; (it. 4377) 5 → 10 : à 5, hero-table 20 héros moyenne 66,4 → 67,8, écart 7,3 → 9,7
// (gardien des étoiles +6,2) ; les héros forts enchaînent les victoires parfaites en remontant
export const PERFECT_BOSS = { gold: 0.5, steps: [1, 10, 100, 1000, 10000], chestEvery: 10 };
// (it. 4023) Double prodige : un événement rare qui commence pendant un autre prolonge chacun des événements en cours (1 à 2 fois par heure en début de
// partie, bien plus rare ensuite : scripts/ev-overlap.mjs)
export const EVENT_COMBO = { extra: 10 };
// (it. 4024) Événement garanti : les événements se tirent à chaque victoire, donc se raréfient quand les combats s'allongent (12-16 par heure en
// partie neuve, 5,5-8,5 en partie de 6 h : scripts/ev-overlap.mjs) ; sans événement depuis `gap` s de jeu, la victoire suivante en lance un
export const EVENT_PITY = { gap: 480 };
/** (it. 3490) Déferlement : zones franchies d'affilée, chacune moins de `gap` s après la précédente ; paliers fêtés, avec `goldMul` fois l'or
 *  du boss par tranche de 5 zones (après une ascension, le héros traverse ses anciennes zones : la montée en puissance se voit). */
/** (it. 3502) Délai d'un déferlement avec un bonus `surge` (%, Sablier du torrent). */
export const surgeGap = (bonus) => SURGE.gap * (1 + Math.max(0, +bonus || 0) / 100);
export const SURGE = { gap: 40, steps: [5, 10, 25, 50, 100, 200], goldMul: 3, show: 3 };
/** (it. 3495) Texte de la pastille de zone pendant un déferlement (au moins `show` zones, la suivante encore à temps) : « ⚡ 7/10 »
 *  (série / prochain palier), « ⚡ 230 » au-delà du dernier ; "" sinon. */
export function surgeHud(R, gap = SURGE.gap, icon = "⚡") { // (it. 3639) icône : « 🌊 » le Jour du torrent
  const n = (R && +R.surge) || 0;
  if (n < SURGE.show || R.surgeT == null || R.time - R.surgeT > gap) return "";
  const next = SURGE.steps.find((s) => s > n);
  return next ? `${icon} ${n}/${next}` : `${icon} ${n}`;
}
/** (it. 3361) Forge céleste : niveau de forge minimal des objets trouvés au combat. */
export const SKYFORGE_PLUS = 2;
/** (it. 3576) Battue : victoires comptées au Bestiaire pour une. */
export const GREAT_HUNT = 3;
/** (it. 3318) Fête des familiers : multiplicateur de l'expérience du familier. */
export const PET_FEST = 10;
/** Nuée d'étoiles : délai avant l'étoile suivante, une fois la précédente attrapée ou partie (s). */
export const STARFALL_GAP = 1.5;
/** (it. 954) Ruée des gobelins : part des monstres simples à venir changés en gobelins dorés. */
export const GOBLIN_RUSH = 0.35;
/** (it. 1242) Lune pâle : part de sa vie avec laquelle chaque monstre arrive. */
export const PALE_MOON = 0.5;
/** (it. 1375) Source de vie : part des PV max regagnée par seconde. */
export const SPRING = 0.04;
/** (it. 3180) Faveur royale : rareté minimale des objets trouvés au combat (2 = rare). */
export const REGAL_MIN = 2;

/** (it. 932) Collection des événements rares : chaque événement déjà vécu donne un bonus permanent (Bestiaire). */
export const EVENT_SEEN_BONUS = { gold: 1 };
export function eventsSeenEffects(S) {
  const seen = (S && S.stats && S.stats.eventsSeen) || {}, n = Object.keys(EVENTS).filter((id) => seen[id]).length, out = {};
  if (n) for (const k in EVENT_SEEN_BONUS) out[k] = EVENT_SEEN_BONUS[k] * n;
  return out;
}
