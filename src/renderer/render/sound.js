import { isQuestTarget } from "../game/quests.js";
import { WEATHER } from "./juice.js";

// Effets sonores synthétisés (Web Audio, aucun fichier). Coupés par défaut :
// Sillwalker vit en bas de l'écran pendant qu'on fait autre chose.
// Chaque son est limité en fréquence pour ne jamais devenir agaçant.

/** (it. 2333) Écart minimal entre deux sons de coup (cadence maximale entendue : ≈ 18 coups par seconde ; avant : 140 ms). */
const HIT_GAP_MS = 55;
// Gamme des pièces enchaînées (pentatonique, deux octaves) : chaque victoire rapprochée sonne un cran plus haut.
const COIN_SCALE = [1318.5, 1480, 1661, 1975.5, 2217.5, 2637, 2217.5, 1975.5]; // monte puis redescend (boucle)
const NOTES = { C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880, C6: 1046.5, E6: 1318.5, G6: 1568, D6: 1174.66 };

// Sons de coup variés (demande 25 de Victor) : un timbre par arme (donc par héros) et un « modificateur » par
// matière de l'ennemi touché (hauteur, bruit), plus un léger désaccord aléatoire : moins répétitif.
export const WEAPON_OF = {
  warrior: "blade", assassin: "blade", samurai: "blade", gladiator: "blade", bladedancer: "blade", starwarden: "blade",
  paladin: "blunt", monk: "blunt", berserker: "blunt", lancer: "spear",
  ranger: "bow", arbalest: "bow", mage: "fire", artificer: "fire", cryomancer: "ice",
  necro: "shadow", druid: "shadow", shaman: "shadow", priestess: "holy", bard: "note",
};
// Matière des monstres (par dessin de base) : mou, dur (os, pierre, métal, carapace), volant ; chair par défaut.
const MATERIAL = {
  soft: ["slime", "jelly", "mush", "sporeling", "worm", "frog", "plant", "ghost", "treant"],
  hard: ["skel", "golem", "knight", "darkknight", "beetle", "crab", "scorp", "mimic", "mummy"],
  air: ["bat", "crow", "harpy", "wasp", "eye", "imp", "fireelem"],
};
const MAT_INDEX = Object.fromEntries(Object.entries(MATERIAL).flatMap(([m, list]) => list.map((k) => [k, m])));
/** Matière d'un type de monstre (variantes : « slime_lava » → « slime »). */
export const materialOf = (type) => MAT_INDEX[String(type || "").split("_")[0]] || "flesh";
export const weaponOf = (cls) => WEAPON_OF[cls] || "blade";

