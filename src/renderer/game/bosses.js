// Capacités spéciales des boss. Chaque boss de zone en reçoit une (deux à
// partir de la 2e boucle des zones), choisie selon la zone : on sait donc à
// l'avance ce qui attend le héros (affiché dans le panneau Zone).
import { t as tx, getLang, ruAgree, plAgree } from "../i18n/index.js";
// (it. 673-674) russe et polonais : genre des noms de boss traduits (clé : nom français ; absent = masculin), pour
// accorder l'épithète (« Королева Слизи Пробуждённая », « Królowa Szlamu Przebudzona »)
const BOSS_GENDER = {
  // (it. 959) français : épithète (« Carapace-des-Abysses l’Éveillée ») et « vaincue ! »
  fr: {
    "Morille la Ronde": "f", "Bave-Reine": "f", "Mâchoire Verte": "f", "La Veuve des Égouts": "f", "Mère des Harpies": "f",
    "Pince-Abysse": "f", "Aile-de-Tempête": "f", "Carapace-des-Abysses": "f", "Ignivore, mère des wyvernes": "f", "Reine de Verre": "f",
  },
  ru: {
    "Bave-Reine": "f", "Mâchoire Verte": "f", "La Veuve des Égouts": "f", "Mère des Harpies": "f", "Ignivore, mère des wyvernes": "f",
    "Chapeau-Pourpre": "f", "Reine de Verre": "f",
    "Dard-de-Sable": "n", "Cœur-de-Lave": "n", "L’Œil des Profondeurs": "n",
    "Pince-Abysse": "p",
  },
  pl: {
    "Bave-Reine": "f", "Mâchoire Verte": "f", "La Veuve des Égouts": "f", "Mère des Harpies": "f", "Ignivore, mère des wyvernes": "f",
    "Reine de Verre": "f",
    "Dard-de-Sable": "n", "Cœur-de-Lave": "n", "L’Œil qui ne dort pas": "n", "L’Œil des Profondeurs": "n",
    "Pince-Abysse": "p",
  },
  // (it. 675) allemand, espagnol, portugais : l'article de l'épithète suit le genre (« Schleimkönigin die Erwachte »)
  de: {
    "Bave-Reine": "f", "La Veuve des Égouts": "f", "Mère des Harpies": "f", "Ignivore, mère des wyvernes": "f",
    "Reine de Verre": "f", "Pince-Abysse": "f",
    "Cœur-de-Lave": "n", "L’Œil qui ne dort pas": "n", "L’Œil des Profondeurs": "n",
  },
  es: {
    "Morille la Ronde": "f", "Bave-Reine": "f", "Gluant des tourbières": "f", "Mâchoire Verte": "f", "La Veuve des Égouts": "f",
    "Mère des Harpies": "f", "Pince-Abysse": "f", "Aile-de-Tempête": "f", "Ignivore, mère des wyvernes": "f",
    "Serpent des Coraux": "f", "Reine de Verre": "f", "Roc-Barbu": "f",
  },
  pt: {
    "Morille la Ronde": "f", "Bave-Reine": "f", "Gluant des tourbières": "f", "Mâchoire Verte": "f", "La Veuve des Égouts": "f",
    "Mère des Harpies": "f", "Pince-Abysse": "f", "Aile-de-Tempête": "f", "Carapace-des-Abysses": "f",
    "Ignivore, mère des wyvernes": "f", "Croc-de-Lune": "f", "Serpent des Coraux": "f", "Reine de Verre": "f", "Roc-Barbu": "f",
  },
};
const AGREE = { ru: ruAgree, pl: plAgree };
// formes complètes (article compris) quand l'accord n'est pas une simple terminaison
const FORMS = {
  fr: { " l’Éveillé": { f: " l’Éveillée" }, " l’Ancestral": { f: " l’Ancestrale" } },
  de: { " l’Éveillé": { f: " die Erwachte", n: " das Erwachte" }, " l’Ancestral": { f: " die Uralte", n: " das Uralte" } },
  es: { " l’Éveillé": { f: " la Despertada" }, " l’Ancestral": { f: " la Ancestral" } },
  pt: { " l’Éveillé": { f: " a Desperta" }, " l’Ancestral": { f: " a Ancestral" } },
};
function epithet(src, key) {
  const e = tx(key), lang = getLang(), g = BOSS_GENDER[lang]?.[src] || "m";
  if (FORMS[lang]) return FORMS[lang][key]?.[g] || e;
  if (!AGREE[lang]) return e;
  const w = AGREE[lang](e.trim(), g);
  return w ? " " + w : e;
}
import { ZONES } from "./data.js";
import { loopMark } from "./rules.js";
import { FINAL_BOSS, isFinalZone } from "./story.js";
import { majorBoss, majorName } from "./relics.js";

