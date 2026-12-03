// Mini-Wrapper für IndexedDB. Alles fehlertolerant: Geht IndexedDB nicht
// (privates Fenster, Speicher voll, Fehler), läuft die App mit einem
// Zwischenspeicher im Arbeitsspeicher weiter.

const DB_NAME = "pronomen-bauernhof";
const DB_VERSION = 1;
export const STORES = Object.freeze({
  pakete: "id", abgaben: "id", fortschritt: "schluessel", hof: "id", einstellungen: "id", bilder: "id",
});

let dbVersprechen = null;
let notbetrieb = false;
const speicher = new Map(Object.keys(STORES).map((s) => [s, new Map()]));

export const imNotbetrieb = () => notbetrieb;

function oeffne() {
  if (dbVersprechen) return dbVersprechen;
  dbVersprechen = new Promise((ok) => {
    let fertig = false;
    const aufgeben = () => { if (!fertig) { fertig = true; notbetrieb = true; ok(null); } };
    try {
      if (typeof indexedDB === "undefined") return aufgeben();
      const anfrage = indexedDB.open(DB_NAME, DB_VERSION);
      anfrage.onupgradeneeded = () => {
        const db = anfrage.result;
        for (const [name, key] of Object.entries(STORES)) {
          if (!db.objectStoreNames.contains(name)) db.createObjectStore(name, { keyPath: key });
        }
      };
      anfrage.onsuccess = () => { if (!fertig) { fertig = true; ok(anfrage.result); } };
      anfrage.onerror = aufgeben;
      anfrage.onblocked = aufgeben;
      setTimeout(aufgeben, 4000);
    } catch { aufgeben(); }
  });
  return dbVersprechen;
}

async function mitStore(name, modus, arbeit) {
  const db = await oeffne();
  if (!db) throw new Error("kein IndexedDB");
  return new Promise((ok, fehler) => {
    const tx = db.transaction(name, modus);
    const ergebnis = arbeit(tx.objectStore(name));
    tx.oncomplete = () => ok(ergebnis.result);
    tx.onerror = tx.onabort = () => fehler(tx.error);
  });
}

function wechsleZuNotbetrieb(e) {
  if (!notbetrieb) console.warn("Speichern nicht möglich – Zwischenspeicher wird benutzt.", e);
  notbetrieb = true;
}

export async function hole(store, schluessel) {
  if (!notbetrieb) {
    try { return await mitStore(store, "readonly", (s) => s.get(schluessel)); } catch (e) { wechsleZuNotbetrieb(e); }
  }
  return structuredClone(speicher.get(store).get(schluessel));
}

export async function alle(store) {
  if (!notbetrieb) {
    try { return await mitStore(store, "readonly", (s) => s.getAll()); } catch (e) { wechsleZuNotbetrieb(e); }
  }
  return [...speicher.get(store).values()].map((x) => structuredClone(x));
}

export async function lege(store, objekt) {
  speicher.get(store).set(objekt[STORES[store]], structuredClone(objekt));
  if (notbetrieb) return;
  try { await mitStore(store, "readwrite", (s) => s.put(objekt)); } catch (e) { wechsleZuNotbetrieb(e); }
}

export async function loesche(store, schluessel) {
  speicher.get(store).delete(schluessel);
  if (notbetrieb) return;
  try { await mitStore(store, "readwrite", (s) => s.delete(schluessel)); } catch (e) { wechsleZuNotbetrieb(e); }
}

export async function leere(store) {
  speicher.get(store).clear();
  if (notbetrieb) return;
  try { await mitStore(store, "readwrite", (s) => s.clear()); } catch (e) { wechsleZuNotbetrieb(e); }
}

/** Bittet den Browser, die Daten dauerhaft zu behalten. */
export async function dauerhaftAnfragen() {
  try {
    if (navigator.storage?.persisted && (await navigator.storage.persisted())) return true;
    if (navigator.storage?.persist) return await navigator.storage.persist();
  } catch { /* egal */ }
  return false;
}
