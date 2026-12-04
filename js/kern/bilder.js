// Bilder für Nomen: eingebaute Tiere, feste Emoji-Auswahl, eigene Fotos.
// Reine Logik ohne DOM.

/** Eingebaute SVG-Bilder (js/ui/svg/tiere.js – ein Unit-Test hält beide Listen gleich).
 *  Bauernhof-Tiere, dann die Winter-Welt (Tiere und Gegenstände). */
export const TIERE = Object.freeze(["hund", "hase", "katze", "pferd", "kuh", "ente", "schwein", "schaf", "esel",
  "pinguin", "eisbaer", "fuchs", "eule", "robbe", "maus", "rentier", "reh", "eichhoernchen",
  "schneemann", "schlitten", "muetze", "geschenk", "kerze", "iglu"]);

/**
 * Geprüfte Emoji-Auswahl: KEINE blauen, roten oder grünen Emojis (die Farben sind für
 * der/er, die/sie, das/es reserviert). Mit Wort + Artikel, damit „die Maus“ das Bild vorschlägt.
 */
export const EMOJIS = Object.freeze([
  ["🐹", "der", "Hamster"], ["🐻", "der", "Bär"],
  ["🐼", "der", "Panda"], ["🐨", "der", "Koala"], ["🐯", "der", "Tiger"], ["🦁", "der", "Löwe"],
  ["🐵", "der", "Affe"], ["🐤", "das", "Küken"], ["🐺", "der", "Wolf"],
  ["🦔", "der", "Igel"], ["🐝", "die", "Biene"], ["🐘", "der", "Elefant"],
  ["🦒", "die", "Giraffe"], ["🦓", "das", "Zebra"], ["🐪", "das", "Kamel"], ["🦘", "das", "Känguru"],
  ["🦙", "das", "Lama"], ["🐐", "die", "Ziege"], ["🦌", "der", "Hirsch"], ["🦦", "der", "Otter"],
  ["🦫", "der", "Biber"], ["🦩", "der", "Flamingo"],
  ["🦄", "das", "Einhorn"], ["🍌", "die", "Banane"], ["🍞", "das", "Brot"], ["🧀", "der", "Käse"],
  ["🥚", "das", "Ei"], ["🍯", "der", "Honig"], ["🍪", "der", "Keks"], ["🥨", "die", "Brezel"],
  ["🍦", "das", "Eis"], ["⭐", "der", "Stern"], ["☀️", "die", "Sonne"], ["🌙", "der", "Mond"],
  ["🧸", "der", "Teddy"], ["⚽", "der", "Ball"], ["👑", "die", "Krone"], ["🔑", "der", "Schlüssel"],
].map(([zeichen, artikel, wort]) => Object.freeze({ zeichen, artikel, wort })));

const EMOJI_ZEICHEN = new Set(EMOJIS.map((e) => e.zeichen));
export const istErlaubtesEmoji = (z) => EMOJI_ZEICHEN.has(z);
export const istEigeneBildId = (id) => typeof id === "string" && /^bild-[0-9a-f]{6,}$/.test(id);

/** Passendes Bild zum Wort vorschlagen (Tier oder Emoji), sonst null */
export function bildVorschlag(wort) {
  const w = String(wort ?? "").trim().toLowerCase();
  if (!w) return null;
  const schluessel = w.replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");
  if (TIERE.includes(schluessel)) return { quelle: "tier", wert: schluessel };
  const e = EMOJIS.find((x) => x.wort.toLowerCase() === w);
  return e ? { quelle: "emoji", wert: e.zeichen } : null;
}

/** Fehlermeldung für ein Bild, sonst null */
export function pruefeBild(bild, wort = "") {
  if (bild == null) return null;
  const bei = wort ? ` bei „${wort}“` : "";
  if (typeof bild !== "object") return `Bild${bei} ist unbekannt`;
  if (bild.quelle === "tier") return TIERE.includes(bild.wert) ? null : `Tierbild${bei} ist unbekannt`;
  if (bild.quelle === "emoji") return istErlaubtesEmoji(bild.wert) ? null : `Bild${bei} ist nicht aus der Bilder-Auswahl`;
  if (bild.quelle === "eigen") return istEigeneBildId(bild.wert) ? null : `Eigenes Bild${bei} fehlt`;
  return `Bild${bei} ist unbekannt`;
}

/** Alle IDs eigener Bilder in einem Paket/einer Aufgabe (zum Vorladen) */
export function eigeneBildIds(objekt) {
  const ids = new Set();
  const lauf = (x) => {
    if (!x || typeof x !== "object") return;
    if (Array.isArray(x)) return x.forEach(lauf);
    if (x.quelle === "eigen" && istEigeneBildId(x.wert)) ids.add(x.wert);
    Object.values(x).forEach(lauf);
  };
  lauf(objekt);
  return [...ids];
}