export const BOSS_MECHANICS = {
  enrage: { name: "Enragé", desc: "Sous 30 % de vie, frappe 40 % plus vite et 20 % plus fort." },
  smash:  { name: "Coup dévastateur", desc: "Toutes les 6 s, annonce puis assène un coup ×2,5 (esquivable)." },
  shell:  { name: "Carapace", desc: "À 50 % de vie, se couvre d’un bouclier de 25 % de ses PV max." },
  regen:  { name: "Régénération", desc: "Récupère 2 % de ses PV par seconde, sauf s’il brûle ou est empoisonné." },
  mirror: { name: "Miroir", desc: "Toutes les 8 s, s’entoure d’un miroir pendant 2 s : renvoie 40 % des dégâts reçus (sans pouvoir achever le héros)." },
  drain:  { name: "Vampirisme", desc: "Récupère 40 % des dégâts qu’il inflige." },
  frost:  { name: "Souffle glacé", desc: "Toutes les 7 s, gèle le héros : ses attaques ralentissent de 40 % pendant 3 s." },
  evasive: { name: "Insaisissable", desc: "Esquive 20 % des coups du héros (les coups au clic touchent toujours)." },
  fury:   { name: "Fureur croissante", desc: "Toutes les 5 s, frappe 10 % plus vite (jusqu’à 6 fois) : il faut l’abattre vite." },
  // Étude des concurrents (variété) : une 10e capacité.
  // Variété : contre les héros qui se soignent en continu (régénération, vol de vie).
  curse: { name: "Malédiction", desc: "Toutes les 9 s, maudit le héros pendant 3 s : il subit 15 % de dégâts en plus et son vol de vie ne le soigne plus." },
  // Variété : contre les héros qui comptent sur un dernier coup ; une seconde charge à prévoir.
  tenacious: { name: "Tenace", desc: "Une fois par combat, se relève avec 25 % de ses PV quand il devrait tomber." },
  // (it. 644) réservée aux échos des lieutenants (au-delà du Rebord) : contre les héros qui comptent sur leurs sorts
  silence: { name: "Silence", desc: "Toutes les 15 s, réduit le héros au silence pendant 4 s : plus aucun sort." },
  // (it. 878) Variété : contre les héros qui comptent sur leur défense (le venin la traverse).
  venom: { name: "Crachat venimeux", desc: "Toutes les 8 s, empoisonne le héros pendant 4 s : il perd 3 % de ses PV max par seconde, malgré sa défense et son bouclier (sans pouvoir l’achever)." },
  // (it. 964) Variété : contre les héros qui misent tout sur les coups critiques.
  scales: { name: "Écailles", desc: "Les coups critiques ne lui infligent que la moitié de leur bonus." },
  // (it. 3383) 20e : la brûlure et le poison (du héros, des sorts) ne lui font que la moitié de leurs dégâts (FIREPROOF)
  fireproof: { name: "Ignifugé", desc: "La brûlure et le poison ne lui infligent que la moitié de leurs dégâts." },
  bulwark: { name: "Peau de pierre", desc: "Subit 30 % de dégâts en moins tant qu’il lui reste plus de 70 % de ses PV : la première charge est la plus dure." },
  // (it. 1849, demande de Victor : « des compétences uniques ») pouvoirs propres aux trois lieutenants et au Briseur
  // (hors de ORDER : aucun boss ordinaire ne les reçoit ; les échos gardent celui de leur lieutenant)
  chains: { name: "Chaînes du Geôlier", desc: "Toutes les 10 s, enchaîne le héros pendant 1,5 s : il ne frappe plus (ses sorts et les coups au clic passent toujours)." },
  ashes: { name: "Renaître des cendres", desc: "À 50 % de vie, s’embrase : regagne 20 % de ses PV et frappe 25 % plus fort jusqu’à la fin du combat." },
  eclipse: { name: "Éclipse", desc: "Toutes les 12 s, plonge le combat dans le noir pendant 3 s : le héros rate la moitié de ses coups (les coups au clic touchent toujours)." },
  // (it. 4312) 21e capacité, la seule qui RÉCOMPENSE : donnée EN PLUS aux boss des zones 5, 15, 25… (bossMechanics) ; l'ajouter à ORDER
  // redistribuerait les capacités de tous les boss
  goldshell: { name: "Carapace dorée", desc: "Toutes les 10 s, se couvre d’or pendant 3 s : chaque coup qui le frappe alors fait jaillir de l’or." },
  shards: { name: "Ciel brisé", desc: "Toutes les 10 s, fait tomber trois éclats d’étoile : trois coups à 60 % de son attaque, chacun esquivable." },
};
/** (it. 1849) Pouvoirs uniques : Chaînes (Geôlier), Cendres (Reine), Éclipse (Chevalier), Ciel brisé (Briseur). */
export const UNIQUE_MECHS = ["chains", "ashes", "eclipse", "shards"];
/** (it. 4374) Collection : chaque capacité de boss vaincue (hors pouvoirs uniques des lieutenants) donne MECH_SEEN_BONUS pour toujours,
 *  comme les sortes d'élites (data.js AFFIX_SEEN_BONUS). Lecture tolérante de S.stats.mechWins. */
