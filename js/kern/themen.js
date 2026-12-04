// Themen (Spielwelten): Bauernhof, Winter, …
// Ein Thema bündelt das mitgelieferte Aufgabenpaket, die Tiere, die als Belohnung
// einziehen, und das Aussehen (CSS: html[data-thema="…"]).
// Reine Daten – kein DOM, damit Tools und Unit-Tests sie auch benutzen können.

export const THEMEN = Object.freeze([
  Object.freeze({
    id: "bauernhof",
    name: "Bauernhof",
    titel: "Pronomen-Bauernhof",
    datei: "beispielpaket.json",
    ort: "Mein Bauernhof",            // Belohnungs-Ort (#/hof)
    fest: "Hoffest",                  // Makro-Belohnung
    haus: "scheune",                  // Icon für den Ort (ICON[haus])
    vorschau: ["hund", "katze", "pferd"],
    tiere: Object.freeze(["hund", "katze", "pferd", "ente", "hase", "kuh", "schwein", "esel", "schaf"]),
    ehrenplatz: true,                 // Goldhuhn-Platz für den Lehrerin-Stempel
  }),
  Object.freeze({
    id: "winter",
    name: "Winter",
    titel: "Pronomen-Winter",
    datei: "winterpaket.json",
    ort: "Mein Winterland",
    fest: "Winterfest",
    haus: "huette",
    vorschau: ["pinguin", "eule", "rentier"],
    tiere: Object.freeze(["pinguin", "eule", "rentier", "fuchs", "maus", "eichhoernchen", "eisbaer", "robbe", "reh"]),
    ehrenplatz: false,
  }),
]);

export const STANDARD_THEMA = THEMEN[0].id;

/** Thema zu einer Kennung – unbekannt → Bauernhof (nie ein Absturz). */
export function themaVon(id) {
  return THEMEN.find((t) => t.id === id) ?? THEMEN[0];
}

/** Ist die Kennung ein mitgeliefertes Themen-Paket (schreibgeschützt)? */
export const istThemenPaket = (id) => THEMEN.some((t) => t.id === id);
