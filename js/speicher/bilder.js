// Eigene Bilder im Store „bilder“: { id: "bild-…", daten: "data:image/jpeg;base64,…", erstelltAm }

import * as db from "./idb.js";
import { eigenesBild, merkeBild } from "../ui/bildcache.js";
import { eigeneBildIds } from "../kern/bilder.js";
import { neueId } from "../kern/verwaltung.js";

/** Lädt die Bilder in den Zwischenspeicher (fehlende werden übersprungen) */
export async function ladeBilder(ids) {
  await Promise.all(ids.filter((id) => !eigenesBild(id)).map(async (id) => {
    try {
      const b = await db.hole("bilder", id);
      if (b?.daten) merkeBild(id, b.daten);
    } catch { /* fehlt → Fragezeichen */ }
  }));
}

export const ladeBilderFuer = (paketOderAufgabe) => ladeBilder(eigeneBildIds(paketOderAufgabe));

/** Speichert ein (schon verkleinertes) Bild, gibt die ID zurück */
export async function speichereBild(daten) {
  const id = neueId("bild");
  await db.lege("bilder", { id, daten, erstelltAm: new Date().toISOString() });
  merkeBild(id, daten);
  return id;
}