// bossDmg 1 : balance 12 h +1,4 zone (16 capacités → +16 %) ; 0,5 : hero-table 20 héros moyenne 68,1, écart 10,7 (les forts passaient le mur 74 :
// gardien des étoiles +5,9) ; 0,25 : 4 % au plus (it. 4376)
export const MECH_SEEN_BONUS = { bossDmg: 0.25 };
export function mechsBeaten(S) {
  const W = S && S.stats && S.stats.mechWins;
  if (!W || typeof W !== "object" || Array.isArray(W)) return 0;
  return Object.keys(BOSS_MECHANICS).filter((id) => !UNIQUE_MECHS.includes(id) && +W[id] > 0).length;
}
export function mechsSeenEffects(S) {
  const n = mechsBeaten(S), out = {};
  if (n) for (const k in MECH_SEEN_BONUS) out[k] = MECH_SEEN_BONUS[k] * n;
  return out;
}
export const CHAINS = { every: 10, first: 4, s: 1.5 };
export const ASHES = { at: 0.5, heal: 0.2, atk: 1.25 };
export const ECLIPSE = { every: 12, first: 6, s: 3, miss: 0.5 };
export const SHARDS = { every: 10, first: 7, n: 3, mult: 0.6 };
/** Cuirasse : réduction des dégâts au-dessus du seuil de PV. */
export const BULWARK = { above: 0.7, cut: 0.3 };
export const FURY = { every: 5, speed: 0.9, max: 6 };
/** (it. 4312) Carapace dorée : toutes les `every` s (la première après `first`), `s` s ; dégâts reçus ×(1 − cut) ; chaque coup du héros fait
 *  jaillir `gold` × l'or du boss, `cap` × son or au plus par combat. cut 0 : avec la moitié des dégâts (cut 0,5), les boss 65 et 75 devenaient
 *  des murs (balance 12 h −1,5, guerrier 71 → 62) ; une capacité qui RÉCOMPENSE seulement. */
export const GOLDSHELL = { every: 10, first: 4, s: 3, cut: 0, gold: 0.05, cap: 0.6 };
const ORDER = ["enrage", "smash", "shell", "regen", "mirror", "drain", "frost", "evasive", "fury", "bulwark", "curse", "tenacious", "venom", "scales", "fireproof"];
/** (it. 3383) Ignifugé : part des dégâts de brûlure et de poison qui passe. */
export const FIREPROOF = { keep: 0.5 };
/** (it. 964) Écailles : part du bonus des coups critiques qui passe. */
export const SCALES = { keep: 0.5 };
/** Venin (it. 878) : toutes les `every` s (la première après `first`), `s` s de poison à `pct` des PV max par seconde. */
export const VENOM = { every: 8, first: 5, s: 4, pct: 0.03 };
/** Capacités que la pureté (Talisman de pureté…) repousse : Malédiction, et le venin depuis l'it. 879. */
export const PURE_PARRIES = ["curse", "venom"];
export const TENACIOUS = { back: 0.25 };
export const CURSE = { every: 9, first: 6, s: 3, hurt: 0.15 };

/** Nom propre du boss de chaque zone (dans l'ordre de ZONES). */
/** (it. 966) « vaincu » accordé aux genres neutre et pluriel du russe et du polonais (le masculin et le féminin passent
 *  par les clés « vaincu » / « vaincue ») : on remplace le participe de la phrase déjà traduite. */
