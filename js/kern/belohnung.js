// Belohnungen: welches Tier zieht ein, wann gibt es ein Abzeichen.

import { THEMEN } from "./themen.js";

/** Reihenfolge der Bauernhof-Tiere (Standard); jedes Thema hat seine eigene Liste. */
export const TIER_REIHENFOLGE = THEMEN[0].tiere;

export const LOB = Object.freeze(["Super!", "Genau!", "Prima!", "Richtig!", "Toll!", "Klasse!"]);

/** Nächstes Tier, das noch nicht auf dem Hof wohnt – oder null, wenn alle da sind. */
export function naechstesTier(besitz = [], reihenfolge = TIER_REIHENFOLGE) {
  return reihenfolge.find((t) => !besitz.includes(t)) ?? null;
}

/** Ist eine Stufe komplett? (alle Aufgaben der Stufe mindestens einmal gelöst) */
export function stufeKomplett(aufgaben, geloest) {
  const g = geloest instanceof Set ? geloest : new Set(geloest);
  return aufgaben.length > 0 && aufgaben.every((a) => g.has(a.id));
}

export function lobNr(n) {
  return LOB[((n % LOB.length) + LOB.length) % LOB.length];
}
