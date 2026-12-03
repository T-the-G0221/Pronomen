// Belohnungen: welches Tier zieht ein, wann gibt es ein Abzeichen.

export const TIER_REIHENFOLGE = Object.freeze(["hund", "katze", "pferd", "ente", "hase", "kuh", "schwein", "esel", "schaf"]);

export const LOB = Object.freeze(["Super!", "Genau!", "Prima!", "Richtig!", "Toll!", "Klasse!"]);

/** Nächstes Tier, das noch nicht auf dem Hof wohnt – oder null, wenn alle da sind. */
export function naechstesTier(besitz = []) {
  return TIER_REIHENFOLGE.find((t) => !besitz.includes(t)) ?? null;
}

/** Ist eine Stufe komplett? (alle Aufgaben der Stufe mindestens einmal gelöst) */
export function stufeKomplett(aufgaben, geloest) {
  const g = geloest instanceof Set ? geloest : new Set(geloest);
  return aufgaben.length > 0 && aufgaben.every((a) => g.has(a.id));
}

export function lobNr(n) {
  return LOB[((n % LOB.length) + LOB.length) % LOB.length];
}
