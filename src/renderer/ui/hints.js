import { bossMechanics, PURE_PARRIES } from "../game/bosses.js";
// Conseils contextuels : chacun s'affiche une seule fois, au moment où il
// devient utile, dans la bulle de la bande. Un clic ouvre l'onglet concerné.
// Les conseils déjà vus sont retenus dans S.settings.hints.
import { t as tx, tr } from "../i18n/index.js";
import { ASCEND_MIN_ZONE } from "../game/prestige.js";
import { skillPointsFree, skillSpendable } from "../game/skilltree.js";
import { nextUnlock, hasUnlock, unlockAvailable, recordZone } from "../game/unlocks.js";
import { fmt } from "../game/format.js";
import { EVENT_PITY } from "../game/events.js";
import { nearAchievements } from "../game/achievements.js";
import { tabOpen, statsFull } from "../game/tabs.js";
import { classSpells, spellPrice, spellRank } from "../game/spells.js";
import { CLASS_KEYS, CLASSES, canPartner, DUO_SYNERGIES } from "../game/classes.js";

/** Partenaire idéal (synergie) du héros, libre et pas encore choisi ; null sinon. */
const idealMate = (S) => {
  const d = DUO_SYNERGIES.find((x) => x.a === S.cls || x.b === S.cls), m = d && (d.a === S.cls ? d.b : d.a);
  return m && S.partner && S.partner !== m && S.nextPartner !== m && canPartner(S, S.cls, m) ? { mate: m, d } : null;
};

