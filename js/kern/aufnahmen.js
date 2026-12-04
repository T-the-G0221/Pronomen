// Fertige Vorlese-Aufnahmen (MP3 in /audio), Satz für Satz.
// Ein Text wird in Sätze zerlegt; jeder Satz hat (vielleicht) eine Aufnahme, deren Dateiname
// aus dem Satz berechnet wird. So passen zusammengesetzte Ansagen („Super! Der Hund – er!“)
// zu Aufnahmen einzelner Sätze. Rein (ohne DOM), damit App und Werkzeuge es teilen.

/** Leerraum vereinheitlichen, damit gleicher Text immer gleich aussieht. */
export const normalisiere = (text) => String(text ?? "").replace(/\s+/g, " ").trim();

/**
 * Zerlegt einen Vorlese-Text in Sätze (nach . ! ?, auch mit Anführungszeichen dahinter).
 * „…“ trennt nicht: Im Lückentext steht es für eine Lücke mitten im Satz.
 * Abkürzungen aus einem Buchstaben („z. B.“) trennen auch nicht.
 * @returns {string[]}
 */
export function saetzeZumVorlesen(text) {
  return normalisiere(text).split(/(?<=[.!?][“”"»«]?)(?<!(?:^|[\s(])\p{L}\.) /u).map((s) => s.trim()).filter(Boolean);
}

/** cyrb53: kurzer, stabiler Hash ohne Krypto-API (läuft synchron in Browser und Node). */
function cyrb53(str, seed = 0) {
  let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, "0") + (h1 >>> 0).toString(16).padStart(8, "0");
}

/** Dateiname (ohne Ordner) der Aufnahme eines Satzes, z. B. „3f2a…c1.mp3“. */
export const dateiname = (satz) => `${cyrb53(normalisiere(satz))}.mp3`;

/**
 * Liefert die Aufnahmen für einen Text – aber nur, wenn es für JEDEN Satz eine gibt.
 * Sonst null: Dann liest die Gerätestimme den ganzen Text (kein Stimmen-Mix mitten im Text).
 * @param {string} text
 * @param {{dateien?: Record<string,string>}|null} index Inhalt von audio/index.json
 * @returns {string[]|null} Pfade wie „audio/3f2a….mp3“
 */
export function aufnahmenFuer(text, index) {
  const vorhanden = index?.dateien;
  if (!vorhanden) return null;
  const saetze = saetzeZumVorlesen(text);
  if (!saetze.length) return null;
  const pfade = [];
  for (const s of saetze) {
    const d = dateiname(s);
    if (!(d in vorhanden)) return null;
    pfade.push(`audio/${d}`);
  }
  return pfade;
}