const DEFEATED = { ru: { from: /повержен(?![а-яё])/, n: "повержено", p: "повержены" }, pl: { from: /pokonany/, n: "pokonane", p: "pokonane" } };
export function agreeDefeated(text, g) {
  const D = DEFEATED[getLang()];
  return D && D[g] ? text.replace(D.from, D[g]) : text;
}
/** (it. 959) Genre du nom du boss de la zone z dans la langue affichée (« m » par défaut, boss majeurs et final compris). */
export function bossGender(z) {
  if (isFinalZone(z) || majorBoss(z)) return "m";
  return BOSS_GENDER[getLang()]?.[BOSS_SRC[(z - 1) % ZONES.length]] || "m";
}
export const BOSS_NAMES = [
  "Morille la Ronde", "Bave-Reine", "Os-le-Roi", "Gluant des tourbières", "Le Forgeron d’Os",
  "Dard-de-Sable", "Croc-Blanc l’Ancien", "Mâchoire Verte", "Gardien des Nuées", "Seigneur Cornu",
  "La Veuve des Égouts", "Pharaon Sans-Nom", "Grand Yéti", "Mère des Harpies", "Cœur-de-Lave",
  "Pince-Abysse", "Le Chevalier Noir", "Colosse de Cristal",
  "Vieux-Tronc le Pourri", "Aile-de-Tempête", "L’Œil qui ne dort pas", "Carapace-des-Abysses", "Ignivore, mère des wyvernes",
  "Chapeau-Pourpre", "Le Roi Sans-Chair", "Croc-de-Lune", "Serpent des Coraux", "Hurle-Givre",
  "L’Œil des Profondeurs", "Roc-Barbu", "Grand-Père Saule", "Reine de Verre", "Le Seigneur des Orages",
];
// noms français d'origine (translateData remplace BOSS_NAMES par la traduction : ne jamais déduire de logique du nom affiché)
const BOSS_SRC = [...BOSS_NAMES];
/** Nom du boss de la zone z (titre « l'Éveillé » à partir de la 2e boucle). */
export function bossName(z) {
  if (isFinalZone(z)) return tx(FINAL_BOSS.name); // le Briseur d'Étoiles (story.js)
  const mb = majorBoss(z); if (mb) return majorName(mb); // boss majeur (ou écho), gardien d'une relique (relics.js)
  const i = (z - 1) % ZONES.length, loop = Math.floor((z - 1) / ZONES.length);
  const name = BOSS_NAMES[i] || "Boss";
  if (!loop) return name;
  const ep = epithet(BOSS_SRC[i], loop === 1 ? " l’Éveillé" : " l’Ancestral"), mark = loop >= 2 ? " " + loopMark(loop - 1) : "";
  // (it. 869) chinois, japonais, coréen : l'épithète se place devant le nom (« 覚醒した深淵の甲羅 », pas « 深淵の甲羅覚醒した »)
  const pre = EPITHET_BEFORE[getLang()];
  return (pre != null ? ep.trim() + pre + name : name + ep) + mark;
}
const EPITHET_BEFORE = { ja: "", zh: "", ko: " " };

/**
 * Usure des boss (anti-mur) : chaque défaite du héros contre le boss d'une zone lui retire 5 % de ses PV
 * (30 % au plus), même d'une course à l'autre ; dès qu'il est vaincu, il retrouve toute sa force.
 * Le premier essai garde tout son défi ; un héros bloqué finit par passer.
 */
export const BOSS_WEAR = { per: 0.05, max: 0.3 };
export const bossWear = (S, z) => Math.min(BOSS_WEAR.max, BOSS_WEAR.per * ((S.bossDefeats && S.bossDefeats[z]) || 0));

/** Capacités du boss de la zone z. */
export function bossMechanics(z) {
  if (isFinalZone(z)) return FINAL_BOSS.mech.slice();
  const mb = majorBoss(z); if (mb) return mb.mech.slice();
  const i = (z - 1) % ORDER.length, list = [ORDER[i]];
  if (z > ZONES.length) list.push(ORDER[(i + 3) % ORDER.length]); // 2e boucle : deux capacités
  if (z % 10 === 5) list.push("goldshell"); // (it. 4312) en plus : zones 5, 15, 25… (ni boss majeur ni Briseur)
  return list;
}
