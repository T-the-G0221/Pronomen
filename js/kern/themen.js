// Themen (Spielwelten): Bauernhof, Winter, …
// Ein Thema bündelt das mitgelieferte Aufgabenpaket, die Belohnungen (Tiere und – wie im
// Winter – auch Gegenstände) und das Aussehen (CSS: html[data-thema="…"]).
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
    // Wörter für Ansagen: „Welches Tier …“ (Bild) / „… das Tier davor“ (Text)
    sprache: Object.freeze({ bild: "Tier", wort: "Tier", einzahl: "Tier", mehrzahl: "Tiere",
      neu: "Ein neues Tier zieht ein!", leer: "Noch ist es leer hier. Löse Aufgaben – dann ziehen Tiere ein!" }),
  }),
  Object.freeze({
    id: "winter",
    name: "Winter",
    titel: "Pronomen-Winter",
    datei: "winterpaket.json",
    ort: "Mein Winterland",
    fest: "Winterfest",
    haus: "huette",
    vorschau: ["pinguin", "schneemann", "eule"],
    // Belohnungen in der Reihenfolge, in der sie ins Winterland kommen: Tiere UND Gegenstände
    tiere: Object.freeze(["pinguin", "schneemann", "eule", "muetze", "rentier", "geschenk", "eisbaer", "kerze", "iglu"]),
    ehrenplatz: false,
    sprache: Object.freeze({ bild: "Bild", wort: "Wort", einzahl: "Ding", mehrzahl: "Dinge",
      neu: "Etwas Neues kommt ins Winterland!", leer: "Noch ist es leer hier. Löse Aufgaben – dann kommt Neues ins Winterland!" }),
  }),
]);

export const STANDARD_THEMA = THEMEN[0].id;

/** Thema zu einer Kennung – unbekannt → Bauernhof (nie ein Absturz). */
export function themaVon(id) {
  return THEMEN.find((t) => t.id === id) ?? THEMEN[0];
}

/** Ist die Kennung ein mitgeliefertes Themen-Paket (schreibgeschützt)? */
export const istThemenPaket = (id) => THEMEN.some((t) => t.id === id);

const klein1 = (t) => t.charAt(0).toLowerCase() + t.slice(1);
export { klein1 as kleinAnfang };

/**
 * Alle Sätze, die je nach Welt anders klingen („Tier“ im Bauernhof, „Bild“/„Wort“ im Winter,
 * wo es auch Gegenstände gibt). Ein Ort für Screens UND für die Liste der Vorlesetexte.
 */
export function texte(thema) {
  const { bild, wort } = thema.sprache;
  return {
    neu: thema.sprache.neu,
    leer: thema.sprache.leer,
    einzahl: thema.sprache.einzahl,
    mehrzahl: thema.sprache.mehrzahl,
    frageBild: `Welches ${bild} ist gemeint?`,
    passtBild: `Welches ${bild} passt?`,
    geheimWaehlen: `Wähle heimlich ein ${bild}!`,
    geheimTitel: `Dein geheimes ${bild}`,
    passtZuGeheim: `Passt das zu deinem ${bild}?`,
    denkstDir: `Du denkst dir ein ${bild} aus.`,
    schauDavor: `Wer ist gemeint? Schau auf das ${wort} davor.`,
    passtZumHtml: `Hmm … passt das zum ${wort}?`,
    passtZumSprich: `Hmm. Passt das zum ${wort}?`,
    zuDavor: `dem ${wort} davor`,
    zuDem: `dem ${wort}`,
  };
}