export class Sound {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.volume = 0.4;
    this.last = {};
  }

  set(enabled, volume) {
    this.enabled = !!enabled;
    this.volume = Math.max(0, Math.min(1, +volume || 0));
    if (this.out) this.out.gain.value = this.volume * 0.25;
  }

  /** (it. 1542, demande de Victor) Volume propre des effets sonores (Réglages, 0 à 2 ; 1 = niveau d'origine) :
   *  « master » est le bus des effets ; l'ambiance et la musique se branchent sur « out » (volume général). */
  setEffects(level) { this.fxLevel = Math.max(0, Math.min(2, +level || 0)); if (this.master && this.out) this.master.gain.value = this.fxLevel; }

  ensure() {
    if (!this.enabled) return null;
    return this.audio();
  }

  /** Contexte audio, même effets coupés (la musique en a besoin) ; null si tout est coupé (bouton haut-parleur). */
  audio() {
    if (this.muted || this.paused) return null; // paused : bande cachée (plein écran, icône seule, session verrouillée)
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.out = this.ctx.createGain(); // volume général
      this.out.gain.value = this.volume * 0.25;
      this.out.connect(this.ctx.destination);
      this.master = this.ctx.createGain(); // bus des effets sonores (curseur « Effets »)
      this.master.gain.value = this.fxLevel ?? 1;
      this.master.connect(this.out);
    }
    if (this.ctx.state === "suspended") this.ctx.resume();
    return this.ctx;
  }

  /** Bande cachée (jeu ou vidéo en plein écran, mode icône seule, session verrouillée) : silence total, musique
   *  comprise (contexte audio suspendu) ; tout reprend quand la bande revient. */
  setPaused(paused) {
    this.paused = !!paused;
    if (!this.ctx) return;
    if (this.paused || this.idle) this.ctx.suspend(); else if (!this.muted) this.ctx.resume();
  }

  /** (it. 753) Rien à jouer (son coupé, ou effets et musique désactivés) : contexte audio suspendu, il ne calcule plus
   *  de silence pour rien (≈ 3 points de processeur sur la bande) ; repris quand un son ou la musique revient. */
  setIdle(idle) {
    this.idle = !!idle;
    if (!this.ctx) return;
    if (this.idle || this.paused) this.ctx.suspend(); else if (!this.muted) this.ctx.resume();
  }

  /** Limite : au plus un son de ce type toutes les `ms` millisecondes. */
  throttle(id, ms) {
    const now = performance.now();
    if (id in this.last && now - this.last[id] < ms) return false; // jamais joué : toujours permis (même juste après le lancement)
    this.last[id] = now;
    return true;
  }

  tone(freq, start, dur, type = "square", gain = 0.5, slide = 0) {
    // (it. 3974) au-delà de 18 kHz : inaudible, et au-delà de la moitié de la fréquence d'échantillonnage le navigateur la ramène à la limite
    // (avertissement à l'autotest) ; le partiel ×5,4 de la plus haute pièce d'une longue série de victoires y montait (2 637 × 2 × 5,4 ≈ 28 kHz)
    if (!(freq > 0) || freq > 18000) return;
    const ctx = this.ctx, t = ctx.currentTime + start;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + dur + 0.02);
  }

  /** (it. 1734) Miaulement de Poupouce : « mi-aou », une voyelle qui monte puis retombe (deux oscillateurs un peu désaccordés,
   *  filtre qui s'ouvre et se ferme pour le « a-ou »). (it. 1735) gain 0,28 : pic au niveau du butin légendaire (0,026), mesuré hors ligne. */
  meow() {
    const ctx = this.ctx, t = ctx.currentTime;
    const f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = "bandpass"; f.Q.value = 3;
    f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(1800, t + 0.15); f.frequency.linearRampToValueAtTime(700, t + 0.5);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.28, t + 0.05);
    g.gain.setValueAtTime(0.28, t + 0.3); g.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
    f.connect(g); g.connect(this.master);
    for (const d of [1, 1.006]) {
      const o = ctx.createOscillator(); o.type = "sawtooth";
      o.frequency.setValueAtTime(620 * d, t); o.frequency.linearRampToValueAtTime(840 * d, t + 0.16); o.frequency.linearRampToValueAtTime(560 * d, t + 0.5);
      o.connect(f); o.start(t); o.stop(t + 0.6);
    }
  }

  /** Bruit qui s'éteint. `freq` : filtre passe-bande (couleur du bruit : sourd, sec, sifflant) ; 0 = bruit blanc. */
  noise(start, dur, gain = 0.3, freq = 0, q = 1) {
    const ctx = this.ctx, t = ctx.currentTime + start, n = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = buf; g.gain.value = gain;
    if (freq > 0) { const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = freq; f.Q.value = q; s.connect(f); f.connect(g); }
    else s.connect(g);
    g.connect(this.master);
    s.start(t);
  }

  /** Souffle : bruit filtré dont la couleur glisse de f0 à f1 (vent, étoile filante), avec une montée douce. */
  whoosh(start, dur, f0, f1, gain = 0.15, q = 2) {
    const ctx = this.ctx, t = ctx.currentTime + start, n = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = buf; f.type = "bandpass"; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + dur * 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.master);
    s.start(t);
  }

  /** Sort lancé (demande D). */
  spellSound(id) {
    const N = NOTES;
    switch (id) {
      case "bolt": this.noise(0, 0.12, 0.3, 3000, 0.7); this.tone(1800, 0, 0.12, "square", 0.04, 0.4); this.tone(60, 0.02, 0.2, "sine", 0.18, 0.7); break; // grésillement, puis tonnerre sourd
      case "gust": this.whoosh(0, 0.3, 700, 3000, 0.35, 2); this.whoosh(0.08, 0.3, 900, 3400, 0.25, 2); break; // deux lames d'air
      case "mend": [N.C6, N.E6, N.G6].forEach((f, i) => this.tone(f, i * 0.06, 0.3, "sine", 0.07)); break; // soin cristallin
      case "fire": this.whoosh(0, 0.35, 300, 900, 0.35, 1); this.noise(0.25, 0.15, 0.2, 700, 0.8); break; // souffle de feu, puis impact
      case "aegis": this.tone(N.G5, 0, 0.4, "triangle", 0.07); this.tone(N.G5 * 1.5, 0.05, 0.4, "sine", 0.05); break; // bouclier qui se lève
      case "meteor": this.whoosh(0, 0.35, 2500, 400, 0.3, 1.5); this.tone(70, 0.3, 0.5, "sawtooth", 0.2, 0.5); this.noise(0.3, 0.3, 0.3, 500, 0.7); break; // chute, puis fracas
    }
  }

  /** Trait perçant (it. 506) : sifflement qui file, puis impact sec sur le monstre suivant (le trait vole ≈ 0,2 s). */
  pierceSound() {
    this.whoosh(0, 0.2, 1800, 4200, 0.25, 2.5);
    this.noise(0.18, 0.06, 0.25, 2600, 1.2); this.tone(NOTES.E6, 0.18, 0.1, "square", 0.04, 0.5);
  }

  /** Drone stellaire (demande S) : petit lancement de missile, discret (il tire toutes les 1,5 s). */
  droneSound() {
    this.whoosh(0, 0.14, 900, 2600, 0.12, 3);
    this.tone(987.77, 0, 0.05, "square", 0.03, 1.4); // si 5
    this.noise(0.12, 0.05, 0.12, 1800, 1.5);
  }

  /** Relique gagnée (demande S) : carillon grave qui monte, puis accord brillant tenu. */
  relicSound() {
    [440, NOTES.E5, NOTES.A5, NOTES.C6, NOTES.E6].forEach((f, i) => this.tone(f, i * 0.14, 0.45, "triangle", 0.22));
    [NOTES.A5, NOTES.C6, NOTES.E6].forEach((f) => this.tone(f, 0.8, 2, "triangle", 0.14));
    this.tone(440, 0.8, 2, "square", 0.05);
    for (let i = 0; i < 6; i++) this.tone([NOTES.E6, NOTES.A5, NOTES.C6][i % 3] * 2, 1.1 + i * 0.22, 0.18, "triangle", 0.08);
  }

  /** Événement rare (demande C) : chacun a sa signature au moment où il commence. */
  eventSound(id) {
    const N = NOTES;
    switch (id) {
      case "wind": this.whoosh(0, 1.2, 300, 1400, 0.7, 1.5); this.whoosh(0.4, 1.0, 600, 250, 0.4, 2); break; // rafale qui passe
      case "goldrain": for (let i = 0; i < 9; i++) { const f = COIN_SCALE[(i * 3) % COIN_SCALE.length]; this.tone(f, i * 0.07, 0.14, "sine", 0.1); this.tone(f * 2.76, i * 0.07, 0.07, "sine", 0.03); } break; // averse de pièces
      case "frenzy": for (let i = 0; i < 6; i++) { const t = 0.32 * (1 - Math.pow(0.8, i)) * 3; this.tone(110, t, 0.08, "triangle", 0.25, 0.6); this.noise(t, 0.04, 0.08, 1800, 1); } break; // roulement qui accélère
      case "bounty": this.noise(0, 0.06, 0.15, 500, 0.8); [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => this.tone(f, 0.08 + i * 0.05, 0.22, "triangle", 0.16)); break; // corne qui déborde
      case "wisdom": [N.C5, N.G5, N.E6].forEach((f, i) => this.tone(f, i * 0.12, 0.9, "sine", 0.09)); break; // accord doux qui s'ouvre
      case "hawkeye": this.tone(2400, 0, 0.35, "triangle", 0.18, 0.62); this.tone(2500, 0.05, 0.3, "sine", 0.1, 0.6); break; // cri du faucon
      case "shardfall": [N.G6, N.E6, N.C6, N.G5 * 2, N.E6].forEach((f, i) => this.tone(f * 1.5, i * 0.09, 0.3, "sine", 0.13)); break; // éclats cristallins
      case "zeal": [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => this.tone(f, i * 0.06, 0.1, "square", 0.16)); this.tone(N.C6, 0.26, 0.3, "square", 0.14); break; // petite fanfare
      case "hoard": this.noise(0, 0.08, 0.12, 400, 0.8); [N.E5, N.G5, N.C6, N.E6].forEach((f, i) => this.tone(f, 0.1 + i * 0.07, 0.25, "triangle", 0.12)); break; // (it. 1439) coffre qui s'ouvre, notes qui montent
      case "regal": [N.G5, N.C6, N.E6, N.G6].forEach((f, i) => this.tone(f, i * 0.08, i === 3 ? 0.5 : 0.14, "square", 0.1)); break; // (it. 3180) petite sonnerie royale
      case "tourney": this.noise(0, 0.05, 0.1, 900, 0.8); [N.C5, N.C5, N.G5, N.C6].forEach((f, i) => this.tone(f, 0.06 + i * 0.1, i === 3 ? 0.45 : 0.08, "sawtooth", 0.08)); break; // (it. 3270) trompette d'arène
      case "petfest": [N.E5, N.G5, N.C6, N.E6].forEach((f, i) => this.tone(f, 0.05 + i * 0.08, 0.12, "triangle", 0.07)); break; // (it. 3318) petite fanfare légère
      case "skyforge": [N.C5, N.C5, N.G5].forEach((f, i) => this.tone(f, 0.05 + i * 0.12, 0.1, "square", 0.06)); this.noise(0.3, 0.04, 0.08, 3000, 0.6); break; // (it. 3361) coups d'enclume
      case "heralds": [N.C5, N.G5, N.C6].forEach((f, i) => this.tone(f, i * 0.14, 0.12, "triangle", 0.1)); this.tone(N.G5, 0.42, 0.4, "triangle", 0.1); break; // (it. 4079) fanfare de trompes
      case "shimmerstorm": [N.E5, N.G5, N.C6, N.E6, N.G6].forEach((f, i) => this.tone(f, 0.05 + i * 0.07, 0.16, "sine", 0.06)); break; // (it. 3734) arpège scintillant
      case "greathunt": [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => this.tone(f, 0.05 + i * 0.09, 0.14, "triangle", 0.07)); break; // (it. 3576) cor de chasse
      case "nest": for (let i = 0; i < 3; i++) this.tone(2000 + i * 300, i * 0.13, 0.08, "sine", 0.17, 1.4); break; // pépiements
      case "arcane": [N.C5, N.G5, N.C6, N.E6].forEach((f, i) => this.tone(f, i * 0.06, 0.4, "sine", 0.06, 1.2)); this.whoosh(0.1, 0.5, 600, 2400, 0.06, 4); break; // marée arcanique : arpège qui monte, souffle
      case "ward": this.tone(N.E5, 0, 0.8, "sine", 0.08, 1.5); this.tone(N.E5 * 1.01, 0, 0.8, "sine", 0.06, 1.5); this.whoosh(0, 0.6, 2000, 4000, 0.05, 3); break; // voile qui se lève
      case "goblinrush": [N.C6, N.E6, N.C6, N.G6].forEach((f, i) => this.tone(f, i * 0.07, 0.12, "square", 0.06)); break; // (it. 954) ricanements de gobelins
      case "echo": [0, 0.07].forEach((d) => { this.tone(N.G5, d, 0.12, "triangle", 0.12); this.whoosh(d, 0.15, 2500, 5000, 0.04, 3); }); break; // deux lames qui sifflent (it. 1304)
      case "spring": [N.C5, N.E5, N.G5].forEach((f, i) => this.tone(f, i * 0.1, 0.5, "sine", 0.07, 1.3)); this.tone(N.C6, 0.3, 0.9, "sine", 0.05, 1.6); break; // source qui chante (it. 1375)
      case "palemoon": [N.E5, N.D5, N.C5].forEach((f, i) => this.tone(f / 2, i * 0.12, 0.6, "sine", 0.07, 1.5)); this.whoosh(0, 0.9, 1400, 600, 0.04, 2); break; // lune qui se voile (it. 1242)
      case "starfall": [N.E6, N.C6, N.G5, N.E5].forEach((f, i) => this.tone(f * 2, i * 0.08, 0.3, "sine", 0.08)); this.whoosh(0, 0.8, 3000, 1200, 0.05, 3); break; // pluie d'étoiles qui descend
      case "bloodmoon": this.tone(N.A5 / 4, 0, 1.4, "triangle", 0.2, 0.9); this.tone(N.A5 / 4 * 1.5, 0.05, 1.2, "sine", 0.08, 0.9); this.whoosh(0.3, 1.1, 500, 900, 0.08, 1.2); break; // gong grave et hurlement lointain
      default: [N.G5, N.C6, N.G6].forEach((f, i) => this.tone(f, i * 0.06, 0.18, "triangle", 0.25)); break;
    }
  }

  /** Ambiance pendant un événement (4 fois par seconde) : discrète, aléatoire, jamais en boucle audible. */
  eventAmbience(E) {
    if (!this.enabled || !E || !this.ensure()) return;
    if ((E.goldrain || 0) > 0 && Math.random() < 0.55) { const f = COIN_SCALE[Math.floor(Math.random() * COIN_SCALE.length)] * (0.98 + Math.random() * 0.04); this.tone(f, Math.random() * 0.2, 0.1, "sine", 0.035); this.tone(f * 2.76, 0, 0.05, "sine", 0.012); }
    if ((E.wind || 0) > 0 && Math.random() < 0.12) this.whoosh(0, 1.4 + Math.random(), 250 + Math.random() * 200, 700 + Math.random() * 900, 0.2, 1.2);
    if ((E.shardfall || 0) > 0 && Math.random() < 0.15) this.tone(2600 + Math.random() * 1400, 0, 0.25, "sine", 0.025);
    if ((E.nest || 0) > 0 && Math.random() < 0.06) this.tone(2100 + Math.random() * 500, 0, 0.07, "sine", 0.03, 1.4);
  }

  /** Ambiance de la zone (demande C : « dans une zone d'eau des petits bruits de bulle… ») : quelques sons épars,
   *  tirés au hasard (4 tirages par seconde), selon le décor (météo de juice.js) ; prairies : oiseaux le jour,
   *  grillons la nuit. Bien plus bas que les effets : un fond, pas un bruit. */
  /** Bouton « Écouter » des Réglages : de quoi régler les volumes à l'oreille (une victoire avec ses pièces, un coup,
   *  puis l'ambiance de la zone actuelle par son propre curseur). */
  sample(cls, kind, night) {
    if (!this.enabled || !this.ensure()) return;
    this.hit(cls, "wolf", false);
    this.coin(5);
    setTimeout(() => { if (this.enabled) { this.last = {}; this.hit(cls, "skel", true); } }, 450);
    setTimeout(() => {
      if (!this.enabled || this.ambLevel === 0) return;
      if (!this.ambBus || this.ambBus.context !== this.ctx) { this.ambBus = this.ctx.createGain(); this.ambBus.gain.value = this.ambLevel ?? 1; this.ambBus.connect(this.out || this.master); }
      const master = this.master; this.master = this.ambBus;
      try { this.zoneSounds(kind, night, true); } finally { this.master = master; }
    }, 1000);
  }

  /** Volume propre de l'ambiance des zones (Réglages, 0 à 2 ; 1 = niveau d'origine). */
  setAmbience(level) { this.ambLevel = Math.max(0, Math.min(2, +level || 0)); if (this.ambBus) this.ambBus.gain.value = this.ambLevel; }

  zoneAmbience(kind, night) {
    if (!this.enabled || !this.ensure() || this.ambLevel === 0) return;
    // Tous les sons de l'ambiance passent par un bus à part (son curseur de volume) : on détourne « master » le temps du tirage.
    if (!this.ambBus || this.ambBus.context !== this.ctx) { this.ambBus = this.ctx.createGain(); this.ambBus.gain.value = this.ambLevel ?? 1; this.ambBus.connect(this.out || this.master); }
    const master = this.master; this.master = this.ambBus;
    try { this.zoneSounds(kind, night); } finally { this.master = master; }
  }

  zoneSounds(kind, night, force = false) {
    const r = force ? 0.001 : Math.random(), j = () => 0.9 + Math.random() * 0.2; // force : l'échantillon du bouton « Écouter »
    switch (kind) {
      case "bubble": // bulles qui remontent : petits « blop » montants, souvent en grappe
        if (r < 0.22) { const n = 1 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) this.tone(260 * j() + i * 90, i * 0.07, 0.07, "sine", 0.05, 2.6); } break;
      case "drip": // gouttes dans une grotte : « ploc » et son écho
        if (r < 0.1) { const f = 1300 * j(); this.tone(f, 0, 0.06, "sine", 0.06, 0.55); this.tone(f, 0.18, 0.06, "sine", 0.015, 0.55); } break;
      case "snow": // vent froid, long et grave
        if (r < 0.05) this.whoosh(0, 2.5 + Math.random() * 1.5, 180, 420, 0.2, 1.2); break;
      case "dust": // vent sec du désert
        if (r < 0.06) this.whoosh(0, 1.8 + Math.random(), 500, 1100, 0.16, 1.4); break;
      case "ember": // braises qui crépitent, parfois un grondement sourd
        if (r < 0.35) { const n = 1 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) this.noise(i * 0.04 + Math.random() * 0.05, 0.012, 0.09, 2500 * j(), 2); }
        if (r > 0.985) this.tone(55, 0, 1.2, "triangle", 0.08, 0.8); break;
      case "spore": // marais : coassements (nuit et jour), bulle de vase
        if (r < 0.06) { const f = 140 * j(); this.tone(f, 0, 0.09, "square", 0.025, 0.8); this.tone(f, 0.13, 0.09, "square", 0.02, 0.8); }
        else if (r > 0.97) this.tone(90 * j(), 0, 0.1, "sine", 0.06, 2); break;
      case "mote": // ruines célestes, cristal, néant : carillons lointains, lents
        if (r < 0.05) { const f = [NOTES.E6, NOTES.G6, NOTES.C6, NOTES.D6][Math.floor(Math.random() * 4)]; this.tone(f, 0, 1.4, "sine", 0.05); this.tone(f * 1.5, 0.3, 1, "sine", 0.024); } break;
      case "ash": // cryptes, mines, bastion : écho métallique lointain, battement grave
        if (r < 0.03) { this.tone(1900 * j(), 0, 0.05, "square", 0.012); this.tone(1900 * j(), 0.25, 0.05, "square", 0.006); }
        else if (r > 0.985) this.tone(70, 0, 0.6, "sine", 0.06, 0.9); break;
      case "feather": // côte, nids, tempêtes : cris d'oiseaux de mer, bourrasques
        if (r < 0.04) this.tone(1600 * j(), 0, 0.35, "triangle", 0.05, 0.65);
        else if (r > 0.96) this.whoosh(0, 1.6, 300, 900, 0.09, 1.3); break;
      default: // forêts et prairies : gazouillis le jour, grillons la nuit
        if (night) { if (r < 0.2) for (let i = 0; i < 3; i++) this.tone(4200 * j(), i * 0.05, 0.03, "sine", 0.02); }
        else if (r < (kind === "leaf" ? 0.03 : 0.018)) this.birdCall(); // ≈ toutes les 8 s en forêt, 14 s en prairie
    }
  }

  /** Chant d'oiseau (retour de Victor : trop proche du critique, trop fréquent) : un trille rapide ou un gazouillis
   *  vibré qui DESCEND (le critique, lui, est une note seule qui monte), doux. */
  birdCall() {
    const ctx = this.ctx, t0 = ctx.currentTime, base = 3000 + Math.random() * 900;
    if (Math.random() < 0.5) { // trille : 5 à 8 notes très brèves qui alternent
      const n = 5 + Math.floor(Math.random() * 4);
      for (let i = 0; i < n; i++) this.tone(base * (i % 2 ? 1.12 : 1) * (1 - i * 0.015), i * 0.045, 0.03, "sine", 0.03);
      return;
    }
    // gazouillis : une note vibrée (modulation rapide) qui glisse vers le bas, parfois répétée
    for (let k = 0; k < (Math.random() < 0.5 ? 1 : 2); k++) {
      const t = t0 + k * 0.32, o = ctx.createOscillator(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(base, t); o.frequency.exponentialRampToValueAtTime(base * 0.78, t + 0.22);
      lfo.frequency.value = 28 + Math.random() * 10; lg.gain.value = base * 0.06; lfo.connect(lg); lg.connect(o.frequency);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.03, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
      o.connect(g); g.connect(this.master); o.start(t); lfo.start(t); o.stop(t + 0.26); lfo.stop(t + 0.26);
    }
  }

  /** Pièce qui rentre dans la bourse (demande de Victor : « un son pour chaque pièce qui rentre ») : petit tintement
   *  bref et clair, un cran plus haut à chaque pièce d'une même rafale (la rafale « monte »), plus rond pour une
   *  grosse pièce. Volume bas : il y en a beaucoup. */
  coinIn(big) {
    if (!this.enabled || !this.ensure() || !this.throttle("coinIn", 28)) return;
    const now = performance.now();
    this.inStep = now - (this.inT || 0) < 450 ? Math.min((this.inStep || 0) + 1, 14) : 0;
    this.inT = now;
    const f = 1975.5 * Math.pow(2, this.inStep / 12) * (0.995 + Math.random() * 0.01), g = big ? 0.075 : 0.05;
    this.tone(f, 0, 0.07, "sine", g);
    this.tone(f * 2.76, 0, 0.035, "sine", g * 0.3);
    if (big) this.tone(f / 2, 0, 0.12, "triangle", g * 0.6);
  }

  /** Pièce (demande C de Victor : satisfaction) : un tintement métallique (fondamentale + harmonique non entière,
   *  comme une vraie pièce), qui monte d'un cran à chaque victoire enchaînée (gamme pentatonique, retombe après une
   *  pause) ; `n` pièces = petite cascade (élites, boss). */
  coin(n = 1, semis = 0) { // semis (it. 3426) : demi-tons de plus (série de victoires)
    if (!this.enabled || !this.ensure()) return;
    const up = Math.pow(2, Math.max(0, Math.min(12, semis)) / 12);
    const now = performance.now();
    this.coinStep = now - (this.coinT || 0) < 4000 ? ((this.coinStep || 0) + 1) % COIN_SCALE.length : 0;
    this.coinT = now;
    for (let i = 0; i < Math.min(n, 6); i++) {
      const f = COIN_SCALE[(this.coinStep + i) % COIN_SCALE.length] * up * (0.995 + Math.random() * 0.01), t = i * 0.055;
      this.tone(f, t, 0.16, "sine", 0.11);
      this.tone(f * 2.76, t, 0.09, "sine", 0.035); // partiel inharmonique : le « ting » du métal
      this.tone(f * 5.4, t + 0.004, 0.04, "triangle", 0.025);
    }
  }

  /** Coup du héros : timbre de son arme, modifié par la matière de l'ennemi ; plus fort et plus clair en critique. */
  hit(cls, monType, crit) {
    // (it. 2333, demande de Victor : « que le son de l'attaque respecte la vitesse de frappe, avec une limite ») un coup
    // toutes les 55 ms au plus (≈ 18 par seconde ; avant 140 ms, 7 par seconde : au-delà, les coups étaient muets) ; plus
    // la cadence est rapide, plus chaque coup est bref et doux (sinon l'enchaînement devient un mur de bruit)
    if (!this.enabled || !this.ensure()) return;
    const now = performance.now(), dt = "hit" in this.last ? now - this.last.hit : 1e9;
    if (dt < HIT_GAP_MS) return;
    this.last.hit = now;
    const fast = Math.min(1, Math.max(0, (dt - HIT_GAP_MS) / (140 - HIT_GAP_MS))); // 0 : cadence maximale, 1 : 140 ms et plus
    const w = weaponOf(cls), mat = materialOf(monType);
    const p = (mat === "soft" ? 0.72 : mat === "hard" ? 1.25 : mat === "air" ? 1.12 : 1) * (0.94 + Math.random() * 0.12) * (crit ? 1.15 : 1);
    // Variété (demande C : « très répétitif ») : volume, couleur du bruit et durée tirés à chaque coup, et l'un de trois
    // gestes par arme (coup simple, coup appuyé avec souffle, coup bref), jamais deux fois de suite le même.
    const g = (crit ? 1.35 : 1) * (0.82 + Math.random() * 0.3) * (0.6 + 0.4 * fast), c = 0.7 + Math.random() * 0.7, dl = (0.85 + Math.random() * 0.35) * (0.6 + 0.4 * fast);
    let v = Math.floor(Math.random() * 3); if (v === this.lastHitV) v = (v + 1) % 3; this.lastHitV = v;
    if (v === 1) this.noise(0, 0.05, 0.05 * g, 2600 * c, 0.8); // souffle de l'élan, avant l'impact
    const s = v === 1 ? 0.025 : 0;
    switch (w) {
      case "blade": this.noise(s, 0.045 * dl, 0.16 * g, 3200 * c, 0.9); this.tone(1400 * p * (v === 2 ? 1.2 : 1), s, 0.06 * dl, "square", 0.05 * g, 0.5); break;
      case "blunt": this.noise(s, 0.07 * dl, 0.2 * g, 700 * c, 0.8); this.tone(150 * p * (v === 2 ? 0.85 : 1), s, 0.1 * dl, "triangle", 0.3 * g, 0.55); break;
      case "spear": this.noise(s, 0.035 * dl, 0.15 * g, 2200 * c, 1); this.tone(900 * p, s, 0.05 * dl, "triangle", 0.12 * g, v === 2 ? 0.9 : 0.7); break;
      case "bow": this.tone(720 * p * (v === 2 ? 1.1 : 1), s, 0.09 * dl, "triangle", 0.16 * g, 0.5); this.noise(s + 0.02, 0.02, 0.06 * g, 4000 * c, 1.2); break;
      case "fire": this.noise(s, 0.12 * dl, 0.1 * g, 900 * c, 0.6); this.tone(220 * p, s, 0.12 * dl, "square", 0.06 * g, v === 2 ? 0.35 : 0.5); break;
      case "ice": this.tone(1800 * p, 0, 0.07, "triangle", 0.1 * g, 1.4); this.tone(2600 * p, 0.03, 0.05, "triangle", 0.06 * g); break;
      case "shadow": this.tone(320 * p, 0, 0.11, "triangle", 0.14 * g, 1.4); break;
      case "holy": this.tone(880 * p, 0, 0.1, "triangle", 0.11 * g); this.tone(1320 * p, 0.02, 0.1, "triangle", 0.07 * g); break;
      case "note": this.tone([523, 587, 659, 784][Math.floor(Math.random() * 4)] * p, 0, 0.12, "triangle", 0.13 * g); break;
    }
    // Impact selon la matière : « splotch » mou, clac sec, souffle léger.
    if (crit) this.tone(2400 * c, 0.01, 0.12, "triangle", 0.05, 1.3); // critique : un « shing » clair qui monte
    if (mat === "soft") this.tone(110 * p, 0.02, 0.08, "triangle", 0.12 * g, 0.6);
    else if (mat === "hard") this.tone(2200 * p, 0.015, 0.03, "square", 0.04 * g);
  }

  /** Motif d'une chronique (demande 31) : une ambiance par chapitre de l'histoire (fréquences en Hz). */
  chronicleMotif(cid) {
    const T = (f, at, d, type, v, sl) => this.tone(f, at, d, type, v, sl);
    switch (cid) {
      case "captive": // la cage cède, espoir : arpège majeur montant
        this.noise(1.5, 0.15, 0.25); [523, 659, 784, 1047].forEach((f, i) => T(f, 2.2 + i * 0.16, 0.5, "square", 0.12));
        [523, 659, 784].forEach((f) => T(f, 2.9, 2.2, "triangle", 0.14)); break;
      case "shards": // des éclats qui tintent en tombant
        for (let i = 0; i < 12; i++) T([1568, 1319, 1175, 1047, 1319, 1760][i % 6], 0.3 + i * 0.33, 0.3, "triangle", 0.1);
        T(262, 0.3, 4, "triangle", 0.12); T(392, 0.3, 4, "triangle", 0.08); break;
      case "rebirth": // lumière qui grandit : accord tenu qui s'ouvre
        [262, 330, 392].forEach((f, i) => T(f, 0.6 + i * 0.5, 4, "triangle", 0.13)); T(523, 2.2, 3, "triangle", 0.12); T(1047, 2.6, 2.4, "sine", 0.08); break;
      case "bastion": // tambour grave et accord mineur menaçant
        for (let i = 0; i < 6; i++) { T(70, i * 0.6, 0.25, "square", 0.22, 0.5); this.noise(i * 0.6, 0.08, 0.15); }
        [220, 262, 330].forEach((f) => T(f, 1.2, 3.2, "sawtooth", 0.07)); T(196, 3.6, 2, "sawtooth", 0.08); break;
      case "forge": // coups de marteau sur l'enclume, puis un accord qui se libère
        for (let i = 0; i < 5; i++) { this.noise(i * 0.83, 0.05, 0.3); T(1568, i * 0.83, 0.25, "square", 0.08, 0.7); T(110, i * 0.83, 0.2, "triangle", 0.25); }
        [392, 494, 587, 784].forEach((f, i) => T(f, 4.3 + i * 0.12, 1.6, "triangle", 0.13)); break;
      case "voices": // murmures cristallins, glissés et lointains
        for (let i = 0; i < 9; i++) T([1047, 1175, 1397, 1568, 1319][i % 5], 0.4 + i * 0.55, 0.9, "sine", 0.07, 1.2);
        T(196, 0.4, 5, "triangle", 0.07); T(294, 2.2, 3.5, "triangle", 0.06); break;
      case "beyond": // brume : notes lentes, flottantes, sans appui
        [392, 466, 523, 466, 349, 392].forEach((f, i) => T(f, 0.4 + i * 0.9, 1.4, "sine", 0.12)); T(196, 0.4, 5.5, "triangle", 0.08); break;
      case "crack": // le ciel se fissure : craquement, puis tintement cristallin
        this.noise(0.6, 0.9, 0.25); T(1760, 1.6, 1.6, "triangle", 0.1); T(2349, 1.9, 1.4, "triangle", 0.07);
        [523, 784, 1175].forEach((f, i) => T(f, 2.6 + i * 0.3, 2.2, "triangle", 0.12)); break;
      case "oath": // serment maudit : notes dissonantes qui descendent, puis un accord pur (le talisman)
        [880, 830, 784, 740].forEach((f, i) => T(f * 0.5, i * 0.45, 0.6, "sine", 0.1));
        [523, 659, 784].forEach((f) => T(f, 2.8, 2.4, "triangle", 0.1)); T(1568, 3.2, 1.6, "triangle", 0.06); break;
      case "threshold": // silence pesant, battement grave, deux notes sombres
        for (let i = 0; i < 5; i++) T(55, 0.5 + i * 1.1, 0.4, "sine", 0.3, 0.6);
        T(233, 2.4, 2.5, "sawtooth", 0.07); T(220, 4.2, 2.5, "sawtooth", 0.08); break;
      default: return false;
    }
    return true;
  }

  play(id, extra) {
    if (!this.enabled || !this.ensure()) return;
    if (id === "chronicle" && extra && this.chronicleMotif(extra)) return;
    switch (id) {
      case "doom": // le Briseur se montre : grondement et accords graves qui descendent
        this.noise(0, 1.2, 0.35); this.tone(220, 0.1, 0.9, "sawtooth", 0.25, 0.5); this.tone(165, 0.9, 1.1, "sawtooth", 0.25, 0.6);
        this.tone(110, 1.6, 1.6, "square", 0.22, 0.7); break;
      case "dawn": // le ciel se rallume : arpège montant puis accord tenu, et des étoiles qui tintent
        [NOTES.C5, NOTES.E5, NOTES.G5, NOTES.C6].forEach((f, i) => this.tone(f, i * 0.18, 0.5, "triangle", 0.3));
        [NOTES.C5, NOTES.E5, NOTES.G5].forEach((f) => this.tone(f, 0.8, 2.6, "triangle", 0.18));
        this.tone(NOTES.C6, 0.8, 2.6, "square", 0.08);
        for (let i = 0; i < 10; i++) this.tone([NOTES.E6, NOTES.G6, NOTES.D6, NOTES.C6][i % 4], 1.4 + i * 0.32, 0.25, "triangle", 0.12);
        [NOTES.D5, NOTES.G5, NOTES.A5, NOTES.D6].forEach((f, i) => this.tone(f, 4.8 + i * 0.18, 0.5, "triangle", 0.25));
        [NOTES.G5, NOTES.C6, NOTES.E6].forEach((f) => this.tone(f, 5.6, 3, "triangle", 0.16)); break;
      case "intro": // un ciel qui tinte, puis se brise : fracas, éclats qui tombent, accord grave
        [NOTES.G6, NOTES.E6, NOTES.C6, NOTES.E6].forEach((f, i) => this.tone(f, i * 0.3, 0.4, "triangle", 0.12));
        this.noise(1.6, 0.7, 0.4); this.tone(NOTES.C6, 1.6, 1.2, "square", 0.15, 0.25); this.tone(NOTES.G5, 1.75, 1.2, "square", 0.12, 0.25);
        [NOTES.C5, NOTES.G5].forEach((f) => this.tone(f / 2, 3, 2.5, "triangle", 0.22)); this.tone(NOTES.E5, 3.2, 2.3, "triangle", 0.14); break;
      case "credits": // générique : mélodie douce, deux phrases
        [NOTES.E5, NOTES.G5, NOTES.A5, NOTES.G5, NOTES.E5, NOTES.D5, NOTES.E5, NOTES.C5,
         NOTES.E5, NOTES.G5, NOTES.C6, NOTES.D6, NOTES.C6, NOTES.A5, NOTES.G5, NOTES.C6].forEach((f, i) => this.tone(f, i * 0.5, 0.6, "triangle", 0.2));
        [0, 2, 4, 6].forEach((b) => this.tone(NOTES.C5 / 2, b, 1.9, "triangle", 0.12)); break;
      case "freed": // serrure qui cède, puis fanfare courte
        this.noise(0.85, 0.12, 0.3); this.tone(NOTES.A5, 0.9, 0.15, "square", 0.15, 0.5); this.tone(NOTES.E5, 1.05, 0.2, "square", 0.12, 0.6);
        [NOTES.C5, NOTES.E5, NOTES.G5, NOTES.C6].forEach((f, i) => this.tone(f, 1.5 + i * 0.12, 0.35, "square", 0.18));
        [NOTES.E5, NOTES.G5, NOTES.C6].forEach((f) => this.tone(f, 2, 1.4, "triangle", 0.16)); break;
      case "chronicle": // une étoile s'allume : trois notes cristallines et une résonance
        [NOTES.G5, NOTES.C6, NOTES.E6].forEach((f, i) => this.tone(f, 0.5 + i * 0.22, 0.6, "triangle", 0.2));
        this.tone(NOTES.G6, 1.2, 1.8, "triangle", 0.1); this.tone(NOTES.C5, 0.5, 2.2, "triangle", 0.12); break;
      case "hit": if (this.throttle(id, 140)) this.noise(0, 0.05, 0.18); break;
      case "crit": if (this.throttle(id, 200)) { this.noise(0, 0.06, 0.25); this.tone(NOTES.A5, 0, 0.08, "square", 0.15, 0.6); } break;
      case "coin": if (this.throttle(id, 90)) this.coin(1); break;
      case "loot": this.tone(NOTES.C6, 0, 0.08, "triangle", 0.3); this.tone(NOTES.E6, 0.07, 0.12, "triangle", 0.3); break;
      case "legendary":
        [NOTES.C5, NOTES.E5, NOTES.G5, NOTES.C6, NOTES.E6, NOTES.G6].forEach((f, i) => this.tone(f, i * 0.08, 0.25, "square", 0.22));
        break;
      case "level": [NOTES.C5, NOTES.E5, NOTES.G5, NOTES.C6].forEach((f, i) => this.tone(f, i * 0.07, 0.14, "triangle", 0.3)); break;
      // (it. 3404) Jackpot : cascade de pièces puis accord montant
      case "jackpot": for (let i = 0; i < 12; i++) { const f = COIN_SCALE[(i * 5) % COIN_SCALE.length]; this.tone(f, i * 0.05, 0.12, "sine", 0.09); } [NOTES.C5, NOTES.E5, NOTES.G5, NOTES.C6].forEach((f, i) => this.tone(f, 0.55 + i * 0.07, 0.2, "square", 0.16)); break;
      // (it. 3527) Déferlement : un souffle qui monte (bruit filtré qui s'éclaircit) et trois notes rapides vers l'aigu ; plus long au-delà de 25
      case "surge": { const big = extra >= 25; this.noise(0, big ? 0.5 : 0.35, 0.12, 900, 0.8); this.noise(0.12, big ? 0.4 : 0.25, 0.1, 2400, 0.8);
        [NOTES.E5, NOTES.A5, NOTES.E6].concat(big ? [NOTES.G6] : []).forEach((f, i) => this.tone(f, 0.18 + i * 0.06, 0.16, "triangle", 0.24, 0.15)); break; }
      case "boss": this.tone(110, 0, 0.35, "sawtooth", 0.35, 0.4); this.noise(0, 0.2, 0.3); break;
      // (it. 3652) coup démesuré : choc sourd et souffle qui part (pulvérisé) ; anéanti : choc plus grave, souffle plus long, trois notes qui descendent
      case "smash": this.tone(70, 0, 0.12, "sine", 0.32, 0.25); this.noise(0, 0.05, 0.22, 700); this.whoosh(0.03, 0.22, 2600, 500, 0.16, 1.2); break;
      case "annihilate": this.tone(55, 0, 0.22, "sine", 0.36, 0.3); this.noise(0, 0.12, 0.26, 500); this.whoosh(0.04, 0.4, 3200, 300, 0.18, 1.2);
        [NOTES.G5, NOTES.D5, 392].forEach((f, i) => this.tone(f, 0.12 + i * 0.07, 0.14, "square", 0.1, 0.2)); break;
      // (it. 3592) objet forgé à +10 : deux coups d'enclume clairs, puis un accord qui monte
      case "forgeMax": [0, 0.16].forEach((t) => { this.noise(t, 0.06, 0.18, 3500, 0.6); this.tone(NOTES.C6, t, 0.12, "square", 0.12, 0.3); });
        [NOTES.C5, NOTES.E5, NOTES.G5, NOTES.C6].forEach((f, i) => this.tone(f, 0.34 + i * 0.07, 0.22, "triangle", 0.22, 0.2)); break;
      // (it. 1290) champion vaincu : petite fanfare montante (trois notes, plus douce que le boss et le légendaire)
      case "champion": [NOTES.G5, NOTES.C6, NOTES.E6].forEach((f, i) => this.tone(f, i * 0.09, 0.18, "triangle", 0.26)); break;
      case "smash": this.tone(80, 0, 0.3, "square", 0.4, 0.5); this.noise(0, 0.15, 0.35); break;
      // Capacités de boss : un son court et reconnaissable pour chacune (extra = id de la capacité)
      // (it. 1853) compétences des monstres (monskills.js) : un son court par compétence (extra = id)
      case "monSkill":
        if (this.throttle("ms-" + extra, 600)) switch (extra) {
          case "leap": this.tone(220, 0, 0.16, "sine", 0.14, 2.4); this.tone(140, 0.2, 0.1, "triangle", 0.12, 0.6); break; // boing, puis plat
          case "dive": this.whoosh(0, 0.3, 2600, 500, 0.12, 2); this.tone(900, 0.22, 0.06, "square", 0.08, 0.5); break; // (it. 1854) sifflement qui plonge, puis morsure
          case "spores": this.noise(0, 0.35, 0.1); this.whoosh(0, 0.4, 400, 1400, 0.08, 1); break; // (it. 1854) bouffée feutrée
          case "reassemble": [0, 0.07, 0.12, 0.2, 0.26].forEach((t, i) => this.tone(700 + (i % 2) * 260, t, 0.04, "square", 0.07)); this.tone(320, 0.5, 0.12, "triangle", 0.1, 1.6); break; // (it. 1855) os qui s'entrechoquent, puis se remettent
          case "sting": this.tone(1800, 0, 0.05, "square", 0.08, 0.6); this.noise(0.04, 0.06, 0.12); break; // (it. 1855) piqûre sèche
          case "howl": this.tone(360, 0, 0.7, "sine", 0.12, 1.7); this.tone(540, 0.05, 0.6, "sine", 0.05, 1.5); break; // (it. 1856) hurlement qui monte
          case "slam": this.tone(60, 0, 0.35, "sawtooth", 0.22, 0.5); this.noise(0, 0.2, 0.25); break; // (it. 1856) choc sourd de la pierre
          case "roots": this.tone(160, 0, 0.3, "sawtooth", 0.1, 0.8); this.noise(0.05, 0.2, 0.08); break; // (it. 1857) bois qui craque et glisse
          case "scream": this.tone(1400, 0, 0.35, "sawtooth", 0.07, 1.4); this.tone(1900, 0.03, 0.3, "square", 0.04, 1.2); break; // (it. 1857) cri strident
          case "phase": this.tone(660, 0, 0.4, "sine", 0.08, 0.6); this.tone(990, 0.04, 0.35, "sine", 0.05, 0.6); break; // (it. 1857) souffle spectral
          case "fireball": this.whoosh(0, 0.25, 600, 2200, 0.1, 1); this.noise(0.22, 0.12, 0.18); break; // (it. 1858) souffle, puis éclat
          case "swarm": [0, 0.08, 0.16].forEach((t) => this.tone(2400, t, 0.04, "square", 0.06, 0.8)); break; // (it. 1858) trois couinements-morsures
          case "web": this.whoosh(0, 0.3, 3200, 1800, 0.05, 4); this.tone(1200, 0.05, 0.15, "sine", 0.04, 0.95); break; // (it. 1858) fils tendus
          case "tombcurse": this.tone(110, 0, 0.6, "sawtooth", 0.08, 0.85); this.whoosh(0.05, 0.5, 900, 300, 0.06, 2); break; // (it. 1859) râle du tombeau
          case "boulder": this.tone(70, 0, 0.3, "triangle", 0.2, 0.6); this.tone(2600, 0.05, 0.12, "triangle", 0.06, 1.3); break; // (it. 1859) choc, cristaux de glace
          case "feathers": [0, 0.06, 0.12, 0.18].forEach((t) => this.whoosh(t, 0.08, 1800, 3400, 0.05, 3)); break; // (it. 1859) quatre plumes qui sifflent
          case "flare": this.noise(0, 0.3, 0.2); this.tone(90, 0, 0.3, "sawtooth", 0.15, 0.5); break; // (it. 1860) brasier qui éclate
          case "shell": this.tone(500, 0, 0.06, "square", 0.08); this.tone(380, 0.05, 0.08, "square", 0.08); break; // (it. 1860) carapace qui claque
          case "parry": this.tone(2200, 0, 0.12, "triangle", 0.08, 0.9); this.tone(1650, 0, 0.14, "triangle", 0.06); break; // (it. 1860) métal contre métal
          case "riposte": this.whoosh(0, 0.15, 1200, 3000, 0.08, 2); break; // (it. 1860) fente
          case "rootdeep": this.tone(130, 0, 0.5, "triangle", 0.12, 0.7); this.noise(0.1, 0.3, 0.06); break; // (it. 1860) racines qui s'enfoncent
          case "breath": this.noise(0, 0.45, 0.16); this.whoosh(0, 0.45, 500, 1600, 0.1, 1); break; // (it. 1862) souffle qui ronfle
          case "gaze": this.tone(330, 0, 0.5, "sine", 0.1, 1.02); this.tone(331.5, 0, 0.5, "sine", 0.1); break; // (it. 1862) battement hypnotique
          case "tongue": this.tone(900, 0, 0.05, "sine", 0.1, 0.4); this.tone(400, 0.06, 0.06, "sine", 0.08, 1.6); break; // (it. 1862) « slurp »
          case "strike": [0, 0.1].forEach((t) => this.whoosh(t, 0.07, 2000, 4000, 0.06, 3)); break; // (it. 1862) deux détentes
          case "pinch": this.tone(1100, 0, 0.04, "square", 0.08); this.tone(800, 0.05, 0.05, "square", 0.08); break; // (it. 1863) mandibules qui claquent
          case "charge": this.noise(0, 0.3, 0.14); this.tone(75, 0.2, 0.2, "sawtooth", 0.18, 0.6); break; // (it. 1863) galop, puis choc
          case "roar": this.tone(95, 0, 0.6, "sawtooth", 0.16, 0.7); this.noise(0, 0.5, 0.1); break; // (it. 1863) rugissement grave
          case "rage": [0, 0.12].forEach((t) => this.tone(140, t, 0.08, "triangle", 0.18)); this.tone(220, 0.26, 0.25, "sawtooth", 0.1, 1.3); break; // (it. 1863) coups sur la poitrine, cri
          case "sacrifice": this.tone(220, 0, 0.4, "sawtooth", 0.08, 0.5); this.tone(110, 0.2, 0.3, "square", 0.1, 0.7); break; // (it. 1864) incantation de sang
          case "flutter": this.tone(240, 0, 0.5, "sawtooth", 0.05, 1.2); this.tone(250, 0, 0.5, "sawtooth", 0.04, 1.1); break; // (it. 1864) bourdonnement
          case "shock": [0, 0.05, 0.1].forEach((t, i) => this.tone(1800 - i * 400, t, 0.04, "square", 0.08)); this.noise(0, 0.15, 0.1); break; // (it. 1864) grésillement
          case "ambush": this.whoosh(0, 0.25, 3000, 800, 0.05, 2); break; // (it. 1864) se fond dans le décor
          case "burrow": this.noise(0, 0.4, 0.14); this.tone(80, 0, 0.4, "triangle", 0.1, 0.6); break; // (it. 1864) terre qui s'écroule
          case "peck": this.tone(1500, 0, 0.04, "square", 0.1); this.tone(700, 0.05, 0.1, "sine", 0.06, 0.5); break; // (it. 1864) coup de bec sec
          case "chomp": this.tone(180, 0, 0.06, "square", 0.14); this.noise(0.04, 0.08, 0.16); break; // (it. 1865) couvercle qui claque
          case "pickpocket": [0, 0.06, 0.12].forEach((t, i) => this.tone(NOTES.E6 + i * 120, t, 0.05, "triangle", 0.06)); break; // (it. 1865) pièces qui tintent
          case "pollen": this.tone(1600, 0, 0.5, "sine", 0.04, 0.8); this.tone(2400, 0.1, 0.4, "sine", 0.03, 0.8); break; // (it. 1865) scintillement assoupi
          case "thrust": this.whoosh(0, 0.12, 1500, 4200, 0.08, 3); this.tone(2600, 0.1, 0.06, "triangle", 0.06); break; // (it. 1865) lame qui file
          case "bomb": this.noise(0, 0.15, 0.05); this.noise(0.25, 0.35, 0.3); this.tone(55, 0.25, 0.35, "sawtooth", 0.2, 0.5); break; // (it. 1865) mèche, puis explosion
        }
        break;
      case "bossSkill":
        if (this.throttle("bs-" + extra, 1000)) switch (extra) {
          case "enrage": this.tone(90, 0, 0.35, "sawtooth", 0.3, 0.6); this.noise(0, 0.2, 0.2); break; // grondement
          case "shell": this.tone(1200, 0, 0.08, "square", 0.12); this.tone(900, 0.06, 0.12, "square", 0.1); break; // carapace qui se ferme
          case "goldshell": [0, 0.07, 0.14].forEach((t, i) => this.tone(NOTES.C6 + i * 260, t, 0.1, "triangle", 0.08)); this.tone(1200, 0.2, 0.12, "square", 0.06); break; // (it. 4312) carapace dorée : tintement qui se ferme
          case "frost": this.tone(2200, 0, 0.1, "triangle", 0.1, 1.3); this.tone(3000, 0.05, 0.12, "triangle", 0.07); break; // cristaux
          case "mirror": this.tone(1600, 0, 0.15, "sine", 0.12); this.tone(1650, 0, 0.15, "sine", 0.1); break; // reflet qui vibre
          case "fury": this.tone(180, 0, 0.12, "sawtooth", 0.18, 1.5); break; // montée
          case "bulwark": this.noise(0, 0.12, 0.25); this.tone(140, 0, 0.18, "triangle", 0.2, 0.5); break; // pierre qui se fend
          case "curseBlocked": case "venomBlocked": this.tone(NOTES.E6, 0, 0.1, "triangle", 0.12); this.tone(NOTES.G6, 0.08, 0.16, "triangle", 0.1); break; // parade : tintement clair
          case "tenacious": this.tone(70, 0, 0.3, "sawtooth", 0.28, 2.2); this.noise(0.05, 0.15, 0.2); break; // grondement qui remonte : il se relève
          case "explode": this.noise(0, 0.25, 0.3); this.tone(70, 0, 0.3, "sawtooth", 0.22, 0.5); break; // (it. 1382) élite explosive : détonation sourde
          case "silence": this.whoosh(0, 0.4, 3000, 300, 0.1, 2); this.tone(NOTES.E5, 0.05, 0.3, "sine", 0.08, 0.5); break; // (it. 645) le son s'éteint
          case "venom": this.noise(0, 0.18, 0.12); [NOTES.E5, NOTES.C5].forEach((f, i) => this.tone(f * 1.03, 0.04 + i * 0.09, 0.16, "triangle", 0.1, 0.85)); break; // (it. 878) crachat, puis deux notes aigres
          case "curse": [NOTES.A5, NOTES.E5, NOTES.A5 / 2].forEach((f, i) => this.tone(f * 0.94, i * 0.08, 0.22, "sine", 0.14, 0.92)); break; // accord dissonant qui descend
          // (it. 1849) pouvoirs uniques : chaînes (cliquetis métallique), cendres (souffle qui s'embrase), éclipse (accord
          // grave qui s'éteint), ciel brisé (trois éclats cristallins qui tombent)
          case "chains": [0, 0.05, 0.1].forEach((t, i) => this.tone(1500 - i * 220, t, 0.06, "square", 0.08)); this.noise(0, 0.08, 0.12); break;
          case "ashes": this.whoosh(0, 0.45, 300, 2400, 0.12, 1); this.tone(110, 0.05, 0.35, "sawtooth", 0.18, 1.8); break;
          case "eclipse": [NOTES.A5 / 4, NOTES.E5 / 4].forEach((f, i) => this.tone(f, i * 0.06, 0.5, "sine", 0.18, 0.7)); break;
          case "shards": [NOTES.E6, NOTES.C6, NOTES.A5].forEach((f, i) => this.tone(f, i * 0.09, 0.14, "triangle", 0.12, 0.8)); break;
        }
        break;
      case "event": [NOTES.G5, NOTES.C6, NOTES.G6].forEach((f, i) => this.tone(f, i * 0.06, 0.18, "triangle", 0.25)); break;
      case "star": [NOTES.E6, NOTES.G6, NOTES.C6, NOTES.G6].forEach((f, i) => this.tone(f * 1.0, i * 0.05, 0.2, "sine", 0.3)); break;
      // (it. 3714) monstre chatoyant qui entre au combat : un tintement discret et aigu, trois notes qui montent (différent de l'étoile)
      case "shimmer": [NOTES.G6, NOTES.C6 * 2, NOTES.E6 * 2].forEach((f, i) => this.tone(f, i * 0.07, 0.18, "sine", 0.12)); break;
      // (it. 3756) cible de quête en vue : deux notes brèves qui montent (triangle, plus mat que le tintement des chatoyants)
      case "target": [NOTES.E5, NOTES.A5].forEach((f, i) => this.tone(f, i * 0.09, 0.12, "triangle", 0.1)); break;
      // (it. 3842) record de série de critiques : trois coups secs qui montent, puis un éclat aigu (« tac-tac-tac-ding »)
      case "critChain": [NOTES.A5, NOTES.C6, NOTES.E6].forEach((f, i) => this.tone(f, i * 0.06, 0.05, "square", 0.08)); this.tone(NOTES.A5 * 2, 0.2, 0.22, "triangle", 0.12); break;
      // (it. 3952) succès à portée : deux notes douces qui montent, en suspens (le succès lui-même a la fanfare « level »)
      case "achNear": this.tone(NOTES.E5, 0, 0.18, "sine", 0.1); this.tone(NOTES.A5, 0.12, 0.3, "sine", 0.09); break;
      // (it. 4023) Double prodige : carillon de trois notes, après le son de l'événement qui vient de commencer
      case "evCombo": [NOTES.G5, NOTES.C6, NOTES.E6].forEach((f, i) => this.tone(f, 0.5 + i * 0.09, 0.2, "sine", 0.08)); break;
      // (it. 4054) arrivée d'un Héraut : sonnerie de trompe (deux brèves, une tenue), triangle plus grave que le carillon du Double prodige
      case "herald": this.tone(NOTES.C5, 0, 0.09, "triangle", 0.1); this.tone(NOTES.C5, 0.12, 0.09, "triangle", 0.1); this.tone(NOTES.G5, 0.24, 0.42, "triangle", 0.11); break;
      case "chest": this.noise(0, 0.08, 0.2); [NOTES.C5, NOTES.G5, NOTES.C6, NOTES.E6, NOTES.G6].forEach((f, i) => this.tone(f, 0.12 + i * 0.06, 0.16, "square", 0.2)); break;
      case "codex": if (this.throttle(id, 1500)) { this.tone(NOTES.G5, 0, 0.08, "sine", 0.2); this.tone(NOTES.D6, 0.07, 0.14, "sine", 0.2); } break;
      case "ko": this.tone(330, 0, 0.5, "triangle", 0.3, 0.4); break;
      case "tab": if (this.throttle(id, 1500)) { this.tone(NOTES.A5, 0, 0.12, "sine", 0.2); this.tone(NOTES.E6, 0.1, 0.22, "sine", 0.2); } break; // onglet débloqué : doux
      case "quest": if (this.throttle(id, 1000)) { this.tone(NOTES.D6, 0, 0.08, "triangle", 0.22); this.tone(NOTES.G6, 0.07, 0.14, "triangle", 0.22); } break;
      case "record": [NOTES.C5, NOTES.G5, NOTES.C6, NOTES.E6].forEach((f, i) => this.tone(f, i * 0.09, 0.2, "triangle", 0.28)); break;
      case "ascend": [NOTES.C5, NOTES.E5, NOTES.G5, NOTES.C6, NOTES.E6, NOTES.G6, NOTES.C6 * 2].forEach((f, i) => this.tone(f, i * 0.1, 0.35, "sine", 0.25)); break;
      default: break;
    }
  }

  /** Branche les sons sur les événements du jeu. */
  bind(game) {
    game.on("heroAttack", ({ crit, iai }) => { const m = game.R.mon; this.hit(game.S.cls, m && m.type, crit || iai); });
    game.on("tap", () => this.play("hit"));
    game.on("partnerHit", () => { const m = game.R.mon; if (game.S.partner) this.hit(game.S.partner, m && m.type, false); }); // compagnon du duo
    // Victoire : le tintement de la victoire s'efface si les pièces volent vers la bourse (chacune sonne en rentrant) ;
    // il reste quand aucune pièce n'est animée (mode mini, effets réduits, bande cachée).
    // (it. 1649) Poupouce : la pluie de pièces d'un champion (avant : celle d'un monstre ordinaire)
    // (it. 3426) les pièces montent d'un demi-ton par tranche de 10 victoires d'affilée (une octave au plus)
    game.on("kill", ({ mon }) => { if (performance.now() - (this.inT || 0) > 3000) this.coin(mon.boss ? 5 : mon.champion || mon.poupouce || mon.affix === "lavish" || mon.affix === "fugitive" ? 4 : mon.elite ? 3 : 1, Math.floor(((game.R && game.R.winStreak) || 0) / 10)); if (mon.boss) this.play("boss"); else if (mon.champion || mon.affix === "fugitive") this.play("champion"); }); // (it. 3633) Fugitif attrapé à temps : la fanfare des champions
    game.on("coinIn", ({ big }) => this.coinIn(big));
    // Moments qui n'avaient pas de son (suite de la demande C) ; les plus fréquents sont limités dans le temps.
    const on = (ev, ms, fn) => game.on(ev, (p) => { if (this.enabled && this.ensure() && this.throttle("ev-" + ev, ms)) fn(p); });
    const N = NOTES;
    // (it. 1734) Poupouce arrive : un miaulement (pas par `on` : sa limite compterait chaque monstre qui apparaît)
    game.on("spawn", (m) => { if (m && m.poupouce && this.enabled && this.ensure()) this.meow(); });
    game.on("spawn", (m) => { if (m && m.shimmer) this.play("shimmer"); }); // (it. 3714)
    game.on("spawn", (m) => { if (m && m.affix === "herald") this.play("herald"); }); // (it. 4054)
    // (it. 3756) élite recherchée par une quête « Vaincre N élites X » en cours
    game.on("spawn", (m) => { if (isQuestTarget(game.S, m)) this.play("target"); });
    // (it. 3729) annonce du coffre doré garanti : le même tintement doré, avec la seconde bannière (0,9 s après le coffre)
    game.on("chest", (e) => { if (e && e.nextGolden) setTimeout(() => this.play("shimmer"), 900); });
    on("dodge", 400, () => this.whoosh(0, 0.18, 900, 2600, 0.25, 1.5)); // esquive : souffle bref qui monte
    on("bossDodge", 400, () => this.whoosh(0, 0.18, 2200, 800, 0.2, 1.5)); // le boss esquive : souffle qui descend
    on("riposte", 300, () => { this.tone(2900, 0, 0.05, "square", 0.04); this.tone(1900, 0.02, 0.12, "triangle", 0.08, 0.9); }); // parade : clac métallique
    on("telegraph", 500, () => { this.tone(N.A5, 0, 0.07, "square", 0.07); this.tone(N.A5, 0.12, 0.07, "square", 0.07); }); // le boss prépare un coup : deux bips
    on("potion", 800, () => { for (let i = 0; i < 3; i++) this.tone(320 + i * 90, i * 0.08, 0.07, "sine", 0.12, 1.8); }); // potion : glouglou qui monte
    on("secondWind", 1000, () => { this.tone(60, 0, 0.12, "sine", 0.3); this.tone(60, 0.22, 0.12, "sine", 0.3); [N.C5, N.G5, N.C6].forEach((f, i) => this.tone(f, 0.45 + i * 0.07, 0.25, "triangle", 0.1)); }); // cœur qui bat, puis élan
    on("respawn", 1000, () => [N.C5, N.E5, N.G5].forEach((f, i) => this.tone(f, i * 0.09, 0.2, "sine", 0.09))); // le héros se relève
    on("egg", 1000, () => { this.noise(0, 0.03, 0.12, 3000, 2); this.noise(0.08, 0.03, 0.1, 3400, 2); [N.E6, N.G6].forEach((f, i) => this.tone(f, 0.18 + i * 0.08, 0.18, "sine", 0.1)); }); // coquille, puis surprise
    on("shardDrop", 300, () => { this.tone(N.E6 * 1.5, 0, 0.35, "sine", 0.07); this.tone(N.E6 * 2.25, 0.05, 0.3, "sine", 0.03); }); // éclat d'étoile
    on("petLevel", 1000, () => [N.G5, N.C6, N.E6].forEach((f, i) => this.tone(f, i * 0.06, 0.12, "triangle", 0.12))); // le familier grandit
    on("petMax", 1000, () => [N.G5, N.C6, N.E6, N.G6, N.C6 * 2].forEach((f, i) => this.tone(f, 0.25 + i * 0.07, i === 4 ? 0.4 : 0.14, "triangle", 0.1))); // (it. 4105) niveau maximum : l'arpège continue, après celui du niveau
    on("weeklyHalf", 1000, () => [N.E5, N.A5].forEach((f, i) => this.tone(f, 0.12 + i * 0.09, 0.16, "triangle", 0.07))); // (it. 4266) mi-chemin : deux notes
    on("weeklyNear", 1000, () => [N.E5, N.A5, N.C6].forEach((f, i) => this.tone(f, 0.12 + i * 0.09, 0.16, "triangle", 0.07))); // (it. 4406) presque : trois notes
    on("weeklyNew", 1000, () => [N.C5, N.G5, N.C6].forEach((f, i) => this.tone(f, 0.12 + i * 0.08, i === 2 ? 0.3 : 0.14, "triangle", 0.07))); // (it. 4266) nouveau défi : trois notes
    on("weeklyDone", 1000, () => [N.C5, N.E5, N.G5, N.C6, N.E6, N.G6].forEach((f, i) => this.tone(f, 0.22 + i * 0.08, i === 5 ? 0.5 : 0.14, "triangle", 0.1))); // (it. 4220) défi de la semaine : montée de six notes
    on("transmute", 600, () => { this.whoosh(0, 0.5, 600, 3000, 0.15, 3); [N.C6, N.E6, N.G6].forEach((f, i) => this.tone(f, 0.35 + i * 0.05, 0.2, "sine", 0.07)); }); // tourbillon magique
    on("daily", 3000, () => [N.C5, N.E5, N.G5, N.C6, N.G5, N.C6].forEach((f, i) => this.tone(f, i * 0.08, 0.16, "triangle", 0.12))); // récompense du jour
    // Gestion (satisfaction, demande C) : équiper cliquette (plus brillant pour un objet rare), vendre fait tinter
    // l'or ; la vente groupée (aussi automatique) au plus toutes les 5 s, discrète.
    on("equipped", 120, ({ r = 0 }) => { this.noise(0, 0.05, 0.12, 2400, 1.5); this.tone(180, 0, 0.09, "triangle", 0.18, 0.7); this.tone(1200 + r * 260, 0.03, 0.12, "triangle", 0.05 + r * 0.012); });
    on("soldOne", 150, () => this.coin(2));
    on("sold", 5000, ({ n = 0 }) => { if (n > 0) this.coin(Math.min(4, 1 + Math.floor(n / 3))); });
    // Achat (toute dépense passe par pay) : « tchic » de caisse, deux pièces qui descendent ; point de talent ou de
    // compétence : petit déclic qui monte. Limités : les achats et points automatiques ne crépitent pas.
    on("spent", 250, () => { this.noise(0, 0.03, 0.1, 3500, 2); this.tone(NOTES.G6, 0.02, 0.08, "sine", 0.07); this.tone(NOTES.D6, 0.08, 0.12, "sine", 0.06); });
    on("learned", 90, ({ skill }) => { const f = skill ? NOTES.A5 : NOTES.E5; this.tone(f, 0, 0.06, "triangle", 0.1); this.tone(f * 1.5, 0.05, 0.1, "triangle", 0.08); });
    // Sorts (demande D) : chacun sa signature (limités : 150 ms entre deux sorts identiques).
    on("spell", 150, ({ tpl }) => this.spellSound(tpl));
    on("pierced", 300, () => this.pierceSound());
    on("droneShot", 400, () => this.droneSound());
    on("relic", 1000, () => this.relicSound());
    on("relicReplay", 1000, () => this.relicSound()); // ▶ des chroniques : la scène revue garde son carillon (it. 632)
    // relique renforcée (it. 609) : court carillon montant
    on("relicUp", 1000, () => [440, NOTES.E5, NOTES.A5, NOTES.E6].forEach((f, i) => this.tone(f, i * 0.12, 0.35, "triangle", 0.18)));
    on("spellLearned", 500, () => [NOTES.E5, NOTES.A5, NOTES.E6].forEach((f, i) => this.tone(f, i * 0.07, 0.25, "triangle", 0.1)));
    on("flee", 1000, () => [N.G5, N.E5, N.C5].forEach((f, i) => this.tone(f * 1.2, i * 0.07, 0.1, "square", 0.05))); // le gobelin s'échappe : petite moquerie qui descend
    game.on("loot", ({ item }) => { if (item.r >= 4) this.play("legendary"); else if (item.r >= 2) this.play("loot"); });
    game.on("levelUp", ({ lvl } = {}) => this.play(lvl && lvl % 100 === 0 ? "legendary" : "level")); // (it. 3430) niveau 100, 200… : la fanfare
    game.on("unlock", () => this.play("chest"));
    game.on("smash", () => this.play("smash"));
    game.on("bossSkill", ({ id }) => { if (id !== "smash") this.play("bossSkill", id); }); // smash a déjà son coup
    game.on("monSkill", ({ id, phase }) => { if (phase === "go") this.play("monSkill", id); }); // (it. 1853)
    game.on("event", ({ id }) => { if (this.enabled && this.ensure()) this.eventSound(id); });
    game.on("eventCombo", () => this.play("evCombo")); // (it. 4023)
    // Étoile filante : sifflement qui descend à son passage ; petite chute de deux notes si elle s'échappe.
    game.on("star", () => { if (this.enabled && this.ensure()) { this.whoosh(0, 0.9, 5000, 1500, 0.35, 4); this.tone(NOTES.E6 * 2, 0, 0.5, "sine", 0.08, 0.5); } });
    game.on("starMissed", () => { if (this.enabled && this.ensure()) { this.tone(NOTES.E6, 0, 0.15, "sine", 0.06); this.tone(NOTES.C6, 0.12, 0.25, "sine", 0.05); } });
    clearInterval(this.ambT);
    this.ambT = setInterval(() => {
      if (document.hidden) return;
      this.eventAmbience(game.R && game.R.events);
      const z = game.zoneDef && game.zoneDef(), S = game.S;
      if (z && S.settings.zoneAmbience !== false) {
        const h = new Date().getHours(), night = S.settings.dayNight !== false && (h >= 21 || h < 6);
        this.zoneAmbience(WEATHER[z.src || z.name] || null, night);
      }
    }, 250);
    game.on("feather", () => this.play("event"));
    game.on("starCaught", () => { this.play("star"); this.coin(4); }); // attrapée : l'étoile tinte, puis l'or tombe
    game.on("nuggetCaught", ({ big } = {}) => { this.coin(6); if (big) this.play("jackpot"); }); // (it. 3469) grosse pépite : le son du jackpot en plus // (it. 3437) pépite ramassée : une poignée de pièces
    game.on("nugget", () => { if (this.enabled && this.ensure()) this.tone(NOTES.G6, 0, 0.08, "sine", 0.05); }); // un petit « ting » : elle brille
    // (it. 3664) coffre doré : le son du coffre, puis la cascade du jackpot
    game.on("chest", ({ golden } = {}) => { this.play("chest"); if (golden) this.play("jackpot"); });
    game.on("chestOpen", () => this.play("chest")); // (it. 1604) coffre ouvert sous les yeux (boutique, quête)
    game.on("expedition", () => this.play("loot"));
    game.on("codex", () => this.play("codex"));
    game.on("bestiaryTier", () => this.play("codex")); // (it. 3506) palier du Bestiaire
    game.on("powerNew", () => this.play("codex")); // (it. 3538) nouveau pouvoir légendaire
    game.on("guildRank", () => this.play("legendary")); // (it. 3539) rang de guilde
    game.on("codexSlot", () => this.play("legendary")); // (it. 3543) emplacement complet dans la collection
    game.on("heroDown", () => this.play("ko"));
    // Moments marquants qui n'avaient pas de son
    game.on("cinematic", ({ kind, id }) => { if (kind === "intro" || kind === "credits" || kind === "chronicle" || kind === "freed") this.play(kind, id); });
    game.on("starbreaker", ({ first }) => this.play(first ? "dawn" : "legendary"));
    game.on("zoneUp", ({ zone, record }) => {
      // Arrivée chez le Briseur d'Étoiles (zone 200) : grondement ; grand palier : fanfare ; record : petit son.
      if (record) this.play(zone === 200 ? "doom" : zone % 50 === 0 ? "legendary" : "record");
    });
    game.on("ascend", () => this.play("ascend"));
    game.on("setBonus", () => this.play("level"));
    game.on("bossNemesis", () => this.play("legendary"));
    game.on("jackpot", () => this.play("jackpot")); // (it. 3404)
    game.on("perfectItem", () => this.play("legendary")); // (it. 3458) objet parfait
    game.on("hitRecord", () => this.play("level")); // (it. 3409) record de coup
    game.on("streakRecord", () => this.play("level")); // (it. 4386) record de série
    game.on("perfectBoss", () => this.coin(4, 7));
    game.on("goldShellMax", () => this.coin(6, 5)); // (it. 4326) filon épuisé : une poignée de pièces
    game.on("goldShellHit", () => { if (this.throttle("gsh", 180)) this.coin(1, 4); }); // (it. 4312) Carapace dorée : une pièce par coup (pas plus de 5 par seconde) // (it. 4302) victoire parfaite sur un boss : une poignée de pièces, plus aiguë
    game.on("critChain", () => this.play("critChain")); // (it. 3814) record de série de critiques ; (it. 3842) son propre
    game.on("killStep", () => this.play("level")); // (it. 3464) victoire ronde
    game.on("streak", ({ n }) => this.play(n >= 100 ? "level" : "champion")); // (it. 3406) palier d'une série de victoires
    game.on("forgeMax", () => this.play("forgeMax")); // (it. 3592)
    game.on("shimmer", () => this.play("jackpot")); // (it. 3686) monstre chatoyant vaincu
    // (it. 3652) coup démesuré : « pulvérisé » 0,6 s au plus souvent (un déferlement en enchaîne), « anéanti » toujours
    game.on("kill", ({ smash }) => { if (smash === 2) this.play("annihilate"); else if (smash && this.throttle("smash", 600)) this.play("smash"); });
    game.on("surgeEnd", ({ record }) => { if (record) this.play("surge", 25); }); // (it. 3593) record de déferlement battu : le son des grands paliers
    game.on("surge", ({ n }) => this.play("surge", n)); // (it. 3490) déferlement ; (it. 3527) son propre
    game.on("caughtUp", () => this.play("level")); // (it. 3498) course précédente rattrapée
    game.on("goldStep", () => this.play("level")); // (it. 3516) or total : puissance de 10
    game.on("firstKill", () => this.play("level")); // (it. 3548) toute première victoire
    game.on("questDone", () => this.play("quest"));
  }
}
