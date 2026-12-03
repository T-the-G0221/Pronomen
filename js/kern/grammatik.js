// Grammatik-Grundlagen. Das Pronomen wird IMMER aus dem Artikel abgeleitet.

export const ARTIKEL = Object.freeze({ der: "er", die: "sie", das: "es" });
export const PRONOMEN = Object.freeze(["er", "sie", "es"]);
export const SYMBOL = Object.freeze({ er: "▲", sie: "●", es: "■" });

/** der → er, die → sie, das → es; sonst null */
export function pronomenVon(artikel) {
  if (typeof artikel !== "string") return null;
  return ARTIKEL[artikel.trim().toLowerCase()] ?? null;
}

export function istPronomen(wort) {
  return typeof wort === "string" && PRONOMEN.includes(wort.toLowerCase());
}

export function gross(wort) {
  return wort ? wort.charAt(0).toUpperCase() + wort.slice(1) : wort;
}

/** Schreibt `wort` so groß/klein wie `vorbild` (erster Buchstabe). */
export function wieVorbild(wort, vorbild) {
  return vorbild && vorbild.charAt(0) === vorbild.charAt(0).toUpperCase() && /\p{L}/u.test(vorbild.charAt(0))
    ? gross(wort)
    : wort.toLowerCase();
}

/** CSS-Klasse für die Grammatik-Farbe, z. B. "g-er" */
export function farbklasse(pronomen) {
  return PRONOMEN.includes(pronomen) ? `g-${pronomen}` : "";
}

/**
 * Zerlegt eine Eingabe wie „die Ente“.
 * @returns {{ok:true, artikel:string, wort:string, pronomen:string} | {ok:false, fehler:string, meldung:string}}
 */
export function zerlegeNomen(eingabe) {
  const text = (eingabe ?? "").trim().replace(/\s+/g, " ");
  if (!text) return { ok: false, fehler: "leer", meldung: "Bitte ein Wort mit der, die oder das eingeben, z. B. „die Ente“." };
  const teile = text.split(" ");
  if (teile.length === 1) {
    return { ok: false, fehler: "artikel-fehlt", meldung: `Bei „${text}“ fehlt der, die oder das. Beispiel: „die Ente“.` };
  }
  const [artikel, ...rest] = teile;
  const pronomen = pronomenVon(artikel);
  if (!pronomen) {
    return { ok: false, fehler: "artikel-unbekannt", meldung: `„${artikel}“ ist kein der, die oder das. Beispiel: „die Ente“.` };
  }
  const wort = rest.join(" ");
  return { ok: true, artikel: artikel.toLowerCase(), wort: gross(wort), pronomen };
}
