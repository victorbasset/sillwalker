// Mise en forme des nombres et du texte, selon la langue choisie.
import { PCT_STATS } from "./data.js";
import { getLang, t as tx } from "../i18n/index.js";

export const NB = "\u00a0"; // espace insécable (it. 949 : c'était une espace ordinaire, « 107 % » se coupait ; U+202F absente des polices pixel)

// Séparateurs propres à chaque langue : décimale, et espace avant k / M / %.
const LOCALE = { fr: "fr-FR", en: "en-US", es: "es-ES", pt: "pt-BR", de: "de-DE", pl: "pl-PL", ru: "ru-RU", zh: "zh-CN", ja: "ja-JP", ko: "ko-KR" };
const COMMA = new Set(["fr", "es", "pt", "de", "pl", "ru"]);
const SPACED = new Set(["fr", "es", "pt", "de", "pl", "ru"]);
const BIG = { fr: "Md", es: "mil M", pt: "B", de: "Mrd", pl: "mld", ru: "млрд" }; // milliard (en, zh, ja, ko : B)

export const dec = (s) => (COMMA.has(getLang()) ? s.replace(".", ",") : s);
/** (it. 1002) Entier avec le séparateur des milliers de la langue ; l'espace fine U+202F du français (absente de toutes
    les polices pixel du jeu : rendue par une police de secours) devient l'insécable ordinaire. */
export const locInt = (n, L = getLang()) => n.toLocaleString(LOCALE[L] || "en-US").replace(/\u202f/g, NB);
export const unit = (u) => (SPACED.has(getLang()) ? NB : "") + u;

/** Grands nombres au-delà du millier de milliards (abréviations habituelles des jeux idle), puis notation scientifique.
    (it. 2972) prolongés de Ud (1e36) à Vg (1e63) : en une semaine de jeu, l'or d'une course atteint ≈ 2e39 (simulation, zone 353) et
    s'affichait « 1.97e39 » dans la bande et le mode mini ; la notation scientifique ne reprend qu'à 1e66 (TOP). */
const HUGE = [[1e63, "Vg"], [1e60, "Nod"], [1e57, "Ocd"], [1e54, "Spd"], [1e51, "Sxd"], [1e48, "Qid"], [1e45, "Qad"], [1e42, "Td"], [1e39, "Dd"], [1e36, "Ud"], [1e33, "Dc"], [1e30, "No"], [1e27, "Oc"], [1e24, "Sp"], [1e21, "Sx"], [1e18, "Qi"], [1e15, "Qa"], [1e12, "T"]];
const TOP = 1e66;
const sci = (n) => { const e = Math.floor(Math.log10(n)); return dec((n / 10 ** e).toFixed(2)) + "e" + e; };

/** (it. 872) Paliers d'abréviation, du plus grand au plus petit (k compris). */
const steps = (L) => [...HUGE, [1e9, BIG[L] || "B"], [1e6, "M"], [1e3, "k"]];
/** (it. 872) Un arrondi qui atteint 1000 passe au palier supérieur : « 1,00 M » et non « 1000 k » (999 999 d'or),
    « 1,00 Md » et non « 1000,00 M ». Au-delà du dernier palier : notation scientifique. */
const bump = (L, i) => (i > 0 ? dec("1.00") + unit(steps(L)[i - 1][1]) : sci(TOP));

export function fmt(n) {
  n = Math.floor(n);
  const L = getLang();
  if (!Number.isFinite(n)) return "∞";
  if (n >= TOP) return sci(n);
  const st = steps(L);
  for (let i = 0; i < st.length - 1; i++) {
    const [v, u] = st[i];
    if (n < v) continue;
    const s = (n / v).toFixed(2);
    return Number(s) >= 1000 ? bump(L, i) : dec(s) + unit(u);
  }
  if (n >= 1e4) { const r = Math.round(n / 1e3); return r >= 1000 ? bump(L, st.length - 1) : r + unit("k"); }
  return locInt(n, L);
}

/** (it. 872) Entier complet avec le séparateur des milliers de la langue (« 24 191 », « 24,191 »). */
export const fmtFull = (n) => locInt(Math.round(n), getLang());

/** Format court à 3 chiffres significatifs (mode mini) : 228 M, 1,23 Md, 45,6 k. */
export function fmtShort(n) {
  n = Math.floor(n);
  const L = getLang();
  if (!Number.isFinite(n)) return "∞";
  if (n >= TOP) return sci(n);
  const st = steps(L);
  for (let i = 0; i < st.length; i++) {
    const [v, u] = st[i];
    if (n < v) continue;
    const x = n / v;
    if (x >= 99.95 && Math.round(x) >= 1000) return bump(L, i);
    return dec(x >= 99.95 ? String(Math.round(x)) : x.toFixed(x >= 9.995 ? 1 : 2)) + unit(u);
  }
  return String(n);
}

/** Liste « a, b et c » dans la langue choisie. */
export const listJoin = (arr) => { try { return new Intl.ListFormat(LOCALE[getLang()] || "en-US", { type: "conjunction" }).format(arr); } catch { return arr.join(", "); } };

/** Pourcentage : « 12,5 % » en français, « 12.5% » en anglais. */
/** Unités de durée traduites (« 3 h », « 12 min », « 40 s » ; ч / мин / с en russe…). */
export const uH = (n) => tx("{0} h", { 0: n }), uMin = (n) => tx("{0} min", { 0: n }), uS = (n) => tx("{0} s", { 0: n });
/** (it. 2786-2787) Compte à rebours (secondes) : « 7 h 59 », « 12 min 05 » en français ; ailleurs, chaque nombre garde son unité
    (« 7 Std. 59 » ou « 7 時間 59 » laissaient le second nombre sans unité) : « 7 Std. 59 Min. », « 12 Min. 5 s ». */
export const countdown = (sec) => {
  const s = Math.max(0, Math.ceil(sec)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), fr = getLang() === "fr";
  return h ? `${uH(h)} ${fr ? String(m).padStart(2, "0") : uMin(m)}` : `${uMin(m)} ${fr ? String(s % 60).padStart(2, "0") : uS(s % 60)}`;
};
/** Durée lisible : « 40 s », « 12 min », « 3 h 5 min ». */
export const durText = (sec) => {
  sec = Math.max(0, Math.round(sec || 0));
  if (sec < 60) return uS(sec);
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60);
  // (it. 844) « 8 h » plutôt que « 8 h 0 min » (absence au plafond, chaque matin)
  return h ? (m ? uH(h) + " " + uMin(m) : uH(h)) : uMin(m);
};
export const pct = (v) => dec(String(Math.round(v * 10) / 10)) + unit("%");

export function fmtStat(k, v) {
  return PCT_STATS[k] ? pct(v) : Math.round(v).toString();
}

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/** (it. 2788, 2806) Événement en cours dans la pastille de gauche de la bande : « Nom 30 s », ou « ⏳ 30 s » si la place manque
    (measure : largeur d'un texte en px ; avail : place restante). Pure, testée dans test-logic. */
export const eventHudText = (name, secsText, measure, avail) => {
  const full = `${name} ${secsText}`;
  return measure(full) <= avail ? full : `⏳ ${secsText}`;
};

/** (it. 3516) Nombre rond (puissance de 10) sans décimales inutiles : « 1 T » et non « 1,00 T » (au-delà du million). */
export const fmtRound = (n) => (n >= 1e6 ? fmt(n).replace(/[.,]0+(?=[^0-9]*$)/, "") : fmt(n));