/** { id, text, tab, when(game) } — dans l'ordre de priorité. */
export const HINTS = [
  // (it. 910) première Nuée d'étoiles sans Filet à étoiles : passe avant les autres (elle ne dure que 30 s)
  { id: "starfall", tab: null, text: tx("Nuée d’étoiles : clique sur les étoiles filantes qui passent (ou touche F, panneau ouvert) : +2 % de vitesse pour toujours chacune !"),
    when: (g) => (g.R.events.starfall || 0) > 0 && !hasUnlock(g.S, "starNet") },
  // (it. 980) première Ruée des gobelins : les coups au clic aident à les rattraper avant qu'ils s'enfuient
  { id: "goblinrush", tab: null, text: tx("Ruée des gobelins : clique dans la bande pour frapper plus vite et rattraper les gobelins dorés avant qu’ils s’enfuient !"),
    when: (g) => (g.R.events.goblinrush || 0) > 0 },
  { id: "welcome", tab: "adventure", text: tx("Bienvenue dans Sillwalker ! Ton héros avance et se bat tout seul. Clique ici (ou sur ⌃ à droite) pour ouvrir le panneau."),
    when: (g) => g.S.stats.kills < 30 },
  { id: "death", tab: "adventure", text: tx("Ton héros est tombé ? Pas de panique : il recule un peu, puis repart tout seul. Un meilleur équipement (▲ dans le sac) l’aidera à passer. Clique ici."),
    when: (g) => g.S.stats.deaths > 0 && g.S.prestige.count === 0 && g.S.best <= 15 },
  { id: "upgrade", tab: "adventure", text: tx("Un objet plus puissant t’attend dans le sac (▲) : double-clique dessus pour l’équiper (ou clique ici pour ouvrir le sac)."),
    when: (g) => g.hasUpgradeCached() },
  // (it. 2272) sac plein et agrandissement abordable (même condition que « À faire », it. 2269) : le butin suivant resterait au sol
  { id: "bagup", tab: "shop", sec: "workshop", text: tx("Ton sac est plein : le butin suivant reste au sol. L’Atelier (Boutique) l’agrandit de 6 places. Clique ici."),
    when: (g) => g.todoNow().some((t) => t.id === "bagUp") },
  // (it. 2296) un succès chiffré à 90 % ou plus : les plus proches ressortent en or dans Statistiques > Succès (it. 2294)
  { id: "achnear", tab: "stats", sec: "ach", text: tx("Un succès est presque à toi : les plus proches ressortent en or dans Statistiques > Succès. Clique ici."),
    when: (g) => statsFull(g.S) && nearAchievements(g.S, 0.9).length > 0 },
  // (it. 1552, retour d'un joueur : « on monte de niveau sans savoir comment ») au premier niveau gagné
  { id: "xp", tab: null, text: tx("Niveau supérieur ! Chaque monstre vaincu donne de l’expérience : la jauge violette sous ton niveau (et tout en bas de la bande) montre le prochain."),
    when: (g) => g.S.lvl >= 2 && g.S.lvl <= 12 && g.S.prestige.count === 0 }, // (it. 1597) jusqu’au niveau 12 : les bulles de bienvenue, d’objet et de talent passent souvent avant
  // (it. 1546, retour d'un joueur : « on peut pas vendre plusieurs objets en même temps ») trois ventes à la main en peu
  // de temps, sans l'Œil du connaisseur : il existe, et où le trouver
  { id: "bulksell", tab: "shop", sec: "unlocks", text: tx("Tu vends beaucoup à la main ? L’« Œil du connaisseur » (Boutique) vend d’un clic tout ce qui n’améliore pas ton héros. Clique ici."),
    when: (g) => (g.R.manualSells || 0) >= 3 && !hasUnlock(g.S, "bulkEquip") && tabOpen(g.S, "shop") },
  { id: "talent", tab: "talents", text: tx("Niveau supérieur : tu as un point de talent à dépenser. Clique ici !"),
    when: (g) => g.talentPointsFree() > 0 },
  { id: "skills", tab: "skills", text: tx("L’arbre de compétences s’ouvre : 1 point tous les 2 niveaux. Clique ici pour le découvrir."),
    when: (g) => skillPointsFree(g.S) >= 2 && skillSpendable(g.S) },
  // (it. 2376) clic sur un nœud lointain = chemin le plus court (it. 2332) : la nouveauté se découvre (après l'astuce d'ouverture)
  { id: "skillpath", tab: "skills", text: tx("Compétences : clique sur un nœud lointain, le chemin le plus court se prend tout seul si tu as assez de points. Clique ici."),
    when: (g) => tabOpen(g.S, "skills") && g.S.settings.hints?.skills && skillPointsFree(g.S) >= 5 && skillSpendable(g.S) },
  { id: "quest", tab: "quests", text: tx("Quête accomplie ! Clique ici pour réclamer ta récompense."),
    when: (g) => g.questsReady() > 0 },
  { id: "egg", tab: "pets", text: tx("Tu as trouvé un œuf ! Clique ici pour le faire éclore."),
    when: (g) => g.S.pets.eggs > 0 && hasUnlock(g.S, "menagerie") },
  { id: "shop", tab: "shop", text: tx("Ta bourse se remplit : la boutique vend potions, élixirs et coffres. Clique ici."),
    when: (g) => g.S.gold > 2000 && (g.S.stats.purchases || 0) === 0 },
  { id: "ascend", tab: "ascension", text: `${tx("Zone {0} atteinte : l’Ascension est disponible ! Clique ici pour en savoir plus.", { 0: ASCEND_MIN_ZONE })}`,
    when: (g) => g.canAscend() && g.S.prestige.count === 0 },
  { id: "expedition", tab: "pets", text: tx("Tu as plusieurs familiers : ceux qui ne t’accompagnent pas peuvent partir en expédition et rapporter or, œufs et objets. Clique ici."),
    when: (g) => hasUnlock(g.S, "expeditions") && Object.keys(g.S.pets.owned).length >= 2 && !Object.keys(g.S.pets.exp || {}).length && !(g.S.stats.expeditions > 0) },
  { id: "set", tab: "bestiary", text: tx("Une pièce de panoplie ! Porte 2 puis 4 pièces de la même panoplie pour des bonus ; chaque panoplie complétée une première fois rend aussi ton héros plus fort pour toujours. Ton sac garde les pièces : dès qu’il peut en compléter une, « À faire » le fait d’un clic. Toutes les panoplies sont dans le Bestiaire : clique ici."),
    when: (g) => [...g.S.bag, ...Object.values(g.S.equip)].some((it) => it && it.set) },
  { id: "codex", tab: "bestiary", text: tx("Chaque nouveau type d’objet rejoint ta collection et donne un bonus permanent. Clique ici pour la voir."),
    when: (g) => Object.keys(g.S.codex || {}).length >= 8 },
  { id: "classes", tab: "class", text: tx("D’autres héros sont retenus prisonniers par des boss de zone. Libère-les, puis change de héros en faisant une ascension."),
    when: (g) => g.S.best >= 2 && (g.S.classesUnlocked || []).length <= 1 },
  { id: "duo", tab: "class", text: tx("Un héros de l’autre portée est libre : forme un duo ! Il combattra aux côtés de ton héros. Clique ici."),
    when: (g) => !g.S.partner && CLASS_KEYS.some((c) => canPartner(g.S, g.S.cls, c)) },
  { id: "synergy", tab: "class", text: null, perRun: true,
    textFn: (g) => { const x = idealMate(g.S); return tx("Le duo idéal de ton héros est libre : {0} ({1}). Choisis-le comme compagnon pour la prochaine ascension. Clique ici.", { 0: CLASSES[x.mate].name, 1: tx(x.d.name) }); },
    when: (g) => !!idealMate(g.S) },
  // Le boss de la zone maudit (ou empoisonne, it. 879) et un Talisman de pureté attend dans le sac : le proposer (parade à la Malédiction).
  { id: "purity", tab: "adventure", text: null, perRun: true,
    textFn: (g) => bossMechanics(g.S.zone).includes("curse") ? tx("Le boss de cette zone maudit ton héros : le Talisman de pureté qui dort dans ton sac l’en protégerait. Clique ici.")
      : tx("Le boss de cette zone empoisonne ton héros : le Talisman de pureté qui dort dans ton sac l’en protégerait. Clique ici."),
    when: (g) => bossMechanics(g.S.zone).some((id) => PURE_PARRIES.includes(id)) && !Object.values(g.S.equip).some((it) => it && it.power === "p_pure") && g.S.bag.some((it) => it && it.power === "p_pure") },
  { id: "stuck", tab: "ascension", text: null, perRun: true,
    textFn: (g) => tx("Ton héros bloque près de son record. Une ascension rapporterait {0} éclats d’étoile et le rendrait bien plus fort. Clique ici.", { 0: g.ascendShards() }),
    when: (g) => g.canAscend() && g.S.prestige.count > 0 && (g.R.wallDeaths || []).filter((t) => g.R.time - t < 900).length >= 4 },
  { id: "unlock", tab: "shop", sec: "unlocks", text: null, perUnlock: true,
    textFn: (g) => { const u = nextUnlock(g.S); return tx("Nouveau déblocage à ta portée : {0} ({1} or). Clique ici pour la boutique.", { 0: u.name, 1: fmt(u.price) }); },
    when: (g) => { const u = nextUnlock(g.S); return !!u && unlockAvailable(g.S, u) && g.S.gold >= u.price; } },
  { id: "astrolabe", tab: "ascension", text: tx("Astrolabe acquis ! Il est éteint au départ : coche-le dans l’onglet Ascension pour qu’il fasse l’ascension à ta place quand ton héros bloque. Clique ici."),
    when: (g) => hasUnlock(g.S, "astrolabe") && g.S.settings.autoAscend !== true },
  { id: "anvil", tab: "adventure", text: tx("Enclume stellaire acquise ! Clique un objet plus ancien que ton record : « Mettre au niveau » le remonte (très cher). Clique ici."),
    when: (g) => hasUnlock(g.S, "starAnvil") },
  { id: "tap", tab: null, text: tx("Astuce : clique sur le monstre que ton héros combat pour lui porter des coups bonus !"),
    when: (g) => g.S.stats.kills >= 40 && !(g.S.stats.taps > 0) },
  // Son (refonte it. 432-454) : les réglages fins existent, encore faut-il le savoir. Une fois, son allumé, après un peu de jeu.
  // Sorts (demande D) : un sort du héros actuel est abordable et pas encore appris (une fois par sort).
  { id: "spell", tab: "class", sec: "style", text: null, perSpell: true,
    textFn: (g) => { const sp = nextSpell(g); return tx("Nouveau sort à apprendre : {0} ({1} or). Clique ici.", { 0: tr(sp.name), 1: fmt(spellPrice(sp, 0)) }); },
    when: (g) => !!nextSpell(g) },
  { id: "sound", tab: "settings", text: tx("Le son te plaît à moitié ? Réglages > Son : volumes séparés de la musique et de l’ambiance, « Écouter » pour essayer, touche C pour tout couper. Clique ici."),
    when: (g) => g.S.stats.kills >= 300 && g.S.settings.sound !== false && !g.S.settings.muted },
  { id: "speed", tab: "stats", text: tx("La vitesse est le bonus le plus précieux : guette les plumes du vent et clique sur les étoiles filantes !"),
    when: (g) => (g.S.speed || 0) > 0 && statsFull(g.S) }, // (it. 1729) chiffres visibles à partir de la zone 40
  // (it. 1887) compétences des monstres : à la troisième vue, dire ce qu'annonce le « ! » et où les lire
  { id: "monskills", tab: "bestiary", text: tx("Chaque sorte de monstre a sa compétence : un « ! » au-dessus de lui annonce son coup. Survole sa carte du Bestiaire pour la connaître."),
    when: (g) => (g.R.skillsSeen || 0) >= 3 },
  // (it. 1833) le filtre du Journal (it. 1723) restait à découvrir : une fois le journal bien rempli
  { id: "logimp", tab: "stats", sec: "log", text: tx("Le Journal défile vite ? Coche « Lignes importantes seulement » (Statistiques > Journal) : il ne garde que le butin rare, les événements, les quêtes et les chutes du héros."),
    when: (g) => tabOpen(g.S, "stats") && (g.S.stats.kills || 0) >= 2000 && !g.S.settings.logImportant },
  // (it. 3813) « 🎁 zone 60 » dans la pastille de zone (it. 3812) : la prime de record (it. 3802) expliquée la première fois qu'elle s'annonce
  { id: "recordPrize", tab: null, text: tx("🎁 dans la pastille de zone : chaque nouveau record de zone multiple de 10 t’offre un coffre au trésor ; 🎁✨ : un coffre doré (zones 50, 100…) !"), // (it. 3882) avec le 🎁✨ des grands paliers (it. 3845)
    when: (g) => { const z = g.S.zone, p = (Math.floor(z / 10) + 1) * 10; return z >= 5 && z >= recordZone(g.S) && p - z <= 3; } },
  // (it. 3858) « ⚡7 » sur les nombres (it. 3828) : la série de critiques expliquée la première fois qu'elle atteint 5
  { id: "critChain", tab: null, text: tx("⚡7 sur un nombre : ta série de coups critiques d’affilée. Chaque nouveau record de série est fêté, et la meilleure est dans les Statistiques."),
    when: (g) => (g.R.critChain || 0) >= 5 },
  // (it. 3953) le 🎁 de la Carte (it. 3936) expliqué une fois, Carte ouverte et record de 10 au moins (avant la fin de la carte)
  { id: "mapPrize", tab: "map", text: tx("Sur la Carte, 🎁 marque la zone de ta prochaine prime de record (🎁✨ : un coffre doré)."),
    when: (g) => tabOpen(g.S, "map") && recordZone(g.S) >= 10 && recordZone(g.S) < 200 },
  // (it. 4066) l'événement garanti (it. 4024) et son échéance (it. 4037, au survol) : une fois, après quelques événements vécus
  { id: "eventPity", tab: "stats", text: tx("Jamais plus de {0} min sans événement rare : l’échéance s’affiche au survol de « Événements rares » dans les Statistiques.", { 0: Math.round(EVENT_PITY.gap / 60) }),
    when: (g) => statsFull(g.S) && (+g.S.stats.events || 0) >= 3 },
  // (it. 4404) série de victoires : son bonus d'or (events.js STREAK : +1 % toutes les 10, 30 % au plus) et ses coffres (dès 50), une fois, à 20 d'affilée
  { id: "winStreak", tab: null, text: tx("Victoires d’affilée : +1 % d’or toutes les 10 (jusqu’à +30 %) et un coffre au trésor à 50, 100, 250… La série s’arrête à la première défaite."),
    when: (g) => (g.R.winStreak || 0) >= 20 },
  // (it. 4337) Carapace dorée (it. 4312) : une fois, après la 2e carapace (la 1re a la réplique du héros) ; les clics comptent aussi
  { id: "goldshell", tab: null, text: tx("Les boss des zones 5, 15, 25… se couvrent d’or : pendant que la carapace brille, chaque coup, et chaque clic, fait jaillir des pièces."),
    when: (g) => (+g.S.stats.goldShells || 0) >= 2 },
];

/** Clé « déjà vu » : une fois pour toutes, ou une fois par course (perRun). */
const hintKey = (game, h) => (h.perRun ? h.id + ":" + game.S.prestige.count : h.perUnlock ? h.id + ":" + (nextUnlock(game.S) || {}).id
  : h.perSpell ? h.id + ":" + (nextSpell(game) || {}).id : h.id);
/** Premier sort du héros actuel débloqué, pas encore appris, que l'or permet d'apprendre. */
function nextSpell(g) {
  const rec = recordZone(g.S);
  return classSpells(g.S.cls).find((sp) => rec >= sp.zone && !spellRank(g.S, sp.id) && g.S.gold >= spellPrice(sp, 0)) || null;
}

/** Prochain conseil à montrer (ou null), sans le marquer comme vu. */
export function nextHint(game) {
  const seen = (game.S.settings.hints ||= {});
  const h = HINTS.find((x) => !seen[hintKey(game, x)] && (!x.tab || tabOpen(game.S, x.tab)) && x.when(game)); // onglet encore fermé : conseil plus tard
  return h ? { ...h, key: hintKey(game, h), text: h.textFn ? h.textFn(game) : h.text } : null;
}
export const markHint = (game, id) => { (game.S.settings.hints ||= {})[id] = true; };
